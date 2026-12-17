import React, { useState, useMemo, useEffect } from "react";
import "./ExplorePage.css";
function Toast({ message, type, onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`toast-message ${type}`}>
      {message}
      <button onClick={onClose}>×</button>
    </div>
  );
}

/* =================================
   SAMPLE DATA (unchanged)
================================= */

const sampleEvents = [
  {
    id: 1,
    title: "Tech Innovation Summit",
    organization: "Computer Department",
    category: "Technology",
    date: "2026-12-22",
    time: "10:00 AM",
    venue: "Main Auditorium",
    description: "Discover emerging technologies, innovative ideas and exciting student projects.",
    image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=900",
    featured: true,
  },
  {
    id: 2,
    title: "IoT Innovation Exhibition",
    organization: "IoT Club",
    category: "Exhibition",
    date: "2026-12-19",
    time: "11:00 AM",
    venue: "Innovation Lab",
    description: "Explore creative IoT projects and smart solutions developed by students.",
    image: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=900",
  },
  {
    id: 3,
    title: "Annual Hackathon",
    organization: "Coding Club",
    category: "Competition",
    date: "2026-12-25",
    time: "09:00 AM",
    venue: "Computer Department",
    description: "Bring your ideas to life through coding, teamwork and innovation.",
    image: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=900",
  },
  {
    id: 4,
    title: "Cybersecurity Workshop",
    organization: "Cybersecurity Club",
    category: "Workshop",
    date: "2026-12-28",
    time: "02:00 PM",
    venue: "Seminar Hall",
    description: "Learn about digital security, ethical hacking and online protection.",
    image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=900",
  },
  {
    id: 5,
    title: "Creative Minds Festival",
    organization: "Cultural Club",
    category: "Cultural",
    date: "2026-12-30",
    time: "04:00 PM",
    venue: "College Ground",
    description: "Celebrate creativity, music, art and the spirit of campus life.",
    image: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=900",
  },
];

const sampleClubs = [
  {
    id: 1,
    name: "IoT Club",
    category: "Technology",
    description: "Building smart solutions and exploring the world of connected devices.",
    icon: "◈",
    members: 85,
  },
  {
    id: 2,
    name: "Coding Club",
    category: "Technology",
    description: "A community of developers, problem solvers and creative thinkers.",
    icon: "</>",
    members: 120,
  },
  {
    id: 3,
    name: "Cybersecurity Club",
    category: "Technology",
    description: "Exploring cybersecurity, ethical hacking and digital safety.",
    icon: "⌘",
    members: 74,
  },
  {
    id: 4,
    name: "Cultural Club",
    category: "Cultural",
    description: "Bringing students together through art, music and celebrations.",
    icon: "✦",
    members: 96,
  },
];

const samplePosts = [
  {
    id: 1,
    club: "IoT Club",
    date: "2 hours ago",
    caption: "Something exciting is coming! Our team is preparing innovative projects for the upcoming IoT Exhibition. Stay tuned!",
    image: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=900",
    likes: 42,
    comments: ["Can't wait!", "Looking forward to it!"],
  },
  {
    id: 2,
    club: "Coding Club",
    date: "Yesterday",
    caption: "Ready to turn your ideas into reality? Our annual hackathon is coming soon. Start building your teams!",
    image: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=900",
    likes: 68,
    comments: ["Excited!", "Let's go!"],
  },
];

const categories = [
  "All",
  "Technology",
  "Workshop",
  "Competition",
  "Exhibition",
  "Cultural",
];

const TABS = [
  { id: "events", label: "Campus Events", icon: "calendar" },
  { id: "clubs", label: "Discover Clubs", icon: "users" },
  { id: "posts", label: "Club Updates", icon: "image" },
];

/* =================================
   SMALL HELPERS
================================= */

