import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  attemptApi,
  Attempt,
  AttemptInput,
  MISTAKES,
  OUTCOMES,
} from "../api/attemptApi";
import { useAuth } from "../context/AuthContext";
import { isAxiosError } from "axios";
import { ClipboardList, Save } from "lucide-react";
import GlideSelect from "./ui/GlideSelect";
import "./AttemptNotebook.css";

export function AttemptNotebook({ questionId }: { questionId?: number }) {
  const { user, isAuthenticated, setShowAuthModal } = useAuth();
  // Remount all account-specific state when the account or problem changes.
  return (
    <Notebook
      key={`${user.id}:${questionId || "all"}`}
      questionId={questionId}
      signedIn={isAuthenticated}
      onLogin={() => setShowAuthModal(true)}
    />
  );
}

function Notebook({
  questionId,
  signedIn,
  onLogin,
}: {
  questionId?: number;
  signedIn: boolean;
  onLogin: () => void;
}) {
  const navigate = useNavigate();
  const [rows, setRows] = useState<Attempt[]>([]);
  const [summary, setSummary] = useState<
    { mistake: keyof typeof MISTAKES; count: number }[]
  >([]);
  const [loading, setLoading] = useState(signedIn);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [outcome, setOutcome] = useState<AttemptInput["outcome"]>("unfinished");
  const [minutes, setMinutes] = useState("20");
  const [approach, setApproach] = useState("");
  const [mistake, setMistake] = useState("");
  const [takeaway, setTakeaway] = useState("");
  const [filter, setFilter] = useState("");
  const [message, setMessage] = useState("");
  const pending = useRef<AttemptInput | null>(null);
  const [retrying, setRetrying] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    if (!signedIn) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    setError("");
    Promise.all([
      attemptApi.list(questionId),
      questionId ? Promise.resolve([]) : attemptApi.summary(),
    ])
      .then(([attempts, counts]) => {
        if (active) {
          setRows(attempts);
          setSummary(counts);
        }
      })
      .catch(() => {
        if (active)
          setError(
            "Could not load your attempts. Your saved history has not been changed.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [questionId, signedIn, reload]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !questionId) return;
    const body = pending.current || {
      id: crypto.randomUUID(),
      questionId,
      outcome,
      durationMinutes: Number(minutes),
      approach,
      mistake: (mistake || null) as AttemptInput["mistake"],
      takeaway,
    };
    pending.current = body;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const saved = await attemptApi.save(body);
      setRows((old) =>
        [saved, ...old.filter((a) => a.id !== saved.id)].slice(0, 100),
      );
      pending.current = null;
      setRetrying(false);
      setTakeaway("");
      setApproach("");
      setMistake("");
      setMessage("Attempt saved. Your solved status stays under your control.");
    } catch (err) {
      if (isAxiosError(err) && err.response && err.response.status < 500) {
        pending.current = null;
        setRetrying(false);
        setError(
          err.response.data?.error ||
            "Could not save this attempt. Check your details and retry.",
        );
      } else {
        setRetrying(true);
        setError(
          "Could not confirm the save. Retry safely with the same details; your draft is kept.",
        );
      }
    } finally {
      setBusy(false);
    }
  }

  const field =
    "block w-full min-w-0 rounded-xl border border-border bg-surface px-3 py-2.5 text-xs text-textPrimary placeholder:text-textMuted focus:outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/10 transition-colors";
  const topMistake = [...summary].sort((a, b) => b.count - a.count)[0];
  const nextAction: Record<keyof typeof MISTAKES, string> = {
    pattern:
      "Compare the clues for two similar patterns before your next attempt.",
    implementation:
      "Write a small invariant and trace your loop once before submitting.",
    "edge-case":
      "Check empty input, duplicates, boundaries and overflow before submitting.",
    complexity: "Derive the time and space cost before you optimize.",
    explanation:
      "Explain your approach aloud before writing the final implementation.",
  };
  return (
    <section
      onKeyDown={(event) => {
        if ((event.target as HTMLElement).closest(".attempt-select"))
          event.stopPropagation();
      }}
      className={`attempt-notebook font-sans border border-border space-y-4 text-textPrimary ${questionId ? "rounded-xl bg-surfaceElevated p-4" : "rounded-2xl bg-surface p-5 sm:p-6"}`}
    >
      <div className="space-y-2">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-ec-ink">
          <ClipboardList className="h-4 w-4 text-primary shrink-0" />
          {questionId ? "Attempt history" : "Mistake notebook"}
        </h2>
        <p className="text-xs leading-relaxed text-textSecondary">
          {questionId
            ? "Record what happened, including help used, and what to remember next time."
            : "Learn from repeated mistakes across your practice."}
        </p>
      </div>
      {!signedIn ? (
        <button
          type="button"
          onClick={onLogin}
          className="text-primary underline"
        >
          Sign in to save and view attempts
        </button>
      ) : (
        <>
          {!questionId && topMistake && (
            <p className="rounded-lg border border-amber-400/20 p-3 text-sm">
              Most recorded mistake: {MISTAKES[topMistake.mistake]} (
              {topMistake.count} attempts). {nextAction[topMistake.mistake]}
            </p>
          )}
          {!questionId && summary.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {summary
                .sort((a, b) => b.count - a.count)
                .map((s) => (
                  <button
                    type="button"
                    key={s.mistake}
                    onClick={() =>
                      setFilter(filter === s.mistake ? "" : s.mistake)
                    }
                    aria-pressed={filter === s.mistake}
                    className={`rounded-lg border p-2 text-sm ${filter === s.mistake ? "border-primary text-primary" : "border-ec-hairline"}`}
                  >
                    {MISTAKES[s.mistake]} · {s.count} attempts
                  </button>
                ))}
            </div>
          )}
          {questionId && (
            <form onSubmit={save} className="space-y-3">
              <fieldset
                disabled={busy || retrying}
                className="grid grid-cols-1 gap-4 sm:grid-cols-2 disabled:opacity-60"
              >
                <div className="min-w-0 space-y-2 text-xs font-medium text-textSecondary">
                  <span>Outcome</span>
                  <GlideSelect
                    className="attempt-select"
                    topLayer
                    ariaLabel="Outcome"
                    disabled={busy || retrying}
                    surfaceColor="#0E1217"
                    highlightColor="#141820"
                    showTags={false}
                    value={outcome}
                    onChange={(value) =>
                      setOutcome(value as AttemptInput["outcome"])
                    }
                    options={Object.entries(OUTCOMES).map(([value, label]) => ({
                      value,
                      label,
                    }))}
                  />
                </div>
                <label className="min-w-0 space-y-2 text-xs font-medium text-textSecondary">
                  <span className="block">Minutes spent</span>
                  <input
                    required
                    type="number"
                    min="1"
                    max="1440"
                    step="1"
                    className={field}
                    value={minutes}
                    onChange={(e) => setMinutes(e.target.value)}
                  />
                </label>
                <label className="min-w-0 space-y-2 text-xs font-medium text-textSecondary">
                  <span className="block">Approach used</span>
                  <input
                    maxLength={500}
                    className={field}
                    value={approach}
                    onChange={(e) => setApproach(e.target.value)}
                    placeholder="e.g. sliding window with a frequency map"
                  />
                </label>
                <div className="min-w-0 space-y-2 text-xs font-medium text-textSecondary">
                  <span>Main mistake</span>
                  <GlideSelect
                    className="attempt-select"
                    ariaLabel="Main mistake"
                    topLayer
                    disabled={busy || retrying}
                    surfaceColor="#0E1217"
                    highlightColor="#141820"
                    showTags={false}
                    value={mistake}
                    onChange={setMistake}
                    options={[
                      { value: "", label: "No mistake to record" },
                      ...Object.entries(MISTAKES).map(([value, label]) => ({
                        value,
                        label,
                      })),
                    ]}
                  />
                </div>
                <label className="min-w-0 space-y-2 text-xs font-medium text-textSecondary sm:col-span-2">
                  <span className="block">
                    What should I remember next time?
                  </span>
                  <textarea
                    required
                    maxLength={2000}
                    rows={3}
                    className={`${field} resize-y min-h-[88px] leading-relaxed`}
                    value={takeaway}
                    onChange={(e) => setTakeaway(e.target.value)}
                    placeholder="Check the empty-input case before writing the loop."
                  />
                </label>
              </fieldset>
              <button
                disabled={busy || loading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-ec-on-accent hover:bg-primaryHover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:opacity-50 transition-colors cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                {busy
                  ? "Saving…"
                  : retrying
                    ? "Retry saving this attempt"
                    : "Save attempt"}
              </button>
            </form>
          )}
          {message && (
            <p role="status" className="text-sm text-ec-easy">
              {message}
            </p>
          )}
          {error && (
            <div role="alert" className="text-sm text-ec-hard">
              {error}
              {!retrying && (
                <button
                  type="button"
                  className="ml-2 underline"
                  onClick={() => setReload((n) => n + 1)}
                >
                  Reload history
                </button>
              )}
            </div>
          )}
          {loading ? (
            <p role="status">Loading attempts…</p>
          ) : !error && rows.length === 0 ? (
            <p className="border-t border-border pt-3 text-[11px] leading-relaxed text-textMuted">
              {questionId
                ? "No attempts recorded. Save your first reflection above."
                : "No attempts yet. Open a problem’s Notes tab to record your first attempt."}
            </p>
          ) : (
            <>
              <p className="text-xs text-textMuted">
                Showing up to 100 recent attempts
                {filter
                  ? ` · ${MISTAKES[filter as keyof typeof MISTAKES]}`
                  : ""}
                . Category totals include all attempts.
              </p>
              <div className="max-h-96 overflow-y-auto space-y-3">
                {rows
                  .filter((a) => !filter || a.mistake === filter)
                  .map((a) => (
                    <article
                      key={a.id}
                      className="rounded-xl border border-ec-hairline p-3 space-y-1"
                    >
                      {!questionId && (
                        <button
                          type="button"
                          className="text-primary text-left underline"
                          onClick={() => navigate(`/problem/${a.questionId}`)}
                        >
                          {a.question?.title || `Problem ${a.questionId}`}
                        </button>
                      )}
                      <p className="text-sm font-semibold">
                        {OUTCOMES[a.outcome]} · {a.durationMinutes} min
                      </p>
                      <time
                        className="text-xs text-textMuted"
                        dateTime={a.createdAt}
                      >
                        {new Date(a.createdAt).toLocaleString()}
                      </time>
                      {a.approach && (
                        <p className="text-sm whitespace-pre-wrap">
                          Approach: {a.approach}
                        </p>
                      )}
                      {a.mistake && (
                        <p className="text-sm text-ec-medium">
                          {MISTAKES[a.mistake]}
                        </p>
                      )}
                      <p className="text-sm whitespace-pre-wrap">
                        {a.takeaway}
                      </p>
                    </article>
                  ))}
              </div>
              {filter && !rows.some((a) => a.mistake === filter) && (
                <p className="text-sm">
                  No matches in the latest 100 attempts.
                </p>
              )}
            </>
          )}
        </>
      )}
    </section>
  );
}
