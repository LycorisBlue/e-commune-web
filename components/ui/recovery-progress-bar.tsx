import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface RecoveryProgressBarProps {
  percentage: number;
  objectif: number;
}

export function RecoveryProgressBar({ percentage, objectif }: RecoveryProgressBarProps) {
  const formattedObjectif = new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "XOF",
    maximumFractionDigits: 0,
  }).format(objectif);

  return (
    <Card className="transition-all duration-200 hover:border-primary/20 hover:bg-muted/10">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">Taux de recouvrement</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between mb-2">
          <span className="text-3xl tracking-tight font-bold text-primary">{percentage}%</span>
          <span className="text-xs text-muted-foreground">Objectif : {formattedObjectif}</span>
        </div>
        <Progress value={percentage} className="h-3" />
      </CardContent>
    </Card>
  );
}
