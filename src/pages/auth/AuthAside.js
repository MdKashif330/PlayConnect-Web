import React from "react";
import { FiCalendar, FiCreditCard, FiMapPin, FiZap } from "react-icons/fi";

const POINTS = [
  { icon: <FiMapPin />, text: "Find grounds and courts near you" },
  { icon: <FiCalendar />, text: "Book hourly slots in a few clicks" },
  { icon: <FiCreditCard />, text: "Pay by EasyPaisa, JazzCash, bank or cash" },
  { icon: <FiZap />, text: "Join tournaments and community events" },
];

const AuthAside = ({
  title = "Your game starts here.",
  subtitle = "PlayConnect brings players and venue managers together — browse grounds, reserve slots and keep every booking in one place.",
}) => (
  <aside className="auth-aside">
    <div className="auth-aside-brand">
      <span className="auth-aside-mark">PC</span>
      <span>
        Play<strong>Connect</strong>
      </span>
    </div>

    <div className="auth-aside-copy">
      <h1>{title}</h1>
      <p>{subtitle}</p>
    </div>

    <div className="auth-aside-points">
      {POINTS.map((point) => (
        <div className="auth-aside-point" key={point.text}>
          {point.icon}
          <span>{point.text}</span>
        </div>
      ))}
    </div>
  </aside>
);

export default AuthAside;
