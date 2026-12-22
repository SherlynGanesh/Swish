import { useState } from "react";
import { INK, MUTED, SANS, SectionHeading, Button, Badge, ConfirmModal, TableCard, Th, Td, EmptyState, formatDate, snippet } from "./adminUi";

const TABS = [
  { id: "all", label: "All" },
  { id: "open", label: "Open" },
  { id: "resolved", label: "Resolved" },
];

export default function ReportsSection({
  reports,
  posts,
  users,
  onRemovePost,
  onRemoveComment,
  onDismiss,
  onBlockUser,
}) {
  const [filter, setFilter] = useState("open");
  const [confirm, setConfirm] = useState(null); // { type: "remove" | "block", report }

  const count = (id) => (id === "all" ? reports.length : reports.filter((r) => r.status === id).length);
  const rows = reports
    .filter((r) => filter === "all" || r.status === filter)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const postOf = (r) => posts.find((p) => p.id === r.postId);
  const userOf = (id) => users.find((u) => u.id === id);

  const authorOf = (r) =>
    userOf(r.reportedUserId) || userOf(postOf(r)?.authorId);

  const isCommentReport = (r) => r.targetType === "comment";

  const runConfirmed = () => {
    if (!confirm) return;

    const { type, report } = confirm;

    if (type === "remove") {
      onRemovePost(report.postId);
    }

    if (type === "removeComment") {
      onRemoveComment(report.commentId);
    }

    if (type === "block") {
      const author = authorOf(report);
      if (author) onBlockUser(author.id);
    }

    setConfirm(null);
  };

  const confirmAuthor = confirm ? authorOf(confirm.report)?.name : "";

  return (
    <>
      <SectionHeading title="Reports" subtitle="Posts reported by people in your college. Review each one and decide." />

      <div className="flex gap-2 mb-5" role="group" aria-label="Filter reports">
        {TABS.map((t) => {
          const active = filter === t.id;
          return (
            <button
              key={t.id}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(t.id)}
              className="px-4 py-1.5 text-[13.5px]"
              style={{
                borderRadius: "999px",
                fontFamily: SANS,
                color: active ? "#fff" : INK,
                backgroundColor: active ? INK : "transparent",
                border: `1px solid ${INK}`,
              }}
            >
              {t.label} ({count(t.id)})
            </button>
          );
        })}
      </div>

      {rows.length === 0 ? (
        <EmptyState title="No reports here" text="When someone reports a post, it will show up in this list." />
      ) : (
        <TableCard caption="Reported posts" minWidth={900}>
          <thead>
            <tr>
              <Th>Reported content</Th>
              <Th>Reported by</Th>
              <Th>Reason</Th>
              <Th>Date</Th>
              <Th>Status</Th>
              <Th>Actions</Th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const post = postOf(r);
              const author = authorOf(r);
              const openOnPost = reports.filter((x) => x.postId === r.postId && x.status === "open").length;
              return (
                <tr key={r.id}>
                  <Td className="max-w-[280px]">
                    <Badge>{isCommentReport(r) ? "Comment" : "Post"}</Badge>

                    <p className="mt-1">
                      {snippet(
                        isCommentReport(r)
                          ? r.commentText || "Comment no longer available"
                          : post?.caption ?? "Post no longer available"
                      )}
                    </p>

                    {isCommentReport(r) && post?.caption && (
                      <p className="text-[12px] mt-1" style={{ color: MUTED }}>
                        On post: {snippet(post.caption, 60)}
                      </p>
                    )}

                    <p className="text-[12.5px] mt-1" style={{ color: MUTED }}>
                      by {author?.name ?? "Unknown"}
                      {!isCommentReport(r) && r.status === "open" && openOnPost > 1
                        ? ` · ${openOnPost} open reports on this post`
                        : ""}
                    </p>
                  </Td>
                  <Td>{userOf(r.reporterId)?.name ?? "Unknown"}</Td>
                  <Td>
                    <Badge>{r.reason}</Badge>
                  </Td>
                  <Td className="whitespace-nowrap">{formatDate(r.date)}</Td>
                  <Td>
                    <Badge tone={r.status}>{r.status}</Badge>
                    {r.resolution && (
                      <p className="text-[12.5px] mt-1" style={{ color: MUTED }}>
                        {r.resolution}
                      </p>
                    )}
                  </Td>
                  <Td>
                    {r.status === "open" ? (
                      <div className="flex flex-wrap gap-2">
                        <Button
                          small
                          variant="dark"
                          onClick={() =>
                            setConfirm({
                              type: isCommentReport(r) ? "removeComment" : "remove",
                              report: r,
                            })
                          }
                        >
                          {isCommentReport(r) ? "Remove comment" : "Remove post"}
                        </Button>
                        <Button small onClick={() => onDismiss(r.id)}>
                          Dismiss
                        </Button>
                        {author && author.status !== "removed" && (
                          <Button
                            small
                            disabled={author.status === "blocked"}
                            onClick={() => setConfirm({ type: "block", report: r })}
                          >
                            {author.status === "blocked" ? "Author blocked" : "Block author"}
                          </Button>
                        )}
                      </div>
                    ) : (
                      <span style={{ color: MUTED }}>None</span>
                    )}
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </TableCard>
      )}

      <ConfirmModal
        open={Boolean(confirm)}
        title={
          confirm?.type === "remove"
            ? "Remove this post?"
            : confirm?.type === "removeComment"
              ? "Remove this comment?"
              : "Block this author?"
        }
        message={
          confirm?.type === "remove"
            ? `The post by ${confirmAuthor} will disappear from the feed, and every open report on it will be marked resolved.`
            : confirm?.type === "removeComment"
              ? `The reported comment by ${confirmAuthor} will be deleted, and its open reports will be marked resolved.`
              : `${confirmAuthor} will no longer be able to log in or post. You can unblock them later from Users.`
        }
        confirmLabel={
          confirm?.type === "remove"
            ? "Remove post"
            : confirm?.type === "removeComment"
              ? "Remove comment"
              : "Block author"
        }
        onConfirm={runConfirmed}
        onCancel={() => setConfirm(null)}
      />
    </>
  );
}
