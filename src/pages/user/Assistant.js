import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiMapPin, FiSend } from "react-icons/fi";
import { chatbotAPI, userAPI } from "../../services/api";
import { useToast } from "../../contexts/ToastContext";
import { getImageUrl } from "../../config";
import { money } from "../../utils/format";
import "./Assistant.css";

const GREETING = {
  from: "bot",
  text: "Hi! I can help you find an available court. Try asking something like \"football ground tomorrow 6pm to 7pm within 10km\".",
  suggestions: [
    "Show me venues near me",
    "Badminton court tonight",
    "Cricket ground this weekend",
  ],
};

const Assistant = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const endRef = useRef(null);

  const [messages, setMessages] = useState([GREETING]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [coords, setCoords] = useState(null);

  // Sharing location lets the bot rank venues by distance.
  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next = {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        };
        setCoords(next);
        userAPI.updateLocation(next.latitude, next.longitude).catch(() => {});
      },
      () => {},
    );
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const send = async (text) => {
    const message = (text ?? input).trim();
    if (!message || sending) return;

    setMessages((prev) => [...prev, { from: "user", text: message }]);
    setInput("");
    setSending(true);

    try {
      const reply = await chatbotAPI.query(message, coords);
      setMessages((prev) => [
        ...prev,
        {
          from: "bot",
          text: reply?.text || "I couldn't find anything for that.",
          venues: reply?.showVenues ? reply.venues || [] : [],
          suggestions: reply?.suggestions || [],
        },
      ]);
    } catch (error) {
      toast.error(error.message || "The assistant is unavailable right now.");
      setMessages((prev) => [
        ...prev,
        {
          from: "bot",
          text: "Sorry, I couldn't reach the server. Please try again.",
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="assistant">
      <div className="page-head">
        <div>
          <h1>Booking assistant</h1>
          <p>
            Ask in plain English and I&apos;ll find open slots.
            {coords ? " Using your current location." : ""}
          </p>
        </div>
      </div>

      <div className="assistant-window card">
        <div className="assistant-messages">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`assistant-msg assistant-msg-${msg.from}`}
            >
              <div className="assistant-bubble">{msg.text}</div>

              {msg.venues?.length > 0 && (
                <div className="assistant-venues">
                  {msg.venues.map((venue) => (
                    <div className="assistant-venue" key={venue._id}>
                      {venue.images?.[0] && (
                        <img src={getImageUrl(venue.images[0])} alt="" />
                      )}
                      <div className="assistant-venue-body">
                        <strong>{venue.name}</strong>
                        <span className="muted">
                          <FiMapPin size={11} />{" "}
                          {venue.location?.address || "Location not set"}
                        </span>
                        {venue.priceFrom > 0 && (
                          <span className="assistant-venue-price">
                            from {money(venue.priceFrom)}/hr
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        className="btn btn-role btn-sm"
                        onClick={() => navigate(`/book?venueId=${venue._id}`)}
                      >
                        Book
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {msg.suggestions?.length > 0 && (
                <div className="assistant-suggestions">
                  {msg.suggestions.map((s) => (
                    <button
                      type="button"
                      key={s}
                      className="chip"
                      onClick={() => send(s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}

          {sending && (
            <div className="assistant-msg assistant-msg-bot">
              <div className="assistant-bubble assistant-typing">
                <span />
                <span />
                <span />
              </div>
            </div>
          )}

          <div ref={endRef} />
        </div>

        <form
          className="assistant-composer"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about venues, sports or time slots..."
          />
          <button
            type="submit"
            className="btn btn-role"
            disabled={sending || !input.trim()}
          >
            <FiSend />
          </button>
        </form>
      </div>
    </div>
  );
};

export default Assistant;
