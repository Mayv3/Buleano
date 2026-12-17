import Workspace from "../modules/Workspace";
import { getCurrentUser } from "../modules/auth/server/current-user";

export const dynamic = "force-dynamic";

export default async function Page() {
  const { oauth, google } = await getCurrentUser();
  return <Workspace oauth={oauth} google={google} />;
}
