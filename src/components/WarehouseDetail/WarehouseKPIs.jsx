
import { Boxes, Flag, Timer, TrendingUp } from "lucide-react";
import { KpiCard, KpiGrid } from "../common/KpiCard";

export default function WarehouseKPIs({
  units,
  days,
  forecast,
  gapWeek,
}) {
  const average =
    forecast.reduce(
      (sum, row) => sum + row.p50,
      0
    ) / Math.max(1, forecast.length);

  return (
    <KpiGrid label="Warehouse forecast indicators">
      <KpiCard label="Current stock" value={Math.round(units)} unit="units" hint="Latest reported stock" icon={Boxes} tone="blue" />
      <KpiCard
        label="Days of coverage"
        value={days.toFixed(1)}
        unit="days"
        hint="At the 28-day demand rate"
        icon={Timer}
        tone={days <= 1 ? "red" : days <= 3 ? "amber" : "green"}
      />
      <KpiCard label="Weekly P50 demand" value={Math.round(average)} unit="units" hint="Average over the 13-week horizon" icon={TrendingUp} tone="cyan" />
      <KpiCard
        label="Projected stock gap"
        value={gapWeek ? `Week ${gapWeek}` : "None"}
        hint={gapWeek ? "Review replenishment options" : "Within the 13-week horizon"}
        icon={Flag}
        tone={gapWeek ? "red" : "green"}
      />
    </KpiGrid>
  );
}
