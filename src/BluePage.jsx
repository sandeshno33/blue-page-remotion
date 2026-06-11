import {
  AbsoluteFill,
  Audio,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  staticFile,
} from "remotion";
import React from "react";
import { useAudioData, visualizeAudio } from "@remotion/media-utils";

// ─── Design tokens (matching real Blue Page app & cyberpunk theme) ────────────
const C = {
  bg: "#0d1117",
  bgCard: "#161b22",
  bgCardAlt: "#1c2230",
  blue: "#1a6dff",
  blueLight: "#3b82f6",
  green: "#22c55e",
  greenDark: "#16a34a",
  orange: "#f59e0b",
  red: "#ef4444",
  textPrimary: "#ffffff",
  textSecondary: "rgba(255,255,255,0.55)",
  textMuted: "rgba(255,255,255,0.35)",
  border: "rgba(255,255,255,0.08)",
  borderBlue: "rgba(26,109,255,0.35)",
  
  cyberBgHUD: "rgba(2, 48, 32, 0.55)",
  cyberBorderHUD: "rgba(34, 197, 94, 0.35)",
};

const FONT = "'SF Pro Display', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";

// ─── Helpers ─────────────────────────────────────────────────────────────────
function useSpr(frame, fps, delay = 0, cfg = {}) {
  return spring({ frame: frame - delay, fps, config: { damping: 14, stiffness: 120, ...cfg } });
}

function lerp(p, a, b) { return interpolate(p, [0, 1], [a, b]); }

// ─── Shared UI primitives ─────────────────────────────────────────────────────

function Avatar({ letter, color = C.blue, size = 40 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: 10,
      background: `linear-gradient(135deg, ${color}, ${color}99)`,
      display: "flex", alignItems: "center", justifyContent: "center",
      color: "#fff", fontFamily: FONT, fontWeight: 700,
      fontSize: size * 0.45, flexShrink: 0,
    }}>{letter}</div>
  );
}

function Tag({ label }) {
  return (
    <span style={{
      background: "rgba(26,109,255,0.15)", color: C.blueLight,
      borderRadius: 6, padding: "2px 8px", fontSize: 13,
      fontFamily: FONT, border: `1px solid rgba(26,109,255,0.25)`,
      display: "inline-block",
    }}>{label}</span>
  );
}

function StatusBar() {
  return (
    <div style={{
      display: "flex", justifyContent: "space-between", alignItems: "center",
      padding: "10px 16px 6px", fontSize: 13, color: C.textSecondary, fontFamily: FONT,
    }}>
      <span style={{ fontWeight: 600 }}>6:17</span>
      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
        <svg width="16" height="12" viewBox="0 0 16 12" fill="none">
          <rect x="0" y="6" width="3" height="6" fill={C.textSecondary} rx="1"/>
          <rect x="4" y="4" width="3" height="8" fill={C.textSecondary} rx="1"/>
          <rect x="8" y="2" width="3" height="10" fill={C.textSecondary} rx="1"/>
          <rect x="12" y="0" width="3" height="12" fill={C.textSecondary} rx="1"/>
        </svg>
        <svg width="16" height="12" viewBox="0 0 20 14" fill="none">
          <path d="M10 3C12.8 3 15.3 4.1 17.1 6L18.5 4.6C16.3 2.4 13.3 1 10 1 6.7 1 3.7 2.4 1.5 4.6L2.9 6C4.7 4.1 7.2 3 10 3z" fill={C.textSecondary}/>
          <path d="M10 7C11.7 7 13.2 7.7 14.3 8.8L15.7 7.4C14.2 5.9 12.2 5 10 5 7.8 5 5.8 5.9 4.3 7.4L5.7 8.8C6.8 7.7 8.3 7 10 7z" fill={C.textSecondary}/>
          <circle cx="10" cy="12" r="2" fill={C.textSecondary}/>
        </svg>
        <div style={{ display: "flex", gap: 2, alignItems: "center" }}>
          <div style={{ width: 22, height: 11, borderRadius: 3, border: `1.5px solid ${C.textSecondary}`, display: "flex", alignItems: "center", padding: "0 2px", gap: 1 }}>
            <div style={{ width: 6, height: 7, background: C.red, borderRadius: 1 }}/>
          </div>
        </div>
      </div>
    </div>
  );
}

function BottomNav({ active = "home" }) {
  const tabs = [
    { id: "home", label: "Home", icon: "⌂" },
    { id: "listings", label: "Listings", icon: "⊞" },
    { id: "add", label: "", icon: "+", special: true },
    { id: "earnings", label: "Earnings", icon: "◈" },
    { id: "profile", label: "Profile", icon: "◉" },
  ];
  return (
    <div style={{
      position: "absolute", bottom: 0, left: 0, right: 0,
      background: "#0d1117", borderTop: `1px solid ${C.border}`,
      display: "flex", alignItems: "center", justifyContent: "space-around",
      padding: "8px 0 12px", height: 56,
    }}>
      {tabs.map(t => (
        <div key={t.id} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
          {t.special ? (
            <div style={{
              width: 40, height: 40, borderRadius: "50%",
              background: C.orange, display: "flex", alignItems: "center", justifyContent: "center",
              color: "#000", fontSize: 22, fontWeight: 700, marginTop: -16,
              boxShadow: `0 4px 16px rgba(245,158,11,0.5)`,
            }}>+</div>
          ) : (
            <>
              <span style={{ fontSize: 18, color: active === t.id ? C.blue : C.textMuted }}>{t.icon}</span>
              <span style={{ fontSize: 10, fontFamily: FONT, color: active === t.id ? C.blue : C.textMuted, fontWeight: active === t.id ? 600 : 400 }}>{t.label}</span>
            </>
          )}
        </div>
      ))}
    </div>
  );
}

