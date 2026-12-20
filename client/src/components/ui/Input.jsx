import { forwardRef } from 'react';

export const Input = forwardRef(
  ({ as, className, label, id, error, helperText, required, rows, type, ...rest }, ref) => {
    const inputId = id || crypto.randomUUID();
    const Tag = as === 'textarea' ? 'textarea' : as === 'select' ? 'select' : 'input';

    const baseClasses =
      'w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all disabled:opacity-70';

    const inputClasses = `${baseClasses} ${error ? 'border-red-500' : 'border-gray-300'} ${className || ''}`;
    const selectClasses = `${baseClasses} bg-white ${error ? 'border-red-500' : 'border-gray-300'} ${className || ''}`;

    return (
      <div className="space-y-1">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            {label} {required && <span className="text-red-500" aria-hidden="true">*</span>}
          </label>
        )}
        <Tag
          id={inputId}
          ref={ref}
          rows={as === 'textarea' ? rows : undefined}
          type={as === 'select' || as === 'textarea' ? undefined : type || 'text'}
          className={as === 'select' ? selectClasses : inputClasses}
          {...rest}
        />
        {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
        {helperText && !error && <p className="mt-1 text-xs text-gray-500">{helperText}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';

export const Textarea = forwardRef(
  ({ className, label, id, error, helperText, required, rows = 4, ...props }, ref) => {
    const inputId = id || crypto.randomUUID();

    return (
      <div className="space-y-1">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            {label} {required && <span className="text-red-500" aria-hidden="true">*</span>}
          </label>
        )}
        <textarea
          id={inputId}
          ref={ref}
          rows={rows}
          className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all disabled:opacity-70 resize-none ${
            error ? 'border-red-500' : 'border-gray-300'
          } ${className || ''}`}
          {...props}
        />
        {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
        {helperText && !error && <p className="mt-1 text-xs text-gray-500">{helperText}</p>}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';

export const Select = forwardRef(
  ({ className, label, id, error, helperText, required, ...props }, ref) => {
    const inputId = id || crypto.randomUUID();

    return (
      <div className="space-y-1">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            {label} {required && <span className="text-red-500" aria-hidden="true">*</span>}
          </label>
        )}
        <select
          id={inputId}
          ref={ref}
          className={`w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white disabled:opacity-70 ${className || ''}`}
          {...props}
        />
        {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
        {helperText && !error && <p className="mt-1 text-xs text-gray-500">{helperText}</p>}
      </div>
    );
  }
);

Select.displayName = 'Select';
