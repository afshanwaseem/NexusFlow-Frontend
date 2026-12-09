export const updateConfigurationValue = (
  configuration,
  section,
  key,
  value
) => {
  return {
    ...configuration,
    [section]: {
      ...configuration[section],
      [key]: value,
    },
  };
};

export const getConfigurationStats = (configuration) => {
  return {
    warehouses: configuration.warehouses.length,
    models: configuration.models.length,
    alerts: Object.keys(configuration.alerts).filter(
      (key) => typeof configuration.alerts[key] === "boolean"
    ).length,
    integrations: configuration.integrations.length,
  };
};

export const getStatusClass = (status) => {
  const normalizedStatus = status?.toLowerCase().replace(/\s+/g, "-");

  if (normalizedStatus === "active") return "config-status-active";
  if (normalizedStatus === "inactive") return "config-status-inactive";
  if (normalizedStatus === "demo-mode" || normalizedStatus === "pending-setup") return "config-status-demo";

  return "config-status-default";
};