import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";


const SCOPED_CSS = `
.swish-home {
  --ink:#3B2A24;
  --ink-soft:#5A463D;
  --ink-faint:#75625A;
  --paper:#FAF3EC;
  --card:#FFFDFB;
  --line:#EADBCF;
  --violet:#A9604B;
  --violet-deep:#3B2A24;
  --yellow:#E8B9A5;
  --coral:#C87962;
  --mint:#7FA392;
  --shadow: 0 1px 2px rgba(59,42,36,0.05), 0 8px 24px rgba(59,42,36,0.07);
  --radius: 14px;
}
.swish-home * {box-sizing:border-box;}
.swish-home {
  width:100%;
  min-height:100vh;
  margin:0;
  background:
    radial-gradient(1200px 400px at 15% -10%, rgba(200,121,98,0.10), transparent),
    var(--paper);
  color:var(--ink);
  font-family:'Inter', sans-serif;
  -webkit-font-smoothing:antialiased;
}
.swish-home h1, .swish-home h2, .swish-home h3, .swish-home .brand { font-family:'Fraunces', serif; }
.swish-home button { font-family:inherit; }
.swish-home a { color:inherit; text-decoration:none; }
.swish-home img { max-width:100%; display:block; }
.swish-home ::selection { background: var(--yellow); color:var(--ink); }
.swish-home :focus-visible { outline: 2.5px solid var(--violet); outline-offset: 2px; border-radius:6px; }
/* ---------- NAVBAR ---------- */
.swish-home .navbar {
  position:sticky; top:0; z-index:50;
  display:flex; align-items:center; justify-content:space-between;
  padding: 8px 28px;
  background: rgba(250,243,236,0.88);
  backdrop-filter: blur(10px);
  border-bottom:1px solid var(--line);
}
.swish-home .nav-left { display:flex; align-items:center; gap:36px; }
.swish-home .brand {
  display:flex; align-items:center;
}
.swish-home .brand-mark {
  height:70px;
  width:auto;
  display:block;
}
.swish-home .nav-links { display:flex; align-items:center; gap:4px; }
.swish-home .nav-link {
  display:flex; align-items:center; gap:7px;
  padding:9px 15px; border-radius:999px;
  font-weight:600; font-size:14.5px; color:var(--ink-soft);
  transition: all .15s ease; cursor:pointer; border:none; background:none;
}
.swish-home .nav-link:hover { background:var(--peach-tint,#F7E4DA); color:var(--violet-deep); }
.swish-home .nav-link.active { background:var(--violet); color:#fff; }
.swish-home .nav-right { display:flex; align-items:center; gap:10px; }
.swish-home .icon-btn {
  width:40px; height:40px; border-radius:50%;
  display:flex; align-items:center; justify-content:center;
  background:var(--card); border:1px solid var(--line); cursor:pointer;
  position:relative; transition: transform .15s ease, border-color .15s ease;
  font-size:16px;
}
.swish-home .icon-btn:hover { transform: translateY(-1px); border-color:var(--violet); }
.swish-home .icon-btn .badge {
  position:absolute; top:-3px; right:-3px;
  width:16px; height:16px; border-radius:50%;
  background:var(--coral); color:#fff; font-size:10px; font-weight:700;
  display:flex; align-items:center; justify-content:center;
  border:2px solid var(--paper);
}
.swish-home .notif-wrap { position:relative; }
.swish-home .notif-dropdown {
  position:absolute; top:52px; right:0; width:280px;
  background:var(--card); border:1px solid var(--line); border-radius:var(--radius);
  box-shadow:var(--shadow); padding:14px; z-index:60;
}
.swish-home .notif-title { margin:0 0 8px; font-size:13px; font-weight:700; text-transform:uppercase; letter-spacing:.05em; color:var(--ink-soft); }
.swish-home .create-btn {
  display:flex; align-items:center; gap:6px;
  padding:9px 16px 9px 13px; border-radius:999px;
  background:var(--violet); color:#fff; font-weight:700; font-size:14px;
  border:none; cursor:pointer; box-shadow: 0 4px 14px rgba(169,96,75,0.30);
  transition: transform .15s ease, box-shadow .15s ease;
}
.swish-home .create-btn:hover { transform: translateY(-1px); box-shadow: 0 6px 18px rgba(169,96,75,0.40); }
.swish-home .avatar {
  width:40px; height:40px; border-radius:50%;
  background:var(--yellow);
  border:1.5px solid var(--line);
  color:var(--ink); font-weight:700; font-size:15px;
  display:flex; align-items:center; justify-content:center;
  cursor:pointer;
}
/* ---------- LAYOUT ---------- */
.swish-home .layout {
  width: 100%;
  max-width: 1500px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 280px minmax(0, 1fr) 320px;
  gap: 24px;
  padding: 24px 32px 80px;
  align-items: start;
}
.swish-home .col { position:sticky; top:78px; }
/* ---------- LEFT: PROFILE CARD ---------- */
.swish-home .profile-card {
  background:var(--card); border:1px solid var(--line); border-radius:var(--radius);
  padding:22px 18px; box-shadow:var(--shadow); text-align:center;
}
.swish-home .profile-cover {
  height:52px; margin:-22px -18px 0; border-radius:var(--radius) var(--radius) 0 0;
  background: var(--yellow);
}
.swish-home .profile-photo {
  width:76px; height:76px; border-radius:50%; margin:-38px auto 10px;
  border:2px dashed var(--line);
  background: var(--paper);
}
.swish-home .placeholder-text { color:var(--ink-faint) !important; }
.swish-home .profile-name { font-size:17px; font-weight:600; margin:0; }
.swish-home .profile-dept { font-size:13px; margin:3px 0 8px; }
.swish-home .profile-bio { font-size:12.5px; line-height:1.5; margin:0 0 14px; }
.swish-home .profile-stats {
  display:flex; justify-content:space-between;
  padding:12px 4px; border-top:1px solid var(--line); border-bottom:1px solid var(--line);
  margin-bottom:14px;
}
.swish-home .stat { display:flex; flex-direction:column; gap:2px; }
.swish-home .stat b { font-size:15px; color:var(--ink-faint); font-weight:600; }
.swish-home .stat span { font-size:11px; color:var(--ink-soft); text-transform:uppercase; letter-spacing:.04em; }
.swish-home .view-profile-btn {
  width:100%; padding:10px; border-radius:10px; border:1.5px solid var(--ink);
  background:transparent; font-weight:700; font-size:13.5px; cursor:pointer;
  transition: all .15s ease;
}
.swish-home .view-profile-btn:hover { background:var(--ink); color:#fff; }
.swish-home .mini-nav { margin-top:14px; font-size:12px; color:var(--ink-soft); line-height:2; padding-left:2px; }
.swish-home .mini-nav a { display:block; }
.swish-home .mini-nav a:hover { color:var(--violet-deep); }
/* ---------- CENTER: CREATE POST ---------- */
.swish-home .feed-col { min-width:0; }
.swish-home .composer {
  background:var(--card); border:1px solid var(--line); border-radius:var(--radius);
  padding:16px 18px; box-shadow:var(--shadow); margin-bottom:20px;
}
.swish-home .composer-top { display:flex; align-items:center; gap:12px; }
.swish-home .composer-avatar { width:40px; height:40px; font-size:14px; flex-shrink:0; }
.swish-home .composer-input {
  flex:1; padding:12px 16px; border-radius:999px; border:1.5px solid var(--line);
  background:var(--paper); font-size:14px; font-family:inherit; color:var(--ink-soft);
  cursor:pointer; text-align:left; transition:border-color .15s ease;
}
.swish-home .composer-input:hover { border-color:var(--violet); }
.swish-home .composer-expand { display:none; margin-top:14px; }
.swish-home .composer-expand.open { display:block; }
.swish-home .composer-textarea {
  width:100%; min-height:70px; border:none; resize:none; font-family:inherit;
  font-size:14.5px; padding:6px 2px; background:transparent; color:var(--ink);
}
.swish-home .composer-textarea:focus { outline:none; }
.swish-home .composer-photo-preview {
  margin-top:10px; border:1px dashed var(--line); border-radius:10px;
  padding:14px; font-size:12.5px; color:var(--ink-soft); background:var(--paper);
  display:flex; align-items:center; justify-content:space-between; gap:10px;
}
.swish-home .composer-photo-preview .remove-photo {
  border:none; background:none; color:var(--ink); text-decoration:underline; font-weight:700; cursor:pointer; font-size:12px;
}
.swish-home .composer-actions {
  display:flex; align-items:center; justify-content:space-between;
  padding-top:12px; border-top:1px solid var(--line); margin-top:8px;
}
.swish-home .composer-tools { display:flex; gap:6px; }
.swish-home .tool-chip {
  display:flex; align-items:center; gap:6px;
  padding:7px 12px; border-radius:999px; border:1px solid var(--line);
  background:var(--paper); font-size:13px; font-weight:600; color:var(--ink-soft);
  cursor:pointer; transition: all .15s ease;
}
.swish-home .tool-chip:hover { border-color:var(--violet); color:var(--violet-deep); }
.swish-home .tool-chip.selected { background:#F7E4DA; border-color:var(--violet); color:var(--violet-deep); }
.swish-home .post-submit {
  padding:9px 22px; border-radius:999px; border:none; background:var(--violet);
  color:#fff; font-weight:700; font-size:13.5px; cursor:pointer; opacity:.4;
  transition: opacity .15s ease, transform .15s ease;
}
.swish-home .post-submit:disabled { cursor:not-allowed; }
.swish-home .post-submit.active { opacity:1; }
.swish-home .post-submit.active:hover { transform:translateY(-1px); }
/* ---------- FEED ---------- */
.swish-home .feed-label {
  display:flex; align-items:center; gap:10px; margin:0 2px 14px;
  font-size:12px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; color:var(--ink-soft);
}
.swish-home .feed-label::after { content:''; flex:1; height:1px; background:var(--line); }
.swish-home .post-card {
  background:var(--card); border:1px solid var(--line); border-radius:var(--radius);
  margin-bottom:20px; overflow:hidden; box-shadow:var(--shadow);
}
.swish-home .post-head { display:flex; align-items:center; gap:12px; padding:15px 18px 12px; }
.swish-home .post-avatar {
  width:42px; height:42px; border-radius:50%; flex-shrink:0;
  display:flex; align-items:center; justify-content:center;
  color:var(--ink); font-weight:700; font-size:15px; font-family:'Fraunces',serif;
  background: var(--yellow);
}
.swish-home .post-meta { flex:1; min-width:0; }
.swish-home .post-name { font-size:14.5px; font-weight:700; }
.swish-home .post-dept { font-size:12px; color:var(--ink-soft); }
.swish-home .post-more { background:none; border:none; color:var(--ink-soft); cursor:pointer; font-size:18px; padding:6px; }
.swish-home .post-caption { padding:0 18px 12px; font-size:14px; line-height:1.5; }
.swish-home .post-image {
  width:100%; display:block; max-height:420px; object-fit:cover;
  background:var(--paper);
}
.swish-home .post-footer { padding:12px 18px 16px; }
.swish-home .post-likes { font-size:13px; font-weight:600; color:var(--ink-soft); margin-bottom:10px; display:flex; align-items:center; gap:6px; }
.swish-home .post-actions { display:flex; gap:8px; border-top:1px solid var(--line); padding-top:10px; }
.swish-home .action-btn {
  flex:1; display:flex; align-items:center; justify-content:center; gap:7px;
  padding:9px; border-radius:9px; border:none; background:transparent;
  font-weight:700; font-size:13.5px; color:var(--ink-soft); cursor:pointer;
  transition: all .15s ease;
}
.swish-home .action-btn:hover { background:var(--paper); }
.swish-home .action-btn.liked { color:var(--ink); background:#F7E4DA; }
.swish-home .action-btn .heart { transition: transform .18s ease; display:inline-block; }
.swish-home .action-btn.liked .heart { transform: scale(1.15); }
.swish-home .comment-box { display:none; padding:0 18px 16px; }
.swish-home .comment-box.open { display:block; }
.swish-home .existing-comments { margin-bottom:10px; }
.swish-home .existing-comments .c { font-size:13px; margin-bottom:6px; line-height:1.4; }
.swish-home .existing-comments .c b { margin-right:5px; }
.swish-home .comment-input-row { display:flex; gap:8px; }
.swish-home .comment-input-row input {
  flex:1; padding:9px 14px; border-radius:999px; border:1.5px solid var(--line);
  font-size:13px; font-family:inherit; background:var(--paper);
}
.swish-home .comment-input-row input:focus { outline:none; border-color:var(--violet); }
.swish-home .comment-send {
  padding:9px 16px; border-radius:999px; border:none; background:var(--violet);
  color:#fff; font-weight:700; font-size:12.5px; cursor:pointer;
}
/* ---------- EMPTY STATES ---------- */
.swish-home .empty-state {
  background: linear-gradient(180deg, rgba(200,121,98,0.05), transparent), var(--card);
  border:1.5px dashed var(--line); border-radius:var(--radius);
  padding:52px 20px; text-align:center; color:var(--ink-soft);
}
.swish-home .empty-state.small {
  padding:30px 14px; border-radius:10px;
}
.swish-home .empty-icon { font-size:30px; margin-bottom:12px; opacity:.55; }
.swish-home .empty-state.small .empty-icon { font-size:22px; margin-bottom:8px; }
.swish-home .empty-title { font-size:15px; font-weight:700; margin:0 0 4px; color:var(--ink-soft); }
.swish-home .empty-sub { font-size:12.5px; margin:0; color:var(--ink-faint); }
.swish-home .empty-state.small p { font-size:12.5px; margin:0; color:var(--ink-faint); }
/* ---------- RIGHT SIDEBAR ---------- */
.swish-home .side-card {
  background:var(--card); border:1px solid var(--line); border-radius:var(--radius);
  padding:18px; box-shadow:var(--shadow); margin-bottom:18px;
}
.swish-home .side-title { font-size:13px; font-weight:700; text-transform:uppercase; letter-spacing:.06em; color:var(--ink-soft); margin:0 0 14px; }
.swish-home .suggest-row { display:flex; align-items:center; gap:10px; margin-bottom:14px; }
.swish-home .suggest-row:last-child { margin-bottom:0; }
.swish-home .s-avatar {
  width:38px; height:38px; border-radius:50%; flex-shrink:0;
  display:flex; align-items:center; justify-content:center;
  color:var(--ink); font-weight:700; font-size:13.5px; font-family:'Fraunces',serif;
  background: var(--yellow);
}
.swish-home .s-meta { flex:1; min-width:0; }
.swish-home .s-name { font-size:13.5px; font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.swish-home .s-sub { font-size:11.5px; color:var(--ink-soft); }
.swish-home .follow-btn {
  padding:6px 14px; border-radius:999px; border:1.5px solid var(--coral);
  background:#F7E4DA; color:var(--ink); font-size:12px; font-weight:700; cursor:pointer;
  transition: all .15s ease; flex-shrink:0;
}
.swish-home .follow-btn:hover { background:var(--violet); border-color:var(--violet); color:#fff; }
.swish-home .follow-btn.following { background:var(--violet); border-color:var(--violet); color:#fff; }
.swish-home .trend-item {
  display:flex; align-items:center; justify-content:space-between;
  padding:9px 0; border-bottom:1px dashed var(--line); cursor:pointer;
}
.swish-home .trend-item:last-child { border-bottom:none; padding-bottom:0; }
.swish-home .trend-tag { font-size:13.5px; font-weight:700; color:var(--violet-deep); }
.swish-home .trend-count { font-size:11px; color:var(--ink-soft); }
@media (max-width: 980px) {
.swish-home .layout { grid-template-columns: 1fr; }
.swish-home .col { position:static; }
.swish-home .left-col { order:2; }
.swish-home .feed-col { order:1; }
.swish-home .right-col { order:3; }
}
@media (max-width: 640px) {
.swish-home .navbar { padding:8px 14px; }
.swish-home .nav-left { gap:14px; }
.swish-home .brand-mark { height:50px; }
.swish-home .create-btn span { display:none; }
.swish-home .notif-dropdown { width:240px; right:-10px; }
}
`;

