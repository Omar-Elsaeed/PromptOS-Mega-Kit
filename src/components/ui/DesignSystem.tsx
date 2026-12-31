import React, { useEffect } from 'react';
import { AlertCircle, CheckCircle2, Info, AlertTriangle, X, Loader2, RotateCcw } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'secondary',
  size = 'md',
  className = '',
  children,
  ...props
}) => {
  const base =
    'inline-flex items-center justify-center gap-2 font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

  const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary:
      'bg-[#E85D26] hover:bg-[#D14C19] text-white border border-transparent shadow-2xs',
    secondary:
      'bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-900 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800',
    ghost:
      'bg-transparent hover:bg-zinc-100 dark:hover:bg-zinc-800/80 text-zinc-700 dark:text-zinc-300 border border-transparent',
    danger:
      'bg-red-600 hover:bg-red-700 text-white border border-transparent',
  };

  const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-xs sm:text-sm',
    lg: 'px-5 py-2.5 text-sm',
  };

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export interface SurfaceCardProps extends React.HTMLAttributes<HTMLDivElement> {
  padded?: boolean;
  interactive?: boolean;
}

export const SurfaceCard: React.FC<SurfaceCardProps> = ({
  padded = true,
  interactive = false,
  className = '',
  children,
  ...props
}) => (
  <div
    className={`rounded-xl bg-white dark:bg-[#171514] border border-zinc-200/90 dark:border-zinc-800/90 ${
      padded ? 'p-4 sm:p-5' : ''
    } ${
      interactive
        ? 'transition-colors hover:border-zinc-300 dark:hover:border-zinc-700'
        : ''
    } ${className}`}
    {...props}
  >
    {children}
  </div>
);

export interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
  className?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  eyebrow,
  title,
  description,
  actions,
  className = '',
}) => (
  <div className={`flex flex-col sm:flex-row sm:items-end justify-between gap-3 ${className}`}>
    <div className="min-w-0">
      {eyebrow && (
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#E85D26] dark:text-orange-400 mb-1">
          {eyebrow}
        </p>
      )}
      <h2 className="text-lg sm:text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
        {title}
      </h2>
      {description && (
        <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1 max-w-2xl leading-relaxed">
          {description}
        </p>
      )}
    </div>
    {actions && <div className="flex items-center gap-2 shrink-0 flex-wrap">{actions}</div>}
  </div>
);

/* Form Primitives */
export interface FieldLabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean;
  hint?: string;
}

export const FieldLabel: React.FC<FieldLabelProps> = ({
  required,
  hint,
  className = '',
  children,
  ...props
}) => (
  <label
    className={`block text-xs font-semibold text-zinc-800 dark:text-zinc-200 mb-1.5 ${className}`}
    {...props}
  >
    <span>{children}</span>
    {required && <span className="text-[#E85D26] ms-1" aria-hidden="true">*</span>}
    {hint && (
      <span className="font-normal text-zinc-500 dark:text-zinc-400 ms-1.5">
        {hint}
      </span>
    )}
  </label>
);

const FORM_CONTROL_BASE =
  'w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141211] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 text-xs sm:text-sm px-3 py-2 text-start transition-colors focus:outline-none focus:border-[#E85D26] dark:focus:border-orange-500 disabled:opacity-50 disabled:cursor-not-allowed';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export const Input: React.FC<InputProps> = ({ hasError = false, className = '', ...props }) => (
  <input
    className={`${FORM_CONTROL_BASE} ${
      hasError ? 'border-red-500 dark:border-red-500 focus:border-red-600' : ''
    } ${className}`}
    {...props}
  />
);

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

export const Textarea: React.FC<TextareaProps> = ({ hasError = false, className = '', ...props }) => (
  <textarea
    className={`${FORM_CONTROL_BASE} leading-relaxed resize-y ${
      hasError ? 'border-red-500 dark:border-red-500 focus:border-red-600' : ''
    } ${className}`}
    {...props}
  />
);

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean;
}

export const Select: React.FC<SelectProps> = ({ hasError = false, className = '', children, ...props }) => (
  <select
    className={`${FORM_CONTROL_BASE} cursor-pointer ${
      hasError ? 'border-red-500 dark:border-red-500 focus:border-red-600' : ''
    } ${className}`}
    {...props}
  >
    {children}
  </select>
);

/* Responsive Data Table Wrapper */
export interface TableContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export const TableContainer: React.FC<TableContainerProps> = ({
  className = '',
  children,
  ...props
}) => (
  <div
    className={`w-full overflow-x-auto rounded-xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-[#171514] ${className}`}
    {...props}
  >
    {children}
  </div>
);

/* Unified Accessible Dialog Primitive */
export interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  headerActions?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

const DIALOG_SIZES: Record<NonNullable<DialogProps['size']>, string> = {
  sm: 'max-w-md',
  md: 'max-w-xl',
  lg: 'max-w-3xl',
  xl: 'max-w-5xl',
  '2xl': 'max-w-6xl',
};

