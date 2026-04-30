import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

export interface CanvasHostTheme {
  fill: { secondary: string; primary: string; tertiary: string };
  stroke: { primary: string; secondary: string };
  text: { primary: string; secondary: string; tertiary: string; quaternary: string };
  bg: { elevated: string; editor: string; chrome: string };
  accent: { primary: string; control: string };
}

export function useHostTheme(): CanvasHostTheme {
  return useMemo(
    () => ({
      fill: { secondary: "#f1f5f9", primary: "#e8f0fe", tertiary: "#f8fafc" },
      stroke: { primary: "#cbd5e1", secondary: "#e2e8f0" },
      text: { primary: "#0f172a", secondary: "#475569", tertiary: "#64748b", quaternary: "#94a3b8" },
      bg: { elevated: "#ffffff", editor: "#ffffff", chrome: "#f8fafc" },
      accent: { primary: "#2563eb", control: "#1d4ed8" },
    }),
    []
  );
}

export type SetCanvasState<T> = (action: T | ((prev: T) => T)) => void;

export function useCanvasState<T>(key: string, defaultValue: T): [T, SetCanvasState<T>] {
  const storageKey = `tm_canvas_${key}`;
  const [state, setState] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) return JSON.parse(raw) as T;
    } catch {
      /* ignore */
    }
    return defaultValue;
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  }, [storageKey, state]);

  const setValue = useCallback<SetCanvasState<T>>((action) => {
    setState((prev) => (typeof action === "function" ? (action as (p: T) => T)(prev) : action));
  }, []);

  return [state, setValue];
}

export function Stack({ children, gap = 8, style }: { children?: ReactNode; gap?: number; style?: CSSProperties }) {
  return <div style={{ display: "flex", flexDirection: "column", gap, ...style }}>{children}</div>;
}

export function Row({
  children,
  gap = 8,
  align = "stretch",
  justify,
  wrap,
  style,
}: {
  children?: ReactNode;
  gap?: number;
  align?: "start" | "center" | "end" | "stretch";
  justify?: "start" | "center" | "end" | "space-between";
  wrap?: boolean;
  style?: CSSProperties;
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "row",
        gap,
        alignItems: align,
        justifyContent: justify,
        flexWrap: wrap ? "wrap" : "nowrap",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function Grid({
  children,
  columns,
  gap = 8,
  align,
  style,
}: {
  children?: ReactNode;
  columns: number | string;
  gap?: number;
  align?: "start" | "center" | "end" | "stretch";
  style?: CSSProperties;
}) {
  const template = typeof columns === "number" ? `repeat(${columns}, minmax(0, 1fr))` : columns;
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: template,
        gap,
        alignItems: align,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function Divider({ style }: { style?: CSSProperties }) {
  return <hr style={{ border: "none", borderTop: "1px solid #e2e8f0", margin: "8px 0", ...style }} />;
}

export function H1({ children, style }: { children?: ReactNode; style?: CSSProperties }) {
  return <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, lineHeight: 1.25, ...style }}>{children}</h1>;
}

export function H2({ children, style }: { children?: ReactNode; style?: CSSProperties }) {
  return <h2 style={{ margin: 0, fontSize: 17, fontWeight: 600, ...style }}>{children}</h2>;
}

export function H3({ children, style }: { children?: ReactNode; style?: CSSProperties }) {
  return <h3 style={{ margin: 0, fontSize: 14, fontWeight: 600, ...style }}>{children}</h3>;
}

function toneToColor(tone?: "primary" | "secondary" | "tertiary" | "quaternary") {
  switch (tone) {
    case "secondary":
      return "#475569";
    case "tertiary":
      return "#64748b";
    case "quaternary":
      return "#94a3b8";
    default:
      return "#0f172a";
  }
}

export function Text({
  children,
  tone = "primary",
  size = "body",
  as = "p",
  weight = "normal",
  italic,
  style,
}: {
  children?: ReactNode;
  tone?: "primary" | "secondary" | "tertiary" | "quaternary";
  size?: "body" | "small";
  as?: "p" | "span";
  weight?: "normal" | "medium" | "semibold" | "bold";
  italic?: boolean;
  style?: CSSProperties;
}) {
  const fontWeight =
    weight === "bold" ? 700 : weight === "semibold" ? 600 : weight === "medium" ? 500 : 400;
  return React.createElement(as, {
    style: {
      margin: 0,
      fontSize: size === "small" ? 12 : 14,
      lineHeight: 1.45,
      color: toneToColor(tone),
      fontWeight,
      fontStyle: italic ? "italic" : undefined,
      ...style,
    },
    children,
  });
}

export function CardHeader({
  children,
  trailing,
  onToggle,
  expanded,
  style,
}: {
  children?: ReactNode;
  trailing?: ReactNode;
  onToggle?: () => void;
  expanded?: boolean;
  style?: CSSProperties;
}) {
  return (
    <div
      role={onToggle ? "button" : undefined}
      tabIndex={onToggle ? 0 : undefined}
      onKeyDown={
        onToggle
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onToggle();
              }
            }
          : undefined
      }
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        padding: "10px 12px",
        cursor: onToggle ? "pointer" : undefined,
        userSelect: "none",
        borderBottom: onToggle ? "1px solid #f1f5f9" : undefined,
        ...style,
      }}
      onClick={onToggle}
    >
      <div style={{ fontSize: 13, fontWeight: 600, color: "#0f172a" }}>{children}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        {trailing}
        {onToggle ? (
          <span style={{ fontSize: 11, color: "#64748b", width: 14 }} aria-hidden>
            {expanded ? "\u25bc" : "\u25b6"}
          </span>
        ) : null}
      </div>
    </div>
  );
}

