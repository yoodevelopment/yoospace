"use server";

import db from "@/lib/db";
import { usersTable } from "@/lib/db/schemas";
import { AuthFormState, LoginSchema } from "@/lib/definitions";
import { eq } from "drizzle-orm";

export async function login(
  formSate: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = formData.get("email");
  const password = formData.get("password");

  if (!email || !password) {
    return {
      success: false,
      message: "Provide your credentials.",
    };
  }

  const validated = LoginSchema.safeParse({
    email,
    password,
  });

  if (!validated.success) {
    return {
      success: false,
      message: "Check your credentials.",
    };
  }

  const user = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, validated.data.email))
    .get();

  if (!user) {
    return {
      success: false,
      message: "User not found.",
    };
  }

  return {
    success: true,
    message: "Logged in.",
  };
}
