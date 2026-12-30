import { useState } from "react";
import { Users, GraduationCap, Briefcase, Building2, FileText, Flag, UserPlus } from "lucide-react";
import { INK, CARD, HAIRLINE, PEACH, TINT, MUTED, SANS, SERIF, SectionHeading, Button, Badge, formatDate, snippet } from "./adminUi";

function StatCard({ icon: Icon, label, value, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-left p-4 transition-colors hover:bg-white"
      style={{ backgroundColor: CARD, border: `1px solid ${HAIRLINE}`, borderRadius: "4px", fontFamily: SANS }}
    >
      <span className="flex items-center gap-2 text-[13px]" style={{ color: MUTED }}>
        <Icon size={15} aria-hidden="true" />
        {label}
      </span>
      <span className="block text-[30px] mt-2 leading-none" style={{ fontFamily: SERIF, color: INK }}>
        {value}
      </span>
    </button>
  );
}

export default function OverviewSection({ adminName, users, posts, reports, onGo, overview }) {
  const [showBanner, setShowBanner] = useState(true);

  const people = users.filter((u) => u.status !== "removed");

  const totalUsers = overview?.totalUsers ?? people.length;
  const students = overview?.students ?? people.filter((u) => u.role === "student").length;
  const faculty = overview?.faculty ?? people.filter((u) => u.role === "faculty").length;
  const clubs = overview?.clubs ?? people.filter((u) => u.role === "club").length;
  const blocked = overview?.blocked ?? people.filter((u) => u.status === "blocked").length;
  const newThisWeek = overview?.newThisWeek ?? 0;
  const livePosts = overview?.livePosts ?? posts.filter((p) => p.status === "live").length;

  const openReports = reports.filter((r) => r.status === "open");
  const openReportsCount = overview?.openReports ?? openReports.length;

  const latest = [...openReports]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 3);

  const postOf = (r) => posts.find((p) => p.id === r.postId);
  const nameOf = (id) => users.find((u) => u.id === id)?.name ?? "Unknown";
  const pct = (n) => (totalUsers ? Math.round((n / totalUsers) * 100) : 0);

  return (
    <>
      <SectionHeading title="Overview" subtitle="A quick look at your college on Swish." />

      {showBanner && (
        <div
          className="flex flex-wrap items-center justify-between gap-3 p-4 mb-6"
          style={{ backgroundColor: TINT, border: `1px solid ${PEACH}`, borderRadius: "4px", fontFamily: SANS, color: INK }}
        >
          <p className="text-[14px]">
            {adminName ? `Welcome, ${adminName.split(" ")[0]}.` : "Welcome."} Please check that your college details are correct.
          </p>
          <div className="flex gap-2">
            <Button small variant="primary" onClick={() => onGo("college")}>
              Open College Details
            </Button>
            <Button small onClick={() => setShowBanner(false)}>
              Dismiss
            </Button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 mb-8">
        <StatCard icon={Users} label="Total users" value={totalUsers} onClick={() => onGo("users")} />
        <StatCard icon={GraduationCap} label="Students" value={students} onClick={() => onGo("users")} />
        <StatCard icon={Briefcase} label="Faculty" value={faculty} onClick={() => onGo("users")} />
        <StatCard icon={Building2} label="Clubs / Organizations" value={clubs} onClick={() => onGo("users")} />
        <StatCard icon={FileText} label="Live posts" value={livePosts} onClick={() => onGo("posts")} />
        <StatCard icon={Flag} label="Open reports" value={openReportsCount} onClick={() => onGo("reports")} />
        <StatCard icon={UserPlus} label="New this week" value={newThisWeek} onClick={() => onGo("users")} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="p-5" style={{ border: `1px solid ${HAIRLINE}`, borderRadius: "4px", fontFamily: SANS, color: INK }}>
          <h3 className="text-[16px] mb-4" style={{ fontFamily: SERIF }}>
            Latest open reports
          </h3>
          {latest.length === 0 ? (
            <p className="text-[14px]" style={{ color: MUTED }}>
              No open reports. Nice and quiet.
            </p>
          ) : (
            <ul className="space-y-3">
              {latest.map((r) => (
                <li key={r.id} className="pb-3" style={{ borderBottom: `1px solid ${HAIRLINE}` }}>
                  <p className="text-[14px]">{snippet(postOf(r)?.caption ?? "Post no longer available", 60)}</p>
                  <p className="text-[12.5px] mt-1 flex flex-wrap items-center gap-2" style={{ color: MUTED }}>
                    <Badge tone="open">{r.reason}</Badge>
                    reported by {nameOf(r.reporterId)} · {formatDate(r.date)}
                  </p>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4">
            <Button small onClick={() => onGo("reports")}>
              Review all reports
            </Button>
          </div>
        </div>

        <div className="p-5" style={{ border: `1px solid ${HAIRLINE}`, borderRadius: "4px", fontFamily: SANS, color: INK }}>
          <h3 className="text-[16px] mb-4" style={{ fontFamily: SERIF }}>
            People in your college
          </h3>
          {[
            { label: "Students", value: students },
            { label: "Faculty", value: faculty },
            { label: "Clubs / Organizations", value: clubs },
          ].map((row) => (
            <div key={row.label} className="mb-4">
              <div className="flex justify-between text-[13.5px] mb-1.5">
                <span>{row.label}</span>
                <span>
                  {row.value} ({pct(row.value)}%)
                </span>
              </div>
              <div className="h-2.5 w-full" style={{ backgroundColor: TINT, borderRadius: "999px" }}>
                <div className="h-2.5" style={{ width: `${pct(row.value)}%`, backgroundColor: PEACH, borderRadius: "999px" }} />
              </div>
            </div>
          ))}
          <p className="text-[13px]" style={{ color: MUTED }}>
            {blocked} blocked account{blocked === 1 ? "" : "s"}
          </p>
        </div>
      </div>
    </>
  );
}
