"use server";

import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export interface SessionData {
  user?: {
    id: number;
    email: string;
    role: string;
  };
}

const sessionOptions = {
  password: process.env.SESSION_PASSWORD!,
  cookieName: "yoo-session",

  ttl: 60 * 60 * 24 * 7, // 7 days

  cookieOptions: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  },
};

export async function getSession() {
  return getIronSession<SessionData>(await cookies(), sessionOptions);
}

export async function getCurrentUser() {
  const session = await getSession();

  if (!session.user?.id) {
    return null;
  }

  return session.user;
}
