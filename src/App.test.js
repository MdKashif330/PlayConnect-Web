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

/** Stands in for the signed-in account returned by GET /api/auth/me. */
let session = null;

const signIn = (user) => {
  session = user;
  localStorage.setItem("pc_token", "test-token");
  localStorage.setItem("pc_user", JSON.stringify(user));
};

describe("App shell", () => {
  beforeEach(() => {
    localStorage.clear();
    session = null;
    // CRA resets mocks between tests, so re-attach the implementations.
    apiService.get.mockImplementation((endpoint) =>
      Promise.resolve(endpoint === "/api/auth/me" ? session : []),
    );
    apiService.post.mockResolvedValue({});
    apiService.put.mockResolvedValue({});
    apiService.delete.mockResolvedValue({});
    apiService.upload.mockResolvedValue({});
  });

  test("shows the public site to anonymous visitors", async () => {
    render(<App />);
    await waitFor(() => {
      expect(screen.getByRole("link", { name: /log in/i })).toBeInTheDocument();
    });
    expect(screen.getByRole("link", { name: /sign up/i })).toBeInTheDocument();
  });

  test("routes a signed-in player to their portal", async () => {
    signIn({ _id: "u1", name: "Ayesha", role: "user" });

    render(<App />);
    await waitFor(() => {
      expect(
        screen.getAllByRole("link", { name: /my bookings/i })[0],
      ).toBeInTheDocument();
    });
  });

  test("routes a signed-in manager to the manager portal", async () => {
    signIn({ _id: "m1", name: "Bilal", role: "manager" });

    render(<App />);
    await waitFor(() => {
      expect(
        screen.getAllByRole("link", { name: /vacations/i })[0],
      ).toBeInTheDocument();
    });
  });

  test("routes a signed-in admin to the admin console", async () => {
    signIn({ _id: "a1", name: "Root", role: "admin" });

    render(<App />);
    await waitFor(() => {
      expect(
        screen.getByRole("link", { name: /managers/i }),
      ).toBeInTheDocument();
    });
    expect(screen.getByRole("link", { name: /players/i })).toBeInTheDocument();
  });
});
