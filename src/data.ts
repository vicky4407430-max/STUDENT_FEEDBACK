export type Sentiment = "positive" | "neutral" | "negative";
export type Status = "pending" | "flagged" | "reviewed";
export type Category = "Teaching" | "Coursework" | "Facilities" | "Platform" | "Curriculum" | "Support";
export type Channel = "web portal" | "mobile app" | "email" | "paper scan";

export interface Reply {
  author: string;
  role: string;
  text: string;
  at: number;
}

export interface FeedbackItem {
  id: string;
  course: string;
  courseCode: string;
  category: Category;
  studentId: string;
  channel: Channel;
  week: number;
  text: string;
  sentiment: Sentiment;
  score: number; // -1.0 .. 1.0
  confidence: number; // 0 .. 1
  keywords: string[];
  submittedAt: number;
  status: Status;
  flagReason?: string;
  replies: Reply[];
  note?: string;
  latencyMs: number;
}

const H = 3600e3;
const NOW = Date.now();

export const REVIEWER = { name: "Dr. E. Okafor", role: "Faculty reviewer", initials: "EO" };
export const MODEL_NAME = "distilbert-sst2 · fine-tuned";

export const SEED: FeedbackItem[] = [
  {
    id: "fb-0197", course: "Intro to Python", courseCode: "CS 1101", category: "Teaching",
    studentId: "STU-0417", channel: "web portal", week: 6,
    text: "The live-coding sessions are the highlight of my week. Professor Reyes builds programs from scratch and narrates every decision — I finally understand what 'state' actually means. More of these please, even if lectures get shorter.",
    sentiment: "positive", score: 0.86, confidence: 0.97, keywords: ["live coding", "lectures", "engagement"],
    submittedAt: NOW - 2 * H, status: "pending", replies: [], latencyMs: 38,
  },
  {
    id: "fb-0196", course: "Data Structures", courseCode: "CS 2210", category: "Coursework",
    studentId: "STU-1102", channel: "mobile app", week: 6,
    text: "Assignment 4 shipped with broken autograder tests — three of us lost a full evening before the patch. The late penalty should be waived for everyone affected, and the specs need a changelog when they change mid-week.",
    sentiment: "negative", score: -0.71, confidence: 0.94, keywords: ["autograder", "assignment 4", "late penalty", "specs"],
    submittedAt: NOW - 5 * H, status: "flagged", flagReason: "Autograder incident — affects cohort", replies: [], latencyMs: 41,
  },
  {
    id: "fb-0195", course: "Machine Learning", courseCode: "CS 4410", category: "Platform",
    studentId: "STU-0733", channel: "web portal", week: 6,
    text: "The JupyterHub kernel dies constantly during lab hours. I've restarted it nine times this week alone. If the cluster can't hold 60 concurrent notebooks, maybe cap enrollment per lab slot instead of letting us hit a wall mid-training.",
    sentiment: "negative", score: -0.64, confidence: 0.92, keywords: ["jupyterhub", "kernels", "lab hours", "cluster"],
    submittedAt: NOW - 9 * H, status: "pending", replies: [], latencyMs: 44,
  },
  {
    id: "fb-0194", course: "Calculus II", courseCode: "MATH 1520", category: "Support",
    studentId: "STU-2210", channel: "email", week: 6,
    text: "Office hours overlap with my only other lab this term, so I've never been able to attend. Would a rotating evening slot or a recorded Q&A be possible? The TA replies to Piazza quickly, which helps a lot.",
    sentiment: "neutral", score: -0.08, confidence: 0.88, keywords: ["office hours", "scheduling", "piazza"],
    submittedAt: NOW - 14 * H, status: "pending", replies: [], latencyMs: 36,
  },
  {
    id: "fb-0193", course: "Intro to Python", courseCode: "CS 1101", category: "Coursework",
    studentId: "STU-0058", channel: "web portal", week: 6,
    text: "The weekly problem sets ramp up way too fast. Weeks 1–3 felt approachable, then week 4 jumped to recursion with almost no scaffolding. A few bridging exercises between the lecture examples and the graded sets would make a huge difference.",
    sentiment: "negative", score: -0.42, confidence: 0.9, keywords: ["problem sets", "recursion", "difficulty ramp"],
    submittedAt: NOW - 22 * H, status: "reviewed",
    replies: [{ author: "Dr. E. Okafor", role: "Faculty reviewer", text: "Agreed — we're inserting two ungraded bridge sets before week 4 next term, and recursion gets a dedicated walkthrough lab. Thanks for the specific, actionable note.", at: NOW - 18 * H }],
    note: "Curriculum committee item #12 — scaffolding review scheduled.", latencyMs: 39,
  },
  {
    id: "fb-0192", course: "Databases", courseCode: "CS 3305", category: "Teaching",
    studentId: "STU-0914", channel: "web portal", week: 6,
    text: "Honestly the recorded lectures carry this course. Being able to rewatch the normalization worked examples at 1.5x before the quiz is the only reason I passed midterm. The in-person sessions feel like a different, harder course.",
    sentiment: "neutral", score: 0.12, confidence: 0.86, keywords: ["recorded lectures", "normalization", "midterm"],
    submittedAt: NOW - 28 * H, status: "pending", replies: [], latencyMs: 42,
  },
  {
    id: "fb-0191", course: "Statistics", courseCode: "STAT 2100", category: "Facilities",
    studentId: "STU-1455", channel: "paper scan", week: 6,
    text: "Room B-204 has maybe four working outlets for forty seats. Everyone crawls under desks to charge laptops during the two-hour labs. It's a small fix — a power strip per row — but right now it's genuinely disruptive.",
    sentiment: "negative", score: -0.38, confidence: 0.89, keywords: ["outlets", "room b-204", "labs"],
    submittedAt: NOW - 34 * H, status: "flagged", flagReason: "Facilities ticket FAC-887 opened", replies: [], latencyMs: 35,
  },
  {
    id: "fb-0190", course: "Machine Learning", courseCode: "CS 4410", category: "Curriculum",
    studentId: "STU-0201", channel: "web portal", week: 5,
    text: "The guest lecture on deployed MLOps was the most useful 80 minutes of my degree so far. Real failure stories, real rollback procedures — please make that a permanent fixture and maybe pair it with a small deployment assignment.",
    sentiment: "positive", score: 0.79, confidence: 0.95, keywords: ["guest lecture", "mlops", "deployment"],
    submittedAt: NOW - 41 * H, status: "reviewed",
    replies: [{ author: "Dr. E. Okafor", role: "Faculty reviewer", text: "Confirmed for next term — two guest sessions, plus a graded deploy-and-rollback exercise. Glad it landed.", at: NOW - 39 * H }],
    latencyMs: 40,
  },
  {
    id: "fb-0189", course: "Data Structures", courseCode: "CS 2210", category: "Platform",
    studentId: "STU-0666", channel: "mobile app", week: 5,
    text: "The submission portal times out five minutes before deadlines when everyone submits at once. Last night my upload failed at 23:58 and I got a 10% penalty even though the log shows repeated 504s. Someone should look at those logs.",
    sentiment: "negative", score: -0.67, confidence: 0.93, keywords: ["submission portal", "504 errors", "deadline", "penalty"],
    submittedAt: NOW - 50 * H, status: "flagged", flagReason: "504 spike corroborated by 3 reports", replies: [], latencyMs: 43,
  },
  {
    id: "fb-0188", course: "Intro to Python", courseCode: "CS 1101", category: "Support",
    studentId: "STU-1310", channel: "web portal", week: 5,
    text: "The peer tutoring program is quietly excellent — my tutor spent a full hour walking me through my debugging process instead of just fixing the code. If the department is cutting anything this year, please don't cut this.",
    sentiment: "positive", score: 0.82, confidence: 0.96, keywords: ["peer tutoring", "debugging", "support"],
    submittedAt: NOW - 58 * H, status: "pending", replies: [], latencyMs: 37,
  },
  {
    id: "fb-0187", course: "Calculus II", courseCode: "MATH 1520", category: "Coursework",
    studentId: "STU-0822", channel: "web portal", week: 5,
    text: "Quiz format changed without notice — suddenly two proof-style questions where every prior quiz was computation. I'm not against proofs, but a format change should come with a sample question at least a week ahead.",
    sentiment: "negative", score: -0.45, confidence: 0.9, keywords: ["quiz format", "proofs", "communication"],
    submittedAt: NOW - 3 * 24 * H, status: "reviewed",
    replies: [{ author: "Dr. E. Okafor", role: "Faculty reviewer", text: "Fair criticism. A sample proof-style question will be posted with each week's materials from now on, and format changes get flagged in announcements.", at: NOW - 2.5 * 24 * H }],
    latencyMs: 41,
  },
  {
    id: "fb-0186", course: "Databases", courseCode: "CS 3305", category: "Coursework",
    studentId: "STU-1590", channel: "email", week: 5,
    text: "Group project matchmaking is basically random and our group of five has three overlapping part-time jobs. A short availability survey before forming teams would cost nothing and save a lot of midnight merge conflicts.",
    sentiment: "neutral", score: -0.15, confidence: 0.85, keywords: ["group project", "scheduling", "team formation"],
    submittedAt: NOW - 3.4 * 24 * H, status: "pending", replies: [], latencyMs: 34,
  },
  {
    id: "fb-0185", course: "Statistics", courseCode: "STAT 2100", category: "Teaching",
    studentId: "STU-0448", channel: "web portal", week: 4,
    text: "The weekly 'mistake of the week' segment where the professor dissects a common error from anonymized homework is brilliant. It normalizes getting things wrong and the class engagement is visibly higher those Fridays.",
    sentiment: "positive", score: 0.74, confidence: 0.94, keywords: ["mistake of the week", "engagement", "homework"],
    submittedAt: NOW - 4.1 * 24 * H, status: "reviewed",
    replies: [{ author: "Dr. E. Okafor", role: "Faculty reviewer", text: "Passed straight to Prof. Lindqvist — she's adding a student-nominated mistake slot next month. Keep the nominations coming.", at: NOW - 4 * 24 * H }],
    latencyMs: 38,
  },
  {
    id: "fb-0184", course: "Machine Learning", courseCode: "CS 4410", category: "Facilities",
    studentId: "STU-0777", channel: "web portal", week: 4,
    text: "GPU queue wait times exceed six hours near project deadlines. The reservation calendar shows large blocks held by accounts that never connect. A 30-minute idle timeout would free up most of that capacity overnight.",
    sentiment: "negative", score: -0.51, confidence: 0.91, keywords: ["gpu queue", "reservations", "idle timeout"],
    submittedAt: NOW - 4.6 * 24 * H, status: "pending", replies: [], latencyMs: 45,
  },
  {
    id: "fb-0183", course: "Data Structures", courseCode: "CS 2210", category: "Teaching",
    studentId: "STU-1204", channel: "mobile app", week: 4,
    text: "Code reviews from the TAs are worth more than the grade itself — line-level comments explaining why an O(n²) choice matters in practice. Even two minutes of review per submission beats a number from the autograder.",
    sentiment: "positive", score: 0.71, confidence: 0.93, keywords: ["code review", "tas", "autograder"],
    submittedAt: NOW - 5.2 * 24 * H, status: "reviewed",
    replies: [{ author: "Dr. E. Okafor", role: "Faculty reviewer", text: "Sharing this with the TA team — and we're budgeting review time explicitly next term so it survives enrollment growth.", at: NOW - 5 * 24 * H }],
    latencyMs: 36,
  },
  {
    id: "fb-0182", course: "Intro to Python", courseCode: "CS 1101", category: "Platform",
    studentId: "STU-0950", channel: "web portal", week: 4,
    text: "The course site still isn't mobile-friendly — the code blocks render horizontally off-screen on a phone, and the quiz timer keeps running while you scroll to find the rest of the question. Half my commute studying is done on mobile.",
    sentiment: "negative", score: -0.55, confidence: 0.92, keywords: ["mobile", "code blocks", "quiz timer"],
    submittedAt: NOW - 5.8 * 24 * H, status: "pending", replies: [], latencyMs: 40,
  },
];

