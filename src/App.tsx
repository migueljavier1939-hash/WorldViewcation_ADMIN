import { useState, useRef, useEffect, Fragment } from "react";
import logoImg from "@/imports/Logo.jpeg";
import dashboardWelcomeImg from "@/imports/DashboardWelcome.jpeg";

// ─── Types ────────────────────────────────────────────────────────────────────
type View = "login" | "dashboard" | "promos" | "gallery" | "feedback" | "settings";
type Theme = "light" | "dark";

interface User { name: string; email: string; role: string; phone?: string; photo?: string; }
interface Inquiry {
  id: number;
  name: string;
  email: string;
  phone: string;
  destination: string;
  travelDate: string;
  details: Record<string, string>;
  status: "New" | "In Progress" | "Resolved";
  notified: boolean;
  createdAt: string;
}
interface Promo { id: number; title: string; destination: string; discount: string; validUntil: string; active: boolean; photo?: string; }
interface GalleryPhoto { id: number; url: string; caption: string; category: string; }
interface Feedback { id: number; guest: string; rating: number; comment: string; date: string; approved: boolean; screenshot?: string; }

// ─── Seed data ─────────────────────────────────────────────────────────────────



// ─── Icons ──────────────────────────────────────────────────────────────────────
const Icon = {
  Dashboard: () => (
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/>
      <rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>
    </svg>
  ),
  Tag: () => (
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z"/>
      <line x1="7" y1="7" x2="7.01" y2="7"/>
    </svg>
  ),
  Image: () => (
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/>
      <polyline points="21 15 16 10 5 21"/>
    </svg>
  ),
  MessageSquare: () => (
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
    </svg>
  ),
  Settings: () => (
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <circle cx="12" cy="12" r="3"/>
      <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>
    </svg>
  ),
  Logout: () => (
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/>
      <line x1="21" y1="12" x2="9" y2="12"/>
    </svg>
  ),
  Mail: () => (
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
      <polyline points="22,6 12,13 2,6"/>
    </svg>
  ),
  Plus: () => (
    <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
    </svg>
  ),
  Trash: () => (
    <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/>
      <path d="M10 11v6"/><path d="M14 11v6"/>
      <path d="M9 6V4h6v2"/>
    </svg>
  ),
  Eye: () => (
    <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
    </svg>
  ),
  Check: () => (
    <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  ),
  Star: ({ filled }: { filled: boolean }) => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill={filled ? "#e07b20" : "none"} stroke="#e07b20" strokeWidth={2}>
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
    </svg>
  ),
  Upload: () => (
    <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/>
      <path d="M20.39 18.39A5 5 0 0018 9h-1.26A8 8 0 103 16.3"/>
    </svg>
  ),
  Globe: () => (
    <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <circle cx="12" cy="12" r="10"/>
      <line x1="2" y1="12" x2="22" y2="12"/>
      <path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/>
    </svg>
  ),
  Plane: () => (
    <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path d="M17.8 19.2L16 11l3.5-3.5C21 6 21 4 19 2c-2-2-4-1-5.5.5L10 6 1.8 4.2l-1 1.7L9 11 6 14H3l-1 1.5 3 1.5 1.5 3L8 19l1.5-1L9 15l3-3 5 6.2 1.8-1z"/>
    </svg>
  ),
  Users: () => (
    <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/>
      <path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/>
    </svg>
  ),
  TrendingUp: () => (
    <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>
      <polyline points="17 6 23 6 23 12"/>
    </svg>
  ),
  Bell: () => (
    <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/>
    </svg>
  ),
  EyeOpen: () => (
    <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
    </svg>
  ),
  EyeOff: () => (
    <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19"/>
      <line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  ),
  Sun: () => (
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
      <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
    </svg>
  ),
  Moon: () => (
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/>
    </svg>
  ),
};

// ─── Login Page ──────────────────────────────────────────────────────────────────
const CONTACT = {
  emails: ["support@worldviewcationtravelandtours.com", "migueljavier1939@gmail.com"],
  phone: { display: "0915 811 4801", intl: "639158114801" }, // number without + or spaces, used for the links
  viber: true,    // set to false if this number isn't on Viber
  whatsapp: true, // set to false if this number isn't on WhatsApp
};

function ContactDialog({ onClose }: { onClose: () => void }) {
  const [copied, setCopied] = useState("");
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => { closeRef.current?.focus(); }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(text);
      setTimeout(() => setCopied(""), 1500);
    } catch {}
  };

  const pill = { padding: "6px 12px", borderRadius: "8px", border: "1.5px solid #d4e2f0", background: "white", color: "#1e4f91", fontFamily: "Poppins, sans-serif", fontSize: "12px", fontWeight: 600, cursor: "pointer", textDecoration: "none", whiteSpace: "nowrap" } as const;
  const label = { fontFamily: "Poppins, sans-serif", fontSize: "11px", fontWeight: 600, color: "#6b82a0", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "10px" } as const;
  const box = { padding: "12px 14px", background: "#f8fbff", border: "1px solid #e4eef8", borderRadius: "12px", marginBottom: "8px" } as const;
  const value = { fontSize: "14px", color: "#1a2e4a", fontWeight: 500, wordBreak: "break-all", textDecoration: "none" } as const;

  return (
    <div
      onClick={onClose}
      style={{ position: "fixed", inset: 0, zIndex: 200, background: "rgba(2,15,40,0.6)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px", overflowY: "auto" }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-title"
        onClick={e => e.stopPropagation()}
        style={{ position: "relative", width: "100%", maxWidth: "440px", background: "white", borderRadius: "20px", padding: "32px", boxShadow: "0 20px 60px rgba(0,0,0,0.3)" }}
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close"
          style={{ position: "absolute", top: "14px", right: "16px", width: "32px", height: "32px", borderRadius: "50%", border: "none", background: "#f0f5fb", color: "#6b82a0", fontSize: "16px", cursor: "pointer" }}
        >
          ✕
        </button>

        <h2 id="contact-title" style={{ fontFamily: "Poppins, sans-serif", fontSize: "20px", fontWeight: 700, color: "#1a2e4a", marginBottom: "8px", paddingRight: "28px" }}>
          Want to have access? Contact us!
        </h2>
        <p style={{ fontSize: "13px", color: "#6b82a0", lineHeight: 1.5, marginBottom: "22px" }}>
          Tell us your full name and the email address you'd like to sign in with.
        </p>

        <div style={label}>Email</div>
        {CONTACT.emails.map(email => (
          <div key={email} style={{ ...box, display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px" }}>
            <a href={`mailto:${email}`} style={{ ...value, color: "#1e4f91" }}>{email}</a>
            <button type="button" onClick={() => copy(email)} style={pill}>{copied === email ? "Copied ✓" : "Copy"}</button>
          </div>
        ))}

        <div style={{ ...label, marginTop: "20px" }}>Or via Call/SMS</div>
        <div style={box}>
          <div style={{ ...value, marginBottom: "10px" }}>{CONTACT.phone.display}</div>
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
            <a href={`tel:+${CONTACT.phone.intl}`} style={pill}>Call</a>
            <a href={`sms:+${CONTACT.phone.intl}`} style={pill}>Text</a>
            {CONTACT.viber && (
              <a href={`viber://chat?number=%2B${CONTACT.phone.intl}`} style={pill}>Viber</a>
            )}
            {CONTACT.whatsapp && (
              <a href={`https://wa.me/${CONTACT.phone.intl}`} target="_blank" rel="noopener noreferrer" style={pill}>WhatsApp</a>
            )}
            <button type="button" onClick={() => copy(CONTACT.phone.display)} style={pill}>
              {copied === CONTACT.phone.display ? "Copied ✓" : "Copy"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function LoginPage({ onLogin }: { onLogin: (u: User) => void }) {
  const [contactOpen, setContactOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handle = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email || !password) { setError("Please fill in all fields."); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) onLogin(data as User);
      else setError(data.error ?? "Sign in failed. Please try again.");
    } catch {
      setError("Couldn't reach the server. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #1e4f91 0%, #2563b0 50%, #3b9ede 100%)", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        {[...Array(6)].map((_, i) => (
          <div key={i} style={{ position: "absolute", borderRadius: "50%", background: "rgba(255,255,255,0.04)", width: `${120 + i * 80}px`, height: `${120 + i * 80}px`, top: `${10 + i * 12}%`, left: `${-5 + i * 18}%` }} />
        ))}
      </div>
      <div style={{ width: "100%", maxWidth: "440px", position: "relative" }}>
        {/* Logo card */}
        <div style={{ textAlign: "center", marginBottom: "28px" }}>
          <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: "12px" }}>
            <img src={logoImg} alt="World Viewcation Travel & Tours logo" style={{ width: "110px", height: "110px", borderRadius: "20px", objectFit: "cover", border: "3px solid rgba(255,255,255,0.3)", boxShadow: "0 8px 32px rgba(0,0,0,0.25)" }} />
            <div>
              <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: "18px", color: "white", lineHeight: 1.2 }}>World Viewcation</div>
              <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 400, fontSize: "13px", color: "rgba(255,255,255,0.7)", letterSpacing: "0.08em", textTransform: "uppercase" }}>Travel & Tours</div>
            </div>
          </div>
        </div>

        <div style={{ background: "white", borderRadius: "20px", padding: "36px", boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }}>
          <h2 style={{ fontFamily: "Poppins, sans-serif", fontSize: "22px", fontWeight: 700, color: "#1a2e4a", marginBottom: "4px" }}>Admin Sign In</h2>
          <p style={{ color: "#6b82a0", fontSize: "14px", marginBottom: "28px" }}>Access the admin dashboard</p>

          {error && (
            <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "10px", padding: "12px 14px", marginBottom: "20px", color: "#b91c1c", fontSize: "13px" }}>
              {error}
            </div>
          )}

          <form onSubmit={handle}>
            <div style={{ marginBottom: "16px" }}>
              <label className="form-label">Email Address</label>
              <input className="form-input" type="email" placeholder="Enter your email" value={email} onChange={e => setEmail(e.target.value)} />
            </div>
            <div style={{ marginBottom: "24px" }}>
              <label className="form-label">Password</label>
              <div style={{ position: "relative" }}>
                <input className="form-input" type={showPw ? "text" : "password"} placeholder="Enter your password" value={password} onChange={e => setPassword(e.target.value)} style={{ paddingRight: "42px" }} />
                <button type="button" onClick={() => setShowPw(s => !s)}
                  style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#6b82a0", display: "flex", alignItems: "center", padding: "2px" }}>
                  {showPw ? <Icon.EyeOff /> : <Icon.EyeOpen />}
                </button>
              </div>
            </div>
            <button className="btn-primary" type="submit" style={{ width: "100%", padding: "13px", fontSize: "15px" }} disabled={loading}>
              {loading ? "Signing in…" : "Sign In"}
            </button>
          </form>

          <div style={{ textAlign: "center", marginTop: "20px", fontSize: "13px", color: "#6b82a0" }}>
            Need access?{" "}
            <button
              type="button"
              onClick={() => setContactOpen(true)}
              aria-haspopup="dialog"
              style={{ background: "none", border: "none", padding: 0, color: "#1e4f91", fontWeight: 600, fontFamily: "Poppins, sans-serif", fontSize: "13px", cursor: "pointer" }}
            >
              Contact support
            </button>
          </div>

          
        </div>
      </div>
      {contactOpen && <ContactDialog onClose={() => setContactOpen(false)} />}
    </div>
  );
}

