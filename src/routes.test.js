import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import App from "./App";
import apiService from "./services/apiService";

jest.mock("./services/apiService", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
    upload: jest.fn(),
  },
}));

let session = null;

/**
 * Minimal stand-ins keyed by endpoint. Anything unmatched resolves to an empty
 * list, which every page treats as "nothing to show".
 */
const respond = (endpoint) => {
  if (endpoint === "/api/auth/me") return session;
  if (endpoint.startsWith("/api/bookings/manager/stats")) return {};
  if (/^\/api\/(venues|events\/public|courts)\/[^/]+$/.test(endpoint)) {
    return { _id: "x", name: "Sample", courts: [], images: [] };
  }
  return [];
};

const signIn = (user) => {
  session = user;
  localStorage.setItem("pc_token", "test-token");
  localStorage.setItem("pc_user", JSON.stringify(user));
};

const visit = (path) => window.history.pushState({}, "", path);

const PUBLIC_PATHS = ["/", "/venues", "/events", "/about", "/faqs", "/login", "/register"];

const USER_PATHS = [
  "/",
  "/venues",
  "/events",
  "/book",
  "/bookings",
  "/favorites",
  "/refunds",
  "/assistant",
  "/profile",
  "/profile/edit",
  "/profile/password",
  "/settings",
];

const MANAGER_PATHS = [
  "/manager",
  "/manager/bookings",
  "/manager/create-booking",
  "/manager/venues",
  "/manager/venues/new",
  "/manager/courts/new",
  "/manager/vacations",
  "/manager/events",
  "/manager/events/new",
  "/manager/refunds",
  "/profile",
  "/settings",
];

const ADMIN_PATHS = [
  "/admin",
  "/admin/users",
  "/admin/managers",
  "/admin/venues",
  "/admin/settings",
];

describe("every route renders", () => {
  let errorSpy;

  beforeEach(() => {
    localStorage.clear();
    session = null;
    apiService.get.mockImplementation((endpoint) =>
      Promise.resolve(respond(endpoint)),
    );
    apiService.post.mockResolvedValue({});
    apiService.put.mockResolvedValue({});
    apiService.delete.mockResolvedValue({});
    apiService.upload.mockResolvedValue({});
    errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    errorSpy.mockRestore();
  });

  const renderPath = async (path) => {
    visit(path);
    const view = render(<App />);
    await waitFor(() => {
      expect(document.body.textContent.length).toBeGreaterThan(0);
    });
    view.unmount();
  };

  test.each(PUBLIC_PATHS)("public %s", async (path) => {
    await renderPath(path);
  });

  test.each(USER_PATHS)("player %s", async (path) => {
    signIn({ _id: "u1", name: "Ayesha", role: "user" });
    await renderPath(path);
  });

  test.each(MANAGER_PATHS)("manager %s", async (path) => {
    signIn({ _id: "m1", name: "Bilal", role: "manager" });
    await renderPath(path);
  });

  test.each(ADMIN_PATHS)("admin %s", async (path) => {
    signIn({ _id: "a1", name: "Root", role: "admin" });
    await renderPath(path);
  });

  test("an unknown player path falls back to the home page", async () => {
    signIn({ _id: "u1", name: "Ayesha", role: "user" });
    visit("/definitely-not-a-page");
    render(<App />);
    await waitFor(() => {
      expect(window.location.pathname).toBe("/");
    });
    expect(screen.getAllByText(/Ayesha/i).length).toBeGreaterThan(0);
  });
});
