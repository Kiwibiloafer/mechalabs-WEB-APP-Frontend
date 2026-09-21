import * as React from "react";
import { cn } from "@/utils/cn";

interface LoadingStateProps {
  message?: string;
  fullScreen?: boolean;
  className?: string;
}

export function LoadingState({
  message = "Loading...",
  fullScreen = false,
  className,
}: LoadingStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-4",
        fullScreen ? "min-h-screen" : "min-h-[200px]",
        className
      )}
      aria-live="polite"
      aria-label={message}
    >
      {/* Animated block spinner — Neo-Brutalism style */}
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 border-4 border-black" />
        <div className="absolute inset-0 border-4 border-[#f5c400] animate-spin origin-center" style={{ clipPath: "inset(0 50% 50% 0)" }} />
      </div>
      <p className="text-xs font-bold uppercase tracking-widest text-[#6b6b6b]">
        {message}
      </p>
    </div>
  );
}

interface EmptyStateProps {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  title = "Nothing here yet",
  description,
  action,
  icon,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-4 py-16 px-8",
        "border-2 border-dashed border-[#b8b8b8] bg-white",
        className
      )}
    >
      {icon && (
        <div className="text-4xl text-[#b8b8b8]" aria-hidden="true">
          {icon}
        </div>
      )}
      {!icon && (
        <div
          className="w-12 h-12 border-2 border-[#b8b8b8] flex items-center justify-center"
          aria-hidden="true"
        >
          <span className="text-2xl text-[#b8b8b8]">—</span>
        </div>
      )}
      <div className="text-center">
        <p className="font-bold uppercase tracking-widest text-sm text-black">
          {title}
        </p>
        {description && (
          <p className="text-xs text-[#6b6b6b] mt-1">{description}</p>
        )}
      </div>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

interface ErrorStateProps {
  title?: string;
  message?: string;
  code?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  title = "Something went wrong",
  message = "An error occurred. Please try again.",
  code,
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-4 py-16 px-8",
        "border-2 border-[#e63946] bg-white shadow-[4px_4px_0px_#e63946]",
        className
      )}
      role="alert"
    >
      <div
        className="w-12 h-12 border-2 border-[#e63946] bg-[#e63946] flex items-center justify-center"
        aria-hidden="true"
      >
        <span className="text-white text-xl font-bold">!</span>
      </div>
      <div className="text-center">
        <p className="font-bold uppercase tracking-widest text-sm text-black">
          {title}
        </p>
        <p className="text-xs text-[#6b6b6b] mt-1 max-w-sm">{message}</p>
        {code && (
          <p className="text-[10px] font-mono text-[#909090] mt-2 uppercase">
            Error code: {code}
          </p>
        )}
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="px-4 py-2 text-xs font-bold uppercase tracking-widest border-2 border-black bg-white shadow-[2px_2px_0px_#000] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all duration-100"
        >
          ↺ Retry
        </button>
      )}
    </div>
  );
}
