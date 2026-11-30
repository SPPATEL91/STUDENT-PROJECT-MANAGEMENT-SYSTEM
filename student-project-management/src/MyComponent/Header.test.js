import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Header from "./Header";
import api from "../services/api";

jest.mock("../services/api", () => ({
  __esModule: true,
  default: {
    auth: { logout: jest.fn() },
    dashboard: {
      getOverdueTasks: jest.fn(),
      getFaculty: jest.fn(),
      getStudent: jest.fn(),
    },
  },
}));

function renderHeader(props = {}) {
  return render(<MemoryRouter><Header {...props} /></MemoryRouter>);
}

beforeEach(() => {
  jest.clearAllMocks();
  localStorage.clear();
});

test("Admin reminders use the existing overdue-task API and close with Escape", async () => {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  api.dashboard.getOverdueTasks.mockResolvedValue({
    success: true,
    data: [{ taskId: 42, taskTitle: "Overdue Milestone", projectTitle: "SPMS", dueDate: yesterday.toISOString() }],
  });
  renderHeader({ userId: 7 });

  fireEvent.click(screen.getByRole("button", { name: "Notifications" }));
  expect(await screen.findByText("Overdue Milestone")).toBeInTheDocument();
  expect(api.dashboard.getOverdueTasks).toHaveBeenCalledTimes(1);
  expect(screen.getByText(/Overdue · due/)).toBeInTheDocument();

  fireEvent.keyDown(document, { key: "Escape" });
  await waitFor(() => expect(screen.queryByText("Overdue Milestone")).not.toBeInTheDocument());
});

test("Faculty reminders are scoped to the signed-in faculty dashboard", async () => {
  api.dashboard.getFaculty.mockResolvedValue({
    success: true,
    data: { tasks: [{ taskId: 8, taskTitle: "Review proposal", status: "Pending", dueDate: new Date().toISOString() }] },
  });
  renderHeader({ role: "Faculty", userId: 23 });

  fireEvent.click(screen.getByRole("button", { name: "Notifications" }));
  expect(await screen.findByText("Review proposal")).toBeInTheDocument();
  expect(api.dashboard.getFaculty).toHaveBeenCalledWith(23);
  expect(api.dashboard.getOverdueTasks).not.toHaveBeenCalled();
});

test("disabled project reminders show their setting state without making an API request", async () => {
  renderHeader({ notificationsEnabled: false });
  fireEvent.click(screen.getByRole("button", { name: "Notifications" }));

  expect(await screen.findByText("Project reminders are disabled in Admin Settings.")).toBeInTheDocument();
  expect(api.dashboard.getOverdueTasks).not.toHaveBeenCalled();
  expect(api.dashboard.getFaculty).not.toHaveBeenCalled();
  expect(api.dashboard.getStudent).not.toHaveBeenCalled();
});
