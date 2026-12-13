import "dotenv/config";
import db from ".";
import { usersTable } from "./schemas";

async function main() {
  const admin: typeof usersTable.$inferInsert = {
    displayName: "Admin",
    login: process.env.ADMIN_LOGIN ?? "admin",
    role: "admin",
    email: process.env.ADMIN_EMAIL!,
    passwordHash: process.env.ADMIN_PASSWORD!,
  };
  await db.insert(usersTable).values(admin).onConflictDoNothing();;
  console.log("Admin user created!");
}
main();
