import Workspace from "../modules/workspace";
import { getCurrentUser } from "../modules/auth/server";

export const dynamic = "force-dynamic";

export default async function Page() {
  const { oauth, google } = await getCurrentUser();
  return <Workspace oauth={oauth} google={google} />;
}