// ─── Sidebar ────────────────────────────────────────────────────────────────────
const NAV = [
  { id: "dashboard", label: "Dashboard", icon: Icon.Dashboard },
  { id: "promos", label: "Promo Creation", icon: Icon.Tag },
  { id: "gallery", label: "Gallery", icon: Icon.Image },
  { id: "feedback", label: "Guest Feedback", icon: Icon.MessageSquare },
  { id: "settings", label: "Settings", icon: Icon.Settings },
] as const;

function Sidebar({ view, setView, user, onLogout }: { view: View; setView: (v: View) => void; user: User; onLogout: () => void }) {
  return (
    <div style={{ width: "240px", minWidth: "240px", height: "100vh", background: "linear-gradient(180deg, #1a3d7c 0%, #1e4f91 60%, #1a4580 100%)", display: "flex", flexDirection: "column", position: "fixed", left: 0, top: 0, zIndex: 100, overflowY: "auto" }}>
      {/* Brand */}
      <div style={{ padding: "24px 20px 20px", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <img src={logoImg} alt="Logo" style={{ width: "44px", height: "44px", borderRadius: "10px", objectFit: "cover", border: "2px solid rgba(255,255,255,0.2)" }} />
          <div>
            <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: "13px", color: "white", lineHeight: 1.3 }}>World Viewcation</div>
            <div style={{ fontFamily: "Poppins, sans-serif", fontSize: "11px", color: "rgba(255,255,255,0.55)", letterSpacing: "0.05em" }}>Admin Panel</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "16px 12px" }}>
        <div style={{ fontFamily: "Poppins, sans-serif", fontSize: "10px", fontWeight: 600, color: "rgba(255,255,255,0.35)", letterSpacing: "0.12em", textTransform: "uppercase", padding: "0 8px", marginBottom: "8px" }}>Main Menu</div>
        {NAV.map(({ id, label, icon: IconComp }) => (
          <button key={id} className={`sidebar-link ${view === id ? "active" : ""}`} style={{ width: "100%", border: "none", textAlign: "left", background: view === id ? "rgba(255,255,255,0.18)" : "transparent" }} onClick={() => setView(id as View)}>
            <span className="link-icon"><IconComp /></span>
            {label}
          </button>
        ))}
      </nav>

      {/* User & Logout */}
      <div style={{ padding: "16px 12px 24px", borderTop: "1px solid rgba(255,255,255,0.1)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 10px", marginBottom: "6px" }}>
          <div style={{ width: "34px", height: "34px", borderRadius: "50%", background: "rgba(90,130,40,0.7)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", fontWeight: 700, color: "white", fontFamily: "Poppins, sans-serif", flexShrink: 0, overflow: "hidden" }}>
            {user.photo ? (
              <img src={user.photo} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : user.name.charAt(0)}
          </div>
          <div style={{ overflow: "hidden" }}>
            <div style={{ fontFamily: "Poppins, sans-serif", fontSize: "13px", fontWeight: 600, color: "white", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user.name}</div>
            <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.5)" }}>{user.role}</div>
          </div>
        </div>
        <button className="sidebar-link" style={{ width: "100%", border: "none", background: "transparent" }} onClick={onLogout}>
          <span className="link-icon"><Icon.Logout /></span>
          Sign Out
        </button>
      </div>
    </div>
  );
}

// ─── Dashboard Home ──────────────────────────────────────────────────────────────
type DashStats = { today: number; total: number; promos: number; feedback: number; unsent: number };
const INQUIRY_STATUSES: Inquiry["status"][] = ["New", "In Progress", "Resolved"];

