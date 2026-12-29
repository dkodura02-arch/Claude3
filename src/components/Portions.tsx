import { Minus, Plus } from 'lucide-react';
import { clampServings, MAX_SERVINGS } from '../lib/portions';

/** − 4 + */
export function PortionStepper({ value, onChange, label = 'Portionen' }: { value: number; onChange: (n: number) => void; label?: string }) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(clampServings(value - 1))} disabled={value <= 1} aria-label="Eine Portion weniger">
        <Minus size={20} />
      </button>
      <span aria-live="polite">
        <strong>{value}</strong> {value === 1 ? 'Portion' : 'Portionen'}
      </span>
      <button type="button" onClick={() => onChange(clampServings(value + 1))} disabled={value >= MAX_SERVINGS} aria-label="Eine Portion mehr">
        <Plus size={20} />
      </button>
    </div>
  );
}
