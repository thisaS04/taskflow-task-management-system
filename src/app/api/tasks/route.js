import { db } from "@/db";
import { tasks } from "@/db/schema";
import { isTaskPriority, isTaskStatus, toTaskDto } from "@/lib/tasks";
import { desc } from "drizzle-orm";

export const dynamic = "force-dynamic";

const isObjectPayload = (value) =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const normalizeString = (value) =>
  typeof value === "string" ? value.trim() : "";

const normalizeDueDate = (value) => {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error("Due date must use YYYY-MM-DD format.");
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw new Error("Due date is invalid.");
  }
  return value;
};

const parseCreatePayload = async (request) => {
  const body = await request.json();

  if (!isObjectPayload(body)) {
    throw new Error("Request body must be a JSON object.");
  }

  const title = normalizeString(body.title);
  if (title.length < 2) {
    throw new Error("Task title must be at least 2 characters.");
  }

  const description = normalizeString(body.description);
  const assignee = normalizeString(body.assignee) || "Unassigned";
  const status = isTaskStatus(body.status) ? body.status : "todo";
  const priority = isTaskPriority(body.priority) ? body.priority : "medium";
  const dueDate = normalizeDueDate(body.dueDate);

  return { title, description, assignee, status, priority, dueDate };
};

export async function GET() {
  try {
    const rows = await db.select().from(tasks).orderBy(desc(tasks.createdAt));
    return Response.json(rows.map(toTaskDto));
  } catch (error) {
    console.error("Failed to fetch tasks", error);
    return Response.json({ error: "Unable to fetch tasks." }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const payload = await parseCreatePayload(request);
    const now = new Date();
    const [createdTask] = await db
      .insert(tasks)
      .values({ ...payload, updatedAt: now })
      .returning();
    return Response.json(toTaskDto(createdTask), { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to create task.";
    const status = message.startsWith("Unable") ? 500 : 400;
    return Response.json({ error: message }, { status });
  }
}
