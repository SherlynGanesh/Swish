import { useState, useMemo } from "react";
import { INK, MUTED, SANS, SectionHeading, Button, Badge, ConfirmModal, Modal, TableCard, Th, Td, SearchInput, FilterSelect, EmptyState, formatDate } from "./adminUi";

const ROLE_OPTIONS = [
  { value: "all", label: "All roles" },
  { value: "student", label: "Students" },
  { value: "faculty", label: "Faculty" },
  { value: "club", label: "Club / Organization" },
];
const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "blocked", label: "Blocked" },
  { value: "removed", label: "Removed" },
];

function DetailRow({ label, children }) {
  return (
    <div className="flex justify-between gap-4 py-2 text-[14px]" style={{ borderBottom: "1px solid #EADBCF", fontFamily: SANS, color: INK }}>
      <span style={{ color: MUTED }}>{label}</span>
      <span className="text-right">{children}</span>
    </div>
  );
}

export default function UsersSection({ users, posts, reports, onBlock, onUnblock, onRemove }) {
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("all");
  const [status, setStatus] = useState("all");
  const [department, setDepartment] = useState("all");
  const [viewing, setViewing] = useState(null);
  const [detailData, setDetailData] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");
  const [confirm, setConfirm] = useState(null); // { type: "block" | "remove", user }

  const openUserDetails = async (user) => {
    setViewing(user);
    setDetailData(null);
    setDetailsError("");
    setDetailsLoading(true);
    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token") || "";
      const response = await fetch(`http://localhost:5000/api/admin/users/${user.id}/details`, { headers: { Authorization: `Bearer ${token}` } });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Unable to load user details.");
      setDetailData(data);
    } catch (error) { setDetailsError(error.message); }
    finally { setDetailsLoading(false); }
  };

  const departmentOptions = useMemo(
    () => [{ value: "all", label: "All departments" }, ...[...new Set(users.map((u) => u.department))].sort().map((d) => ({ value: d, label: d }))],
    [users]
  );

  const q = query.trim().toLowerCase();
  const rows = users.filter(
    (u) =>
      (role === "all" || u.role === role) &&
      (status === "all" || u.status === status) &&
      (department === "all" || u.department === department) &&
      (!q || (u.name || "").toLowerCase().includes(q) || (u.email || "").toLowerCase().includes(q) || (u.username || "").toLowerCase().includes(q))
  );

  const runConfirmed = () => {
    if (!confirm) return;
    if (confirm.type === "block") onBlock(confirm.user.id);
    if (confirm.type === "remove") onRemove(confirm.user.id);
    setConfirm(null);
  };

  const postCount = (id) => users.find((user) => user.id === id)?.postsCount ?? posts.filter((p) => p.authorId === id && p.status === "live").length;
  const reportsAgainst = (id) => {
    return reports.filter(
      (r) =>
        r.targetType === "post" &&
        String(r.reportedUserId) === String(id)
    ).length;
  };

  return (
    <>
      <SectionHeading title="Users" subtitle="Students, faculty and clubs / organizations of your college." />

      <div className="flex flex-wrap gap-3 mb-5">
        <div className="grow min-w-[200px] sm:max-w-xs">
          <SearchInput value={query} onChange={setQuery} placeholder="Search by name or email" label="Search users" />
        </div>
        <FilterSelect label="Filter by role" value={role} onChange={setRole} options={ROLE_OPTIONS} />
        <FilterSelect label="Filter by status" value={status} onChange={setStatus} options={STATUS_OPTIONS} />
        <FilterSelect label="Filter by department" value={department} onChange={setDepartment} options={departmentOptions} />
      </div>

      {rows.length === 0 ? (
        <EmptyState title="No users found" text="Try a different search or clear a filter." />
      ) : (
        <TableCard caption="Users of your college" minWidth={980}>
          <thead>
            <tr>
              <Th>Name</Th>
              <Th>Role</Th>
              <Th>Department</Th>
              <Th>Year / designation</Th>
              <Th>Status</Th>
              <Th>Joined</Th>
              <Th>Actions</Th>
            </tr>
          </thead>
          <tbody>
            {rows.map((u) => (
              <tr key={u.id}>
                <Td>
                  <p className="font-medium">{u.name}</p>
                  <p className="text-[12.5px]" style={{ color: MUTED }}>
                    {u.email}
                    {u.username ? ` · ${u.username}` : ""}
                  </p>
                </Td>
                <Td>
                  <Badge>{u.role}</Badge>
                </Td>
                <Td>{u.department}</Td>
                <Td className="whitespace-nowrap">{u.detail}</Td>
                <Td>
                  <Badge tone={u.status}>{u.status}</Badge>
                </Td>
                <Td className="whitespace-nowrap">{formatDate(u.joined)}</Td>
                <Td>
                  <div className="flex flex-wrap gap-2">
                    <Button small onClick={() => openUserDetails(u)}>
                      View
                    </Button>
                    {u.status === "active" && (
                      <Button small onClick={() => setConfirm({ type: "block", user: u })}>
                        Block
                      </Button>
                    )}
                    {u.status === "blocked" && (
                      <Button small variant="soft" onClick={() => onUnblock(u.id)}>
                        Unblock
                      </Button>
                    )}
                    {u.status !== "removed" && (
                      <Button small variant="dark" onClick={() => setConfirm({ type: "remove", user: u })}>
                        Remove
                      </Button>
                    )}
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </TableCard>
      )}

      <Modal open={Boolean(viewing)} title={viewing?.name ?? ""} onClose={() => setViewing(null)}>
        {viewing && (
          <>
            <DetailRow label="Email">{viewing.email}</DetailRow>
            <DetailRow label="Role">{viewing.role}</DetailRow>
            <DetailRow label="Department">{viewing.department}</DetailRow>
            <DetailRow label={viewing.role === "student" ? "Year" : viewing.role === "faculty" ? "Designation" : "Organization details"}>{viewing.detail}</DetailRow>
            <DetailRow label="Status">{viewing.status}</DetailRow>
            <DetailRow label="Joined">{formatDate(viewing.joined)}</DetailRow>
            <DetailRow label="Live posts">{postCount(viewing.id)}</DetailRow>
            <DetailRow label="Reports against their posts">{reportsAgainst(viewing.id)}</DetailRow>
            {detailsLoading && <p className="py-3 text-sm" style={{ color: MUTED }}>Loading posts and events…</p>}
            {detailsError && <p className="py-3 text-sm" style={{ color: "#B42318" }}>{detailsError}</p>}
            {detailData && (
              <>
                <div className="mt-4">
                  <h3 className="mb-2 text-sm font-semibold">Posts ({detailData.posts?.length || 0})</h3>
                  {!detailData.posts?.length ? <p className="text-sm" style={{ color: MUTED }}>No posts found.</p> : detailData.posts.map((post) => (
                    <div key={post.id} className="mb-2 rounded-lg border p-3" style={{ borderColor: "#EADBCF" }}>
                      <div className="mb-1 flex flex-wrap justify-between gap-2 text-xs" style={{ color: MUTED }}><span>{post.type === "club" ? `Club post${post.club ? ` · ${post.club}` : ""}` : "Home post"}</span><span>{formatDate(post.createdAt)}</span></div>
                      <p className="whitespace-pre-wrap text-sm">{post.content || "(No caption)"}</p>
                      {post.imageUrl && <a className="mt-1 inline-block text-xs underline" href={post.imageUrl} target="_blank" rel="noreferrer">View image</a>}
                      <p className="mt-1 text-xs" style={{ color: MUTED }}>{post.likesCount} likes · {post.commentsCount} comments</p>
                    </div>
                  ))}
                </div>
                {viewing.role === "club" && <div className="mt-4">
                  <h3 className="mb-2 text-sm font-semibold">Club events ({detailData.events?.length || 0})</h3>
                  {!detailData.events?.length ? <p className="text-sm" style={{ color: MUTED }}>No events found for this club.</p> : detailData.events.map((event) => (
                    <div key={event.id} className="mb-2 rounded-lg border p-3" style={{ borderColor: "#EADBCF" }}>
                      <div className="mb-1 flex flex-wrap justify-between gap-2"><strong className="text-sm">{event.title}</strong><span className="text-xs" style={{ color: MUTED }}>{event.status}</span></div>
                      <p className="text-xs" style={{ color: MUTED }}>{event.category} · {event.venue} · {formatDate(event.startAt)}</p>
                      <p className="mt-1 text-sm">{event.description}</p>
                      {event.coverImageUrl && <a className="mt-1 inline-block text-xs underline" href={event.coverImageUrl} target="_blank" rel="noreferrer">View cover</a>}
                      {event.rulebookUrl && <a className="ml-3 mt-1 inline-block text-xs underline" href={event.rulebookUrl} target="_blank" rel="noreferrer">View rulebook</a>}
                    </div>
                  ))}
                </div>}
              </>
            )}
          </>
        )}
      </Modal>

      <ConfirmModal
        open={Boolean(confirm)}
        title={confirm?.type === "block" ? "Block this user?" : "Remove this account?"}
        message={
          confirm?.type === "block"
            ? `${confirm?.user.name} will no longer be able to log in or post. You can unblock them later.`
            : `${confirm?.user.name}'s account will be removed from your college. This cannot be undone from here.`
        }
        confirmLabel={confirm?.type === "block" ? "Block user" : "Remove account"}
        onConfirm={runConfirmed}
        onCancel={() => setConfirm(null)}
      />
    </>
  );
}
