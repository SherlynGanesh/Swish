import { useState } from "react";
import { MUTED, SectionHeading, Badge, TableCard, Th, Td, FilterSelect, EmptyState, formatDateTime } from "./adminUi";
import { LOG_ACTIONS } from "./adminData";

export default function ActivityLogsSection({ logs }) {
  const [action, setAction] = useState("all");

  const rows = logs
    .filter((l) => action === "all" || l.action === action)
    .sort((a, b) => new Date(b.time) - new Date(a.time));

  return (
    <>
      <SectionHeading title="Activity Logs" subtitle="A record of what admins did. This list is read-only." />

      <div className="mb-5">
        <FilterSelect
          label="Filter by action"
          value={action}
          onChange={setAction}
          options={[{ value: "all", label: "All actions" }, ...LOG_ACTIONS.map((a) => ({ value: a, label: a }))]}
        />
      </div>

      {rows.length === 0 ? (
        <EmptyState title="Nothing logged yet" text="Admin actions will appear here." />
      ) : (
        <TableCard caption="Admin activity" minWidth={760}>
          <thead>
            <tr>
              <Th>When</Th>
              <Th>Admin</Th>
              <Th>Action</Th>
              <Th>Target</Th>
              <Th>Details</Th>
            </tr>
          </thead>
          <tbody>
            {rows.map((l) => (
              <tr key={l.id}>
                <Td className="whitespace-nowrap">{formatDateTime(l.time)}</Td>
                <Td>{l.admin}</Td>
                <Td>
                  <Badge>{l.action}</Badge>
                </Td>
                <Td>{l.target}</Td>
                <Td>
                  <span style={{ color: MUTED }}>{l.details}</span>
                </Td>
              </tr>
            ))}
          </tbody>
        </TableCard>
      )}
    </>
  );
}
