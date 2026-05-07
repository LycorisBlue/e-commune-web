import { TrendingDownIcon, TrendingUpIcon, type LucideIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface KpiCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
  trend?: number;
}

export function KpiCard({ title, value, icon: Icon, description, trend }: KpiCardProps) {
  const trendUp = trend !== undefined && trend >= 0;
  const trendDown = trend !== undefined && trend < 0;

  return (
    <Card className="transition-all duration-200 hover:border-primary/20 hover:bg-muted/10 group">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <div className="rounded-full bg-primary/10 p-2 text-primary transition-colors group-hover:bg-primary/20">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl tracking-tight font-bold text-foreground">{value}</span>
          {trend !== undefined && trend !== 0 && (
            <span
              className={cn(
                "inline-flex items-center gap-0.5 text-xs font-medium",
                trendUp && "text-success",
                trendDown && "text-destructive"
              )}
            >
              {trendUp ? (
                <TrendingUpIcon className="size-3" aria-hidden="true" />
              ) : (
                <TrendingDownIcon className="size-3" aria-hidden="true" />
              )}
              {Math.abs(trend)}%
            </span>
          )}
        </div>
        {description && (
          <p className="text-xs text-muted-foreground mt-1">{description}</p>
        )}
      </CardContent>
    </Card>
  );
}
