import { ROLE, isAdmin, type Actor } from "../auth";

export function canViewCommissionsFor(
  actor: Actor,
  sellerIndex: number,
): boolean {
  return (
    isAdmin(actor) || (actor.role === ROLE.seller && actor.uid === sellerIndex)
  );
}
