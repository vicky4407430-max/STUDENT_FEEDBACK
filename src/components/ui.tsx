import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { useStore } from "../store";
import type { Sentiment, Status } from "../data";
import { fmtScore } from "../data";

export const REDUCED =
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ================= icons (hand-drawn strokes) ================= */

type IconProps = { className?: string; filled?: boolean };
const base = (className?: string) => ({
  className: className ?? "w-4 h-4",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
});

export const IconInbox = ({ className }: IconProps) => (
  <svg {...base(className)}>
    <path d="M3.5 13.5 6 5.8A1.6 1.6 0 0 1 7.5 4.7h9a1.6 1.6 0 0 1 1.5 1.1l2.5 7.7v4.3a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5Z" />
    <path d="M3.5 13.5h4.6l1.2 2.2h5.4l1.2-2.2h4.6" />
  </svg>
);

export const IconChart = ({ className }: IconProps) => (
  <svg {...base(className)}>
    <path d="M4 4v15.2a.8.8 0 0 0 .8.8H20" />
    <path d="M8 15.5v-4M12.5 15.5V7.5M17 15.5v-6.5" />
  </svg>
);

export const IconCode = ({ className }: IconProps) => (
  <svg {...base(className)}>
    <path d="m9 7-5 5 5 5M15 7l5 5-5 5" />
  </svg>
);

export const IconTerminal = ({ className }: IconProps) => (
  <svg {...base(className)}>
    <rect x="3" y="4.5" width="18" height="15" rx="1.8" />
    <path d="m7 9.5 3 2.7-3 2.7M12.5 15h4.5" />
  </svg>
);

export const IconSearch = ({ className }: IconProps) => (
  <svg {...base(className)}>
    <circle cx="10.5" cy="10.5" r="6" />
    <path d="m15.2 15.2 5 5" />
  </svg>
);

export const IconFlag = ({ className, filled }: IconProps) => (
  <svg {...base(className)} fill={filled ? "currentColor" : "none"}>
    <path d="M5.5 21V4.2M5.5 4.5c2.6-1.6 5-1.6 7.4 0s4.8 1.6 7 0v9.3c-2.2 1.6-4.6 1.6-7 0s-4.8-1.6-7.4 0" />
  </svg>
);

export const IconCheck = ({ className }: IconProps) => (
  <svg {...base(className)}>
    <path d="m4.5 12.5 5 5L19.5 7" />
  </svg>
);

export const IconX = ({ className }: IconProps) => (
  <svg {...base(className)}>
    <path d="m6 6 12 12M18 6 6 18" />
  </svg>
);

export const IconSend = ({ className }: IconProps) => (
  <svg {...base(className)}>
    <path d="M20.5 3.5 10 14M20.5 3.5 14 20.5l-4-6.5-7-2.5Z" />
  </svg>
);

export const IconChevron = ({ className }: IconProps) => (
  <svg {...base(className)}>
    <path d="m9 5 7 7-7 7" />
  </svg>
);

export const IconCopy = ({ className }: IconProps) => (
  <svg {...base(className)}>
    <rect x="8.5" y="8.5" width="11" height="11" rx="1.6" />
    <path d="M5.5 14.5h-.7A1.8 1.8 0 0 1 3 12.7V4.8A1.8 1.8 0 0 1 4.8 3h7.9a1.8 1.8 0 0 1 1.8 1.8v.7" />
  </svg>
);

export const IconNote = ({ className }: IconProps) => (
  <svg {...base(className)}>
    <path d="M5 4.5h14v10l-4.5 5H5Z" />
    <path d="M14.5 19.5v-5h5M8.5 9h7M8.5 12.5H12" />
  </svg>
);

export const IconBolt = ({ className }: IconProps) => (
  <svg {...base(className)}>
    <path d="M13 3 5 13.5h5.5L11 21l8-10.5h-5.5Z" />
  </svg>
);

export const IconArrowRight = ({ className }: IconProps) => (
  <svg {...base(className)}>
    <path d="M4 12h16M14 6l6 6-6 6" />
  </svg>
);

export const IconReply = ({ className }: IconProps) => (
  <svg {...base(className)}>
    <path d="M9.5 7 4 12l5.5 5" />
    <path d="M4 12h9a7 7 0 0 1 7 7v1" />
  </svg>
);

