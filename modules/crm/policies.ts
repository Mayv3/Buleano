import { ROLE, isAdmin, type Actor } from "../auth";
import { LEAD_STAGE, type Client, type Lead } from "./types";

type ClientAccess = Pick<Client, "seller">;

export function canAccessClient(actor: Actor, client: ClientAccess): boolean {
  return (
    isAdmin(actor) ||
    (actor.role === ROLE.seller && client.seller === actor.uid)
  );
}

export function canMoveOpportunity(
  actor: Actor,
  client: ClientAccess,
  lead: Pick<Lead, "stage">,
  targetStage: number,
): boolean {
  return (
    canAccessClient(actor, client) &&
    lead.stage !== LEAD_STAGE.won &&
    lead.stage !== targetStage
  );
}

export function canApproveSale(actor: Actor, stage: number): boolean {
  return isAdmin(actor) && stage === LEAD_STAGE.approval;
}
