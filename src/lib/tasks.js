export const TASK_STATUSES = ["todo", "in_progress", "done"];
export const TASK_PRIORITIES = ["low", "medium", "high"];

const toIsoDate = (value) => {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return value;
};

const toIsoDateTime = (value) => {
  if (value instanceof Date) return value.toISOString();
  return new Date(value).toISOString();
};

export const toTaskDto = (task) => ({
  id: task.id,
  title: task.title,
  description: task.description,
  assignee: task.assignee,
  status: task.status,
  priority: task.priority,
  dueDate: toIsoDate(task.dueDate),
  createdAt: toIsoDateTime(task.createdAt),
  updatedAt: toIsoDateTime(task.updatedAt),
});

export const isTaskStatus = (value) =>
  typeof value === "string" && TASK_STATUSES.includes(value);

export const isTaskPriority = (value) =>
  typeof value === "string" && TASK_PRIORITIES.includes(value);
