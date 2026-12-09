import { CircleCheck, Clock3, Flag, CircleX } from "lucide-react";
import { KpiCard, KpiGrid } from "../common/KpiCard";
import { getTransferKPIs } from "../../utils/transferHelpers";

export default function TransferKPIs({ items }) {
  const k = getTransferKPIs(items);
  return (
    <KpiGrid label="Transfer summary">
      <KpiCard label="Pending review" value={k.pending} hint="Awaiting an authorised decision" icon={Clock3} tone="blue" />
      <KpiCard label="High priority" value={k.high} hint="Receiver at or below 1 day of cover" icon={Flag} tone="amber" />
      <KpiCard label="Approved" value={k.approved} hint="Decisions recorded this session" icon={CircleCheck} tone="green" />
      <KpiCard label="Rejected" value={k.rejected} hint="Decisions recorded this session" icon={CircleX} tone="red" />
    </KpiGrid>
  );
}
