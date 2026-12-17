import { Link } from "react-router-dom";
import { CircularProgress, Skeleton } from "@mui/material";
import { initial } from "../lib/format";

export function PageLoader() {
  return (
    <div className="grid min-h-[60vh] place-items-center">
      <CircularProgress size={22} thickness={4} sx={{ color: "#181816" }} />
    </div>
  );
}

export function Wordmark({ className = "" }) {
  return (
    <Link to="/" className={`font-serif text-2xl font-medium tracking-tight text-ink no-underline ${className}`}>
      Stall<span className="text-like">.</span>
    </Link>
  );
}

export function Avatar({ name, size = 32, className = "" }) {
  return (
    <span
      className={`inline-grid shrink-0 place-items-center rounded-full bg-stone font-medium text-ink ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.42 }}
    >
      {initial(name)}
    </span>
  );
}

export function PageHead({ title, sub, action }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-serif text-4xl font-medium tracking-tight">{title}</h1>
        {sub && <p className="mt-1.5 text-[15px] text-muted">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function Empty({ title, children }) {
  return (
    <div className="rounded-md border border-dashed border-line px-6 py-16 text-center">
      <p className="font-serif text-xl">{title}</p>
      {children && <div className="mt-2 text-sm text-muted">{children}</div>}
    </div>
  );
}

export function ErrorNote({ children }) {
  return (
    <div className="rounded-md border border-[#e8c9c4] bg-[#fbeeec] px-4 py-3 text-sm text-[#8a2a20]">
      {children}
    </div>
  );
}

export function GridSkeleton({ n = 6 }) {
  return (
    <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: n }).map((_, i) => (
        <div key={i}>
          <Skeleton variant="rectangular" sx={{ aspectRatio: "4/3", height: "auto", borderRadius: "6px" }} />
          <Skeleton width="40%" sx={{ mt: 1.5 }} />
          <Skeleton width="75%" />
        </div>
      ))}
    </div>
  );
}

export const linkCls = "text-ink underline decoration-line underline-offset-4 hover:decoration-ink";
