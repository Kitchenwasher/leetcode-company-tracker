import type { Question, UserProgressItem } from "../types";
import type { Attempt } from "../api/attemptApi";
export interface SessionItem {
  id: number;
  reason: string;
  minutes: number;
  done: boolean;
}
export interface DailySession {
  minutes: number;
  items: SessionItem[];
}
export interface PrepPlan {
  company: string;
  targetDate: string;
  minutes: number;
  strategy: "catch-up" | "reduce";
}
export const dayKey = (date = new Date()) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
export const estimatedMinutes = (q: Question, review = false) =>
  review
    ? 10
    : q.difficulty === "Easy"
      ? 15
      : q.difficulty === "Medium"
        ? 25
        : 45;

export function makeRevisionPack(
  questions: Question[],
  progress: Record<string, UserProgressItem>,
  attempts: Attempt[],
  company: string,
  now = Date.now(),
) {
  const priority = (q: Question) => {
    const p = progress[String(q.id)],
      a = attempts.find((a) => a.questionId === Number(q.id));
    const due = !!p?.nextReviewAt && new Date(p.nextReviewAt).getTime() <= now;
    return (
      (due ? 1000 : 0) +
      (a && a.outcome !== "independent" ? 500 : 0) +
      (p?.status === "review" ? 200 : 0) +
      (p?.notes ? 50 : 0)
    );
  };
  return questions
    .filter(
      (q) =>
        q.companies[company] &&
        (progress[String(q.id)] ||
          attempts.some((a) => a.questionId === Number(q.id))),
    )
    .sort((a, b) => priority(b) - priority(a) || Number(a.id) - Number(b.id))
    .slice(0, 20);
}

export function rankedPractice(
  questions: Question[],
  progress: Record<string, UserProgressItem>,
  attempts: Attempt[],
  company: string,
  now = Date.now(),
) {
  const weak = new Map<string, number>();
  const byId = new Map(questions.map((q) => [String(q.id), q]));
  for (const a of attempts)
    if (a.outcome !== "independent")
      for (const topic of byId.get(String(a.questionId))?.topics || [])
        weak.set(topic, (weak.get(topic) || 0) + 1);
  return questions
    .map((q) => {
      const p = progress[String(q.id)];
      const due =
        !!p?.nextReviewAt && new Date(p.nextReviewAt).getTime() <= now;
      const assisted = attempts.find(
        (a) => String(a.questionId) === String(q.id),
      )?.outcome;
      const weakness = q.topics.reduce((n, t) => n + (weak.get(t) || 0), 0);
      const target = !!q.companies[company];
      const frequency =
        Number.parseFloat(
          q.companies[company]?.["thirty-days"] ||
            q.companies[company]?.["all"] ||
            "0",
        ) || 0;
      const reason = due
        ? "Due for revision"
        : assisted && assisted !== "independent"
          ? "Previously needed help or remained unfinished"
          : weakness
            ? `Practice a recent weak area: ${q.topics.find((t) => weak.has(t))}`
            : target
              ? "Practice for your target company"
              : "Broaden your pattern coverage";
      return {
        q,
        due,
        score:
          (due ? 1000 : 0) +
          (assisted && assisted !== "independent" ? 300 : 0) +
          Math.min(weakness, 10) * 10 +
          (target ? 100 : 0) +
          frequency,
        reason,
      };
    })
    .filter(
      ({ q, due }) =>
        due ||
        !["solved", "mastered"].includes(
          progress[String(q.id)]?.status || "",
        ) ||
        attempts.find((a) => String(a.questionId) === String(q.id))?.outcome ===
          "hints",
    )
    .sort((a, b) => b.score - a.score || Number(a.q.id) - Number(b.q.id));
}

export function makeSession(
  questions: Question[],
  progress: Record<string, UserProgressItem>,
  attempts: Attempt[],
  company: string,
  budget: number,
  excluded: number[] = [],
  now = Date.now(),
): SessionItem[] {
  const result: SessionItem[] = [];
  let remaining = budget;
  for (const c of rankedPractice(questions, progress, attempts, company, now)) {
    const cost = estimatedMinutes(c.q, c.due);
    if (
      excluded.includes(Number(c.q.id)) ||
      cost > remaining ||
      result.length >= 12
    )
      continue;
    result.push({
      id: Number(c.q.id),
      reason: c.reason,
      minutes: cost,
      done: false,
    });
    remaining -= cost;
  }
  return result;
}

export function makeSchedule(
  questions: Question[],
  progress: Record<string, UserProgressItem>,
  attempts: Attempt[],
  plan: PrepPlan,
  today = new Date(),
) {
  const start = new Date(`${dayKey(today)}T00:00:00`),
    end = new Date(`${plan.targetDate}T00:00:00`);
  const days = Math.max(
    0,
    Math.min(
      365,
      Math.round(
        (Date.UTC(end.getFullYear(), end.getMonth(), end.getDate()) -
          Date.UTC(start.getFullYear(), start.getMonth(), start.getDate())) /
          86400000,
      ) + 1,
    ),
  );
  const pool = rankedPractice(
    questions,
    progress,
    attempts,
    plan.company,
  ).filter((c) => !!c.q.companies[plan.company] || c.due);
  let index = 0;
  const schedule: { date: string; items: SessionItem[] }[] = [];
  for (let d = 0; d < days; d++) {
    const date = new Date(start);
    date.setDate(start.getDate() + d);
    let remaining = plan.minutes;
    const items: SessionItem[] = [];
    while (index < pool.length) {
      const c = pool[index],
        cost = estimatedMinutes(c.q, c.due);
      if (cost > plan.minutes) {
        index++;
        continue;
      }
      if (cost > remaining) break;
      items.push({
        id: Number(c.q.id),
        reason: c.reason,
        minutes: cost,
        done: false,
      });
      remaining -= cost;
      index++;
    }
    schedule.push({ date: dayKey(date), items });
  }
  const assigned = new Set(schedule.flatMap((d) => d.items.map((i) => i.id)));
  return {
    schedule,
    omitted: pool.filter((c) => !assigned.has(Number(c.q.id))).length,
    remainingCount: pool.length,
  };
}
