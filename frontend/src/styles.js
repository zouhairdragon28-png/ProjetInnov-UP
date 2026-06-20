/* Shared inline style object used across all components */
export const S = {
  /* Layout */
  app:      { minHeight: "100vh", background: "var(--color-background-tertiary)", fontFamily: "var(--font-sans)", color: "var(--color-text-primary)" },
  layout:   { display: "flex", minHeight: "calc(100vh - 52px)" },
  content:  { flex: 1, padding: 20, overflowY: "auto", maxHeight: "calc(100vh - 52px)" },

  /* Topbar */
  topbar: {
    background: "var(--color-background-primary)",
    borderBottom: "1px solid var(--color-border-tertiary)",
    padding: "0 20px", height: 52,
    display: "flex", alignItems: "center", justifyContent: "space-between",
    position: "sticky", top: 0, zIndex: 100,
    boxShadow: "var(--shadow-sm)",
  },

  /* Sidebar */
  sidebar: {
    width: 210, flexShrink: 0,
    background: "var(--color-background-primary)",
    borderRight: "1px solid var(--color-border-tertiary)",
    padding: "8px 0",
    display: "flex", flexDirection: "column",
    overflowY: "auto",
    position: "sticky", top: 52, height: "calc(100vh - 52px)",
  },
  navItem: (active) => ({
    display: "flex", alignItems: "center", gap: 9,
    padding: "9px 16px", fontSize: 13, cursor: "pointer",
    color: active ? "var(--color-text-primary)" : "var(--color-text-secondary)",
    fontWeight: active ? 500 : 400,
    background: active ? "var(--color-background-secondary)" : "transparent",
    borderLeft: active ? "2px solid #0F6E56" : "2px solid transparent",
    transition: "all 0.15s ease",
    position: "relative",
  }),
  navSection: { fontSize: 10, fontWeight: 600, letterSpacing: "0.08em", color: "var(--color-text-tertiary)", padding: "16px 16px 4px", textTransform: "uppercase" },

  /* Cards */
  card: { background: "var(--color-background-primary)", borderRadius: "var(--border-radius-lg)", border: "1px solid var(--color-border-tertiary)", padding: "16px 20px", marginBottom: 14 },
  cardSm: { background: "var(--color-background-primary)", borderRadius: "var(--border-radius-md)", border: "1px solid var(--color-border-tertiary)", padding: "12px 16px" },

  /* Forms */
  input:    { width: "100%", padding: "9px 12px", borderRadius: "var(--border-radius-md)", border: "1px solid var(--color-border-secondary)", background: "var(--color-background-primary)", color: "var(--color-text-primary)", fontSize: 13, boxSizing: "border-box", transition: "border-color 0.15s" },
  textarea: { width: "100%", padding: "9px 12px", borderRadius: "var(--border-radius-md)", border: "1px solid var(--color-border-secondary)", background: "var(--color-background-primary)", color: "var(--color-text-primary)", fontSize: 13, minHeight: 100, boxSizing: "border-box", fontFamily: "var(--font-sans)", resize: "vertical", transition: "border-color 0.15s" },
  select:   { width: "100%", padding: "9px 12px", borderRadius: "var(--border-radius-md)", border: "1px solid var(--color-border-secondary)", background: "var(--color-background-primary)", color: "var(--color-text-primary)", fontSize: 13, boxSizing: "border-box" },
  label:    { fontSize: 12, fontWeight: 500, color: "var(--color-text-secondary)", marginBottom: 5, display: "block" },

  /* Buttons */
  btn: (color) => ({
    padding: "8px 16px", borderRadius: "var(--border-radius-md)",
    border: "none", cursor: "pointer", fontSize: 13, fontWeight: 500,
    background: color || "#0F6E56", color: "#fff",
    transition: "filter 0.15s, transform 0.1s",
    display: "inline-flex", alignItems: "center", gap: 6,
  }),
  btnOutline: {
    padding: "8px 16px", borderRadius: "var(--border-radius-md)",
    border: "1px solid var(--color-border-secondary)", cursor: "pointer",
    fontSize: 13, background: "transparent", color: "var(--color-text-primary)",
    transition: "background 0.15s",
    display: "inline-flex", alignItems: "center", gap: 6,
  },
  btnSm: (color) => ({
    padding: "5px 12px", borderRadius: "var(--border-radius-md)",
    border: "none", cursor: "pointer", fontSize: 12, fontWeight: 500,
    background: color || "#0F6E56", color: "#fff",
  }),

  /* Grids */
  grid2: { display: "grid", gridTemplateColumns: "repeat(2, minmax(0,1fr))", gap: 14 },
  grid3: { display: "grid", gridTemplateColumns: "repeat(3, minmax(0,1fr))", gap: 14 },
  grid4: { display: "grid", gridTemplateColumns: "repeat(4, minmax(0,1fr))", gap: 14 },

  /* KPI */
  kpiGrid: { display: "grid", gridTemplateColumns: "repeat(4, minmax(0,1fr))", gap: 12, marginBottom: 20 },
  kpi: { background: "var(--color-background-primary)", borderRadius: "var(--border-radius-lg)", border: "1px solid var(--color-border-tertiary)", padding: "16px", position: "relative", overflow: "hidden" },

  /* Typography */
  pageTitle:    { fontSize: 18, fontWeight: 600, marginBottom: 20, color: "var(--color-text-primary)" },
  sectionTitle: { fontSize: 13, fontWeight: 600, marginBottom: 12, color: "var(--color-text-primary)" },

  /* Progress */
  progressBar:  { height: 6, background: "var(--color-border-tertiary)", borderRadius: 99, overflow: "hidden" },

  /* Avatar */
  avatar: (bg, color, size) => ({
    width: size || 32, height: size || 32, borderRadius: "50%",
    background: bg || "#E1F5EE", display: "flex", alignItems: "center",
    justifyContent: "center", fontSize: size ? size * 0.35 : 11,
    fontWeight: 600, color: color || "#085041", flexShrink: 0,
  }),
  avatarSq: (bg, color) => ({
    width: 36, height: 36, borderRadius: 8,
    background: bg || "#E6F1FB", display: "flex", alignItems: "center",
    justifyContent: "center", fontSize: 11, fontWeight: 700,
    color: color || "#0C447C", flexShrink: 0,
  }),

  /* Misc */
  notifDot: (c) => ({ width: 8, height: 8, borderRadius: "50%", background: c, flexShrink: 0, marginTop: 4 }),
  divider:  { borderTop: "1px solid var(--color-border-tertiary)", margin: "12px 0" },
  empty:    { textAlign: "center", color: "var(--color-text-tertiary)", padding: "32px 16px", fontSize: 13 },

  /* Modal */
  modalOverlay: { position: "fixed", inset: 0, background: "rgba(10,10,10,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 },
  modal:        { background: "var(--color-background-primary)", borderRadius: "var(--border-radius-xl)", border: "1px solid var(--color-border-tertiary)", padding: 28, width: "100%", maxWidth: 560, boxShadow: "var(--shadow-modal)", maxHeight: "90vh", overflowY: "auto" },
  modalLg:      { background: "var(--color-background-primary)", borderRadius: "var(--border-radius-xl)", border: "1px solid var(--color-border-tertiary)", padding: 28, width: "100%", maxWidth: 720, boxShadow: "var(--shadow-modal)", maxHeight: "92vh", overflowY: "auto" },
};