export function CardBody({ children, style }: { children?: ReactNode; style?: CSSProperties }) {
  return <div style={{ padding: "12px", ...style }}>{children}</div>;
}

export function Card({
  children,
  variant = "default",
  collapsible,
  defaultOpen = true,
  open: openProp,
  onOpenChange,
  style,
}: {
  children?: ReactNode;
  variant?: "default" | "borderless";
  collapsible?: boolean;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  style?: CSSProperties;
}) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const controlled = openProp !== undefined;
  const open = controlled ? openProp : internalOpen;

  const toggle = () => {
    const next = !open;
    if (!controlled) setInternalOpen(next);
    onOpenChange?.(next);
  };

  const shell: CSSProperties =
    variant === "borderless"
      ? { background: "#fff", ...style }
      : {
          background: "#fff",
          border: "1px solid #e2e8f0",
          borderRadius: 8,
          ...style,
        };

  if (!collapsible) {
    return <div style={shell}>{children}</div>;
  }

  const items = React.Children.toArray(children);
  const header = items.find((c) => React.isValidElement(c) && c.type === CardHeader);
  const body = items.find((c) => React.isValidElement(c) && c.type === CardBody);

  return (
    <div style={shell}>
      {header && React.isValidElement(header)
        ? React.cloneElement(header as React.ReactElement<{ onToggle?: () => void; expanded?: boolean }>, {
            onToggle: toggle,
            expanded: open,
          })
        : null}
      {open && body ? body : null}
    </div>
  );
}

export function Button({
  children,
  onClick,
  variant = "primary",
  type = "button",
  style,
}: {
  children?: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "ghost";
  type?: "button" | "submit" | "reset";
  style?: CSSProperties;
}) {
  const base: CSSProperties = {
    padding: "6px 12px",
    borderRadius: 6,
    cursor: "pointer",
    fontSize: 13,
    fontWeight: 500,
    border: "1px solid transparent",
  };
  const variants: Record<string, CSSProperties> = {
    primary: { background: "#2563eb", color: "#fff", borderColor: "#2563eb" },
    secondary: { background: "#f1f5f9", color: "#0f172a", borderColor: "#e2e8f0" },
    ghost: { background: "transparent", color: "#2563eb", borderColor: "transparent" },
  };
  return (
    <button type={type} onClick={onClick} style={{ ...base, ...variants[variant], ...style }}>
      {children}
    </button>
  );
}

