import Select from "../common/Select";

export default function RecommendationFilters({
  search,
  onSearchChange,
  priority,
  onPriorityChange,
  status,
  onStatusChange,
  onNewProposal,
}) {
  return (
    <section className="tr-panel tr-filters">
      <label className="tr-search">
        <span>SEARCH RECOMMENDATIONS</span>

        <input
          type="search"
          placeholder="Medicine, city, warehouse, ID..."
          value={search}
          onChange={e =>
            onSearchChange(e.target.value)
          }
        />
      </label>

      <label>
        <span>PRIORITY</span>
        <Select
          value={priority}
          onChange={e =>
            onPriorityChange(e.target.value)
          }
        >
          <option value="all">All priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </Select>
      </label>

      <label>
        <span>STATUS</span>
        <Select
          value={status}
          onChange={e =>
            onStatusChange(e.target.value)
          }
        >
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </Select>
      </label>

      {onNewProposal && (
        <button
          type="button"
          className="nf-btn nf-btn-primary tr-new-proposal"
          onClick={onNewProposal}
        >
          + Manual proposal
        </button>
      )}
    </section>
  );
}