// ─── SCREEN 1: Home Screen ────────────────────────────────────────────────────
function HomeScreen({ scrollOffset = 0, typedChars = 0, cursorVisible = true, reactVal = 0 }) {
  const workers = [
    { letter: "M", color: C.blue, name: "Muskan Gurung", verified: true, city: "Pokhara", tags: ["#making need nd clean work"], rate: "रू 500", unit: "/hr" },
    { letter: "M", color: C.blue, name: "Manoj Sharma", city: "Syangja", tags: ["#carpenter"], rate: "रू 2000", unit: "/day" },
    { letter: "S", color: C.orange, name: "Sagar Gurung Pani", city: "Pokhara", tags: ["#water", "#jar", "#bottle", "#delivery"], rate: "रू 100", unit: "/hr" },
    { letter: "J", color: C.blue, name: "Jitu Plumber", city: "Pokhara", tags: ["#plumber"], rate: "रू 250", unit: "/hr" },
    { letter: "G", color: "#6366f1", name: "G.B.Paper Industries", city: "Pokhara", tags: ["#tissue paper", "#toilet paper", "#wholesale"], rate: "रू 500", unit: "/hr" },
  ];

  const searchText = "plumber near me";

  return (
    <div style={{ position: "absolute", inset: 0, background: C.bg, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <StatusBar />

      {/* Search bar */}
      <div style={{ padding: "4px 12px 8px" }}>
        <div style={{
          background: C.bgCard, borderRadius: 10, padding: "9px 12px",
          display: "flex", alignItems: "center", gap: 8,
          border: `1px solid ${typedChars > 0 ? C.borderBlue : C.border}`,
          boxShadow: typedChars > 0 
            ? `0 0 0 ${2 + reactVal * 3}px rgba(26,109,255,${0.2 + reactVal * 0.3})` 
            : `0 0 0 ${reactVal * 3}px rgba(34, 197, 94, ${reactVal * 0.2})`,
          transform: `scale(${1 + reactVal * 0.02})`,
        }}>
          <span style={{ fontSize: 15, color: C.textMuted }}>🔍</span>
          <span style={{ fontFamily: FONT, fontSize: 14, color: typedChars > 0 ? C.textPrimary : C.textMuted }}>
            {typedChars > 0 ? searchText.slice(0, typedChars) : "Search workers, skills..."}
            {cursorVisible && typedChars > 0 && typedChars < searchText.length ? <span style={{ color: C.blue }}>|</span> : ""}
          </span>
        </div>
      </div>

      {/* Filter pills */}
      <div style={{ display: "flex", gap: 6, padding: "0 12px 10px", overflowX: "hidden" }}>
        {["All", "#carpenter", "#plumber", "#electrician"].map((tag, i) => (
          <div key={tag} style={{
            background: i === 0 ? C.blue : C.bgCard,
            color: i === 0 ? "#fff" : C.textSecondary,
            borderRadius: 20, padding: "5px 12px", fontSize: 12,
            fontFamily: FONT, fontWeight: i === 0 ? 600 : 400,
            border: `1px solid ${i === 0 ? "transparent" : C.border}`,
            whiteSpace: "nowrap",
          }}>{tag}</div>
        ))}
      </div>

      {/* Stats row */}
      <div style={{ margin: "0 12px 10px", background: C.bgCard, borderRadius: 12, padding: "10px 0", border: `1px solid ${C.border}`, display: "flex" }}>
        {[{ icon: "👷", val: "16", label: "Workers" }, { icon: "🏙️", val: "4", label: "Cities" }, { icon: "⭐", val: "1", label: "Featured" }].map((s, i) => (
          <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 2, borderRight: i < 2 ? `1px solid ${C.border}` : "none" }}>
            <span style={{ fontSize: 18 }}>{s.icon}</span>
            <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 18, color: C.textPrimary }}>{s.val}</span>
            <span style={{ fontFamily: FONT, fontSize: 11, color: C.textMuted }}>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Featured */}
      <div style={{ padding: "0 12px 8px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
          <span style={{ fontSize: 16 }}>⭐</span>
          <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 16, color: C.textPrimary }}>Featured</span>
        </div>
        <div style={{
          background: C.bgCard, borderRadius: 12, padding: 12,
          border: reactVal > 0 ? `1px solid rgba(26,109,255,${0.25 + reactVal * 0.45})` : `1px solid ${C.border}`,
          display: "flex", flexDirection: "column", gap: 8,
          transform: `scale(${1 + reactVal * 0.03})`,
          boxShadow: reactVal > 0 ? `0 0 ${10 + reactVal * 20}px rgba(26, 109, 255, ${0.15 + reactVal * 0.3})` : "none",
        }}>
          <Avatar letter="S" color={C.blue} size={44} />
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 15, color: C.textPrimary }}>Sagar Gurung Pani</div>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <span style={{ fontSize: 11 }}>📍</span>
            <span style={{ fontFamily: FONT, fontSize: 12, color: C.textMuted }}>pokhara</span>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <Tag label="#water" /><Tag label="#jar" />
          </div>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 14, color: C.orange }}>रू 100 / hr <span style={{ color: C.textMuted, fontWeight: 400, fontSize: 12 }}>No reviews</span></div>
        </div>
      </div>

      {/* Scrollable workers list */}
      <div style={{ flex: 1, overflowY: "hidden", padding: "0 12px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 15, color: C.textPrimary }}>All Workers</span>
          <span style={{ fontFamily: FONT, fontSize: 12, color: C.textMuted }}>16 total</span>
        </div>
        <div style={{ transform: `translateY(${scrollOffset}px)`, display: "flex", flexDirection: "column", gap: 8 }}>
          {workers.map((w, i) => (
            <div key={i} style={{
              background: C.bgCard, borderRadius: 12, padding: "10px 12px",
              border: `1px solid ${C.border}`, display: "flex", alignItems: "center", gap: 10,
            }}>
              <Avatar letter={w.letter} color={w.color} size={38} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <span style={{ fontFamily: FONT, fontWeight: 600, fontSize: 13, color: C.textPrimary }}>{w.name}</span>
                  {w.verified && <span style={{ fontSize: 12 }}>🛡️</span>}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
                  <span style={{ fontSize: 10 }}>📍</span>
                  <span style={{ fontFamily: FONT, fontSize: 11, color: C.textMuted }}>{w.city}</span>
                </div>
                <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginTop: 3 }}>
                  {w.tags.slice(0, 2).map(t => <Tag key={t} label={t} />)}
                </div>
              </div>
              <div style={{ textAlign: "right", flexShrink: 0 }}>
                <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 13, color: C.orange }}>{w.rate} {w.unit}</div>
                <div style={{ fontFamily: FONT, fontSize: 10, color: C.textMuted }}>No reviews</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <BottomNav active="home" />
    </div>
  );
}

