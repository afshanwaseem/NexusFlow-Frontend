import { ArrowLeftRight, Ban, Gauge, Timer } from "lucide-react";
import { KpiCard, KpiGrid } from "../common/KpiCard";

const ICONS = { coverage: Timer, accuracy: Gauge, completed: ArrowLeftRight, reviewed: Ban };
const TONES = { green: "green", blue: "blue", violet: "violet", amber: "amber" };

export default function ReportKPIs({ kpis, metrics }) {
  return (
    <KpiGrid label="Report summary metrics">
      {kpis.map(item => (
        <KpiCard
          key={item.key}
          label={item.label}
          value={metrics[item.key] ?? item.value}
          unit={item.suffix}
          hint={item.change}
          icon={ICONS[item.key]}
          tone={TONES[item.tone] || "blue"}
        />
      ))}
    </KpiGrid>
  );
}
