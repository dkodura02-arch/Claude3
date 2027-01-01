# Kochplaner 🍲🎲

Unser Wochen-Kochplaner: Rezepte mit Bild und Zutaten, Saisonkalender, Shuffle-Modus und Einkaufsliste – als Web-App fürs Handy, gespeichert in unserem Google Drive.

**App:** https://dkodura02-arch.github.io/Claude3/ (nach der Einrichtung unten)

## Was die App kann

- **Woche würfeln:** Pro Woche ein **Big Batch** (Meal-Prep für Mo–Fr) und ein **Small Batch** (Wochenende).
  - Big Batch wiederholt sich nicht: Was kürzlich gekocht wurde, ist gesperrt. Was am längsten nicht dran war, kommt am ehesten.
  - Small Batch darf jederzeit wieder vorkommen.
  - Kohlenhydrate wechseln sich ab: Big und Small Batch einer Woche haben verschiedene Beilagen, und der Big Batch eine andere als in der Vorwoche. Kartoffeln, Reis und Nudeln sind die Hauptrotation; Bulgur, Couscous, Quinoa und Hülsenfrüchte (Linsen, Kichererbsen, Bohnen) werden einfach mitgemischt.
  - Saisonzutaten bekommen einen Bonus. Rezepte mit Spargel, Bärlauch & Co. kommen nur in ihrer Saison.
  - Die beiden Gerichte einer Woche haben möglichst nicht dasselbe Hauptgemüse.
  - **„Was haben wir da?“:** Rezepte mit Zutaten aus dem Kühlschrank werden bevorzugt. Rezepte mit **flexiblem Gemüse** passen zu jedem Gemüse.
  - Einzeln neu würfeln, festhalten oder selbst wählen.
  - Filter direkt über dem Würfel-Knopf: **Aufwand** (z. B. „Nur leicht“, wenn wenig Zeit ist), **Slow Cooker** für den Big Batch (nur mit / ohne) und Preis.
- **Rezepte:** per Link (Chefkoch, KptnCook, Lecker, Blogs …), als **PDF** (z. B. Export aus einer Kochbuch-App – auch mehrere Dateien oder Rezepte auf einmal), als eingefügter Text oder von Hand mit Foto. Jedes Rezept hat **Typ** (Big/Small Batch), **Aufwand** (leicht/mittel/aufwendig), **Preis** (1–5 €), **Kohlenhydrat** und optional **flexibles Gemüse** und **Slow Cooker**. Rezepte mit Hülsenfrüchten werden automatisch markiert.
- **Aus dem Kochbuch:** Seite mit der Kamera scannen oder ein vorhandenes Foto auswählen, die App macht daraus ein Rezept (Titel, Zutaten, Schritte, Portionen, Zeit). Unsichere Stellen zeigt sie neben dem Ausschnitt aus dem Foto zum Prüfen. Die Texterkennung läuft auf dem Gerät, ohne Konto; beim ersten Mal lädt sie etwa 10 MB, danach geht es auch offline.
- **Big oder Small Batch:** Bei neuen Rezepten schlägt die App den Typ mit kurzer Begründung vor, ihr könnt ihn jederzeit umstellen.
- **Portionen:** Jedes Rezept zeigt, für wie viele Portionen es gedacht ist. Mit − und + rechnet die App alle Mengen um, im Rezept genauso wie im Wochenplan und beim Einkaufen.
- **Rezeptsammlung:** über 100 einfache, günstige Gerichte ohne Fleisch zum Starten – einzeln löschbar, gelöschte kommen nicht wieder. Korrekturen an der Sammlung kommen automatisch an, aber nur bei Rezepten, die ihr nicht selbst geändert habt.
- **Zutaten-Check:** Steht im Text eine Zutat, die in der Zutatenliste fehlt (z. B. nach einem Import), weist die App darauf hin und ergänzt sie auf Wunsch.
- **Favoriten (♥):** kommen beim Würfeln doppelt so oft dran.
- **Schriftgröße:** Normal, Groß (Standard) oder Sehr groß – pro Gerät in den Einstellungen.
- **Einkaufsliste:** startet leer. Unter **Auswählen** tippt ihr bei den geplanten Gerichten an, was ihr kaufen müsst (oder per + direkt im Rezept) – nur das kommt auf die Liste. Gleiche Zutaten werden zusammengefasst und nach Supermarkt-Bereichen sortiert. Ihr könnt abhaken, eigene Einträge ergänzen und die Liste teilen. Was laut „Was haben wir da?“ im Haus ist, ist markiert.
- **Saison:** Saisonkalender für Deutschland, Monat für Monat, mit euren passenden Rezepten.
- **Gemeinsam:** Beide Handys sehen dieselben Daten. Der Speicher liegt im Google-Drive-Ordner „Kochplaner“, mit täglicher Sicherung. Offline geht alles weiter und wird später abgeglichen.

