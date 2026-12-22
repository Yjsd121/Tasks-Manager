export function getcolor(valor: string) {
  const normalized = (valor || "").toLowerCase();

  if (normalized === "high") {
    return {
      accent: "var(--danger)",
      badgeBg: "var(--danger-soft)",
      badgeText: "var(--danger)",
      label: "High",
    };
  }

  if (normalized === "medium") {
    return {
      accent: "var(--warning)",
      badgeBg: "var(--warning-soft)",
      badgeText: "var(--warning)",
      label: "Medium",
    };
  }

  return {
    accent: "var(--success)",
    badgeBg: "var(--success-soft)",
    badgeText: "var(--success)",
    label: "Low",
  };
}
