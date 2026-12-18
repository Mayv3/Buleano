import type { GoogleUser, User } from "../types";
import { ROLE } from "../roles";

type SessionData = {
  users: User[];
};

type Options = {
  oauth: boolean;
  google: GoogleUser | null;
  storedProfile: number;
  loginRequested: boolean;
};

export function resolveWorkspaceSession<T extends SessionData>(
  db: T,
  { oauth, google, storedProfile, loginRequested }: Options,
): { db: T; uid: number } {
  let uid = storedProfile;
  if (!google && (oauth || loginRequested)) uid = -1;
  if (google) {
    uid = db.users.findIndex((user) => user.email === google.email);
    if (uid < 0) {
      uid =
        db.users.push({
          name: google.name,
          email: google.email,
          role: google.admin ? ROLE.admin : ROLE.seller,
        }) - 1;
    }
    db.users[uid].role = google.admin ? ROLE.admin : ROLE.seller;
  }
  return { db, uid: db.users[uid] ? uid : -1 };
}
