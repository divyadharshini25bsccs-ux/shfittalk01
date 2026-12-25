import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary:
    'bg-lavender-600 hover:bg-lavender-700 text-white shadow-soft hover:shadow-float focus-visible:ring-lavender-500',
  sage: 'bg-sage-600 hover:bg-sage-700 text-white shadow-soft focus-visible:ring-sage-500',
  secondary:
    'bg-white hover:bg-sand-100 text-charcoal-800 border border-sand-200 hover:border-sand-300',
  soft: 'bg-lavender-100 hover:bg-lavender-200 text-lavender-800',
  ghost: 'bg-transparent hover:bg-sand-100 text-charcoal-700',
  danger: 'bg-rose-600 hover:bg-rose-700 text-white shadow-soft',
};

const SIZES = {
  sm: 'px-3.5 py-2 text-sm rounded-xl gap-1.5',
  md: 'px-5 py-2.5 text-sm font-medium rounded-xl gap-2',
  lg: 'px-6 py-3.5 text-base font-medium rounded-2xl gap-2.5',
};

export const Button = ({
  children,
  type = 'button',
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  ...props
}) => {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`inline-flex items-center justify-center font-medium transition-all duration-200 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100 ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
      {children}
    </button>
  );
};

export default Button;
