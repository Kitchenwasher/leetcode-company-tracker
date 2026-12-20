import { useEffect, useMemo, useState } from "react";
import { Question, UserStoreState } from "../types";
import { Attempt, attemptApi, MISTAKES, OUTCOMES } from "../api/attemptApi";
import { studyApi } from "../api/studyApi";
import {
  DailySession,
  PrepPlan,
  dayKey,
  makeSession,
  makeSchedule,
  makeRevisionPack,
} from "../services/studyEngine";
import { useAuth } from "../context/AuthContext";
import { AttemptNotebook } from "./AttemptNotebook";
import { BlindPractice } from "./BlindPractice";
import { StudyGroups } from "./StudyGroups";
import { studyButton, studyField } from "./studyStyles";
import { DEBRIEF_ACTIONS } from "../services/mockDebriefActions";

interface Props {
  questions: Question[];
  store: UserStoreState;
  onNavigateToProblem: (id: number | string) => void;
  initialTab?: string;
}
export function StudyHub(props: Props) {
  const { user } = useAuth();
  return <Hub key={user.id} {...props} />;
}
function Hub({
  questions,
  store,
  onNavigateToProblem,
  initialTab = "today",
}: Props) {
  const { user, isAuthenticated, setShowAuthModal } = useAuth();
  const [tab, setTab] = useState(initialTab);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [seenIds, setSeenIds] = useState<number[]>([]);
  const [debrief, setDebrief] = useState<{
    checks: boolean[];
    notes: string;
  } | null>(null);
  const [session, setSession] = useState<DailySession | null>(null);
  const [plan, setPlan] = useState<PrepPlan>({
    company: store.selectedCompany || "google",
    targetDate: dayKey(new Date(Date.now() + 14 * 86400000)),
    minutes: 30,
    strategy: "reduce",
  });
  const [savedPlan, setSavedPlan] = useState<PrepPlan | null>(null);
  const [budget, setBudget] = useState(30);
  const [busy, setBusy] = useState(false),
    [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(""),
    [message, setMessage] = useState("");
  const [reload, setReload] = useState(0);
  const [today, setToday] = useState(dayKey());
  useEffect(() => {
    const timer = window.setInterval(() => setToday(dayKey()), 30000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    let active = true;
    if (!isAuthenticated) {
      setLoaded(true);
      return;
    }
    setLoaded(false);
    setError("");
    Promise.all([
      attemptApi.list(),
      studyApi.get<DailySession>(`session:${today}`),
      studyApi.get<PrepPlan>("plan"),
      attemptApi.coverage(),
      studyApi.get<{ checks: boolean[]; notes: string }>("latest-debrief"),
    ])
      .then(([a, s, p, seen, feedback]) => {
        if (active) {
          setAttempts(a);
          setSeenIds(seen);
          setDebrief(feedback);
          setSession(s);
          if (s) setBudget(s.minutes);
          if (p) {
            setPlan(p);
            setSavedPlan(p);
          }
          setLoaded(true);
        }
      })
      .catch(() => {
        if (active)
          setError(
            "Could not load your study data. Retry before saving changes.",
          );
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated, today, reload]);
  const byId = useMemo(
    () => new Map(questions.map((q) => [Number(q.id), q])),
    [questions],
  );
  const schedule = useMemo(
    () => makeSchedule(questions, store.progress, attempts, plan),
    [questions, store.progress, attempts, plan],
  );
  const nextBudget = [15, 30, 60, 120].find((n) => n > plan.minutes);
  async function saveSession(next: DailySession) {
    const previous = session;
    setSession(next);
    setBusy(true);
    setError("");
    setMessage("");
    try {
      setSession(await studyApi.save(`session:${today}`, next));
    } catch {
      setSession(previous);
      setError(
        "Could not save the session. Your last saved session is unchanged.",
      );
    } finally {
      setBusy(false);
    }
  }
  const remainingRows = session?.items.filter((i) => !i.done).length || 0;
  const companies = [
    ...new Set(questions.flatMap((q) => Object.keys(q.companies))),
  ].sort();
  const pack = makeRevisionPack(
    questions,
    store.progress,
    attempts,
    plan.company,
  );
  function revisionText() {
    return [
      `# Interview revision: ${plan.company}`,
      `Generated ${today}`,
      "Personal practice evidence, not a prediction of interview questions.",
      ...pack.flatMap((q) => {
        const a = attempts.find((a) => a.questionId === Number(q.id));
        const p = store.progress[String(q.id)];
        return [
          `\n## ${q.title}`,
          q.url,
          `Patterns: ${q.topics.join(", ")}`,
          `Last recorded outcome: ${a ? OUTCOMES[a.outcome] : "No attempt evidence"}`,
          `Mistake: ${a?.mistake ? MISTAKES[a.mistake] : "None recorded"}`,
          `Takeaway: ${a?.takeaway || "Add your own takeaway"}`,
          `Notes: ${p?.notes || "No notes yet"}`,
          "Explain: requirements, initial approach, invariant, time/space, edge cases.",
        ];
      }),
    ].join("\n\n");
  }
  function downloadPack() {
    const text = revisionText();
    const url = URL.createObjectURL(
      new Blob([text], { type: "text/markdown;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `revision-${plan.company}-${today}.md`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <section className="rounded-2xl border border-ec-hairline bg-ec-panel p-5 space-y-4">
      <h2 className="text-xl font-bold">Your study desk</h2>
      <div
        className="flex flex-wrap gap-2"
        role="tablist"
        aria-label="Study tools"
      >
        {[
          ["today", "Today’s session"],
          ["blind", "Blind practice"],
          ["plan", "Adaptive plan"],
          ["pack", "48-hour revision"],
          ["mistakes", "Mistake notebook"],
          ["groups", "Private groups"],
        ].map(([id, label]) => (
          <button
            type="button"
            role="tab"
            aria-selected={tab === id}
            key={id}
            onClick={() => setTab(id)}
            className={`${studyButton} ${tab === id ? "border-primary text-primary" : ""}`}
          >
            {label}
          </button>
        ))}
      </div>
      {!isAuthenticated ? (
        <button className={studyButton} onClick={() => setShowAuthModal(true)}>
          Sign in to build your personal study routine
        </button>
      ) : (
        <>
          {error && (
            <p role="alert" className="text-ec-hard">
              {error}{" "}
              <button
                className="underline"
                onClick={() => setReload((n) => n + 1)}
              >
                Reload
              </button>
            </p>
          )}
          {message && (
            <p role="status" className="text-ec-easy">
              {message}
            </p>
          )}
          {!loaded ? (
            <p role="status">Loading study data…</p>
          ) : (
            <>
              {tab === "today" && (
                <div className="space-y-3">
                  {debrief && (
                    <div className="rounded-lg border border-amber-400/20 p-3">
                      <h3 className="font-semibold">
                        Bring your latest mock feedback into today’s practice
                      </h3>
                      <ul className="list-disc pl-5 text-sm">
                        {DEBRIEF_ACTIONS.filter((_, i) => !debrief.checks[i])
                          .slice(0, 3)
                          .map((a) => (
                            <li key={a}>{a}</li>
                          ))}
                      </ul>
                      {debrief.notes && (
                        <p className="text-sm whitespace-pre-wrap">
                          Your note: {debrief.notes}
                        </p>
                      )}
                    </div>
                  )}
                  <p className="text-sm text-textMuted">
                    {today} · Due reviews, recent weak areas and{" "}
                    {savedPlan?.company || store.selectedCompany} practice.
                    Estimates are a guide; stop when your time is up.
                  </p>
                  <label>
                    Available time{" "}
                    <select
                      aria-label="Session minutes"
                      className={studyField}
                      value={budget}
                      onChange={(e) => setBudget(Number(e.target.value))}
                    >
                      {[15, 30, 60].map((n) => (
                        <option key={n} value={n}>
                          {n} minutes
                        </option>
                      ))}
                    </select>
                  </label>{" "}
                  <button
                    className={studyButton}
                    disabled={busy || questions.length === 0}
                    onClick={() =>
                      saveSession({
                        minutes: budget,
                        items: makeSession(
                          questions,
                          store.progress,
                          attempts,
                          savedPlan?.company || store.selectedCompany,
                          budget,
                        ),
                      })
                    }
                  >
                    {session
                      ? "Replace session with a fresh selection"
                      : "Build today’s session"}
                  </button>
                  {session && (
                    <>
                      <p className="text-sm">
                        {session.items.filter((i) => i.done).length}/
                        {session.items.length} completed · {session.minutes}{" "}
                        minute budget. Replacing a session resets these session
                        checkboxes, not your problem progress.
                      </p>
                      {session.items.map((item) => (
                        <article
                          key={item.id}
                          className="rounded-lg border border-ec-hairline p-3 flex flex-wrap items-center gap-3"
                        >
                          <label className="flex gap-2 items-center">
                            <input
                              aria-label={`Complete ${byId.get(item.id)?.title || item.id}`}
                              type="checkbox"
                              disabled={busy}
                              checked={item.done}
                              onChange={() =>
                                saveSession({
                                  ...session,
                                  items: session.items.map((i) =>
                                    i.id === item.id
                                      ? { ...i, done: !i.done }
                                      : i,
                                  ),
                                })
                              }
                            />
                            <span>
                              {byId.get(item.id)?.title || `Problem ${item.id}`}
                            </span>
                          </label>
                          <span className="text-xs text-textMuted">
                            {item.reason} · ~{item.minutes} min
                          </span>
                          <button
                            className={studyButton}
                            onClick={() => onNavigateToProblem(item.id)}
                          >
                            Open
                          </button>
                          <button
                            className={studyButton}
                            disabled={busy || item.done}
                            onClick={() => {
                              const replacement = makeSession(
                                questions,
                                store.progress,
                                attempts,
                                savedPlan?.company || store.selectedCompany,
                                item.minutes,
                                session.items.map((i) => i.id),
                              )[0];
                              if (!replacement) {
                                setMessage(
                                  "No other eligible question fits this slot. Try a larger session budget.",
                                );
                                return;
                              }
                              saveSession({
                                ...session,
                                items: session.items.map((i) =>
                                  i.id === item.id ? replacement : i,
                                ),
                              });
                            }}
                          >
                            Replace
                          </button>
                        </article>
                      ))}
                      {!session.items.length && (
                        <p>
                          No eligible questions fit this budget. Increase the
                          time or schedule a revision in a problem’s Review tab.
                        </p>
                      )}
                      {!!session.items.length && !remainingRows && (
                        <p role="status" className="text-ec-easy">
                          Session complete. You have reached today’s finish
                          point.
                        </p>
                      )}
                    </>
                  )}
                </div>
              )}
              {(tab === "plan" || tab === "pack") && (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-3">
                    <label>
                      Company{" "}
                      <select
                        className={studyField}
                        value={plan.company}
                        onChange={(e) =>
                          setPlan({ ...plan, company: e.target.value })
                        }
                      >
                        {companies.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </label>
                    {tab === "plan" && (
                      <>
                        <label>
                          Interview date{" "}
                          <input
                            className={studyField}
                            type="date"
                            min={today}
                            value={plan.targetDate}
                            onChange={(e) =>
                              setPlan({ ...plan, targetDate: e.target.value })
                            }
                          />
                        </label>
                        <label>
                          Daily time{" "}
                          <select
                            className={studyField}
                            value={plan.minutes}
                            onChange={(e) =>
                              setPlan({
                                ...plan,
                                minutes: Number(e.target.value),
                              })
                            }
                          >
                            {[15, 30, 60, 120].map((n) => (
                              <option key={n} value={n}>
                                {n} min
                              </option>
                            ))}
                          </select>
                        </label>
                      </>
                    )}
                  </div>
                  {tab === "plan" ? (
                    <>
                      <p className="text-sm text-textMuted">
                        The schedule rebuilds from today using your current
                        progress. Missed days do not pile up. For catch-up,
                        raise your daily time; to move the deadline, change the
                        date.
                      </p>
                      <label>
                        When time is tight{" "}
                        <select
                          className={studyField}
                          value={plan.strategy}
                          onChange={(e) =>
                            setPlan({
                              ...plan,
                              strategy: e.target.value as PrepPlan["strategy"],
                            })
                          }
                        >
                          <option value="reduce">
                            Reduce scope to fit my time
                          </option>
                          <option value="catch-up">
                            Catch up: show the extra time needed
                          </option>
                        </select>
                      </label>
                      <p>
                        {schedule.remainingCount} eligible questions ·{" "}
                        {schedule.omitted} do not fit before your deadline.
                      </p>
                      {plan.strategy === "catch-up" && schedule.omitted > 0 && (
                        <div className="space-y-2">
                          <p className="text-ec-medium">
                            {schedule.omitted} questions exceed your current
                            capacity. Increase the daily budget or move the
                            deadline; completed work stays completed.
                          </p>
                          {nextBudget && (
                            <button
                              className={studyButton}
                              onClick={() =>
                                setPlan({ ...plan, minutes: nextBudget })
                              }
                            >
                              Try {nextBudget} minutes per day
                            </button>
                          )}
                          <button
                            className={studyButton}
                            onClick={() => {
                              const date = new Date(
                                `${plan.targetDate}T00:00:00`,
                              );
                              date.setDate(date.getDate() + 7);
                              setPlan({ ...plan, targetDate: dayKey(date) });
                            }}
                          >
                            Move deadline out by 7 days
                          </button>
                        </div>
                      )}
                      <button
                        className={studyButton}
                        disabled={busy || !schedule.schedule.length}
                        onClick={async () => {
                          setBusy(true);
                          setError("");
                          try {
                            await studyApi.save("plan", plan);
                            setSavedPlan(plan);
                            setMessage(
                              "Active plan saved. Today’s next session will use this company.",
                            );
                          } catch {
                            setError("Could not save the plan.");
                          } finally {
                            setBusy(false);
                          }
                        }}
                      >
                        Save active plan
                      </button>
                      <div className="max-h-80 overflow-y-auto space-y-3">
                        {schedule.schedule.map((d) => (
                          <div
                            key={d.date}
                            className="border-t border-ec-hairline pt-2"
                          >
                            <h3 className="font-semibold">{d.date}</h3>
                            {d.items.length ? (
                              d.items.map((i) => (
                                <button
                                  key={i.id}
                                  className="block text-primary text-left text-sm py-1"
                                  onClick={() => onNavigateToProblem(i.id)}
                                >
                                  {byId.get(i.id)?.title} · {i.minutes} min ·{" "}
                                  {i.reason}
                                </button>
                              ))
                            ) : (
                              <p className="text-sm text-textMuted">
                                Rest, explain a previous approach, or run a mock
                                interview.
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="text-sm text-textMuted">
                        Your attempted {plan.company} questions, personal notes
                        and recent mistakes. Prioritize due reviews. This pack
                        covers at most 20 questions and recent 100 attempts.
                      </p>
                      <button
                        className={studyButton}
                        disabled={!pack.length}
                        onClick={downloadPack}
                      >
                        Download revision pack (.md)
                      </button>
                      <button
                        className={studyButton}
                        disabled={!pack.length}
                        onClick={() => {
                          const preview = window.open(
                            "",
                            "_blank",
                            "width=900,height=700",
                          );
                          if (!preview) {
                            setError(
                              "Allow a pop-up for the printable revision pack, then try again.",
                            );
                            return;
                          }
                          preview.opener = null;
                          preview.document.title = `Revision pack: ${plan.company}`;
                          const content = preview.document.createElement("pre");
                          content.textContent = revisionText();
                          content.style.cssText =
                            "white-space:pre-wrap;font:14px/1.6 system-ui,sans-serif;margin:32px;color:#111";
                          preview.document.body.append(content);
                          preview.focus();
                          preview.print();
                        }}
                      >
                        Print revision pack
                      </button>
                      {!pack.length && (
                        <p>
                          No personal practice recorded for this company yet.
                          Record an attempt or add notes to a company question
                          first.
                        </p>
                      )}
                      {pack.map((q) => {
                        const a = attempts.find(
                          (a) => a.questionId === Number(q.id),
                        );
                        return (
                          <article
                            key={q.id}
                            className="border-t border-ec-hairline pt-3 space-y-1"
                          >
                            <button
                              className="text-primary"
                              onClick={() => onNavigateToProblem(q.id)}
                            >
                              {q.title}
                            </button>
                            <p className="text-sm">{q.topics.join(" · ")}</p>
                            <p className="text-sm whitespace-pre-wrap">
                              {a?.takeaway ||
                                store.progress[String(q.id)]?.notes ||
                                "Write your key takeaway before the interview."}
                            </p>
                            <p className="text-xs text-textMuted">
                              Explain requirements → approach → invariant →
                              complexity → edge cases.
                            </p>
                          </article>
                        );
                      })}
                    </>
                  )}
                </div>
              )}
              {tab === "mistakes" && <AttemptNotebook />}
              {tab === "blind" && (
                <BlindPractice
                  questions={questions}
                  store={store}
                  attempts={attempts}
                  seenIds={seenIds}
                  onRecorded={(a) => {
                    setAttempts((old) =>
                      [a, ...old.filter((item) => item.id !== a.id)].slice(
                        0,
                        100,
                      ),
                    );
                    setSeenIds((old) => [...new Set([...old, a.questionId])]);
                  }}
                  onOpen={onNavigateToProblem}
                />
              )}
              {tab === "groups" && (
                <StudyGroups
                  questions={questions}
                  store={store}
                  onOpen={onNavigateToProblem}
                />
              )}
            </>
          )}
        </>
      )}
    </section>
  );
}
