const getToday = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
};

const isOverdue = (task) => {
  if (!task.dueDate || task.status === "done") return false;
  return new Date(`${task.dueDate}T00:00:00`) < getToday();
};

export function DashboardStats({ tasks }) {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === "done").length;
  const inProgress = tasks.filter((t) => t.status === "in_progress").length;
  const highPriority = tasks.filter(
    (t) => t.priority === "high" && t.status !== "done"
  ).length;
  const overdue = tasks.filter(isOverdue).length;
  const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);

  const cards = [
    {
      label: "Total tasks",
      value: total,
      detail: `${inProgress} currently in progress`,
      accent: "from-sky-500 to-cyan-400",
    },
    {
      label: "Completed",
      value: completed,
      detail: `${completionRate}% completion rate`,
      accent: "from-emerald-500 to-teal-400",
    },
    {
      label: "High priority",
      value: highPriority,
      detail: "Open tasks needing focus",
      accent: "from-amber-500 to-orange-400",
    },
    {
      label: "Overdue",
      value: overdue,
      detail: overdue === 0 ? "No overdue work" : "Needs follow-up today",
      accent: "from-rose-500 to-pink-400",
    },
  ];

  return (
    <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <article
          key={card.label}
          className="overflow-hidden rounded-3xl border border-white/10 bg-white/95 p-5 shadow-xl shadow-slate-950/10"
        >
          <div
            className={`h-1.5 w-20 rounded-full bg-gradient-to-r ${card.accent}`}
          />
          <p className="mt-5 text-sm font-medium text-slate-500">{card.label}</p>
          <div className="mt-2 flex items-end justify-between gap-4">
            <strong className="text-4xl font-black tracking-tight text-slate-950">
              {card.value}
            </strong>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
              Live
            </span>
          </div>
          <p className="mt-3 text-sm text-slate-500">{card.detail}</p>
        </article>
      ))}
    </section>
  );
}
