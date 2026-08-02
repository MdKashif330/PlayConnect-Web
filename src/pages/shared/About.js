import React from "react";
import { Link } from "react-router-dom";
import {
  FiCalendar,
  FiCreditCard,
  FiMail,
  FiShield,
  FiUsers,
  FiZap,
} from "react-icons/fi";
import "./Static.css";

const PILLARS = [
  {
    icon: <FiCalendar />,
    title: "Real availability",
    text: "Slots update the moment somebody books, so you never double-book a court.",
  },
  {
    icon: <FiCreditCard />,
    title: "Local payments",
    text: "EasyPaisa, JazzCash, bank transfer or plain cash at the gate.",
  },
  {
    icon: <FiShield />,
    title: "Verified accounts",
    text: "Every signup confirms their email before they can book or list a venue.",
  },
  {
    icon: <FiUsers />,
    title: "Two sides, one app",
    text: "Players and venue managers work from the same live data.",
  },
  {
    icon: <FiZap />,
    title: "Events built in",
    text: "Managers host tournaments; players register in a couple of clicks.",
  },
];

const About = () => (
  <div className="static-page container-narrow">
    <div className="page-head">
      <div>
        <h1>About PlayConnect</h1>
        <p>Making it easy to find a ground and get on with the game.</p>
      </div>
    </div>

    <section className="card card-pad static-intro">
      <p>
        PlayConnect started with a simple frustration: finding an open football
        ground or badminton court meant a dozen phone calls and a lot of
        guesswork. We built one place where venue managers keep their
        availability up to date and players can book an hour the same way they
        book anything else online.
      </p>
      <p>
        Today the platform handles the whole cycle — discovery, booking, payment
        verification, cancellations and refunds — for both the people playing
        and the people running the facilities.
      </p>
    </section>

    <h2 className="section-title">What we focus on</h2>
    <div className="grid grid-auto">
      {PILLARS.map((p) => (
        <div className="card card-pad static-pillar" key={p.title}>
          <span className="static-pillar-icon">{p.icon}</span>
          <h3>{p.title}</h3>
          <p>{p.text}</p>
        </div>
      ))}
    </div>

    <section className="card card-pad static-contact">
      <FiMail />
      <div>
        <strong>Questions or feedback?</strong>
        <p>
          Reach us at <a href="mailto:support@playconnect.pk">support@playconnect.pk</a>{" "}
          or read the <Link to="/faqs">FAQs</Link>.
        </p>
      </div>
    </section>
  </div>
);

export default About;
