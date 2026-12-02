import React from "react";
import { AssistantState } from "../types";

interface ArcReactorProps {
  state: AssistantState;
  onClick?: () => void;
  size?: number;
}

export const ArcReactor: React.FC<ArcReactorProps> = ({
  state,
  onClick,
  size = 260,
}) => {
  const getThemeColor = () => {
    switch (state) {
      case "listening":
        return {
          primary: "#f43f5e",
          secondary: "#fb7185",
          glow: "rgba(244, 63, 94, 0.45)",
          core: "#ffe4e6",
        };
      case "thinking":
        return {
          primary: "#f59e0b",
          secondary: "#fbbf24",
          glow: "rgba(245, 158, 11, 0.4)",
          core: "#fef3c7",
        };
      case "speaking":
        return {
          primary: "#38bdf8",
          secondary: "#0ea5e9",
          glow: "rgba(56, 189, 248, 0.5)",
          core: "#e0f2fe",
        };
      case "executing":
        return {
          primary: "#a855f7",
          secondary: "#c084fc",
          glow: "rgba(168, 85, 247, 0.45)",
          core: "#f3e8ff",
        };
      default:
        return {
          primary: "#38bdf8",
          secondary: "#0284c7",
          glow: "rgba(56, 189, 248, 0.35)",
          core: "#f0f9ff",
        };
    }
  };

  const theme = getThemeColor();

  return (
    <div
      id="jarvis-arc-reactor-container"
      onClick={onClick}
      className="relative flex items-center justify-center cursor-pointer select-none transition-transform duration-300 hover:scale-105 active:scale-95"
      style={{ width: size, height: size }}
    >
      {/* Outer ambient glow */}
      <div
        className="absolute inset-0 rounded-full blur-2xl transition-colors duration-500 pointer-events-none"
        style={{
          backgroundColor: theme.glow,
          transform: state === "listening" || state === "speaking" ? "scale(1.25)" : "scale(1)",
        }}
      />

      {/* SVG Arc Reactor Structure */}
      <svg
        id="jarvis-arc-reactor-svg"
        viewBox="0 0 300 300"
        className="w-full h-full relative z-10 drop-shadow-2xl"
      >
        <defs>
          <radialGradient id="reactorCoreGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={theme.core} stopOpacity="1" />
            <stop offset="45%" stopColor={theme.secondary} stopOpacity="0.8" />
            <stop offset="100%" stopColor={theme.primary} stopOpacity="0.1" />
          </radialGradient>

          <filter id="glowFilter" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Outer Ring Track */}
        <circle
          cx="150"
          cy="150"
          r="136"
          fill="none"
          stroke="#0f172a"
          strokeWidth="12"
        />
        <circle
          cx="150"
          cy="150"
          r="136"
          fill="none"
          stroke={theme.primary}
          strokeWidth="2"
          strokeOpacity="0.4"
        />

        {/* Outer Rotating Segmented Ring */}
        <g
          className={`${
            state === "thinking"
              ? "animate-spin"
              : state === "listening"
              ? "animate-spin"
              : "animate-spin"
          }`}
          style={{
            transformOrigin: "150px 150px",
            animationDuration: state === "thinking" ? "3s" : state === "listening" ? "6s" : "18s",
          }}
        >
          {Array.from({ length: 12 }).map((_, i) => {
            const angle = i * 30;
            return (
              <rect
                key={`segment-${i}`}
                x="146"
                y="16"
                width="8"
                height="16"
                rx="2"
                fill={theme.primary}
                transform={`rotate(${angle} 150 150)`}
                opacity={i % 2 === 0 ? 0.9 : 0.4}
              />
            );
          })}
        </g>

        {/* Middle Track */}
        <circle
          cx="150"
          cy="150"
          r="105"
          fill="none"
          stroke={theme.primary}
          strokeWidth="1.5"
          strokeDasharray="6 6"
          strokeOpacity="0.6"
        />

        {/* Middle Reverse Rotating Teeth */}
        <g
          className="animate-spin"
          style={{
            transformOrigin: "150px 150px",
            animationDuration: state === "thinking" ? "2s" : "12s",
            animationDirection: "reverse",
          }}
        >
          {Array.from({ length: 8 }).map((_, i) => {
            const angle = i * 45;
            return (
              <circle
                key={`tooth-${i}`}
                cx="150"
                cy="45"
                r="4"
                fill={theme.secondary}
                transform={`rotate(${angle} 150 150)`}
                filter="url(#glowFilter)"
              />
            );
          })}
        </g>

        {/* Inner Ring Housing */}
        <circle
          cx="150"
          cy="150"
          r="72"
          fill="#030712"
          stroke={theme.primary}
          strokeWidth="3"
        />

        {/* Central Glowing Core */}
        <circle
          cx="150"
          cy="150"
          r={state === "listening" || state === "speaking" ? 54 : 46}
          fill="url(#reactorCoreGrad)"
          className="transition-all duration-300"
          filter="url(#glowFilter)"
        />

        {/* Central Triangle / Geometry */}
        <g
          className="animate-spin"
          style={{
            transformOrigin: "150px 150px",
            animationDuration: "24s",
          }}
        >
          <polygon
            points="150,118 178,168 122,168"
            fill="none"
            stroke="#ffffff"
            strokeWidth="2.5"
            strokeOpacity="0.85"
          />
          <circle cx="150" cy="118" r="3" fill="#ffffff" />
          <circle cx="178" cy="168" r="3" fill="#ffffff" />
          <circle cx="122" cy="168" r="3" fill="#ffffff" />
        </g>

        {/* Center Star Point */}
        <circle cx="150" cy="150" r="6" fill="#ffffff" />
      </svg>

      {/* Audio Reactive Wave Overlay in center if speaking/listening */}
      {(state === "listening" || state === "speaking") && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="flex items-center gap-1">
            {[40, 70, 100, 60, 90, 50].map((h, idx) => (
              <span
                key={idx}
                className="w-1 bg-white rounded-full animate-pulse"
                style={{
                  height: `${h * 0.3}px`,
                  animationDuration: `${0.4 + idx * 0.15}s`,
                }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