// Inline SVG icons (no extra dependency)
const ICON_PATHS = {
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  pin: (
    <>
      <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z" />
      <circle cx="12" cy="10" r="3" />
    </>
  ),
  users: (
    <>
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" />
    </>
  ),
  image: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <path d="m21 15-5-5L5 21" />
    </>
  ),
  heart: (
    <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.2l7.8-7.7 1-1.1a5.5 5.5 0 0 0 0-7.8z" />
  ),
  comment: (
    <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z" />
  ),
  arrow: <path d="M7 17 17 7M8 7h9v9" />,
  send: <path d="m22 2-11 11M22 2l-7 20-4-9-9-4 20-7z" />,
  close: <path d="M18 6 6 18M6 6l12 12" />,
  more: (
    <>
      <circle cx="5" cy="12" r="1.5" />
      <circle cx="12" cy="12" r="1.5" />
      <circle cx="19" cy="12" r="1.5" />
    </>
  ),
  star: (
    <path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z" />
  ),
};

function Icon({ name, size = 18, filled = false }) {
  return (
    <svg
      className="ex-icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {ICON_PATHS[name]}
    </svg>
  );
}

// Hide a broken image so the gradient behind it shows instead
const handleImageError = (e) => {
  e.currentTarget.style.visibility = "hidden";
};

const formatDate = (date) =>
  new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const getDateParts = (date) => {
  const d = new Date(date + "T00:00:00");
  return {
    day: d.toLocaleDateString("en-IN", { day: "numeric" }),
    month: d.toLocaleDateString("en-IN", { month: "short" }),
  };
};

const getRelativeDay = (date) => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const diff = Math.round(
    (new Date(date + "T00:00:00") - start) / 86400000
  );

  if (diff <= 0) return "Today";
  if (diff === 1) return "Tomorrow";
  return `In ${diff} days`;
};

/* =================================
   PRESENTATIONAL COMPONENTS
================================= */

