import { useEffect, useState } from "react";
import { useStore } from "../store";
import { MODEL_NAME, REVIEWER, fullDate, timeAgo } from "../data";
import {
  IconCheck, IconFlag, IconNote, IconReply, IconSend, IconX,
  SentimentPill, StatusChip, sentimentSpine,
} from "./ui";

export function DetailDrawer({ id, onClose }: { id: string | null; onClose: () => void }) {
  const { items, setStatus, toggleFlag, addReply, saveNote } = useStore();
  const item = items.find((i) => i.id === id) ?? null;

  const [replyText, setReplyText] = useState("");
  const [noteText, setNoteText] = useState("");
  const [noteOpen, setNoteOpen] = useState(false);

  useEffect(() => {
    setReplyText("");
    setNoteText(item?.note ?? "");
    setNoteOpen(false);
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!item) return null;

  const confPct = Math.round(item.confidence * 100);
  const scorePct = ((item.score + 1) / 2) * 100;

  return (
    <>
      {/* scrim for narrow screens */}
      <div className="fixed inset-0 z-40 bg-ink-950/70 backdrop-blur-[2px] xl:hidden" onClick={onClose} />

      <aside className="drawer-in fixed inset-y-0 right-0 z-50 flex w-full max-w-[470px] flex-col border-l border-ink-700/80 bg-ink-900/98 shadow-[-24px_0_70px_rgba(0,0,0,0.55)]">
        {/* header */}
        <div className={`relative border-b border-ink-700/80 px-5 py-4`}>
          <span className={`absolute inset-y-0 left-0 w-1 ${sentimentSpine(item.sentiment)}`} />
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-300">
                {item.id.toUpperCase()} · {item.courseCode}
              </p>
              <h2 className="mt-1 font-display text-xl font-bold text-ink-100">{item.course}</h2>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <StatusChip s={item.status} />
                <SentimentPill s={item.sentiment} score={item.score} />
                <span className="rounded bg-ink-750 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-ink-200">{item.category}</span>
              </div>
            </div>
            <button
              onClick={onClose}
              aria-label="Close review panel"
              className="rounded-md p-2 text-ink-300 transition-all hover:rotate-90 hover:bg-ink-750 hover:text-ink-100"
            >
              <IconX className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>

        {/* scrollable body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          {/* submission */}
          <section>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-500">Submission</p>
            <blockquote className="mt-2 rounded-lg border border-ink-700/70 bg-ink-850/80 p-4 text-[15px] leading-relaxed text-ink-100">
              “{item.text}”
            </blockquote>
            <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-ink-300">
              <span className="font-mono">{item.studentId}</span>
              <span>via {item.channel}</span>
              <span>week {item.week}</span>
              <span>{fullDate(item.submittedAt)}</span>
            </div>
          </section>

          {/* pipeline verdict */}
          <section className="rounded-lg border border-ink-700/70 bg-ink-850/60 p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-500">Sentiment pipeline</p>
            <div className="mt-3 space-y-3">
              <div>
                <div className="flex justify-between font-mono text-[11px] text-ink-300">
                  <span>score</span>
                  <span className={item.score > 0.15 ? "text-pos-400" : item.score < -0.15 ? "text-neg-400" : "text-neu-400"}>
                    {item.score > 0 ? "+" : ""}{item.score.toFixed(2)}
                  </span>
                </div>
                <div className="relative mt-1.5 h-1.5 rounded-full bg-gradient-to-r from-neg-400/50 via-neu-400/40 to-pos-400/50">
                  <span
                    className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ink-900 bg-ink-100 shadow-[0_0_10px_rgba(232,237,247,0.6)] transition-all duration-500"
                    style={{ left: `${scorePct}%` }}
                  />
                </div>
                <div className="mt-1 flex justify-between font-mono text-[9px] text-ink-500">
                  <span>−1.0</span><span>0</span><span>+1.0</span>
                </div>
              </div>
              <div>
                <div className="flex justify-between font-mono text-[11px] text-ink-300">
                  <span>confidence</span><span>{confPct}%</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-ink-750">
                  <div className="h-full rounded-full bg-py-400 transition-all duration-700" style={{ width: `${confPct}%` }} />
                </div>
              </div>
              <p className="font-mono text-[10px] leading-relaxed text-ink-500">
                analyze(text) → {MODEL_NAME} · {item.latencyMs}ms
              </p>
            </div>
          </section>

          {/* keywords */}
          <section>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-500">Extracted keywords</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {item.keywords.map((k) => (
                <span key={k} className="rounded border border-py-500/40 bg-py-500/10 px-2 py-1 font-mono text-[11px] text-py-300 transition-transform duration-200 hover:-translate-y-0.5 hover:border-py-400/70">
                  {k}
                </span>
              ))}
            </div>
          </section>

          {item.flagReason && (
            <section className="rounded-lg border border-neg-400/40 bg-neg-400/8 p-3.5">
              <p className="flex items-center gap-2 text-xs font-semibold text-neg-400">
                <IconFlag className="h-3.5 w-3.5" filled /> Escalation note
              </p>
              <p className="mt-1 text-sm text-ink-200">{item.flagReason}</p>
            </section>
          )}

          {/* replies */}
          <section>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-500">
              Thread {item.replies.length > 0 && `· ${item.replies.length}`}
            </p>
            {item.replies.length === 0 ? (
              <p className="mt-2 text-sm italic text-ink-500">No response yet — this student is still waiting.</p>
            ) : (
              <div className="mt-2 space-y-2.5">
                {item.replies.map((r, i) => (
                  <div key={i} className="row-in rounded-lg border border-pos-400/25 bg-pos-400/6 p-3.5">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-pos-400/20 font-mono text-[9px] font-bold text-pos-400">
                        {r.author.split(" ").map((w) => w[0]).join("").slice(0, 2)}
                      </span>
                      <span className="text-xs font-semibold text-ink-100">{r.author}</span>
                      <span className="text-[10px] text-ink-500">{r.role}</span>
                      <span className="ml-auto font-mono text-[10px] text-ink-500">{timeAgo(r.at)}</span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-ink-200">{r.text}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-3 rounded-lg border border-ink-700/70 bg-ink-850/70 p-3">
              <p className="flex items-center gap-1.5 text-[11px] font-medium text-ink-300">
                <IconReply className="h-3.5 w-3.5 text-gold-400" /> Reply to {item.studentId}
              </p>
              <textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                rows={3}
                placeholder="Write a considered response… it's logged to the thread and marks this submission reviewed."
                className="mt-2 w-full resize-none rounded-md border border-ink-700 bg-ink-900/80 p-3 text-sm text-ink-100 placeholder:text-ink-500 outline-none transition-all focus:border-gold-400/60 focus:shadow-[0_0_0_3px_rgba(255,212,59,0.08)]"
              />
              <div className="mt-2 flex items-center justify-between">
                <span className="font-mono text-[10px] text-ink-500">{replyText.length}/500</span>
                <button
                  disabled={replyText.trim().length < 4}
                  onClick={() => { addReply(item.id, replyText.trim()); setReplyText(""); }}
                  className="inline-flex items-center gap-2 rounded-md bg-gold-400 px-3.5 py-2 text-xs font-bold text-ink-950 transition-all duration-200 hover:bg-gold-300 hover:shadow-[0_0_22px_rgba(255,212,59,0.35)] active:scale-95 disabled:cursor-not-allowed disabled:opacity-35 disabled:shadow-none"
                >
                  <IconSend className="h-3.5 w-3.5" /> Send reply
                </button>
              </div>
            </div>
          </section>

          {/* internal note */}
          <section className="rounded-lg border border-ink-700/70 bg-ink-850/50">
            <button
              onClick={() => setNoteOpen((v) => !v)}
              className="flex w-full items-center gap-2 px-4 py-3 text-left"
            >
              <IconNote className="h-4 w-4 text-py-300" />
              <span className="text-xs font-semibold text-ink-200">Internal note</span>
              {item.note && !noteOpen && <span className="truncate text-[11px] italic text-ink-500">— {item.note}</span>}
              <span className={`ml-auto font-mono text-[10px] text-ink-500 transition-transform duration-200 ${noteOpen ? "rotate-90" : ""}`}>›</span>
            </button>
            {noteOpen && (
              <div className="border-t border-ink-700/60 p-3.5">
                <textarea
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  rows={3}
                  placeholder="Context for other reviewers — never shown to students."
                  className="w-full resize-none rounded-md border border-ink-700 bg-ink-900/80 p-3 text-sm text-ink-100 placeholder:text-ink-500 outline-none transition-all focus:border-py-400/60"
                />
                <button
                  onClick={() => { saveNote(item.id, noteText.trim()); setNoteOpen(false); }}
                  className="mt-2 rounded-md border border-py-400/50 bg-py-500/10 px-3 py-1.5 text-xs font-semibold text-py-300 transition-all hover:bg-py-500/20"
                >
                  Save note
                </button>
              </div>
            )}
          </section>
        </div>

        {/* action footer */}
        <div className="border-t border-ink-700/80 bg-ink-850/90 px-5 py-4">
          <div className="flex items-center gap-2.5">
            {item.status !== "reviewed" ? (
              <button
                onClick={() => setStatus(item.id, "reviewed")}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-pos-500/90 px-4 py-2.5 text-sm font-bold text-ink-950 transition-all duration-200 hover:bg-pos-400 hover:shadow-[0_0_22px_rgba(62,207,142,0.3)] active:scale-[0.98]"
              >
                <IconCheck className="h-4 w-4" /> Mark reviewed
              </button>
            ) : (
              <button
                onClick={() => setStatus(item.id, "pending")}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-md border border-ink-500 bg-ink-800 px-4 py-2.5 text-sm font-semibold text-ink-200 transition-all duration-200 hover:border-gold-400/50 hover:text-gold-300 active:scale-[0.98]"
              >
                Reopen submission
              </button>
            )}
            <button
              onClick={() => toggleFlag(item.id)}
              className={`inline-flex items-center justify-center gap-2 rounded-md border px-4 py-2.5 text-sm font-semibold transition-all duration-200 active:scale-[0.98] ${
                item.status === "flagged"
                  ? "border-neg-400/60 bg-neg-400/15 text-neg-400 hover:bg-neg-400/25"
                  : "border-ink-500 text-ink-300 hover:border-neg-400/60 hover:text-neg-400"
              }`}
            >
              <IconFlag className="h-4 w-4" filled={item.status === "flagged"} />
              {item.status === "flagged" ? "Unflag" : "Flag"}
            </button>
          </div>
          <p className="mt-2.5 text-center font-mono text-[10px] text-ink-500">
            reviewing as {REVIEWER.name} · changes sync to POST /api/feedback
          </p>
        </div>
      </aside>
    </>
  );
}