// ─── SCREEN 2: Profile Page ───────────────────────────────────────────────────
function ProfileScreen({ toggleOn = false, callPulse = 1, reactVal = 0 }) {
  return (
    <div style={{ position: "absolute", inset: 0, background: C.bg, display: "flex", flexDirection: "column", overflowY: "hidden" }}>
      <StatusBar />

      {/* Header Navigation */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "4px 16px 8px" }}>
        <span style={{ color: C.textPrimary, fontSize: 22 }}>←</span>
        <span style={{ color: C.textPrimary, fontSize: 20 }}>♡</span>
      </div>

      {/* User Info Row */}
      <div style={{ display: "flex", gap: 14, alignItems: "center", padding: "8px 16px 16px" }}>
        <div style={{
          width: 76, height: 76, borderRadius: 22,
          background: "linear-gradient(135deg, #1e293b, #0f172a)",
          border: "1px solid rgba(255,255,255,0.08)",
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: "0 8px 24px rgba(0,0,0,0.3)",
        }}>
          <span style={{ color: "#fff", fontFamily: FONT, fontWeight: 700, fontSize: 32 }}>A</span>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 20, color: C.textPrimary }}>Alex electrician</div>
          <div style={{ display: "flex", alignItems: "center", gap: 3, marginTop: 4 }}>
            <span style={{ fontSize: 12 }}>📍</span>
            <span style={{ fontFamily: FONT, fontSize: 12, color: C.textSecondary }}>pokhara, Nepal</span>
          </div>
          <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
            <div style={{
              color: C.orange, border: `1.5px solid ${C.orange}99`, background: `${C.orange}0d`,
              borderRadius: 16, padding: "2px 8px", fontSize: 10, fontWeight: 700, fontFamily: FONT,
            }}>Rs 500 / hr</div>
            <div style={{
              color: C.green, border: `1.5px solid ${C.green}55`, background: `${C.green}0d`,
              borderRadius: 16, padding: "2px 8px", fontSize: 10, fontWeight: 700, fontFamily: FONT,
            }}>⚡ 98% responds</div>
          </div>
        </div>
      </div>

      {/* Reviews Card */}
      <div style={{ margin: "0 12px 12px", background: C.bgCard, borderRadius: 16, padding: 16, border: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 80 }}>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 30, color: C.orange }}>— —</div>
          <div style={{ color: C.textMuted, fontSize: 11, margin: "4px 0", display: "flex", gap: 1 }}>★★★★★</div>
          <div style={{ fontFamily: FONT, fontSize: 11, color: C.textMuted }}>0 reviews</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1, paddingLeft: 20 }}>
          {[5, 4, 3, 2, 1].map(num => (
            <div key={num} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontFamily: FONT, fontSize: 10, color: C.textMuted, width: 8 }}>{num}</span>
              <span style={{ fontSize: 9, color: C.textMuted }}>★</span>
              <div style={{ flex: 1, height: 4, background: "rgba(255,255,255,0.06)", borderRadius: 2 }} />
            </div>
          ))}
        </div>
      </div>

      {/* Skills Section */}
      <div style={{ fontFamily: FONT, fontSize: 11, color: C.textMuted, letterSpacing: "0.08em", fontWeight: 600, margin: "8px 16px 8px" }}>SKILLS</div>
      <div style={{ display: "flex", padding: "0 16px 12px" }}>
        <span style={{
          background: "rgba(59,130,246,0.08)", color: C.blueLight,
          borderRadius: 20, padding: "6px 14px", fontSize: 12,
          fontFamily: FONT, border: `1px solid rgba(59,130,246,0.3)`,
          fontWeight: 600, display: "inline-block",
        }}>#electrician</span>
      </div>

      {/* Claim Profile Card */}
      <div style={{
        margin: "0 12px 16px", background: "rgba(245,158,11,0.05)",
        borderRadius: 16, padding: "12px 14px", border: `1.5px solid rgba(245,158,11,0.25)`,
        display: "flex", alignItems: "center", gap: 12,
        transform: `scale(${1 + reactVal * 0.03})`,
        boxShadow: reactVal > 0 ? `0 0 ${8 + reactVal * 15}px rgba(245,158,11,${0.15 + reactVal * 0.3})` : "none",
      }}>
        <div style={{
          width: 36, height: 36, borderRadius: 10,
          background: "rgba(245,158,11,0.15)",
          display: "flex", alignItems: "center", justifyContent: "center",
          color: C.orange, fontSize: 18, flexShrink: 0,
        }}>🛡️</div>
        <div>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 13, color: C.textPrimary }}>Is this you? Claim Profile</div>
          <div style={{ fontFamily: FONT, fontSize: 11, color: C.textSecondary, marginTop: 2 }}>Verify ownership to manage leads</div>
        </div>
        <span style={{ color: C.textMuted, fontSize: 18, marginLeft: "auto" }}>›</span>
      </div>

      {/* Action Buttons */}
      <div style={{ display: "flex", gap: 12, margin: "0 12px 16px" }}>
        <div style={{
          flex: 1, background: "linear-gradient(135deg, #22c55e, #16a34a)",
          borderRadius: 14, padding: "12px 0",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          boxShadow: `0 4px 16px rgba(34,197,94,${0.25 + (callPulse - 1) * 20 + reactVal * 0.4})`,
          transform: `scale(${callPulse * (1 + reactVal * 0.08)})`,
        }}>
          <span style={{ fontSize: 16 }}>📞</span>
          <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 15, color: "#fff" }}>Call</span>
        </div>
        <div style={{
          flex: 1, background: "linear-gradient(135deg, #3b82f6, #1d4ed8)",
          borderRadius: 14, padding: "12px 0",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          boxShadow: `0 4px 16px rgba(59,130,246,0.3)`,
        }}>
          <span style={{ fontSize: 16 }}>💬</span>
          <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 15, color: "#fff" }}>SMS</span>
        </div>
      </div>

      {/* Contact Section */}
      <div style={{ margin: "0 12px", background: C.bgCard, borderRadius: 16, padding: 14, border: `1px solid ${C.border}` }}>
        <div style={{ fontFamily: FONT, fontSize: 11, color: C.textMuted, letterSpacing: "0.08em", fontWeight: 600, marginBottom: 12 }}>CONTACT</div>
        <div style={{ display: "flex", alignItems: "center" }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: "rgba(26,109,255,0.12)",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: C.blueLight, fontSize: 16, marginRight: 12, flexShrink: 0,
          }}>📞</div>
          <div>
            <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 13, color: C.textPrimary }}>+9779816676046</div>
            <div style={{ fontFamily: FONT, fontSize: 10, color: C.textMuted, marginTop: 2 }}>Phone</div>
          </div>
        </div>
        <div style={{ borderBottom: `1px solid ${C.border}`, margin: "10px 0" }} />
        <div style={{ display: "flex", alignItems: "center" }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: "rgba(26,109,255,0.12)",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: C.blueLight, fontSize: 16, marginRight: 12, flexShrink: 0,
          }}>✉️</div>
          <div>
            <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 13, color: C.textPrimary }}>alex.electrician@email.com</div>
            <div style={{ fontFamily: FONT, fontSize: 10, color: C.textMuted, marginTop: 2 }}>Email</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── SCREEN 3: My Earnings ────────────────────────────────────────────────────
