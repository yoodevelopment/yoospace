"use server";

import db from "@/lib/db";
import { usersTable } from "@/lib/db/schemas";
import { AuthFormState, LoginSchema } from "@/lib/definitions";
import { getSession } from "@/lib/session";
import { eq } from "drizzle-orm";
import argon2 from "argon2";
import { redirect } from "next/navigation";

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

  const correct = await argon2.verify(
    user.passwordHash,
    validated.data.password,
  );

  if (!correct) {
    return {
      success: false,
      message: "Invalid email or password.",
    };
  }

  const session = await getSession();

  session.user = {
    id: user.id,
    email: user.email,
    role: user.role,
  };

  await session.save();

  return {
    success: true,
    message: "Logged in.",
  };
}

export async function logout() {
  const session = await getSession();

  session.destroy();

  redirect("/login");
}
