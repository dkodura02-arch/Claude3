import { ChevronLeft, ChevronRight } from 'lucide-react';
import { addWeeks, currentWeek, isoWeekNumber, planningWeek, weekRangeLabel, weeksBetween } from '../lib/dates';

function weekRelative(week: string): string {
  const diff = weeksBetween(currentWeek(), week);
  if (diff === 0) return 'Diese Woche';
  if (diff === 1) return 'Nächste Woche';
  if (diff === -1) return 'Letzte Woche';
  return diff > 0 ? `In ${diff} Wochen` : `Vor ${-diff} Wochen`;
}

export function WeekSwitch({ week, setWeek }: { week: string; setWeek: (w: string) => void }) {
  const isPlanning = week === planningWeek();
  return (
    <div className="week-switch">
      <button className="icon-btn solid" onClick={() => setWeek(addWeeks(week, -1))} aria-label="Vorherige Woche">
        <ChevronLeft size={20} />
      </button>
      <button className="week-label btn ghost" style={{ flexDirection: 'column', gap: 0 }} onClick={() => setWeek(planningWeek())} title="Zur Planungswoche">
        <strong>
          KW {isoWeekNumber(week)} · <span className="nowrap">{weekRangeLabel(week)}</span>
        </strong>
        <span className="small muted">
          {weekRelative(week)}
          {!isPlanning && ' · zurück'}
        </span>
      </button>
      <button className="icon-btn solid" onClick={() => setWeek(addWeeks(week, 1))} aria-label="Nächste Woche">
        <ChevronRight size={20} />
      </button>
    </div>
  );
}
