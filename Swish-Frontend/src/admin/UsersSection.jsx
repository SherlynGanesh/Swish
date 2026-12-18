import { useState, useMemo } from "react";
import { INK, MUTED, SANS, SectionHeading, Button, Badge, ConfirmModal, Modal, TableCard, Th, Td, SearchInput, FilterSelect, EmptyState, formatDate } from "./adminUi";

const ROLE_OPTIONS = [
  { value: "all", label: "All roles" },
  { value: "student", label: "Students" },
  { value: "faculty", label: "Faculty" },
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
  const [confirm, setConfirm] = useState(null); // { type: "block" | "remove", user }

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
      (!q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
  );

  const runConfirmed = () => {
    if (!confirm) return;
    if (confirm.type === "block") onBlock(confirm.user.id);
    if (confirm.type === "remove") onRemove(confirm.user.id);
    setConfirm(null);
  };

  const postCount = (id) => posts.filter((p) => p.authorId === id && p.status === "live").length;
  const reportsAgainst = (id) =>
    reports.filter((r) => posts.find((p) => p.id === r.postId)?.authorId === id).length;

  return (
    <>
      <SectionHeading title="Users" subtitle="Students and faculty of your college." />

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
                    <Button small onClick={() => setViewing(u)}>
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
            <DetailRow label={viewing.role === "student" ? "Year" : "Designation"}>{viewing.detail}</DetailRow>
            <DetailRow label="Status">{viewing.status}</DetailRow>
            <DetailRow label="Joined">{formatDate(viewing.joined)}</DetailRow>
            <DetailRow label="Live posts">{postCount(viewing.id)}</DetailRow>
            <DetailRow label="Reports against their posts">{reportsAgainst(viewing.id)}</DetailRow>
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
