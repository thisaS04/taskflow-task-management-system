import { db } from "@/db";
import { tasks } from "@/db/schema";
import { isTaskPriority, isTaskStatus, toTaskDto } from "@/lib/tasks";
import { eq } from "drizzle-orm";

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

const readTaskId = async (context) => {
  const { id } = await context.params;
  const taskId = Number(id);
  if (!Number.isInteger(taskId) || taskId <= 0) {
    throw new Error("Task id must be a positive integer.");
  }
  return taskId;
};

const parseUpdatePayload = async (request) => {
  const body = await request.json();

  if (!isObjectPayload(body)) {
    throw new Error("Request body must be a JSON object.");
  }

  const updates = {};

  if ("title" in body) {
    const title = normalizeString(body.title);
    if (title.length < 2) {
      throw new Error("Task title must be at least 2 characters.");
    }
    updates.title = title;
  }

  if ("description" in body) {
    updates.description = normalizeString(body.description);
  }

  if ("assignee" in body) {
    updates.assignee = normalizeString(body.assignee) || "Unassigned";
  }

  if ("status" in body) {
    if (!isTaskStatus(body.status)) {
      throw new Error("Task status is invalid.");
    }
    updates.status = body.status;
  }

  if ("priority" in body) {
    if (!isTaskPriority(body.priority)) {
      throw new Error("Task priority is invalid.");
    }
    updates.priority = body.priority;
  }

  if ("dueDate" in body) {
    updates.dueDate = normalizeDueDate(body.dueDate);
  }

  if (Object.keys(updates).length === 0) {
    throw new Error("At least one task field must be provided.");
  }

  return updates;
};

export async function PATCH(request, context) {
  try {
    const taskId = await readTaskId(context);
    const updates = await parseUpdatePayload(request);
    const [updatedTask] = await db
      .update(tasks)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(tasks.id, taskId))
      .returning();

    if (!updatedTask) {
      return Response.json({ error: "Task not found." }, { status: 404 });
    }

    return Response.json(toTaskDto(updatedTask));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to update task.";
    return Response.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(_request, context) {
  try {
    const taskId = await readTaskId(context);
    const [deletedTask] = await db
      .delete(tasks)
      .where(eq(tasks.id, taskId))
      .returning();

    if (!deletedTask) {
      return Response.json({ error: "Task not found." }, { status: 404 });
    }

    return Response.json({ ok: true, task: toTaskDto(deletedTask) });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to delete task.";
    return Response.json({ error: message }, { status: 400 });
  }
}