export const LogoMark = ({ className }: IconProps) => (
  <svg className={className ?? "w-8 h-8"} viewBox="0 0 32 32" fill="none">
    <rect width="32" height="32" rx="8" fill="#14203A" />
    <rect x="0.75" y="0.75" width="30.5" height="30.5" rx="7.25" stroke="#2C3F68" strokeWidth="1.5" />
    <path d="M12 9.5 5.5 16l6.5 6.5M20 9.5 26.5 16 20 22.5" stroke="#FFD43B" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* ================= badges & chips ================= */

const SENTIMENT_META: Record<Sentiment, { label: string; fg: string; bg: string; spine: string }> = {
  positive: { label: "Positive", fg: "text-pos-400", bg: "bg-pos-400/10 border-pos-400/30", spine: "bg-pos-400" },
  neutral: { label: "Neutral", fg: "text-neu-400", bg: "bg-neu-400/10 border-neu-400/30", spine: "bg-neu-400" },
  negative: { label: "Negative", fg: "text-neg-400", bg: "bg-neg-400/10 border-neg-400/30", spine: "bg-neg-400" },
};

export function SentimentPill({ s, score }: { s: Sentiment; score?: number }) {
  const m = SENTIMENT_META[s];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-[11px] font-medium ${m.bg} ${m.fg}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${m.spine}`} />
      {m.label}
      {score !== undefined && <span className="font-mono opacity-90">{fmtScore(score)}</span>}
    </span>
  );
}

export function sentimentSpine(s: Sentiment): string {
  return SENTIMENT_META[s].spine;
}

const STATUS_META: Record<Status, { label: string; cls: string }> = {
  pending: { label: "Pending", cls: "bg-ink-700/60 text-ink-200 border-ink-500/60" },
  flagged: { label: "Flagged", cls: "bg-neg-400/12 text-neg-400 border-neg-400/40" },
  reviewed: { label: "Reviewed", cls: "bg-pos-400/10 text-pos-400 border-pos-400/35" },
};

export function StatusChip({ s }: { s: Status }) {
  const m = STATUS_META[s];
  return (
    <span className={`inline-flex items-center rounded px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide border ${m.cls}`}>
      {m.label}
    </span>
  );
}

export function ScoreBadge({ score }: { score: number }) {
  const tone = score > 0.15 ? "text-pos-400" : score < -0.15 ? "text-neg-400" : "text-neu-400";
  return (
    <span className={`font-mono text-xs font-medium tabular-nums ${tone}`}>{fmtScore(score)}</span>
  );
}

/* ================= animated counter ================= */

export function Counter({ value, format, className }: { value: number; format?: (n: number) => string; className?: string }) {
  const [display, setDisplay] = useState(REDUCED ? value : 0);
  const fromRef = useRef(0);

  useEffect(() => {
    if (REDUCED) {
      setDisplay(value);
      return;
    }
    const from = fromRef.current;
    const t0 = performance.now();
    const dur = 850;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(from + (value - from) * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
      else fromRef.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  return <span className={className}>{format ? format(display) : Math.round(display)}</span>;
}

/* ================= charts ================= */

export function Donut({ data, size = 132 }: { data: { label: string; value: number; color: string }[]; size?: number }) {
  const [armed, setArmed] = useState(REDUCED);
  useEffect(() => {
    const t = window.setTimeout(() => setArmed(true), 80);
    return () => window.clearTimeout(t);
  }, []);
  const total = Math.max(1, data.reduce((a, d) => a + d.value, 0));
  const R = 44;
  const C = 2 * Math.PI * R;
  let acc = 0;

  return (
    <svg width={size} height={size} viewBox="0 0 120 120" className="-rotate-90">
      <circle cx="60" cy="60" r={R} fill="none" stroke="#1A2947" strokeWidth="13" />
      {data.map((d) => {
        const frac = d.value / total;
        const dash = armed ? frac * C : 0;
        const off = -acc * C;
        acc += frac;
        return (
          <circle
            key={d.label}
            cx="60" cy="60" r={R} fill="none"
            stroke={d.color} strokeWidth="13" strokeLinecap="butt"
            strokeDasharray={`${dash} ${C - dash}`} strokeDashoffset={off}
            style={{ transition: "stroke-dasharray 1s cubic-bezier(0.4,0,0.2,1)" }}
          />
        );
      })}
    </svg>
  );
}

export function Sparkline({ data, height = 120 }: { data: { label: string; value: number }[]; height?: number }) {
  const W = 560;
  const H = 150;
  const max = Math.max(...data.map((d) => d.value));
  const pts = data.map((d, i) => [
    20 + (i * (W - 40)) / (data.length - 1),
    H - 26 - (d.value / max) * (H - 52),
  ]);
  const line = pts.map((p) => p.join(",")).join(" ");
  const area = `M ${pts[0][0]} ${H - 26} L ${line.replace(/ /g, " L ")} L ${pts[pts.length - 1][0]} ${H - 26} Z`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ height }} className="w-full" preserveAspectRatio="none">
      <defs>
        <linearGradient id="sparkfill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFD43B" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#FFD43B" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map((f) => (
        <line key={f} x1="20" x2={W - 20} y1={H - 26 - f * (H - 52)} y2={H - 26 - f * (H - 52)} stroke="#1A2947" strokeWidth="1" strokeDasharray="3 5" />
      ))}
      <path d={area} fill="url(#sparkfill)" />
      <polyline points={line} fill="none" stroke="#FFD43B" strokeWidth="2.5" strokeLinecap="round" className="spark-draw" />
      {pts.map((p, i) => (
        <g key={i}>
          <circle cx={p[0]} cy={p[1]} r="3.4" fill="#0C1322" stroke="#FFD43B" strokeWidth="2" />
          <text x={p[0]} y={H - 8} textAnchor="middle" fontSize="10" fill="#8CA0C3" fontFamily="JetBrains Mono">
            {data[i].label}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function HBar({ pct, color, delay = 0 }: { pct: number; color: string; delay?: number }) {
  const [w, setW] = useState(REDUCED ? pct : 0);
  useEffect(() => {
    const t = window.setTimeout(() => setW(pct), 120 + delay);
    return () => window.clearTimeout(t);
  }, [pct, delay]);
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-ink-750">
      <div
        className="h-full rounded-full"
        style={{ width: `${w}%`, background: color, transition: "width 0.9s cubic-bezier(0.22,1,0.36,1)" }}
      />
    </div>
  );
}

/* ================= scroll reveal ================= */

export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (REDUCED) {
      el.classList.add("is-in");
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            el.classList.add("is-in");
            io.disconnect();
          }
        });
      },
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${className ?? ""}`} style={{ animationDelay: `${delay}ms` } as CSSProperties}>
      {children}
    </div>
  );
}

