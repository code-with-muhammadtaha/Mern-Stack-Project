import { useState } from "react";
import { Link } from "react-router-dom";
import { Button, TextField } from "@mui/material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api, { errMsg, unwrap } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { isAdmin, timeAgo } from "../lib/format";
import { Avatar } from "./Bits";

function Row({ c, productId }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(c.text);

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["comments", productId] });
    qc.invalidateQueries({ queryKey: ["feed"] });
  };

  const save = useMutation({
    mutationFn: async () => unwrap(await api.put(`/comments/${c._id}`, { text })),
    onSuccess: () => {
      setEditing(false);
      refresh();
    },
    onError: (e) => toast.error(errMsg(e)),
  });

  const remove = useMutation({
    mutationFn: async () => api.delete(`/comments/${c._id}`),
    onSuccess: () => {
      toast.success("Comment deleted");
      refresh();
    },
    onError: (e) => toast.error(errMsg(e)),
  });

  const canDelete = c.isMine || isAdmin(user);

  return (
    <li className="flex gap-3 border-t border-line py-5 first:border-t-0">
      <Avatar name={c.user.username} size={30} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2 text-[13px]">
          {c.user._id ? (
            <Link to={`/profile/${c.user._id}`} className="font-medium text-ink no-underline hover:underline">
              {c.user.username}
            </Link>
          ) : (
            <span className="font-medium text-muted">{c.user.username}</span>
          )}
          <span className="text-muted">
            {timeAgo(c.createdAt)}
            {c.isEdited && " · edited"}
          </span>
        </div>

        {editing ? (
          <div className="mt-2 flex flex-col gap-2">
            <TextField multiline minRows={2} value={text} onChange={(e) => setText(e.target.value)}
              slotProps={{ htmlInput: { maxLength: 500 } }} />
            <div className="flex gap-2">
              <Button size="small" variant="contained" disabled={!text.trim() || save.isPending} onClick={() => save.mutate()}>
                Save
              </Button>
              <Button size="small" onClick={() => { setEditing(false); setText(c.text); }}>Cancel</Button>
            </div>
          </div>
        ) : (
          <p className="mt-1 whitespace-pre-wrap break-words text-[15px] leading-relaxed">{c.text}</p>
        )}

        {!editing && (c.isMine || canDelete) && (
          <div className="mt-1.5 flex gap-4 text-[12px] text-muted">
            {c.isMine && (
              <button onClick={() => setEditing(true)} className="cursor-pointer border-0 bg-transparent p-0 text-muted hover:text-ink">
                Edit
              </button>
            )}
            {canDelete && (
              <button
                onClick={() => window.confirm("Delete this comment?") && remove.mutate()}
                className="cursor-pointer border-0 bg-transparent p-0 text-muted hover:text-like"
              >
                Delete
              </button>
            )}
          </div>
        )}
      </div>
    </li>
  );
}

export default function Comments({ productId }) {
  const qc = useQueryClient();
  const toast = useToast();
  const [text, setText] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["comments", productId],
    queryFn: async () => unwrap(await api.get(`/comments/product/${productId}?limit=50`)),
  });

  const add = useMutation({
    mutationFn: async () => unwrap(await api.post(`/comments/product/${productId}`, { text })),
    onSuccess: () => {
      setText("");
      qc.invalidateQueries({ queryKey: ["comments", productId] });
      qc.invalidateQueries({ queryKey: ["feed"] });
    },
    onError: (e) => toast.error(errMsg(e)),
  });

  return (
    <section id="comments" className="scroll-mt-24">
      <h2 className="font-serif text-2xl font-medium tracking-tight">
        Comments {data ? <span className="font-mono text-base text-muted">{data.total}</span> : null}
      </h2>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim()) add.mutate();
        }}
        className="mt-5 flex flex-col gap-3"
      >
        <TextField
          multiline
          minRows={2}
          placeholder="Add a comment"
          value={text}
          onChange={(e) => setText(e.target.value)}
          slotProps={{ htmlInput: { maxLength: 500 } }}
        />
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs text-muted">{text.length}/500</span>
          <Button type="submit" variant="contained" disabled={!text.trim() || add.isPending}>
            Post
          </Button>
        </div>
      </form>

      <ul className="mt-6 list-none p-0">
        {isLoading && <li className="py-6 text-sm text-muted">Loading…</li>}
        {data?.comments.length === 0 && <li className="py-6 text-sm text-muted">No comments yet. Be the first.</li>}
        {data?.comments.map((c) => (
          <Row key={c._id} c={c} productId={productId} />
        ))}
      </ul>
    </section>
  );
}
