import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LayoutDashboard, Flag, Users, FileText, Building2, ScrollText, LogOut } from "lucide-react";

import { INK, PAPER, CARD, HAIRLINE, CLAY, PEACH, SANS, SERIF, Button } from "./admin/adminUi";
import { ADMIN, INITIAL_COLLEGE, INITIAL_USERS, INITIAL_POSTS, INITIAL_REPORTS, INITIAL_LOGS } from "./admin/adminData";
import OverviewSection from "./admin/OverviewSection";
import ReportsSection from "./admin/ReportsSection";
import UsersSection from "./admin/UsersSection";
import PostsSection from "./admin/PostsSection";
import CollegeDetailsSection from "./admin/CollegeDetailsSection";
import ActivityLogsSection from "./admin/ActivityLogsSection";

/**
 * AdminDashboard
 * Swish — college admin area (FR-09, AC-06 in the SRS).
 *
 * It starts EMPTY. Load the real data from the admin API in the useEffect below
 * (field names are listed at the top of admin/adminData.js).
 * Each action has a TODO showing the backend call to put there later.
 * Remember: every admin API route must use protect + authorize('admin') and only touch the admin's own college.
 */

const SECTIONS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "reports", label: "Reports", icon: Flag },
  { id: "users", label: "Users", icon: Users },
  { id: "posts", label: "Posts", icon: FileText },
  { id: "college", label: "College Details", icon: Building2 },
  { id: "logs", label: "Activity Logs", icon: ScrollText },
];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");

    navigate("/login", { replace: true });
  };
  const [active, setActive] = useState("overview");

  const [overview, setOverview] = useState(null);
  const [college, setCollege] = useState(INITIAL_COLLEGE);
  const [users, setUsers] = useState(INITIAL_USERS);
  const [posts, setPosts] = useState(INITIAL_POSTS);
  const [reports, setReports] = useState(INITIAL_REPORTS);
  const [logs, setLogs] = useState(INITIAL_LOGS);
  const [toast, setToast] = useState("");

  useEffect(() => {
    const token =
      localStorage.getItem("token") ||
      sessionStorage.getItem("token");

    const fetchOverview = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/admin/overview",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load dashboard.");
        }

        setOverview(data);
        const usersResponse = await fetch(
          "http://localhost:5000/api/admin/users",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const usersData = await usersResponse.json();

        if (!usersResponse.ok) {
          throw new Error(usersData.message || "Unable to load users.");
        }

        setUsers(usersData);
        const logsResponse = await fetch(
          "http://localhost:5000/api/admin/activity-logs",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const logsData = await logsResponse.json();

        if (!logsResponse.ok) {
          throw new Error(logsData.message || "Unable to load activity logs.");
        }

        setLogs(logsData);

        // Fetch reports belonging to this college
        const reportsResponse = await fetch(
          "http://localhost:5000/api/admin/reports",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const reportsData = await reportsResponse.json();

        if (!reportsResponse.ok) {
          throw new Error(reportsData.message || "Unable to load reports.");
        }

        // Convert backend report data into the format used by ReportsSection
        const mappedReports = reportsData.map((report) => ({
          id: report._id,
          targetType: report.targetType,
          postId: report.postId?._id,
          commentId: report.commentId?._id,
          commentText: report.commentId?.text || "",
          reportedUserId:
            report.reportedUser?._id ||
            report.reportedUser?.id ||
            report.reportedUser,
          reporterId: report.reportedBy?._id,
          reason: report.reason,
          date: report.createdAt,
          status:
            report.status === "pending" || report.status === "reviewed"
              ? "open"
              : "resolved",
          resolution:
            report.status === "dismissed"
              ? "Dismissed"
              : report.status === "resolved"
                ? "Resolved"
                : null,
        }));

        setReports(mappedReports);

        // Fetch all posts belonging to this college
        const postsResponse = await fetch(
          "http://localhost:5000/api/admin/posts",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const postsData = await postsResponse.json();

        if (!postsResponse.ok) {
          throw new Error(postsData.message || "Unable to fetch college posts.");
        }

        const mappedPosts = postsData.map((post) => ({
          id: post._id,
          authorId: post.userId?._id,
          authorName: post.userId?.fullName || "Unknown",
          authorDepartment:
            post.userId?.role === "club"
              ? "Club / Organization"
              : post.userId?.department || post.userId?.programme || post.userId?.role || "",
          caption: post.caption || "",
          imageUrls: post.images?.length
            ? post.images.map((image) => image.imageUrl).filter(Boolean)
            : post.imageUrl
              ? [post.imageUrl]
              : [],
          date: post.createdAt,
          likes: post.likesCount || 0,
          comments: post.commentsCount || 0,
          status: "live",
        }));

        setPosts(mappedPosts);

        const collegeResponse = await fetch(
          "http://localhost:5000/api/admin/college",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const collegeData = await collegeResponse.json();

        if (!collegeResponse.ok) {
          throw new Error(
            collegeData.message || "Unable to load college details."
          );
        }

        setCollege(collegeData);
        console.log("Admin overview:", data);
      } catch (error) {
        console.error("Admin overview error:", error);
        setToast(error.message);
      }
    };

    if (token) {
      fetchOverview();
    } else {
      setToast("Please log in again.");
    }
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const nameOf = (id) => users.find((u) => u.id === id)?.name ?? "Unknown";

  // Every admin action writes one entry to the Activity Log.
  const addLog = (action, target, details) =>
    setLogs((l) => [
      { id: `l${Date.now()}${Math.random()}`, time: new Date().toISOString(), admin: ADMIN.name || "Admin", action, target, details },
      ...l,
    ]);

  const setUserStatus = (id, status) => setUsers((list) => list.map((u) => (u.id === id ? { ...u, status } : u)));

  /* ---------------- actions ---------------- */

  const removePost = async (postId) => {
    try {
      const token =
        localStorage.getItem("token") ||
        sessionStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/admin/posts/${postId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to remove post.");
      }

      // Update the frontend after successful deletion
      setPosts((list) =>
        list.filter((post) => post.id !== postId)
      );

      setReports((list) =>
        list.map((report) =>
          report.postId === postId && report.status === "open"
            ? {
                ...report,
                status: "resolved",
                resolution: "Post removed",
              }
            : report
        )
      );

      setToast(data.message);
    } catch (error) {
      setToast(error.message || "Unable to remove post.");
    }
  };

  const removeComment = async (commentId) => {
    try {
      const token =
        localStorage.getItem("token") ||
        sessionStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/admin/comments/${commentId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to remove comment.");
      }

      setReports((list) =>
        list.map((report) =>
          report.commentId === commentId && report.status === "open"
            ? {
                ...report,
                status: "resolved",
                resolution: "Comment removed",
              }
            : report
        )
      );

      setToast(data.message);
    } catch (error) {
      setToast(error.message || "Unable to remove comment.");
    }
  };

  const dismissReport = async (reportId) => {
    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token") || "";
      const response = await fetch(`http://localhost:5000/api/admin/reports/${reportId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: "dismissed" }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Unable to dismiss report.");
      setReports((list) => list.map((r) => (r.id === reportId ? { ...r, status: "resolved", resolution: "Dismissed" } : r)));
      setToast("Report dismissed");
    } catch (error) { setToast(error.message); }
  };

  const blockUser = async (id) => {
    try {
      const token =
        localStorage.getItem("token") ||
        sessionStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/admin/users/${id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: "blocked" }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      setUserStatus(id, "blocked");
      setToast(data.message);
    } catch (error) {
      setToast(error.message || "Unable to block user.");
    }
  };

  const unblockUser = async (id) => {
    try {
      const token =
        localStorage.getItem("token") ||
        sessionStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/admin/users/${id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: "active" }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      setUserStatus(id, "active");
      setToast(data.message);
    } catch (error) {
      setToast(error.message || "Unable to unblock user.");
    }
  };

  const removeUser = async (id) => {
    try {
      const token =
        localStorage.getItem("token") ||
        sessionStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/admin/users/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      setUserStatus(id, "removed");
      setToast(data.message);

      // Refresh activity logs after removing the user
      const logsResponse = await fetch(
        "http://localhost:5000/api/admin/activity-logs",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (logsResponse.ok) {
        const logsData = await logsResponse.json();
        setLogs(logsData);
      }

    } catch (error) {
      setToast(error.message || "Unable to remove user.");
    }
  };

  const saveCollegeAddress = async (address) => {
    try {
      const token =
        localStorage.getItem("token") ||
        sessionStorage.getItem("token");

      const response = await fetch(
        "http://localhost:5000/api/admin/college/address",
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ address }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update college address.");
      }

      setCollege((c) => ({
        ...c,
        address: data.address,
      }));

      setToast(data.message);
    } catch (error) {
      setToast(error.message || "Unable to save college address.");
    }
  };

  const openReports = reports.filter((r) => r.status === "open").length;

  return (
    <div className="min-h-screen w-full flex justify-center px-4 py-10" style={{ backgroundColor: PAPER }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Inter:wght@400;500;600&display=swap');
      `}</style>

      <div className="w-full max-w-6xl">
        <header className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <div
              className="w-16 h-16 flex items-center justify-center shrink-0"
              style={{ borderRadius: "3px", backgroundColor: CARD, border: `1px solid ${HAIRLINE}` }}
              aria-hidden="true"
            >
              <span className="text-2xl" style={{ fontFamily: SERIF, color: INK }}>
                {(college.name || "S").charAt(0)}
              </span>
            </div>
            <div>
              <h1 className="text-[28px] leading-none" style={{ fontFamily: SERIF, color: INK }}>
                {college.name || "Your college"}
              </h1>
              <p className="text-[14px] mt-1 opacity-70" style={{ color: INK, fontFamily: SANS }}>
                Admin dashboard{ADMIN.name ? ` · Signed in as ${ADMIN.name}` : ""}{ADMIN.email ? ` · ${ADMIN.email}` : ""}
              </p>
            </div>
          </div>
          <Button variant="primary" onClick={() => navigate("/home")}>
            Go to Home →
          </Button>
        </header>

        <div className="grid gap-8 md:grid-cols-[210px_1fr]">
          <nav aria-label="Admin sections" className="flex md:block gap-2 overflow-x-auto md:overflow-visible pb-1">
            {SECTIONS.map((s) => {
              const Icon = s.icon;
              const isActive = s.id === active;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActive(s.id)}
                  aria-current={isActive ? "page" : undefined}
                  className="shrink-0 md:w-full flex items-center gap-2.5 px-3 py-2.5 text-left text-[14.5px] md:mb-1 transition-colors"
                  style={{
                    borderRadius: "3px",
                    color: isActive ? "#fff" : INK,
                    backgroundColor: isActive ? CLAY : "transparent",
                    fontFamily: SANS,
                  }}
                >
                  <Icon size={16} aria-hidden="true" />
                  <span className="whitespace-nowrap">{s.label}</span>
                  {s.id === "reports" && openReports > 0 && (
                    <span
                      className="ml-auto px-1.5 text-[12px]"
                      style={{ backgroundColor: PEACH, color: INK, borderRadius: "999px" }}
                      aria-label={`${openReports} open reports`}
                    >
                      {openReports}
                    </span>
                  )}
                </button>
              );
                        })}
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-red-600 transition hover:bg-red-50 md:mt-6"
            >
              <LogOut size={18} />
              Logout
            </button>
          </nav>

          <main className="p-5 sm:p-7 min-w-0" style={{ backgroundColor: CARD, border: `1px solid ${HAIRLINE}`, borderRadius: "4px" }}>
            {active === "overview" && (
              <OverviewSection
                adminName={ADMIN.name}
                users={users}
                posts={posts}
                reports={reports}
                onGo={setActive}
                overview={overview}
              />
            )}
            {active === "reports" && (
              <ReportsSection
                reports={reports}
                posts={posts}
                users={users}
                onRemovePost={removePost}
                onRemoveComment={removeComment}
                onDismiss={dismissReport}
                onBlockUser={blockUser}
              />
            )}
            {active === "users" && (
              <UsersSection
                users={users}
                posts={posts}
                reports={reports}
                onBlock={blockUser}
                onUnblock={unblockUser}
                onRemove={removeUser}
              />
            )}
            {active === "posts" && <PostsSection posts={posts} users={users} reports={reports} onRemovePost={removePost} />}
            {active === "college" && <CollegeDetailsSection college={college} onSave={saveCollegeAddress} />}
            {active === "logs" && <ActivityLogsSection logs={logs} />}
          </main>
        </div>
      </div>

      {toast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 px-5 py-3 text-[14px] text-white z-50"
          style={{ backgroundColor: INK, borderRadius: "3px", fontFamily: SANS }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
