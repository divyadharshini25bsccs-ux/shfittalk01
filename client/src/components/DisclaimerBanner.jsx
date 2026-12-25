import { Info } from 'lucide-react';

export const DisclaimerBanner = ({ compact = false, className = '' }) => {
  return (
    <div
      className={`rounded-2xl border border-sand-200 bg-sand-100/80 ${
        compact ? 'px-3.5 py-2.5 text-xs' : 'px-4 py-3.5 text-xs sm:text-sm'
      } text-charcoal-600 flex items-start gap-2.5 ${className}`}
    >
      <Info className="w-4 h-4 text-sage-600 shrink-0 mt-0.5" />
      <p className="leading-relaxed">
        <span className="font-semibold text-charcoal-800">Self-reflection tool:</span>{' '}
        SelfTalkShift supports CBT-inspired education and journaling. It is not a medical service,
        does not diagnose conditions, and is not a substitute for professional mental health care.
      </p>
    </div>
  );
};

export default DisclaimerBanner;