/* ================= toasts ================= */

const TOAST_META = {
  success: { icon: IconCheck, ring: "border-pos-400/40", fg: "text-pos-400" },
  info: { icon: IconNote, ring: "border-py-400/40", fg: "text-py-400" },
  flag: { icon: IconFlag, ring: "border-neg-400/40", fg: "text-neg-400" },
  system: { icon: IconBolt, ring: "border-gold-400/40", fg: "text-gold-400" },
} as const;

export function ToastStack() {
  const { toasts, dismiss } = useStore();
  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[90] flex w-[min(92vw,380px)] flex-col gap-2.5">
      {toasts.map((t) => {
        const m = TOAST_META[t.kind];
        const I = m.icon;
        return (
          <button
            key={t.id}
            onClick={() => dismiss(t.id)}
            className={`toast-in pointer-events-auto flex items-start gap-3 rounded-lg border ${m.ring} bg-ink-850/95 px-4 py-3 text-left shadow-[0_12px_40px_rgba(0,0,0,0.5)] backdrop-blur-sm`}
          >
            <span className={`mt-0.5 ${m.fg}`}>
              <I className="h-4.5 w-4.5" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-ink-100">{t.title}</span>
              {t.detail && <span className="mt-0.5 block font-mono text-[11px] leading-relaxed text-ink-300">{t.detail}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ================= python highlighter ================= */

const PY_RE =
  /(#[^\n]*)|("""[\s\S]*?"""|'''[\s\S]*?''')|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(@[\w.]+)|\b(def|class|return|if|elif|else|for|in|not|and|or|None|True|False|import|from|as|with|lambda|raise|pass|try|except|finally|while|break|continue|assert|is|async|await|self)\b|(\b\d[\d_.]*\b)/g;

const TOKEN_CLS = ["text-ink-500 italic", "text-pos-400", "text-pos-400", "text-gold-400", "text-py-300", "text-neu-400"];

export function highlightPython(code: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let k = 0;
  PY_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = PY_RE.exec(code)) !== null) {
    if (m.index > last) out.push(<span key={k++}>{code.slice(last, m.index)}</span>);
    const g = m.slice(1).findIndex((x) => x !== undefined);
    out.push(
      <span key={k++} className={TOKEN_CLS[g] ?? ""}>
        {m[0]}
      </span>
    );
    last = m.index + m[0].length;
    if (m[0].length === 0) PY_RE.lastIndex++;
  }
  if (last < code.length) out.push(<span key={k++}>{code.slice(last)}</span>);
  return out;
}
