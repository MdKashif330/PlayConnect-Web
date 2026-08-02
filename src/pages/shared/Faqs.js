import React, { useState } from "react";
import { FiChevronDown } from "react-icons/fi";
import "./Static.css";

const SECTIONS = [
  {
    title: "Getting started",
    items: [
      {
        q: "Do I need approval from an admin to use PlayConnect?",
        a: "No. Sign up, enter the 6-digit code we email you, and your account is ready. Email verification replaced the old manual approval step, so there's no waiting.",
      },
      {
        q: "What's the difference between a player and a venue manager account?",
        a: "Players browse grounds, book slots, join events and request refunds. Venue managers list venues and courts, set pricing, approve bookings, verify payments and run events. You choose which one you are at signup.",
      },
      {
        q: "I didn't get my verification code.",
        a: "Check your spam folder first. The code expires after 10 minutes — use the resend button on the verification screen to get a fresh one.",
      },
    ],
  },
  {
    title: "Booking",
    items: [
      {
        q: "How does hourly booking work?",
        a: "Every court is bookable in one-hour slots. Select as many as you like — consecutive hours are automatically merged into a single reservation, and non-consecutive ones become separate bookings.",
      },
      {
        q: "Why can't I select some time slots?",
        a: "Greyed-out slots have already passed today, and red ones are booked by someone else. If the whole day is blocked, the manager has marked it as a closure.",
      },
      {
        q: "Can I cancel a booking?",
        a: "Yes, while it's still pending or awaiting payment. Once a manager confirms it, contact the venue directly and raise a refund request if you've already paid.",
      },
    ],
  },
  {
    title: "Payments and refunds",
    items: [
      {
        q: "How do I pay?",
        a: "It depends on what the venue accepts: cash at the gate, or EasyPaisa, JazzCash and bank transfer. For transfers you upload a screenshot as proof and the manager verifies it.",
      },
      {
        q: "My payment proof was rejected. What now?",
        a: "The manager leaves a reason on the booking. Fix the issue — usually a wrong amount or an unreadable screenshot — and submit again from the booking page.",
      },
      {
        q: "How long do refunds take?",
        a: "Managers review requests from their dashboard. Once approved they transfer to the account details you provided, then mark the request as paid.",
      },
    ],
  },
  {
    title: "For venue managers",
    items: [
      {
        q: "How do I start taking bookings?",
        a: "Add a venue, then add at least one court with its sport, dimensions, hourly price and accepted payment methods. Your courts go live for players immediately.",
      },
      {
        q: "How do I close a venue for a few days?",
        a: "Use Vacations to block a date range. Those days disappear from the booking calendar until you remove the closure.",
      },
      {
        q: "What's the booking pipeline?",
        a: "New requests arrive as Pending. You can confirm them directly, or request payment first — which moves them to Awaiting payment, then Verify payment once the customer uploads proof.",
      },
    ],
  },
];

const Faqs = () => {
  const [open, setOpen] = useState("0-0");

  return (
    <div className="static-page container-narrow">
      <div className="page-head">
        <div>
          <h1>Frequently asked questions</h1>
          <p>Everything about signing up, booking, paying and managing venues.</p>
        </div>
      </div>

      {SECTIONS.map((section, si) => (
        <section key={section.title} className="faq-section">
          <h2 className="section-title">{section.title}</h2>
          <div className="card faq-list">
            {section.items.map((item, ii) => {
              const key = `${si}-${ii}`;
              const isOpen = open === key;
              return (
                <div className={`faq-item ${isOpen ? "open" : ""}`} key={key}>
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : key)}
                    aria-expanded={isOpen}
                  >
                    <span>{item.q}</span>
                    <FiChevronDown />
                  </button>
                  {isOpen && <p>{item.a}</p>}
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
};

export default Faqs;
