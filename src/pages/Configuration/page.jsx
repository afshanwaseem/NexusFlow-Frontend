import { useState } from "react";

import { loadConfiguration, resetConfiguration, saveConfiguration, validateConfiguration } from "../../data/configStore";
import { updateConfigurationValue } from "../../utils/configurationHelpers";

import ConfigurationHeader from "../../components/Configuration/ConfigurationHeader";
import ConfigurationNav from "../../components/Configuration/ConfigurationNav";
import ConfigurationOverview from "../../components/Configuration/ConfigurationOverview";
import GeneralSettings from "../../components/Configuration/GeneralSettings";
import WarehouseSettings from "../../components/Configuration/WarehouseSettings";
import AlertSettings from "../../components/Configuration/AlertSettings";
import AIModelSettings from "../../components/Configuration/AIModelSettings";
import UserAccessSettings from "../../components/Configuration/UserAccessSettings";
import IntegrationSettings from "../../components/Configuration/IntegrationSettings";
import SaveBar from "../../components/Configuration/SaveBar";
import ThresholdSettings from "../../components/Configuration/ThresholdSettings";
import MedicineCatalogue from "../../components/Configuration/MedicineCatalogue";

import "./Configuration.css";

function ConfigurationPage() {
  const [configuration, setConfiguration] = useState(loadConfiguration);
  const [errors, setErrors] = useState([]);

  const [activeSection, setActiveSection] = useState("overview");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");

  const handleChange = (section, key, value) => {
    setConfiguration((previous) =>
      updateConfigurationValue(previous, section, key, value)
    );
  };

  const handleWarehouseChange = (warehouseId, key, value) => {
    setConfiguration((previous) => ({
      ...previous,
      warehouses: previous.warehouses.map((warehouse) =>
        warehouse.id === warehouseId
          ? { ...warehouse, [key]: value }
          : warehouse
      ),
    }));
  };

  const handleThresholdChange = (warehouseId, medicine, value) => {
    setConfiguration(previous => ({
      ...previous,
      thresholds: {
        ...previous.thresholds,
        [warehouseId]: { ...previous.thresholds[warehouseId], [medicine]: value },
      },
    }));
  };

  const handleApplyAll = (medicine, value) => {
    setConfiguration(previous => ({
      ...previous,
      thresholds: Object.fromEntries(
        Object.entries(previous.thresholds).map(([id, byMedicine]) => [id, { ...byMedicine, [medicine]: value }])
      ),
    }));
    setToast(`${medicine} safety stock set to ${value} days for all warehouses. Save to keep it.`);
    window.setTimeout(() => setToast(""), 3000);
  };

  const handleMedicineChange = (id, name) => {
    setConfiguration(previous => ({
      ...previous,
      medicines: previous.medicines.map(m => (m.id === id ? { ...m, name } : m)),
    }));
  };

  // Discard unsaved edits and return to the last saved configuration.
  const handleDiscard = () => {
    setConfiguration(loadConfiguration());
    setErrors([]);
    setToast("Unsaved changes discarded.");
    window.setTimeout(() => setToast(""), 3000);
  };

  // Restore the network defaults.
  const handleReset = () => {
    setConfiguration(resetConfiguration());
    setErrors([]);
    setToast("Configuration restored to network defaults.");
    window.setTimeout(() => setToast(""), 3000);
  };

  const handleSave = () => {
    const found = validateConfiguration(configuration);
    setErrors(found);
    if (found.length) {
      setToast("");
      window.setTimeout(() => {
        document.querySelector(".config-errors")?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 50);
      return;
    }

    setSaving(true);
    window.setTimeout(() => {
      try {
        saveConfiguration(configuration);
        setToast("Configuration saved. Screens use the new values from now on.");
      } catch {
        setErrors(["The configuration could not be saved. Nothing was changed."]);
      }
      setSaving(false);
      window.setTimeout(() => setToast(""), 3000);
    }, 400);
  };

  const renderActiveSection = () => {
    switch (activeSection) {
      case "general":
        return (
          <GeneralSettings
            settings={configuration.general}
            onChange={handleChange}
          />
        );

      case "warehouses":
        return (
          <WarehouseSettings
            warehouses={configuration.warehouses}
            onWarehouseChange={handleWarehouseChange}
          />
        );

      case "thresholds":
        return (
          <ThresholdSettings
            thresholds={configuration.thresholds}
            medicines={configuration.medicines}
            onChange={handleThresholdChange}
            onApplyAll={handleApplyAll}
          />
        );

      case "medicines":
        return (
          <MedicineCatalogue
            medicines={configuration.medicines}
            onChange={handleMedicineChange}
          />
        );

      case "alerts":
        return (
          <AlertSettings
            settings={configuration.alerts}
            onChange={handleChange}
          />
        );

      case "models":
        return <AIModelSettings models={configuration.models} />;

      case "users":
        return <UserAccessSettings />;

      case "integrations":
        return (
          <IntegrationSettings integrations={configuration.integrations} />
        );

      default:
        return (
          <ConfigurationOverview
            configuration={configuration}
            onSelect={setActiveSection}
          />
        );
    }
  };

  return (
    <div className="nf-page config-page">
      <ConfigurationHeader onReset={handleReset} />

      <div className="config-layout">
        <ConfigurationNav
          activeSection={activeSection}
          onSelect={setActiveSection}
        />

        <main className="config-main-content">
          {errors.length > 0 && (
            <div className="config-errors" role="alert">
              <strong>Fix these before saving:</strong>
              <ul>
                {errors.map(e => <li key={e}>{e}</li>)}
              </ul>
            </div>
          )}
          {renderActiveSection()}
        </main>
      </div>

      <SaveBar
        onSave={handleSave}
        onReset={handleDiscard}
        saving={saving}
      />

      {toast && (
        <div className="config-toast">
          <span>✓</span>
          {toast}
        </div>
      )}
    </div>
  );
}

export default ConfigurationPage;