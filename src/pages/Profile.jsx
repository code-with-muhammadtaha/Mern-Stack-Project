import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Button, Dialog, DialogContent, DialogTitle } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import api, { errMsg, unwrap } from "../lib/api";
import { useProfile, useToggleFollow } from "../hooks/useData";
import { PostGrid } from "../components/PostCard";
import { Avatar, Empty, ErrorNote, PageLoader } from "../components/Bits";
import { joined } from "../lib/format";

function Stat({ n, label, onClick }) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      onClick={onClick}
      className={`border-0 bg-transparent p-0 text-left ${onClick ? "cursor-pointer hover:opacity-70" : ""}`}
    >
      <div className="font-mono text-xl">{n}</div>
      <div className="text-[12px] text-muted">{label}</div>
    </Tag>
  );
}

function FollowDialog({ userId, kind, onClose }) {
  const toggle = useToggleFollow();
  const { data, isLoading } = useQuery({
    queryKey: ["follow-list", userId, kind],
    queryFn: async () => unwrap(await api.get(`/follow/${userId}/${kind}`)),
    enabled: !!kind,
  });

  return (
    <Dialog open={!!kind} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle sx={{ fontFamily: '"Newsreader Variable", serif', fontSize: 22, textTransform: "capitalize" }}>
        {kind}
      </DialogTitle>
      <DialogContent>
        {isLoading && <p className="text-sm text-muted">Loading…</p>}
        {data?.length === 0 && <p className="text-sm text-muted">Nobody here yet.</p>}
        <ul className="m-0 list-none p-0">
          {data?.map((u) => (
            <li key={u._id} className="flex items-center justify-between py-2">
              <Link to={`/profile/${u._id}`} onClick={onClose} className="flex items-center gap-3 text-ink no-underline">
                <Avatar name={u.username} size={32} />
                <span className="text-sm">{u.username}</span>
              </Link>
              {!u.isMe && (
                <Button size="small" variant={u.iFollow ? "outlined" : "contained"} onClick={() => toggle.mutate(u._id)}>
                  {u.iFollow ? "Following" : "Follow"}
                </Button>
              )}
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}

export default function Profile() {
  const { id } = useParams();
  const { data, isLoading, error } = useProfile(id);
  const follow = useToggleFollow();
  const [list, setList] = useState(null);

  if (isLoading) return <PageLoader />;
  if (error) return <ErrorNote>{errMsg(error)}</ErrorNote>;

  const { user, isMe, isFollowing, followersCount, followingCount, postsCount, totalLikes, posts } = data;

  return (
    <>
      <header className="flex flex-wrap items-start justify-between gap-6 border-b border-line pb-8">
        <div className="flex items-center gap-5">
          <Avatar name={user.username} size={72} />
          <div>
            <h1 className="font-serif text-4xl font-medium tracking-tight">{user.username}</h1>
            <p className="mt-1 text-sm text-muted">
              {user.isAdmin ? "Seller" : "Member"} · joined {joined(user.createdAt)}
            </p>
          </div>
        </div>

        {isMe ? (
          <Button component={Link} to="/settings" variant="outlined">Edit profile</Button>
        ) : (
          <Button
            variant={isFollowing ? "outlined" : "contained"}
            disabled={follow.isPending}
            onClick={() => follow.mutate(id)}
          >
            {isFollowing ? "Following" : "Follow"}
          </Button>
        )}
      </header>

      <div className="flex gap-10 py-6">
        {user.isAdmin && <Stat n={postsCount} label="Posts" />}
        {user.isAdmin && <Stat n={totalLikes} label="Likes" />}
        <Stat n={followersCount} label="Followers" onClick={() => setList("followers")} />
        <Stat n={followingCount} label="Following" onClick={() => setList("following")} />
      </div>

      {user.isAdmin ? (
        posts.length ? <PostGrid items={posts} /> : <Empty title="No posts yet" />
      ) : (
        <Empty title="Nothing to show">Only sellers have posts on their profile.</Empty>
      )}

      <FollowDialog userId={id} kind={list} onClose={() => setList(null)} />
    </>
  );
}
