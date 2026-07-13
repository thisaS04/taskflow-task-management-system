"use client";

import { useEffect, useMemo } from "react";
import { DashboardStats } from "./dashboard-stats";
import { TaskCard } from "./task-card";
import { TaskFilters } from "./task-filters";
import { TaskForm } from "./task-form";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  clearTaskError,
  createTaskRequest,
  deleteTaskRequest,
  fetchTasksRequest,
  setSearchTerm,
  setStatusFilter,
  updateTaskRequest,
} from "@/store/tasksSlice";

const starterTasks = [
  {
    title: "Prepare onboarding checklist",
    description:
      "Create a concise checklist for the next employee onboarding session.",
    assignee: "People Ops",
    status: "todo",
    priority: "high",
    dueDate: null,
  },
  {
    title: "Review sprint blockers",
    description:
      "Collect open blockers and assign follow-up owners before standup.",
    assignee: "Engineering Lead",
    status: "in_progress",
    priority: "medium",
    dueDate: null,
  },
  {
    title: "Publish weekly progress note",
    description:
      "Share completed work, current risks, and next priorities with the team.",
    assignee: "Team Manager",
    status: "todo",
    priority: "low",
    dueDate: null,
  },
];

export function TaskFlowApp() {
  const dispatch = useAppDispatch();
  const { items, loading, saving, deletingIds, error, statusFilter, searchTerm, lastUpdated } =
    useAppSelector((state) => state.tasks);

  useEffect(() => {
    dispatch(fetchTasksRequest());
  }, [dispatch]);

  const filteredTasks = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return items.filter((task) => {
      const matchesStatus = statusFilter === "all" || task.status === statusFilter;
      const matchesSearch =
        normalizedSearch.length === 0 ||
        [task.title, task.description, task.assignee].some((value) =>
          value.toLowerCase().includes(normalizedSearch)
        );
      return matchesStatus && matchesSearch;
    });
  }, [items, searchTerm, statusFilter]);

  const handleCreateTask = (task) => {
    dispatch(createTaskRequest(task));
  };

  const handleUpdateTask = (id, changes) => {
    dispatch(updateTaskRequest({ id, changes }));
  };

  const handleDeleteTask = (id) => {
    dispatch(deleteTaskRequest(id));
  };

  const handleSeedTasks = () => {
    starterTasks.forEach((task) => dispatch(createTaskRequest(task)));
  };

  const formattedLastUpdated = lastUpdated
    ? new Intl.DateTimeFormat("en", {
        hour: "numeric",
        minute: "2-digit",
        month: "short",
        day: "numeric",
      }).format(new Date(lastUpdated))
    : "Waiting for sync";

  return (
    <main className="min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.34),transparent_34rem),linear-gradient(135deg,#020617_0%,#111827_42%,#312e81_100%)] px-4 py-8 text-slate-900 sm:px-6 lg:px-8">
      <section className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-col gap-6 rounded-[2rem] border border-white/10 bg-white/10 p-6 text-white shadow-2xl shadow-slate-950/20 backdrop-blur lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.24em] text-indigo-200">
              TaskFlow
            </p>
            <h1 className="mt-4 max-w-3xl text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">
              Employee task management, built like a real app.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-indigo-100">
              Create, update, delete, filter, and monitor employee tasks through
              a Next.js dashboard powered by Redux Toolkit, Redux Saga, Drizzle,
              and PostgreSQL.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:min-w-80 lg:grid-cols-1">
            <div className="rounded-3xl bg-white/10 p-4 ring-1 ring-white/15">
              <p className="text-sm text-indigo-100">Data sync</p>
              <p className="mt-1 text-lg font-black">{formattedLastUpdated}</p>
            </div>
            <button
              type="button"
              onClick={() => dispatch(fetchTasksRequest())}
              disabled={loading}
              className="rounded-3xl bg-white px-5 py-4 text-sm font-black text-indigo-700 shadow-xl shadow-indigo-950/20 transition hover:bg-indigo-50 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
            >
              {loading ? "Refreshing..." : "Refresh tasks"}
            </button>
          </div>
        </header>

        {error ? (
          <div className="mb-6 flex flex-col gap-3 rounded-3xl border border-rose-200 bg-rose-50 p-4 text-rose-800 shadow-xl shadow-rose-950/10 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-semibold">{error}</p>
            <button
              type="button"
              onClick={() => dispatch(clearTaskError())}
              className="rounded-full bg-white px-4 py-2 text-sm font-bold text-rose-700 shadow-sm hover:bg-rose-100"
            >
              Dismiss
            </button>
          </div>
        ) : null}

        <div className="grid gap-6 lg:grid-cols-[minmax(20rem,24rem)_1fr] lg:items-start">
          <aside className="lg:sticky lg:top-6">
            <TaskForm saving={saving} onSubmit={handleCreateTask} />
          </aside>

          <div className="space-y-6">
            <DashboardStats tasks={items} />
            <TaskFilters
              statusFilter={statusFilter}
              searchTerm={searchTerm}
              onStatusChange={(status) => dispatch(setStatusFilter(status))}
              onSearchChange={(term) => dispatch(setSearchTerm(term))}
            />

            {loading ? (
              <div className="grid gap-4 xl:grid-cols-2">
                {[0, 1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="h-72 animate-pulse rounded-3xl bg-white/80 shadow-xl shadow-slate-950/10"
                  />
                ))}
              </div>
            ) : filteredTasks.length > 0 ? (
              <div className="grid gap-4 xl:grid-cols-2">
                {filteredTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    saving={saving}
                    deleting={deletingIds.includes(task.id)}
                    onUpdate={handleUpdateTask}
                    onDelete={handleDeleteTask}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-white/25 bg-white/90 p-8 text-center shadow-xl shadow-slate-950/10">
                <div className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-indigo-100 text-3xl">
                  ✓
                </div>
                <h2 className="mt-5 text-2xl font-black text-slate-950">
                  No tasks match this view
                </h2>
                <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-500">
                  Add a task with the form, adjust your filters, or load starter
                  examples to explore create, update, delete, and dashboard flows.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      dispatch(setStatusFilter("all"));
                      dispatch(setSearchTerm(""));
                    }}
                    className="rounded-full bg-slate-900 px-5 py-3 text-sm font-bold text-white hover:bg-slate-700"
                  >
                    Reset filters
                  </button>
                  <button
                    type="button"
                    onClick={handleSeedTasks}
                    disabled={saving}
                    className="rounded-full bg-indigo-600 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:bg-slate-400"
                  >
                    Add starter tasks
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
