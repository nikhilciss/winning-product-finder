import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ReactNode } from "react";
import {
  X,
  Check,
  Search,
  Inbox,
  ArrowUpRight,
  ChevronDown,
  Download,
} from "lucide-react";
import { useStore } from "../context/Store";
import { score, money, downloadCSV } from "../services/calculations";
export function IconButton({
  children,
  onClick,
  label,
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  label: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      className={"icon-button " + className}
      onClick={onClick}
      aria-label={label}
      title={label}
    >
      {children}
    </button>
  );
}
export function Badge({
  children,
  tone = "green",
}: {
  children: ReactNode;
  tone?: string;
}) {
  return <span className={"badge " + tone}>{children}</span>;
}
export function PageHeading({
  title,
  description,
  children,
  eyebrow,
}: {
  title: string;
  description: string;
  children?: ReactNode;
  eyebrow?: string;
}) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      <div className="heading-actions">{children}</div>
    </div>
  );
}
export function Panel({
  title,
  subtitle,
  children,
  action,
  className = "",
}: {
  title?: string;
  subtitle?: string;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <section className={"panel " + className}>
      {title && (
        <div className="panel-heading">
          <div>
            <h3>{title}</h3>
            {subtitle && <p>{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
export function Modal({
  title,
  children,
  onClose,
  wide = false,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  wide?: boolean;
}) {
  const { settings } = useStore();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const old = document.activeElement as HTMLElement;
    ref.current?.focus();
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab") {
        const focusables = ref.current?.querySelectorAll<HTMLElement>(
          'button,input,select,textarea,a[href],[tabindex="0"]',
        );
        if (!focusables?.length) return;
        const first = focusables[0],
          last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", handler);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handler);
      document.body.style.overflow = "";
      old?.focus();
    };
  }, []);
  return createPortal(
    <div
      className={"modal-overlay " + (settings.dark ? "dark" : "")}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={"modal " + (wide ? "modal-wide" : "")}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        ref={ref}
        tabIndex={-1}
      >
        <div className="modal-heading">
          <h2>{title}</h2>
          <IconButton label="Close dialog" onClick={onClose}>
            <X size={20} />
          </IconButton>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}
export function ScoreRing({
  value,
  small = false,
}: {
  value: number;
  small?: boolean;
}) {
  return (
    <div
      className={"score-ring " + (small ? "small" : "")}
      style={
        {
          "--score": value,
          "--ring-color":
            value >= 85 ? "#10a779" : value >= 70 ? "#2563eb" : "#e79931",
        } as React.CSSProperties
      }
    >
      <span>
        {value}
        <small>{!small && "/ 100"}</small>
      </span>
    </div>
  );
}
export function EmptyState({
  title = "Nothing here yet",
  description = "Try adjusting your filters to explore more opportunities.",
  children,
}: {
  title?: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <img src="/assets/illustrations/empty-state.webp" alt="" />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      {children}
    </div>
  );
}
export function SearchBox({
  value,
  onChange,
  placeholder = "Search products...",
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="search-input">
      <Search size={17} />
      <input
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button onClick={() => onChange("")} aria-label="Clear search">
          <X size={15} />
        </button>
      )}
    </div>
  );
}
export function Select({
  value,
  onChange,
  options,
  label,
}: {
  value: string;
  onChange: (s: string) => void;
  options: string[];
  label: string;
}) {
  return (
    <div className="select-wrap">
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
      <ChevronDown size={14} />
    </div>
  );
}
export function Stat({
  title,
  value,
  change,
  icon,
  color = "blue",
  data,
  index = 0,
}: {
  title: string;
  value: string;
  change: string;
  icon: ReactNode;
  color?: string;
  data?: number[];
  index?: number;
}) {
  const [display, setDisplay] = useState(value);
  useEffect(() => {
    if (!/^[\d,]+(\.\d+)?$/.test(value)) {
      setDisplay(value);
      return;
    }
    const target = Number(value.replaceAll(",", ""));
    const decimals = value.includes(".") ? value.split(".")[1].length : 0;
    let frame = 0;
    const timer = window.setInterval(() => {
      frame++;
      const progress = 1 - Math.pow(1 - Math.min(frame / 20, 1), 3);
      setDisplay(
        (target * progress).toLocaleString("en-US", {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        }),
      );
      if (frame >= 20) window.clearInterval(timer);
    }, 28);
    return () => window.clearInterval(timer);
  }, [value]);
  const points = (data || [28, 35, 30, 42, 36, 49, 44, 54, 48, 65, 60, 70])
    .map((v, i) => `${i * 7},${45 - v / 2}`)
    .join(" ");
  return (
    <div className="stat-card" style={{ animationDelay: `${index * 60}ms` }}>
      <div className="stat-top">
        <span>{title}</span>
        <div className={"stat-icon " + color}>{icon}</div>
      </div>
      <div className="stat-body">
        <strong>{display}</strong>
        <svg width="80" height="38" viewBox="0 0 80 42" aria-hidden="true">
          <polyline
            points={points}
            fill="none"
            stroke={
              color === "purple"
                ? "#8b5cf6"
                : color === "green"
                  ? "#10b981"
                  : color === "orange"
                    ? "#edaa4b"
                    : "#3b82f6"
            }
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div className="stat-foot">
        <span>
          <ArrowUpRight size={12} />
          {change}
        </span>{" "}
        <small>vs. last month</small>
      </div>
    </div>
  );
}
export function Toast() {
  const { toast } = useStore();
  return toast ? (
    <div className="toast" role="status">
      <span>
        <Check size={16} />
      </span>
      {toast}
    </div>
  ) : null;
}
export function ExportButton() {
  const { products, weights } = useStore();
  return (
    <button
      className="button secondary"
      onClick={() =>
        downloadCSV("product-research", [
          ["Product", "Category", "Score", "Price", "Growth", "Competition"],
          ...products.map((p) => [
            p.name,
            p.category,
            score(p, weights),
            p.price,
            p.growth,
            p.competition,
          ]),
        ])
      }
    >
      <Download size={15} /> Export report
    </button>
  );
}
export function Money({ value }: { value: number }) {
  return <>{money(value)}</>;
}
