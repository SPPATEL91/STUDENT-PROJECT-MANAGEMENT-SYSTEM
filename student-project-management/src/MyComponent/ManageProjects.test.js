import React from "react";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import ManageProjects from "./ManageProjects";

const projects = [
  { id: "1", title: "Alpha Project", description: "First project", studentId: "1", facultyId: "1", status: "In Progress", priority: "High" },
  { id: "2", title: "Beta Project", description: "Second project", studentId: "2", facultyId: "1", status: "Completed", priority: "Low" },
];

const props = {
  projects,
  students: [
    { id: "1", name: "Student One", rollNo: "S001" },
    { id: "2", name: "Student Two", rollNo: "S002" },
  ],
  faculty: [{ id: "1", name: "Faculty One", dept: "Computing" }],
  priorityLevels: [
    { id: "1", name: "High", color: "#ea580c" },
    { id: "2", name: "Low", color: "#2563eb" },
  ],
  tasks: [],
  onAddProject: jest.fn(),
  onEditProject: jest.fn(),
  onDeleteProject: jest.fn(),
};

beforeEach(() => {
  jest.clearAllMocks();
  localStorage.clear();
});

test("status and priority filters update the visible project rows", () => {
  render(<ManageProjects {...props} />);
  const status = screen.getByRole("combobox", { name: "Filter projects by status" });
  const priority = screen.getByRole("combobox", { name: "Filter projects by priority" });

  fireEvent.change(status, { target: { value: "Completed" } });
  expect(screen.getByText("Beta Project")).toBeInTheDocument();
  expect(screen.queryByText("Alpha Project")).not.toBeInTheDocument();

  fireEvent.change(status, { target: { value: "all" } });
  fireEvent.change(priority, { target: { value: "High" } });
  expect(screen.getByText("Alpha Project")).toBeInTheDocument();
  expect(screen.queryByText("Beta Project")).not.toBeInTheDocument();
});

test("view and edit actions open their project dialogs", () => {
  render(<ManageProjects {...props} />);
  fireEvent.click(screen.getByRole("button", { name: "View Alpha Project" }));
  expect(screen.getByRole("dialog", { name: "Project Details" })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Close Details" }));

  fireEvent.click(screen.getByRole("button", { name: "Edit Alpha Project" }));
  expect(screen.getByRole("dialog", { name: "Edit Project Details" })).toBeInTheDocument();
  expect(screen.getByLabelText("Project Title")).toHaveValue("Alpha Project");
});

test("delete and create actions call the existing project handlers", async () => {
  jest.spyOn(window, "confirm").mockReturnValue(true);
  render(<ManageProjects {...props} />);
  fireEvent.click(screen.getByRole("button", { name: "Delete Alpha Project" }));
  await waitFor(() => expect(props.onDeleteProject).toHaveBeenCalledWith("1"));

  fireEvent.click(screen.getByRole("button", { name: "Add Project" }));
  fireEvent.change(screen.getByLabelText("Project Title"), { target: { value: "New Project" } });
  fireEvent.click(within(screen.getByRole("dialog", { name: "Create New Project" })).getByRole("button", { name: "Add Project" }));
  await waitFor(() => expect(props.onAddProject).toHaveBeenCalledWith(expect.objectContaining({ title: "New Project" })));
});
