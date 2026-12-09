import { statusClass } from "../../utils/reportHelpers";
import { NETWORK, REGIONS } from "../../data/overviewData";
import Select from "../common/Select";

export default function HistoryTable({
  records, title, description, search, onSearchChange,
  status, onStatusChange, city, onCityChange, onReset,
  medicine, onMedicineChange, fromDate, onFromDateChange, toDate, onToDateChange,
}) {
  return (
    <section className="rh-card rh-table-card">
      <div className="rh-card-head">
        <div><h3>{title}</h3><p>{description}</p></div>
        <span className="rh-pill rh-pill-blue">{records.length} RECORDS</span>
      </div>

      <div className="rh-table-tools">
        <input
          className="rh-field rh-search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search ID, warehouse, medicine or action…"
          aria-label="Search history records"
        />
        <Select className="rh-field" value={status} onChange={(event) => onStatusChange(event.target.value)} aria-label="Filter by status">
          <option value="all">All statuses</option>
          {["Completed", "Approved", "Reviewed", "Pending", "Rejected"].map((item) => <option key={item}>{item}</option>)}
        </Select>
        <Select className="rh-field" value={city} onChange={(event) => onCityChange(event.target.value)} aria-label="Filter by city">
          <option value="all">All cities</option>
          {REGIONS.map((region) => (
            <optgroup key={region} label={region}>
              {NETWORK.cities.filter((c) => c.province === region).map((c) => c.name).sort().map((name) => <option key={name} value={name}>{name}</option>)}
            </optgroup>
          ))}
        </Select>
        <Select className="rh-field" value={medicine} onChange={(event) => onMedicineChange(event.target.value)} aria-label="Filter by medicine">
          <option value="all">All medicines</option>
          {NETWORK.medicines.map((m) => <option key={m} value={m}>{m}</option>)}
        </Select>
        <label className="rh-date"><span>From</span><input type="date" value={fromDate} onChange={(event) => onFromDateChange(event.target.value)} aria-label="From date" /></label>
        <label className="rh-date"><span>To</span><input type="date" value={toDate} onChange={(event) => onToDateChange(event.target.value)} aria-label="To date" /></label>
        <button type="button" className="nf-btn" onClick={onReset}>Reset filters</button>
      </div>

      <div className="rh-table-scroll">
        <table className="rh-table">
          <thead><tr>
            <th>Record ID</th><th>Record type</th><th>Warehouse / Route</th>
            <th>Medicine</th><th>Quantity / Detail</th><th>Date</th><th>Status</th>
          </tr></thead>
          <tbody>
            {records.length ? records.map((record) => (
              <tr key={record.id}>
                <td className="rh-record-id">{record.id}</td>
                <td>{record.type}</td><td>{record.route}</td><td>{record.medicine}</td>
                <td>{record.detail}</td><td>{record.date}</td>
                <td><span className={`rh-status ${statusClass(record.status)}`}>{record.status}</span></td>
              </tr>
            )) : <tr><td colSpan="7" className="rh-empty">No records match the selected filters.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}
