import "dotenv/config";
import argon2 from "argon2";
import db from ".";
import { usersTable } from "./schemas";

async function main() {
  const hash = await argon2.hash(process.env.ADMIN_PASSWORD!);
  const admin: typeof usersTable.$inferInsert = {
    displayName: "Admin",
    login: process.env.ADMIN_LOGIN ?? "admin",
    role: "admin",
    email: process.env.ADMIN_EMAIL!,
    passwordHash: hash,
  };

  await db.insert(usersTable).values(admin).onConflictDoNothing();
  console.log("Admin user created!");
}
main();
