import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ExploreSidebar from "./components/ExploreSidebar";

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
  background:#F7E4DA; border:1px solid var(--line); color:var(--violet); cursor:pointer;
  position:relative; transition: transform .15s ease, border-color .15s ease, background .15s ease;
  font-size:16px;
}
.swish-home .icon-btn:hover { transform: translateY(-1px); border-color:var(--violet); background:#F1D5C6; }
.swish-home .icon-btn .badge {
  position:absolute; top:-4px; right:-4px;
  min-width:18px; height:18px; padding:0 4px; border-radius:999px;
  background:var(--violet); color:#fff; font-size:10.5px; font-weight:700;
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
.swish-home .profile-hover-wrapper {
  position: relative;
  display: inline-flex;
  align-items: center;
  cursor: pointer;
}

.swish-home .profile-hover-card {
  display: none;
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  min-width: 160px;
  padding: 10px 14px;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 10px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  z-index: 100;
  white-space: nowrap;
}

.swish-home .profile-hover-card strong,
.swish-home .profile-hover-card span {
  display: block;
  font-size: 13px;
}

.swish-home .profile-hover-card span {
  color: var(--ink-soft);
  margin-top: 4px;
}

.swish-home .profile-hover-wrapper:hover .profile-hover-card {
  display: block;
}
/* ---------- LAYOUT ---------- */
.swish-home .layout {
  width: 100%;
  max-width: 1500px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 280px minmax(0, 1fr) 380px;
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
;.swish-home .profile-stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 6px;
  padding: 12px 2px;
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
  margin-bottom: 14px;
  align-items: center;
}

.swish-home .stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 4px;
  min-width: 0;
  width: 100%;
}

.swish-home .stat b {
  font-size: 15px;
  color: var(--ink-faint);
  font-weight: 600;
}

.swish-home .stat span {
  display: block;
  font-size: 10px;
  color: var(--ink-soft);
  text-transform: uppercase;
  letter-spacing: 0.03em;
  white-space: nowrap;
}
.swish-home .profile-stats .stat span { font-size:10px; letter-spacing:.02em; }
.swish-home .club-events-panel { min-width:0; }
.swish-home .club-events-heading { display:flex; justify-content:space-between; align-items:center; gap:12px; margin:0 0 18px; padding-bottom:14px; border-bottom:1px solid var(--line); }
.swish-home .club-events-eyebrow { margin:0 0 5px; color:var(--violet); font-size:10px; font-weight:800; letter-spacing:.1em; }
.swish-home .club-events-heading h2 { margin:0; font-size:25px; }
.swish-home .club-events-heading p:last-child { margin:4px 0 0; color:var(--ink-faint); font-size:12px; }
.swish-home .club-events-count { flex-shrink:0; border:1px solid var(--line); border-radius:999px; padding:7px 11px; font-size:11px; font-weight:700; }
.swish-home .club-events-list { display:grid; gap:14px; }
.swish-home .club-event-card { display:grid; grid-template-columns: minmax(145px, 34%) minmax(0,1fr); overflow:hidden; background:var(--card); border:1px solid var(--line); border-radius:14px; box-shadow:var(--shadow); }
.swish-home .club-event-cover { width:100%; height:100%; min-height:190px; max-height:250px; object-fit:cover; background:#E8B9A5; }
.swish-home .club-event-cover-placeholder { display:flex; align-items:center; justify-content:center; padding:16px; color:#fff; font-size:15px; font-weight:800; letter-spacing:.08em; text-align:center; }
.swish-home .club-event-content { padding:16px 18px; min-width:0; }
.swish-home .club-event-topline { display:flex; align-items:center; gap:8px; margin-bottom:9px; }
.swish-home .club-event-status,.swish-home .club-event-category { border-radius:999px; padding:4px 8px; font-size:10px; font-weight:750; }
.swish-home .club-event-status.upcoming { color:#276447; background:#E5F2E9; }
.swish-home .club-event-status.completed { color:#75625A; background:#F1E9E3; }
.swish-home .club-event-status.ongoing { color:#805018; background:#FFF0D6; }
.swish-home .club-event-category { color:var(--ink-soft); background:#F7EDE6; }
.swish-home .club-event-content h3 { margin:0 0 8px; font-size:19px; }
.swish-home .club-event-date,.swish-home .club-event-venue { margin:5px 0; color:var(--ink-soft); font-size:12px; }
.swish-home .club-event-description { margin:10px 0; color:var(--ink-faint); font-size:12px; line-height:1.55; white-space:pre-wrap; }
.swish-home .club-event-owner { display:block; margin-top:10px; color:var(--ink-faint); font-size:10px; font-weight:650; }
.swish-home .club-event-highlights { display:flex; flex-wrap:wrap; gap:5px; margin:8px 0; }
.swish-home .club-event-highlights span { padding:4px 7px; border:1px solid var(--line); border-radius:999px; background:#F7EDE6; color:var(--ink-soft); font-size:10px; }
.swish-home .club-event-link { display:inline-block; margin:8px 8px 0 0; color:var(--violet); font-size:11px; font-weight:750; }
.swish-home .club-event-register { display:inline-flex; justify-content:center; margin-top:8px; padding:8px 12px; border-radius:8px; background:var(--violet); color:#fff; font-size:11px; font-weight:750; }
@media (max-width:650px) { .swish-home .club-event-card { grid-template-columns:1fr; } .swish-home .club-event-cover { height:170px; min-height:170px; } }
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
.swish-home .feed-top-actions { display:flex; justify-content:flex-end; margin:0 0 12px; }
.swish-home .create-post-trigger { border:0; border-radius:999px; background:var(--violet); color:#fff; padding:10px 18px; font:inherit; font-size:13px; font-weight:750; cursor:pointer; }
.swish-home .composer-heading { flex:1; font-weight:750; color:var(--ink); font-size:14px; }
.swish-home .composer-cancel { border:0; background:transparent; color:var(--ink-soft); font:inherit; font-size:12px; cursor:pointer; }
.swish-home .add-attachment-button { width:36px; height:36px; display:grid; place-items:center; border:1px solid var(--line); border-radius:50%; background:var(--paper); color:var(--ink); font-size:25px; line-height:1; cursor:pointer; }
.swish-home .post-documents { display:flex; flex-wrap:wrap; gap:7px; margin:10px 0; }
.swish-home .post-documents a { display:inline-flex; align-items:center; gap:6px; border:1px solid var(--line); border-radius:9px; padding:8px 11px; background:var(--paper); color:var(--ink); text-decoration:none; font-size:12px; }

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
.swish-home .post-menu-wrap {
  position: relative;
  margin-left: auto;
}

.swish-home .post-menu-dropdown {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  min-width: 150px;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 10px;
  box-shadow: var(--shadow);
  padding: 6px;
  z-index: 20;
}

.swish-home .post-menu-dropdown button {
  width: 100%;
  border: none;
  background: none;
  color: #b42318;
  text-align: left;
  padding: 9px 10px;
  border-radius: 7px;
  cursor: pointer;
  font-weight: 600;
}

.swish-home .post-menu-dropdown button:hover {
  background: var(--paper);
}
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
.swish-home .empty-icon { font-size:30px; margin-bottom:12px; opacity:.55; color:var(--violet); }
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
/* Multiple image post collage */
.swish-home .post-images {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 4px;
  width: 100%;
  overflow: hidden;
  border-radius: 10px;
}

.swish-home .post-image-wrapper {
  position: relative;
  min-width: 0;
  overflow: hidden;
  background: #f0e8e2;
}

.swish-home .post-image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* One image */
.swish-home .post-images-1 .post-image-wrapper {
  aspect-ratio: 16 / 9;
}

/* Two images */
.swish-home .post-images-2 .post-image-wrapper {
  aspect-ratio: 1 / 1;
}

/* Three images */
.swish-home .post-images-3 {
  grid-template-rows: repeat(2, 150px);
}

.swish-home .post-images-3 .post-image-wrapper:first-child {
  grid-row: span 2;
}

/* Four or more images */
.swish-home .post-images-4 {
  grid-template-rows: repeat(2, 150px);
}

/* +N overlay */
.swish-home .more-images-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.55);
  color: white;
  font-size: 30px;
  font-weight: 600;
}

/* Full-screen image preview */
.swish-home .image-preview-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: rgba(0, 0, 0, 0.88);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 30px;
}

.swish-home .image-preview-full {
  max-width: 90%;
  max-height: 90vh;
  object-fit: contain;
  border-radius: 8px;
}

.swish-home .image-preview-close {
  position: absolute;
  top: 20px;
  right: 30px;
  background: transparent;
  border: none;
  color: white;
  font-size: 38px;
  cursor: pointer;
  z-index: 10000;
}

/* Image preview navigation */
.swish-home .image-preview-nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 48px;
  height: 48px;
  border: none;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.85);
  color: #333;
  font-size: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 10001;
  transition: background 0.2s ease;
}

.swish-home .image-preview-nav:hover {
  background: white;
}

.swish-home .image-preview-nav.prev {
  left: 25px;
}

.swish-home .image-preview-nav.next {
  right: 25px;
}

@media (max-width: 600px) {
  .swish-home .image-preview-nav.prev {
    left: 8px;
  }

  .swish-home .image-preview-nav.next {
    right: 8px;
  }

  .swish-home .image-preview-nav {
    width: 38px;
    height: 38px;
    font-size: 28px;
  }
}

.swish-home .report-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(35, 25, 20, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.swish-home .report-modal {
  width: 100%;
  max-width: 420px;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 14px;
  padding: 24px;
  box-shadow: var(--shadow);
}

.swish-home .report-modal select {
  width: 100%;
  padding: 11px;
  margin-top: 14px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: white;
  color: var(--ink);
}

.swish-home .report-modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}

.swish-home .report-modal-actions button {
  padding: 9px 14px;
  border: 1px solid var(--line);
  border-radius: 8px;
  cursor: pointer;
  background: var(--paper);
  color: var(--ink);
  font-size: 14px;
  font-weight: 500;
  min-width: 100px;
}

.swish-home .report-modal-actions button[type="submit"] {
  display: inline-flex !important;
  align-items: center;
  justify-content: center;
  background: #A9604B !important;
  color: #FFFFFF !important;
  border: 1px solid #A9604B;
  min-width: 120px;
  min-height: 40px;
  padding: 9px 14px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}

.swish-home .report-modal-actions button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.swish-home .comment-item {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  position: relative;
}

.swish-home .comment-menu-wrap {
  position: relative;
  flex-shrink: 0;
}

.swish-home .comment-more {
  border: none;
  background: transparent;
  color: var(--ink-soft);
  cursor: pointer;
  font-size: 17px;
  padding: 0 5px;
}

.swish-home .comment-menu-dropdown {
  position: absolute;
  right: 0;
  top: 100%;
  z-index: 30;
  min-width: 140px;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 9px;
  box-shadow: var(--shadow);
  padding: 5px;
}

.swish-home .comment-menu-dropdown button {
  width: 100%;
  border: 0;
  background: none;
  color: var(--ink);
  text-align: left;
  padding: 8px;
  border-radius: 6px;
  cursor: pointer;
}

.swish-home .comment-menu-dropdown button:hover {
  background: var(--paper);
}

.swish-home .follow-stat {
  border: none;
  background: transparent;
  font-family: inherit;
  cursor: pointer;
  padding: 0;
}

.swish-home .follow-stat:hover b,
.swish-home .follow-stat:hover span {
  color: var(--violet);
}


.swish-home .follow-list-overlay {
  position: fixed;
  inset: 0;
  z-index: 2000;
  background: rgba(35, 25, 20, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.swish-home .follow-list-modal {
  width: 100%;
  max-width: 420px;
  max-height: 75vh;
  overflow-y: auto;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 14px;
  padding: 18px;
  box-shadow: var(--shadow);
}

.swish-home .follow-list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid var(--line);
  margin-bottom: 12px;
}

.swish-home .follow-list-header button {
  border: none;
  background: transparent;
  font-size: 25px;
  cursor: pointer;
  color: var(--ink);
}

.swish-home .follow-list-row {
  padding: 10px 0;
  border-bottom: 1px solid var(--line);
}

.swish-home .follow-list-person {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  text-align: left;
  border: none;
  background: transparent;
  cursor: pointer;
  color: var(--ink);
}

.swish-home .follow-list-person small {
  display: block;
  color: var(--ink-soft);
  margin-top: 3px;
}

.swish-home .follow-list-avatar {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  flex-shrink: 0;
  background-color: var(--yellow);
  background-size: cover;
  background-position: center;
  display: flex;
  justify-content: center;
  align-items: center;
  font-weight: 700;
}

.swish-home .clickable-profile {
  cursor: pointer;
}

.swish-home button.s-name {
  border: none;
  background: transparent;
  padding: 0;
  font-family: inherit;
  text-align: left;
  color: var(--ink);
  font-weight: 700;
}

.swish-home .clickable-profile:hover {
  opacity: 0.8;
}

.swish-home button.post-name {
  border: none;
  background: transparent;
  padding: 0;
  font-family: inherit;
  font-size: 14.5px;
  font-weight: 700;
  color: var(--ink);
  text-align: left;
  cursor: pointer;
}

.swish-home button.post-avatar {
  padding: 0;
  border: none;
  cursor: pointer;
}

.swish-home .composer-mode-switch { display:flex; gap:7px; margin:10px 0; }
.swish-home .composer-mode-switch button { border:1px solid var(--line); border-radius:18px; padding:7px 12px; background:var(--card); color:var(--ink-soft); font:inherit; font-size:12px; cursor:pointer; }
.swish-home .composer-mode-switch button.active { background:var(--ink); color:#fff; border-color:var(--ink); }
.swish-home .composer-event-form { display:grid; grid-template-columns:1fr 1fr; gap:8px; margin:10px 0; }
.swish-home .composer-event-form input,.swish-home .composer-event-form select,.swish-home .composer-event-form textarea { box-sizing:border-box; width:100%; min-width:0; border:1px solid var(--line); border-radius:8px; padding:9px; background:var(--card); color:var(--ink); font:inherit; font-size:12px; }
.swish-home .composer-event-form textarea { grid-column:1/-1; min-height:76px; resize:vertical; }
.swish-home .composer-event-form label { display:flex; align-items:center; gap:7px; color:var(--ink-soft); font-size:11px; }

.swish-home .memories-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
  align-items: start;
}

.swish-home .memories-title {
  margin: 0 0 24px;
  font-size: 28px;
  font-weight: 600;
  color: var(--ink);
}

.swish-home .memories-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px;
}

.swish-home .memory-card {
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 14px;
  overflow: hidden;
  min-width: 0;
}

.swish-home .memory-image {
  width: 100%;
  aspect-ratio: 16 / 10;
  object-fit: cover;
  display: block;
}

.swish-home .memory-caption {
  padding: 14px 16px;
  color: var(--ink);
  overflow-wrap: anywhere;
}

@media (max-width: 850px) {
  .swish-home .memories-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .swish-home .memories-view {
    width: calc(100% - 48px);
    padding: 24px 0;
  }
}

@media (max-width: 550px) {
  .swish-home .memories-grid {
    grid-template-columns: 1fr;
  }

  .swish-home .memories-view {
    width: calc(100% - 32px);
    padding: 16px 0;
  }
}

.swish-home .memories-view {
  width: 90% !important;
  max-width: 1050px !important;
  margin: 0 auto !important;
  padding: 30px 0 !important;
  box-sizing: border-box !important;
}

.swish-home .memories-grid {
  display: grid !important;
  grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
  gap: 18px !important;
  align-items: start !important;
}

.swish-home .memory-card {
  width: 100% !important;
  min-width: 0 !important;
  border-radius: 12px !important;
  overflow: hidden !important;
}

.swish-home .memory-image {
  width: 100% !important;
  aspect-ratio: 16 / 10 !important;
  object-fit: cover !important;
}

@media (max-width: 850px) {
  .swish-home .memories-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
  }
}

@media (max-width: 550px) {
  .swish-home .memories-grid {
    grid-template-columns: 1fr !important;
  }
}
  .swish-home .memory-image-wrapper {
  position: relative;
  cursor: pointer;
  overflow: hidden;
}

.swish-home .memory-more-images {
  position: absolute;
  right: 10px;
  bottom: 10px;
  background: rgba(0, 0, 0, 0.65);
  color: white;
  padding: 6px 10px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 600;
}

.swish-home .memory-date {
  padding: 0 16px 14px;
  font-size: 12px;
  color: #88756b;
}
.swish-home .memory-documents {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 0 16px 14px;
}

.swish-home .memory-documents a {
  max-width: 100%;
  padding: 7px 10px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--paper);
  color: var(--ink);
  font-size: 12px;
  text-decoration: none;
  overflow-wrap: anywhere;
}
.swish-home .memory-card {
  position: relative;
}

.swish-home .memory-menu {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 2;
}

.swish-home .memory-menu-button {
  width: 34px;
  height: 34px;
  border: 1px solid var(--line);
  border-radius: 50%;
  background: var(--card);
  color: var(--ink);
  font-size: 22px;
  cursor: pointer;
}

.swish-home .memory-menu-dropdown {
  position: absolute;
  top: 40px;
  right: 0;
  min-width: 120px;
  padding: 5px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--card);
}

.swish-home .memory-menu-dropdown button {
  width: 100%;
  padding: 8px 10px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: #c0392b;
  text-align: left;
  cursor: pointer;
}

.swish-home .memory-menu-dropdown button:hover {
  background: var(--paper);
}

.swish-home .memory-menu-dropdown .memory-edit-button {
  color: var(--ink);
}

.swish-home .memory-edit-area {
  padding: 14px 16px;
}

.swish-home .memory-edit-area textarea {
  width: 100%;
  min-height: 75px;
  padding: 10px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--paper);
  color: var(--ink);
  font: inherit;
  resize: vertical;
  box-sizing: border-box;
}

.swish-home .memory-edit-actions {
  display: flex;
  gap: 8px;
  margin-top: 10px;
}

.swish-home .memory-edit-actions button {
  padding: 6px 14px;
  border: 1px solid var(--line);
  border-radius: 6px;
  cursor: pointer;
  background: var(--paper);
  color: var(--ink);
  font: inherit;
  font-size: 13px;
}

.swish-home .memory-edit-actions button:first-child {
  background: #a9604b;
  color: white;
  border-color: #a9604b;
}

.swish-home .activity-layout {
  grid-template-columns: 280px minmax(0, 1fr);
}

.swish-home .activity-layout .right-col {
  display: none;
}

.swish-home .activity-panel {
  background: #fffdfb;
  border: 1px solid #eadbcf;
  border-radius: 16px;
  padding: 24px;
}

.swish-home .activity-panel h2 {
  margin: 0 0 20px;
  font-size: 24px;
  color: #3b2a24;
}

.swish-home .activity-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 20px;
}

