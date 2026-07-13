"use client";

import { useEffect, useState } from "react";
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

const statusStyles = {
  todo: "bg-slate-100 text-slate-700",
  in_progress: "bg-sky-100 text-sky-700",
  done: "bg-emerald-100 text-emerald-700",
};

const priorityStyles = {
  low: "bg-violet-100 text-violet-700",
  medium: "bg-amber-100 text-amber-700",
  high: "bg-rose-100 text-rose-700",
};

const toDraft = (task) => ({
  title: task.title,
  description: task.description,
  assignee: task.assignee,
  status: task.status,
  priority: task.priority,
  dueDate: task.dueDate,
});

const formatDueDate = (value) => {
  if (!value) return "No due date";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
};

const isOverdue = (task) => {
  if (!task.dueDate || task.status === "done") return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(`${task.dueDate}T00:00:00`) < today;
};

export function TaskCard({ task, saving, deleting, onUpdate, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(() => toDraft(task));
  const [validationError, setValidationError] = useState(null);
  const overdue = isOverdue(task);

  useEffect(() => {
    if (!isEditing) {
      setDraft(toDraft(task));
    }
  }, [isEditing, task]);

  const updateDraft = (key, value) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  const handleEditSubmit = (event) => {
    event.preventDefault();
    const title = draft.title.trim();

    if (title.length < 2) {
      setValidationError("Task title must be at least 2 characters.");
      return;
    }

    setValidationError(null);
    onUpdate(task.id, {
      ...draft,
      title,
      description: draft.description.trim(),
      assignee: draft.assignee.trim() || "Unassigned",
    });
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <article className="rounded-3xl border border-indigo-200 bg-white p-5 shadow-xl shadow-indigo-950/10">
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-lg font-black text-slate-950">Edit task</h3>
            <button
              type="button"
              onClick={() => {
                setDraft(toDraft(task));
                setValidationError(null);
                setIsEditing(false);
              }}
              className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600 hover:bg-slate-200"
            >
              Cancel
            </button>
          </div>

          <input
            value={draft.title}
            onChange={(e) => updateDraft("title", e.target.value)}
            className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
          />
          <textarea
            value={draft.description}
            onChange={(e) => updateDraft("description", e.target.value)}
            rows={3}
            className="w-full resize-none rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <input
              value={draft.assignee}
              onChange={(e) => updateDraft("assignee", e.target.value)}
              placeholder="Assignee"
              className="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
            />
            <input
              type="date"
              value={draft.dueDate ?? ""}
              onChange={(e) => updateDraft("dueDate", e.target.value || null)}
              className="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <select
              value={draft.status}
              onChange={(e) => updateDraft("status", e.target.value)}
              className="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
            >
              {TASK_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {statusLabels[s]}
                </option>
              ))}
            </select>
            <select
              value={draft.priority}
              onChange={(e) => updateDraft("priority", e.target.value)}
              className="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
            >
              {TASK_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {priorityLabels[p]}
                </option>
              ))}
            </select>
          </div>

          {validationError ? (
            <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
              {validationError}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {saving ? "Saving changes..." : "Save changes"}
          </button>
        </form>
      </article>
    );
  }

  return (
    <article
      className={`rounded-3xl border bg-white p-5 shadow-xl shadow-slate-950/10 ${
        overdue ? "border-rose-200" : "border-white/10"
      }`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`rounded-full px-3 py-1 text-xs font-black ${statusStyles[task.status]}`}
        >
          {statusLabels[task.status]}
        </span>
        <span
          className={`rounded-full px-3 py-1 text-xs font-black ${priorityStyles[task.priority]}`}
        >
          {priorityLabels[task.priority]} priority
        </span>
        {overdue ? (
          <span className="rounded-full bg-rose-600 px-3 py-1 text-xs font-black text-white">
            Overdue
          </span>
        ) : null}
      </div>

      <div className="mt-4">
        <h3 className="text-xl font-black tracking-tight text-slate-950">
          {task.title}
        </h3>
        <p className="mt-2 min-h-10 text-sm leading-6 text-slate-500">
          {task.description || "No description added yet."}
        </p>
      </div>

      <div className="mt-5 grid gap-3 rounded-2xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
        <div>
          <p className="font-semibold text-slate-400">Assignee</p>
          <p className="mt-1 font-bold text-slate-700">{task.assignee}</p>
        </div>
        <div>
          <p className="font-semibold text-slate-400">Due date</p>
          <p
            className={`mt-1 font-bold ${
              overdue ? "text-rose-600" : "text-slate-700"
            }`}
          >
            {formatDueDate(task.dueDate)}
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <label>
          <span className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
            Status
          </span>
          <select
            value={task.status}
            disabled={saving || deleting}
            onChange={(e) => onUpdate(task.id, { status: e.target.value })}
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 disabled:bg-slate-100"
          >
            {TASK_STATUSES.map((s) => (
              <option key={s} value={s}>
                {statusLabels[s]}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
            Priority
          </span>
          <select
            value={task.priority}
            disabled={saving || deleting}
            onChange={(e) => onUpdate(task.id, { priority: e.target.value })}
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 disabled:bg-slate-100"
          >
            {TASK_PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {priorityLabels[p]}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {task.status !== "done" ? (
          <button
            type="button"
            disabled={saving || deleting}
            onClick={() => onUpdate(task.id, { status: "done" })}
            className="rounded-full bg-emerald-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            Mark done
          </button>
        ) : null}
        <button
          type="button"
          disabled={saving || deleting}
          onClick={() => setIsEditing(true)}
          className="rounded-full bg-slate-900 px-4 py-2 text-sm font-bold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          Edit
        </button>
        <button
          type="button"
          disabled={deleting}
          onClick={() => onDelete(task.id)}
          className="rounded-full bg-rose-50 px-4 py-2 text-sm font-bold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
        >
          {deleting ? "Deleting..." : "Delete"}
        </button>
      </div>
    </article>
  );
}
