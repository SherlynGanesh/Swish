import React, { useState } from "react";

const EventCard = ({ event }) => {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <>
      <div className="event-card">
        <img
          src={event.image || "https://placehold.co/600x400?text=Campus+Event"}
          alt={event.title || event.name || "Event"}
          className="event-image"
        />

        <div className="event-content">
          <h3>{event.title || event.name}</h3>

          <p>📅 {event.date}</p>
          <p>📍 {event.venue || event.location}</p>
          <button
  type="button"
  onClick={() => setShowDetails(true)}
  style={{
    display: "block",
    marginTop: "18px",
    padding: "12px 22px",
    background: "#5946b8",
    color: "white",
    border: "none",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: "600"
  }}
>
  View Details
        </div>
      </div>

      {showDetails && (
        <div className="event-modal-overlay">
          <div className="event-modal">

            <button
              className="event-close"
              onClick={() => setShowDetails(false)}
            >
              ×
            </button>

            <img
              src={event.image || "https://placehold.co/600x400?text=Campus+Event"}
              alt="Event"
            />

            <h2>{event.title || event.name}</h2>

            <p>📅 Date: {event.date}</p>
            <p>⏰ Time: {event.time || "To be announced"}</p>
            <p>📍 Venue: {event.venue || event.location || "To be announced"}</p>
            <p>🏢 Organized by: {event.organizer || "College Club"}</p>

            <p>{event.description || "More event details coming soon."}</p>

            <button onClick={() => setShowDetails(false)}>
              Close
            </button>

            <button onClick={() => alert("Registration details coming soon!")}>
              Register Now
            </button>

          </div>
        </div>
      )}
    </>
  );
};

export default EventCard;