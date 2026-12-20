import { api } from "./client";

export const OUTCOMES = {
  independent: "Solved independently",
  hints: "Solved with hints",
  solution: "Read the solution",
  unfinished: "Not solved yet",
};
export const MISTAKES = {
  pattern: "Wrong pattern",
  implementation: "Implementation bug",
  "edge-case": "Missed edge case",
  complexity: "Complexity",
  explanation: "Could not explain",
};
export interface AttemptInput {
  id: string;
  questionId: number;
  outcome: keyof typeof OUTCOMES;
  durationMinutes: number;
  approach: string;
  mistake: keyof typeof MISTAKES | null;
  takeaway: string;
}
export interface Attempt extends AttemptInput {
  createdAt: string;
  question?: { title: string };
}
export const attemptApi = {
  coverage: async () => (await api.get<number[]>("/attempts/coverage")).data,
  list: async (questionId?: number) =>
    (await api.get<Attempt[]>("/attempts", { params: { questionId } })).data,
  save: async (body: AttemptInput) =>
    (await api.post<Attempt>("/attempts", body)).data,
  summary: async () =>
    (
      await api.get<{ mistake: keyof typeof MISTAKES; count: number }[]>(
        "/attempts/summary",
      )
    ).data,
};
