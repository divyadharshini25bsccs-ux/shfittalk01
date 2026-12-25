import { forwardRef } from 'react';

export const Input = forwardRef(
  ({ label, error, helperText, id, className = '', containerClassName = '', ...props }, ref) => {
    const inputId = id || props.name;
    return (
      <div className={containerClassName}>
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-charcoal-800 mb-1.5"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={`w-full rounded-xl border bg-sand-50/70 px-4 py-2.5 text-sm text-charcoal-900 placeholder:text-charcoal-400 transition-colors focus:bg-white focus:border-lavender-400 focus:outline-none focus:ring-2 focus:ring-lavender-100 ${
            error ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : 'border-sand-200'
          } ${className}`}
          aria-invalid={error ? 'true' : undefined}
          {...props}
        />
        {error ? (
          <p className="mt-1.5 text-xs text-rose-600">{error}</p>
        ) : helperText ? (
          <p className="mt-1.5 text-xs text-charcoal-500">{helperText}</p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;
