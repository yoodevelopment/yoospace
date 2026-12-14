import { sql } from "drizzle-orm";
import {
  check,
  int,
  integer,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";

export const timestamps = {
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch('subsecond') * 1000)`),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch('subsecond') * 1000)`)
    .$onUpdate(() => new Date()),
};

export const usersTable = sqliteTable(
  "users",
  {
    id: int().primaryKey({ autoIncrement: true }),
    login: text().notNull().unique(),
    passwordHash: text("password_hash").notNull(),
    email: text().notNull().unique(),
    displayName: text("display_name").notNull(),
    role: text("role", { enum: ["admin", "employee"] }).notNull(),
    isActive: int("is_active", { mode: "boolean" }).notNull().default(true),
    ...timestamps,
  },
  (table) => [check("role_check", sql`${table.role} IN ('admin', 'employee')`)],
);

export const tasksTable = sqliteTable("tasks", {
  id: int().primaryKey({ autoIncrement: true }),
  title: text().notNull(),
  description: text(),
  authorId: int("author_id")
    .notNull()
    .references(() => usersTable.id, {onDelete: "restrict"}),
  assigneeId: int("assignee_id").references(() => usersTable.id, {onDelete: "set null"}),
  dueDate: integer("due_date", { mode: "timestamp_ms" }),
  position: int().notNull(),
  ...timestamps,
});

export const taskCommentsTable = sqliteTable("task_comments", {
  id: int().primaryKey({ autoIncrement: true }),
  taskId: int("task_id")
    .notNull()
    .references(() => tasksTable.id, {onDelete: "cascade"}),
  authorId: int("author_id")
    .notNull()
    .references(() => usersTable.id, {onDelete: "restrict"}),
content: text().notNull(),
  ...timestamps,
});

export const sessionsTable = sqliteTable("sessions", {
  id: int().primaryKey({ autoIncrement: true }),
  userId: int("user_id")
    .notNull()
    .references(() => usersTable.id),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  ...timestamps,
});
