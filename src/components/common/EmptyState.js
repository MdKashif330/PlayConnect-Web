import React from "react";
import { FiInbox } from "react-icons/fi";
import "./EmptyState.css";

const EmptyState = ({ icon, title, description, action }) => (
  <div className="empty-state">
    <div className="empty-state-icon">{icon || <FiInbox />}</div>
    <h3>{title}</h3>
    {description && <p>{description}</p>}
    {action && <div className="empty-state-action">{action}</div>}
  </div>
);

export default EmptyState;
