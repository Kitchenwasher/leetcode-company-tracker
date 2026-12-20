import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'tactile' | 'contrast' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  children?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  icon,
  children,
  className = '',
  disabled,
  type = 'button',
  ...props
}) => {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-ec font-sans font-semibold transition-all duration-150 select-none cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed disabled:pointer-events-none whitespace-nowrap';

  const sizeStyles = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-[13px]',
    lg: 'px-5 py-2.5 text-sm',
  };

  const variantStyles = {
    primary:
      'bg-ec-accent text-ec-on-accent hover:bg-ec-accent-hover active:translate-y-[1px]',
    tactile:
      'ec-btn-tactile',
    contrast:
      'bg-ec-contrast text-ec-on-contrast hover:opacity-90 active:translate-y-[1px]',
    secondary:
      'bg-ec-panel text-ec-ink hover:bg-ec-sunken active:translate-y-[1px]',
    outline:
      'bg-transparent text-ec-ink border border-ec-hairline-strong hover:bg-ec-sunken/70 active:translate-y-[1px]',
    ghost:
      'bg-transparent text-ec-ink-2 hover:text-ec-ink hover:bg-ec-sunken/60',
    danger:
      'bg-ec-hard-bg text-ec-hard hover:opacity-90 active:translate-y-[1px]',
  };

  return (
    <button
      type={type}
      className={`${base} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      disabled={disabled}
      {...props}
    >
      {icon && <span className="shrink-0 flex items-center">{icon}</span>}
      {children}
    </button>
  );
};
