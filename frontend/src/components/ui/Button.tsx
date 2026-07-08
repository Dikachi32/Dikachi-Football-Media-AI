import { forwardRef } from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { cn } from '@utils/cn';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success' | 'outline';
type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-brand-accent hover:bg-blue-600 text-white border-transparent shadow-glow-sm',
  secondary:
    'bg-surface-raised hover:bg-surface-overlay text-white/80 hover:text-white border border-white/8',
  ghost:
    'bg-transparent hover:bg-white/5 text-white/70 hover:text-white border-transparent',
  danger:
    'bg-brand-error/10 hover:bg-brand-error/20 text-brand-error border border-brand-error/20',
  success:
    'bg-brand-success/10 hover:bg-brand-success/20 text-brand-success border border-brand-success/20',
  outline:
    'bg-transparent hover:bg-brand-accent/10 text-brand-accent border border-brand-accent/40',
};

const sizeStyles: Record<ButtonSize, string> = {
  xs: 'h-7 px-3 text-xs gap-1.5',
  sm: 'h-8 px-3.5 text-sm gap-2',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-11 px-6 text-base gap-2.5',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      className,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading;

    return (
      <motion.button
        ref={ref}
        whileTap={isDisabled ? {} : { scale: 0.98 }}
        className={cn(
          'inline-flex items-center justify-center font-body font-medium rounded-button',
          'transition-all duration-150 cursor-pointer select-none',
          'focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2',
          'focus-visible:ring-offset-brand-primary',
          variantStyles[variant],
          sizeStyles[size],
          fullWidth && 'w-full',
          isDisabled && 'opacity-50 cursor-not-allowed pointer-events-none',
          className
        )}
        disabled={isDisabled}
        {...(props as React.ComponentPropsWithoutRef<typeof motion.button>)}
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
        ) : (
          leftIcon && <span className="shrink-0">{leftIcon}</span>
        )}
        {children}
        {!loading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
      </motion.button>
    );
  }
);

Button.displayName = 'Button';
export default Button;