function EarningsScreen({ step1 = 0, step2 = 0, step3 = 0, pulse = 1, reactVal = 0 }) {
  return (
    <div style={{ position: "absolute", inset: 0, background: C.bg, display: "flex", flexDirection: "column" }}>
      <StatusBar />
      <div style={{ padding: "4px 16px 8px" }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 20, color: C.textPrimary }}>My Earnings</div>
        <div style={{ fontFamily: FONT, fontSize: 13, color: C.textMuted, marginTop: 2 }}>Track your affiliate commissions</div>
      </div>

      {/* Total earnings card */}
      <div style={{
        margin: "0 12px 12px",
        background: `linear-gradient(135deg, #166534, #15803d)`,
        borderRadius: 16, padding: 20, border: `1px solid rgba(34,197,94,0.3)`,
        transform: `scale(${pulse * (1 + reactVal * 0.06)})`,
        boxShadow: `0 8px 32px rgba(34,197,94,${0.1 + (pulse - 1) * 20 + reactVal * 0.4})`,
      }}>
        <div style={{ fontFamily: FONT, fontSize: 12, color: "rgba(255,255,255,0.7)", letterSpacing: "0.1em", textAlign: "center" }}>TOTAL EARNINGS</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 38, color: "#fff", textAlign: "center", marginTop: 6 }}>रू 0.00</div>
        <div style={{ display: "flex", justifyContent: "center", gap: 0, marginTop: 12 }}>
          {[{ icon: "📋", val: "1", label: "Listings" }, { icon: "✅", val: "1", label: "Claimed" }, { icon: "📈", val: "50%", label: "Rate" }].map((s, i) => (
            <div key={i} style={{ flex: 1, textAlign: "center", borderRight: i < 2 ? "1px solid rgba(255,255,255,0.2)" : "none" }}>
              <div style={{ fontSize: 18 }}>{s.icon}</div>
              <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 16, color: "#fff" }}>{s.val}</div>
              <div style={{ fontFamily: FONT, fontSize: 11, color: "rgba(255,255,255,0.65)" }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Claim button */}
      <div style={{ 
        margin: "0 12px 16px", background: C.orange, borderRadius: 13, padding: "14px 0", 
        display: "flex", alignItems: "center", justifyContent: "center", gap: 8, 
        boxShadow: `0 4px 20px rgba(245,158,11,${0.4 + reactVal * 0.4})`,
        transform: `scale(${1 + reactVal * 0.05})`,
      }}>
        <span style={{ fontSize: 18 }}>◈</span>
        <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 16, color: "#000" }}>Claim My Earnings</span>
      </div>

      {/* How to earn */}
      <div style={{ padding: "0 12px" }}>
        <div style={{ fontFamily: FONT, fontSize: 11, color: C.textMuted, letterSpacing: "0.08em", fontWeight: 600, marginBottom: 10 }}>HOW TO EARN</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {[
            { n: "1", icon: "👤+", iconBg: "rgba(26,109,255,0.2)", color: C.blue, title: "List Workers", sub: "Add profiles of skilled workers you know.", prog: step1 },
            { n: "2", icon: "🛡️", iconBg: "rgba(245,158,11,0.2)", color: C.orange, title: "Worker Claims Profile", sub: "When they verify & claim, a signup fee is charged.", prog: step2 },
            { n: "3", icon: "💵", iconBg: "rgba(34,197,94,0.2)", color: C.green, title: "You Earn 50%", sub: "Half the signup fee goes to you as commission!", prog: step3 },
          ].map((item) => (
            <div key={item.n} style={{
              background: C.bgCard, borderRadius: 12, padding: "12px 12px",
              border: `1px solid ${C.border}`,
              display: "flex", alignItems: "center", gap: 10,
              opacity: interpolate(item.prog, [0, 1], [0, 1]),
              transform: `translateX(${interpolate(item.prog, [0, 1], [40, 0])}px)`,
            }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: item.iconBg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>{item.icon}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 13, color: C.textPrimary }}>{item.title}</div>
                <div style={{ fontFamily: FONT, fontSize: 11, color: C.textMuted, marginTop: 2 }}>{item.sub}</div>
              </div>
              <div style={{ width: 26, height: 26, borderRadius: "50%", background: item.iconBg, display: "flex", alignItems: "center", justifyContent: "center", color: item.color, fontFamily: FONT, fontWeight: 700, fontSize: 13, flexShrink: 0 }}>{item.n}</div>
            </div>
          ))}
        </div>
      </div>

      <BottomNav active="earnings" />
    </div>
  );
}