.swish-home .activity-filters button {
  border: 1px solid #eadbcf;
  background: transparent;
  color: #5a463d;
  border-radius: 20px;
  padding: 7px 13px;
  cursor: pointer;
}

.swish-home .activity-filters button.active {
  background: #a9604b;
  border-color: #a9604b;
  color: white;
}

.swish-home .activity-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.swish-home .activity-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border: 1px solid #eadbcf;
  border-radius: 12px;
}

.swish-home .activity-card p {
  margin: 5px 0 0;
  color: #75625a;
  font-size: 13px;
}

.swish-home .activity-card .activity-comment-text {
  font-size: 14px;
  color: #5a463d;
  margin: 6px 0;
  line-height: 1.5;
}

.swish-home .activity-card span {
  font-size: 24px;
  color: #a9604b;
}

@media (max-width: 980px) {
  .swish-home .activity-layout {
    grid-template-columns: 1fr;
  }
}
.swish-home .activity-post-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.swish-home .activity-post-modal {
  position: relative;
  width: min(100%, 480px);
  max-height: 80vh;
  overflow-y: auto;
  background: #fffdfb;
  border-radius: 16px;
  padding: 24px;
}

.swish-home .activity-post-close {
  position: absolute;
  top: 12px;
  right: 15px;
  border: none;
  background: transparent;
  font-size: 26px;
  cursor: pointer;
}

