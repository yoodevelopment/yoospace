import { alias } from "drizzle-orm/sqlite-core";
import { asc, eq } from "drizzle-orm";
import db from "..";
import { tasksTable, usersTable } from "../schemas";
import type { Actor } from "./comments";

const authors = alias(usersTable, "authors");
const assignees = alias(usersTable, "assignees");

export async function getTask(id: number) {
  const [task] = await db
    .select({
      id: tasksTable.id,
      title: tasksTable.title,
      description: tasksTable.description,
      authorId: tasksTable.authorId,
      authorName: authors.displayName,
      assigneeId: tasksTable.assigneeId,
      assigneeName: assignees.displayName,
      dueDate: tasksTable.dueDate,
      position: tasksTable.position,
      createdAt: tasksTable.createdAt,
      updatedAt: tasksTable.updatedAt,
    })
    .from(tasksTable)
    .innerJoin(authors, eq(tasksTable.authorId, authors.id))
    .leftJoin(assignees, eq(tasksTable.assigneeId, assignees.id))
    .where(eq(tasksTable.id, id))
    .limit(1);

  return task ?? null;
}

export async function listTasks() {
  return db
    .select({
      id: tasksTable.id,
      title: tasksTable.title,
      description: tasksTable.description,
      authorId: tasksTable.authorId,
      authorName: authors.displayName,
      assigneeId: tasksTable.assigneeId,
      assigneeName: assignees.displayName,
      dueDate: tasksTable.dueDate,
      position: tasksTable.position,
      createdAt: tasksTable.createdAt,
      updatedAt: tasksTable.updatedAt,
    })
    .from(tasksTable)
    .innerJoin(authors, eq(tasksTable.authorId, authors.id))
    .leftJoin(assignees, eq(tasksTable.assigneeId, assignees.id))
    .orderBy(asc(tasksTable.position), asc(tasksTable.id));
}

export async function createTask(
  actor: Actor,
  data: {
    title: string;
    description?: string | null;
    assigneeId?: number | null;
    dueDate?: Date | null;
    position: number;
  },
) {
  const cleanTitle = data.title.trim();
  if (!cleanTitle) {
    throw new Error("Task title cannot be empty");
  }

  return db.transaction(async (tx) => {
    if (data.assigneeId !== undefined && data.assigneeId !== null) {
      const [assignee] = await tx
        .select({ id: usersTable.id })
        .from(usersTable)
        .where(eq(usersTable.id, data.assigneeId))
        .limit(1);

      if (!assignee) {
        throw new Error("Assignee not found");
      }
    }

    const [task] = await tx
      .insert(tasksTable)
      .values({
        title: cleanTitle,
        description: data.description ?? null,
        authorId: actor.id,
        assigneeId: data.assigneeId ?? null,
        dueDate: data.dueDate ?? null,
        position: data.position,
      })
      .returning();

    return task;
  });
}

export async function updateTask(
  actor: Actor,
  id: number,
  data: {
    title?: string;
    description?: string | null;
    assigneeId?: number | null;
    dueDate?: Date | null;
    position?: number;
  },
) {
  return db.transaction(async (tx) => {
    const [task] = await tx
      .select({
        id: tasksTable.id,
        authorId: tasksTable.authorId,
        assigneeId: tasksTable.assigneeId,
      })
      .from(tasksTable)
      .where(eq(tasksTable.id, id))
      .limit(1);

    if (!task) {
      throw new Error("Task not found");
    }

    const allowed =
      actor.role === "admin" ||
      task.authorId === actor.id ||
      task.assigneeId === actor.id;

    if (!allowed) {
      throw new Error("Forbidden");
    }

    if (data.assigneeId !== undefined && data.assigneeId !== null) {
      const [assignee] = await tx
        .select({ id: usersTable.id })
        .from(usersTable)
        .where(eq(usersTable.id, data.assigneeId))
        .limit(1);

      if (!assignee) {
        throw new Error("Assignee not found");
      }
    }

    const patch: Partial<{
      title: string;
      description: string | null;
      assigneeId: number | null;
      dueDate: Date | null;
      position: number;
    }> = {};

    if (data.title !== undefined) {
      const cleanTitle = data.title.trim();
      if (!cleanTitle) {
        throw new Error("Task title cannot be empty");
      }
      patch.title = cleanTitle;
    }
    if (data.description !== undefined) patch.description = data.description;
    if (data.assigneeId !== undefined) patch.assigneeId = data.assigneeId;
    if (data.dueDate !== undefined) patch.dueDate = data.dueDate;
    if (data.position !== undefined) patch.position = data.position;

    if (Object.keys(patch).length === 0) {
      const [current] = await tx
        .select()
        .from(tasksTable)
        .where(eq(tasksTable.id, id))
        .limit(1);
      return current ?? null;
    }

    const [updated] = await tx
      .update(tasksTable)
      .set(patch)
      .where(eq(tasksTable.id, id))
      .returning();

    return updated ?? null;
  });
}

export async function deleteTask(actor: Actor, id: number) {
  if (actor.role !== "admin") {
    throw new Error("Forbidden");
  }

  const [deleted] = await db
    .delete(tasksTable)
    .where(eq(tasksTable.id, id))
    .returning({ id: tasksTable.id });

  return deleted ?? null;
}