/** Extra items streamed in by the simulated ingest pipeline during a session. */
export const INGEST_POOL: FeedbackItem[] = [
  {
    id: "fb-0198", course: "Databases", courseCode: "CS 3305", category: "Platform",
    studentId: "STU-1771", channel: "web portal", week: 7,
    text: "ER-diagram tool in the homework portal exports broken PNGs in Safari. Exporting twice and screenshotting works, but that's not something that should be in a databases course's own tooling.",
    sentiment: "negative", score: -0.48, confidence: 0.9, keywords: ["er diagram", "safari", "export"],
    submittedAt: NOW, status: "pending", replies: [], latencyMs: 37,
  },
  {
    id: "fb-0199", course: "Statistics", courseCode: "STAT 2100", category: "Curriculum",
    studentId: "STU-0342", channel: "mobile app", week: 7,
    text: "Loved the Bayesian week. One optional reading can't carry an entire paradigm — could it be two lectures next year? Half the class stayed after to ask questions, which tells you the appetite is there.",
    sentiment: "positive", score: 0.62, confidence: 0.92, keywords: ["bayesian", "curriculum", "readings"],
    submittedAt: NOW, status: "pending", replies: [], latencyMs: 39,
  },
  {
    id: "fb-0200", course: "Calculus II", courseCode: "MATH 1520", category: "Support",
    studentId: "STU-1988", channel: "email", week: 7,
    text: "The exam review session was announced 14 hours before it happened. International students on the waitlist email chain didn't get the message at all. Announcements need at least 72 hours of lead time.",
    sentiment: "negative", score: -0.58, confidence: 0.91, keywords: ["exam review", "announcements", "lead time"],
    submittedAt: NOW, status: "pending", replies: [], latencyMs: 35,
  },
  {
    id: "fb-0201", course: "Machine Learning", courseCode: "CS 4410", category: "Teaching",
    studentId: "STU-0515", channel: "web portal", week: 7,
    text: "The backpropagation derivation on the whiteboard, done slowly with the class calling out each step, finally made the chain rule click. Recorded it from my seat and rewatched three times — official recording would help everyone.",
    sentiment: "positive", score: 0.77, confidence: 0.95, keywords: ["backpropagation", "recordings", "whiteboard"],
    submittedAt: NOW, status: "pending", replies: [], latencyMs: 42,
  },
];

