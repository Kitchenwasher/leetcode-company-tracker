import { useEffect, useState } from "react";
import { studyApi } from "../api/studyApi";
import { mockApi, MockSessionResponse } from "../api/mockApi";
import { useAuth } from "../context/AuthContext";
import {
  ClipboardCheck,
  History as HistoryIcon,
  RotateCw,
  ChevronDown,
  MessageSquare,
} from "lucide-react";
import { DEBRIEF_ACTIONS as ACTIONS } from "../services/mockDebriefActions";
const RUBRIC = [
  "Clarified requirements",
  "Explained an initial approach",
  "Identified time and space complexity",
  "Tested edge cases",
  "Produced a correct implementation",
  "Communicated reasoning clearly",
];
interface Debrief {
  checks: boolean[];
  notes: string;
}
export function MockDebrief({ sessionId }: { sessionId: string }) {
  const [data, setData] = useState<Debrief>({
      checks: Array(6).fill(false),
      notes: "",
    }),
    [loaded, setLoaded] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [saved, setSaved] = useState(false);
  useEffect(() => {
    let active = true;
    setLoaded(false);
    studyApi
      .get<Debrief>(`debrief:${sessionId}`)
      .then((d) => {
        if (active) {
          if (d) setData(d);
          setLoaded(true);
        }
      })
      .catch(() => {
        if (active) setError("Could not load the debrief. Reopen it to retry.");
      });
    return () => {
      active = false;
    };
  }, [sessionId]);
  return (
    <section className="rounded-xl border border-ec-hairline bg-ec-panel p-4 sm:p-5 space-y-4 text-left">
      <div className="flex items-center gap-2.5">
        <ClipboardCheck className="w-4 h-4 text-primary shrink-0" />
        <h3 className="text-sm font-semibold text-ec-ink">
          Personal mock debrief
        </h3>
      </div>
      <p className="text-xs leading-relaxed text-textSecondary">
        Self-assessment, not an automated hiring decision. Uncheck anything you
        could not demonstrate.
      </p>
      {error && (
        <p role="alert" className="text-ec-hard">
          {error}
        </p>
      )}
      {!loaded ? (
        <p role="status" className="text-xs text-textMuted">
          Loading debrief…
        </p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {RUBRIC.map((r, i) => (
              <label
                key={r}
                className="flex items-start gap-2.5 rounded-lg border border-ec-hairline bg-ec-sunken/50 px-3 py-2.5 text-xs leading-relaxed text-textSecondary cursor-pointer hover:border-primary/25 transition-colors"
              >
                <input
                  disabled={busy}
                  type="checkbox"
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[#a855f7] cursor-pointer"
                  checked={data.checks[i]}
                  onChange={() => {
                    setSaved(false);
                    setData({
                      ...data,
                      checks: data.checks.map((c, n) => (n === i ? !c : c)),
                    });
                  }}
                />
                {r}
              </label>
            ))}
          </div>
          <label className="block space-y-2 text-xs font-medium text-textSecondary">
            <span>What will you change next time?</span>
            <textarea
              maxLength={2000}
              rows={3}
              placeholder="One thing to improve in your next session…"
              className="block w-full resize-y min-h-[88px] rounded-xl border border-ec-hairline bg-ec-panel px-3.5 py-3 text-xs leading-relaxed text-ec-ink placeholder:text-textMuted focus:outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/10 transition-colors"
              value={data.notes}
              onChange={(e) => {
                setSaved(false);
                setData({ ...data, notes: e.target.value });
              }}
            />
          </label>
          <div className="border-t border-ec-hairline pt-4 space-y-2">
            <p className="text-xs font-semibold text-ec-ink">
              Your next practice actions
            </p>
            <ul className="list-disc pl-4 text-xs leading-relaxed text-textSecondary space-y-1.5 marker:text-primary">
              {ACTIONS.filter((_, i) => !data.checks[i])
                .slice(0, 3)
                .map((a) => (
                  <li key={a}>{a}</li>
                ))}
            </ul>
          </div>
          {data.checks.every(Boolean) && (
            <p className="text-xs text-textSecondary leading-relaxed">
              Try an unfamiliar question under the same time limit to check
              transfer.
            </p>
          )}
          <button
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-ec-on-accent hover:bg-ec-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:opacity-50 transition-colors cursor-pointer"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              setError("");
              try {
                await studyApi.save(`debrief:${sessionId}`, data);
                setSaved(true);
              } catch {
                setError("Could not save. Your draft is kept; retry.");
              } finally {
                setBusy(false);
              }
            }}
          >
            {busy ? "Saving…" : "Save debrief"}
          </button>
          {saved && (
            <p role="status" className="text-xs text-ec-easy">
              Debrief saved to your account.
            </p>
          )}
        </>
      )}
    </section>
  );
}
export function MockDebriefHistory() {
  const { user, isAuthenticated } = useAuth();
  return isAuthenticated ? <History key={user.id} /> : null;
}
function History() {
  const [sessions, setSessions] = useState<MockSessionResponse[]>([]),
    [selected, setSelected] = useState(""),
    [error, setError] = useState(""),
    [reload, setReload] = useState(0);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    mockApi
      // Keep the refresh action and session picker in sync while loading.
      .getSessions()
      .then((s) => {
        if (active) {
          setSessions(s);
          setError("");
        }
      })
      .catch(() => {
        if (active) setError("Could not load previous mocks.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reload]);
  return (
    <section className="rounded-2xl border border-ec-hairline bg-ec-panel p-5 sm:p-6 space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1.5">
          <div className="flex items-center gap-2.5">
            <HistoryIcon className="w-5 h-5 text-primary shrink-0" />
            <h2 className="text-base font-semibold text-ec-ink">
              Review a mock interview
            </h2>
          </div>
          <p className="text-xs text-textSecondary leading-relaxed">
            Turn your last session into a focused plan for the next one.
          </p>
        </div>
        <button
          disabled={loading}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-ec-hairline bg-ec-sunken/50 px-2.5 sm:px-3 py-2 text-xs font-medium text-textSecondary hover:text-ec-ink hover:bg-ec-sunken/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:opacity-50 transition-colors cursor-pointer"
          onClick={() => {
            setLoading(true);
            setReload((n) => n + 1);
          }}
          aria-label="Refresh history"
        >
          <RotateCw
            className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
          />
          <span className="hidden sm:inline">Refresh history</span>
        </button>
      </div>
      {error && (
        <p
          role="alert"
          className="rounded-lg border border-rose-400/15 bg-rose-400/5 px-3 py-2 text-xs text-ec-hard"
        >
          {error}
        </p>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 items-end border-t border-ec-hairline pt-4">
        <label className="block min-w-0 space-y-2">
          <span className="block text-xs font-medium text-textSecondary">
            Previous session
          </span>
          <span className="relative block">
            <select
              className="block w-full appearance-none rounded-xl border border-ec-hairline bg-ec-panel pl-3.5 pr-10 py-2.5 text-xs text-ec-ink focus:outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/10 disabled:text-textMuted transition-colors cursor-pointer truncate"
              disabled={loading || !sessions.length}
              aria-label="Previous session"
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
            >
              <option value="">
                {loading
                  ? "Loading sessions…"
                  : sessions.length
                    ? "Choose a session"
                    : "No completed sessions yet"}
              </option>
              {sessions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.company} · {new Date(s.createdAt).toLocaleString()}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-textMuted pointer-events-none" />
          </span>
        </label>
        <div className="flex items-start gap-2.5 pb-1 text-xs leading-relaxed text-textMuted">
          <MessageSquare className="h-4 w-4 shrink-0 text-primary/70 mt-0.5" />
          <p>
            {selected
              ? "Reflect on your approach below. Your debrief is saved privately to your account."
              : "Choose a completed session to review your approach, capture takeaways and decide what to practise next."}
          </p>
        </div>
      </div>
      {selected && <MockDebrief key={selected} sessionId={selected} />}
    </section>
  );
}
