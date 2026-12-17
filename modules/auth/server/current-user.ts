import { getServerSession } from "next-auth";
import type { AuthBootstrap } from "../types";

export async function getCurrentUser(): Promise<AuthBootstrap> {
  const oauth = !!(
    process.env.GOOGLE_CLIENT_ID &&
    process.env.GOOGLE_CLIENT_SECRET &&
    process.env.NEXTAUTH_SECRET
  );
  const user = oauth ? (await getServerSession())?.user : null;
  const admin =
    !!user?.email &&
    process.env.ADMIN_EMAILS?.toLowerCase()
      .split(",")
      .map((s) => s.trim())
      .includes(user.email.toLowerCase());

  return {
    oauth,
    google: user?.email
      ? { name: user.name || user.email, email: user.email, admin: !!admin }
      : null,
  };
}