function EmptyState({ icon, title, text, actionLabel, onAction }) {
  return (
    <div className="empty-state" role="status">
      <div className="empty-icon">
        <Icon name={icon} size={30} />
      </div>
      <h3>{title}</h3>
      <p>{text}</p>
      {onAction && (
        <button type="button" className="empty-action" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}

function EventCard({ event }) {
  const { day, month } = getDateParts(event.date);

  const [showDetails, setShowDetails] = useState(false);
  const [showRegistration, setShowRegistration] = useState(false);
  const [registered, setRegistered] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    department: "",
    year: "",
  });

  const handleRegister = (e) => {
    e.preventDefault();

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.department ||
      !form.year
    ) {
      alert("Please fill all the details.");
      return;
    }
// Validate college email
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

if (!emailPattern.test(form.email.trim())) {
  alert("Please enter a valid email address.");
  return;
}
    setRegistered(true);
  };

  return (
    <>
      <article
        className={`event-card${event.featured ? " is-featured" : ""}`}
      >
        <div className="event-image">
          <img
            src={event.image}
            alt={event.title}
            loading="lazy"
            onError={handleImageError}
          />

          <div className="event-badges">
            <span className="event-category">{event.category}</span>

            {event.featured && (
              <span className="featured-label">
                <Icon name="star" size={11} filled /> Featured
              </span>
            )}
          </div>

          <div className="event-date-tile">
            <strong>{day}</strong>
            <span>{month}</span>
          </div>

          <div className="event-overlay">
            <span className="event-organizer">
              {event.organization}
            </span>
            <h3>{event.title}</h3>
          </div>
        </div>

        <div className="event-content">
          <p>{event.description}</p>

          <ul className="event-information">
            <li>
              <Icon name="calendar" size={15} />
              <span>{formatDate(event.date)}</span>
              <em>{getRelativeDay(event.date)}</em>
            </li>

            <li>
              <Icon name="clock" size={15} />
              <span>{event.time}</span>
            </li>

            <li>
              <Icon name="pin" size={15} />
              <span>{event.venue}</span>
            </li>
          </ul>

          <button
            type="button"
            className="event-details-btn"
            onClick={() => setShowDetails(true)}
          >
            View Details →
          </button>
        </div>
      </article>

      {/* EVENT DETAILS POPUP */}
      {showDetails && (
        <div
          className="event-modal-overlay"
          onClick={() => setShowDetails(false)}
        >
          <div
            className="event-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="event-close"
              onClick={() => setShowDetails(false)}
              type="button"
            >
              ×
            </button>

            <img src={event.image} alt={event.title} />

            <h2>{event.title}</h2>

            <p>{event.description}</p>
            <p>📅 {formatDate(event.date)}</p>
            <p>⏰ {event.time}</p>
            <p>📍 {event.venue}</p>
            <p>🏢 Organized by: {event.organization}</p>

            <button
              type="button"
              onClick={() => {
                setRegistered(false);
                setShowRegistration(true);
              }}
            >
              Register Now
            </button>
          </div>
        </div>
      )}

      {/* REGISTRATION POPUP */}
      {showRegistration && (
        <div
          className="event-modal-overlay"
          onClick={() => setShowRegistration(false)}
        >
          <div
            className="event-modal registration-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="event-close"
              type="button"
              onClick={() => setShowRegistration(false)}
            >
              ×
            </button>

            {registered ? (
              <div className="registration-success">
                <h2>🎉 Registration Successful!</h2>

                <p>
                  You have successfully registered for
                  <strong> {event.title}</strong>.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setShowRegistration(false);
                    setShowDetails(false);
                  }}
                >
                  Done
                </button>
              </div>
            ) : (
              <>
                <h2>Event Registration</h2>

                <p>
                  Register for <strong>{event.title}</strong>
                </p>

                <form onSubmit={handleRegister}>
                  <label>Student Name</label>
                  <input
                    type="text"
                    placeholder="Enter your name"
                    value={form.name}
                    onChange={(e) =>
                      setForm({ ...form, name: e.target.value })
                    }
                    required
                  />

                  <label>College Email</label>
                  <input
                    type="email"
                    placeholder="Enter your college email"
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    required
                  />

                  <label>Department</label>
                  <select
                    value={form.department}
                    onChange={(e) =>
                      setForm({ ...form, department: e.target.value })
                    }
                    required
                  >
                    <option value="">Select Department</option>
                    <option value="Computer Engineering">Computer Engineering</option>
                    <option value="Information Technology">Information Technology</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Mechanical">Mechanical</option>
                    <option value="Civil">Civil</option>
                    <option value="Other">Other</option>
                  </select>

                  <label>Academic Year</label>
                  <select
                    value={form.year}
                    onChange={(e) =>
                      setForm({ ...form, year: e.target.value })
                    }
                    required
                  >
                    <option value="">Select Year</option>
                    <option value="First Year">First Year</option>
                    <option value="Second Year">Second Year</option>
                    <option value="Third Year">Third Year</option>
                    <option value="Final Year">Final Year</option>
                  </select>

                  <button type="submit">
                    Confirm Registration
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
function ClubCard({ club }) {
  const [showDetails, setShowDetails] = useState(false);
  const [isJoined, setIsJoined] = useState(false);

  return (
    <>
      <article className="club-card" aria-label={club.name}>
        <div className="club-card-top">
          <div className="club-icon" aria-hidden="true">
            {club.icon}
          </div>

          <span className="club-category">{club.category}</span>
        </div>

        <h3>{club.name}</h3>
        <p>{club.description}</p>

        <div className="club-footer">
          <span>
            <Icon name="users" size={15} /> {club.members} members
          </span>

          <button
            type="button"
            className="club-arrow"
            aria-label={`View ${club.name} details`}
            onClick={() => setShowDetails(true)}
          >
            <Icon name="arrow" size={16} />
          </button>
        </div>

        <button
          type="button"
          className="club-details-btn"
          onClick={() => setShowDetails(true)}
        >
          View Club Details →
        </button>
      </article>

      {/* CLUB DETAILS POPUP */}
      {showDetails && (
        <div
          className="event-modal-overlay"
          onClick={() => setShowDetails(false)}
        >
          <div
            className="event-modal club-details-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="event-close"
              onClick={() => setShowDetails(false)}
            >
              ×
            </button>

            <div className="club-popup-icon">
              {club.icon}
            </div>

            <h2>{club.name}</h2>

            <span className="club-category">
              {club.category}
            </span>

            <p>{club.description}</p>

            <div className="club-extra-details">
              <p>
                <strong>👥 Members:</strong> {club.members}
              </p>

              <p>
                <strong>👨‍🏫 Faculty Coordinator:</strong>{" "}
                {club.coordinator || "Details coming soon"}
              </p>

              <p>
                <strong>🎯 Activities:</strong>{" "}
                {club.activities || "Details coming soon"}
              </p>

              <p>
                <strong>📅 Upcoming Events:</strong>{" "}
                {club.upcomingEvents || "Check the Campus Events section"}
              </p>
            </div>

            <button
              type="button"
              className="join-club-btn"
              onClick={() => setIsJoined(true)}
              disabled={isJoined}
            >
              {isJoined ? "✓ Joined Successfully" : "Join Club"}
            </button>

            {isJoined && (
              <p className="club-join-success">
                Welcome to {club.name}! 🎉
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}

function PostCard({
  post,
  isLiked,
  allComments,
  inputValue,
  onToggleLike,
  onInputChange,
  onAddComment,
  isClubAdmin,
  onEditPost,
  onDeletePost
}) {
  const likeCount = post.likes + (isLiked ? 1 : 0);

  return (
    <article className="club-post-card" aria-label={`${post.club} update`}>
      <div className="post-header">
        <div className="post-avatar" aria-hidden="true">
          {post.club.charAt(0)}
        </div>

        <div className="post-meta">
          <h3>{post.club}</h3>
          <span>{post.date}</span>
        </div>

       {isClubAdmin && (
  <div className="admin-post-actions">
    <button
      type="button"
      onClick={() => onEditPost(post)}
    >
      ✏️ Edit
    </button>

    <button
      type="button"
      onClick={() => onDeletePost(post.id)}
    >
      🗑️ Delete
    </button>
  </div>
)}
      </div>

      <div
        className="post-media"
        onDoubleClick={() => {
          if (!isLiked) onToggleLike(post.id);
        }}
      >
        <img
          className="post-image"
          src={post.image}
          alt={`${post.club} update`}
          loading="lazy"
          onError={handleImageError}
        />
      </div>

      <div className="post-content">
        <div className="post-actions">
          <button
            type="button"
            className={isLiked ? "liked" : ""}
            onClick={() => onToggleLike(post.id)}
            aria-pressed={isLiked}
            aria-label={isLiked ? "Unlike this post" : "Like this post"}
          >
            <Icon name="heart" size={22} filled={isLiked} />
          </button>

          <span className="post-comment-count">
            <Icon name="comment" size={20} /> {allComments.length} Comments
          </span>
        </div>

        <p className="post-likes">
          {likeCount} {likeCount === 1 ? "like" : "likes"}
        </p>

        <p className="post-caption">
          <strong>{post.club}</strong> {post.caption}
        </p>

        <ul className="post-comments" aria-label="Comments">
          {allComments.map((comment, index) => (
            <li key={index}>{comment}</li>
          ))}
        </ul>

        <div className="comment-box">
          <input
            type="text"
            placeholder="Write a comment..."
            aria-label={`Write a comment on ${post.club}'s post`}
            value={inputValue}
            onChange={(e) => onInputChange(post.id, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") onAddComment(post.id);
            }}
          />

          <button
            type="button"
            onClick={() => onAddComment(post.id)}
            disabled={!inputValue.trim()}
          >
            Send <Icon name="send" size={14} />
          </button>
        </div>
      </div>
    </article>
  );
}

function LoadingSkeleton({ variant }) {
  const count = variant === "events" ? 3 : variant === "clubs" ? 4 : 2;

  return (
    <div
      className={`skeleton-grid skeleton-${variant}`}
      aria-busy="true"
      aria-label="Loading"
    >
      {Array.from({ length: count }).map((_, i) => (
        <div className="skeleton-card" key={i}>
          <div className="skeleton skeleton-media" />
          <div className="skeleton skeleton-line" />
          <div className="skeleton skeleton-line short" />
        </div>
      ))}
    </div>
  );
}

/* =================================
   EXPLORE PAGE
================================= */

function ExplorePage() {
  const [activeTab, setActiveTab] = useState("events");
  const [toast, setToast] = useState(null);

const showToast = (message, type = "success") => {
  setToast({ message, type });
};
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const [events] = useState(sampleEvents);
  const [clubs] = useState(sampleClubs);
  const [posts, setPosts] = useState(samplePosts);
  // Temporary admin mode for frontend testing
const isClubAdmin = true;
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [editingPostId, setEditingPostId] = useState(null);
  const [newPostClub, setNewPostClub] = useState(sampleClubs[0].name);
const [newPostCaption, setNewPostCaption] = useState("");
const [newPostImage, setNewPostImage] = useState("");

  const [likedPosts, setLikedPosts] = useState([]);
  const [comments, setComments] = useState({});
  const [commentInputs, setCommentInputs] = useState({});

  // Loading state. Replace this timer with your real API request when
  // events, clubs and posts come from the backend.
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 700);
    return () => clearTimeout(timer);
  }, []);

  // Sort events by earliest date
  const sortedEvents = useMemo(() => {
    return [...events]
      .filter((event) => new Date(event.date + "T23:59:59") >= new Date())
      .sort((a, b) => new Date(a.date) - new Date(b.date));
  }, [events]);

  // Search and category filtering
  const filteredEvents = sortedEvents.filter((event) => {
    const matchesSearch =
      event.title.toLowerCase().includes(search.toLowerCase()) ||
      event.organization.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || event.category === category;

    return matchesSearch && matchesCategory;
  });

  const filteredClubs = clubs.filter((club) =>
    club.name.toLowerCase().includes(search.toLowerCase())
  );

  const filteredPosts = posts.filter(
    (post) =>
      post.club.toLowerCase().includes(search.toLowerCase()) ||
      post.caption.toLowerCase().includes(search.toLowerCase())
  );

  const totalMembers = clubs.reduce((sum, club) => sum + club.members, 0);
  const heroPosters = sortedEvents.slice(0, 3);

  const tabCounts = {
    events: filteredEvents.length,
    clubs: filteredClubs.length,
    posts: filteredPosts.length,
  };

  const resetFilters = () => {
    setSearch("");
    setCategory("All");
  };

  // Like / unlike posts
  const toggleLike = (postId) => {
    setLikedPosts((previous) =>
      previous.includes(postId)
        ? previous.filter((id) => id !== postId)
        : [...previous, postId]
    );
  };

  // Add comments
  const addComment = (postId) => {
    const value = commentInputs[postId]?.trim();

    if (!value) return;

    setComments((previous) => ({
      ...previous,
      [postId]: [...(previous[postId] || []), value],
    }));

    setCommentInputs((previous) => ({
      ...previous,
      [postId]: "",
    }));
  };

  const updateCommentInput = (postId, value) =>
    setCommentInputs((previous) => ({
      ...previous,
      [postId]: value,
    }));
    // Publish or update a club post
const publishPost = () => {
  // Validate caption
if (!newPostCaption.trim()) {
 showToast("Please write a caption.", "error");
  return;
}

// Validate image
if (!newPostImage) {
showToast("Please upload an image.", "error");
  return;
}

// Validate caption length
if (newPostCaption.trim().length > 500) {
  showToast("Caption cannot exceed 500 characters.", "error");
  return;
}

  if (editingPostId !== null) {
    // Update existing post
    setPosts((previous) =>
      previous.map((post) =>
        post.id === editingPostId
          ? {
              ...post,
              club: newPostClub,
              caption: newPostCaption.trim(),
              image: newPostImage,
            }
          : post
      )
    );

    showToast("Post updated successfully!", "success");
  } else {
    // Create new post
    const newPost = {
      id: Date.now(),
      club: newPostClub,
      date: "Just now",
      caption: newPostCaption.trim(),
      image: newPostImage,
      likes: 0,
      comments: [],
    };

    setPosts((previous) => [newPost, ...previous]);

    showToast("Post published successfully!", "success");

  }

  setNewPostCaption("");
  setNewPostImage("");
  setEditingPostId(null);
  setShowCreatePost(false);
  setActiveTab("posts");
};
// Edit post
const editPost = (post) => {
  setEditingPostId(post.id);
  setNewPostClub(post.club);
  setNewPostCaption(post.caption);
  setNewPostImage(post.image);
  setShowCreatePost(true);
};

// Delete post
const deletePost = (postId) => {
  const confirmDelete = window.confirm(
    "Are you sure you want to delete this post?"
  );

  if (confirmDelete) {
    setPosts((previous) =>
      previous.filter((post) => post.id !== postId)
    );
showToast("Post deleted successfully!", "success");
  }
};
  // Arrow-key navigation for the tabs (WAI-ARIA tabs pattern)
  const handleTabKeyDown = (e) => {
    const index = TABS.findIndex((tab) => tab.id === activeTab);
    let next = index;

    if (e.key === "ArrowRight") next = (index + 1) % TABS.length;
    else if (e.key === "ArrowLeft")
      next = (index - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = TABS.length - 1;
    else return;

    e.preventDefault();
    setActiveTab(TABS[next].id);
    document.getElementById(`tab-${TABS[next].id}`)?.focus();
  };

  return (
    <main className="explore-page">
      {toast && (
  <Toast
    message={toast.message}
    type={toast.type}
    onClose={() => setToast(null)}
  />
)}

      {/* HERO SECTION */}
      <section className="explore-hero">
        <div className="hero-content">
          <span className="hero-label">Your campus, your community</span>

          <h1>
            Discover what's
            <br />
            <span>happening around you.</span>
          </h1>

          <p>
            Find exciting events, discover communities and stay
            connected with everything happening on campus.
          </p>

          <div className="hero-search" role="search">
            <Icon name="search" size={20} />
            <input
              type="text"
              placeholder="Search events, clubs and activities..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search events and clubs"
            />
            {search && (
              <button
                type="button"
                className="search-clear"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <Icon name="close" size={16} />
              </button>
            )}
          </div>

          <dl className="hero-stats">
            <div>
              <dt>Upcoming events</dt>
              <dd>{sortedEvents.length}</dd>
            </div>
            <div>
              <dt>Active clubs</dt>
              <dd>{clubs.length}</dd>
            </div>
            <div>
              <dt>Members</dt>
              <dd>{totalMembers}</dd>
            </div>
          </dl>
        </div>

        {/* Decorative poster collage */}
        <div className="hero-decoration" aria-hidden="true">
          {heroPosters.map((event, index) => (
            <div className={`hero-poster hero-poster-${index + 1}`} key={event.id}>
              <img src={event.image} alt="" loading="lazy" onError={handleImageError} />
            </div>
          ))}
        </div>
      </section>

      {/* NAVIGATION */}
      <nav className="explore-navigation" aria-label="Explore sections">
        <div
          className="explore-tabs"
          role="tablist"
          aria-label="Explore sections"
          onKeyDown={handleTabKeyDown}
        >
          {TABS.map((tab) => (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              aria-controls={`panel-${tab.id}`}
              tabIndex={activeTab === tab.id ? 0 : -1}
              className={activeTab === tab.id ? "selected" : ""}
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon name={tab.icon} size={17} />
              <span className="tab-label">{tab.label}</span>
              <span className="tab-count">{tabCounts[tab.id]}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* EVENTS SECTION */}
      {activeTab === "events" && (
        <section
          className="explore-section"
          id="panel-events"
          role="tabpanel"
          aria-labelledby="tab-events"
        >

          <div className="section-heading">
            <div>
              <span className="section-eyebrow">What's coming up</span>
              <h2>Campus Events</h2>
              <p>Discover experiences worth being part of.</p>
            </div>

            <span className="result-count" aria-live="polite">
              {filteredEvents.length}{" "}
              {filteredEvents.length === 1 ? "Event" : "Events"}
            </span>
          </div>

          <div className="category-filters" role="group" aria-label="Filter events by category">
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                className={category === item ? "filter-active" : ""}
                aria-pressed={category === item}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>

          {isLoading ? (
            <LoadingSkeleton variant="events" />
          ) : filteredEvents.length > 0 ? (
            <div className="event-grid">
              {filteredEvents.map((event) => (
                <EventCard event={event} key={event.id} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon="search"
              title="No events found"
              text="Try another search or category."
              actionLabel="Clear search and filters"
              onAction={resetFilters}
            />
          )}

        </section>
      )}

      {/* CLUBS SECTION */}
      {activeTab === "clubs" && (
        <section
          className="explore-section"
          id="panel-clubs"
          role="tabpanel"
          aria-labelledby="tab-clubs"
        >

          <div className="section-heading">
            <div>
              <span className="section-eyebrow">Find your community</span>
              <h2>Discover Clubs</h2>
              <p>Meet people who share your interests.</p>
            </div>

            <span className="result-count" aria-live="polite">
              {filteredClubs.length}{" "}
              {filteredClubs.length === 1 ? "Club" : "Clubs"}
            </span>
          </div>

          {isLoading ? (
            <LoadingSkeleton variant="clubs" />
          ) : (
            <div className="club-grid">
              {filteredClubs.map((club) => (
                <ClubCard club={club} key={club.id} />
              ))}

              {filteredClubs.length === 0 && (
                <EmptyState
                  icon="users"
                  title="No clubs found"
                  text="Try searching for another club."
                  actionLabel="Clear search"
                  onAction={() => setSearch("")}
                />
              )}
            </div>
          )}

        </section>
      )}

      {/* CLUB POSTS SECTION */}
      {showCreatePost && (
  <div className="create-post-modal">
    <div className="create-post-form">
      <h2>
  {editingPostId !== null ? "Edit Club Post" : "Create Club Post"}
</h2>

      <label>Select Club</label>

<select
  id="post-club"
  value={newPostClub}
  onChange={(e) => setNewPostClub(e.target.value)}
>
  {clubs.map((club) => (
    <option key={club.id} value={club.name}>
      {club.name}
    </option>
  ))}
</select>

<label>Write Caption</label>

<textarea
  id="post-caption"
  placeholder="Share something with your club..."
  value={newPostCaption}
  onChange={(e) => setNewPostCaption(e.target.value)}
/>

<label>Upload Image</label>

<input
  type="file"
  id="post-image"
  accept="image/*"
  onChange={(e) => {
    const file = e.target.files[0];

    if (file) {
      setNewPostImage(URL.createObjectURL(file));
    }
  }}
/>

      <div className="create-post-buttons">
  <button
    type="button"
    onClick={() => {
      setEditingPostId(null);
      setNewPostCaption("");
      setNewPostImage("");
      setShowCreatePost(false);
    }}
  >
    Cancel
  </button>

  <button type="button" onClick={publishPost}>
    {editingPostId !== null ? "Save Changes" : "Publish Post"}
  </button>
</div>
    </div>
  </div>
)}
      {activeTab === "posts" && (
        <section
          className="explore-section"
          id="panel-posts"
          role="tabpanel"
          aria-labelledby="tab-posts"
        >

          <div className="section-heading">
  <div>
    <span className="section-eyebrow">From your campus</span>
    <h2>Club Updates</h2>
    <p>See what your campus communities are sharing.</p>
  </div>

  <button
    type="button"
    className="create-post-btn"
    onClick={() => setShowCreatePost(true)}
  >
    + Create Post
  </button>
</div>

          {isLoading ? (
            <LoadingSkeleton variant="posts" />
          ) : filteredPosts.length > 0 ? (
            <div className="posts-grid">
              {filteredPosts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  isClubAdmin={isClubAdmin}
onEditPost={editPost}
onDeletePost={deletePost}
                  isLiked={likedPosts.includes(post.id)}
                  allComments={[
                    ...post.comments,
                    ...(comments[post.id] || []),
                  ]}
                  inputValue={commentInputs[post.id] || ""}
                  onToggleLike={toggleLike}
                  onInputChange={updateCommentInput}
                  onAddComment={addComment}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon="image"
              title="No updates found"
              text="No club posts match your search."
              actionLabel="Clear search"
              onAction={() => setSearch("")}
            />
          )}
        </section>
      )}

      {/* FOOTER */}
      <footer className="explore-footer">
        <span>SWISH</span>
        <p>Made for campus. Connected by community.</p>
      </footer>

    </main>
  );
}

export default ExplorePage;
