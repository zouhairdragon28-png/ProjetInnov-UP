import { S } from "../styles.js";

export default function LoginPage({ loginForm, setLoginForm, handleLogin, error }) {
  const DEMO = [
    { role: "Enseignant",  email: "prof@univ.ma",        pw: "prof123"  },
    { role: "Commission",  email: "commission@univ.ma",   pw: "comm123"  },
    { role: "Admin",       email: "admin@univ.ma",        pw: "admin123" },
    { role: "Partenaire",  email: "partner@ocp.ma",       pw: "part123"  },
  ];

  const roleColors = {
    "Enseignant": { bg: "#E6F1FB", color: "#0C447C" },
    "Commission": { bg: "#EEEDFE", color: "#3C3489" },
    "Admin":      { bg: "#FAEEDA", color: "#633806" },
    "Partenaire": { bg: "#E1F5EE", color: "#085041" },
  };

  const fillDemo = (email, pw) => {
    setLoginForm({ email, password: pw });
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0a1628 0%, #0f3d2e 50%, #0a1628 100%)",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "var(--font-sans)", padding: 20,
    }}>
      {/* Background decoration */}
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        {[...Array(6)].map((_, i) => (
          <div key={i} style={{
            position: "absolute",
            width: 200 + i * 60, height: 200 + i * 60,
            borderRadius: "50%",
            border: "1px solid rgba(15,110,86,0.15)",
            top: `${10 + i * 12}%`, left: `${5 + i * 8}%`,
          }} />
        ))}
      </div>

      <div style={{ width: 420, position: "relative" }}>
        {/* Logo area */}
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ width: 52, height: 52, borderRadius: 14, background: "#0F6E56", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px", boxShadow: "0 0 0 3px rgba(15,110,86,0.3)" }}>
            <i className="ti ti-rocket" style={{ fontSize: 26, color: "#fff" }} />
          </div>
          <div style={{ fontSize: 22, fontWeight: 700, color: "#fff", letterSpacing: "-0.5px" }}>ProjetInnov'UP</div>
          <div style={{ fontSize: 13, color: "rgba(255,255,255,0.55)", marginTop: 4 }}>Plateforme universitaire des projets innovants</div>
        </div>

        {/* Login card */}
        <div style={{ background: "#fff", borderRadius: 16, padding: "28px 28px 24px", boxShadow: "0 24px 60px rgba(0,0,0,0.35)" }}>
          <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 20 }}>Connexion</div>
          <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div>
              <label style={S.label}>Email institutionnel</label>
              <div style={{ position: "relative" }}>
                <i className="ti ti-at" style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--color-text-tertiary)", fontSize: 15 }} />
                <input id="login-email" style={{ ...S.input, paddingLeft: 34 }}
                  type="email" placeholder="prof@univ.ma"
                  value={loginForm.email}
                  onChange={e => setLoginForm({ ...loginForm, email: e.target.value })}
                  required autoComplete="username"
                />
              </div>
            </div>
            <div>
              <label style={S.label}>Mot de passe</label>
              <div style={{ position: "relative" }}>
                <i className="ti ti-lock" style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--color-text-tertiary)", fontSize: 15 }} />
                <input id="login-password" style={{ ...S.input, paddingLeft: 34 }}
                  type="password" placeholder="••••••••"
                  value={loginForm.password}
                  onChange={e => setLoginForm({ ...loginForm, password: e.target.value })}
                  required autoComplete="current-password"
                />
              </div>
            </div>
            {error && (
              <div style={{ background: "var(--color-background-danger)", color: "var(--color-text-danger)", padding: "9px 12px", borderRadius: 8, fontSize: 13, display: "flex", gap: 8, alignItems: "center" }}>
                <i className="ti ti-alert-circle" /> {error}
              </div>
            )}
            <button id="login-submit" type="submit" style={{ ...S.btn(), width: "100%", justifyContent: "center", padding: "10px", marginTop: 4, fontSize: 14 }}>
              <i className="ti ti-login" /> Se connecter
            </button>
          </form>

          {/* Demo accounts */}
          <div style={{ marginTop: 20, padding: "14px", background: "var(--color-background-secondary)", borderRadius: 10 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: "var(--color-text-tertiary)", marginBottom: 10, letterSpacing: "0.05em", textTransform: "uppercase" }}>Comptes de démonstration</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {DEMO.map(d => {
                const c = roleColors[d.role];
                return (
                  <button key={d.role} type="button" onClick={() => fillDemo(d.email, d.pw)}
                    style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "7px 10px", borderRadius: 8, border: "1px solid var(--color-border-tertiary)", background: "#fff", cursor: "pointer", transition: "background 0.15s" }}
                    onMouseOver={e => e.currentTarget.style.background = "var(--color-background-secondary)"}
                    onMouseOut={e => e.currentTarget.style.background = "#fff"}>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <span style={{ ...c, display: "inline-block", padding: "2px 8px", borderRadius: 99, fontSize: 10, fontWeight: 600 }}>{d.role}</span>
                      <span style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>{d.email}</span>
                    </div>
                    <span style={{ fontSize: 10, color: "var(--color-text-tertiary)", fontFamily: "var(--font-mono)" }}>{d.pw}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <p style={{ textAlign: "center", fontSize: 11, color: "rgba(255,255,255,0.3)", marginTop: 16 }}>
          © 2025 ProjetInnov'UP · Plateforme sécurisée
        </p>
      </div>
    </div>
  );
}
