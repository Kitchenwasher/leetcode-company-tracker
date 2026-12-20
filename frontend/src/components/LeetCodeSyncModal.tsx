import { useEffect, useRef, useState } from "react";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { Question } from "../types";
import { studyButton, studyField } from "./studyStyles";
interface Preview {
  questions: { id: number; title: string; willImport: boolean }[];
  unknown: number[];
  duplicates: number;
}
interface Batch {
  id: string;
  createdAt: string;
  undoneAt: string | null;
}
export function LeetCodeSyncModal({
  isOpen,
  onClose,
  onImported,
}: {
  isOpen: boolean;
  onClose: () => void;
  allQuestions: Question[];
  onImported: () => Promise<void>;
}) {
  const { user, isAuthenticated, setShowAuthModal } = useAuth();
  return isOpen ? (
    <ImportDialog
      key={user.id}
      onClose={onClose}
      onImported={onImported}
      signedIn={isAuthenticated}
      login={() => setShowAuthModal(true)}
    />
  ) : null;
}
function ImportDialog({
  onClose,
  onImported,
  signedIn,
  login,
}: {
  onClose: () => void;
  onImported: () => Promise<void>;
  signedIn: boolean;
  login: () => void;
}) {
  const [input, setInput] = useState(""),
    [preview, setPreview] = useState<Preview | null>(null),
    [batches, setBatches] = useState<Batch[]>([]),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [message, setMessage] = useState("");
  const requestId = useRef(crypto.randomUUID()),
    ids = useRef<number[]>([]);
  async function refresh() {
    setBatches((await api.get<Batch[]>("/imports")).data);
  }
  useEffect(() => {
    if (signedIn)
      refresh().catch(() => setError("Could not load import history."));
  }, [signedIn]);
  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await action();
    } catch (e: any) {
      setError(
        e.response?.data?.error ||
          e.message ||
          "Request failed. Retry with the same import.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 p-4 flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-label="Import solved problems"
    >
      <div className="bg-ec-panel rounded-2xl border border-ec-hairline p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto space-y-4 text-ec-ink">
        <div className="flex justify-between">
          <h2 className="text-xl font-bold">Import solved problems</h2>
          <button disabled={busy} className={studyButton} onClick={onClose}>
            Close
          </button>
        </div>
        <p className="text-sm text-textMuted">
          Paste IDs from your own solved-problem list, or upload a JSON array /
          comma-separated text file. A public username alone does not provide a
          complete solved history. We never ask for LeetCode cookies or
          passwords.
        </p>
        {!signedIn ? (
          <button className={studyButton} onClick={login}>
            Sign in to import
          </button>
        ) : (
          <>
            <label className="block">
              Problem IDs
              <textarea
                aria-label="Solved problem IDs"
                className={`${studyField} w-full`}
                rows={4}
                value={input}
                disabled={busy}
                onChange={(e) => {
                  setInput(e.target.value);
                  setPreview(null);
                  requestId.current = crypto.randomUUID();
                }}
                placeholder="[1, 15, 206] or 1,15,206"
              />
            </label>
            <label className="block text-sm">
              Upload JSON or text{" "}
              <input
                disabled={busy}
                type="file"
                accept=".json,.txt,.csv"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  if (file.size > 100000) {
                    setError("File must be smaller than 100 KB.");
                    return;
                  }
                  file
                    .text()
                    .then((text) => {
                      setInput(text);
                      setPreview(null);
                      requestId.current = crypto.randomUUID();
                    })
                    .catch(() => setError("Could not read the file."));
                }}
              />
            </label>
            <button
              className={studyButton}
              disabled={busy || !input.trim()}
              onClick={() =>
                run(async () => {
                  const raw = input.trim().startsWith("[")
                    ? JSON.parse(input)
                    : input
                        .trim()
                        .split(/[\s,]+/)
                        .map((v) => (/^\d+$/.test(v) ? Number(v) : NaN));
                  if (
                    !Array.isArray(raw) ||
                    !raw.length ||
                    raw.length > 500 ||
                    raw.some((v) => !Number.isSafeInteger(v) || v < 1)
                  )
                    throw new Error("Use 1–500 numeric IDs per import.");
                  ids.current = raw;
                  setPreview(
                    (await api.post<Preview>("/imports/preview", { ids: raw }))
                      .data,
                  );
                })
              }
            >
              Preview merge
            </button>
            {preview && (
              <div className="space-y-2">
                <p>
                  {preview.questions.filter((q) => q.willImport).length} new
                  solves ·{" "}
                  {preview.questions.filter((q) => !q.willImport).length}{" "}
                  existing progress preserved · {preview.duplicates} duplicates
                  removed.
                </p>
                {!!preview.unknown.length && (
                  <p className="text-ec-medium">
                    Unknown IDs will be skipped: {preview.unknown.join(", ")}
                  </p>
                )}
                <ul className="max-h-48 overflow-y-auto text-sm">
                  {preview.questions.map((q) => (
                    <li key={q.id}>
                      {q.id}. {q.title} —{" "}
                      {q.willImport
                        ? "import as solved"
                        : "preserve existing progress"}
                    </li>
                  ))}
                </ul>
                <p className="text-sm text-textMuted">
                  Imported solves are tagged imported. They do not create
                  independent attempts, mastery, or artificial streak activity.
                </p>
                <button
                  className={studyButton}
                  disabled={
                    busy || !preview.questions.some((q) => q.willImport)
                  }
                  onClick={() =>
                    run(async () => {
                      const r = await api.post("/imports", {
                        id: requestId.current,
                        ids: ids.current,
                      });
                      setMessage(
                        `${r.data.imported} solved problems imported.`,
                      );
                      setPreview(null);
                      setInput("");
                      requestId.current = crypto.randomUUID();
                      await onImported();
                      await refresh();
                    })
                  }
                >
                  Confirm import
                </button>
              </div>
            )}
            <h3 className="font-semibold">Recent imports</h3>
            {batches.map((b) => (
              <div
                key={b.id}
                className="flex flex-wrap gap-3 items-center text-sm"
              >
                <time>{new Date(b.createdAt).toLocaleString()}</time>
                <button
                  disabled={busy || !!b.undoneAt}
                  className={studyButton}
                  onClick={() =>
                    run(async () => {
                      const r = await api.post(`/imports/${b.id}/undo`);
                      setMessage(
                        `Undid ${r.data.restored} changes; ${r.data.skipped} later edits preserved.`,
                      );
                      await onImported();
                      await refresh();
                    })
                  }
                >
                  {b.undoneAt ? "Undone" : "Undo this import"}
                </button>
              </div>
            ))}
          </>
        )}
        {busy && <p role="status">Working…</p>}
        {error && (
          <p role="alert" className="text-ec-hard">
            {error}
          </p>
        )}
        {message && (
          <p role="status" className="text-ec-easy">
            {message}
          </p>
        )}
      </div>
    </div>
  );
}
