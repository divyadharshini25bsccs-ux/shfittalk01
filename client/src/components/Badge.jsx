const TONES = {
  lavender: 'bg-lavender-100 text-lavender-800 border-lavender-200/70',
  sage: 'bg-sage-100 text-sage-800 border-sage-200/70',
  sand: 'bg-sand-100 text-charcoal-700 border-sand-200',
  amber: 'bg-amber-50 text-amber-800 border-amber-200/70',
  rose: 'bg-rose-50 text-rose-800 border-rose-200/70',
};

export const Badge = ({ children, tone = 'lavender', className = '' }) => {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
        TONES[tone] || TONES.lavender
      } ${className}`}
    >
      {children}
    </span>
  );
};

export default Badge;
