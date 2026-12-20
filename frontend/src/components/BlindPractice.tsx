import { useEffect, useRef, useState } from "react";
import { Question, UserStoreState } from "../types";
import { QuestionDescription } from "../types/solution";
import { questionsApi } from "../api/questionsApi";
import { Attempt, AttemptInput, attemptApi, OUTCOMES } from "../api/attemptApi";
import { CodeEditorRunner } from "./CodeEditorRunner";
import { studyButton, studyField } from "./studyStyles";

export function BlindPractice({
  questions,
  store,
  attempts,
  seenIds,
  onRecorded,
  onOpen,
}: {
  questions: Question[];
  store: UserStoreState;
  attempts: Attempt[];
  seenIds: number[];
  onRecorded: (a: Attempt) => void;
  onOpen: (id: number | string) => void;
}) {
  const [q, setQ] = useState<Question | null>(null),
    [description, setDescription] = useState<QuestionDescription | null>(null);
  const [loading, setLoading] = useState(false),
    [error, setError] = useState(""),
    [done, setDone] = useState(false),
    [saving, setSaving] = useState(false);
  const [reasoning, setReasoning] = useState(""),
    [reflection, setReflection] = useState(""),
    [outcome, setOutcome] = useState<AttemptInput["outcome"]>("unfinished");
  const [unseen, setUnseen] = useState(true),
    [reload, setReload] = useState(0);
  const started = useRef(Date.now()),
    id = useRef(crypto.randomUUID());
  function start() {
    const pool = questions.filter(
      (item) =>
        !unseen ||
        (!store.progress[String(item.id)] &&
          !seenIds.includes(Number(item.id))),
    );
    if (!pool.length) {
      setError(
        "No unseen questions remain in this dataset. Turn off unseen-only to retry familiar questions.",
      );
      return;
    }
    setQ(pool[Math.floor(Math.random() * pool.length)]);
    setDescription(null);
    setDone(false);
    setReasoning("");
    setReflection("");
    setOutcome("unfinished");
    started.current = Date.now();
    id.current = crypto.randomUUID();
    setReload((n) => n + 1);
  }
  useEffect(() => {
    if (!q) return;
    let active = true;
    setLoading(true);
    setError("");
    questionsApi
      .getDescription(q.id, {
        title: q.title,
        url: q.url,
        difficulty: q.difficulty,
      })
      .then((d) => {
        if (active) {
          if (!d?.content) throw new Error();
          setDescription(d);
        }
      })
      .catch(() => {
        if (active)
          setError(
            "Could not load the problem statement. Retry to keep the question blind.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [q, reload]);
  const statement = description
    ? (() => {
        const doc = new DOMParser().parseFromString(
          description.content,
          "text/html",
        );
        doc
          .querySelectorAll("script,style,iframe,h1")
          .forEach((n) => n.remove());
        doc.querySelectorAll("p,pre,li,div").forEach((n) => n.append("\n"));
        return doc.body.textContent || "";
      })()
    : "";
  return (
    <div className="space-y-4">
      <p className="text-sm text-textMuted">
        No topic, company, frequency, previous status or solution is shown
        during the attempt. Outcomes are self-reported. Untracked questions
        exclude all your recorded attempts and saved progress.
      </p>
      {!q || done ? (
        <>
          <label className="flex gap-2">
            <input
              type="checkbox"
              checked={unseen}
              onChange={(e) => setUnseen(e.target.checked)}
            />
            Choose an untracked question
          </label>
          <button className={studyButton} onClick={start}>
            Start a blind attempt
          </button>
        </>
      ) : null}
      {error && (
        <p role="alert" className="text-ec-hard">
          {error}{" "}
          {q && !description && (
            <button
              className="underline"
              onClick={() => setReload((n) => n + 1)}
            >
              Retry
            </button>
          )}
        </p>
      )}
      {q && (
        <>
          <h3 className="font-bold">{done ? q.title : "Blind problem"}</h3>
          {loading ? (
            <p role="status">Loading statement…</p>
          ) : (
            <pre className="whitespace-pre-wrap font-sans text-sm max-h-96 overflow-y-auto">
              {statement}
            </pre>
          )}
          {description && !done && (
            <>
              <div className="h-[550px]">
                <CodeEditorRunner
                  key={`${q.id}:${id.current}`}
                  question={q}
                  descriptionData={description}
                />
              </div>
              <form
                className="space-y-3"
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (saving) return;
                  setSaving(true);
                  setError("");
                  try {
                    const saved = await attemptApi.save({
                      id: id.current,
                      questionId: Number(q.id),
                      outcome,
                      durationMinutes: Math.min(
                        1440,
                        Math.max(
                          1,
                          Math.ceil((Date.now() - started.current) / 60000),
                        ),
                      ),
                      approach: reasoning,
                      mistake: null,
                      takeaway: reflection,
                    });
                    onRecorded(saved);
                    setDone(true);
                  } catch {
                    setError(
                      "Could not save this attempt. Keep this page open and retry.",
                    );
                  } finally {
                    setSaving(false);
                  }
                }}
              >
                <label className="block">
                  What clues led to your approach?
                  <textarea
                    required
                    maxLength={500}
                    className={`${studyField} block w-full`}
                    value={reasoning}
                    onChange={(e) => setReasoning(e.target.value)}
                  />
                </label>
                <label className="block">
                  Why would another approach fail, and what will you remember?
                  <textarea
                    required
                    maxLength={2000}
                    className={`${studyField} block w-full`}
                    value={reflection}
                    onChange={(e) => setReflection(e.target.value)}
                  />
                </label>
                <label>
                  Outcome{" "}
                  <select
                    className={studyField}
                    value={outcome}
                    onChange={(e) =>
                      setOutcome(e.target.value as AttemptInput["outcome"])
                    }
                  >
                    {Object.entries(OUTCOMES).map(([k, v]) => (
                      <option value={k} key={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </label>{" "}
                <button disabled={saving} className={studyButton}>
                  {saving ? "Saving…" : "Save reflection and reveal"}
                </button>
              </form>
            </>
          )}
          {done && (
            <div className="rounded-lg border border-ec-easy/30 p-4 space-y-2">
              <p>Attempt saved. Patterns: {q.topics.join(", ")}</p>
              <p className="text-sm">
                Compare these tags with the clues you wrote, rather than
                treating a correct guess as mastery.
              </p>
              <button className={studyButton} onClick={() => onOpen(q.id)}>
                Review explanations and solutions
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
