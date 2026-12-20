import { api } from "./client";
export const studyApi = {
  get: async <T>(key: string): Promise<T | null> =>
    (await api.get(`/study/${encodeURIComponent(key)}`)).data,
  save: async <T>(key: string, value: T): Promise<T> =>
    (await api.put(`/study/${encodeURIComponent(key)}`, value)).data,
};
