// @vitest-environment node
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import { api, drive, fetchResponses, load, MockBlob, props } from './mock';

function post(body: Record<string, unknown>, password = 'geheim') {
  const out = api.doPost({ postData: { contents: JSON.stringify({ password, ...body }) } }) as { content: string };
  return JSON.parse(out.content);
}

// The readable source and the one-line version people paste on their phone must behave the same
describe.each(['Code.gs', 'Code.min.gs'] as const)('%s', (file) => {
  beforeEach(() => load(file));

  it('rejects wrong passwords', () => {
    expect(post({ op: 'ping' }, 'falsch')).toEqual({ ok: false, error: 'unauthorized' });
  });

  it('lets the first connection from the app choose the password', () => {
    props.delete('PASSWORT');
    expect(post({ op: 'sync', since: 0, changes: [] }, 'egal')).toEqual({ ok: false, error: 'no_password' });
    expect(post({ op: 'ping' }, 'abc')).toEqual({ ok: false, error: 'password_too_short' });
    expect(props.has('PASSWORT')).toBe(false);

    expect(post({ op: 'ping' }, 'Kochtopf')).toMatchObject({ ok: true, passwordSet: true });
    expect(props.get('PASSWORT')).toBe('Kochtopf');
    // from now on only that password works, and it can't be taken over
    expect(post({ op: 'ping' }, 'Kochtopf')).toMatchObject({ ok: true, passwordSet: false });
    expect(post({ op: 'ping' }, 'anderes')).toEqual({ ok: false, error: 'unauthorized' });
    expect(props.get('PASSWORT')).toBe('Kochtopf');
  });

  it('creates the Drive folder on first use', () => {
    const res = post({ op: 'ping' });
    expect(res.ok).toBe(true);
    expect(drive.root.folders.map((f) => f.name)).toEqual(['Kochplaner']);
  });

  it('syncs documents between two devices with last-writer-wins', () => {
    const a1 = post({ op: 'sync', since: 0, changes: [{ coll: 'recipes', id: 'r1', data: { title: 'Spätzle' }, updatedAt: 100 }] });
    expect(a1.rev).toBe(1);
    expect(a1.docs).toHaveLength(1);

    // device B starts from scratch and gets everything
    const b1 = post({ op: 'sync', since: 0, changes: [] });
    expect(b1.docs[0].data.title).toBe('Spätzle');

    // B edits, A sends an older edit afterwards -> B's version stays and A is told
    post({ op: 'sync', since: b1.rev, changes: [{ coll: 'recipes', id: 'r1', data: { title: 'Käsespätzle' }, updatedAt: 200 }] });
    const a2 = post({ op: 'sync', since: a1.rev, changes: [{ coll: 'recipes', id: 'r1', data: { title: 'Alt' }, updatedAt: 150 }] });
    expect(a2.docs.find((d: { id: string }) => d.id === 'r1').data.title).toBe('Käsespätzle');

    // deletions are tombstones
    const del = post({ op: 'sync', since: a2.rev, changes: [{ coll: 'recipes', id: 'r1', deleted: true, updatedAt: 300 }] });
    expect(del.docs[0]).toMatchObject({ deleted: true, data: null });

    // only newer revisions are sent
    expect(post({ op: 'sync', since: del.rev, changes: [] }).docs).toEqual([]);
  });

  it('stores umlauts safely and keeps a daily backup', () => {
    post({ op: 'sync', since: 0, changes: [{ coll: 'recipes', id: 'r', data: { title: 'Kürbis-Möhren-Suppe 🎃' }, updatedAt: 1 }] });
    const kp = drive.root.folders[0];
    const dataFile = kp.files.find((f) => f.name === 'kochplaner-daten.json')!;
    expect(dataFile.getBlob().getDataAsString()).not.toMatch(/[^\x00-\x7f]/);
    expect(post({ op: 'sync', since: 0, changes: [] }).docs[0].data.title).toBe('Kürbis-Möhren-Suppe 🎃');
    const backups = kp.folders.find((f) => f.name === 'Backups')!;
    expect(backups.files).toHaveLength(1);
  });

  it('uploads images, shares them by link and serves only own images', () => {
    const png = Buffer.from('fakepng').toString('base64');
    const up = post({ op: 'upload', base64: png, mimeType: 'image/png', name: 'curry.png' });
    expect(up.ok).toBe(true);
    expect(up.url).toBe(`https://lh3.googleusercontent.com/d/${up.id}`);
    expect(drive.files.get(up.id)!.sharing).toBe('ANYONE_WITH_LINK');

    expect(post({ op: 'image', id: up.id })).toMatchObject({ ok: true, mimeType: 'image/png', base64: png });
    expect(post({ op: 'upload', base64: png, mimeType: 'text/html' }).error).toBe('bad_type');

    // a file outside the Bilder folder is not readable
    const other = drive.root.createFile('privat.txt', 'geheim', 'text/plain');
    expect(post({ op: 'image', id: other.id }).error).toBe('not_found');
    post({ op: 'deleteImage', id: other.id });
    expect(other.trashed).toBe(false);
    post({ op: 'deleteImage', id: up.id });
    expect(drive.files.get(up.id)!.trashed).toBe(true);
  });

  it('fetches recipe pages and remote images', () => {
    fetchResponses.set('https://www.chefkoch.de/rezepte/1', { code: 200, text: '<html>Rezept</html>' });
    expect(post({ op: 'fetch', url: 'https://www.chefkoch.de/rezepte/1' })).toMatchObject({ ok: true, status: 200, body: '<html>Rezept</html>' });
    expect(post({ op: 'fetch', url: 'file:///etc/passwd' }).error).toBe('bad_url');

    fetchResponses.set('https://img.example/a.jpg', { code: 200, blob: new MockBlob([1, 2, 3], 'image/jpeg') });
    const saved = post({ op: 'saveImageUrl', url: 'https://img.example/a.jpg', name: 'a' });
    expect(saved.ok).toBe(true);
    fetchResponses.set('https://img.example/x', { code: 200, text: '<html>' });
    expect(post({ op: 'saveImageUrl', url: 'https://img.example/x' }).error).toBe('bad_type');
  });

  it('answers unknown operations and bad JSON gracefully', () => {
    expect(post({ op: 'quatsch' }).error).toBe('unknown_op');
    const out = api.doPost({ postData: { contents: '{nope' } }) as { content: string };
    expect(JSON.parse(out.content).error).toBe('bad_request');
  });
});

describe('Code.min.gs', () => {
  const min = () => readFileSync(new URL('./Code.min.gs', import.meta.url), 'utf8');

  it('is one line without comments, so a phone paste cannot break it', () => {
    expect(min()).not.toContain('\n');
    // no JSDoc block ("/**" makes the editor add " * " to every following line)
    expect(min()).not.toContain('/**');
    expect(min()).not.toContain('Kochplaner – Speicher');
    expect(min().startsWith('var APP_VERSION')).toBe(true);
  });

  it('is up to date with Code.gs (npm run build:script)', () => {
    const before = min();
    execFileSync('node', [new URL('../scripts/build-script.mjs', import.meta.url).pathname]);
    expect(min()).toBe(before);
  });
});
