import { Check } from 'lucide-react';

export const ProgressStepper = ({ steps, currentStep, onStepClick }) => {
  const progressPercent = ((currentStep - 1) / Math.max(1, steps.length - 1)) * 100;

  return (
    <div className="w-full space-y-3">
      <div className="flex items-center justify-between text-xs font-medium text-charcoal-500">
        <span>
          Step {currentStep} of {steps.length}
        </span>
        <span className="text-lavender-700 font-semibold">{steps[currentStep - 1]?.label}</span>
      </div>

      {/* Slim progress track */}
      <div className="w-full h-1.5 bg-sand-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-lavender-500 to-sage-500 rounded-full transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Desktop step pills */}
      <div className="hidden md:flex items-center justify-between gap-1 pt-1">
        {steps.map((step) => {
          const isActive = step.number === currentStep;
          const isDone = step.number < currentStep;
          const clickable = isDone && typeof onStepClick === 'function';

          return (
            <button
              key={step.number}
              type="button"
              disabled={!clickable}
              onClick={() => clickable && onStepClick(step.number)}
              className={`flex items-center gap-1.5 text-xs font-medium transition-colors ${
                clickable ? 'cursor-pointer hover:text-lavender-700' : 'cursor-default'
              } ${
                isActive
                  ? 'text-lavender-700 font-semibold'
                  : isDone
                  ? 'text-sage-700'
                  : 'text-charcoal-400'
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-semibold transition-all ${
                  isActive
                    ? 'bg-lavender-600 text-white shadow-soft'
                    : isDone
                    ? 'bg-sage-100 text-sage-700 border border-sage-200'
                    : 'bg-sand-100 text-charcoal-400 border border-sand-200'
                }`}
              >
                {isDone ? <Check className="w-3.5 h-3.5" /> : step.number}
              </span>
              <span className="hidden lg:inline">{step.shortLabel || step.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default ProgressStepper;
