import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Chip } from "@mui/material";
import ArrowBackRounded from "@mui/icons-material/ArrowBackRounded";
import { useFeed } from "../hooks/useData";
import { LikeButton, Price } from "../components/PostCard";
import Comments from "../components/Comments";
import { Avatar, Empty, ErrorNote, PageLoader } from "../components/Bits";
import { errMsg } from "../lib/api";

export default function Post() {
  const { id } = useParams();
  const { data, isLoading, error } = useFeed();
  const [active, setActive] = useState(0);

  useEffect(() => setActive(0), [id]);

  if (isLoading) return <PageLoader />;
  if (error) return <ErrorNote>{errMsg(error)}</ErrorNote>;

  const p = data?.find((x) => x._id === id);
  if (!p) return <Empty title="Product not found"><Link to="/" className="underline">Back to browse</Link></Empty>;

  const images = p.images?.filter((i) => i.url) || [];
  const meta = [
    ["Brand", p.brand],
    ["Stock", p.isAvailable ? (p.stock > 0 ? `${p.stock} left` : "Available") : "Sold out"],
    ["Discount", Number(p.discount) > 0 ? `${p.discount}% off` : null],
    ["Added", new Date(p.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })],
  ].filter(([, v]) => v);

  return (
    <>
      <Link to="/" className="mb-6 inline-flex items-center gap-1 text-sm text-muted no-underline hover:text-ink">
        <ArrowBackRounded sx={{ fontSize: 16 }} /> Back
      </Link>

      <div className="grid gap-10 md:grid-cols-[1.15fr_1fr] md:gap-14">
        <div>
          <div className="aspect-[4/3] overflow-hidden rounded-md bg-stone">
            {images[active] ? (
              <img src={images[active].url} alt={p.title} className="h-full w-full object-cover" />
            ) : (
              <div className="grid h-full place-items-center font-serif text-7xl text-line">{p.title.charAt(0)}</div>
            )}
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-2">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActive(i)}
                  className={`h-16 w-16 cursor-pointer overflow-hidden rounded border bg-stone p-0 ${
                    i === active ? "border-ink" : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  <img src={img.url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="text-[11px] uppercase tracking-[0.12em] text-muted">{p.category}</p>
          <h1 className="mt-2 font-serif text-4xl font-medium leading-tight tracking-tight">{p.title}</h1>
          <div className="mt-4"><Price product={p} big /></div>

          <p className="mt-6 whitespace-pre-line text-[15px] leading-relaxed text-ink/90">{p.description}</p>

          {p.tags?.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-1.5">
              {p.tags.map((t) => (
                <Chip key={t} label={t} size="small" variant="outlined" sx={{ borderColor: "#d8d5c9", color: "#6b6a62" }} />
              ))}
            </div>
          )}

          <dl className="mt-8 grid grid-cols-2 gap-y-3 border-t border-line pt-5 text-sm">
            {meta.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-muted">{k}</dt>
                <dd className="m-0">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 flex items-center justify-between border-t border-line pt-5">
            {p.author ? (
              <Link to={`/profile/${p.author._id}`} className="flex items-center gap-2 text-sm text-ink no-underline">
                <Avatar name={p.author.username} size={28} />
                @{p.author.username}
              </Link>
            ) : <span />}
            <LikeButton product={p} size={22} />
          </div>
        </div>
      </div>

      <div className="mx-auto mt-16 max-w-2xl border-t border-line pt-10">
        <Comments productId={p._id} />
      </div>
    </>
  );
}
