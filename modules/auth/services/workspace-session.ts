import type { DB } from "../../shared/data";
import type { GoogleUser } from "../types";

type Options = {
  oauth: boolean;
  google: GoogleUser | null;
  storedProfile: number;
  loginRequested: boolean;
};

export function resolveWorkspaceSession(
  db: DB,
  { oauth, google, storedProfile, loginRequested }: Options,
) {
  let uid = storedProfile;
  if (!google && (oauth || loginRequested)) uid = -1;
  if (google) {
    uid = db.users.findIndex((a) => a.email === google.email);
    if (uid < 0)
      uid =
        db.users.push({
          name: google.name,
          email: google.email,
          role: google.admin ? 0 : 1,
        }) - 1;
    db.users[uid].role = google.admin ? 0 : 1;
  }
  return { db, uid: db.users[uid] ? uid : -1 };
}