function DashboardHome({ user }: { user: User }) {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  const [stats, setStats] = useState<DashStats | null>(null);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [openId, setOpenId] = useState<number | null>(null);

  useEffect(() => {
    api("/api/admin/dashboard")
      .then(({ res, data }) => {
        if (res.ok) {
          setStats(data.stats as DashStats);
          setInquiries(data.inquiries as Inquiry[]);
        } else {
          setLoadError("Couldn't load the dashboard numbers.");
        }
      })
      .catch(() => setLoadError("Couldn't reach the server."))
      .finally(() => setLoading(false));
  }, []);

  const changeStatus = async (inq: Inquiry, status: Inquiry["status"]) => {
    setActionError("");
    try {
      const { res, data } = await api(`/api/admin/bookings/${inq.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) setInquiries(list => list.map(i => (i.id === inq.id ? { ...i, status } : i)));
      else setActionError(data.error ?? "Couldn't update the status.");
    } catch {
      setActionError("Couldn't reach the server.");
    }
  };

  const num = (n?: number) => (loading || n === undefined ? "–" : n);
  const stat = [
    { label: "Inquiries Received", value: num(stats?.today), note: "Today", icon: Icon.Mail, color: "#1e4f91", background: "#e8f4fd" },
    { label: "Total Inquiries", value: num(stats?.total), note: "All time", icon: Icon.Users, color: "#5a8228", background: "#edf4e0" },
    { label: "Active Promos", value: num(stats?.promos), note: "Currently live", icon: Icon.Tag, color: "#e07b20", background: "#fff4e8" },
    { label: "Published Feedback", value: num(stats?.feedback), note: "Guest testimonials", icon: Icon.MessageSquare, color: "#2563b0", background: "#eaf2ff" },
  ];

  const statusColor = (s: string) =>
    s === "New" ? { bg: "#e8f4fd", color: "#1e4f91" } : s === "In Progress" ? { bg: "#edf4e0", color: "#5a8228" } : { bg: "#f0fdf4", color: "#166534" };

  const fmtSubmitted = (iso: string) =>
    new Date(iso).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric", timeZone: "Asia/Manila" });
  const fmtTravel = (d: string) =>
    d ? new Date(`${d}T00:00:00`).toLocaleDateString("en-PH", { month: "long", day: "numeric", year: "numeric" }) : "-";

  return (
    <div>
      {/* Greeting */}
      <div style={{
        backgroundColor: "#073f90",
        backgroundImage: `linear-gradient(90deg, rgba(4,42,96,0.98) 0%, rgba(4,42,96,0.9) 42%, rgba(4,42,96,0.12) 72%), url(${dashboardWelcomeImg})`,
        backgroundSize: "100% 100%, auto 100%",
        backgroundPosition: "center, right center",
        backgroundRepeat: "no-repeat",
        borderRadius: "20px",
        padding: "32px 36px",
        marginBottom: "28px",
        minHeight: "270px",
        position: "relative",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
      }}>
        <div style={{ fontFamily: "Poppins, sans-serif", fontSize: "14px", color: "rgba(255,255,255,0.78)", marginBottom: "6px" }}>
          {greeting}, {user.name.split(" ")[0]} 👋
        </div>
        <h1 style={{ fontFamily: "Poppins, sans-serif", fontSize: "28px", fontWeight: 800, color: "white", marginBottom: "8px", lineHeight: 1.2 }}>
          Welcome back to<br />Viewcation Admin
        </h1>
        <p style={{ color: "rgba(255,255,255,0.65)", fontSize: "14px" }}>
          Here's what's happening with your travel inquiries today.
        </p>
        <div style={{ marginTop: "35px", display: "inline-flex", alignItems: "center", gap: "6px", background: "rgba(255,255,255,0.15)", borderRadius: "20px", padding: "6px 14px" }}>
          <span style={{ width: "8px", height: "8px", background: "#7ee07a", borderRadius: "50%", display: "inline-block" }} />
          <span style={{ color: "white", fontSize: "13px", fontFamily: "Poppins, sans-serif" }}>Dashboard is live</span>
        </div>
      </div>

      {/* Status overview */}
      <div className="status-grid" aria-label="Dashboard status overview">
        {stat.map(({ label, value, note, icon: StatIcon, color, background }) => (
          <div key={label} className="stat-card status-card">
            <div className="status-icon" style={{ color, background }}>
              <StatIcon />
            </div>
            <div>
              <div className="status-label">{label}</div>
              <div className="status-value">{value}</div>
              <div className="status-note">{note}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Inquiries Table */}
      <div className="section-card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <h2 style={{ fontFamily: "Poppins, sans-serif", fontSize: "17px", fontWeight: 700, color: "#1a2e4a" }}>Recent Inquiries</h2>
          <span style={{ fontSize: "12px", color: "#6b82a0" }}>Last 7 days</span>
        </div>

        {stats && stats.unsent > 0 && (
          <div role="alert" style={{ background: "#fef9e7", border: "1px solid #fde68a", borderRadius: "10px", padding: "12px 14px", marginBottom: "16px", color: "#92400e", fontSize: "13px" }}>
            {stats.unsent} {stats.unsent === 1 ? "inquiry was" : "inquiries were"} saved, but the email notification didn't send. Look for the "Email not sent" tag below and follow up with the guest directly.
          </div>
        )}
        {loadError && (
          <div role="alert" style={{ color: "#b91c1c", fontSize: "13px", marginBottom: "12px" }}>{loadError}</div>
        )}
        {actionError && (
          <div role="alert" style={{ color: "#b91c1c", fontSize: "13px", marginBottom: "12px" }}>{actionError}</div>
        )}

        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "2px solid #d4e2f0" }}>
                {["Guest Name", "Destination", "Date", "Status"].map(h => (
                  <th key={h} style={{ textAlign: "left", padding: "10px 12px", fontSize: "12px", fontFamily: "Poppins, sans-serif", fontWeight: 600, color: "#6b82a0", textTransform: "uppercase", letterSpacing: "0.06em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {inquiries.map(inq => {
                const sc = statusColor(inq.status);
                const open = openId === inq.id;
                return (
                  <Fragment key={inq.id}>
                    <tr
                      style={{ borderBottom: open ? "none" : "1px solid #f0f5fb", transition: "background 0.15s", cursor: "pointer" }}
                      onClick={() => setOpenId(open ? null : inq.id)}
                      onMouseEnter={e => (e.currentTarget.style.background = "#f8fbff")}
                      onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                    >
                      <td style={{ padding: "13px 12px", fontWeight: 600, fontSize: "14px", color: "#1a2e4a" }}>
                        {inq.name}
                        {!inq.notified && (
                          <span className="badge" style={{ marginLeft: "8px", background: "#fef9e7", color: "#92400e" }}>Email not sent</span>
                        )}
                      </td>
                      <td style={{ padding: "13px 12px", fontSize: "14px", color: "#6b82a0" }}>{inq.destination || "-"}</td>
                      <td style={{ padding: "13px 12px", fontSize: "13px", color: "#6b82a0" }}>{fmtSubmitted(inq.createdAt)}</td>
                      <td style={{ padding: "13px 12px" }} onClick={e => e.stopPropagation()}>
                        <select
                          value={inq.status}
                          onChange={e => changeStatus(inq, e.target.value as Inquiry["status"])}
                          aria-label={`Status for ${inq.name}`}
                          style={{ background: sc.bg, color: sc.color, border: "none", borderRadius: "20px", padding: "5px 10px", fontSize: "12px", fontFamily: "Poppins, sans-serif", fontWeight: 600, cursor: "pointer" }}
                        >
                          {INQUIRY_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </td>
                    </tr>
                    {open && (
                      <tr style={{ borderBottom: "1px solid #f0f5fb" }}>
                        <td colSpan={4} style={{ padding: "4px 12px 20px" }}>
                          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "14px 24px", background: "#f8fbff", borderRadius: "12px", padding: "16px 18px", border: "1px solid #e4eef8" }}>
                            {[
                              ["Email", <a key="e" href={`mailto:${inq.email}`} style={{ color: "#1e4f91" }}>{inq.email}</a>],
                              ["Phone", inq.phone ? <a key="p" href={`tel:${inq.phone}`} style={{ color: "#1e4f91" }}>{inq.phone}</a> : "-"],
                              ["Travel date", fmtTravel(inq.travelDate)],
                              ...Object.entries(inq.details).map(([k, v]) => [k, v] as [string, string]),
                            ].map(([label, value]) => (
                              <div key={String(label)}>
                                <div style={{ fontFamily: "Poppins, sans-serif", fontSize: "11px", fontWeight: 600, color: "#6b82a0", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "3px" }}>{label}</div>
                                <div style={{ fontSize: "13px", color: "#1a2e4a", lineHeight: 1.5, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{value}</div>
                              </div>
                            ))}
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
              {loading && (
                <tr>
                  <td colSpan={4} style={{ padding: "42px 16px", textAlign: "center", color: "#6b82a0", fontSize: "14px" }}>Loading inquiries…</td>
                </tr>
              )}
              {!loading && !loadError && inquiries.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ padding: "42px 16px", textAlign: "center" }}>
                    <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: "#e8f4fd", color: "#1e4f91", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: "10px" }}>
                      <Icon.Mail />
                    </div>
                    <div style={{ fontFamily: "Poppins, sans-serif", fontSize: "14px", fontWeight: 600, color: "#1a2e4a" }}>No inquiries yet</div>
                    <div style={{ fontSize: "12px", color: "#6b82a0", marginTop: "3px" }}>New guest inquiries will appear here.</div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
// ─── Promo Creation ──────────────────────────────────────────────────────────────
async function api(url: string, init?: RequestInit) {
  const res = await fetch(url, init);
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) window.location.reload(); // session expired, so the login screen shows
  return { res, data };
}

function PromosPanel() {
  const [promos, setPromos] = useState<Promo[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [form, setForm] = useState({ title: "", destination: "", discount: "", validUntil: "", photo: "" });
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [photoName, setPhotoName] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const photoRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    api("/api/admin/promos")
      .then(({ res, data }) => {
        if (res.ok) setPromos(data as Promo[]);
        else setLoadError("Couldn't load the promos.");
      })
      .catch(() => setLoadError("Couldn't reach the server."))
      .finally(() => setLoading(false));
  }, []);

  const resetForm = () => {
    setForm({ title: "", destination: "", discount: "", validUntil: "", photo: "" });
    setPhotoFile(null);
    setPhotoName("");
    setPhotoError("");
    setFormError("");
    if (photoRef.current) photoRef.current.value = "";
  };

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    if (!form.title || !form.destination || !form.discount || !form.validUntil) {
      setFormError("Please fill in all fields.");
      return;
    }
    setSaving(true);
    try {
      const body = new FormData();
      body.append("title", form.title);
      body.append("destination", form.destination);
      body.append("discount", form.discount);
      body.append("validUntil", form.validUntil);
      if (photoFile) body.append("photo", photoFile);

      const { res, data } = await api("/api/admin/promos", { method: "POST", body });
      if (!res.ok) {
        setFormError(data.error ?? "Couldn't save the promo. Please try again.");
        return;
      }
      setPromos(p => [data as Promo, ...p]);
      resetForm();
      setShowForm(false);
    } catch {
      setFormError("Couldn't reach the server. Please check your connection.");
    } finally {
      setSaving(false);
    }
  };

  const uploadPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError("");

    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setPhotoError("Please choose a PNG, JPG, or WEBP image.");
      e.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setPhotoError("The promo photo must be 5 MB or smaller.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = event => {
      setForm(current => ({ ...current, photo: event.target?.result as string }));
      setPhotoFile(file);
      setPhotoName(file.name);
    };
    reader.onerror = () => setPhotoError("We couldn't read that image. Please try another file.");
    reader.readAsDataURL(file);
  };

  const removePhoto = () => {
    setForm(current => ({ ...current, photo: "" }));
    setPhotoFile(null);
    setPhotoName("");
    setPhotoError("");
    if (photoRef.current) photoRef.current.value = "";
  };

  const toggle = async (promo: Promo) => {
    setActionError("");
    try {
      const { res, data } = await api(`/api/admin/promos/${promo.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !promo.active }),
      });
      if (res.ok) setPromos(p => p.map(pr => (pr.id === promo.id ? (data as Promo) : pr)));
      else setActionError(data.error ?? "Couldn't update the promo.");
    } catch {
      setActionError("Couldn't reach the server.");
    }
  };

  const remove = async (promo: Promo) => {
    if (!window.confirm(`Delete "${promo.title}"? This can't be undone.`)) return;
    setActionError("");
    try {
      const { res, data } = await api(`/api/admin/promos/${promo.id}`, { method: "DELETE" });
      if (res.ok) setPromos(p => p.filter(pr => pr.id !== promo.id));
      else setActionError(data.error ?? "Couldn't delete the promo.");
    } catch {
      setActionError("Couldn't reach the server.");
    }
  };

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, [k]: e.target.value }));

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <div>
          <h2 style={{ fontFamily: "Poppins, sans-serif", fontSize: "22px", fontWeight: 700, color: "#1a2e4a" }}>Promo Creation</h2>
          <p style={{ color: "#6b82a0", fontSize: "14px", marginTop: "4px" }}>Manage travel promotions displayed on the website</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(s => !s)} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <Icon.Plus /> {showForm ? "Cancel" : "Add Promo"}
        </button>
      </div>

      {showForm && (
        <div className="section-card" style={{ marginBottom: "24px", borderTop: "3px solid #1e4f91" }}>
          <h3 style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: "16px", color: "#1a2e4a", marginBottom: "20px" }}>New Promotion</h3>
          <form onSubmit={add}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>
              <div>
                <label className="form-label">Promo Title</label>
                <input className="form-input" placeholder="e.g. Summer Escape Package" value={form.title} onChange={set("title")} />
              </div>
              <div>
                <label className="form-label">Destination</label>
                <input className="form-input" placeholder="e.g. Palawan, Philippines" value={form.destination} onChange={set("destination")} />
              </div>
              <div>
                <label className="form-label">Discount / Offer</label>
                <input className="form-input" placeholder="e.g. 20% off or ₱3,000 off" value={form.discount} onChange={set("discount")} />
              </div>
              <div>
                <label className="form-label">Valid Until</label>
                <input className="form-input" type="date" value={form.validUntil} onChange={set("validUntil")} />
              </div>
            </div>
            <div style={{ marginBottom: "20px" }}>
              <label className="form-label">
                Promo Photo <span style={{ color: "#94a3b8", fontWeight: 400 }}>(optional)</span>
              </label>
              <input
                ref={photoRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={uploadPhoto}
                style={{ display: "none" }}
              />
              {form.photo ? (
                <div style={{ display: "flex", gap: "16px", alignItems: "center", padding: "14px", border: "1.5px solid #d4e2f0", borderRadius: "12px", background: "#f8fbff" }}>
                  <img src={form.photo} alt="Selected promo preview" style={{ width: "144px", height: "90px", objectFit: "cover", borderRadius: "8px", border: "1px solid #d4e2f0", background: "white" }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontFamily: "Poppins, sans-serif", fontSize: "13px", fontWeight: 600, color: "#1a2e4a", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{photoName}</div>
                    <div style={{ fontSize: "12px", color: "#6b82a0", marginTop: "3px" }}>Photo ready to attach</div>
                    <div style={{ display: "flex", gap: "8px", marginTop: "10px" }}>
                      <button type="button" className="btn-outline" onClick={() => photoRef.current?.click()} style={{ padding: "6px 12px", fontSize: "11px" }}>Replace</button>
                      <button type="button" onClick={removePhoto} style={{ padding: "6px 12px", borderRadius: "8px", border: "none", background: "#fef2f2", color: "#b91c1c", fontFamily: "Poppins, sans-serif", fontSize: "11px", fontWeight: 600, cursor: "pointer" }}>Remove</button>
                    </div>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => photoRef.current?.click()}
                  style={{ width: "100%", padding: "22px", borderRadius: "12px", border: "1.5px dashed #8fc8eb", background: "#f8fbff", color: "#1e4f91", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: "7px", fontFamily: "Poppins, sans-serif" }}
                >
                  <Icon.Upload />
                  <span style={{ fontSize: "13px", fontWeight: 600 }}>Upload promo photo</span>
                  <span style={{ fontFamily: "Inter, sans-serif", fontSize: "12px", fontWeight: 400, color: "#6b82a0" }}>PNG, JPG, or WEBP up to 5 MB</span>
                </button>
              )}
              {photoError && <div role="alert" style={{ color: "#b91c1c", fontSize: "12px", marginTop: "7px" }}>{photoError}</div>}
            </div>
            {formError && <div role="alert" style={{ color: "#b91c1c", fontSize: "13px", marginBottom: "12px" }}>{formError}</div>}
            <button className="btn-primary" type="submit" disabled={saving}>{saving ? "Saving…" : "Save Promotion"}</button>
          </form>
        </div>
      )}

      {actionError && <div role="alert" style={{ color: "#b91c1c", fontSize: "13px", marginBottom: "12px" }}>{actionError}</div>}

      <div style={{ display: "grid", gap: "14px" }}>
        {promos.map(promo => (
          <div key={promo.id} className="section-card" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px", padding: "20px 24px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "16px", flex: 1 }}>
              {promo.photo ? (
                <img src={promo.photo} alt={`${promo.title} promo`} style={{ width: "76px", height: "58px", borderRadius: "10px", objectFit: "cover", border: "1px solid #d4e2f0", flexShrink: 0 }} />
              ) : (
                <div style={{ width: "48px", height: "48px", borderRadius: "12px", background: promo.active ? "#e8f4fd" : "#f1f5f9", display: "flex", alignItems: "center", justifyContent: "center", color: promo.active ? "#1e4f91" : "#94a3b8", flexShrink: 0 }}>
                  <Icon.Tag />
                </div>
              )}
              <div>
                <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: "15px", color: "#1a2e4a" }}>{promo.title}</div>
                <div style={{ fontSize: "13px", color: "#6b82a0", marginTop: "3px" }}>
                  {promo.destination && <>{promo.destination} · </>}
                  {promo.discount && <><strong style={{ color: "#5a8228" }}>{promo.discount}</strong> · </>}
                  {promo.validUntil
                    ? `Valid until ${new Date(`${promo.validUntil}T00:00:00`).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" })}`
                    : "No end date"}
                </div>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span className="badge" style={{ background: promo.active ? "#edf4e0" : "#f1f5f9", color: promo.active ? "#5a8228" : "#94a3b8" }}>
                {promo.active ? "Active" : "Inactive"}
              </span>
              <button onClick={() => toggle(promo)} className="btn-outline" style={{ padding: "7px 14px", fontSize: "12px" }}>
                {promo.active ? "Deactivate" : "Activate"}
              </button>
              <button onClick={() => remove(promo)} style={{ background: "#fef2f2", border: "none", borderRadius: "8px", padding: "8px", cursor: "pointer", color: "#b91c1c", transition: "background 0.2s" }}
                onMouseEnter={e => (e.currentTarget.style.background = "#fee2e2")}
                onMouseLeave={e => (e.currentTarget.style.background = "#fef2f2")}>
                <Icon.Trash />
              </button>
            </div>
          </div>
        ))}
        {loading && (
          <div className="section-card" style={{ textAlign: "center", padding: "48px", color: "#6b82a0" }}>Loading promos…</div>
        )}
        {loadError && (
          <div className="section-card" style={{ textAlign: "center", padding: "48px", color: "#b91c1c" }}>{loadError}</div>
        )}
        {!loading && !loadError && promos.length === 0 && (
          <div className="section-card" style={{ textAlign: "center", padding: "48px", color: "#6b82a0" }}>
            <div style={{ fontSize: "14px" }}>No promotions yet. Add your first promo above.</div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Gallery Management ──────────────────────────────────────────────────────────
function GalleryPanel() {
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ caption: "", category: "Destinations" });
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [fileError, setFileError] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState("All");
  const fileRef = useRef<HTMLInputElement>(null);
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);

  const categories = ["All", "Destinations", "Beaches", "International", "Adventure", "Accommodations"];
  const filtered = filter === "All" ? photos : photos.filter(p => p.category === filter);

  useEffect(() => {
    api("/api/admin/gallery")
      .then(({ res, data }) => {
        if (res.ok) setPhotos(data as GalleryPhoto[]);
        else setLoadError("Couldn't load the gallery.");
      })
      .catch(() => setLoadError("Couldn't reach the server."))
      .finally(() => setLoading(false));
  }, []);

  const resetForm = () => {
    setForm({ caption: "", category: "Destinations" });
    setFile(null);
    setDims(null);
    setPreview("");
    setFileError("");
    setFormError("");
    if (fileRef.current) fileRef.current.value = "";
  };

  const pickFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0];
    if (!picked) return;
    setFileError("");

    if (!["image/png", "image/jpeg", "image/webp"].includes(picked.type)) {
      setFileError("Please choose a PNG, JPG, or WEBP image.");
      e.target.value = "";
      return;
    }
    if (picked.size > 8 * 1024 * 1024) {
      setFileError("The photo must be 8 MB or smaller.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = ev => {
      const url = ev.target?.result as string;
      const img = new Image();
      img.onload = () => setDims({ w: img.naturalWidth, h: img.naturalHeight });
      img.src = url;
      setFile(picked);
      setPreview(url);
    };
    reader.onerror = () => setFileError("We couldn't read that image. Please try another file.");
    reader.readAsDataURL(picked);
  };

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    if (!form.caption.trim()) { setFormError("Please enter a caption."); return; }
    if (!file) { setFormError("Please choose a photo to upload."); return; }

    setSaving(true);
    try {
      const body = new FormData();
      body.append("caption", form.caption.trim());
      body.append("category", form.category);
      body.append("photo", file);
      if (dims) {
        body.append("width", String(dims.w));
        body.append("height", String(dims.h));
      }

      const { res, data } = await api("/api/admin/gallery", { method: "POST", body });
      if (!res.ok) { setFormError(data.error ?? "Couldn't save the photo. Please try again."); return; }
      setPhotos(p => [data as GalleryPhoto, ...p]);
      resetForm();
      setShowForm(false);
    } catch {
      setFormError("Couldn't reach the server. Please check your connection.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (photo: GalleryPhoto) => {
    if (!window.confirm(`Remove "${photo.caption}" from the gallery? This can't be undone.`)) return;
    setActionError("");
    try {
      const { res, data } = await api(`/api/admin/gallery/${photo.id}`, { method: "DELETE" });
      if (res.ok) setPhotos(p => p.filter(ph => ph.id !== photo.id));
      else setActionError(data.error ?? "Couldn't remove the photo.");
    } catch {
      setActionError("Couldn't reach the server.");
    }
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <div>
          <h2 style={{ fontFamily: "Poppins, sans-serif", fontSize: "22px", fontWeight: 700, color: "#1a2e4a" }}>Gallery Management</h2>
          <p style={{ color: "#6b82a0", fontSize: "14px", marginTop: "4px" }}>Manage photos displayed on the website gallery</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(s => !s)} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <Icon.Plus /> {showForm ? "Cancel" : "Add Photo"}
        </button>
      </div>

      {showForm && (
        <div className="section-card" style={{ marginBottom: "24px", borderTop: "3px solid #5a8228" }}>
          <h3 style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: "16px", color: "#1a2e4a", marginBottom: "20px" }}>Add New Photo</h3>
          <form onSubmit={add}>
            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "16px", marginBottom: "16px" }}>
              <div>
                <label className="form-label">Caption</label>
                <input className="form-input" placeholder="e.g. Sunset at El Nido, Palawan" maxLength={160} value={form.caption} onChange={e => setForm(f => ({ ...f, caption: e.target.value }))} />
              </div>
              <div>
                <label className="form-label">Category</label>
                <select className="form-input" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} style={{ cursor: "pointer" }}>
                  {categories.filter(c => c !== "All").map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>

            <div style={{ marginBottom: "20px" }}>
              <label className="form-label">Photo</label>
              <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={pickFile} style={{ display: "none" }} />
              {preview ? (
                <div style={{ display: "flex", gap: "16px", alignItems: "center", padding: "14px", border: "1.5px solid #d4e2f0", borderRadius: "12px", background: "#f8fbff" }}>
                  <img src={preview} alt="Selected photo preview" style={{ width: "144px", height: "108px", objectFit: "cover", borderRadius: "8px", border: "1px solid #d4e2f0", background: "white" }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontFamily: "Poppins, sans-serif", fontSize: "13px", fontWeight: 600, color: "#1a2e4a", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{file?.name}</div>
                    <div style={{ fontSize: "12px", color: "#6b82a0", marginTop: "3px" }}>Photo ready to upload</div>
                    <div style={{ display: "flex", gap: "8px", marginTop: "10px" }}>
                      <button type="button" className="btn-outline" onClick={() => fileRef.current?.click()} style={{ padding: "6px 12px", fontSize: "11px" }}>Replace</button>
                      <button type="button" onClick={() => { setFile(null); setDims(null); setPreview(""); if (fileRef.current) fileRef.current.value = ""; }} style={{ padding: "6px 12px", borderRadius: "8px", border: "none", background: "#fef2f2", color: "#b91c1c", fontFamily: "Poppins, sans-serif", fontSize: "11px", fontWeight: 600, cursor: "pointer" }}>Remove</button>
                    </div>
                  </div>
                </div>
              ) : (
                <button type="button" onClick={() => fileRef.current?.click()}
                  style={{ width: "100%", padding: "22px", borderRadius: "12px", border: "1.5px dashed #8fc8eb", background: "#f8fbff", color: "#1e4f91", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: "7px", fontFamily: "Poppins, sans-serif" }}>
                  <Icon.Upload />
                  <span style={{ fontSize: "13px", fontWeight: 600 }}>Upload photo</span>
                  <span style={{ fontFamily: "Inter, sans-serif", fontSize: "12px", fontWeight: 400, color: "#6b82a0" }}>PNG, JPG, or WEBP up to 8 MB</span>
                </button>
              )}
              {fileError && <div role="alert" style={{ color: "#b91c1c", fontSize: "12px", marginTop: "7px" }}>{fileError}</div>}
            </div>

            {formError && <div role="alert" style={{ color: "#b91c1c", fontSize: "13px", marginBottom: "12px" }}>{formError}</div>}
            <button className="btn-green" type="submit" disabled={saving}>{saving ? "Uploading…" : "Save Photo"}</button>
          </form>
        </div>
      )}

      <div style={{ display: "flex", gap: "8px", marginBottom: "20px", flexWrap: "wrap" }}>
        {categories.map(c => (
          <button key={c} onClick={() => setFilter(c)}
            style={{ padding: "7px 16px", borderRadius: "20px", border: "1.5px solid", fontFamily: "Poppins, sans-serif", fontSize: "13px", fontWeight: 500, cursor: "pointer", transition: "all 0.2s",
              background: filter === c ? "#1e4f91" : "white",
              color: filter === c ? "white" : "#6b82a0",
              borderColor: filter === c ? "#1e4f91" : "#d4e2f0"
            }}>
            {c}
          </button>
        ))}
      </div>

      {actionError && <div role="alert" style={{ color: "#b91c1c", fontSize: "13px", marginBottom: "12px" }}>{actionError}</div>}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px" }}>
        {filtered.map(photo => (
          <div key={photo.id} className="gallery-item">
            <img src={photo.url} alt={photo.caption} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            <div className="gallery-overlay">
              <button onClick={() => remove(photo)}
                style={{ background: "rgba(185,28,28,0.85)", border: "none", borderRadius: "8px", padding: "8px 14px", color: "white", cursor: "pointer", fontFamily: "Poppins, sans-serif", fontSize: "12px", fontWeight: 600, display: "flex", alignItems: "center", gap: "5px" }}>
                <Icon.Trash /> Remove
              </button>
            </div>
            <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, background: "linear-gradient(transparent, rgba(0,0,0,0.65))", padding: "20px 14px 12px" }}>
              <div style={{ fontFamily: "Poppins, sans-serif", fontSize: "13px", fontWeight: 600, color: "white" }}>{photo.caption}</div>
              <span style={{ fontSize: "11px", background: "rgba(30,79,145,0.75)", color: "white", padding: "2px 8px", borderRadius: "10px", marginTop: "4px", display: "inline-block" }}>{photo.category}</span>
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ gridColumn: "1/-1" }}>
            <div className="section-card" style={{ textAlign: "center", padding: "48px", color: "#6b82a0" }}>Loading gallery…</div>
          </div>
        )}
        {loadError && (
          <div style={{ gridColumn: "1/-1" }}>
            <div className="section-card" style={{ textAlign: "center", padding: "48px", color: "#b91c1c" }}>{loadError}</div>
          </div>
        )}
        {!loading && !loadError && filtered.length === 0 && (
          <div style={{ gridColumn: "1/-1" }}>
            <div className="section-card" style={{ textAlign: "center", padding: "48px", color: "#6b82a0" }}>
              {photos.length === 0 ? "No photos yet. Add your first photo above." : "No photos in this category."}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Feedback Panel ──────────────────────────────────────────────────────────────
function FeedbackPanel() {
  const [items, setItems] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ guest: "", rating: 5, comment: "", screenshot: "" });
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [screenshotName, setScreenshotName] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const screenshotRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    api("/api/admin/feedback")
      .then(({ res, data }) => {
        if (res.ok) setItems(data as Feedback[]);
        else setLoadError("Couldn't load the feedback.");
      })
      .catch(() => setLoadError("Couldn't reach the server."))
      .finally(() => setLoading(false));
  }, []);

  const resetForm = () => {
    setForm({ guest: "", rating: 5, comment: "", screenshot: "" });
    setScreenshotFile(null);
    setScreenshotName("");
    setUploadError("");
    setFormError("");
    if (screenshotRef.current) screenshotRef.current.value = "";
  };

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    if (!form.guest.trim() || !form.comment.trim()) {
      setFormError("Please enter the guest's name and comment.");
      return;
    }
    setSaving(true);
    try {
      const body = new FormData();
      body.append("guest", form.guest.trim());
      body.append("rating", String(form.rating));
      body.append("comment", form.comment.trim());
      if (screenshotFile) body.append("screenshot", screenshotFile);

      const { res, data } = await api("/api/admin/feedback", { method: "POST", body });
      if (!res.ok) {
        setFormError(data.error ?? "Couldn't save the feedback. Please try again.");
        return;
      }
      setItems(f => [data as Feedback, ...f]);
      resetForm();
      setShowForm(false);
    } catch {
      setFormError("Couldn't reach the server. Please check your connection.");
    } finally {
      setSaving(false);
    }
  };

  const uploadScreenshot = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError("");

    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setUploadError("Please choose a PNG, JPG, or WEBP image.");
      e.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("The screenshot must be 5 MB or smaller.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = event => {
      setForm(current => ({ ...current, screenshot: event.target?.result as string }));
      setScreenshotFile(file);
      setScreenshotName(file.name);
    };
    reader.onerror = () => setUploadError("We couldn't read that image. Please try another file.");
    reader.readAsDataURL(file);
  };

  const removeScreenshot = () => {
    setForm(current => ({ ...current, screenshot: "" }));
    setScreenshotFile(null);
    setScreenshotName("");
    setUploadError("");
    if (screenshotRef.current) screenshotRef.current.value = "";
  };

  const toggleApproval = async (item: Feedback) => {
    setActionError("");
    try {
      const { res, data } = await api(`/api/admin/feedback/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approved: !item.approved }),
      });
      if (res.ok) setItems(f => f.map(i => (i.id === item.id ? (data as Feedback) : i)));
      else setActionError(data.error ?? "Couldn't update the feedback.");
    } catch {
      setActionError("Couldn't reach the server.");
    }
  };

  const remove = async (item: Feedback) => {
    if (!window.confirm(`Delete the feedback from "${item.guest}"? This can't be undone.`)) return;
    setActionError("");
    try {
      const { res, data } = await api(`/api/admin/feedback/${item.id}`, { method: "DELETE" });
      if (res.ok) setItems(f => f.filter(i => i.id !== item.id));
      else setActionError(data.error ?? "Couldn't delete the feedback.");
    } catch {
      setActionError("Couldn't reach the server.");
    }
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <div>
          <h2 style={{ fontFamily: "Poppins, sans-serif", fontSize: "22px", fontWeight: 700, color: "#1a2e4a" }}>Guest Feedback</h2>
          <p style={{ color: "#6b82a0", fontSize: "14px", marginTop: "4px" }}>Manage and publish testimonials on the website</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(s => !s)} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <Icon.Plus /> {showForm ? "Cancel" : "Add Feedback"}
        </button>
      </div>

      {showForm && (
        <div className="section-card" style={{ marginBottom: "24px", borderTop: "3px solid #e07b20" }}>
          <h3 style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: "16px", color: "#1a2e4a", marginBottom: "20px" }}>Add Guest Feedback</h3>
          <form onSubmit={add}>
            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "16px", marginBottom: "16px" }}>
              <div>
                <label className="form-label">Guest Name</label>
                <input className="form-input" placeholder="e.g. Maria Santos" maxLength={100} value={form.guest} onChange={e => setForm(f => ({ ...f, guest: e.target.value }))} />
              </div>
              <div>
                <label className="form-label">Rating (1–5)</label>
                <select className="form-input" value={form.rating} onChange={e => setForm(f => ({ ...f, rating: Number(e.target.value) }))} style={{ cursor: "pointer" }}>
                  {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} Star{n !== 1 ? "s" : ""}</option>)}
                </select>
              </div>
            </div>
            <div style={{ marginBottom: "20px" }}>
              <label className="form-label">Comment / Testimonial</label>
              <textarea className="form-input" placeholder="Enter the guest's feedback..." rows={3} maxLength={2000} value={form.comment} onChange={e => setForm(f => ({ ...f, comment: e.target.value }))} style={{ resize: "vertical" }} />
            </div>
            <div style={{ marginBottom: "20px" }}>
              <label className="form-label">
                Feedback Screenshot <span style={{ color: "#94a3b8", fontWeight: 400 }}>(optional)</span>
              </label>
              <input
                ref={screenshotRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={uploadScreenshot}
                style={{ display: "none" }}
              />
              {form.screenshot ? (
                <div style={{ display: "flex", gap: "16px", alignItems: "center", padding: "14px", border: "1.5px solid #d4e2f0", borderRadius: "12px", background: "#f8fbff" }}>
                  <img src={form.screenshot} alt="Selected feedback screenshot preview" style={{ width: "128px", height: "86px", objectFit: "cover", borderRadius: "8px", border: "1px solid #d4e2f0", background: "white" }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontFamily: "Poppins, sans-serif", fontSize: "13px", fontWeight: 600, color: "#1a2e4a", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{screenshotName}</div>
                    <div style={{ fontSize: "12px", color: "#6b82a0", marginTop: "3px" }}>Screenshot ready to attach</div>
                    <div style={{ display: "flex", gap: "8px", marginTop: "10px" }}>
                      <button type="button" className="btn-outline" onClick={() => screenshotRef.current?.click()} style={{ padding: "6px 12px", fontSize: "11px" }}>Replace</button>
                      <button type="button" onClick={removeScreenshot} style={{ padding: "6px 12px", borderRadius: "8px", border: "none", background: "#fef2f2", color: "#b91c1c", fontFamily: "Poppins, sans-serif", fontSize: "11px", fontWeight: 600, cursor: "pointer" }}>Remove</button>
                    </div>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => screenshotRef.current?.click()}
                  style={{ width: "100%", padding: "22px", borderRadius: "12px", border: "1.5px dashed #8fc8eb", background: "#f8fbff", color: "#1e4f91", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: "7px", fontFamily: "Poppins, sans-serif" }}
                >
                  <Icon.Upload />
                  <span style={{ fontSize: "13px", fontWeight: 600 }}>Upload feedback screenshot</span>
                  <span style={{ fontFamily: "Inter, sans-serif", fontSize: "12px", fontWeight: 400, color: "#6b82a0" }}>PNG, JPG, or WEBP up to 5 MB</span>
                </button>
              )}
              {uploadError && <div role="alert" style={{ color: "#b91c1c", fontSize: "12px", marginTop: "7px" }}>{uploadError}</div>}
            </div>
            {formError && <div role="alert" style={{ color: "#b91c1c", fontSize: "13px", marginBottom: "12px" }}>{formError}</div>}
            <button className="btn-primary" type="submit" disabled={saving}>{saving ? "Saving…" : "Save Feedback"}</button>
          </form>
        </div>
      )}

      {actionError && <div role="alert" style={{ color: "#b91c1c", fontSize: "13px", marginBottom: "12px" }}>{actionError}</div>}

      <div style={{ display: "grid", gap: "14px" }}>
        {items.map(item => (
          <div key={item.id} className="section-card" style={{ borderLeft: `4px solid ${item.approved ? "#5a8228" : "#d4e2f0"}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px" }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
                  <div style={{ width: "38px", height: "38px", borderRadius: "50%", background: "#e8f4fd", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: "15px", color: "#1e4f91", flexShrink: 0 }}>
                    {item.guest.charAt(0)}
                  </div>
                  <div>
                    <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: "15px", color: "#1a2e4a" }}>{item.guest}</div>
                    <div style={{ display: "flex", gap: "2px" }}>
                      {[1,2,3,4,5].map(s => <Icon.Star key={s} filled={s <= item.rating} />)}
                    </div>
                  </div>
                  <span className="badge" style={{ marginLeft: "auto", background: item.approved ? "#edf4e0" : "#fef9e7", color: item.approved ? "#5a8228" : "#92400e" }}>
                    {item.approved ? "Published" : "Pending"}
                  </span>
                </div>
                <p style={{ fontSize: "14px", color: "#475569", lineHeight: 1.6, marginBottom: "8px", whiteSpace: "pre-wrap" }}>"{item.comment}"</p>
                {item.screenshot && (
                  <div style={{ margin: "12px 0" }}>
                    <div style={{ fontFamily: "Poppins, sans-serif", fontSize: "11px", fontWeight: 600, color: "#6b82a0", marginBottom: "6px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Feedback screenshot</div>
                    <img src={item.screenshot} alt={`Feedback screenshot from ${item.guest}`} style={{ display: "block", width: "220px", maxWidth: "100%", height: "132px", objectFit: "cover", borderRadius: "10px", border: "1px solid #d4e2f0", background: "#f8fbff" }} />
                  </div>
                )}
                <div style={{ fontSize: "12px", color: "#94a3b8" }}>Added {new Date(`${item.date}T00:00:00`).toLocaleDateString("en-PH", { month: "long", day: "numeric", year: "numeric" })}</div>
              </div>
              <div style={{ display: "flex", gap: "8px", flexShrink: 0 }}>
                <button onClick={() => toggleApproval(item)} className="btn-outline" style={{ padding: "7px 14px", fontSize: "12px", display: "flex", alignItems: "center", gap: "5px" }}>
                  {item.approved ? <><Icon.Eye /> Hide</> : <><Icon.Check /> Publish</>}
                </button>
                <button onClick={() => remove(item)} style={{ background: "#fef2f2", border: "none", borderRadius: "8px", padding: "8px", cursor: "pointer", color: "#b91c1c" }}
                  onMouseEnter={e => (e.currentTarget.style.background = "#fee2e2")}
                  onMouseLeave={e => (e.currentTarget.style.background = "#fef2f2")}>
                  <Icon.Trash />
                </button>
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="section-card" style={{ textAlign: "center", padding: "48px", color: "#6b82a0" }}>Loading feedback…</div>
        )}
        {loadError && (
          <div className="section-card" style={{ textAlign: "center", padding: "48px", color: "#b91c1c" }}>{loadError}</div>
        )}
        {!loading && !loadError && items.length === 0 && (
          <div className="section-card" style={{ textAlign: "center", padding: "48px", color: "#6b82a0" }}>
            <div style={{ fontSize: "14px" }}>No feedback yet. Add the first one above.</div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Settings Panel ──────────────────────────────────────────────────────────────
function resizeAvatar(file: File, size = 256): Promise<File> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const side = Math.min(img.naturalWidth, img.naturalHeight);
      const sx = (img.naturalWidth - side) / 2;
      const sy = (img.naturalHeight - side) / 2;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) { reject(new Error("canvas")); return; }
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, size, size);
      ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
      canvas.toBlob(
        blob => (blob ? resolve(new File([blob], "avatar.jpg", { type: "image/jpeg" })) : reject(new Error("blob"))),
        "image/jpeg",
        0.88
      );
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("load")); };
    img.src = url;
  });
}

function SettingsPanel({ user, onUpdate, theme, onThemeChange }: { user: User; onUpdate: (u: User) => void; theme: Theme; onThemeChange: (t: Theme) => void }) {
  const [tab, setTab] = useState<"profile" | "security" | "theme">("profile");
  const [notice, setNotice] = useState("");

  // Profile
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone ?? "");
  const [photoPreview, setPhotoPreview] = useState(user.photo ?? "");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const [profileError, setProfileError] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const photoRef = useRef<HTMLInputElement>(null);

  // Security
  const [passwords, setPasswords] = useState({ current: "", next: "", confirm: "" });
  const [passwordError, setPasswordError] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(""), 3500);
  };

  const pickPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setPhotoError("");

    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setPhotoError("Please choose a PNG, JPG, or WEBP image.");
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setPhotoError("That image is too large. Please choose one under 15 MB.");
      return;
    }
    try {
      const small = await resizeAvatar(file);
      const reader = new FileReader();
      reader.onload = ev => setPhotoPreview(ev.target?.result as string);
      reader.readAsDataURL(small);
      setPhotoFile(small);
      setRemovePhoto(false);
    } catch {
      setPhotoError("We couldn't read that image. Please try another file.");
    }
  };

  const dropPhoto = () => {
    setPhotoPreview("");
    setPhotoFile(null);
    setRemovePhoto(true);
    setPhotoError("");
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError("");
    if (name.trim().length < 2) { setProfileError("Please enter your name."); return; }

    setSavingProfile(true);
    try {
      const body = new FormData();
      body.append("name", name.trim());
      body.append("phone", phone.trim());
      if (photoFile) body.append("photo", photoFile);
      else if (removePhoto) body.append("removePhoto", "1");

      const { res, data } = await api("/api/admin/account/profile", { method: "POST", body });
      if (!res.ok) { setProfileError(data.error ?? "Couldn't save your profile. Please try again."); return; }
      const saved = data as User;
      onUpdate(saved);
      setName(saved.name);
      setPhone(saved.phone ?? "");
      setPhotoPreview(saved.photo ?? "");
      setPhotoFile(null);
      setRemovePhoto(false);
      showNotice("Profile saved.");
    } catch {
      setProfileError("Couldn't reach the server. Please check your connection.");
    } finally {
      setSavingProfile(false);
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");
    const { current, next, confirm } = passwords;
    if (!current || !next || !confirm) { setPasswordError("Please fill in all three fields."); return; }
    if (next.length < 10) { setPasswordError("The new password must be at least 10 characters."); return; }
    if (next !== confirm) { setPasswordError("The new passwords don't match."); return; }
    if (next === current) { setPasswordError("The new password must be different from the current one."); return; }

    setSavingPassword(true);
    try {
      const { res, data } = await api("/api/admin/account/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ current, next }),
      });
      if (!res.ok) { setPasswordError(data.error ?? "Couldn't change the password. Please try again."); return; }
      setPasswords({ current: "", next: "", confirm: "" });
      showNotice("Password updated. Any other devices have been signed out.");
    } catch {
      setPasswordError("Couldn't reach the server. Please check your connection.");
    } finally {
      setSavingPassword(false);
    }
  };

  const tabs: { id: typeof tab; label: string }[] = [
    { id: "profile", label: "Profile" },
    { id: "security", label: "Security" },
    { id: "theme", label: "Theme" },
  ];
  const locked = { background: "#f8fafc", color: "#94a3b8", cursor: "not-allowed" } as const;

  return (
    <div>
      <div style={{ marginBottom: "28px" }}>
        <h2 style={{ fontFamily: "Poppins, sans-serif", fontSize: "22px", fontWeight: 700, color: "#1a2e4a" }}>Settings</h2>
        <p style={{ color: "#6b82a0", fontSize: "14px", marginTop: "4px" }}>Manage your account preferences</p>
      </div>

      <div style={{ display: "flex", gap: "4px", marginBottom: "24px", background: "white", borderRadius: "12px", padding: "6px", border: "1px solid #d4e2f0", width: "fit-content" }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            style={{ padding: "8px 20px", borderRadius: "8px", border: "none", cursor: "pointer", fontFamily: "Poppins, sans-serif", fontSize: "13px", fontWeight: 500, transition: "all 0.2s",
              background: tab === t.id ? "#1e4f91" : "transparent",
              color: tab === t.id ? "white" : "#6b82a0" }}>
            {t.label}
          </button>
        ))}
      </div>

      {notice && (
        <div role="status" style={{ background: "#edf4e0", border: "1px solid #bbf7d0", borderRadius: "10px", padding: "12px 16px", marginBottom: "20px", color: "#166534", fontSize: "14px", display: "flex", alignItems: "center", gap: "8px" }}>
          <Icon.Check /> {notice}
        </div>
      )}

      {tab === "profile" && (
        <div className="section-card" style={{ maxWidth: "640px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "28px", paddingBottom: "24px", borderBottom: "1px solid #f0f5fb" }}>
            <div style={{ position: "relative", flexShrink: 0 }}>
              <div style={{ width: "72px", height: "72px", borderRadius: "50%", background: "linear-gradient(135deg, #1e4f91, #3b9ede)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "28px", fontWeight: 700, color: "white", fontFamily: "Poppins, sans-serif", overflow: "hidden", border: "3px solid white", boxShadow: "0 0 0 1px #d4e2f0" }}>
                {photoPreview ? (
                  <img src={photoPreview} alt="Profile preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (name || "?").charAt(0)}
              </div>
              <input ref={photoRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={pickPhoto} style={{ display: "none" }} />
              <button
                type="button"
                onClick={() => photoRef.current?.click()}
                aria-label="Change profile picture"
                title="Change profile picture"
                style={{ position: "absolute", right: "-3px", bottom: "-2px", width: "27px", height: "27px", borderRadius: "50%", border: "2px solid white", background: "#1e4f91", color: "white", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", boxShadow: "0 2px 7px rgba(30,79,145,0.3)", padding: 0 }}
              >
                <Icon.Plus />
              </button>
            </div>
            <div>
              <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: "18px", color: "#1a2e4a" }}>{name || user.name}</div>
              <div style={{ color: "#6b82a0", fontSize: "14px" }}>{user.role}</div>
              <div style={{ display: "flex", gap: "14px", paddingTop: "4px" }}>
                <button type="button" onClick={() => photoRef.current?.click()} style={{ background: "none", border: "none", color: "#1e4f91", fontFamily: "Poppins, sans-serif", fontSize: "12px", fontWeight: 600, cursor: "pointer", padding: 0 }}>
                  Change profile picture
                </button>
                {photoPreview && (
                  <button type="button" onClick={dropPhoto} style={{ background: "none", border: "none", color: "#b91c1c", fontFamily: "Poppins, sans-serif", fontSize: "12px", fontWeight: 600, cursor: "pointer", padding: 0 }}>
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>
          {photoError && <div role="alert" style={{ color: "#b91c1c", fontSize: "12px", marginTop: "-16px", marginBottom: "20px" }}>{photoError}</div>}
          <form onSubmit={saveProfile}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>
              <div>
                <label className="form-label">Full Name</label>
                <input className="form-input" maxLength={100} value={name} onChange={e => setName(e.target.value)} />
              </div>
              <div>
                <label className="form-label">Role</label>
                <input className="form-input" value={user.role} disabled style={locked} />
              </div>
              <div>
                <label className="form-label">Email Address</label>
                <input className="form-input" type="email" value={user.email} disabled style={locked} />
              </div>
              <div>
                <label className="form-label">Phone Number</label>
                <input className="form-input" maxLength={40} placeholder="+63 9XX XXX XXXX" value={phone} onChange={e => setPhone(e.target.value)} />
              </div>
            </div>
            <div style={{ marginBottom: "20px" }}>
              <label className="form-label">Agency Name</label>
              <input className="form-input" value="World Viewcation Travel & Tours" disabled style={locked} />
            </div>
            {profileError && <div role="alert" style={{ color: "#b91c1c", fontSize: "13px", marginBottom: "12px" }}>{profileError}</div>}
            <button className="btn-primary" type="submit" disabled={savingProfile}>{savingProfile ? "Saving…" : "Save Changes"}</button>
          </form>
        </div>
      )}

      {tab === "security" && (
        <div className="section-card" style={{ maxWidth: "480px" }}>
          <h3 style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: "16px", color: "#1a2e4a", marginBottom: "8px" }}>Change Password</h3>
          <p style={{ fontSize: "13px", color: "#6b82a0", marginBottom: "20px" }}>Use at least 10 characters. Changing your password signs you out on every other device.</p>
          <form onSubmit={changePassword}>
            {(["current", "next", "confirm"] as const).map((k, i) => (
              <div key={k} style={{ marginBottom: "16px" }}>
                <label className="form-label">{["Current Password", "New Password", "Confirm New Password"][i]}</label>
                <input
                  className="form-input"
                  type="password"
                  autoComplete={k === "current" ? "current-password" : "new-password"}
                  value={passwords[k]}
                  onChange={e => setPasswords(p => ({ ...p, [k]: e.target.value }))}
                  placeholder={["Enter current password", "At least 10 characters", "Repeat new password"][i]}
                />
              </div>
            ))}
            {passwordError && <div role="alert" style={{ color: "#b91c1c", fontSize: "13px", marginBottom: "12px" }}>{passwordError}</div>}
            <button className="btn-primary" type="submit" disabled={savingPassword} style={{ marginTop: "8px" }}>
              {savingPassword ? "Updating…" : "Update Password"}
            </button>
          </form>
        </div>
      )}

      {tab === "theme" && (
        <div className="section-card" style={{ maxWidth: "480px" }}>
          <h3 style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: "16px", color: "var(--text)", marginBottom: "8px" }}>Appearance</h3>
          <p style={{ fontSize: "13px", color: "#6b82a0", marginBottom: "24px" }}>Choose how the admin dashboard looks for you.</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
            {([["light", "Light", "Clean white interface, easy on the eyes in bright environments."] , ["dark", "Dark", "Dark surfaces reduce glare and are great for low-light settings."]] as [Theme, string, string][]).map(([val, label, desc]) => (
              <button key={val} onClick={() => onThemeChange(val)}
                style={{ textAlign: "left", padding: "20px", borderRadius: "14px", cursor: "pointer", transition: "all 0.2s", border: `2px solid ${theme === val ? "#1e4f91" : "#d4e2f0"}`, background: theme === val ? "#e8f4fd" : "white" }}>
                <div style={{ width: "40px", height: "40px", borderRadius: "10px", marginBottom: "12px", display: "flex", alignItems: "center", justifyContent: "center", background: theme === val ? "#1e4f91" : "#f0f5fb", color: theme === val ? "white" : "#6b82a0" }}>
                  {val === "light" ? <Icon.Sun /> : <Icon.Moon />}
                </div>
                <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: "15px", color: "#1a2e4a", marginBottom: "4px" }}>{label}</div>
                <div style={{ fontSize: "12px", color: "#6b82a0", lineHeight: 1.5 }}>{desc}</div>
                {theme === val && (
                  <div style={{ marginTop: "10px", display: "inline-flex", alignItems: "center", gap: "4px", background: "#1e4f91", color: "white", borderRadius: "20px", padding: "3px 10px", fontSize: "11px", fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
                    <Icon.Check /> Active
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── App Shell ───────────────────────────────────────────────────────────────────
export default function App() {
  const [view, setView] = useState<View>("login");
  const [user, setUser] = useState<User | null>(null);
  
  const [theme, setTheme] = useState<Theme>(() => {
    try { return localStorage.getItem("wv_admin_theme") === "dark" ? "dark" : "light"; } catch { return "light"; }
  });
  const changeTheme = (t: Theme) => {
    setTheme(t);
    try { localStorage.setItem("wv_admin_theme", t); } catch {}
  };

  const login = (u: User) => { setUser(u); setView("dashboard"); };
  
  const dark = theme === "dark";
  const bg = dark ? "#0f1c2e" : "#f0f5fb";
  const mainBg = dark ? "#0f1c2e" : "#f0f5fb";
  const [checking, setChecking] = useState(true);
  const logout = async () => {
    await fetch("/api/logout", { method: "POST" }).catch(() => {});
    setUser(null);
    setView("login");
  };

  useEffect(() => {
    fetch("/api/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((u) => { if (u) { setUser(u); setView("dashboard"); } })
      .catch(() => {})
      .finally(() => setChecking(false));
  }, []);
  if (checking) return <div style={{ minHeight: "100vh", background: "#f0f5fb" }} />;
  if (!user || view === "login") return <LoginPage onLogin={login} />;

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: mainBg, colorScheme: dark ? "dark" : "light" }}>
      {dark && (
        <style>{`
          .section-card { background: #162032 !important; border-color: #1e3050 !important; }
          .stat-card { background: #162032 !important; border-color: #1e3050 !important; }
          .status-label, .status-note { color: #7a9ab8 !important; }
          .status-value { color: #e2eaf4 !important; }
          .form-input { background: #1a2d45 !important; border-color: #1e3050 !important; color: #e2eaf4 !important; }
          .form-label { color: #a8bdd4 !important; }
          table thead tr { border-color: #1e3050 !important; }
          table tbody tr { border-color: #1a2a40 !important; }
          table th { color: #6b8aaa !important; }
          table td { color: #c8d9ec !important; }
          h1, h2, h3, h4 { color: #e2eaf4 !important; }
          p { color: #7a9ab8; }
          .btn-outline { color: #7ab3e0 !important; border-color: #2a4a6e !important; }
          .btn-outline:hover { background: #1e4f91 !important; color: white !important; }
        `}</style>
      )}
      <Sidebar view={view} setView={setView} user={user} onLogout={logout} />
      <main style={{ marginLeft: "240px", flex: 1, padding: "32px 36px", minHeight: "100vh", overflowY: "auto", background: bg }}>
        <div style={{ maxWidth: "1100px" }}>
          {view === "dashboard" && <DashboardHome user={user} />}
          {view === "promos" && <PromosPanel />}
          {view === "gallery" && <GalleryPanel />}
          {view === "feedback" && <FeedbackPanel />}
          {view === "settings" && <SettingsPanel user={user} onUpdate={u => setUser(u)} theme={theme} onThemeChange={changeTheme} />}
        </div>
      </main>
    </div>
  );
}
