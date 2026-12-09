import PageHeader from "../layout/PageHeader";

function ConfigurationHeader({ onReset }) {
  return (
    <PageHeader
      eyebrow="Administration · System settings"
      title="Configuration"
      description="System preferences, the 62-warehouse register, alert thresholds, AI model status, users and integrations."
      actions={
        <button className="nf-btn" type="button" onClick={onReset}>
          Restore defaults
        </button>
      }
    />
  );
}

export default ConfigurationHeader;
