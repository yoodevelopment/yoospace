import { asc, eq } from "drizzle-orm";
import db from "..";
import { taskCommentsTable, tasksTable, usersTable } from "../schemas";

export type Actor = { id: number; role: "admin" | "employee" };

export async function listComments(taskId: number) {
  return db
    .select({
      id: taskCommentsTable.id,
      taskId: taskCommentsTable.taskId,
      authorId: taskCommentsTable.authorId,
      authorName: usersTable.displayName,
      content: taskCommentsTable.content,
      createdAt: taskCommentsTable.createdAt,
      updatedAt: taskCommentsTable.updatedAt,
    })
    .from(taskCommentsTable)
    .innerJoin(usersTable, eq(taskCommentsTable.authorId, usersTable.id))
    .where(eq(taskCommentsTable.taskId, taskId))
    .orderBy(asc(taskCommentsTable.createdAt), asc(taskCommentsTable.id));
}

export async function addComment(
  actor: Actor,
  data: { taskId: number; content: string },
) {
  const cleanContent = data.content.trim();
  if (!cleanContent) {
    throw new Error("Comment content cannot be empty");
  }

  return db.transaction(async (tx) => {
    const [task] = await tx
      .select({ id: tasksTable.id })
      .from(tasksTable)
      .where(eq(tasksTable.id, data.taskId))
      .limit(1);

    if (!task) {
      throw new Error("Task not found");
    }

    const [created] = await tx
      .insert(taskCommentsTable)
      .values({
        taskId: data.taskId,
        authorId: actor.id,
        content: cleanContent,
      })
      .returning();

    return created;
  });
}

export async function deleteComment(actor: Actor, commentId: number) {
  return db.transaction(async (tx) => {
    const [comment] = await tx
      .select({
        id: taskCommentsTable.id,
        authorId: taskCommentsTable.authorId,
      })
      .from(taskCommentsTable)
      .where(eq(taskCommentsTable.id, commentId))
      .limit(1);

    if (!comment) {
      throw new Error("Comment not found");
    }

    const allowed = actor.role === "admin" || comment.authorId === actor.id;
    if (!allowed) {
      throw new Error("Forbidden");
    }

    const [deleted] = await tx
      .delete(taskCommentsTable)
      .where(eq(taskCommentsTable.id, commentId))
      .returning({ id: taskCommentsTable.id });

    return deleted ?? null;
  });
}