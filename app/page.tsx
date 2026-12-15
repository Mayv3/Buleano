import Workspace from "../modules/Workspace";
import { getServerSession } from "next-auth";
export const dynamic = "force-dynamic";
export default async function Page() {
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
  return (
    <Workspace
      oauth={oauth}
      google={
        user?.email
          ? { name: user.name || user.email, email: user.email, admin: !!admin }
          : null
      }
    />
  );
}
