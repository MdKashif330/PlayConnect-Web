import React from "react";
import { Outlet } from "react-router-dom";

/**
 * Centres the standard public pages inside the same 1200px column the header
 * and footer use. The landing page sits outside this wrapper because its
 * sections need to bleed to the full width of the window.
 */
const PublicPage = () => (
  <div className="public-page">
    <div className="container">
      <Outlet />
    </div>
  </div>
);

export default PublicPage;