export function Pill({
  children,
  active,
  size = "md",
  tone = "neutral",
  style,
  onClick,
}: {
  children?: ReactNode;
  active?: boolean;
  size?: "sm" | "md";
  tone?: "neutral" | "success" | "warning" | "info";
  style?: CSSProperties;
  onClick?: () => void;
}) {
  const pad = size === "sm" ? "2px 8px" : "4px 10px";
  const successBg = active ? "#dcfce7" : "transparent";
  const defaultBg = active ? "#eff6ff" : "transparent";
  const bg = tone === "success" ? successBg : defaultBg;
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        border: "1px solid #e2e8f0",
        borderRadius: 999,
        padding: pad,
        fontSize: size === "sm" ? 11 : 12,
        cursor: onClick ? "pointer" : "default",
        background: bg,
        color: "#0f172a",
        lineHeight: 1.2,
        ...style,
      }}
    >
      {children}
    </button>
  );
}

export function Select({
  value,
  onChange,
  options,
  placeholder,
  disabled,
  style,
}: {
  value?: string;
  onChange?: (value: string) => void;
  options: Array<{ value: string; label: string; disabled?: boolean }>;
  placeholder?: string;
  disabled?: boolean;
  style?: CSSProperties;
}) {
  return (
    <select
      value={value}
      disabled={disabled}
      onChange={(e) => onChange?.(e.target.value)}
      style={{
        padding: "6px 8px",
        borderRadius: 6,
        border: "1px solid #cbd5e1",
        fontSize: 13,
        background: "#fff",
        minWidth: 0,
        ...style,
      }}
    >
      {placeholder ? (
        <option value="" disabled>
          {placeholder}
        </option>
      ) : null}
      {options.map((opt) => (
        <option key={opt.value} value={opt.value} disabled={opt.disabled}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}

export function TextInput({
  value,
  onChange,
  placeholder,
  disabled,
  style,
}: {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  style?: CSSProperties;
}) {
  return (
    <input
      value={value}
      disabled={disabled}
      placeholder={placeholder}
      onChange={(e) => onChange?.(e.target.value)}
      style={{
        padding: "8px 10px",
        borderRadius: 6,
        border: "1px solid #cbd5e1",
        fontSize: 13,
        width: "100%",
        ...style,
      }}
    />
  );
}

export function TextArea({
  value,
  onChange,
  placeholder,
  disabled,
  rows = 3,
  style,
}: {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  rows?: number;
  style?: CSSProperties;
}) {
  return (
    <textarea
      value={value}
      disabled={disabled}
      placeholder={placeholder}
      rows={rows}
      onChange={(e) => onChange?.(e.target.value)}
      style={{
        padding: "8px 10px",
        borderRadius: 6,
        border: "1px solid #cbd5e1",
        fontSize: 13,
        width: "100%",
        resize: "vertical",
        ...style,
      }}
    />
  );
}

export function Table({
  headers,
  rows,
  columnAlign,
  emptyMessage,
  style,
}: {
  headers: ReactNode[];
  rows: ReactNode[][];
  columnAlign?: Array<"left" | "center" | "right" | undefined>;
  emptyMessage?: ReactNode;
  style?: CSSProperties;
}) {
  if (rows.length === 0 && emptyMessage != null) {
    return (
      <div
        style={{
          padding: 12,
          border: "1px solid #e2e8f0",
          borderRadius: 8,
          fontSize: 13,
          color: "#64748b",
          ...style,
        }}
      >
        {emptyMessage}
      </div>
    );
  }

  return (
    <div style={{ overflowX: "auto", border: "1px solid #e2e8f0", borderRadius: 8, ...style }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
        <thead>
          <tr style={{ background: "#f8fafc" }}>
            {headers.map((h, i) => (
              <th
                key={i}
                style={{
                  textAlign: columnAlign?.[i] ?? "left",
                  padding: "8px 10px",
                  borderBottom: "1px solid #e2e8f0",
                  fontWeight: 600,
                  color: "#334155",
                }}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, ri) => (
            <tr key={ri} style={{ background: ri % 2 === 0 ? "#fff" : "#fafafa" }}>
              {r.map((c, ci) => (
                <td
                  key={ci}
                  style={{
                    textAlign: columnAlign?.[ci] ?? "left",
                    padding: "8px 10px",
                    borderBottom: "1px solid #f1f5f9",
                    verticalAlign: "top",
                  }}
                >
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
