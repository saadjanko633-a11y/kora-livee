import { useState } from "react";
import { ERROR_TYPES } from "../utils/config.js";

export function TeamBadge({ code, color, size = 40 }) {
  return (
    <div style={{ width: size, height: size, borderRadius: "50%", background: `linear-gradient(135deg, ${color}, ${color}88)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.3, fontWeight: 800, color: "#fff", border: `2px solid ${color}55`, flexShrink: 0, boxShadow: `0 2px 8px ${color}33`, letterSpacing: "-0.5px" }}>{code}</div>
  );
}

export function TeamBadgeSmart({ code, color, size = 40, crest }) {
  const [fail, setFail] = useState(false);
  if (crest && !fail) {
    return <img src={crest} alt={code} style={{ width: size, height: size, borderRadius: "50%", objectFit: "contain", flexShrink: 0, background: `${color}15`, border: `2px solid ${color}33`, padding: 3 }} onError={() => setFail(true)} />;
  }
  return <TeamBadge code={code} color={color} size={size} />;
}

export function PulsingDot() {
  return (
    <span style={{ position: "relative", display: "inline-flex", alignItems: "center", justifyContent: "center", width: 10, height: 10 }}>
      <span style={{ position: "absolute", width: 10, height: 10, borderRadius: "50%", background: "#EF4444", animation: "livePulse 1.5s ease-in-out infinite", opacity: 0.6 }} />
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#EF4444", position: "relative", zIndex: 1 }} />
    </span>
  );
}

export function SkeletonCard() {
  const shimmer = { background: "linear-gradient(90deg, var(--border-color) 25%, #1E293B 50%, var(--border-color) 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.5s infinite" };
  return (
    <div style={{ background: "var(--card-bg)", borderRadius: 16, border: "1px solid var(--border-color)", padding: 20 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 44, height: 44, borderRadius: "50%", ...shimmer }} />
          <div style={{ width: 80, height: 14, borderRadius: 4, ...shimmer }} />
        </div>
        <div style={{ width: 70, height: 36, borderRadius: 8, ...shimmer }} />
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 80, height: 14, borderRadius: 4, ...shimmer }} />
          <div style={{ width: 44, height: 44, borderRadius: "50%", ...shimmer }} />
        </div>
      </div>
    </div>
  );
}

export function LoadingState() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: "0 4px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
        <div style={{ width: 20, height: 20, borderRadius: "50%", border: "2.5px solid var(--accent-green)", borderTopColor: "transparent", animation: "spin 0.8s linear infinite" }} />
        <span style={{ fontSize: 14, color: "var(--text-secondary)", fontWeight: 600 }}>جاري تحميل المباريات...</span>
      </div>
      <SkeletonCard /><SkeletonCard /><SkeletonCard />
    </div>
  );
}

export function ErrorBanner({ onRetry, usingMock, error }) {
  if (!usingMock) return null;
  const info = error && typeof error === "object" && error.code ? error : ERROR_TYPES.BACKEND;
  return (
    <div style={{ background: `${info.color}15`, border: `1px solid ${info.color}33`, borderRadius: 12, padding: "10px 16px", margin: "0 16px 16px", display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
      <span style={{ fontSize: 16 }}>{info.icon}</span>
      <span style={{ fontSize: 12, color: info.color, fontWeight: 600, flex: 1 }}>{info.message}</span>
      {info.retry && <button onClick={onRetry} style={{ background: `${info.color}22`, border: `1px solid ${info.color}44`, borderRadius: 8, padding: "4px 12px", fontSize: 11, fontWeight: 700, color: info.color, cursor: "pointer", fontFamily: "var(--font-main)" }}>إعادة المحاولة</button>}
    </div>
  );
}

export function LastUpdatedBar({ lastUpdated }) {
  if (!lastUpdated) return null;
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "6px 0 12px", opacity: 0.5 }}>
      <span style={{ width: 4, height: 4, borderRadius: "50%", background: "var(--accent-green)" }} />
      <span style={{ fontSize: 10, color: "var(--text-tertiary)", fontFamily: "var(--font-mono)" }}>آخر تحديث: {lastUpdated.toLocaleTimeString("ar-AE", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span>
    </div>
  );
}

export function EmptyState({ icon, text }) {
  return (
    <div style={{ background: "var(--card-bg)", borderRadius: 16, border: "1px solid var(--border-color)", padding: "32px 20px", textAlign: "center" }}>
      <div style={{ fontSize: 36, marginBottom: 10 }}>{icon}</div>
      <div style={{ fontSize: 14, color: "var(--text-tertiary)", fontWeight: 600 }}>{text}</div>
    </div>
  );
}

export function Spinner({ size = 14 }) {
  return <div style={{ width: size, height: size, borderRadius: "50%", border: "2px solid var(--accent-green)", borderTopColor: "transparent", animation: "spin 0.8s linear infinite" }} />;
}
