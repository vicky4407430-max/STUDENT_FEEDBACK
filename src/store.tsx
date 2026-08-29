import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { INGEST_POOL, REVIEWER, SEED } from "./data";
import type { FeedbackItem, Reply, Status } from "./data";

const LS_KEY = "pyreview:v3";

export interface Toast {
  id: number;
  kind: "success" | "info" | "flag" | "system";
  title: string;
  detail?: string;
}

interface StoreValue {
  items: FeedbackItem[];
  ingestLeft: number;
  setStatus: (id: string, status: Status, silent?: boolean) => void;
  toggleFlag: (id: string) => void;
  addReply: (id: string, text: string) => void;
  saveNote: (id: string, note: string) => void;
  toasts: Toast[];
  notify: (kind: Toast["kind"], title: string, detail?: string) => void;
  dismiss: (id: number) => void;
}

const Ctx = createContext<StoreValue | null>(null);

function load(): FeedbackItem[] {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { version: number; items: FeedbackItem[] };
      if (parsed.version === 3 && Array.isArray(parsed.items) && parsed.items.length > 0) {
        return parsed.items;
      }
    }
  } catch {
    /* corrupted storage — fall through to seed */
  }
  return SEED;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<FeedbackItem[]>(load);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [ingestLeft, setIngestLeft] = useState(INGEST_POOL.length);
  const toastId = useRef(1);
  const poolIdx = useRef(0);

  /* persist */
  useEffect(() => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify({ version: 3, items }));
    } catch {
      /* storage full or unavailable — non-fatal */
    }
  }, [items]);

  const notify = useCallback((kind: Toast["kind"], title: string, detail?: string) => {
    const id = toastId.current++;
    setToasts((t) => [...t.slice(-3), { id, kind, title, detail }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);

  const dismiss = useCallback((id: number) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  const patch = useCallback((id: string, fn: (it: FeedbackItem) => FeedbackItem) => {
    setItems((prev) => prev.map((it) => (it.id === id ? fn(it) : it)));
  }, []);

  const setStatus = useCallback(
    (id: string, status: Status, silent?: boolean) => {
      patch(id, (it) => ({ ...it, status }));
      if (!silent) {
        const label = status === "reviewed" ? "Marked reviewed" : status === "flagged" ? "Flagged" : "Reopened";
        notify(status === "flagged" ? "flag" : "success", `${label} · ${id.toUpperCase()}`, "PATCH /api/feedback/" + id + " → " + status);
      }
    },
    [patch, notify]
  );

  const toggleFlag = useCallback(
    (id: string) => {
      setItems((prev) =>
        prev.map((it) => {
          if (it.id !== id) return it;
          if (it.status === "flagged") {
            notify("success", `Flag cleared · ${id.toUpperCase()}`, "Routed back to the pending queue");
            return { ...it, status: "pending", flagReason: undefined };
          }
          notify("flag", `Flagged · ${id.toUpperCase()}`, "Escalated for department follow-up");
          return { ...it, status: "flagged", flagReason: it.flagReason ?? "Escalated by reviewer" };
        })
      );
    },
    [notify]
  );

  const addReply = useCallback(
    (id: string, text: string) => {
      const reply: Reply = { author: REVIEWER.name, role: REVIEWER.role, text, at: Date.now() };
      patch(id, (it) => ({ ...it, replies: [...it.replies, reply], status: "reviewed" }));
      notify("success", "Reply sent to student", `${id.toUpperCase()} marked reviewed · response logged`);
    },
    [patch, notify]
  );

  const saveNote = useCallback(
    (id: string, note: string) => {
      patch(id, (it) => ({ ...it, note }));
      notify("info", "Internal note saved", `Attached to ${id.toUpperCase()} — never visible to students`);
    },
    [patch, notify]
  );

  /* simulated pipeline: new submissions arrive over the session */
  useEffect(() => {
    const iv = window.setInterval(() => {
      const i = poolIdx.current;
      if (i >= INGEST_POOL.length) {
        window.clearInterval(iv);
        return;
      }
      const incoming: FeedbackItem = { ...INGEST_POOL[i], submittedAt: Date.now() };
      poolIdx.current += 1;
      setIngestLeft(INGEST_POOL.length - poolIdx.current);
      setItems((prev) => [incoming, ...prev]);
      notify(
        "system",
        "New submission ingested",
        `POST /api/feedback → ${incoming.id.toUpperCase()} · sentiment ${incoming.sentiment} (${incoming.score > 0 ? "+" : ""}${incoming.score})`
      );
    }, 26000);
    return () => window.clearInterval(iv);
  }, [notify]);

  const value = useMemo<StoreValue>(
    () => ({ items, ingestLeft, setStatus, toggleFlag, addReply, saveNote, toasts, notify, dismiss }),
    [items, ingestLeft, setStatus, toggleFlag, addReply, saveNote, toasts, notify, dismiss]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): StoreValue {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore must be used inside <StoreProvider>");
  return v;
}