## Einrichtung (einmalig)

### 1. App veröffentlichen (GitHub Pages)

1. Im Repository auf **Settings → Pages** gehen.
2. Bei **Source** „**GitHub Actions**“ auswählen.
3. Unter **Actions** den Workflow „Testen & Veröffentlichen“ öffnen und **Run workflow** klicken (oder einfach etwas pushen).
4. Nach 1–2 Minuten ist die App unter `https://dkodura02-arch.github.io/Claude3/` erreichbar.

Aufs Handy: Link öffnen. Auf dem iPhone in Safari **Teilen → Zum Home-Bildschirm**, bei Android in Chrome **⋮ → App installieren**.

### 2. Google Drive verbinden

Die Schritt-für-Schritt-Anleitung steht in der App unter **Einstellungen** (Zahnrad oben rechts). Dort gibt es auch einen Button, der den Script-Code kopiert. Kurzfassung:

1. Auf [script.google.com](https://script.google.com/home/projects/create) ein neues Projekt anlegen (am Handy in der Desktop-Ansicht des Browsers) und den Inhalt von [`apps-script/Code.min.gs`](apps-script/Code.min.gs) einfügen – die App hat dafür einen „Script-Code kopieren“-Knopf. Das ist die einzeilige Fassung von `Code.gs` (`npm run build:script`): Am Handy fügt der Script-Editor Text wie getippt ein, rückt jede Zeile weiter ein und ergänzt Kommentarzeichen – mehrzeiliger Code kommt dabei kaputt an.
2. **Bereitstellen → Neue Bereitstellung → Web-App** (Ausführen als: Ich, Zugriff: Jeder), den Zugriff autorisieren und die Web-App-URL kopieren.
3. In der App unter Einstellungen die URL eintragen und ein Haushalts-Passwort ausdenken → Verbinden. Beim ersten Verbinden wird das Passwort im Script gespeichert; auf dem zweiten Handy dasselbe eingeben.

Ohne Drive-Verbindung funktioniert die App auch, speichert dann aber nur auf dem einen Gerät.

## Datenschutz

Der Code in diesem Repository ist öffentlich, eure Daten sind es nicht. Rezepte, Pläne und Einkaufslisten liegen nur in eurem Google Drive und auf euren Geräten. Das Passwort steht nirgends im Code.

Hochgeladene Fotos werden in Drive „für alle mit dem Link“ freigegeben, damit sie in der App angezeigt werden können. Der Link ist zufällig und nicht auffindbar.

## Entwicklung

```bash
npm install
npm run dev      # lokaler Server
npm test         # Tests (Shuffle-Regeln, Import, Saison, Sync, Google-Script)
npm run build    # Produktions-Build nach dist/
```

Aufbau:

- `src/lib/shuffle.ts`: Würfel-Logik (Regeln siehe oben)
- `src/lib/season.ts`: Saisonkalender
- `src/lib/importer.ts`: Rezept-Import (schema.org/JSON-LD, Microdata, Freitext)
- `src/lib/scan/`: Kochbuchseite → Rezept: Zeilen finden (`lines.ts`), lesen (`worker.ts`, `read.ts`), Lesefehler korrigieren (`fix.ts`), Seitenaufbau (`page.ts`), Rezept zusammensetzen (`recipe.ts`). Herkunft und Lizenz der Modelle: `src/lib/scan/models/README.md`
- `src/lib/batch.ts`: Vorschlag Big/Small Batch
- `src/lib/ingredients.ts`: Zutaten erkennen, zusammenfassen, Supermarkt-Bereiche
- `src/lib/portions.ts`: Portionen umrechnen
- `src/lib/shopping.ts`: Zutaten auswählen, Einkaufsliste
- `src/lib/check.ts`: Zutaten finden, die im Text stehen, aber in der Liste fehlen
- `src/lib/samples.ts`, `collection-*.ts`: Rezeptsammlung
- `src/lib/store.ts`: lokaler Speicher (IndexedDB) und Abgleich mit Drive
- `apps-script/Code.gs`: Google-Script (Speicher in Drive, Bilder, Seitenabruf für den Import)
