import React, { useState, useEffect, useMemo, useCallback } from "react";
import "./ExplorePage.css";

const API = "http://localhost:5000/api";

const categories = [
  "All",
  "Technical",
  "Cultural",
  "Sports",
  "Workshop",
  "Competition",
  "Other",
];

// GET TOKEN
const getToken = () =>
  localStorage.getItem("token") ||
  sessionStorage.getItem("token");

// GET CURRENT USER SAFELY
const getCurrentUser = () => {
  try {
    return JSON.parse(
      localStorage.getItem("user") ||
      sessionStorage.getItem("user") ||
      "{}"
    );
  } catch (error) {
    console.error("User data error:", error);
    return {};
  }
};

// API REQUEST
const apiRequest = async (url, options = {}) => {
  const token = getToken();

  const response = await fetch(`${API}${url}`, {
    ...options,

    headers: {
      ...(options.body instanceof FormData
        ? {}
        : { "Content-Type": "application/json" }),

      ...(token
        ? { Authorization: `Bearer ${token}` }
        : {}),

      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.message || "Something went wrong"
    );
  }

  return data;
};

// DATE FORMAT
const formatDate = (date) => {
  if (!date) return "Date not available";

  const parsedDate = new Date(date);

  if (isNaN(parsedDate.getTime())) {
    return "Date not available";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

// EVENT CARD
const EventCard = ({ event }) => (
  <div className="event-card">

    <div className="event-card-date">
      {formatDate(event.date)}
    </div>

    <h3>{event.title}</h3>

    <p>
      {event.description || "Join this campus event!"}
    </p>

    <div className="event-card-details">

      <p>
        📍 {event.venue || "Venue to be announced"}
      </p>

      <p>
        🕒 {event.time || "Time to be announced"}
      </p>

    </div>

    {event.registrationLink && (
      <a
        href={event.registrationLink}
        target="_blank"
        rel="noreferrer"
        className="event-register-btn"
      >
        Register Now
      </a>
    )}

  </div>
);

// CLUB POST CARD
const PostCard = ({
  post,
  onLike,
  onComment,
  onDelete,
  commentText,
  setCommentText,
  currentUserId,
}) => {

  const [showComments, setShowComments] = useState(false);

  const comments = Array.isArray(post.comments)
    ? post.comments
    : [];

  const authorId =
    post.authorId ||
    post.userId?._id ||
    post.userId ||
    post.user?._id ||
    "";

  const isAuthor =
    String(authorId) === String(currentUserId);

  const imageUrl =
    typeof post.imageUrl === "string"
      ? post.imageUrl
      : "";

  return (
    <div className="club-post-card">

      {/* POST HEADER */}
      <div className="post-header">

        <div>
          <h3>
            {post.clubName || post.club || "Campus Club"}
          </h3>

          <small>
            {formatDate(post.createdAt)}
          </small>
        </div>

        {isAuthor && (
          <button
            className="post-delete-btn"
            onClick={() => onDelete(post._id)}
          >
            Delete
          </button>
        )}

      </div>

      {/* CAPTION */}
      <p className="post-caption">
        {post.caption}
      </p>

      {/* IMAGE */}
      {imageUrl && (
        <img
          src={
            imageUrl.startsWith("http")
              ? imageUrl
              : `http://localhost:5000/${imageUrl.replace(/^\/+/, "")}`
          }
          alt="Club post"
          className="post-image"
        />
      )}

      {/* POST ACTIONS */}
      <div className="post-actions">

        <button onClick={() => onLike(post._id)}>
          ❤️ {post.likesCount || 0} Likes
        </button>

        <button
          onClick={() => setShowComments(!showComments)}
        >
          💬 {post.commentsCount || comments.length} Comments
        </button>

      </div>

      {/* COMMENTS */}
      {showComments && (
        <div className="post-comments">

          {comments.map((comment, index) => (
            <div
              key={comment._id || index}
              className="comment"
            >

              <strong>
                {comment.userName ||
                  comment.username ||
                  "User"}
              </strong>

              <p>
                {comment.text || comment.comment}
              </p>

            </div>
          ))}

          <form
            onSubmit={(e) => {
              e.preventDefault();

              if (!commentText.trim()) return;

              onComment(post._id);
            }}
            className="comment-form"
          >

            <input
              type="text"
              placeholder="Write a comment..."
              value={commentText}
              onChange={(e) =>
                setCommentText(e.target.value)
              }
            />

            <button type="submit">
              Send
            </button>

          </form>

        </div>
      )}

    </div>
  );
};

// MAIN EXPLORE PAGE
const ExplorePage = () => {

  const [activeTab, setActiveTab] = useState("events");

  const [events, setEvents] = useState([]);
  const [posts, setPosts] = useState([]);

  const [loadingEvents, setLoadingEvents] = useState(true);
  const [loadingPosts, setLoadingPosts] = useState(true);

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [toast, setToast] = useState("");

  const [showCreateModal, setShowCreateModal] = useState(false);

  const [caption, setCaption] = useState("");
  const [clubName, setClubName] = useState("");
  const [image, setImage] = useState(null);

  const [publishing, setPublishing] = useState(false);

  const [commentInputs, setCommentInputs] = useState({});

  const currentUser = getCurrentUser();

  const currentUserId = String(
    currentUser?._id ||
    currentUser?.id ||
    ""
  );

  // TOAST MESSAGE
  const showToast = (message) => {
    setToast(message);

    setTimeout(() => {
      setToast("");
    }, 3000);
  };

  // LOAD UPCOMING EVENTS
  const fetchEvents = useCallback(async () => {

    try {

      setLoadingEvents(true);

      const data = await apiRequest("/events/upcoming");

      const eventList = Array.isArray(data.events)
        ? data.events
        : [];

      setEvents(
        [...eventList].sort(
          (a, b) => new Date(a.date) - new Date(b.date)
        )
      );

    } catch (error) {

      console.error("Events error:", error);

      showToast("Unable to load events");

    } finally {

      setLoadingEvents(false);

    }

  }, []);

  // LOAD CLUB POSTS
  const fetchPosts = useCallback(async () => {

    try {

      setLoadingPosts(true);

      const data = await apiRequest("/posts/club-feed");

      const postList =
        data.posts ||
        data.feed ||
        [];

      const safePosts = Array.isArray(postList)
        ? postList
        : [];

      setPosts(
        safePosts.map((post) => ({
          ...post,

          likesCount:
            post.likesCount ??
            (Array.isArray(post.likes)
              ? post.likes.length
              : 0),

          commentsCount: post.commentsCount || 0,

          comments: Array.isArray(post.comments)
            ? post.comments
            : [],
        }))
      );

    } catch (error) {

      console.error("Posts error:", error);

      showToast("Unable to load club posts");

    } finally {

      setLoadingPosts(false);

    }

  }, []);

  // INITIAL DATA LOAD
  useEffect(() => {

    fetchEvents();
    fetchPosts();

  }, [fetchEvents, fetchPosts]);

  // EVENT FILTERING AND SORTING
  const filteredEvents = useMemo(() => {

    return events
      .filter((event) => {

        const matchesSearch =
          `${event.title || ""} ${
            event.description || ""
          } ${event.venue || ""}`
            .toLowerCase()
            .includes(search.toLowerCase());

        const matchesCategory =
          selectedCategory === "All" ||
          event.category === selectedCategory;

        return matchesSearch && matchesCategory;

      })
      .sort(
        (a, b) => new Date(a.date) - new Date(b.date)
      );

  }, [events, search, selectedCategory]);

  // CREATE CLUB POST
  const publishPost = async (e) => {

    e.preventDefault();

    if (!clubName.trim() || !caption.trim()) {

      showToast("Please enter club name and caption");

      return;
    }

    try {

      setPublishing(true);

      const formData = new FormData();

      formData.append("caption", caption);
      formData.append("clubName", clubName);
      formData.append("postType", "club");

      if (image) {
        formData.append("image", image);
      }

      await apiRequest("/posts/create", {
        method: "POST",
        body: formData,
      });

      setCaption("");
      setClubName("");
      setImage(null);

      setShowCreateModal(false);

      await fetchPosts();

      setActiveTab("posts");

      showToast("Post published successfully!");

    } catch (error) {

      showToast(error.message);

    } finally {

      setPublishing(false);

    }

  };

  // LIKE / UNLIKE POST
  const handleLike = async (postId) => {

    try {

      const data = await apiRequest(
        `/posts/${postId}/like`,
        {
          method: "PUT",
        }
      );

      setPosts((previousPosts) =>
        previousPosts.map((post) => {

          if (post._id !== postId) {
            return post;
          }

          return {
            ...post,

            likesCount:
              data.likesCount ?? post.likesCount,

            isLiked:
              data.liked ?? !post.isLiked,
          };

        })
      );

    } catch (error) {

      showToast(error.message);

    }

  };

  // ADD COMMENT
  const handleComment = async (postId) => {

    const text = commentInputs[postId]?.trim();

    if (!text) return;

    try {

      const data = await apiRequest(
        `/posts/${postId}/comments`,
        {
          method: "POST",

          body: JSON.stringify({
            text,
          }),
        }
      );

      setCommentInputs((previous) => ({
        ...previous,
        [postId]: "",
      }));

      await fetchPosts();

      showToast(data.message || "Comment added");

    } catch (error) {

      showToast(error.message);

    }

  };

  // DELETE POST
  const handleDelete = async (postId) => {

    const confirmed = window.confirm(
      "Are you sure you want to delete this post?"
    );

    if (!confirmed) return;

    try {

      await apiRequest(`/posts/${postId}`, {
        method: "DELETE",
      });

      setPosts((previousPosts) =>
        previousPosts.filter(
          (post) => post._id !== postId
        )
      );

      showToast("Post deleted successfully");

    } catch (error) {

      showToast(error.message);

    }

  };

  // PAGE UI
  return (

    <div className="explore-page">

      {/* HERO SECTION */}
      <section className="explore-hero">

        <div className="explore-hero-content">

          <h1>
            Explore Your Campus
          </h1>

          <p>
            Discover clubs, events and activities happening
            around your college.
          </p>

          <input
            type="text"
            placeholder="Search events, clubs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

        </div>

      </section>

      {/* NAVIGATION TABS */}
      <div className="explore-tabs">

        <button
          className={
            activeTab === "events" ? "active" : ""
          }
          onClick={() => setActiveTab("events")}
        >
          Upcoming Events
        </button>

        <button
          className={
            activeTab === "posts" ? "active" : ""
          }
          onClick={() => setActiveTab("posts")}
        >
          Club Posts
        </button>

      </div>

      {/* EVENTS SECTION */}
      {activeTab === "events" && (

        <section className="explore-section">

          <div className="section-heading">

            <div>
              <h2>
                Campus Events
              </h2>

              <p>
                Stay updated with upcoming activities.
              </p>
            </div>

          </div>

          {/* CATEGORY FILTERS */}
          <div className="category-filters">

            {categories.map((category) => (

              <button
                key={category}
                className={
                  selectedCategory === category
                    ? "active"
                    : ""
                }
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>

            ))}

          </div>

          {/* EVENTS DISPLAY */}
          {loadingEvents ? (

            <p className="loading-message">
              Loading events...
            </p>

          ) : filteredEvents.length === 0 ? (

            <div className="empty-state">

              <h3>
                No upcoming events found
              </h3>

              <p>
                New campus events will appear here.
              </p>

            </div>

          ) : (

            <div className="events-grid">

              {filteredEvents.map((event) => (

                <EventCard
                  key={event._id}
                  event={event}
                />

              ))}

            </div>

          )}

        </section>

      )}

      {/* CLUB POSTS SECTION */}
      {activeTab === "posts" && (

        <section className="explore-section">

          <div className="section-heading">

            <div>

              <h2>
                Club Updates
              </h2>

              <p>
                See what's happening in campus clubs.
              </p>

            </div>

            <button
              className="create-post-btn"
              onClick={() => setShowCreateModal(true)}
            >
              + Create Post
            </button>

          </div>

          {/* POSTS DISPLAY */}
          {loadingPosts ? (

            <p className="loading-message">
              Loading club posts...
            </p>

          ) : posts.length === 0 ? (

            <div className="empty-state">

              <h3>
                No club posts yet
              </h3>

              <p>
                Be the first to share an update!
              </p>

            </div>

          ) : (

            <div className="posts-container">

              {posts.map((post) => (

                <PostCard
                  key={post._id}
                  post={post}
                  onLike={handleLike}
                  onComment={handleComment}
                  onDelete={handleDelete}
                  currentUserId={currentUserId}
                  commentText={
                    commentInputs[post._id] || ""
                  }
                  setCommentText={(value) =>
                    setCommentInputs((previous) => ({
                      ...previous,
                      [post._id]: value,
                    }))
                  }
                />

              ))}

            </div>

          )}

        </section>

      )}

      {/* CREATE POST MODAL */}
      {showCreateModal && (

        <div className="modal-overlay">

          <div className="create-post-modal">

            <button
              className="modal-close"
              onClick={() => setShowCreateModal(false)}
            >
              ×
            </button>

            <h2>
              Create Club Post
            </h2>

            <form onSubmit={publishPost}>

              <label>
                Club Name
              </label>

              <input
                type="text"
                placeholder="Enter club name"
                value={clubName}
                onChange={(e) =>
                  setClubName(e.target.value)
                }
                required
              />

              <label>
                Caption
              </label>

              <textarea
                placeholder="What's happening in your club?"
                value={caption}
                onChange={(e) =>
                  setCaption(e.target.value)
                }
                required
              />

              <label>
                Upload Image
              </label>

              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setImage(e.target.files?.[0] || null)
                }
              />

              <button
                type="submit"
                disabled={publishing}
              >
                {publishing
                  ? "Publishing..."
                  : "Publish Post"}
              </button>

            </form>

          </div>

        </div>

      )}

      {/* TOAST MESSAGE */}
      {toast && (

        <div className="explore-toast">
          {toast}
        </div>

      )}

    </div>

  );

};

export default ExplorePage;