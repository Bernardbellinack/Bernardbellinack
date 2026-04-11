import { cn } from "@/lib/utils";

interface ProgressBarProps {
  value: number;
  max?: number;
  label?: string;
  showPercent?: boolean;
  size?: "sm" | "md" | "lg";
  color?: "brand" | "success" | "warning";
  className?: string;
}

export default function ProgressBar({
  value,
  max = 100,
  label,
  showPercent = false,
  size = "md",
  color = "brand",
  className,
}: ProgressBarProps) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));

  const heights = { sm: "h-1.5", md: "h-2.5", lg: "h-4" };
  const colors = {
    brand: "bg-brand-600",
    success: "bg-success-500",
    warning: "bg-warning-500",
  };

  return (
    <div className={cn("space-y-1", className)}>
      {(label || showPercent) && (
        <div className="flex justify-between text-xs text-gray-600">
          {label && <span>{label}</span>}
          {showPercent && <span>{Math.round(pct)}%</span>}
        </div>
      )}
      <div className={cn("w-full bg-gray-200 rounded-full overflow-hidden", heights[size])}>
        <div
          className={cn("h-full rounded-full transition-all duration-500", colors[color])}
          style={{ width: `${pct}%` }}
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
    </div>
  );
}
