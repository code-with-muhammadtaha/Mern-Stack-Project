import { Link } from "react-router-dom";
import FavoriteRounded from "@mui/icons-material/FavoriteRounded";
import FavoriteBorderRounded from "@mui/icons-material/FavoriteBorderRounded";
import ChatBubbleOutlineRounded from "@mui/icons-material/ChatBubbleOutlineRounded";
import { finalPrice, money } from "../lib/format";
import { useToggleLike } from "../hooks/useData";

export function Cover({ product, className = "" }) {
  const src = product.images?.[0]?.url;
  return (
    <div className={`overflow-hidden rounded-md bg-stone ${className}`}>
      {src ? (
        <img
          src={src}
          alt={product.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          onError={(e) => (e.currentTarget.style.display = "none")}
        />
      ) : (
        <div className="grid h-full w-full place-items-center font-serif text-5xl text-line">
          {product.title?.charAt(0)}
        </div>
      )}
    </div>
  );
}

export function Price({ product, big = false }) {
  const now = finalPrice(product);
  const off = Number(product.discount) > 0;
  return (
    <span className={`font-mono ${big ? "text-xl" : "text-[13px]"}`}>
      {money(now)}
      {off && <span className="ml-2 text-muted line-through">{money(product.price)}</span>}
    </span>
  );
}

export function LikeButton({ product, size = 18 }) {
  const like = useToggleLike();
  return (
    <button
      type="button"
      disabled={like.isPending}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        like.mutate(product._id);
      }}
      className={`inline-flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 text-[13px] transition-colors ${
        product.liked ? "text-like" : "text-muted hover:text-ink"
      }`}
      aria-label={product.liked ? "Unlike" : "Like"}
    >
      {product.liked ? <FavoriteRounded sx={{ fontSize: size }} /> : <FavoriteBorderRounded sx={{ fontSize: size }} />}
      <span className="font-mono">{product.likesCount ?? 0}</span>
    </button>
  );
}

export default function PostCard({ product }) {
  return (
    <article className="group">
      <Link to={`/post/${product._id}`} className="block text-ink no-underline">
        <div className="relative">
          <Cover product={product} className="aspect-[4/3]" />
          {!product.isAvailable && (
            <span className="absolute left-2 top-2 rounded bg-paper/90 px-2 py-0.5 text-[11px] uppercase tracking-wider text-muted">
              Sold out
            </span>
          )}
        </div>
        <div className="mt-3 flex items-baseline justify-between gap-3">
          <span className="truncate text-[11px] uppercase tracking-[0.12em] text-muted">{product.category}</span>
          <Price product={product} />
        </div>
        <h3 className="mt-1 font-serif text-xl font-medium leading-snug tracking-tight">{product.title}</h3>
      </Link>

      <div className="mt-2.5 flex items-center justify-between text-muted">
        {product.author ? (
          <Link to={`/profile/${product.author._id}`} className="text-[13px] text-muted no-underline hover:text-ink">
            @{product.author.username}
          </Link>
        ) : (
          <span />
        )}
        <div className="flex items-center gap-4">
          <LikeButton product={product} />
          <Link to={`/post/${product._id}#comments`} className="inline-flex items-center gap-1.5 text-[13px] text-muted no-underline hover:text-ink">
            <ChatBubbleOutlineRounded sx={{ fontSize: 17 }} />
            <span className="font-mono">{product.commentsCount ?? 0}</span>
          </Link>
        </div>
      </div>
    </article>
  );
}

export function PostGrid({ items }) {
  return (
    <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((p) => (
        <PostCard key={p._id} product={p} />
      ))}
    </div>
  );
}
