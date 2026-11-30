import React from "react";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import App from "./App";

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  global.fetch = jest.fn().mockImplementation(async (url, options = {}) => {
    if (String(url).endsWith("/Auth/me") && options.headers?.Authorization === "Bearer test-token") {
      return { ok: true, status: 200, json: async () => ({ success: true, data: {
        userID: 1, fullName: "Smit Pipalava", email: "admin@example.edu", role: "Admin", isActive: true,
      } }) };
    }
    return { ok: false, status: 401, json: async () => ({ success: false, message: "Not authenticated" }) };
  });
  jest.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
});

test("shows sign-in when there is no authenticated user", () => {
  render(<MemoryRouter initialEntries={["/"]}><App /></MemoryRouter>);
  expect(screen.getByRole("heading", { name: "Sign in" })).toBeInTheDocument();
});

test("a saved user without a token cannot open a protected role dashboard", async () => {
  localStorage.setItem("spmsUser", JSON.stringify({ role: "Faculty" }));
  render(<MemoryRouter initialEntries={["/faculty/dashboard"]}><App /></MemoryRouter>);

  expect(await screen.findByRole("heading", { name: "Sign in" })).toBeInTheDocument();
  expect(localStorage.getItem("spmsUser")).toBeNull();
});

test("logout clears both user and token and returns to sign-in", async () => {
  localStorage.setItem("spmsToken", "test-token");
  localStorage.setItem("spmsUser", JSON.stringify({ userId: 1, name: "Smit Pipalava", role: "Admin" }));
  render(<MemoryRouter initialEntries={["/admin/dashboard"]}><App /></MemoryRouter>);

  fireEvent.click(await screen.findByRole("button", { name: /Smit Pipalava/i }));
  const menuLogout = screen.getAllByRole("button", { name: "Logout" })[0];
  fireEvent.click(menuLogout);
  const dialog = screen.getByRole("dialog", { name: "Confirm Logout" });
  fireEvent.click(within(dialog).getByRole("button", { name: "Logout" }));

  await waitFor(() => expect(screen.getByRole("heading", { name: "Sign in" })).toBeInTheDocument());
  expect(localStorage.getItem("spmsToken")).toBeNull();
  expect(localStorage.getItem("spmsUser")).toBeNull();
});
test("sign-in uses the exact account returned by the API and its stored role", async () => {
  global.fetch.mockImplementation(async (url) => {
    if (String(url).endsWith("/Auth/login")) {
      return {
        ok: true,
        status: 200,
        json: async () => ({ success: true, data: {
          token: "student-jwt",
          userID: 23,
          fullName: "Alice Student",
          email: "alice@example.edu",
          role: "Student",
        } }),
      };
    }
    if (String(url).endsWith("/Auth/me")) {
      return { ok: true, status: 200, json: async () => ({ success: true, data: {
        userID: 23, fullName: "Alice Student", email: "alice@example.edu", role: "Student", isActive: true,
      } }) };
    }
    return { ok: false, status: 401, json: async () => ({ success: false }) };
  });
  render(<MemoryRouter initialEntries={["/"]}><App /></MemoryRouter>);
  fireEvent.change(screen.getByLabelText("Email Address"), { target: { value: "alice@example.edu" } });
  fireEvent.change(screen.getByLabelText("Password"), { target: { value: "student-secret" } });
  fireEvent.click(screen.getByRole("button", { name: "Sign In with JWT" }));

  await waitFor(() => {
    expect(JSON.parse(localStorage.getItem("spmsUser"))).toMatchObject({
      userID: 23,
      fullName: "Alice Student",
      email: "alice@example.edu",
      role: "Student",
    });
  });
  expect(localStorage.getItem("spmsToken")).toBe("student-jwt");
});
