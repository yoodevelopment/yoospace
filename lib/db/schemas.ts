import { int, sqliteTable, text, check } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

export const users = sqliteTable("users", {
    id: int().primaryKey({ autoIncrement: true }).notNull(),
    login: text().unique().notNull(),
    password_hash: text().notNull(),
    email: text().unique().notNull(),
    display_name: text().notNull(),
    role: text('role', {enum : ['admin', 'employee']}).notNull(),
    is_active: int({mode:'boolean'}).default(true).notNull(),
    created_at: int({ mode: 'timestamp_ms' }).notNull().default(sql`(unixepoch() * 1000)`),
},(table) => [
    check("role_check", sql`${table.role} IN ('admin', 'employee')`),
]);

export const tasks = sqliteTable("tasks", {
    id: int().primaryKey({autoIncrement: true }).notNull(),
    title: text().notNull(),
    description: text(),
    author_id: int().references(() => users.id).notNull(),
    assignee_id: int().references(() => users.id),
    due_date: int({ mode: 'timestamp_ms' }),
    position: int().notNull(),
    created_at: int({ mode: 'timestamp_ms' }).notNull().default(sql`(unixepoch() * 1000)`),
    updated_at: int({ mode: 'timestamp_ms' })
});

export const task_comment = sqliteTable("task_comments", {
    id: int().primaryKey({autoIncrement: true }).notNull(),
    task_id: int().references(() => tasks.id).notNull(),
    author_id: int().references(() => users.id).notNull(),
    body: text().notNull(),
    created_at: int({ mode: 'timestamp_ms' }).notNull().default(sql`(unixepoch() * 1000)`),
    updated_at: int({ mode: 'timestamp_ms' })
})