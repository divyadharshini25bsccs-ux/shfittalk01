import { forwardRef } from 'react';

export const Textarea = forwardRef(
  (
    {
      label,
      error,
      helperText,
      id,
      rows = 4,
      className = '',
      containerClassName = '',
      maxLength,
      value,
      ...props
    },
    ref
  ) => {
    const inputId = id || props.name;
    const count = typeof value === 'string' ? value.length : 0;

    return (
      <div className={containerClassName}>
        <div className="flex items-center justify-between mb-1.5">
          {label && (
            <label htmlFor={inputId} className="block text-sm font-medium text-charcoal-800">
              {label}
            </label>
          )}
          {maxLength && (
            <span className="text-xs text-charcoal-400">
              {count}/{maxLength}
            </span>
          )}
        </div>
        <textarea
          ref={ref}
          id={inputId}
          rows={rows}
          maxLength={maxLength}
          value={value}
          className={`w-full rounded-xl border bg-sand-50/70 px-4 py-3 text-sm text-charcoal-900 placeholder:text-charcoal-400 leading-relaxed transition-colors resize-y focus:bg-white focus:border-lavender-400 focus:outline-none focus:ring-2 focus:ring-lavender-100 ${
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

Textarea.displayName = 'Textarea';

export default Textarea;
