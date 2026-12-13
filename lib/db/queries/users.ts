import { asc, eq } from "drizzle-orm";
import db from "..";
import { usersTable } from "../schemas";
import type { Actor } from "./comments";

const publicUserColumns = {
  id: usersTable.id,
  login: usersTable.login,
  email: usersTable.email,
  displayName: usersTable.displayName,
  role: usersTable.role,
  isActive: usersTable.isActive,
  createdAt: usersTable.createdAt,
  updatedAt: usersTable.updatedAt,
};

function requireAdmin(actor: Actor) {
  if (actor.role !== "admin") {
    throw new Error("Forbidden");
  }
}

// Единственная функция, возвращающая passwordHash — использовать только при аутентификации (входе).
export async function getUserByLogin(login: string) {
  const normalizedLogin = login.trim();
  if (!normalizedLogin) return null;

  const [user] = await db
    .select({
      id: usersTable.id,
      login: usersTable.login,
      email: usersTable.email,
      displayName: usersTable.displayName,
      role: usersTable.role,
      isActive: usersTable.isActive,
      passwordHash: usersTable.passwordHash,
      createdAt: usersTable.createdAt,
      updatedAt: usersTable.updatedAt,
    })
    .from(usersTable)
    .where(eq(usersTable.login, normalizedLogin))
    .limit(1);

  return user ?? null;
}

export async function listUsers() {
  return db
    .select(publicUserColumns)
    .from(usersTable)
    .orderBy(asc(usersTable.displayName), asc(usersTable.id));
}

export async function createUser(
  actor: Actor,
  data: {
    login: string;
    email: string;
    displayName: string;
    passwordHash: string;
    role?: "admin" | "employee";
    isActive?: boolean;
  },
) {
  requireAdmin(actor);

  const [created] = await db
    .insert(usersTable)
    .values({
      login: data.login.trim(),
      email: data.email.trim().toLowerCase(),
      displayName: data.displayName.trim(),
      passwordHash: data.passwordHash,
      role: data.role ?? "employee",
      isActive: data.isActive ?? true,
    })
    .returning(publicUserColumns);

  return created;
}

export async function updateUser(
  actor: Actor,
  userId: number,
  data: {
    login?: string;
    email?: string;
    displayName?: string;
    role?: "admin" | "employee";
    isActive?: boolean;
  },
) {
  requireAdmin(actor);

  const [existing] = await db
    .select({ id: usersTable.id })
    .from(usersTable)
    .where(eq(usersTable.id, userId))
    .limit(1);

  if (!existing) {
    throw new Error("User not found");
  }

  const patch: Partial<{
    login: string;
    email: string;
    displayName: string;
    role: "admin" | "employee";
    isActive: boolean;
  }> = {};

  if (data.login !== undefined) patch.login = data.login.trim();
  if (data.email !== undefined) patch.email = data.email.trim().toLowerCase();
  if (data.displayName !== undefined) patch.displayName = data.displayName.trim();
  if (data.role !== undefined) patch.role = data.role;
  if (data.isActive !== undefined) patch.isActive = data.isActive;

  if (Object.keys(patch).length === 0) {
    const [current] = await db
      .select(publicUserColumns)
      .from(usersTable)
      .where(eq(usersTable.id, userId))
      .limit(1);
    return current ?? null;
  }

  const [updated] = await db
    .update(usersTable)
    .set(patch)
    .where(eq(usersTable.id, userId))
    .returning(publicUserColumns);

  return updated ?? null;
}

export async function deactivateUser(actor: Actor, userId: number) {
  requireAdmin(actor);

  const [existing] = await db
    .select({ id: usersTable.id })
    .from(usersTable)
    .where(eq(usersTable.id, userId))
    .limit(1);

  if (!existing) {
    throw new Error("User not found");
  }

  const [updated] = await db
    .update(usersTable)
    .set({ isActive: false })
    .where(eq(usersTable.id, userId))
    .returning(publicUserColumns);

  return updated ?? null;
}