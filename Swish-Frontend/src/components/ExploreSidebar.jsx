
import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  CalendarDays, MapPin, Heart, MessageCircle, Send,
  Pencil, Trash2, X, Clock, ExternalLink, Users,
} from "lucide-react";
import "./explore-sidebar.css";

const API = "http://localhost:5000/api/explore";
const CATEGORIES = ["All", "Hackathons", "Events", "Workshops"];

const categoryToApi = {
  Hackathons: "Hackathon",
  Events: "Event",
  Workshops: "Workshop",
};

const authHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem("token") || sessionStorage.getItem("token") || ""}`,
});

const formatDate = (value) =>
  new Date(value).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "2-digit",
    month: "short",
  });

const formatTime = (value) =>
  new Date(value).toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });

const initials = (value = "") =>
  value.split(/\s+/).filter(Boolean).slice(0, 2)
    .map((part) => part[0]).join("").toUpperCase() || "C";

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { ...authHeaders(), ...(options.headers || {}) },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Request failed.");
  }

  return data;
}

export default function ExploreSidebar() {
  const [category, setCategory] = useState("All");
  const [events, setEvents] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [clubPosts, setClubPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedComments, setExpandedComments] = useState({});
  const [commentInputs, setCommentInputs] = useState({});
  const [busy, setBusy] = useState({});
  const [postDrafts, setPostDrafts] = useState({});
  const [editingPost, setEditingPost] = useState(null);
  const [editingEvent, setEditingEvent] = useState(null);
  const [eventSaving, setEventSaving] = useState(false);
  const [clockNow, setClockNow] = useState(Date.now());
  const [previewCover, setPreviewCover] = useState(null);

  useEffect(() => {
    const timer = window.setInterval(() => setClockNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const countdownFor = (event) => {
    if (event.showCountdown === false) return "";

    const start = new Date(event.startAt).getTime();
    const end = event.endAt
      ? new Date(event.endAt).getTime()
      : start + 2 * 60 * 60 * 1000;

    const remaining = start - clockNow;

    if (remaining > 0) {
      const days = Math.floor(remaining / 86400000);
      const hours = Math.floor((remaining % 86400000) / 3600000);
      const minutes = Math.floor((remaining % 3600000) / 60000);
      const seconds = Math.floor((remaining % 60000) / 1000);

      return `Starts in ${days}d ${hours}h ${minutes}m ${seconds}s`;
    }

    if (end > clockNow) return "Happening now";

    return "Event ended";
  };

  const fetchExplore = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params =
        category === "All"
          ? ""
          : `?category=${encodeURIComponent(categoryToApi[category])}`;

      const [eventData, clubData, postData] = await Promise.all([
        request(`${API}/events${params}`),
        request(`${API}/clubs`),
        request(`${API}/club-posts`),
      ]);

      setEvents(
        (eventData.events || [])
          .slice()
          .sort((a, b) => new Date(a.startAt) - new Date(b.startAt))
      );

      setClubs(clubData.clubs || []);
      setClubPosts(postData.posts || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [category]);

  useEffect(() => {
    fetchExplore();
  }, [fetchExplore]);

  useEffect(() => {
    const refresh = () => fetchExplore();

    window.addEventListener("swish-explore-refresh", refresh);

    return () =>
      window.removeEventListener("swish-explore-refresh", refresh);
  }, [fetchExplore]);

  const toLocalDateTime = (value) => {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "";

    const local = new Date(
      date.getTime() - date.getTimezoneOffset() * 60000
    );

    return local.toISOString().slice(0, 16);
  };

  const beginEditEvent = (event) => {
    setEditingEvent({
      id: event._id,
      title: event.title || "",
      category: event.category || "Event",
      description: event.description || "",
      venue: event.venue || "",
      startAt: toLocalDateTime(event.startAt),
      endAt: toLocalDateTime(event.endAt),
      registrationUrl: event.registrationUrl || "",
      registrationLabel: event.registrationLabel || "Register now",
      capacity: event.capacity ?? "",
      highlights: Array.isArray(event.highlights)
        ? event.highlights.join(", ")
        : "",
      showCountdown: event.showCountdown !== false,
      cover: null,
      rulebook: null,
    });
  };

  const updateEditingEvent = (field, value) => {
    setEditingEvent((current) =>
      current ? { ...current, [field]: value } : current
    );
  };

  const saveEditedEvent = async () => {
    if (!editingEvent) return;

    if (
      !editingEvent.title.trim() ||
      !editingEvent.description.trim() ||
      !editingEvent.venue.trim() ||
      !editingEvent.startAt
    ) {
      window.alert(
        "Title, description, venue and start date are required."
      );
      return;
    }

    const form = new FormData();

    [
      "title",
      "category",
      "description",
      "venue",
      "startAt",
      "endAt",
      "registrationUrl",
      "registrationLabel",
      "capacity",
      "highlights",
    ].forEach((key) => {
      form.append(key, editingEvent[key] ?? "");
    });

    form.append("showCountdown", String(editingEvent.showCountdown));

    if (editingEvent.cover) {
      form.append("cover", editingEvent.cover);
    }

    if (editingEvent.rulebook) {
      form.append("rulebook", editingEvent.rulebook);
    }

    setEventSaving(true);

    try {
      await request(`${API}/events/${editingEvent.id}`, {
        method: "PATCH",
        body: form,
      });

      setEditingEvent(null);
      await fetchExplore();

      window.alert("Event updated successfully.");
    } catch (err) {
      window.alert(err.message);
    } finally {
      setEventSaving(false);
    }
  };

  const removeEvent = async (eventId) => {
    if (!window.confirm("Delete this event? This cannot be undone.")) {
      return;
    }

    try {
      await request(`${API}/events/${eventId}`, {
        method: "DELETE",
      });

      setEvents((current) =>
        current.filter((event) => event._id !== eventId)
      );

      if (editingEvent?.id === eventId) {
        setEditingEvent(null);
      }
    } catch (err) {
      window.alert(err.message);
    }
  };

  const toggleEventLike = async (eventId) => {
    setBusy((prev) => ({
      ...prev,
      [`event-${eventId}`]: true,
    }));

    try {
      const result = await request(
        `${API}/events/${eventId}/like`,
        { method: "POST" }
      );

      setEvents((prev) =>
        prev.map((event) =>
          event._id === eventId
            ? {
                ...event,
                isLiked: result.isLiked,
                likesCount: result.likesCount,
              }
            : event
        )
      );
    } catch (err) {
      window.alert(err.message);
    } finally {
      setBusy((prev) => ({
        ...prev,
        [`event-${eventId}`]: false,
      }));
    }
  };

  const submitEventComment = async (eventId) => {
    const text = (commentInputs[`event-${eventId}`] || "").trim();

    if (!text) return;

    setBusy((prev) => ({
      ...prev,
      [`comment-event-${eventId}`]: true,
    }));

    try {
      const result = await request(
        `${API}/events/${eventId}/comments`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text }),
        }
      );

      setEvents((prev) =>
        prev.map((event) =>
          event._id === eventId
            ? { ...event, comments: result.comments }
            : event
        )
      );

      setCommentInputs((prev) => ({
        ...prev,
        [`event-${eventId}`]: "",
      }));
    } catch (err) {
      window.alert(err.message);
    } finally {
      setBusy((prev) => ({
        ...prev,
        [`comment-event-${eventId}`]: false,
      }));
    }
  };

  const toggleClubPostLike = async (postId) => {
    try {
      const result = await request(
        `${API}/club-posts/${postId}/like`,
        { method: "POST" }
      );

      setClubPosts((prev) =>
        prev.map((post) =>
          post._id === postId
            ? {
                ...post,
                isLiked: result.isLiked,
                likesCount: result.likesCount,
              }
            : post
        )
      );
    } catch (err) {
      window.alert(err.message);
    }
  };

  const submitClubPostComment = async (postId) => {
    const text = (commentInputs[`post-${postId}`] || "").trim();

    if (!text) return;

    try {
      const result = await request(
        `${API}/club-posts/${postId}/comments`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text }),
        }
      );

      setClubPosts((prev) =>
        prev.map((post) =>
          post._id === postId
            ? { ...post, comments: result.comments }
            : post
        )
      );

      setCommentInputs((prev) => ({
        ...prev,
        [`post-${postId}`]: "",
      }));
    } catch (err) {
      window.alert(err.message);
    }
  };

  const publishClubPost = async (clubId) => {
    const draft = postDrafts[clubId] || "";

    if (!draft.trim()) return;

    try {
      const data = await request(`${API}/clubs/${clubId}/posts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: draft }),
      });

      setClubPosts((prev) => [
        {
          ...data.post,
          isAdmin: true,
          likesCount: 0,
          isLiked: false,
          comments: [],
        },
        ...prev,
      ]);

      setPostDrafts((prev) => ({
        ...prev,
        [clubId]: "",
      }));
    } catch (err) {
      window.alert(err.message);
    }
  };

  const saveEditedPost = async () => {
    if (!editingPost?.content.trim()) return;

    try {
      const data = await request(
        `${API}/club-posts/${editingPost.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: editingPost.content }),
        }
      );

      setClubPosts((prev) =>
        prev.map((post) =>
          post._id === editingPost.id
            ? { ...post, ...data.post }
            : post
        )
      );

      setEditingPost(null);
    } catch (err) {
      window.alert(err.message);
    }
  };

  const deleteClubPost = async (postId) => {
    if (!window.confirm("Delete this club post?")) return;

    try {
      await request(`${API}/club-posts/${postId}`, {
        method: "DELETE",
      });

      setClubPosts((prev) =>
        prev.filter((post) => post._id !== postId)
      );
    } catch (err) {
      window.alert(err.message);
    }
  };

  // Hide completed events from the Campus Activities sidebar.
  // Upcoming and ongoing events remain visible.
  // If endAt is missing, the event is considered 2 hours long.
  // Invalid dates are kept to avoid hiding events accidentally.
  const visibleEvents = events.filter((event) => {
    const start = new Date(event.startAt).getTime();

    if (!Number.isFinite(start)) return true;

    const end = event.endAt
      ? new Date(event.endAt).getTime()
      : start + 2 * 60 * 60 * 1000;

    if (!Number.isFinite(end)) return true;

    return end > clockNow;
  });

  return (
    <aside className="swish-explore" id="swish-explore-sidebar">
      <div className="swish-explore-heading">
        <div>
          <h2>Campus Activities</h2>
          <p>Events and hackathons by college clubs</p>
        </div>

        <button
          className="swish-explore-refresh"
          onClick={fetchExplore}
          title="Refresh activities"
          aria-label="Refresh activities"
        >
          ↻
        </button>
      </div>

      <div
        className="swish-explore-filters"
        aria-label="Filter campus activities"
      >
        {CATEGORIES.map((item) => (
          <button
            key={item}
            className={category === item ? "selected" : ""}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="swish-explore-state">
          Loading campus activities…
        </div>
      ) : error ? (
        <div className="swish-explore-state error">
          {error}
          <button onClick={fetchExplore}>Try again</button>
        </div>
      ) : visibleEvents.length === 0 ? (
        <div className="swish-explore-state">
          <span>📅</span>
          <strong>No upcoming activities</strong>
          <small>New campus events will appear here.</small>
        </div>
      ) : (
        visibleEvents.map((event) => (
          <article className="swish-event-card" key={event._id}>
            <button
              type="button"
              className={`swish-event-cover${event.coverImageUrl ? " has-cover" : ""}`}
              onClick={() =>
                event.coverImageUrl &&
                setPreviewCover(event.coverImageUrl)
              }
              style={
                event.coverImageUrl
                  ? { backgroundImage: `url(${event.coverImageUrl})` }
                  : undefined
              }
              aria-label={
                event.coverImageUrl
                  ? `View cover image for ${event.title}`
                  : event.title
              }
            >
              {!event.coverImageUrl && <span>{event.title}</span>}
            </button>

            <div className="swish-event-content">
              <div className="swish-event-clubline">
                <span className="swish-event-club-avatar">
                  {initials(event.club?.shortName || event.club?.name)}
                </span>

                <strong>{event.club?.name || "Campus Club"}</strong>

                <span
                  className={`swish-event-category ${event.category.toLowerCase()}`}
                >
                  {event.category}
                </span>
              </div>

              <h3>{event.title}</h3>

              <div className="swish-event-meta">
                <CalendarDays size={15} />
                <span>
                  {formatDate(event.startAt)}, {formatTime(event.startAt)}
                </span>
              </div>

              <div className="swish-event-meta">
                <MapPin size={15} />
                <span>{event.venue}</span>
              </div>

              <p className="swish-event-description">
                {event.description}
              </p>

              {event.highlights?.length > 0 && (
                <div className="swish-event-highlights">
                  {event.highlights.map((item, index) => (
                    <span key={`${event._id}-highlight-${index}`}>
                      {item}
                    </span>
                  ))}
                </div>
              )}

              {event.showCountdown !== false && (
                <div
                  className={`swish-event-countdown${
                    countdownFor(event) === "Event ended"
                      ? " swish-event-past"
                      : ""
                  }`}
                >
                  <Clock size={14} />
                  <strong>{countdownFor(event)}</strong>
                </div>
              )}

              {event.capacity && (
                <div className="swish-event-meta">
                  <Users size={14} />
                  <span>Limited to {event.capacity} participants</span>
                </div>
              )}

              {event.rulebookUrl && (
                <div className="swish-event-rulebook">
                  <a
                    href={event.rulebookUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    📘 View rulebook (PDF)
                  </a>

                  <a
                    href={event.rulebookUrl}
                    download={event.rulebookFileName || "event-rulebook.pdf"}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Download
                  </a>
                </div>
              )}

              {event.registrationUrl && (
                <a
                  className="swish-event-register"
                  href={event.registrationUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <ExternalLink size={14} />
                  {event.registrationLabel || "Register now"}
                </a>
              )}

              <div className="swish-event-actions">
                <button
                  className={event.isLiked ? "liked" : ""}
                  onClick={() => toggleEventLike(event._id)}
                  disabled={busy[`event-${event._id}`]}
                >
                  <Heart
                    size={17}
                    fill={event.isLiked ? "currentColor" : "none"}
                  />
                  {event.likesCount || 0}
                </button>

                <button
                  onClick={() =>
                    setExpandedComments((prev) => ({
                      ...prev,
                      [`event-${event._id}`]:
                        !prev[`event-${event._id}`],
                    }))
                  }
                >
                  <MessageCircle size={17} />
                  {event.comments?.length || 0}
                </button>
              </div>

              {event.isAdmin && (
                <div className="swish-event-admin-actions">
                  <button
                    type="button"
                    onClick={() => beginEditEvent(event)}
                  >
                    <Pencil size={14} />
                    Edit event
                  </button>

                  <button
                    type="button"
                    onClick={() => removeEvent(event._id)}
                  >
                    <Trash2 size={14} />
                    Delete event
                  </button>
                </div>
              )}

              {editingEvent?.id === event._id && (
                <div className="swish-event-form swish-event-edit-form">
                  <div className="swish-event-form-grid">
                    <input
                      className="wide"
                      value={editingEvent.title}
                      onChange={(e) =>
                        updateEditingEvent("title", e.target.value)
                      }
                      placeholder="Event title *"
                      maxLength={140}
                    />

                    <select
                      value={editingEvent.category}
                      onChange={(e) =>
                        updateEditingEvent("category", e.target.value)
                      }
                    >
                      <option value="Event">Event</option>
                      <option value="Hackathon">Hackathon</option>
                      <option value="Workshop">Workshop</option>
                    </select>

                    <input
                      value={editingEvent.venue}
                      onChange={(e) =>
                        updateEditingEvent("venue", e.target.value)
                      }
                      placeholder="Venue *"
                    />

                    <input
                      type="datetime-local"
                      value={editingEvent.startAt}
                      onChange={(e) =>
                        updateEditingEvent("startAt", e.target.value)
                      }
                      aria-label="Event start date and time"
                    />

                    <input
                      type="datetime-local"
                      value={editingEvent.endAt}
                      onChange={(e) =>
                        updateEditingEvent("endAt", e.target.value)
                      }
                      aria-label="Event end date and time"
                    />

                    <input
                      type="number"
                      min="1"
                      value={editingEvent.capacity}
                      onChange={(e) =>
                        updateEditingEvent("capacity", e.target.value)
                      }
                      placeholder="Participant limit"
                    />

                    <input
                      className="wide"
                      type="url"
                      value={editingEvent.registrationUrl}
                      onChange={(e) =>
                        updateEditingEvent("registrationUrl", e.target.value)
                      }
                      placeholder="Registration link"
                    />

                    <input
                      className="wide"
                      value={editingEvent.registrationLabel}
                      onChange={(e) =>
                        updateEditingEvent("registrationLabel", e.target.value)
                      }
                      placeholder="Registration button label"
                    />

                    <input
                      className="wide"
                      value={editingEvent.highlights}
                      onChange={(e) =>
                        updateEditingEvent("highlights", e.target.value)
                      }
                      placeholder="Highlights, comma separated"
                    />

                    <div>
                      <label>Replace cover image</label>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={(e) =>
                          updateEditingEvent(
                            "cover",
                            e.target.files?.[0] || null
                          )
                        }
                      />
                    </div>

                    <div>
                      <label>
                        Upload / replace rulebook (PDF, up to 10 MB)
                      </label>
                      <input
                        type="file"
                        accept="application/pdf,.pdf"
                        onChange={(e) => {
                          const file = e.target.files?.[0] || null;

                          if (file && file.size > 10 * 1024 * 1024) {
                            window.alert(
                              "Rulebook must be 10 MB or smaller."
                            );
                            e.target.value = "";
                            return;
                          }

                          updateEditingEvent("rulebook", file);
                        }}
                      />
                    </div>
                  </div>

                  <textarea
                    className="wide"
                    value={editingEvent.description}
                    onChange={(e) =>
                      updateEditingEvent("description", e.target.value)
                    }
                    placeholder="Event description *"
                    maxLength={2000}
                  />

                  <label>
                    <input
                      type="checkbox"
                      checked={editingEvent.showCountdown}
                      onChange={(e) =>
                        updateEditingEvent(
                          "showCountdown",
                          e.target.checked
                        )
                      }
                    />
                    Show countdown
                  </label>

                  <div className="swish-member-actions">
                    <button
                      type="button"
                      disabled={eventSaving}
                      onClick={saveEditedEvent}
                    >
                      {eventSaving ? "Saving..." : "Save changes"}
                    </button>

                    <button
                      type="button"
                      onClick={() => setEditingEvent(null)}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {expandedComments[`event-${event._id}`] && (
                <div className="swish-event-comments">
                  {(event.comments || []).map((comment) => (
                    <p key={comment._id}>
                      <strong>
                        {comment.user?.fullName || "Student"}
                      </strong>{" "}
                      {comment.text}
                    </p>
                  ))}

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      submitEventComment(event._id);
                    }}
                  >
                    <input
                      value={commentInputs[`event-${event._id}`] || ""}
                      onChange={(e) =>
                        setCommentInputs((prev) => ({
                          ...prev,
                          [`event-${event._id}`]: e.target.value,
                        }))
                      }
                      placeholder="Add a comment"
                      maxLength={500}
                    />

                    <button
                      type="submit"
                      disabled={busy[`comment-event-${event._id}`]}
                      aria-label="Send comment"
                    >
                      <Send size={15} />
                    </button>
                  </form>
                </div>
              )}
            </div>
          </article>
        ))
      )}

      {clubPosts.length > 0 && (
        <section className="swish-club-posts">
          <h3>From campus clubs</h3>

          {clubPosts.map((post) => (
            <article className="swish-club-post" key={post._id}>
              <div className="swish-club-post-head">
                <span className="swish-event-club-avatar">
                  {initials(post.club?.shortName || post.club?.name)}
                </span>

                <div>
                  <strong>{post.club?.name}</strong>
                  <small>{post.author?.fullName || "Club admin"}</small>
                </div>

                {post.isAdmin && (
                  <div className="swish-club-post-manage">
                    <button
                      title="Edit post"
                      onClick={() =>
                        setEditingPost({
                          id: post._id,
                          content: post.content,
                        })
                      }
                    >
                      <Pencil size={14} />
                    </button>

                    <button
                      title="Delete post"
                      onClick={() => deleteClubPost(post._id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                )}
              </div>

              {editingPost?.id === post._id ? (
                <div className="swish-edit-post">
                  <textarea
                    value={editingPost.content}
                    onChange={(e) =>
                      setEditingPost((prev) => ({
                        ...prev,
                        content: e.target.value,
                      }))
                    }
                  />

                  <button onClick={saveEditedPost}>Save</button>
                  <button onClick={() => setEditingPost(null)}>
                    Cancel
                  </button>
                </div>
              ) : (
                <p>{post.content}</p>
              )}

              {post.imageUrl && (
                <img src={post.imageUrl} alt="Club post" />
              )}

              <div className="swish-club-post-actions">
                <button
                  className={post.isLiked ? "liked" : ""}
                  onClick={() => toggleClubPostLike(post._id)}
                >
                  <Heart
                    size={16}
                    fill={post.isLiked ? "currentColor" : "none"}
                  />
                  {post.likesCount || 0}
                </button>

                <button
                  onClick={() =>
                    setExpandedComments((prev) => ({
                      ...prev,
                      [`post-${post._id}`]:
                        !prev[`post-${post._id}`],
                    }))
                  }
                >
                  <MessageCircle size={16} />
                  {post.comments?.length || 0}
                </button>
              </div>

              {expandedComments[`post-${post._id}`] && (
                <div className="swish-event-comments">
                  {(post.comments || []).map((comment) => (
                    <p key={comment._id}>
                      <strong>
                        {comment.user?.fullName || "Student"}
                      </strong>{" "}
                      {comment.text}
                    </p>
                  ))}

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      submitClubPostComment(post._id);
                    }}
                  >
                    <input
                      value={commentInputs[`post-${post._id}`] || ""}
                      onChange={(e) =>
                        setCommentInputs((prev) => ({
                          ...prev,
                          [`post-${post._id}`]: e.target.value,
                        }))
                      }
                      placeholder="Add a comment"
                      maxLength={500}
                    />

                    <button type="submit" aria-label="Send comment">
                      <Send size={15} />
                    </button>
                  </form>
                </div>
              )}
            </article>
          ))}
        </section>
      )}

      {previewCover &&
        createPortal(
          <div
            className="swish-cover-preview-overlay"
            onClick={() => setPreviewCover(null)}
            role="presentation"
          >
            <button
              type="button"
              className="swish-cover-preview-close"
              aria-label="Close cover preview"
              onClick={() => setPreviewCover(null)}
            >
              <X size={24} />
            </button>

            <img
              src={previewCover}
              alt="Event cover"
              onClick={(e) => e.stopPropagation()}
            />
          </div>,
          document.body
        )}
    </aside>
  );
}
