import { useState } from "react";
import { Heart, MessageCircle, Image as ImageIcon } from "lucide-react";
import { INK, CARD, HAIRLINE, PEACH, TINT, MUTED, SANS, SectionHeading, Button, Badge, ConfirmModal, SearchInput, FilterSelect, EmptyState, formatDate } from "./adminUi";

const STATUS_OPTIONS = [
  { value: "live", label: "Live posts" },
  { value: "removed", label: "Removed posts" },
  { value: "all", label: "All posts" },
];

export default function PostsSection({ posts, users, reports, onRemovePost }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("live");
  const [reportedOnly, setReportedOnly] = useState(false);
  const [confirmPost, setConfirmPost] = useState(null);

  const authorOf = (p) => users.find((u) => u.id === p.authorId);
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
      <SectionHeading title="Posts" subtitle="Everything posted in your college. Remove anything that breaks the rules." />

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
                    <p className="text-[14.5px] font-medium">{author?.name ?? "Unknown"}</p>
                    <p className="text-[12.5px]" style={{ color: MUTED }}>
                      {author?.department} · {formatDate(p.date)}
                    </p>
                  </div>
                  {p.status === "removed" && <Badge tone="removed">Removed</Badge>}
                </header>

                <p className="text-[14px] mb-3" style={p.status === "removed" ? { textDecoration: "line-through", color: MUTED } : undefined}>
                  {p.caption}
                </p>

                {p.hasImage && (
                  <div
                    className="h-24 mb-3 flex items-center justify-center gap-2 text-[13px]"
                    style={{ backgroundColor: PEACH, borderRadius: "3px" }}
                  >
                    <ImageIcon size={16} aria-hidden="true" />
                    Photo attached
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
                      <span className="px-2 py-0.5 text-[12px]" style={{ backgroundColor: TINT, border: `1px solid ${PEACH}`, borderRadius: "999px", color: INK }}>
                        {open} open report{open === 1 ? "" : "s"}
                      </span>
                    )}
                  </div>
                  {p.status === "live" && (
                    <Button small variant="dark" onClick={() => setConfirmPost(p)}>
                      Remove post
                    </Button>
                  )}
                </footer>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmModal
        open={Boolean(confirmPost)}
        title="Remove this post?"
        message={`The post by ${confirmPost ? authorOf(confirmPost)?.name : ""} will disappear from the feed, and any open reports on it will be marked resolved.`}
        confirmLabel="Remove post"
        onConfirm={() => {
          onRemovePost(confirmPost.id);
          setConfirmPost(null);
        }}
        onCancel={() => setConfirmPost(null)}
      />
    </>
  );
}
