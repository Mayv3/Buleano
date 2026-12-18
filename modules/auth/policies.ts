import { ROLE, type Role } from "./roles";

export type Actor = {
  uid: number;
  role: Role;
};

export function isAdmin(actor: Actor) {
  return actor.role === ROLE.admin;
}
