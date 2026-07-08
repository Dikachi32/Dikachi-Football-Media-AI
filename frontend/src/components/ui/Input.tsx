import { forwardRef } from 'react';
import { cn } from '@utils/cn';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightElement?: React.ReactNode;
  fullWidth?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      hint,
      leftIcon,
      rightElement,
      fullWidth = false,
      className,
      id,
      ...props
    },
    ref
  ) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

    return (
      <div className={cn('flex flex-col gap-1.5', fullWidth && 'w-full')}>
        {label && (
          <label
            htmlFor={inputId}
            className="font-body text-sm font-medium text-white/70"
          >
            {label}
          </label>
        )}

        <div className="relative">
          {leftIcon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none">
              {leftIcon}
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            className={cn(
              'w-full h-10 rounded-input bg-surface-raised border border-white/8',
              'font-body text-sm text-white placeholder:text-white/30',
              'transition-all duration-150',
              'focus:outline-none focus:border-brand-accent/60 focus:bg-surface-overlay',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              leftIcon ? 'pl-9 pr-3' : 'px-3',
              rightElement ? 'pr-10' : '',
              error && 'border-brand-error/50 focus:border-brand-error/60',
              className
            )}
            {...props}
          />

          {rightElement && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              {rightElement}
            </div>
          )}
        </div>

        {error && (
          <p className="font-body text-xs text-brand-error">{error}</p>
        )}
        {hint && !error && (
          <p className="font-body text-xs text-white/40">{hint}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
export default Input;