export default function HomePage() {
  const navigate = useNavigate();
  /* ---- nav ---- */
  const [activeNav, setActiveNav] = useState("home");

  /* ---- current user / profile (fill in from your auth/session + API later) ---- */
  const [profile] = useState({
    name: "",
    department: "",
    bio: "",
    photoUrl: "",
    postsCount: null,
    followersCount: null,
    followingCount: null,
  });

  /* ---- composer ---- */
  const [composerOpen, setComposerOpen] = useState(false);
  const [composerText, setComposerText] = useState("");
  const [attachedPhoto, setAttachedPhoto] = useState(null);
  const [feelingSelected, setFeelingSelected] = useState(false);
  const [isPosting, setIsPosting] = useState(false);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  const openComposer = () => {
    setComposerOpen(true);
    setTimeout(() => textareaRef.current?.focus(), 0);
  };
  const closeComposer = () => setComposerOpen(false);
  // This page's post API currently requires both a caption and an image.
  const canPost = composerText.trim().length > 0 && attachedPhoto !== null;

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      e.target.value = "";
      return;
    }
    setAttachedPhoto({ name: file.name });
  };
  const removePhoto = () => {
    setAttachedPhoto(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Use the same localStorage key that your teammate's login code writes.
  // The keys below are common possibilities; confirm the exact key with your teammate.
  const getAuthToken = () => {
    return (
      localStorage.getItem("token") ||
      localStorage.getItem("userToken") ||
      localStorage.getItem("authToken") ||
      localStorage.getItem("accessToken")
    );
  };

  /* ---- feed / suggestions / trending / notifications ---- */
  const [posts, setPosts] = useState([]);

  const fetchPosts = async () => {
    const token = getAuthToken();

    if (!token) {
      console.warn("No login token found. Please log in before loading the feed.");
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/posts/feed", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.error || "Could not load posts.");
      }

      const receivedPosts = Array.isArray(data) ? data : (data.posts || []);
      setPosts(receivedPosts.map((post) => ({
        id: post._id || post.id,
        authorName:
          post.authorName ||
          post.user?.name ||
          post.author?.name ||
          "Student",
        authorDept:
          post.authorDept ||
          post.user?.department ||
          post.author?.department ||
          "",
        authorPhotoUrl:
          post.authorPhotoUrl ||
          post.user?.profilePhoto ||
          post.author?.profilePhoto ||
          "",
        caption: post.caption || "",
        imageUrl: post.imageUrl || post.image || post.photoUrl || "",
        likesCount: post.likesCount ?? post.likes?.length ?? 0,
        comments: post.comments || [],
      })));
    } catch (error) {
      console.error("Fetch posts error:", error);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handlePostSubmit = async () => {
    if (!canPost || isPosting) return;

    const token = getAuthToken();

    if (!token) {
      alert("Please log in first. No authentication token was found.");
      return;
    }

    const imageFile = fileInputRef.current?.files?.[0];

    if (!imageFile) {
      alert("Please select a photo.");
      return;
    }

    try {
      setIsPosting(true);

      const formData = new FormData();
      formData.append("caption", composerText.trim());
      formData.append("image", imageFile);
      formData.append("postType", "home");

      const response = await fetch("http://localhost:5000/api/posts/create", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.error || "Post could not be created.");
      }

      setComposerText("");
      setAttachedPhoto(null);
      setFeelingSelected(false);
      setComposerOpen(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      await fetchPosts();
      alert("Your post has been published!");
    } catch (error) {
      console.error("Create post error:", error);
      alert(error.message || "Something went wrong while posting.");
    } finally {
      setIsPosting(false);
    }
  };
  const [suggestedUsers] = useState([]); // { id, name, department, photoUrl, isFollowing }
  const [trending] = useState([]); // { tag, postCount }
  const [notifications] = useState([]); // { id, text, isRead }

  /* ---- like / comment UI state (client-side only, no persistence) ---- */
  const [likedPosts, setLikedPosts] = useState({});
  const [openComments, setOpenComments] = useState({});
  const toggleLike = (id) => setLikedPosts((p) => ({ ...p, [id]: !p[id] }));
  const toggleComments = (id) => setOpenComments((p) => ({ ...p, [id]: !p[id] }));

  /* ---- notification dropdown ---- */
  const [notifOpen, setNotifOpen] = useState(false);
  const notifWrapRef = useRef(null);
  useEffect(() => {
    function onDocClick(e) {
      if (notifWrapRef.current && !notifWrapRef.current.contains(e.target)) setNotifOpen(false);
    }
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, []);

  const userInitial = profile.name ? profile.name.charAt(0).toUpperCase() : "";

  return (
  <div className="swish-home" >
      <style>{SCOPED_CSS}</style>

      <nav className="navbar">
        <div className="nav-left">
          <div className="brand">
            {/* Same brand-mark as the original — place swish-logo-full.png in /public */}
            <img className="brand-mark" src="/Soft-Swish-Logo.png" alt="Swish — Connect, Share, Belong" />
          </div>

          <div className="nav-links">
            <button
              className={`nav-link${activeNav === "home" ? " active" : ""}`}
              onClick={() => setActiveNav("home")}
            >
              Home
            </button>
            <button
              className={`nav-link${activeNav === "explore" ? " active" : ""}`}
              onClick={() => setActiveNav("explore")}
            >
              Explore
            </button>
          </div>
        </div>

        <div className="nav-right">
          <button className="create-btn" onClick={openComposer}>
            + <span>Create Post</span>
          </button>

          <div className="notif-wrap" ref={notifWrapRef}>
            <button
              className="icon-btn"
              title="Notifications"
              aria-expanded={notifOpen}
              onClick={() => setNotifOpen((v) => !v)}
            >
              🔔
            </button>
            {notifOpen && (
              <div className="notif-dropdown">
                <p className="notif-title">Notifications</p>
                {notifications.length === 0 ? (
                  <div className="empty-state small">
                    <div className="empty-icon">🔔</div>
                    <p>No notifications yet.</p>
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className="notif-item"
                      style={{ padding: "8px 0", fontSize: 13, opacity: n.isRead ? 0.6 : 1 }}
                    >
                      {n.text}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          <div
            className="avatar"
            title="Your profile"
            style={profile.photoUrl ? { background: `url(${profile.photoUrl}) center/cover` } : undefined}
          >
            {!profile.photoUrl && userInitial}
          </div>
        </div>
      </nav>

      <div className="layout">
        {/* ============ LEFT SIDEBAR: PROFILE ============ */}
        <div className="col left-col">
          <div className="profile-card">
            <div className="profile-cover" />
            <div
              className="profile-photo"
              aria-label="Profile picture"
              style={profile.photoUrl ? { background: `url(${profile.photoUrl}) center/cover`, border: "none" } : undefined}
            />

            <p className={`profile-name${profile.name ? "" : " placeholder-text"}`}>{profile.name || "Your name"}</p>
            <p className={`profile-dept${profile.department ? "" : " placeholder-text"}`}>
              {profile.department || "Department / course"}
            </p>
            <p className={`profile-bio${profile.bio ? "" : " placeholder-text"}`}>
              {profile.bio || "Your bio will appear here."}
            </p>

            <div className="profile-stats">
              <div className="stat">
                <b>{profile.postsCount ?? "—"}</b>
                <span>Posts</span>
              </div>
              <div className="stat">
                <b>{profile.followersCount ?? "—"}</b>
                <span>Followers</span>
              </div>
              <div className="stat">
                <b>{profile.followingCount ?? "—"}</b>
                <span>Following</span>
              </div>
            </div>

            <button
              className="view-profile-btn"
              onClick={() => navigate("/profile")}
            >
              View Profile
            </button>

            <div className="mini-nav">
              <a href="#">Saved Posts</a>
              <a href="#">Your Activity</a>
              <a href="#">Settings</a>
            </div>
          </div>
        </div>

        {/* ============ CENTER: CREATE POST + FEED ============ */}
        <div className="col feed-col">
          {/* CREATE POST */}
          <div className="composer">
            <div className="composer-top">
              <div
                className="avatar composer-avatar"
                style={profile.photoUrl ? { background: `url(${profile.photoUrl}) center/cover` } : undefined}
              >
                {!profile.photoUrl && userInitial}
              </div>
              <button className="composer-input" onClick={openComposer}>
                What&apos;s on your mind?
              </button>
            </div>

            <div className={`composer-expand${composerOpen ? " open" : ""}`}>
              <textarea
                ref={textareaRef}
                className="composer-textarea"
                placeholder="Share something with campus..."
                value={composerText}
                onChange={(e) => setComposerText(e.target.value)}
              />

              {attachedPhoto && (
                <div className="composer-photo-preview">
                  <span>📷 {attachedPhoto.name}</span>
                  <button type="button" className="remove-photo" onClick={removePhoto}>
                    Remove
                  </button>
                </div>
              )}

              <div className="composer-actions">
                <div className="composer-tools">
                  <label className="tool-chip">
                    📷 Photo
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={handlePhotoChange}
                    />
                  </label>
                  <button
                    className={`tool-chip${feelingSelected ? " selected" : ""}`}
                    type="button"
                    onClick={() => setFeelingSelected((v) => !v)}
                  >
                    😊 Feeling
                  </button>
                </div>
                <button
                  type="button"
                  className={`post-submit${canPost ? " active" : ""}`}
                  disabled={!canPost || isPosting}
                  onClick={handlePostSubmit}
                >
                  {isPosting ? "Posting..." : "Post"}
                </button>
              </div>
            </div>
          </div>

          {/* FEED */}
          <div className="feed-label">Your feed</div>

          <div>
            {posts.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🗒️</div>
                <p className="empty-title">No posts yet</p>
                <p className="empty-sub">Posts from your campus will appear here.</p>
              </div>
            ) : (
              posts.map((post) => (
                <article key={post.id} className="post-card">
                  <div className="post-head">
                    <div
                      className="post-avatar"
                      style={post.authorPhotoUrl ? { background: `url(${post.authorPhotoUrl}) center/cover` } : undefined}
                    >
                      {!post.authorPhotoUrl && post.authorName ? post.authorName.charAt(0).toUpperCase() : ""}
                    </div>
                    <div className="post-meta">
                      <div className="post-name">{post.authorName}</div>
                      <div className="post-dept">{post.authorDept}</div>
                    </div>
                    <button className="post-more" title="More options">⋯</button>
                  </div>

                  {post.caption && <div className="post-caption">{post.caption}</div>}
                  {post.imageUrl && <img className="post-image" src={post.imageUrl} alt="Post" />}

                  <div className="post-footer">
                    <div className="post-likes">
                      ❤️ <span>{(post.likesCount ?? 0) + (likedPosts[post.id] ? 1 : 0)}</span> likes
                    </div>
                    <div className="post-actions">
                      <button
                        className={`action-btn${likedPosts[post.id] ? " liked" : ""}`}
                        onClick={() => toggleLike(post.id)}
                      >
                        <span className="heart">{likedPosts[post.id] ? "❤️" : "🤍"}</span> Like
                      </button>
                      <button className="action-btn" onClick={() => toggleComments(post.id)}>
                        💬 Comment
                      </button>
                    </div>
                  </div>

                  <div className={`comment-box${openComments[post.id] ? " open" : ""}`}>
                    <div className="existing-comments">
                      {(post.comments || []).map((c, i) => (
                        <div className="c" key={i}>
                          <b>{c.authorName}</b>
                          {c.text}
                        </div>
                      ))}
                    </div>
                    <div className="comment-input-row">
                      <input type="text" placeholder="Add a comment..." />
                      <button className="comment-send">Post</button>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>

        {/* ============ RIGHT SIDEBAR ============ */}
        <div className="col right-col">
          {/* SUGGESTED USERS */}
          <div className="side-card">
            <p className="side-title">Suggested For You</p>
            {suggestedUsers.length === 0 ? (
              <div className="empty-state small">
                <div className="empty-icon">🧑‍🤝‍🧑</div>
                <p>No suggestions right now.</p>
              </div>
            ) : (
              suggestedUsers.map((u) => (
                <div className="suggest-row" key={u.id}>
                  <div
                    className="s-avatar"
                    style={u.photoUrl ? { background: `url(${u.photoUrl}) center/cover` } : undefined}
                  >
                    {!u.photoUrl && u.name ? u.name.charAt(0).toUpperCase() : ""}
                  </div>
                  <div className="s-meta">
                    <div className="s-name">{u.name}</div>
                    <div className="s-sub">{u.department}</div>
                  </div>
                  <button className={`follow-btn${u.isFollowing ? " following" : ""}`}>
                    {u.isFollowing ? "Following" : "Follow"}
                  </button>
                </div>
              ))
            )}
          </div>

          {/* TRENDING */}
          <div className="side-card">
            <p className="side-title">🔥 Trending On Campus</p>
            {trending.length === 0 ? (
              <div className="empty-state small">
                <div className="empty-icon">📈</div>
                <p>Nothing trending yet.</p>
              </div>
            ) : (
              trending.map((t, i) => (
                <div className="trend-item" key={i}>
                  <span className="trend-tag">#{t.tag}</span>
                  <span className="trend-count">{t.postCount ?? ""}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