.swish-home .activity-post-author {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 15px;
}

.swish-home .activity-post-author img {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
}

.swish-home .activity-post-image {
  display: block;
  width: 100%;
  max-height: 400px;
  object-fit: contain;
  border-radius: 10px;
  margin-top: 12px;
}
`;

function BellIcon({ className = "h-5 w-5", style }) {
  return (
    <svg
      className={className}
      style={{ width: 18, height: 18, display: "block", ...style }}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 2.75a6.25 6.25 0 0 0-6.25 6.25v2.45c0 .7-.22 1.38-.63 1.95l-1.26 1.76A1.25 1.25 0 0 0 4.87 17.2h14.26a1.25 1.25 0 0 0 1.01-2.04l-1.26-1.76a3.35 3.35 0 0 1-.63-1.95V9A6.25 6.25 0 0 0 12 2.75Zm0 18.5a2.75 2.75 0 0 0 2.6-1.85H9.4A2.75 2.75 0 0 0 12 21.25Z" />
    </svg>
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  /* ---- nav ---- */
  const [activeNav, setActiveNav] = useState(() => {
    const savedView = localStorage.getItem("swishActiveView");

    return ["home", "memories", "saved", "activity", "events"].includes(savedView)
      ? savedView
      : "home";
  });

  /* ---- current user / profile (fill in from your auth/session + API later) ---- */
  const [profile, setProfile] = useState({
    name: "",
    username: "",
    department: "",
    bio: "",
    photoUrl: "",
    postsCount: null,
    followersCount: null,
    followingCount: null,
    eventsCount: 0,
  });

  /* ---- composer ---- */
  const [composerOpen, setComposerOpen] = useState(false);
  const [composerText, setComposerText] = useState("");
  const [attachedPhoto, setAttachedPhoto] = useState(null);
  const [attachedDocuments, setAttachedDocuments] = useState([]);
  const [composerMode, setComposerMode] = useState("post");
  const [adminClubs, setAdminClubs] = useState([]);
  const [clubEvents, setClubEvents] = useState([]);
  const [clubEventsLoading, setClubEventsLoading] = useState(false);
  const [clubEventsError, setClubEventsError] = useState("");
  const [eventDraft, setEventDraft] = useState({ title: "", category: "Event", description: "", venue: "", startAt: "", endAt: "", registrationUrl: "", registrationLabel: "Register now", capacity: "", highlights: "", cover: null, rulebook: null });
  const [eventPublishing, setEventPublishing] = useState(false);
  const [isPosting, setIsPosting] = useState(false);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [currentUserId, setCurrentUserId] = useState("");
  const [showFollowList, setShowFollowList] = useState(false);
  const [followListType, setFollowListType] = useState("followers");
  const [followListUsers, setFollowListUsers] = useState([]);
  const [followListLoading, setFollowListLoading] = useState(false);
  const [openPostMenu, setOpenPostMenu] = useState(null);
  const [editingPostId, setEditingPostId] = useState(null);
  const [editingCaption, setEditingCaption] = useState("");
  const [deletingPostId, setDeletingPostId] = useState(null);
  const [reportPostId, setReportPostId] = useState(null);
  const [reportReason, setReportReason] = useState("");
  const [customReportReason, setCustomReportReason] = useState("");
  const [customCommentReportReason, setCustomCommentReportReason] = useState("");
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [savedPostIds, setSavedPostIds] = useState([]);
  const [savedPosts, setSavedPosts] = useState([]);
  const [showSavedPosts, setShowSavedPosts] = useState(
    () => localStorage.getItem("swishActiveView") === "saved"
  );
  const [commentInputs, setCommentInputs] = useState({});
  const [loadingComments, setLoadingComments] = useState({});
  const [submittingComments, setSubmittingComments] = useState({});
  const [openCommentMenu, setOpenCommentMenu] = useState(null);
  const [reportCommentId, setReportCommentId] = useState(null);
  const [commentReportReason, setCommentReportReason] = useState("");
  const [commentReportSubmitting, setCommentReportSubmitting] = useState(false);
  const [activities, setActivities] = useState([]);
  const [activityLoading, setActivityLoading] = useState(false);
  const [activityFilter, setActivityFilter] = useState("all");
  const [activityError, setActivityError] = useState("");
  const [activityPost, setActivityPost] = useState(null);
  const [activityPostLoading, setActivityPostLoading] = useState(false);
  const [activityPostError, setActivityPostError] = useState("");
  const [showActivityPost, setShowActivityPost] = useState(false);

  const openComposer = () => {
    setShowSavedPosts(false);
    setActiveNav("home");
    localStorage.setItem("swishActiveView", "home");

    setComposerOpen(true);
    setTimeout(() => textareaRef.current?.focus(), 0);
  };
  const closeComposer = () => setComposerOpen(false);
  const canPost = composerText.trim().length > 0;

  const handleAttachmentChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const images = files.filter((file) => ["image/jpeg", "image/png", "image/webp"].includes(file.type));
    const documents = files.filter((file) => file.type === "application/pdf");
    if (images.length + documents.length !== files.length) { alert("Add JPG, PNG, WEBP images or PDF documents only."); e.target.value = ""; return; }
    if (images.length > 10) { alert("You can upload a maximum of 10 images."); e.target.value = ""; return; }
    if (documents.length > 5) { alert("You can upload a maximum of 5 PDF documents."); e.target.value = ""; return; }
    if (documents.some((file) => file.size > 10 * 1024 * 1024)) { alert("Each PDF must be 10 MB or smaller."); e.target.value = ""; return; }
    setAttachedPhoto(images.length ? images : null);
    setAttachedDocuments(documents);
  };
  const removePhoto = () => {
    setAttachedPhoto(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const getAuthToken = () => {
    return (
      localStorage.getItem("token") ||
      sessionStorage.getItem("token")
    );
  };

  const normalizePost = (post) => {
    const rawImages = Array.isArray(post.images) ? post.images : [];
    const images = rawImages
      .map((image) => (typeof image === "string" ? image : image?.imageUrl || image?.url || image?.secure_url || ""))
      .filter((url) => url && typeof url === "string");

    if (images.length === 0 && post.imageUrl) {
      images.push(post.imageUrl);
    }

    const author = post.userId || {};

    return {
      id: String(post._id || post.id || ""),
      authorId: String(author._id || author.id || ""),
      authorName: author.fullName || "Student",
      authorDept: [
        author.college?.name,
        author.department,
        author.role?.toLowerCase() === "faculty" ? author.designation : author.programme,
      ].filter(Boolean).join(" | "),
      authorPhotoUrl: author.photoUrl || "",
      caption: post.caption || "",
      images,
      documents: Array.isArray(post.documents) ? post.documents : [],
      createdAt: post.createdAt,
      editedAt: post.editedAt,
      likesCount: post.likesCount ?? 0,
      comments: [],
    };
  };

  useEffect(() => {
    const fetchProfile = async () => {
      const token = getAuthToken();
      if (!token) return;

      try {
        const response = await fetch("http://localhost:5000/api/profile/home-card", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Could not load profile.");

        const user = data.profile || data.user || data;
        setCurrentUserId(user._id || user.id || "");
        setProfile((prev) => ({
          ...prev,
          name: user.fullName || "",
          username: user.username || "",
          role: user.role || "",
          department: user.department || user.programme || "",
          bio: user.bio || "",
          photoUrl: user.photoUrl || "",
        }));

        const userId = user._id || user.id;
        const countsResponse = await fetch(`http://localhost:5000/api/posts/profile-counts/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const countsData = await countsResponse.json();
        if (!countsResponse.ok) throw new Error(countsData.message || "Could not load profile counts.");

        setProfile((prev) => ({
          ...prev,
          postsCount: countsData.posts ?? 0,
          followersCount: countsData.followers ?? 0,
          followingCount: countsData.following ?? 0,
        }));

        if (user.role === "club") {
          const eventsResponse = await fetch("http://localhost:5000/api/explore/my-events", {
            headers: { Authorization: `Bearer ${token}` },
          });
          const eventsData = await eventsResponse.json();
          if (!eventsResponse.ok) {
            throw new Error(eventsData.message || "Could not load club events.");
          }
          setClubEvents(Array.isArray(eventsData.events) ? eventsData.events : []);
          setProfile((prev) => ({ ...prev, eventsCount: eventsData.eventCount ?? 0 }));
        }
      } catch (error) {
        console.error("Fetch profile error:", error);
      }
    };

    fetchProfile();
  }, []);

  const fetchClubEvents = async () => {
    const token = getAuthToken();
    if (!token || profile.role !== "club") return;

    try {
      setClubEventsLoading(true);
      setClubEventsError("");
      const response = await fetch("http://localhost:5000/api/explore/my-events", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not load club events.");
      setClubEvents(Array.isArray(data.events) ? data.events : []);
      setProfile((prev) => ({ ...prev, eventsCount: data.eventCount ?? 0 }));
    } catch (error) {
      setClubEventsError(error.message || "Unable to load events.");
    } finally {
      setClubEventsLoading(false);
    }
  };

  const openClubEvents = () => {
    setShowSavedPosts(false);
    setComposerOpen(false);
    setActiveNav("events");
    localStorage.setItem("swishActiveView", "events");
    fetchClubEvents();
  };

  const [posts, setPosts] = useState([]);

  const fetchPosts = async () => {
    const token = getAuthToken();
    if (!token) return;

    try {
      const response = await fetch("http://localhost:5000/api/posts/feed", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not load posts.");

      const receivedPosts = Array.isArray(data) ? data : data.posts || [];
      const mappedPosts = receivedPosts.map(normalizePost).filter((post) => post.id);
      setPosts(mappedPosts);

      const likeStatuses = await Promise.all(
        mappedPosts.map(async (post) => {
          try {
            const likeResponse = await fetch(`http://localhost:5000/api/likes/${post.id}/status`, {
              headers: { Authorization: `Bearer ${token}` },
            });
            if (!likeResponse.ok) return [post.id, false];
            const result = await likeResponse.json();
            return [post.id, Boolean(result.liked)];
          } catch {
            return [post.id, false];
          }
        })
      );

      setLikedPosts(Object.fromEntries(likeStatuses));
    } catch (error) {
      console.error("Fetch posts error:", error);
    }
  };

  const fetchProfileCounts = async () => {
    const token = getAuthToken();
    if (!token || !currentUserId) return;

    try {
      const response = await fetch(`http://localhost:5000/api/posts/profile-counts/${currentUserId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not refresh profile counts.");

      setProfile((prev) => ({
        ...prev,
        postsCount: data.posts ?? 0,
        followersCount: data.followers ?? 0,
        followingCount: data.following ?? 0,
      }));
    } catch (error) {
      console.error("Profile count error:", error);
    }
  };

  const openFollowList = async (type) => {
    const token = getAuthToken();
    if (!token || !currentUserId) {
      alert("Unable to load your followers or following.");
      return;
    }

    try {
      setFollowListType(type);
      setShowFollowList(true);
      setFollowListLoading(true);
      setFollowListUsers([]);

      const response = await fetch(`http://localhost:5000/api/follows/${currentUserId}/${type}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to load users.");

      const users = type === "followers" ? data.followers || [] : data.following || [];
      setFollowListUsers(
        users.map((user) => ({
          id: user._id || user.id,
          name: user.fullName || "Student",
          username: user.username || "",
          department: user.department || user.programme || "",
          photoUrl: user.photoUrl || "",
        }))
      );
    } catch (error) {
      alert(error.message);
    } finally {
      setFollowListLoading(false);
    }
  };

  const toggleFollow = async (userId) => {
    const token = getAuthToken();
    if (!token) return alert("Please log in again.");

    const user = suggestedUsers.find((u) => String(u.id) === String(userId));
    if (!user) return;

    try {
      setFollowLoading((prev) => ({ ...prev, [userId]: true }));
      const response = await fetch(`http://localhost:5000/api/follows/${userId}`, {
        method: user.isFollowing ? "DELETE" : "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not update follow status.");

      setSuggestedUsers((prev) =>
        prev.map((u) => (String(u.id) === String(userId) ? { ...u, isFollowing: !u.isFollowing } : u))
      );
      await fetchProfileCounts();
    } catch (error) {
      alert(error.message);
    } finally {
      setFollowLoading((prev) => ({ ...prev, [userId]: false }));
    }
  };

  const fetchSuggestedUsers = async () => {
    const token = getAuthToken();
    if (!token) return;

    try {
      setLoadingSuggestions(true);
      const response = await fetch("http://localhost:5000/api/follows/suggested/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not load suggestions.");

      setSuggestedUsers(
        (data.users || []).map((user) => ({
          id: user._id || user.id,
          name: user.fullName || user.username || "Swish user",
          username: user.username || "",
          role: user.role || "student",
          department:
            user.role === "club"
              ? "Club / Organization"
              : user.role === "faculty"
                ? user.designation || user.department || "Faculty"
                : user.role === "admin"
                  ? "Admin"
                  : user.department || user.programme || "Student",
          photoUrl: user.photoUrl || "",
          isFollowing: Boolean(user.isFollowing),
          followsYou: Boolean(user.followsYou),
        }))
      );
    } catch (error) {
      console.error("Fetch suggestions error:", error);
    } finally {
      setLoadingSuggestions(false);
    }
  };

  const saveEditedPost = async (postId) => {
    if (!editingCaption.trim()) return alert("Please enter a caption.");
    const token = getAuthToken();
    if (!token) return alert("Please log in again.");

    try {
      const response = await fetch(`http://localhost:5000/api/posts/${postId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ caption: editingCaption }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not update post.");

      const updateCaption = (post) =>
        String(post.id) === String(postId) ? { ...post, caption: data.post.caption, editedAt: data.post.editedAt } : post;

      setPosts((prev) => prev.map(updateCaption));
      setSavedPosts((prev) => prev.map(updateCaption));
      setEditingPostId(null);
      setEditingCaption("");
      setOpenPostMenu(null);
    } catch (error) {
      alert(error.message);
    }
  };

  const deletePost = async (postId) => {
    if (!window.confirm("Are you sure you want to delete this post?")) return;
    const token = getAuthToken();
    if (!token) return alert("Please log in again.");

    try {
      setDeletingPostId(postId);
      const response = await fetch(`http://localhost:5000/api/posts/${postId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not delete post.");

      setPosts((prev) => prev.filter((post) => String(post.id) !== String(postId)));
      setSavedPosts((prev) => prev.filter((post) => String(post.id) !== String(postId)));
      setSavedPostIds((prev) => prev.filter((id) => String(id) !== String(postId)));
      setOpenPostMenu(null);
      await fetchProfileCounts();
      alert("Post deleted successfully!");
    } catch (error) {
      alert(error.message);
    } finally {
      setDeletingPostId(null);
    }
  };

  const openActivityPost = async (postId) => {
    setShowActivityPost(true);
    setActivityPost(null);
    setActivityPostError("");
    setActivityPostLoading(true);

    try {
      const token = getAuthToken();
      const response = await fetch(`http://localhost:5000/api/posts/${postId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Post unavailable.");
      setActivityPost(data.post);
    } catch (error) {
      setActivityPostError(error.message);
    } finally {
      setActivityPostLoading(false);
    }
  };

  const fetchActivities = async () => {
    const token = getAuthToken();
    if (!token) return;

    try {
      setActivityLoading(true);
      setActivityError("");
      const response = await fetch("http://localhost:5000/api/activities", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to fetch activities.");
      setActivities(Array.isArray(data.activities) ? data.activities : []);
    } catch (error) {
      setActivityError(error.message);
    } finally {
      setActivityLoading(false);
    }
  };

  useEffect(() => {
    if (activeNav === "activity") fetchActivities();
  }, [activeNav]);

  const activityGroups = {
    all: [],
    posts: ["CREATE_POST", "EDIT_POST", "DELETE_POST"],
    likes: ["LIKE_POST", "UNLIKE_POST"],
    comments: ["ADD_COMMENT", "DELETE_COMMENT"],
    saved: ["SAVE_POST", "UNSAVE_POST"],
    follows: ["FOLLOW_USER", "UNFOLLOW_USER"],
    reports: ["REPORT_POST", "REPORT_COMMENT"],
  };

  const activityLabels = {
    CREATE_POST: "You created a post",
    EDIT_POST: "You edited a post",
    DELETE_POST: "You deleted a post",
    LIKE_POST: "You liked a post",
    UNLIKE_POST: "You unliked a post",
    ADD_COMMENT: "You added a comment",
    DELETE_COMMENT: "You deleted a comment",
    SAVE_POST: "You saved a post",
    UNSAVE_POST: "You unsaved a post",
    FOLLOW_USER: "You followed",
    UNFOLLOW_USER: "You unfollowed",
    REPORT_POST: "You reported a post",
    REPORT_COMMENT: "You reported a comment",
  };

  const filteredActivities =
    activityFilter === "all"
      ? activities
      : activities.filter((activity) => (activityGroups[activityFilter] || []).includes(activity.action));

  const fetchSavedPosts = async () => {
    const token = getAuthToken();
    if (!token) return;

    try {
      const response = await fetch("http://localhost:5000/api/posts/saved", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to fetch saved posts.");

      const mappedPosts = (Array.isArray(data.posts) ? data.posts : []).map(normalizePost).filter((post) => post.id);
      setSavedPosts(mappedPosts);
      setSavedPostIds(mappedPosts.map((post) => post.id));
    } catch (error) {
      console.error("Fetch saved posts error:", error);
    }
  };

  useEffect(() => {
    if (showSavedPosts) setActiveNav("saved");
    fetchPosts();
    fetchSavedPosts();
    fetchSuggestedUsers();
  }, []);

  const toggleSavePost = async (postId) => {
    const token = getAuthToken();
    if (!token) return alert("Please log in again.");

    const normalizedId = String(postId);
    const isSaved = savedPostIds.some((id) => String(id) === normalizedId);

    try {
      const response = await fetch(`http://localhost:5000/api/posts/${normalizedId}/save`, {
        method: isSaved ? "DELETE" : "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to update saved post.");

      if (isSaved) {
        setSavedPostIds((prev) => prev.filter((id) => String(id) !== normalizedId));
        setSavedPosts((prev) => prev.filter((post) => String(post.id) !== normalizedId));
      } else {
        await fetchSavedPosts();
      }
      setOpenPostMenu(null);
    } catch (error) {
      alert(error.message);
    }
  };

  const submitPostReport = async () => {
    const finalReason = reportReason === "Other" ? customReportReason.trim() : reportReason;
    if (!finalReason.trim()) return alert("Please enter or select a reason for reporting.");
    const token = getAuthToken();
    if (!token) return alert("Please log in again.");

    try {
      setReportSubmitting(true);
      const response = await fetch("http://localhost:5000/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ targetType: "post", targetId: reportPostId, reason: finalReason }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to report post.");

      alert("Post reported successfully.");
      setReportPostId(null);
      setReportReason("");
      setCustomReportReason("");
      setOpenPostMenu(null);
    } catch (error) {
      alert(error.message);
    } finally {
      setReportSubmitting(false);
    }
  };

  const submitCommentReport = async () => {
    if (!commentReportReason.trim()) return alert("Please select a reason for reporting.");
    const token = getAuthToken();
    if (!token) return alert("Please log in again.");

    try {
      setCommentReportSubmitting(true);
      const response = await fetch("http://localhost:5000/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ targetType: "comment", targetId: reportCommentId, reason: commentReportReason }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to report comment.");

      alert("Comment reported successfully.");
      setReportCommentId(null);
      setCommentReportReason("");
      setCustomCommentReportReason("");
      setOpenCommentMenu(null);
    } catch (error) {
      alert(error.message);
    } finally {
      setCommentReportSubmitting(false);
    }
  };

  const fetchComments = async (postId) => {
    const token = getAuthToken();
    if (!token) return;

    try {
      setLoadingComments((prev) => ({ ...prev, [postId]: true }));
      const response = await fetch(`http://localhost:5000/api/comments/${postId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to load comments");

      const updateComments = (previousPosts) =>
        previousPosts.map((post) => (String(post.id) === String(postId) ? { ...post, comments: data.comments || [] } : post));

      setPosts(updateComments);
      setSavedPosts(updateComments);
    } catch (error) {
      alert(error.message);
    } finally {
      setLoadingComments((prev) => ({ ...prev, [postId]: false }));
    }
  };

  const submitComment = async (postId) => {
    const text = (commentInputs[postId] || "").trim();
    if (!text) return;
    const token = getAuthToken();
    if (!token) return alert("Please log in again.");

    try {
      setSubmittingComments((prev) => ({ ...prev, [postId]: true }));
      const response = await fetch(`http://localhost:5000/api/comments/${postId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ text }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to post comment.");

      setCommentInputs((prev) => ({ ...prev, [postId]: "" }));
      await fetchComments(postId);
    } catch (error) {
      alert(error.message);
    } finally {
      setSubmittingComments((prev) => ({ ...prev, [postId]: false }));
    }
  };

  const handlePostSubmit = async () => {
    if (!canPost || isPosting) return;
    const token = getAuthToken();
    if (!token) return alert("Please log in first.");

    const imageFiles = attachedPhoto || [];
    if (imageFiles.length > 10) return alert("You can upload a maximum of 10 images.");

    try {
      setIsPosting(true);
      const formData = new FormData();
      formData.append("caption", composerText.trim());
      formData.append("postType", "home");
      imageFiles.forEach((file) => formData.append("images", file));
      attachedDocuments.forEach((file) => formData.append("documents", file));

      const response = await fetch("http://localhost:5000/api/posts/create", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || data.error || "Post could not be created.");

      setComposerText("");
      setAttachedPhoto(null);
      setAttachedDocuments([]);
      setComposerMode("post");
      setComposerOpen(false);
      if (fileInputRef.current) fileInputRef.current.value = "";

      await fetchPosts();
      await fetchProfileCounts();
      alert("Your post has been published!");
    } catch (error) {
      alert(error.message || "Something went wrong while posting.");
    } finally {
      setIsPosting(false);
    }
  };

  useEffect(() => {
    if (profile.role !== "club" && profile.role !== "admin") return;
    const token = getAuthToken();
    if (!token) return;
    fetch("http://localhost:5000/api/explore/clubs", { headers: { Authorization: `Bearer ${token}` } })
      .then((response) => response.json().then((data) => ({ response, data })))
      .then(({ response, data }) => {
        if (!response.ok) throw new Error(data.message || "Could not load club permissions.");
        setAdminClubs((data.clubs || []).filter((club) => club.isAdmin));
      })
      .catch((error) => console.error("Load club event permissions error:", error));
  }, [profile.role]);

  const updateEventDraft = (field, value) => setEventDraft((prev) => ({ ...prev, [field]: value }));

  const handleEventSubmit = async () => {
    if (!adminClubs.length || eventPublishing) return;
    if (!eventDraft.title.trim() || !eventDraft.description.trim() || !eventDraft.venue.trim() || !eventDraft.startAt) {
      alert("Please add the event title, description, venue and start date.");
      return;
    }
    const formData = new FormData();
    formData.append("clubId", eventDraft.clubId || adminClubs[0]._id);
    ["title", "category", "description", "venue", "startAt", "endAt", "registrationUrl", "registrationLabel", "capacity", "highlights"].forEach((key) =>
      formData.append(key, eventDraft[key] ?? "")
    );
    formData.append("showCountdown", "true");
    if (eventDraft.cover) formData.append("cover", eventDraft.cover);
    if (eventDraft.rulebook) formData.append("rulebook", eventDraft.rulebook);
    try {
      setEventPublishing(true);
      const response = await fetch("http://localhost:5000/api/explore/events", {
        method: "POST",
        headers: { Authorization: `Bearer ${getAuthToken()}` },
        body: formData,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not publish event.");
      setEventDraft({ title: "", category: "Event", description: "", venue: "", startAt: "", endAt: "", registrationUrl: "", registrationLabel: "Register now", capacity: "", highlights: "", cover: null, rulebook: null });
      setComposerMode("post");
      setComposerOpen(false);
      alert("Your event has been published to Campus Activities.");
      window.dispatchEvent(new Event("swish-explore-refresh"));
      if (profile.role === "club") await fetchClubEvents();
    } catch (error) {
      alert(error.message);
    } finally {
      setEventPublishing(false);
    }
  };

  const [suggestedUsers, setSuggestedUsers] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [followLoading, setFollowLoading] = useState({});
  const [notifications, setNotifications] = useState([]);
  const [loadingNotifications, setLoadingNotifications] = useState(false);

  const fetchNotifications = async () => {
    const token = getAuthToken();
    if (!token) {
      setNotifications([]);
      return;
    }

    try {
      setLoadingNotifications(true);
      const response = await fetch("http://localhost:5000/api/notifications", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Could not load notifications.");
      setNotifications(Array.isArray(data.notifications) ? data.notifications : []);
    } catch (error) {
      console.error("Fetch notifications error:", error);
    } finally {
      setLoadingNotifications(false);
    }
  };

  const markNotificationAsRead = async (notificationId) => {
    const token = getAuthToken();
    if (!token || !notificationId) return;

    try {
      const response = await fetch(`http://localhost:5000/api/notifications/${notificationId}/read`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Could not mark notification as read.");
      setNotifications((current) =>
        current.map((item) => (item._id === notificationId ? { ...item, read: true } : item))
      );
    } catch (error) {
      console.error("Mark notification as read error:", error);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const [likedPosts, setLikedPosts] = useState({});
  const [openComments, setOpenComments] = useState({});

  const toggleLike = async (id) => {
    const token = getAuthToken();
    if (!token) return;
    const isLiked = likedPosts[id];

    try {
      const response = await fetch(`http://localhost:5000/api/likes/${id}`, {
        method: isLiked ? "DELETE" : "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not update like.");

      setLikedPosts((prev) => ({ ...prev, [id]: !isLiked }));
      const updateLikes = (previousPosts) =>
        previousPosts.map((post) =>
          String(post.id) === String(id) ? { ...post, likesCount: Math.max(0, post.likesCount + (isLiked ? -1 : 1)) } : post
        );

      setPosts(updateLikes);
      setSavedPosts(updateLikes);
    } catch (error) {
      alert(error.message);
    }
  };

  const toggleComments = (id) => {
    const isOpening = !openComments[id];
    setOpenComments((prev) => ({ ...prev, [id]: isOpening }));
    if (isOpening) fetchComments(id);
  };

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
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="swish-home">
      <style>{SCOPED_CSS}</style>

      <nav className="navbar">
        <div className="nav-left">
          <div className="brand">
            <img className="brand-mark" src="/Soft-Swish-Logo.png" alt="Swish — Connect, Share, Belong" />
          </div>

          <div className="nav-links">
            <button
              className={`nav-link${activeNav === "home" ? " active" : ""}`}
              onClick={() => {
                setShowSavedPosts(false);
                setActiveNav("home");
                localStorage.setItem("swishActiveView", "home");
              }}
            >
              Home
            </button>
            <button
              className={`nav-link${activeNav === "memories" ? " active" : ""}`}
              onClick={() => {
                setShowSavedPosts(false);
                setActiveNav("memories");
                localStorage.setItem("swishActiveView", "memories");
              }}
            >
              My Memories
            </button>
          </div>
        </div>

        <div className="nav-right">
          <button className="create-btn" onClick={openComposer}>
            + <span>Create Post</span>
          </button>

          <div className="notif-wrap" ref={notifWrapRef}>
            <button
              type="button"
              className="icon-btn"
              title="Notifications"
              aria-label={`Notifications (${unreadCount} unread)`}
              aria-expanded={notifOpen}
              onClick={() => setNotifOpen((v) => !v)}
            >
              <BellIcon />

              {unreadCount > 0 && (
                <span className="badge">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>
            {notifOpen && (
              <div className="notif-dropdown">
                <p className="notif-title">Notifications</p>

                {loadingNotifications ? (
                  <div className="empty-state small">
                    <p>Loading notifications...</p>
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="empty-state small">
                    <div className="empty-icon">
                      <BellIcon style={{ width: 22, height: 22, margin: "0 auto" }} />
                    </div>
                    <p>No notifications yet.</p>
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n._id}
                      className="notif-item"
                      onClick={() => {
                        if (!n.read) markNotificationAsRead(n._id);
                      }}
                      style={{
                        padding: "8px 0",
                        fontSize: 13,
                        opacity: n.read ? 0.6 : 1,
                        borderBottom: "1px solid #EADBCF",
                        cursor: n.read ? "default" : "pointer",
                      }}
                    >
                      <div style={{ fontWeight: n.read ? "normal" : "600" }}>{n.message}</div>
                      <div style={{ fontSize: 11, opacity: 0.6, marginTop: 4 }}>
                        {n.createdAt ? new Date(n.createdAt).toLocaleString() : ""}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          <div className="profile-hover-wrapper">
            <div
              className="avatar"
              style={profile.photoUrl ? { background: `url(${profile.photoUrl}) center/cover` } : undefined}
            >
              {!profile.photoUrl && userInitial}
            </div>

            <div className="profile-hover-card">
              <strong>{profile.name || "Your name"}</strong>
              <span>{profile.username ? `@${profile.username.replace(/^@+/, "")}` : "Username not set"}</span>
            </div>
          </div>
        </div>
      </nav>

      {/* Rest of HomePage JSX remains unchanged */}
      {selectedImage && (
        <div className="image-preview-overlay" onClick={() => setSelectedImage(null)}>
          <button className="image-preview-close" onClick={() => setSelectedImage(null)} aria-label="Close image preview">
            ×
          </button>
          {selectedImage.index > 0 && (
            <button
              className="image-preview-nav prev"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedImage((prev) => ({ ...prev, index: prev.index - 1 }));
              }}
            >
              ‹
            </button>
          )}
          <img
            src={selectedImage.images[selectedImage.index]}
            alt={`Post image ${selectedImage.index + 1}`}
            className="image-preview-full"
            onClick={(e) => e.stopPropagation()}
          />
          {selectedImage.index < selectedImage.images.length - 1 && (
            <button
              className="image-preview-nav next"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedImage((prev) => ({ ...prev, index: prev.index + 1 }));
              }}
            >
              ›
            </button>
          )}
        </div>
      )}

      {activeNav === "memories" && (
        <div className="memories-view">
          <h2 className="memories-title">My Memories</h2>
          {posts.filter((post) => String(post.authorId) === String(currentUserId)).length === 0 ? (
            <div className="empty-state">
              <p className="empty-title">No memories yet</p>
              <p className="empty-sub">Your own posts will appear here.</p>
            </div>
          ) : (
            <div className="memories-grid">
              {posts
                .filter((post) => String(post.authorId) === String(currentUserId))
                .map((post) => (
                  <div className="memory-card" key={post.id}>
                    {post.images.length > 0 && (
                      <div
                        className="memory-image-wrapper"
                        onClick={() => setSelectedImage({ images: post.images, index: 0 })}
                      >
                        <img className="memory-image" src={post.images[0]} alt="My memory" />
                        {post.images.length > 1 && <div className="memory-more-images">+{post.images.length - 1}</div>}
                      </div>
                    )}
                    <div className="memory-menu">
                      <button
                        className="memory-menu-button"
                        aria-label="Post options"
                        onClick={() => setOpenPostMenu(openPostMenu === post.id ? null : post.id)}
                      >
                        ⋯
                      </button>
                      {openPostMenu === post.id && (
                        <div className="memory-menu-dropdown">
                          <button
                            className="memory-edit-button"
                            onClick={() => {
                              setEditingPostId(post.id);
                              setEditingCaption(post.caption || "");
                              setOpenPostMenu(null);
                            }}
                          >
                            Edit post
                          </button>
                          <button disabled={deletingPostId === post.id} onClick={() => deletePost(post.id)}>
                            {deletingPostId === post.id ? "Deleting..." : "Delete post"}
                          </button>
                        </div>
                      )}
                    </div>
                    {editingPostId === post.id ? (
                      <div className="memory-edit-area">
                        <textarea
                          value={editingCaption}
                          onChange={(e) => setEditingCaption(e.target.value)}
                          placeholder="Write your caption..."
                        />
                        <div className="memory-edit-actions">
                          <button onClick={() => saveEditedPost(post.id)}>Save</button>
                          <button
                            onClick={() => {
                              setEditingPostId(null);
                              setEditingCaption("");
                            }}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="memory-caption">{post.caption || "Untitled post"}</div>
                    )}
                    {post.documents?.length > 0 && (
                      <div className="memory-documents">
                        {post.documents.map((doc, docIndex) => (
                          <a key={`${post.id}-doc-${docIndex}`} href={doc.fileUrl} target="_blank" rel="noreferrer">
                            📄 {doc.fileName || "Open PDF"}
                          </a>
                        ))}
                      </div>
                    )}
                    {post.createdAt && (
                      <div className="memory-date">
                        {new Date(post.createdAt).toLocaleString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "numeric",
                          minute: "2-digit",
                          hour12: true,
                          timeZone: "Asia/Kolkata",
                        })}
                        {post.editedAt && " (edited)"}
                      </div>
                    )}
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      <div
        className={`layout${activeNav === "activity" ? " activity-layout" : ""}`}
        style={{ display: activeNav === "memories" ? "none" : undefined }}
      >
        <div className="col left-col">
          <div className="profile-card">
            <div className="profile-cover" />
            <div
              className="profile-photo"
              aria-label="Profile picture"
              style={profile.photoUrl ? { background: `url(${profile.photoUrl}) center/cover`, border: "none" } : undefined}
            />
            <p className={`profile-name${profile.name ? "" : " placeholder-text"}`}>{profile.name || "Your name"}</p>
            <p className={`profile-dept${profile.role === "admin" || profile.department ? "" : " placeholder-text"}`}>
              {profile.role === "admin" ? "Admin" : profile.department || "Department / course"}
            </p>
            {profile.role !== "admin" && (
              <p className={`profile-bio${profile.bio ? "" : " placeholder-text"}`}>
                {profile.bio || "Your bio will appear here."}
              </p>
            )}
            <div className="profile-stats">
              <button
                type="button"
                className="stat follow-stat"
                aria-label="Open My Memories"
                onClick={() => {
                  setShowSavedPosts(false);
                  setComposerOpen(false);
                  setActiveNav("memories");
                  localStorage.setItem("swishActiveView", "memories");
                }}
              >
                <b>{profile.postsCount ?? "—"}</b>
                <span>Posts</span>
              </button>
              <button type="button" className="stat follow-stat" onClick={() => openFollowList("followers")}>
                <b>{profile.followersCount ?? "—"}</b>
                <span>Followers</span>
              </button>
              <button type="button" className="stat follow-stat" onClick={() => openFollowList("following")}>
                <b>{profile.followingCount ?? "—"}</b>
                <span>Following</span>
              </button>
              {profile.role === "club" && (
                <button type="button" className="stat follow-stat" onClick={openClubEvents}>
                  <b>{profile.eventsCount ?? 0}</b>
                  <span>Events</span>
                </button>
              )}
            </div>
            <button
              className="view-profile-btn"
              onClick={() => navigate(profile.role === "admin" ? "/admin" : "/profile")}
            >
              View Profile
            </button>
            <div className="mini-nav">
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  setShowSavedPosts(true);
                  setActiveNav("saved");
                  localStorage.setItem("swishActiveView", "saved");
                  fetchSavedPosts();
                }}
              >
                Saved Posts
              </a>
              <a
                href="#"
                className={activeNav === "activity" ? "active" : ""}
                onClick={(e) => {
                  e.preventDefault();
                  setShowSavedPosts(false);
                  setComposerOpen(false);
                  setActiveNav("activity");
                  setActivityFilter("all");
                  localStorage.setItem("swishActiveView", "activity");
                  fetchActivities();
                }}
              >
                Your Activity
              </a>
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  navigate(profile.role === "admin" ? "/admin" : "/profile");
                }}
              >
                Settings
              </a>
            </div>
          </div>
        </div>

        <div className="col feed-col">
          {activeNav === "events" && profile.role === "club" ? (
            <section className="club-events-panel">
              <div className="club-events-heading">
                <div>
                  <p className="club-events-eyebrow">CLUB / ORGANISATION</p>
                  <h2>Events</h2>
                  <p>Events published by your club on Explore.</p>
                </div>
                <span className="club-events-count">{profile.eventsCount ?? clubEvents.length} events</span>
              </div>
              {clubEventsLoading ? (
                <div className="empty-state"><p>Loading your events...</p></div>
              ) : clubEventsError ? (
                <div className="empty-state"><p className="empty-title">Could not load events</p><p className="empty-sub">{clubEventsError}</p><button type="button" onClick={fetchClubEvents}>Try again</button></div>
              ) : clubEvents.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">📅</div>
                  <p className="empty-title">No events published yet</p>
                  <p className="empty-sub">Events you publish to Campus Activities will appear here.</p>
                </div>
              ) : (
                <div className="club-events-list">
                  {clubEvents.map((event) => {
                    const eventStart = new Date(event.startAt).getTime();
                    const eventEnd = event.endAt ? new Date(event.endAt).getTime() : eventStart;
                    const isUpcoming = eventStart > Date.now();
                    const isOngoing = eventStart <= Date.now() && eventEnd >= Date.now();
                    return (
                      <article className="club-event-card" key={event._id}>
                        {event.coverImageUrl ? (
                          <img
  className="club-event-cover"
  src={event.coverImageUrl}
  alt={`${event.title} cover`}
  onClick={() =>
    setSelectedImage({
      images: [event.coverImageUrl],
      index: 0,
    })
  }
  style={{ cursor: "pointer" }}
/>
                        ) : (
                          <div className="club-event-cover club-event-cover-placeholder">{event.category || "EVENT"}</div>
                        )}
                        <div className="club-event-content">
                          <div className="club-event-topline">
                            <span className={`club-event-status ${isUpcoming ? "upcoming" : isOngoing ? "ongoing" : "completed"}`}>{isUpcoming ? "Upcoming" : isOngoing ? "Ongoing" : "Completed"}</span>
                            <span className="club-event-category">{event.category}</span>
                          </div>
                          <h3>{event.title}</h3>
                          <p className="club-event-date">{new Date(event.startAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })}</p>
                          <p className="club-event-venue">📍 {event.venue}</p>
                          <p className="club-event-description">{event.description}</p>
                          {event.highlights?.length > 0 && (
                            <div className="club-event-highlights">
                              {event.highlights.map((item, index) => <span key={`${event._id}-highlight-${index}`}>{item}</span>)}
                            </div>
                          )}
                          {event.capacity && <p className="club-event-venue">Limited to {event.capacity} participants</p>}
                          {event.rulebookUrl && (
                            <a className="club-event-link" href={event.rulebookUrl} target="_blank" rel="noreferrer">View rulebook (PDF)</a>
                          )}
                          {event.registrationUrl && (
                            <a className="club-event-register" href={event.registrationUrl} target="_blank" rel="noreferrer">{event.registrationLabel || "Register now"}</a>
                          )}
                          {event.club?.name && <span className="club-event-owner">Published by {event.club.name}</span>}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          ) : activeNav === "activity" ? (
            <div className="activity-panel">
              <h2>Your Activity</h2>
              <div className="activity-filters">
                {Object.keys(activityGroups).map((group) => (
                  <button
                    type="button"
                    key={group}
                    className={activityFilter === group ? "active" : ""}
                    onClick={() => setActivityFilter(group)}
                  >
                    {group.charAt(0).toUpperCase() + group.slice(1)}
                  </button>
                ))}
              </div>
              {activityLoading ? (
                <p>Loading activity...</p>
              ) : activityError ? (
                <p>{activityError}</p>
              ) : filteredActivities.length === 0 ? (
                <p>No activity found.</p>
              ) : (
                <>
                  {showActivityPost && (
                    <div className="activity-post-overlay" onClick={() => setShowActivityPost(false)}>
                      <div className="activity-post-modal" onClick={(e) => e.stopPropagation()}>
                        <button type="button" className="activity-post-close" onClick={() => setShowActivityPost(false)}>
                          ×
                        </button>
                        {activityPostLoading ? (
                          <p>Loading post...</p>
                        ) : activityPostError ? (
                          <p>{activityPostError}</p>
                        ) : activityPost ? (
                          <>
                            <div className="activity-post-author">
                              {activityPost.userId?.photoUrl && <img src={activityPost.userId.photoUrl} alt="Profile" />}
                              <strong>{activityPost.userId?.fullName || activityPost.userId?.username || "Unknown user"}</strong>
                            </div>
                            <p>{activityPost.caption}</p>
                            {activityPost.images?.length > 0 ? (
                              <img className="activity-post-image" src={activityPost.images[0].imageUrl} alt="Post" />
                            ) : activityPost.imageUrl ? (
                              <img className="activity-post-image" src={activityPost.imageUrl} alt="Post" />
                            ) : null}
                          </>
                        ) : null}
                      </div>
                    </div>
                  )}
                  <div className="activity-list">
                    {filteredActivities.map((activity) => (
                      <div
                        className="activity-card"
                        key={activity._id}
                        style={{ cursor: activity.targetType === "post" ? "pointer" : "default" }}
                        onClick={() => {
                          if (activity.targetType === "post" && activity.targetId) openActivityPost(activity.targetId);
                        }}
                      >
                        <div>
                          <strong>
                            {activityLabels[activity.action] || activity.action}
                            {activity.targetType === "user" && activity.targetName && ` ${activity.targetName}`}
                          </strong>
                          {activity.targetType === "comment" && activity.details && (
                            <p className="activity-comment-text">“{activity.details}”</p>
                          )}
                          <p>{new Date(activity.createdAt).toLocaleString("en-IN")}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          ) : (
            <>
              {composerOpen && (
                <div className="composer">
                  <div className="composer-top">
                    <div
                      className="avatar composer-avatar"
                      style={profile.photoUrl ? { background: `url(${profile.photoUrl}) center/cover` } : undefined}
                    >
                      {!profile.photoUrl && userInitial}
                    </div>
                    <span className="composer-heading">What&apos;s on your mind?</span>
                    <button type="button" className="composer-cancel" onClick={closeComposer}>
                      Cancel
                    </button>
                  </div>

                  <div className="composer-expand open">
                    <textarea
                      ref={textareaRef}
                      className="composer-textarea"
                      placeholder="Share something with campus..."
                      value={composerText}
                      onChange={(e) => setComposerText(e.target.value)}
                    />
                    {attachedPhoto && (
                      <div className="composer-photo-preview">
                        <span>📷 {attachedPhoto?.length > 0 ? `${attachedPhoto.length} image(s) selected` : ""}</span>
                        <button type="button" className="remove-photo" onClick={removePhoto}>
                          Remove
                        </button>
                      </div>
                    )}
                    {attachedDocuments.length > 0 && (
                      <div className="composer-photo-preview">
                        <span>📄 {attachedDocuments.map((file) => file.name).join(", ")}</span>
                        <button type="button" className="remove-photo" onClick={() => setAttachedDocuments([])}>
                          Remove
                        </button>
                      </div>
                    )}
                    {adminClubs.length > 0 && (
                      <div className="composer-mode-switch">
                        <button type="button" className={composerMode === "post" ? "active" : ""} onClick={() => setComposerMode("post")}>
                          Normal post
                        </button>
                        <button type="button" className={composerMode === "event" ? "active" : ""} onClick={() => setComposerMode("event")}>
                          Create campus event
                        </button>
                      </div>
                    )}
                    {composerMode === "event" && adminClubs.length > 0 && (
                      <div className="composer-event-form">
                        {adminClubs.length > 1 && (
                          <select value={eventDraft.clubId || adminClubs[0]._id} onChange={(e) => updateEventDraft("clubId", e.target.value)}>
                            {adminClubs.map((club) => (
                              <option key={club._id} value={club._id}>
                                {club.name}
                              </option>
                            ))}
                          </select>
                        )}
                        <input value={eventDraft.title} onChange={(e) => updateEventDraft("title", e.target.value)} placeholder="Event title *" maxLength={140} />
                        <select value={eventDraft.category} onChange={(e) => updateEventDraft("category", e.target.value)}>
                          <option value="Event">Event</option>
                          <option value="Hackathon">Hackathon</option>
                          <option value="Workshop">Workshop</option>
                        </select>
                        <input value={eventDraft.venue} onChange={(e) => updateEventDraft("venue", e.target.value)} placeholder="Venue *" />
                        <input type="datetime-local" value={eventDraft.startAt} onChange={(e) => updateEventDraft("startAt", e.target.value)} aria-label="Event start date and time" />
                        <input type="datetime-local" value={eventDraft.endAt} onChange={(e) => updateEventDraft("endAt", e.target.value)} aria-label="Event end date and time (optional)" />
                        <input type="number" min="1" value={eventDraft.capacity} onChange={(e) => updateEventDraft("capacity", e.target.value)} placeholder="Participant limit (optional)" />
                        <input type="url" value={eventDraft.registrationUrl} onChange={(e) => updateEventDraft("registrationUrl", e.target.value)} placeholder="Registration link (optional)" />
                        <input value={eventDraft.registrationLabel} onChange={(e) => updateEventDraft("registrationLabel", e.target.value)} placeholder="Registration button label" />
                        <input value={eventDraft.highlights} onChange={(e) => updateEventDraft("highlights", e.target.value)} placeholder="Highlights, comma separated" />
                        <label>
                          Cover image <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => updateEventDraft("cover", e.target.files?.[0] || null)} />
                        </label>
                        <label>
                          Rulebook (PDF, up to 10 MB){" "}
                          <input
                            type="file"
                            accept="application/pdf,.pdf"
                            onChange={(e) => {
                              const file = e.target.files?.[0] || null;
                              if (file && file.size > 10 * 1024 * 1024) {
                                alert("Rulebook must be 10 MB or smaller.");
                                e.target.value = "";
                                return;
                              }
                              updateEventDraft("rulebook", file);
                            }}
                          />
                        </label>
                        <textarea
                          value={eventDraft.description}
                          onChange={(e) => updateEventDraft("description", e.target.value)}
                          placeholder="Tell students what the event is about *"
                          maxLength={2000}
                        />
                      </div>
                    )}
                    <div className="composer-actions">
                      {composerMode === "post" && (
                        <div className="composer-tools">
                          <button
                            type="button"
                            className="add-attachment-button"
                            title="Add images or PDF documents"
                            aria-label="Add images or PDF documents"
                            onClick={() => fileInputRef.current?.click()}
                          >
                            +
                          </button>
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/jpeg,image/png,image/webp,application/pdf,.pdf,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                            multiple
                            hidden
                            onChange={handleAttachmentChange}
                          />
                        </div>
                      )}
                      <button
                        type="button"
                        className={`post-submit${
                          (composerMode === "event"
                            ? !!(eventDraft.title.trim() && eventDraft.description.trim() && eventDraft.venue.trim() && eventDraft.startAt)
                            : canPost)
                            ? " active"
                            : ""
                        }`}
                        disabled={composerMode === "event" ? eventPublishing : !canPost || isPosting}
                        onClick={composerMode === "event" ? handleEventSubmit : handlePostSubmit}
                      >
                        {composerMode === "event" ? (eventPublishing ? "Publishing event..." : "Publish event") : isPosting ? "Posting..." : "Post"}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="feed-label">{showSavedPosts ? "Saved Posts" : "Your feed"}</div>

              <div>
                {(showSavedPosts ? savedPosts : posts).length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon">🗒️</div>
                    <p className="empty-title">No posts yet</p>
                    <p className="empty-sub">Posts from your campus will appear here.</p>
                  </div>
                ) : (
                  (showSavedPosts ? savedPosts : posts).map((post) => (
                    <article key={post.id} className="post-card">
                      <div className="post-head">
                        <button
                          type="button"
                          className="post-avatar clickable-profile"
                          title={`View ${post.authorName}'s profile`}
                          onClick={() => post.authorId && navigate(`/student/${post.authorId}`)}
                          disabled={!post.authorId}
                          style={post.authorPhotoUrl ? { background: `url(${post.authorPhotoUrl}) center/cover` } : undefined}
                        >
                          {!post.authorPhotoUrl && post.authorName ? post.authorName.charAt(0).toUpperCase() : ""}
                        </button>
                        <div className="post-meta">
                          <button
                            type="button"
                            className="post-name clickable-profile"
                            onClick={() => post.authorId && navigate(`/student/${post.authorId}`)}
                            disabled={!post.authorId}
                          >
                            {post.authorName}
                          </button>
                          <div className="post-dept">{post.authorDept}</div>
                        </div>
                        <div className="post-menu-wrap">
                          <button
                            type="button"
                            className="post-more"
                            title="More options"
                            onClick={() => setOpenPostMenu(openPostMenu === post.id ? null : post.id)}
                          >
                            ⋯
                          </button>
                          {openPostMenu === post.id && (
                            <div className="post-menu-dropdown">
                              <button type="button" onClick={() => toggleSavePost(post.id)}>
                                {savedPostIds.includes(post.id) ? "Unsave post" : "Save post"}
                              </button>
                              {String(post.authorId) !== String(currentUserId) && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setReportPostId(post.id);
                                    setReportReason("");
                                    setCustomReportReason("");
                                    setOpenPostMenu(null);
                                  }}
                                >
                                  Report post
                                </button>
                              )}
                              {String(post.authorId) === String(currentUserId) && (
                                <button type="button" onClick={() => deletePost(post.id)}>
                                  Delete post
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                      {post.caption && <div className="post-caption">{post.caption}</div>}
                      {post.images?.length > 0 && (
                        <div className={`post-images post-images-${Math.min(post.images.length, 4)}`}>
                          {post.images.slice(0, 4).map((image, index) => (
                            <div
                              className="post-image-wrapper"
                              key={index}
                              onClick={() => setSelectedImage({ images: post.images, index })}
                              style={{ cursor: "pointer" }}
                            >
                              <img className="post-image" src={image} alt={`Post image ${index + 1}`} />
                              {index === 3 && post.images.length > 4 && (
                                <div className="more-images-overlay">+{post.images.length - 4}</div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                      {post.documents?.length > 0 && (
                        <div className="post-documents">
                          {post.documents.map((doc, docIndex) => (
                            <a key={`${post.id}-doc-${docIndex}`} href={doc.fileUrl} target="_blank" rel="noreferrer">
                              📄 {doc.fileName || "Open PDF document"}
                            </a>
                          ))}
                        </div>
                      )}
                      <div className="post-footer">
                        <div className="post-likes">
                          ❤️ <span>{post.likesCount ?? 0}</span> likes
                        </div>
                        <div className="post-actions">
                          <button className={`action-btn${likedPosts[post.id] ? " liked" : ""}`} onClick={() => toggleLike(post.id)}>
                            <span className="heart">{likedPosts[post.id] ? "❤️" : "🤍"}</span> Like
                          </button>
                          <button className="action-btn" onClick={() => toggleComments(post.id)}>
                            💬 Comment
                          </button>
                        </div>
                      </div>
                      <div className={`comment-box${openComments[post.id] ? " open" : ""}`}>
                        <div className="existing-comments">
                          {loadingComments[post.id] ? (
                            <p>Loading comments...</p>
                          ) : (
                            (post.comments || []).map((c, i) => {
                              const commentAuthorId = c.userId?._id || c.userId?.id;
                              return (
                                <div className="comment-item" key={c._id || i}>
                                  <div className="c">
                                    <b>{c.userId?.fullName || c.authorName || "User"}</b>
                                    {c.text}
                                  </div>
                                  {String(commentAuthorId) !== String(currentUserId) && (
                                    <div className="comment-menu-wrap">
                                      <button
                                        type="button"
                                        className="comment-more"
                                        onClick={() => setOpenCommentMenu(openCommentMenu === c._id ? null : c._id)}
                                      >
                                        ⋯
                                      </button>
                                      {openCommentMenu === c._id && (
                                        <div className="comment-menu-dropdown">
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setReportCommentId(c._id);
                                              setCommentReportReason("");
                                              setCustomCommentReportReason("");
                                              setOpenCommentMenu(null);
                                            }}
                                          >
                                            Report comment
                                          </button>
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>
                              );
                            })
                          )}
                        </div>
                        <div className="comment-input-row">
                          <input
                            type="text"
                            placeholder="Add a comment..."
                            value={commentInputs[post.id] || ""}
                            onChange={(e) => setCommentInputs((prev) => ({ ...prev, [post.id]: e.target.value }))}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") submitComment(post.id);
                            }}
                          />
                          <button
                            className="comment-send"
                            type="button"
                            disabled={submittingComments[post.id]}
                            onClick={() => submitComment(post.id)}
                          >
                            {submittingComments[post.id] ? "Posting..." : "Post"}
                          </button>
                        </div>
                      </div>
                    </article>
                  ))
                )}
              </div>
            </>
          )}
        </div>

        <div className="col right-col">
          <div className="side-card">
            <p className="side-title">Suggested For You</p>
            {loadingSuggestions ? (
              <div className="empty-state small">
                <p>Loading suggestions...</p>
              </div>
            ) : suggestedUsers.length === 0 ? (
              <div className="empty-state small">
                <div className="empty-icon">🧑‍🤝‍🧑</div>
                <p>No suggestions right now.</p>
              </div>
            ) : (
              suggestedUsers.map((u) => (
                <div className="suggest-row" key={u.id}>
                  <button
                    type="button"
                    className="s-avatar clickable-profile"
                    onClick={() => navigate(`/student/${u.id}`)}
                    style={u.photoUrl ? { background: `url(${u.photoUrl}) center/cover` } : undefined}
                  >
                    {!u.photoUrl && u.name ? u.name.charAt(0).toUpperCase() : ""}
                  </button>
                  <div className="s-meta">
                    <button type="button" className="s-name clickable-profile" onClick={() => navigate(`/student/${u.id}`)}>
                      {u.name}
                    </button>
                    <div className="s-sub">
                      {u.department}
                      {u.username ? ` · ${u.username}` : ""}
                    </div>
                    {u.followsYou && !u.isFollowing && <div className="s-sub">Follows you</div>}
                  </div>
                  <button
                    className={`follow-btn${u.isFollowing ? " following" : ""}`}
                    onClick={() => toggleFollow(u.id)}
                    disabled={followLoading[u.id]}
                  >
                    {followLoading[u.id] ? "Please wait..." : u.isFollowing ? "Following" : u.followsYou ? "Follow Back" : "Follow"}
                  </button>
                </div>
              ))
            )}
          </div>
          <ExploreSidebar />
        </div>

        {showFollowList && (
          <div className="follow-list-overlay">
            <div className="follow-list-modal">
              <div className="follow-list-header">
                <h3>{followListType === "followers" ? "Followers" : "Following"}</h3>
                <button type="button" onClick={() => setShowFollowList(false)}>
                  ×
                </button>
              </div>
              {followListLoading ? (
                <p>Loading students...</p>
              ) : followListUsers.length === 0 ? (
                <p>No students found.</p>
              ) : (
                followListUsers.map((student) => (
                  <div className="follow-list-row" key={student.id}>
                    <button
                      type="button"
                      className="follow-list-person"
                      onClick={() => {
                        setShowFollowList(false);
                        navigate(`/student/${student.id}`);
                      }}
                    >
                      <div
                        className="follow-list-avatar"
                        style={student.photoUrl ? { backgroundImage: `url(${student.photoUrl})` } : undefined}
                      >
                        {!student.photoUrl && student.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <strong>{student.name}</strong>
                        <small>{student.department}</small>
                      </div>
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {reportPostId && (
          <div className="report-modal-overlay">
            <div className="report-modal">
              <h3>Report Post</h3>
              <p>Why are you reporting this post?</p>
              <select value={reportReason} onChange={(e) => setReportReason(e.target.value)}>
                <option value="">Select a reason</option>
                <option value="Inappropriate content">Inappropriate content</option>
                <option value="Harassment or bullying">Harassment or bullying</option>
                <option value="Hate speech">Hate speech</option>
                <option value="Spam or misleading content">Spam or misleading content</option>
                <option value="False information">False information</option>
                <option value="Other">Other</option>
              </select>
              {reportReason === "Other" && (
                <textarea
                  placeholder="Please specify your reason"
                  value={customReportReason}
                  onChange={(e) => setCustomReportReason(e.target.value)}
                  maxLength={500}
                  rows={3}
                  style={{ width: "100%", marginTop: "10px", padding: "10px", border: "1px solid #ddd", borderRadius: "6px", resize: "vertical" }}
                />
              )}
              <form
                className="report-modal-actions"
                onSubmit={(e) => {
                  e.preventDefault();
                  submitPostReport();
                }}
                style={{ display: "flex", justifyContent: "flex-end", gap: 10, width: "100%" }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setReportPostId(null);
                    setReportReason("");
                    setCustomReportReason("");
                  }}
                  disabled={reportSubmitting}
                >
                  Cancel
                </button>
                <button type="submit" disabled={reportSubmitting} style={{ display: "inline-flex", visibility: "visible", opacity: reportSubmitting ? 0.65 : 1 }}>
                  {reportSubmitting ? "Submitting..." : "Submit Report"}
                </button>
              </form>
            </div>
          </div>
        )}

        {reportCommentId && (
          <div className="report-modal-overlay">
            <div className="report-modal">
              <h3>Report Comment</h3>
              <p>Why are you reporting this comment?</p>
              <select value={commentReportReason} onChange={(e) => setCommentReportReason(e.target.value)}>
                <option value="">Select a reason</option>
                <option value="Inappropriate content">Inappropriate content</option>
                <option value="Harassment or bullying">Harassment or bullying</option>
                <option value="Hate speech">Hate speech</option>
                <option value="Spam or misleading content">Spam or misleading content</option>
                <option value="False information">False information</option>
                <option value="Other">Other</option>
              </select>
              {commentReportReason === "Other" && (
                <textarea
                  placeholder="Please specify your reason"
                  value={customCommentReportReason}
                  onChange={(e) => setCustomCommentReportReason(e.target.value)}
                  maxLength={500}
                  rows={3}
                  style={{ width: "100%", marginTop: "10px", padding: "10px", border: "1px solid #ddd", borderRadius: "6px", resize: "vertical" }}
                />
              )}
              <form
                className="report-modal-actions"
                onSubmit={(e) => {
                  e.preventDefault();
                  submitCommentReport();
                }}
                style={{ display: "flex", justifyContent: "flex-end", gap: 10, width: "100%" }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setReportCommentId(null);
                    setCommentReportReason("");
                    setCustomCommentReportReason("");
                  }}
                  disabled={commentReportSubmitting}
                >
                  Cancel
                </button>
                <button type="submit" disabled={commentReportSubmitting} style={{ display: "inline-flex", visibility: "visible", opacity: commentReportSubmitting ? 0.65 : 1 }}>
                  {commentReportSubmitting ? "Submitting..." : "Submit Report"}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}