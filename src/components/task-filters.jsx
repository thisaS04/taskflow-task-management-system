import { TASK_STATUSES } from "@/lib/tasks";

const statusLabels = {
  all: "All",
  todo: "To do",
  in_progress: "In progress",
  done: "Done",
};

export function TaskFilters({
  statusFilter,
  searchTerm,
  onStatusChange,
  onSearchChange,
}) {
  const filters = ["all", ...TASK_STATUSES];

  return (
    <section className="rounded-3xl border border-white/10 bg-white/95 p-5 shadow-xl shadow-slate-950/10">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-indigo-600">
            Task board
          </p>
          <h2 className="mt-1 text-2xl font-bold text-slate-950">
            Employee workload
          </h2>
        </div>

        <label className="w-full lg:max-w-sm">
          <span className="sr-only">Search tasks</span>
          <input
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search title, owner, or details..."
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
          />
        </label>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {filters.map((filter) => {
          const isActive = statusFilter === filter;
          return (
            <button
              key={filter}
              type="button"
              onClick={() => onStatusChange(filter)}
              className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                isActive
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/25"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {statusLabels[filter]}
            </button>
          );
        })}
      </div>
    </section>
  );
}
