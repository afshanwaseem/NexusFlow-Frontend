function SaveBar({ onSave, onReset, saving }) {
  return (
    <div className="config-save-bar">
      <div className="config-save-info">
        <span className="config-save-dot" />
        <span>Review your changes, then save or discard them.</span>
      </div>

      <div className="config-save-actions">
        <button
          type="button"
          className="config-btn config-btn-secondary"
          onClick={onReset}
          disabled={saving}
        >
          Discard
        </button>

        <button
          type="button"
          className="config-btn config-btn-primary"
          onClick={onSave}
          disabled={saving}
        >
          {saving ? "Saving..." : "Save Changes"}
          {!saving && <span>→</span>}
        </button>
      </div>
    </div>
  );
}

export default SaveBar;