export const WEEKLY_INTAKE = [
  { label: "W-7", value: 9 }, { label: "W-6", value: 14 }, { label: "W-5", value: 11 },
  { label: "W-4", value: 18 }, { label: "W-3", value: 16 }, { label: "W-2", value: 23 },
  { label: "W-1", value: 19 }, { label: "Now", value: 17 },
];

export const ENDPOINTS = [
  { method: "POST", path: "/api/feedback", desc: "Ingest a submission; runs the sentiment pipeline and auto-flags scores < −0.6", status: "201" },
  { method: "GET", path: "/api/feedback", desc: "List submissions, filterable by ?status= and ?course_code=", status: "200" },
  { method: "PATCH", path: "/api/feedback/{id}/review", desc: "Mark reviewed and attach an optional reviewer reply", status: "200" },
  { method: "PATCH", path: "/api/feedback/{id}/flag", desc: "Flag or unflag with a routing reason", status: "200" },
  { method: "GET", path: "/api/stats/summary", desc: "Queue totals, average score and response rate", status: "200" },
  { method: "GET", path: "/api/stats/sentiment", desc: "Distribution buckets and per-course averages", status: "200" },
];

export const PY_MAIN = `"""PyReview API — student feedback review system.

Run:  uvicorn main:app --reload --port 8000
"""
from datetime import datetime, timezone
from itertools import count

from fastapi import FastAPI, HTTPException, Query
from pydantic import BaseModel, Field

from models import Feedback, Status, Category
from sentiment import analyze

app = FastAPI(title="PyReview API", version="1.4.2")

_ids = count(202)
DB: dict[str, Feedback] = {}  # stand-in for PostgreSQL


class FeedbackIn(BaseModel):
    course_code: str = Field(..., examples=["CS 1101"])
    student_id: str = Field(..., examples=["STU-0417"])
    category: Category
    text: str = Field(min_length=10, max_length=2000)


@app.post("/api/feedback", status_code=201)
def ingest(payload: FeedbackIn) -> Feedback:
    verdict = analyze(payload.text)
    item = Feedback(
        id=f"fb-{next(_ids):04d}",
        **payload.model_dump(),
        score=verdict.score,
        sentiment=verdict.label,
        confidence=verdict.confidence,
        # very negative submissions skip the pending queue
        status=Status.FLAGGED if verdict.score < -0.6 else Status.PENDING,
        submitted_at=datetime.now(timezone.utc),
    )
    DB[item.id] = item
    return item


@app.get("/api/feedback")
def list_feedback(
    status: Status | None = None,
    course_code: str | None = Query(default=None),
) -> dict:
    rows = [
        f for f in DB.values()
        if (status is None or f.status == status)
        and (course_code is None or f.course_code == course_code)
    ]
    rows.sort(key=lambda f: f.submitted_at, reverse=True)
    return {"count": len(rows), "items": rows}


@app.patch("/api/feedback/{fid}/review")
def mark_reviewed(fid: str, reply: str | None = None) -> Feedback:
    item = DB.get(fid)
    if item is None:
        raise HTTPException(status_code=404, detail="feedback not found")
    item.status = Status.REVIEWED
    if reply:
        item.replies.append({"author": "reviewer", "text": reply})
    return item`;

