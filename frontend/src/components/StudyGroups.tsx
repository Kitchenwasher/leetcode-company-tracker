import { useEffect, useState } from "react";
import { api } from "../api/client";
import { Question, UserStoreState } from "../types";
import { useAuth } from "../context/AuthContext";
import { dayKey } from "../services/studyEngine";
import { studyButton, studyField } from "./studyStyles";
interface Group {
  id: string;
  name: string;
  ownerId: string;
}
interface Detail extends Group {
  inviteCode?: string;
  members: { userId: string; user: { id: string; name: string } }[];
  sets: {
    id: string;
    title: string;
    weekStart: string;
    questionIds: number[];
    completions: { userId: string; questionId: number; done: boolean }[];
  }[];
  questions: { id: number; title: string }[];
  posts: {
    id: string;
    userId: string;
    content: string;
    createdAt: string;
    user: { id: string; name: string };
  }[];
}
export function StudyGroups({
  questions,
  store,
  onOpen,
}: {
  questions: Question[];
  store: UserStoreState;
  onOpen: (id: number | string) => void;
}) {
  const { user } = useAuth();
  return (
    <Groups key={user.id} questions={questions} store={store} onOpen={onOpen} />
  );
}
function Groups({
  questions,
  store,
  onOpen,
}: {
  questions: Question[];
  store: UserStoreState;
  onOpen: (id: number | string) => void;
}) {
  const { user } = useAuth();
  const [groups, setGroups] = useState<Group[]>([]),
    [selected, setSelected] = useState(""),
    [detail, setDetail] = useState<Detail | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [message, setMessage] = useState("");
  const [name, setName] = useState(""),
    [code, setCode] = useState(""),
    [title, setTitle] = useState(""),
    [week, setWeek] = useState(dayKey()),
    [ids, setIds] = useState(""),
    [post, setPost] = useState(""),
    [noteId, setNoteId] = useState(""),
    [reload, setReload] = useState(0);
  useEffect(() => {
    let active = true;
    api
      .get<Group[]>("/groups")
      .then((r) => {
        if (active) setGroups(r.data);
      })
      .catch(() => {
        if (active) setError("Could not load study groups.");
      });
    return () => {
      active = false;
    };
  }, [reload]);
  useEffect(() => {
    let active = true;
    setDetail((current) => (current?.id === selected ? current : null));
    if (selected)
      api
        .get<Detail>(`/groups/${selected}`)
        .then((r) => {
          if (active) setDetail(r.data);
        })
        .catch(() => {
          if (active) {
            setDetail(null);
            setError(
              "Could not open this private group. You may no longer be a member.",
            );
          }
        });
    return () => {
      active = false;
    };
  }, [selected, reload]);
  async function run(fn: () => Promise<void>) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await fn();
      setReload((n) => n + 1);
    } catch (e: any) {
      setError(
        e.response?.data?.error ||
          e.message ||
          "Request failed. Retry after checking the group.",
      );
    } finally {
      setBusy(false);
    }
  }
  const owner = detail?.ownerId === user.id;
  return (
    <section className="space-y-4">
      <h3 className="font-bold text-lg">Private study groups</h3>
      <p className="text-sm text-textMuted">
        Join with an invitation code. Members can see group check-ins and notes
        you explicitly post, not your full profile, personal notes or attempt
        history. Up to 20 members per group.
      </p>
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
      <div className="flex flex-wrap gap-2">
        <label>
          New group{" "}
          <input
            maxLength={80}
            className={studyField}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <button
          disabled={busy || !name.trim()}
          className={studyButton}
          onClick={() =>
            run(async () => {
              const r = await api.post<Group>("/groups", { name });
              setSelected(r.data.id);
              setName("");
            })
          }
        >
          Create
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        <label>
          Invitation code{" "}
          <input
            maxLength={100}
            className={studyField}
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
        </label>
        <button
          disabled={busy || !code.trim()}
          className={studyButton}
          onClick={() =>
            run(async () => {
              const r = await api.post<Group>("/groups/join", { code });
              setSelected(r.data.id);
              setCode("");
            })
          }
        >
          Join group
        </button>
      </div>
      <label className="block">
        Your groups{" "}
        <select
          disabled={busy}
          className={studyField}
          value={selected}
          onChange={(e) => {
            setSelected(e.target.value);
            setError("");
          }}
        >
          <option value="">Choose a group</option>
          {groups.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
      </label>
      <button
        className={studyButton}
        disabled={busy}
        onClick={() => setReload((n) => n + 1)}
      >
        Refresh group
      </button>
      {selected && !detail && !error && <p role="status">Loading group…</p>}
      {detail && (
        <>
          <h3 className="font-bold">{detail.name}</h3>
          {owner && (
            <div className="rounded-lg border border-ec-hairline p-3 space-y-2">
              <p className="text-sm">
                Share this code only with people you want to invite:
              </p>
              <code className="break-all select-all">{detail.inviteCode}</code>
              <button
                disabled={busy}
                className={`${studyButton} block`}
                onClick={() =>
                  run(async () => {
                    await api.post(`/groups/${detail.id}/rotate-invite`);
                    setMessage(
                      "Old invitation code revoked. Existing members remain in the group.",
                    );
                  })
                }
              >
                Replace invitation code
              </button>
            </div>
          )}
          <div className="flex flex-wrap gap-3">
            {detail.members.map((m) => (
              <span key={m.userId} className="text-sm">
                {m.user.name}
                {m.userId === detail.ownerId ? " (owner)" : ""}
                {owner && m.userId !== user.id && (
                  <button
                    disabled={busy}
                    className="ml-2 text-ec-hard underline"
                    onClick={() =>
                      run(async () => {
                        await api.delete(
                          `/groups/${detail.id}/members/${m.userId}`,
                        );
                        setMessage(
                          "Member removed and the previous invitation code revoked.",
                        );
                      })
                    }
                  >
                    Remove
                  </button>
                )}
              </span>
            ))}
          </div>
          {!owner && (
            <div>
              <p className="text-xs text-textMuted">
                Delete any shared notes you want removed before leaving; leaving
                does not erase past discussion.
              </p>
              <button
                disabled={busy}
                className={studyButton}
                onClick={() =>
                  run(async () => {
                    await api.delete(`/groups/${detail.id}/members/${user.id}`);
                    setSelected("");
                    setDetail(null);
                  })
                }
              >
                Leave group
              </button>
            </div>
          )}
          {owner && (
            <form
              className="space-y-2 rounded-lg border border-ec-hairline p-3"
              onSubmit={(e) => {
                e.preventDefault();
                run(async () => {
                  const parsed = ids
                    .trim()
                    .split(/[\s,]+/)
                    .map((s) => (/^\d+$/.test(s) ? Number(s) : NaN));
                  if (parsed.some((n) => !Number.isSafeInteger(n)))
                    throw new Error("Use numeric problem IDs.");
                  await api.post(`/groups/${detail.id}/sets`, {
                    title,
                    weekStart: week,
                    ids: parsed,
                  });
                  setTitle("");
                  setIds("");
                });
              }}
            >
              <h4 className="font-semibold">Assign a weekly set</h4>
              <label className="block">
                Title{" "}
                <input
                  required
                  maxLength={100}
                  className={studyField}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </label>
              <label className="block">
                Week starts{" "}
                <input
                  required
                  type="date"
                  className={studyField}
                  value={week}
                  onChange={(e) => setWeek(e.target.value)}
                />
              </label>
              <label className="block">
                Problem IDs (up to 30)
                <input
                  required
                  className={`${studyField} w-full`}
                  value={ids}
                  onChange={(e) => setIds(e.target.value)}
                  placeholder="1, 15, 206"
                />
              </label>
              <button disabled={busy} className={studyButton}>
                Assign set
              </button>
            </form>
          )}
          {detail.sets.map((s) => (
            <article
              className="rounded-lg border border-ec-hairline p-3 space-y-2"
              key={s.id}
            >
              <h4 className="font-semibold">
                {s.title} · {s.weekStart}
              </h4>
              <p className="text-xs text-textMuted">
                Check-ins are self-reported and do not change your personal
                solved status.
              </p>
              {detail.members.map((m) => (
                <span key={m.userId} className="inline-block mr-3 text-xs">
                  {m.user.name}:{" "}
                  {
                    s.completions.filter((c) => c.userId === m.userId && c.done)
                      .length
                  }
                  /{s.questionIds.length}
                </span>
              ))}
              {s.questionIds.map((id) => (
                <div
                  className="flex flex-wrap gap-2 items-center text-sm"
                  key={id}
                >
                  <input
                    aria-label={`Group completion for problem ${id}`}
                    disabled={busy}
                    type="checkbox"
                    checked={s.completions.some(
                      (c) =>
                        c.userId === user.id && c.questionId === id && c.done,
                    )}
                    onChange={(e) => {
                      const done = e.target.checked;
                      const previous = detail;
                      setDetail({
                        ...detail,
                        sets: detail.sets.map((set) =>
                          set.id === s.id
                            ? {
                                ...set,
                                completions: [
                                  ...set.completions.filter(
                                    (c) =>
                                      !(
                                        c.userId === user.id &&
                                        c.questionId === id
                                      ),
                                  ),
                                  { userId: user.id, questionId: id, done },
                                ],
                              }
                            : set,
                        ),
                      });
                      run(async () => {
                        try {
                          await api.put(
                            `/groups/${detail.id}/sets/${s.id}/completion`,
                            { questionId: id, done },
                          );
                        } catch (error) {
                          setDetail(previous);
                          throw error;
                        }
                      });
                    }}
                  />
                  <button className="text-primary" onClick={() => onOpen(id)}>
                    {detail.questions.find((q) => q.id === id)?.title ||
                      `Problem ${id}`}
                  </button>
                </div>
              ))}
            </article>
          ))}
          {!detail.sets.length && <p>No weekly set assigned yet.</p>}
          <div className="space-y-2 border-t border-ec-hairline pt-4">
            <h4 className="font-semibold">Discussion and shared notes</h4>
            <label className="block text-sm">
              Copy one of your personal notes into a draft{" "}
              <select
                className={studyField}
                value={noteId}
                onChange={(e) => setNoteId(e.target.value)}
              >
                <option value="">Choose a note</option>
                {questions
                  .filter((q) => store.progress[String(q.id)]?.notes)
                  .map((q) => (
                    <option key={q.id} value={q.id}>
                      {q.title}
                    </option>
                  ))}
              </select>
            </label>
            <button
              disabled={busy || !noteId}
              className={studyButton}
              onClick={() =>
                setPost(
                  `${questions.find((q) => String(q.id) === noteId)?.title}\n${store.progress[noteId]?.notes || ""}`.slice(
                    0,
                    2000,
                  ),
                )
              }
            >
              Copy selected note into draft
            </button>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                run(async () => {
                  await api.post(`/groups/${detail.id}/posts`, {
                    content: post,
                  });
                  setPost("");
                });
              }}
            >
              <label className="block">
                Preview and edit before sharing
                <textarea
                  required
                  maxLength={2000}
                  className={`${studyField} w-full`}
                  value={post}
                  onChange={(e) => setPost(e.target.value)}
                />
              </label>
              <button disabled={busy || !post.trim()} className={studyButton}>
                Share with this group
              </button>
            </form>
            {detail.posts.map((p) => (
              <article
                key={p.id}
                className="rounded-lg border border-ec-hairline p-3"
              >
                <p className="text-xs text-textMuted">
                  {p.user.name} · {new Date(p.createdAt).toLocaleString()}
                </p>
                <p className="whitespace-pre-wrap text-sm">{p.content}</p>
                {(p.userId === user.id || owner) && (
                  <button
                    disabled={busy}
                    className="text-xs underline text-ec-hard"
                    onClick={() =>
                      run(async () => {
                        await api.delete(`/groups/${detail.id}/posts/${p.id}`);
                      })
                    }
                  >
                    Delete shared note
                  </button>
                )}
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
