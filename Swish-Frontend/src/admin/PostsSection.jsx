import { useState } from "react";
import { Heart, MessageCircle } from "lucide-react";
import { INK, CARD, HAIRLINE, TINT, MUTED, SANS, SectionHeading, Badge, SearchInput, FilterSelect, EmptyState, formatDate } from "./adminUi";

const STATUS_OPTIONS = [
  { value: "live", label: "Live posts" },
  { value: "all", label: "All posts" },
];

export default function PostsSection({ posts, users, reports, onRemovePost }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("live");
  const [reportedOnly, setReportedOnly] = useState(false);

  const authorOf = (p) => ({
    name: p.authorName || "Unknown",
    department: p.authorDepartment || "",
  });
  const openReports = (p) => reports.filter((r) => r.postId === p.id && r.status === "open").length;

  const q = query.trim().toLowerCase();
  const rows = posts
    .filter(
      (p) =>
        (status === "all" || p.status === status) &&
        (!reportedOnly || openReports(p) > 0) &&
        (!q || p.caption.toLowerCase().includes(q) || (authorOf(p)?.name ?? "").toLowerCase().includes(q))
    )
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <>
      <SectionHeading
        title="Posts"
        subtitle="Everything posted in your college."
      />

      <div className="flex flex-wrap items-center gap-3 mb-5">
        <div className="grow min-w-[200px] sm:max-w-xs">
          <SearchInput value={query} onChange={setQuery} placeholder="Search captions or authors" label="Search posts" />
        </div>
        <FilterSelect label="Filter by status" value={status} onChange={setStatus} options={STATUS_OPTIONS} />
        <label className="flex items-center gap-2 text-[14px]" style={{ color: INK, fontFamily: SANS }}>
          <input type="checkbox" checked={reportedOnly} onChange={(e) => setReportedOnly(e.target.checked)} />
          Reported only
        </label>
      </div>

      {rows.length === 0 ? (
        <EmptyState title="No posts found" text="Try a different search or clear a filter." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {rows.map((p) => {
            const author = authorOf(p);
            const open = openReports(p);
            return (
              <article
                key={p.id}
                className="p-4 flex flex-col"
                style={{ backgroundColor: CARD, border: `1px solid ${HAIRLINE}`, borderRadius: "4px", fontFamily: SANS, color: INK }}
              >
                <header className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <p className="text-[14.5px] font-medium">{author.name}</p>
                    <p className="text-[12.5px]" style={{ color: MUTED }}>
                      {author.department && `${author.department} · `}
                      {formatDate(p.date)}
                    </p>
                  </div>
                  <Badge small variant="success">
                    Live
                  </Badge>
                </header>

                <p className="text-[14px] mb-3">
                  {p.caption}
                </p>

                {p.imageUrls?.length > 0 && (
                  <div className="mb-3 grid grid-cols-2 gap-2">
                    {p.imageUrls.map((url, index) => (
                      <img
                        key={index}
                        src={url}
                        alt={`Post image ${index + 1}`}
                        className="w-full h-40 object-cover rounded"
                      />
                    ))}
                  </div>
                )}

                <footer className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3" style={{ borderTop: `1px solid ${HAIRLINE}` }}>
                  <div className="flex flex-wrap items-center gap-3 text-[13px]" style={{ color: MUTED }}>
                    <span className="flex items-center gap-1">
                      <Heart size={14} aria-hidden="true" /> {p.likes}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageCircle size={14} aria-hidden="true" /> {p.comments}
                    </span>
                    {open > 0 && (
                      <span className="px-2 py-0.5 text-[12px]" style={{ backgroundColor: TINT, border: `1px solid ${HAIRLINE}`, borderRadius: "999px", color: INK }}>
                        {open} open report{open === 1 ? "" : "s"}
                      </span>
                    )}
                  </div>
                </footer>
              </article>
            );
          })}
        </div>
      )}

      
    </>
  );
}
