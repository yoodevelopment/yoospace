import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const usersTable = sqliteTable("users_table", {
    id: integer().primaryKey({ autoIncrement: true }),
    login: text().notNull(),
    password: text().notNull(),
    email: text().notNull().unique(),
    display_name: text().notNull(),
    role: text('role', {enum : ['admin', 'closed']}).notNull()
});