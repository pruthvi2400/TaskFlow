import { forwardRef } from 'react';

const buttonVariants = {
  primary: 'bg-emerald-700 text-white hover:bg-emerald-800 focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2',
  secondary: 'bg-gray-100 text-gray-700 hover:bg-gray-200 focus:ring-2 focus:ring-gray-400 focus:ring-offset-2',
  danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-2 focus:ring-red-500 focus:ring-offset-2',
  ghost: 'text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2',
  outline: 'border border-emerald-700 text-emerald-700 hover:bg-emerald-700 hover:text-white focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2',
};

const sizeClasses = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-6 py-3 text-base',
};

export const Button = forwardRef(({ className, variant = 'primary', size = 'md', disabled, loading, children, ...props }, ref) => {
  const base = 'inline-flex items-center justify-center rounded-lg font-medium transition-colors disabled:opacity-70 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2';
  const variantClass = buttonVariants[variant];
  const sizeClass = sizeClasses[size];

  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={`${base} ${variantClass} ${sizeClass} ${className || ''}`}
      {...props}
    >
      {loading && (
        <svg className="w-4 h-4 animate-spin -ml-1 mr-1 text-current" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      )}
      {children}
    </button>
  );
});

Button.displayName = 'Button';