// ─── SCREEN 4: Add Profile Form ───────────────────────────────────────────────
function AddProfileScreen({ fieldProgress = 0, reactVal = 0 }) {
  // animate typing into fields progressively
  const fullName = "Ram Bahadur Thapa";
  const phone = "9841234567";
  const city = "Pokhara";
  const fee = "300";

  const nameChars = Math.floor(interpolate(fieldProgress, [0, 0.25], [0, fullName.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const phoneChars = Math.floor(interpolate(fieldProgress, [0.25, 0.5], [0, phone.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const cityChars = Math.floor(interpolate(fieldProgress, [0.5, 0.75], [0, city.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const feeChars = Math.floor(interpolate(fieldProgress, [0.75, 1], [0, fee.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));

  function Field({ icon, placeholder, value, active }) {
    return (
      <div style={{
        background: C.bgCard, borderRadius: 10, padding: "11px 14px",
        display: "flex", alignItems: "center", gap: 10,
        border: `1px solid ${active ? C.borderBlue : C.border}`,
        boxShadow: active ? `0 0 0 2px rgba(26,109,255,0.15)` : "none",
        marginBottom: 8,
      }}>
        <span style={{ fontSize: 16, color: C.textMuted }}>{icon}</span>
        <span style={{ fontFamily: FONT, fontSize: 13, color: value ? C.textPrimary : C.textMuted, flex: 1 }}>
          {value || placeholder}
          {active && <span style={{ color: C.blue }}>|</span>}
        </span>
      </div>
    );
  }

  return (
    <div style={{ position: "absolute", inset: 0, background: C.bg, display: "flex", flexDirection: "column" }}>
      <StatusBar />
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "4px 16px 12px" }}>
        <span style={{ color: C.textPrimary, fontSize: 20 }}>←</span>
        <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 17, color: C.textPrimary }}>Add Profile</span>
      </div>

      {/* Info banner */}
      <div style={{ margin: "0 12px 14px", background: "rgba(26,109,255,0.1)", borderRadius: 10, padding: "10px 14px", display: "flex", gap: 10, alignItems: "flex-start", border: `1px solid rgba(26,109,255,0.25)` }}>
        <span style={{ fontSize: 16, marginTop: 1 }}>ℹ️</span>
        <span style={{ fontFamily: FONT, fontSize: 12, color: "rgba(255,255,255,0.8)", lineHeight: 1.5 }}>Create a profile for yourself or someone else to get listed on Blue.</span>
      </div>

      {/* Form fields */}
      <div style={{ padding: "0 12px", flex: 1 }}>
        <Field icon="👤" placeholder="Full Name" value={fullName.slice(0, nameChars)} active={nameChars < fullName.length && fieldProgress > 0} />

        <div style={{ display: "flex", gap: 0, marginBottom: 8 }}>
          <div style={{
            background: C.bgCard, borderRadius: "10px 0 0 10px", padding: "11px 12px",
            display: "flex", alignItems: "center", gap: 6,
            border: `1px solid ${C.border}`, borderRight: "none",
          }}>
            <span style={{ fontFamily: FONT, fontSize: 12, color: C.textSecondary }}>▼ +977</span>
          </div>
          <div style={{
            flex: 1, background: C.bgCard, borderRadius: "0 10px 10px 0", padding: "11px 14px",
            border: `1px solid ${phoneChars > 0 ? C.borderBlue : C.border}`,
            boxShadow: phoneChars > 0 ? `0 0 0 2px rgba(26,109,255,0.15)` : "none",
          }}>
            <span style={{ fontFamily: FONT, fontSize: 13, color: phone.slice(0, phoneChars) ? C.textPrimary : C.textMuted }}>
              {phone.slice(0, phoneChars) || "Phone Number"}
              {phoneChars < phone.length && phoneChars > 0 && <span style={{ color: C.blue }}>|</span>}
            </span>
          </div>
        </div>
        <div style={{ textAlign: "right", marginTop: -4, marginBottom: 6 }}>
          <span style={{ fontFamily: FONT, fontSize: 11, color: C.textMuted }}>{phoneChars}/10</span>
        </div>
        <div style={{ color: C.blue, fontFamily: FONT, fontSize: 12, marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
          <span>📇</span> Import from Contacts
        </div>

        <Field icon="✉️" placeholder="Email Address (Optional)" value="" />
        <Field icon="🏙️" placeholder="City" value={city.slice(0, cityChars)} active={cityChars < city.length && fieldProgress > 0.5} />

        {/* Fee row */}
        <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
          <div style={{ background: C.bgCard, borderRadius: 10, padding: "11px 14px", display: "flex", alignItems: "center", gap: 6, border: `1px solid ${C.border}`, width: 90 }}>
            <span style={{ fontFamily: FONT, fontSize: 12, color: C.textSecondary }}>रू NPR ▼</span>
          </div>
          <div style={{
            flex: 1, background: C.bgCard, borderRadius: 10, padding: "11px 14px",
            display: "flex", alignItems: "center", gap: 8,
            border: `1px solid ${feeChars > 0 ? C.borderBlue : C.border}`,
          }}>
            <span style={{ fontSize: 14, color: C.textMuted }}>$</span>
            <span style={{ fontFamily: FONT, fontSize: 13, color: feeChars > 0 ? C.textPrimary : C.textMuted }}>
              {fee.slice(0, feeChars) || "Fee"}
              {feeChars < fee.length && feeChars > 0 && <span style={{ color: C.blue }}>|</span>}
            </span>
          </div>
        </div>

        {/* Rate type */}
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 12 }}>
          <span style={{ fontFamily: FONT, fontSize: 13, color: C.textSecondary }}>Rate Type:</span>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{ width: 18, height: 18, borderRadius: "50%", border: `2px solid ${C.blue}`, background: C.blue, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#fff" }} />
            </div>
            <span style={{ fontFamily: FONT, fontSize: 13, color: C.textPrimary }}>Per Hour</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{ width: 18, height: 18, borderRadius: "50%", border: `2px solid ${C.border}` }} />
            <span style={{ fontFamily: FONT, fontSize: 13, color: C.textMuted }}>Per Day</span>
          </div>
        </div>

        {/* Skills */}
        <div style={{ fontFamily: FONT, fontSize: 13, color: C.textSecondary, marginBottom: 8 }}>Skills & Tags</div>
        <div style={{ display: "flex", gap: 8 }}>
          <div style={{ flex: 1, background: C.bgCard, borderRadius: 10, padding: "11px 14px", border: `1px solid ${C.border}`, display: "flex", gap: 8 }}>
            <span style={{ fontSize: 14, color: C.textMuted }}>🏷️</span>
            <span style={{ fontFamily: FONT, fontSize: 13, color: C.textMuted }}>Tag (Skill)</span>
          </div>
          <div style={{ 
            background: C.green, borderRadius: 10, padding: "11px 18px", display: "flex", alignItems: "center", gap: 6, 
            boxShadow: `0 4px 14px rgba(34,197,94,${0.35 + reactVal * 0.45})`,
            transform: `scale(${1 + reactVal * 0.06})`,
          }}>
            <span style={{ color: "#fff", fontFamily: FONT, fontWeight: 700, fontSize: 14 }}>+ Add</span>
          </div>
        </div>
        <div style={{ fontFamily: FONT, fontSize: 11, color: C.textMuted, marginTop: 6 }}>Add skills one by one (e.g. Carpenter, Cleaning)</div>
      </div>
    </div>
  );
}

// ─── Phone Frame Mock ────────────────────────────────────────────────────────
const PH = { w: 320, h: 640, r: 40 };

function PhoneFrameMock({ children, style }) {
  return (
    <div style={{
      width: PH.w, height: PH.h, borderRadius: PH.r, overflow: "hidden",
      border: "3.5px solid rgba(255,255,255,0.8)",
      background: C.bg,
      boxShadow: "0 25px 60px rgba(0,255,100,0.22), 0 0 0 1.5px rgba(34,197,94,0.3)",
      position: "relative", flexShrink: 0,
      ...style,
    }}>
      {/* Notch */}
      <div style={{ position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)", width: 100, height: 16, background: "#000", borderRadius: "0 0 12px 12px", zIndex: 100 }} />
      {children}
    </div>
  );
}

// ─── Corner Brackets ─────────────────────────────────────────────────────────
function CornerBrackets() {
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: 6, left: 6, width: 16, height: 16, borderTop: "2px solid #22c55e", borderLeft: "2px solid #22c55e" }} />
      <div style={{ position: "absolute", top: 6, right: 6, width: 16, height: 16, borderTop: "2px solid #22c55e", borderRight: "2px solid #22c55e" }} />
      <div style={{ position: "absolute", bottom: 6, left: 6, width: 16, height: 16, borderBottom: "2px solid #22c55e", borderLeft: "2px solid #22c55e" }} />
      <div style={{ position: "absolute", bottom: 6, right: 6, width: 16, height: 16, borderBottom: "2px solid #22c55e", borderRight: "2px solid #22c55e" }} />
    </div>
  );
}

// ─── Particle Background ──────────────────────────────────────────────────────
function FloatingParticles({ reactVal = 0 }) {
  const frame = useCurrentFrame();
  const particles = Array.from({ length: 15 }, (_, i) => {
    const seed = i * 45;
    const size = (10 + (seed % 15)) * (1 + reactVal * 0.25);
    const speedY = 0.4 + (seed % 2) * 0.4;
    const startX = (seed % 100);
    const startY = 110 - ((seed + frame * speedY) % 120);
    const rotation = (frame * (seed % 3 === 0 ? 1 : -1) * 0.6) % 360;
    const type = seed % 2 === 0 ? "triangle" : "hexagon";
    
    return { id: i, size, startX, startY, rotation, type };
  });

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {particles.map(p => (
        <div
          key={p.id}
          style={{
            position: "absolute",
            left: `${p.startX}%`,
            top: `${p.startY}%`,
            width: p.size,
            height: p.size,
            transform: `rotate(${p.rotation}deg)`,
            opacity: 0.12 + reactVal * 0.15,
          }}
        >
          {p.type === "triangle" ? (
            <svg width="100%" height="100%" viewBox="0 0 24 24" fill="none">
              <polygon points="12,2 2,22 22,22" stroke="#22c55e" strokeWidth="2" />
            </svg>
          ) : (
            <svg width="100%" height="100%" viewBox="0 0 24 24" fill="none">
              <polygon points="12,1 22,6.8 22,18.2 12,24 2,18.2 2,6.8" stroke="#22c55e" strokeWidth="2" />
            </svg>
          )}
        </div>
      ))}
    </AbsoluteFill>
  );
}

// ─── Sweeping Scanner Line ───────────────────────────────────────────────────
function ScannerLine({ reactVal = 0 }) {
  const frame = useCurrentFrame();
  const y = interpolate(frame % 150, [0, 150], [0, 100]);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: `${y}%`,
        height: 2,
        background: "linear-gradient(90deg, transparent, #22c55e, #fff, #22c55e, transparent)",
        boxShadow: `0 0 ${15 + reactVal * 25}px #22c55e, 0 0 ${30 + reactVal * 40}px #22c55e`,
        pointerEvents: "none",
        zIndex: 5,
        opacity: 0.7 + reactVal * 0.3,
      }}
    />
  );
}