export const Dialog: React.FC<DialogProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  size = 'lg',
  headerActions,
  footer,
  children,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full ${DIALOG_SIZES[size]} max-h-[90vh] rounded-xl bg-white dark:bg-[#171514] border border-zinc-200 dark:border-zinc-800 shadow-2xl flex flex-col overflow-hidden`}
      >
        <div className="px-4 sm:px-5 py-3.5 border-b border-zinc-200 dark:border-zinc-800 flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-50 truncate">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {headerActions}
            <button
              type="button"
              onClick={onClose}
              className="h-8 w-8 rounded-lg border border-transparent hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Close dialog"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5">{children}</div>

        {footer && (
          <div className="px-4 sm:px-5 py-3 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-[#141211] flex items-center justify-end gap-2 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
  className = '',
}) => (
  <div
    className={`rounded-xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/40 px-6 py-10 text-center ${className}`}
  >
    {icon && (
      <div className="w-10 h-10 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 flex items-center justify-center mx-auto mb-3">
        {icon}
      </div>
    )}
    <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{title}</h3>
    <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 max-w-md mx-auto leading-relaxed">
      {description}
    </p>
    {action && <div className="mt-4 flex justify-center">{action}</div>}
  </div>
);

export const LoadingState: React.FC<{ title?: string; description?: string; className?: string }> = ({
  title = 'Loading...',
  description,
  className = '',
}) => (
  <div
    role="status"
    className={`rounded-xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-[#171514] px-6 py-10 text-center space-y-2.5 ${className}`}
  >
    <Loader2 className="w-5 h-5 text-[#E85D26] animate-spin mx-auto" />
    <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{title}</p>
    {description && (
      <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-md mx-auto">{description}</p>
    )}
  </div>
);

export interface StatusBannerProps {
  tone?: 'info' | 'success' | 'warning' | 'error';
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export const StatusBanner: React.FC<StatusBannerProps> = ({
  tone = 'info',
  title,
  children,
  className = '',
}) => {
  const styles: Record<NonNullable<StatusBannerProps['tone']>, string> = {
    info: 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200',
    success: 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/60 text-emerald-900 dark:text-emerald-200',
    warning: 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/60 text-amber-900 dark:text-amber-200',
    error: 'bg-red-50/70 dark:bg-red-950/30 border-red-200 dark:border-red-900/60 text-red-900 dark:text-red-200',
  };

  const Icon =
    tone === 'success'
      ? CheckCircle2
      : tone === 'warning'
      ? AlertTriangle
      : tone === 'error'
      ? AlertCircle
      : Info;

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`rounded-lg border px-3.5 py-2.5 text-xs flex items-start gap-2.5 ${styles[tone]} ${className}`}
    >
      <Icon className="w-4 h-4 shrink-0 mt-0.5" />
      <div className="min-w-0 leading-relaxed">
        {title && <div className="font-semibold mb-0.5">{title}</div>}
        <div>{children}</div>
      </div>
    </div>
  );
};

export const KbdShortcut: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => (
  <kbd
    className={`inline-flex items-center px-1.5 py-0.5 rounded border border-zinc-200 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 font-mono text-[10px] font-medium text-zinc-600 dark:text-zinc-300 leading-none ${className}`}
  >
    {children}
  </kbd>
);

export interface MetricTileProps {
  label: string;
  value: string | number;
  helper?: string;
  onClick?: () => void;
}

export const MetricTile: React.FC<MetricTileProps> = ({
  label,
  value,
  helper,
  onClick,
}) => {
  const content = (
    <>
      <div className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">{label}</div>
      <div className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 tabular-nums mt-0.5">
        {value}
      </div>
      {helper && (
        <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 truncate">
          {helper}
        </div>
      )}
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="w-full text-start rounded-xl bg-white dark:bg-[#171514] border border-zinc-200/90 dark:border-zinc-800/90 hover:border-zinc-300 dark:hover:border-zinc-700 px-4 py-3 transition-colors cursor-pointer"
      >
        {content}
      </button>
    );
  }

  return (
    <div className="rounded-xl bg-white dark:bg-[#171514] border border-zinc-200/90 dark:border-zinc-800/90 px-4 py-3">
      {content}
    </div>
  );
};

export const SkeletonLine: React.FC<{ className?: string }> = ({ className = 'h-4 w-full' }) => (
  <div className={`rounded bg-zinc-200/70 dark:bg-zinc-800/80 ${className}`} aria-hidden="true" />
);

interface WorkspaceErrorBoundaryProps {
  resetKey: string;
  children: React.ReactNode;
}
interface WorkspaceErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class WorkspaceErrorBoundary extends React.Component<
  WorkspaceErrorBoundaryProps,
  WorkspaceErrorBoundaryState
> {
  declare props: Readonly<WorkspaceErrorBoundaryProps>;
  declare state: WorkspaceErrorBoundaryState;
  declare setState: (
    state:
      | WorkspaceErrorBoundaryState
      | Partial<WorkspaceErrorBoundaryState>
      | ((prevState: Readonly<WorkspaceErrorBoundaryState>) => WorkspaceErrorBoundaryState | Partial<WorkspaceErrorBoundaryState> | null)
      | null
  ) => void;

  constructor(props: WorkspaceErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): WorkspaceErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unable to load this workspace module.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Workspace render error:', error, info);
  }

  componentDidUpdate(prevProps: WorkspaceErrorBoundaryProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false, errorMessage: '' });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
          <StatusBanner tone="error" title="Workspace failed to load">
            <p className="mb-3">{this.state.errorMessage}</p>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => this.setState({ hasError: false, errorMessage: '' })}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retry Workspace</span>
            </Button>
          </StatusBanner>
        </div>
      );
    }
    return this.props.children;
  }
}