export const PY_MODELS = `"""Pydantic models shared across the PyReview API."""
from datetime import datetime
from enum import StrEnum

from pydantic import BaseModel, Field


class Status(StrEnum):
    PENDING = "pending"
    FLAGGED = "flagged"
    REVIEWED = "reviewed"


class Category(StrEnum):
    TEACHING = "Teaching"
    COURSEWORK = "Coursework"
    FACILITIES = "Facilities"
    PLATFORM = "Platform"
    CURRICULUM = "Curriculum"
    SUPPORT = "Support"


class Reply(BaseModel):
    author: str
    text: str
    at: datetime = Field(default_factory=datetime.utcnow)


class Feedback(BaseModel):
    id: str
    course_code: str
    student_id: str
    category: Category
    text: str
    score: float = Field(ge=-1.0, le=1.0)
    sentiment: str
    confidence: float = Field(ge=0.0, le=1.0)
    status: Status = Status.PENDING
    flag_reason: str | None = None
    replies: list[Reply] = []
    submitted_at: datetime = Field(default_factory=datetime.utcnow)`;

export const PY_SENTIMENT = `"""Lexicon-based sentiment pipeline (stand-in for the
fine-tuned DistilBERT model used in production)."""
from dataclasses import dataclass
from statistics import mean

POSITIVE = {
    "love": 0.9, "excellent": 0.8, "brilliant": 0.9, "helpful": 0.7,
    "engaging": 0.7, "clear": 0.5, "great": 0.8, "finally": 0.3,
    "useful": 0.6, "highlight": 0.6, "normalizes": 0.4, "quickly": 0.3,
}

NEGATIVE = {
    "broken": -0.8, "confusing": -0.6, "slow": -0.4, "crashes": -0.8,
    "unfair": -0.7, "overwhelming": -0.6, "outdated": -0.5, "noisy": -0.4,
    "penalty": -0.5, "fails": -0.7, "timeout": -0.5, "disruptive": -0.5,
}

NEGATION = {"not", "never", "no", "hardly", "barely", "without"}


@dataclass(frozen=True)
class Verdict:
    score: float        # -1.0 .. 1.0
    label: str          # positive | neutral | negative
    confidence: float


def analyze(text: str) -> Verdict:
    tokens = [t.strip(".,!?;:()") for t in text.lower().split()]
    scores: list[float] = []

    for i, tok in enumerate(tokens):
        prev = tokens[i - 1] if i > 0 else ""
        weight = POSITIVE.get(tok, NEGATIVE.get(tok, 0.0))
        if weight and prev in NEGATION:
            weight *= -0.75          # "not helpful" flips sign
        if weight:
            scores.append(weight)

    if not scores:
        return Verdict(0.0, "neutral", 0.5)

    score = round(max(-1.0, min(1.0, mean(scores))), 2)
    label = "positive" if score > 0.15 else "negative" if score < -0.15 else "neutral"
    confidence = round(0.7 + 0.3 * min(1.0, abs(score) * 2), 2)
    return Verdict(score, label, confidence)`;

export const PY_FILES = [
  { name: "main.py", lang: "python", code: PY_MAIN },
  { name: "models.py", lang: "python", code: PY_MODELS },
  { name: "sentiment.py", lang: "python", code: PY_SENTIMENT },
];

/* ---------- formatting helpers ---------- */

export function timeAgo(ts: number): string {
  const diff = Math.max(0, Date.now() - ts);
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return d === 1 ? "1d ago" : `${d}d ago`;
}

export function fullDate(ts: number): string {
  return new Date(ts).toLocaleString(undefined, {
    month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
  });
}

export function fmtScore(n: number): string {
  const s = n > 0 ? `+${n.toFixed(2)}` : n.toFixed(2);
  return s.replace("-", "−");
}