// ─── Rotating Tech Rings ──────────────────────────────────────────────────────
function TechRings({ scale = 1, reactVal = 0 }) {
  const frame = useCurrentFrame();
  const rot1 = (frame * 0.4) % 360;
  const rot2 = (-frame * 0.7) % 360;
  const ringScale = scale * (1 + reactVal * 0.12);
  
  return (
    <div style={{
      position: "absolute",
      width: 480 * ringScale,
      height: 480 * ringScale,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      pointerEvents: "none",
      zIndex: 1,
    }}>
      {/* Outer Ring */}
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 100 100"
        style={{
          position: "absolute",
          transform: `rotate(${rot1}deg)`,
          opacity: 0.25 + reactVal * 0.35,
        }}
      >
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke="#22c55e"
          strokeWidth="1"
          strokeDasharray="8 6"
        />
      </svg>
      {/* Inner Ring */}
      <svg
        width="82%"
        height="82%"
        viewBox="0 0 100 100"
        style={{
          position: "absolute",
          transform: `rotate(${rot2}deg)`,
          opacity: 0.35 + reactVal * 0.35,
        }}
      >
        <circle
          cx="50"
          cy="50"
          r="43"
          fill="none"
          stroke="#22c55e"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
        <circle
          cx="50"
          cy="50"
          r="38"
          fill="none"
          stroke="#22c55e"
          strokeWidth="0.5"
        />
      </svg>
    </div>
  );
}

