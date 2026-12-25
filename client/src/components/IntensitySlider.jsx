import { INTENSITY_LABELS } from '../utils/constants.js';

export const IntensitySlider = ({
  value,
  onChange,
  label = 'How intense does this feel right now?',
  helperText,
  accent = 'lavender',
}) => {
  const safeVal = Math.min(10, Math.max(1, Number(value) || 5));
  const percent = ((safeVal - 1) / 9) * 100;
  const trackColor = accent === 'sage' ? '#5F8A74' : '#7E6BC4';
  const badgeClasses =
    accent === 'sage'
      ? 'bg-sage-100 text-sage-800 border-sage-200'
      : 'bg-lavender-100 text-lavender-800 border-lavender-200';

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-sm font-medium text-charcoal-800">{label}</label>
        <div className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${badgeClasses}`}>
          <span>{safeVal}/10</span>
          <span className="opacity-75">·</span>
          <span>{INTENSITY_LABELS[safeVal]}</span>
        </div>
      </div>

      <div className="pt-1 pb-2">
        <input
          type="range"
          min="1"
          max="10"
          step="1"
          value={safeVal}
          onChange={(e) => onChange(Number(e.target.value))}
          className="intensity-slider w-full cursor-pointer"
          style={{
            background: `linear-gradient(to right, ${trackColor} 0%, ${trackColor} ${percent}%, #E5E2DB ${percent}%, #E5E2DB 100%)`,
          }}
          aria-label={label}
        />
        <div className="flex justify-between text-[11px] text-charcoal-400 mt-2 px-0.5 font-medium">
          <span>1 (Very mild)</span>
          <span>5 (Moderate)</span>
          <span>10 (Peak)</span>
        </div>
      </div>

      {helperText && <p className="text-xs text-charcoal-500">{helperText}</p>}
    </div>
  );
};

export default IntensitySlider;
