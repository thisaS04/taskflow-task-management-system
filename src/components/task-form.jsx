"use client";

import { useState } from "react";
import { TASK_PRIORITIES, TASK_STATUSES } from "@/lib/tasks";

const statusLabels = {
  todo: "To do",
  in_progress: "In progress",
  done: "Done",
};

const priorityLabels = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

const emptyTask = {
  title: "",
  description: "",
  assignee: "",
  status: "todo",
  priority: "medium",
  dueDate: null,
};

export function TaskForm({ saving, onSubmit }) {
  const [task, setTask] = useState(emptyTask);
  const [localError, setLocalError] = useState(null);

  const updateField = (key, value) => {
    setTask((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const title = task.title.trim();

    if (title.length < 2) {
      setLocalError("Add a task title with at least 2 characters.");
      return;
    }

    setLocalError(null);
    onSubmit({
      ...task,
      title,
      description: task.description.trim(),
      assignee: task.assignee.trim() || "Unassigned",
    });
    setTask(emptyTask);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-white/15 bg-white/95 p-6 shadow-2xl shadow-slate-950/10 backdrop-blur"
    >
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-indigo-600">
          Create task
        </p>
        <h2 className="mt-2 text-2xl font-bold text-slate-950">
          Add a new employee task
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          Capture ownership, priority, status, and due dates in one place.
        </p>
      </div>

      <div className="mt-6 space-y-4">
        <label className="block">
          <span className="text-sm font-semibold text-slate-700">Task title</span>
          <input
            value={task.title}
            onChange={(e) => updateField("title", e.target.value)}
            placeholder="Prepare weekly product report"
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
          />
        </label>

        <label className="block">
          <span className="text-sm font-semibold text-slate-700">Description</span>
          <textarea
            value={task.description}
            onChange={(e) => updateField("description", e.target.value)}
            placeholder="Summarize the scope, dependencies, or notes for the employee."
            rows={4}
            className="mt-2 w-full resize-none rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm font-semibold text-slate-700">Assignee</span>
            <input
              value={task.assignee}
              onChange={(e) => updateField("assignee", e.target.value)}
              placeholder="Employee name"
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
            />
          </label>

          <label className="block">
            <span className="text-sm font-semibold text-slate-700">Due date</span>
            <input
              type="date"
              value={task.dueDate ?? ""}
              onChange={(e) => updateField("dueDate", e.target.value || null)}
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
            />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm font-semibold text-slate-700">Priority</span>
            <select
              value={task.priority}
              onChange={(e) => updateField("priority", e.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
            >
              {TASK_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {priorityLabels[p]}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-sm font-semibold text-slate-700">Status</span>
            <select
              value={task.status}
              onChange={(e) => updateField("status", e.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
            >
              {TASK_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {statusLabels[s]}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {localError ? (
        <p className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {localError}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={saving}
        className="mt-6 w-full rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:bg-slate-400 disabled:shadow-none"
      >
        {saving ? "Saving task..." : "Create task"}
      </button>
    </form>
  );
}