// ─── Matrix Rain Overlay ─────────────────────────────────────────────────────
function MatrixRain({ opacity = 0.15, reactVal = 0 }) {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  
  const cols = 22;
  
  function random(seed) {
    const x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
  }
  
  return (
    <div style={{ position: "absolute", inset: 0, opacity: opacity + reactVal * 0.15, overflow: "hidden", pointerEvents: "none" }}>
      {Array.from({ length: cols }).map((_, i) => {
        const xPos = (i / cols) * width;
        const speed = 7 + random(i + 1) * 7;
        const fontSize = (12 + Math.floor(random(i + 2) * 6)) * (1 + reactVal * 0.12);
        const yOffset = random(i + 3) * height;
        
        const headY = (yOffset + frame * speed) % (height + 200) - 100;
        const chars = ["1", "0", "X", "T", "C", "H", "B", "L", "U", "E", "P", "A", "G", "E"];
        
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: xPos,
              top: headY,
              fontSize,
              lineHeight: 1.1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              transform: "translateY(-100%)",
            }}
          >
            {Array.from({ length: 10 }).map((_, charIdx) => {
              const char = chars[Math.floor(random(i + charIdx + frame * 0.001) * chars.length)];
              const charOpacity = Math.max(0, 1 - charIdx / 10);
              return (
                <span
                  key={charIdx}
                  className="tech-mono"
                  style={{
                    color: charIdx === 0 ? "#fff" : "#22c55e",
                    opacity: charOpacity,
                    textShadow: charIdx === 0 ? "0 0 8px #fff, 0 0 15px #22c55e" : "0 0 8px #22c55e",
                    fontWeight: charIdx === 0 ? 800 : 400,
                  }}
                >
                  {char}
                </span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

// ─── HUD Lines Text Reveal ───────────────────────────────────────────────────
function HudLines({ lines }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {lines.map((l, idx) => {
        const isComment = l.startsWith("//");
        const isStatus = l.startsWith("STATUS:");
        const isSeparator = l.startsWith("---");
        
        let color = "#ffffff";
        if (isComment) color = "rgba(34, 197, 94, 0.6)";
        else if (isStatus) color = "#22c55e";
        else if (isSeparator) color = "rgba(34, 197, 94, 0.3)";
        
        return (
          <div
            key={idx}
            className="tech-mono"
            style={{
              fontSize: 15,
              color,
              lineHeight: 1.35,
              letterSpacing: 0.5,
              textShadow: isStatus ? "0 0 8px rgba(34, 197, 94, 0.5)" : "none",
            }}
          >
            {l}
          </div>
        );
      })}
    </div>
  );
}

// ─── MAIN COMPOSITION ────────────────────────────────────────────────────────
export const BluePage = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  // Load and visualize audio (reacting to low frequencies only)
  const audioSrc = staticFile("assets/voiceover.wav");
  const audioData = useAudioData(audioSrc);
  
  let reactVal = 0;
  if (audioData) {
    const visualization = visualizeAudio({
      fps,
      frame,
      audioData,
      numberOfSamples: 512,
    });
    // Low frequencies (first 16 samples of the 512 samples spectrum)
    const lowFrequencies = visualization.slice(0, 16);
    const avgLow = lowFrequencies.reduce((sum, val) => sum + val, 0) / lowFrequencies.length;
    // Boost low frequency spikes for a punchier "dancing" effect
    reactVal = Math.min(1, avgLow * 1.8);
  }

  const isPortrait = width < height;
  const isSquare = width === height;

  // ─── Animation Timings ─────────────────────────────────────────────────────
  // 1. Center pop-in warning title (frames 0–70)
  const warnPop = useSpr(frame, fps, 0, { damping: 12, stiffness: 100 });
  const titleScale = interpolate(warnPop, [0, 1], [3, 1]);
  const titleOpacity = interpolate(frame, [0, 12, 52, 68], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 2. HUD & Phone slide-in trigger at frame 40
  const revealProg = useSpr(frame, fps, 40, { damping: 16, stiffness: 100 });
  const hudX = interpolate(revealProg, [0, 1], [-600, 0], { extrapolateLeft: "clamp" });
  const hudOpacity = interpolate(revealProg, [0, 1], [0, 1]);

  const phonePop = useSpr(frame, fps, 40, { damping: 13, stiffness: 110 });
  const phoneScale = interpolate(phonePop, [0, 1], [0.2, 1], { extrapolateLeft: "clamp" });
  const phoneOpacity = interpolate(phonePop, [0, 1], [0, 1]);

  // Section 4 transition zoom out/shift left (starts at 540)
  const ctaProg = useSpr(frame, fps, 540, { damping: 18, stiffness: 150 });
  const scaleCTA = lerp(ctaProg, 1, 0.72);
  const xOffsetCTA = lerp(ctaProg, 0, isPortrait ? 0 : 60);

  // Floating phone parameters
  const floatY = frame >= 40 ? 12 * Math.sin(((frame - 40) / 30) * Math.PI * 0.7) : 0;
  const floatRot = frame >= 40 ? 1.5 * Math.sin(((frame - 40) / 45) * Math.PI * 0.5) : 0;

  // Digital Glitch Trigger logic
  const isGlitching = frame >= 40 && (Math.floor(frame / 8) % 11 === 0 && (frame % 8) < 3);
  const glitchSkew = isGlitching ? Math.sin(frame) * 12 : 0;
  const glitchHue = isGlitching ? Math.sin(frame) * 90 : 0;
  const glitchX = isGlitching ? Math.sin(frame) * 6 : 0;

  // ─── Mockup screen parameters ──────────────────────────────────────────────
  // Section 1 Typing (0–180)
  const searchText = "plumber near me";
  const typedChars = Math.floor(interpolate(frame, [80, 160], [0, searchText.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const cursorVisible = Math.floor(frame / 14) % 2 === 0;

  // Section 2 Scroll & Profile (180–390)
  const scrollY = interpolate(frame, [180, 270], [0, -160], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (t) => 1 - Math.pow(1 - t, 2) });
  const profileProg = useSpr(frame, fps, 295, { damping: 20, stiffness: 200 });
  const profileX = lerp(profileProg, 320, 0);
  const callPulse = frame >= 328 ? 1 + 0.05 * Math.sin(((frame - 328) / 30) * Math.PI * 3) : 1;

  // Section 3 Earnings (390–540)
  const s1 = useSpr(frame, fps, 408, { damping: 18, stiffness: 180 });
  const s2 = useSpr(frame, fps, 436, { damping: 18, stiffness: 180 });
  const s3 = useSpr(frame, fps, 464, { damping: 18, stiffness: 180 });
  const pulseEarnings = 1 + 0.03 * Math.sin((frame / 30) * Math.PI * 3);
  const addProg = useSpr(frame, fps, 478, { damping: 18, stiffness: 200 });
  const addY = lerp(addProg, 640, 0);
  const fieldProgress = interpolate(frame, [490, 538], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // ─── Dynamic HUD Text Content ──────────────────────────────────────────────
  let hudLines = [];
  if (frame < 180) {
    hudLines = [
      "// NETWORK_SCAN: ACTIVE",
      "// TARGET: SKILLED WORKERS",
      "// REGION: POKHARA, NEPAL",
      "STATUS: RESOLVING LEADS...",
      "------------------------",
      "😩 Hairan hunuhunchha?",
      "Plumber / Electrician khojdai?",
      "Chinta chhodnus!",
      "'Blue Page' app chha ni! 📱"
    ];
  } else if (frame < 390) {
    hudLines = [
      "// PROFILE_ACCESS: GRANTED",
      "// WORKER_ID: ALEX_ELEC_9046",
      "// VERIFICATION: 98% RESPONSE",
      "STATUS: CONNECTING CALL...",
      "------------------------",
      "Direct Call!",
      "No bichauliya, no jhanjhat. 🚫",
      "Connect with skilled workers",
      "directly without middleman."
    ];
  } else if (frame < 540) {
    hudLines = [
      "// LEDGER: ONLINE",
      "// COMMISSION: 50% AFFILIATE",
      "// TRANSACTION: CLAIM READY",
      "STATUS: LIST & EARN",
      "------------------------",
      "List garnuhos ra 50%",
      "commission kamaunuhos! 💰",
      "Add skilled workers, earn",
      "half the signup fee."
    ];
  } else {
    hudLines = [
      "// ACCESS: PUBLIC",
      "// CLIENTS: IOS & ANDROID",
      "// DOWNLOAD: COMPILING URL",
      "STATUS: READY FOR INSTALL",
      "------------------------",
      "Download Now! 🚀",
      "App Store & Google Play",
      "Get listed, start earning."
    ];
  }

  // ─── Responsive Layout Styles ──────────────────────────────────────────────
  let containerStyle = {
    display: "flex",
    position: "absolute",
    inset: 0,
    zIndex: 10,
  };

  let hudContainerStyle = {};
  let phoneContainerStyle = {};

  if (isPortrait) {
    containerStyle.flexDirection = "column";
    containerStyle.justifyContent = "space-between";
    containerStyle.alignItems = "center";
    containerStyle.padding = "60px 20px 40px";
    
    hudContainerStyle = {
      width: "100%",
      height: "35%",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      transform: `translateX(${hudX}px)`,
      opacity: hudOpacity,
    };
    
    phoneContainerStyle = {
      width: "100%",
      height: "60%",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      position: "relative",
      transform: `scale(${phoneScale})`,
      opacity: phoneOpacity,
    };
  } else {
    containerStyle.flexDirection = "row";
    containerStyle.justifyContent = "space-between";
    containerStyle.alignItems = "center";
    containerStyle.padding = isSquare ? "40px 30px" : "60px 80px";
    
    hudContainerStyle = {
      width: isSquare ? "45%" : "42%",
      height: "80%",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      transform: `translateX(${hudX}px)`,
      opacity: hudOpacity,
    };
    
    phoneContainerStyle = {
      width: isSquare ? "55%" : "54%",
      height: "100%",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      position: "relative",
      transform: `scale(${phoneScale})`,
      opacity: phoneOpacity,
    };
  }

  // App logo animation in HUD for Section 4
  const logoProg = spring({
    frame: frame - 540,
    fps: 30,
    config: { damping: 14, stiffness: 120 }
  });
  const logoScale = interpolate(logoProg, [0, 1], [0.2, 1], { extrapolateLeft: "clamp" });
  const logoOpacity = interpolate(logoProg, [0, 1], [0, 1]);

  return (
    <AbsoluteFill style={{ background: "#ffffff", overflow: "hidden" }}>
      {/* ─── STYLES & FONTS ─── */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Knewave&family=Share+Tech+Mono&display=swap');
        .knewave-font {
          font-family: 'Knewave', cursive;
        }
        .tech-mono {
          font-family: 'Share Tech Mono', monospace;
        }
      `}</style>

      {/* ─── PROCEDURAL RADIAL NOISE BACKGROUND ─── */}
      <svg style={{ position: "absolute", inset: 0, opacity: 0.06, pointerEvents: "none", zIndex: 1 }}>
        <filter id="noise">
          <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="3" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#noise)" />
      </svg>
      {/* Soft radial overlay gradient */}
      <div style={{
        position: "absolute", inset: 0,
        background: "radial-gradient(circle at center, transparent 30%, rgba(34, 197, 94, 0.05) 100%)",
        pointerEvents: "none", zIndex: 2,
      }} />

      {/* ─── CYBER EFFECTS ─── */}
      <MatrixRain opacity={0.14} reactVal={reactVal} />
      <ScannerLine reactVal={reactVal} />
      <FloatingParticles reactVal={reactVal} />
      <Audio src={staticFile("assets/voiceover.wav")} />

      {/* ─── INTRO POP-IN CENTER TITLE (0–70f) ─── */}
      {frame < 70 && (
        <div style={{
          position: "absolute", inset: 0,
          display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center",
          opacity: titleOpacity, transform: `scale(${titleScale * (1 + reactVal * 0.15)})`,
          zIndex: 20, pointerEvents: "none",
        }}>
          <div
            className="knewave-font"
            style={{
              fontSize: isPortrait ? 52 : 72,
              color: "#1a6dff",
              textAlign: "center",
              letterSpacing: "1px",
              textShadow: "0 4px 20px rgba(26,109,255,0.45)",
              lineHeight: 1.15,
              padding: "0 20px",
            }}
          >
            Instruction on how to do it
          </div>
        </div>
      )}

      {/* ─── INTERACTIVE INTERFACE (frame 40+) ─── */}
      {frame >= 40 && (
        <div style={containerStyle}>
          {/* HUD GLASSMORPHISM PANEL (Left Side) */}
          <div style={hudContainerStyle}>
            <div style={{
              background: "rgba(6, 78, 59, 0.45)",
              backdropFilter: "blur(12px)",
              border: `1.5px solid ${C.cyberBorderHUD}`,
              borderRadius: 16,
              padding: 24,
              position: "relative",
              clipPath: "polygon(0 0, calc(100% - 24px) 0, 100% 24px, 100% 100%, 0 100%)",
              boxShadow: `0 25px 60px rgba(0,0,0,0.4), 0 0 ${15 + reactVal * 30}px rgba(34, 197, 94, ${0.15 + reactVal * 0.45})`,
            }}>
              <CornerBrackets />
              
              {/* Dynamic Header App Logo for Section 4 */}
              {frame >= 540 && (
                <div style={{
                  display: "flex", alignItems: "center", gap: 14,
                  marginBottom: 20, transform: `scale(${logoScale * (1 + reactVal * 0.15)})`,
                  opacity: logoOpacity,
                }}>
                  <div style={{
                    width: 52, height: 52, borderRadius: 12,
                    background: "#fff", display: "flex",
                    alignItems: "center", justifyContent: "center",
                    boxShadow: "0 4px 16px rgba(0,0,0,0.3)",
                    flexShrink: 0,
                  }}>
                    <img
                      src={staticFile("assets/logo.png")}
                      style={{ width: 36, height: 36, objectFit: "contain" }}
                      alt="Logo"
                    />
                  </div>
                  <div>
                    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 18, color: "#fff", letterSpacing: "-0.5px" }}>BLUE PAGE</div>
                    <div style={{ fontFamily: FONT, fontSize: 10, color: C.textMuted, letterSpacing: "0.08em" }}>WORKING DIRECTORY</div>
                  </div>
                </div>
              )}

              <HudLines lines={hudLines} />

              {/* Glowing CTA button in HUD at Section 4 */}
              {frame >= 540 && (
                <div style={{
                  marginTop: 20,
                  background: "linear-gradient(135deg, #1a6dff, #0044cc)",
                  borderRadius: 12, padding: "12px 0", textAlign: "center",
                  fontFamily: FONT, fontWeight: 900, fontSize: 16, color: "#fff",
                  boxShadow: `0 8px 24px rgba(26,109,255,0.45)`,
                  opacity: logoOpacity,
                  transform: `scale(${logoScale})`,
                }}>
                  🔽 Download Now
                </div>
              )}
            </div>
          </div>

          {/* GLITCHY, FLOATING PHONE MOCKUP (Right Side) */}
          <div style={phoneContainerStyle}>
            {/* Tech concentric circles in background */}
            <TechRings scale={isPortrait ? 0.75 : 1} reactVal={reactVal} />
            
            {/* Mockup phone */}
            <div style={{
              transform: `scale(${(isPortrait ? 0.86 : 1 * scaleCTA) * (1 + reactVal * 0.12)}) translateX(${xOffsetCTA}px) translateY(${floatY}px) rotate(${floatRot}deg) skewX(${glitchSkew}deg) translateX(${glitchX}px)`,
              filter: `hue-rotate(${glitchHue}deg)`,
              zIndex: 2,
            }}>
              <PhoneFrameMock>
                {/* Section 1 Mockup Screens (frames 40-180) */}
                {frame < 180 && (
                  <HomeScreen typedChars={typedChars} cursorVisible={cursorVisible} scrollOffset={0} reactVal={reactVal} />
                )}

                {/* Section 2 Mockup Screens (frames 180-390) */}
                {frame >= 180 && frame < 390 && (
                  <div style={{ position: "absolute", inset: 0 }}>
                    <HomeScreen scrollOffset={scrollY} typedChars={15} cursorVisible={false} reactVal={reactVal} />
                    {frame >= 290 && (
                      <div style={{ position: "absolute", inset: 0, transform: `translateX(${profileX}px)` }}>
                        <ProfileScreen toggleOn={false} callPulse={callPulse} reactVal={reactVal} />
                      </div>
                    )}
                  </div>
                )}

                {/* Section 3 Mockup Screens (frames 390-540) */}
                {frame >= 390 && frame < 540 && (
                  <div style={{ position: "absolute", inset: 0 }}>
                    <EarningsScreen step1={s1} step2={s2} step3={s3} pulse={pulseEarnings} reactVal={reactVal} />
                    {frame >= 474 && (
                      <div style={{ position: "absolute", inset: 0, transform: `translateY(${addY}px)` }}>
                        <AddProfileScreen fieldProgress={fieldProgress} reactVal={reactVal} />
                      </div>
                    )}
                  </div>
                )}

                {/* Section 4 Mockup Screens (frames 540+) */}
                {frame >= 540 && (
                  <HomeScreen typedChars={15} cursorVisible={false} scrollOffset={0} reactVal={reactVal} />
                )}
              </PhoneFrameMock>
            </div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
