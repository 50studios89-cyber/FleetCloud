import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";

interface UsageIndicatorProps {
  current: number;
  max: number;
  className?: string;
}

const UsageIndicator = ({ current, max, className }: UsageIndicatorProps) => {
  const { t } = useTranslation();
  const percentage = Math.min((current / max) * 100, 100);
  const isAtLimit = current >= max;
  const isNearLimit = percentage >= 80;

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="flex items-center gap-1.5">
        <span
          className={cn(
            "text-sm font-medium",
            isAtLimit
              ? "text-destructive"
              : isNearLimit
              ? "text-warning"
              : "text-muted-foreground"
          )}
        >
          {current}/{max}
        </span>
        <span className="text-xs text-muted-foreground">{t("limits.used")}</span>
      </div>
      <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
        <div
          className={cn(
            "h-full rounded-full transition-all",
            isAtLimit
              ? "bg-destructive"
              : isNearLimit
              ? "bg-warning"
              : "bg-primary"
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};

export default UsageIndicator;
