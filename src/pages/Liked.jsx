import { Link } from "react-router-dom";
import { useFeed } from "../hooks/useData";
import { PostGrid } from "../components/PostCard";
import { Empty, ErrorNote, GridSkeleton, PageHead, linkCls } from "../components/Bits";
import { errMsg } from "../lib/api";

export default function Liked() {
  const { data, isLoading, error } = useFeed();
  const items = (data || []).filter((p) => p.liked);

  return (
    <>
      <PageHead title="Liked" sub="Things you've saved with a like." />
      {isLoading && <GridSkeleton n={3} />}
      {error && <ErrorNote>{errMsg(error)}</ErrorNote>}
      {data && items.length === 0 && (
        <Empty title="No likes yet">
          <Link to="/" className={linkCls}>Browse the shelf</Link> and tap the heart on anything you like.
        </Empty>
      )}
      {items.length > 0 && <PostGrid items={items} />}
    </>
  );
}
