import { useMemo, useState } from "react";
import ReportKPIs from "../../components/ReportsHistory/ReportKPIs";
import PerformanceChart from "../../components/ReportsHistory/PerformanceChart";
import ActivityBreakdown from "../../components/ReportsHistory/ActivityBreakdown";
import WarehousePerformance from "../../components/ReportsHistory/WarehousePerformance";
import RecentActivity from "../../components/ReportsHistory/RecentActivity";
import { Download } from "lucide-react";
import PageHeader from "../../components/layout/PageHeader";
import ReportTabs from "../../components/ReportsHistory/ReportTabs";
import HistoryTable from "../../components/ReportsHistory/HistoryTable";
import {
  reportPeriods, reportKpis, periodMetrics, performanceData,
  activityBreakdown, warehousePerformance, recentActivity, historyRecords,
} from "../../data/reportsData";
import { reportTabs, tableCopy, filterReportRecords, exportRecordsToCsv } from "../../utils/reportHelpers";
import "./Reports.css";
import Select from "../../components/common/Select";
import ProductionDraftReview from "../../components/ReportsHistory/ProductionDraftReview";
import { useAuth } from "../../context/AuthContext";
import { ACTIONS } from "../../config/roles";

export default function ReportsHistoryPage() {
  const { can } = useAuth();
  const isManager = can(ACTIONS.PRODUCTION_REVIEW);
  const tabs = isManager
    ? [{ id: "production", label: "Production Drafts" }, ...reportTabs]
    : reportTabs;

  const [period, setPeriod] = useState("30");
  const [activeTab, setActiveTab] = useState(isManager ? "production" : "overview");
  const [medicine, setMedicine] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [city, setCity] = useState("all");

  const metrics = periodMetrics[period];
  const filteredRecords = useMemo(
    () => filterReportRecords(historyRecords, { tab: activeTab, search, status, city, medicine, fromDate, toDate }),
    [activeTab, search, status, city, medicine, fromDate, toDate]
  );

  const resetFilters = () => {
    setSearch("");
    setStatus("all");
    setCity("all");
    setMedicine("all");
    setFromDate("");
    setToDate("");
  };

  const exportReport = () => {
    const csv = exportRecordsToCsv(filteredRecords);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "NexusFlow_Reports_History.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rh-page">
      <PageHeader
        eyebrow="Insights · Analytics & audit"
        title="Reports"
        accent={isManager ? "& Production Drafts" : "& History"}
        description={isManager
          ? "Review production-request drafts, then follow network performance and the decision history."
          : "Network performance, transfer and procurement activity, and a searchable history across all 62 warehouses."}
        actions={
          <>
            <label className="rh-period">
              <span>Period</span>
              <Select size="sm" aria-label="Report period" value={period} onChange={(event) => setPeriod(event.target.value)}>
                {reportPeriods.map((item) => <option value={item.value} key={item.value}>{item.label}</option>)}
              </Select>
            </label>
            <button type="button" className="nf-btn nf-btn-primary" onClick={exportReport}><Download size={15} /> Export report</button>
          </>
        }
      />

      <ReportTabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === "production" ? (
        <ProductionDraftReview />
      ) : (
      <>
      <ReportKPIs kpis={reportKpis} metrics={metrics} />

      <section className="nf-row nf-row-2-1">
        <PerformanceChart data={performanceData} />
        <ActivityBreakdown items={activityBreakdown} />
      </section>

      <section className="nf-row nf-row-2">
        <WarehousePerformance warehouses={warehousePerformance} />
        <RecentActivity activities={recentActivity} />
      </section>

      <HistoryTable
        records={filteredRecords}
        title={tableCopy[activeTab][0]}
        description={tableCopy[activeTab][1]}
        search={search}
        onSearchChange={setSearch}
        status={status}
        onStatusChange={setStatus}
        city={city}
        onCityChange={setCity}
        medicine={medicine}
        onMedicineChange={setMedicine}
        fromDate={fromDate}
        onFromDateChange={setFromDate}
        toDate={toDate}
        onToDateChange={setToDate}
        onReset={resetFilters}
      />
      </>
      )}

    </div>
  );
}
