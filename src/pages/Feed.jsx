import { useMemo, useState } from "react";
import { InputAdornment, TextField } from "@mui/material";
import SearchRounded from "@mui/icons-material/SearchRounded";
import { useFeed } from "../hooks/useData";
import { PostGrid } from "../components/PostCard";
import { Empty, ErrorNote, GridSkeleton, PageHead } from "../components/Bits";
import { errMsg } from "../lib/api";

export default function Feed() {
  const { data, isLoading, error } = useFeed();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");

  const categories = useMemo(() => ["All", ...new Set((data || []).map((p) => p.category).filter(Boolean))], [data]);

  const items = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (data || []).filter((p) => {
      if (cat !== "All" && p.category !== cat) return false;
      if (!needle) return true;
      return [p.title, p.brand, p.description, ...(p.tags || [])].join(" ").toLowerCase().includes(needle);
    });
  }, [data, q, cat]);

  return (
    <>
      <PageHead title="Browse" sub={data ? `${data.length} item${data.length === 1 ? "" : "s"} on the shelf` : " "} />

      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`cursor-pointer border-0 border-b bg-transparent px-0 pb-1 text-sm transition-colors ${
                cat === c ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <TextField
          placeholder="Search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          sx={{ maxWidth: { sm: 240 } }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRounded fontSize="small" sx={{ color: "#6b6a62" }} />
                </InputAdornment>
              ),
            },
          }}
        />
      </div>

      {isLoading && <GridSkeleton />}
      {error && <ErrorNote>{errMsg(error)}</ErrorNote>}
      {data && items.length === 0 && (
        <Empty title="Nothing here">{data.length ? "Try a different search or category." : "No products have been added yet."}</Empty>
      )}
      {items.length > 0 && <PostGrid items={items} />}
    </>
  );
}
