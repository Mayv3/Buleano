import type { Actor } from "../auth";
import { normalize } from "../search";
import { canAccessClient } from "./policies";
import { LEAD_STAGE, stages, type Client, type Lead } from "./types";

export type IndexedClient = Client & { i: number };
export type IndexedLead = Lead & { i: number };
export type CrmStore = {
  clients: Client[];
  leads: Lead[];
};
export type LeadStageGroup = {
  name: string;
  rows: IndexedLead[];
};

function matchesClient(client: Client, extra: string, term: string) {
  return normalize(
    [client.name, extra, client.need, client.phone, client.source].join(" "),
  ).includes(normalize(term));
}

export function getVisibleClients(
  db: CrmStore,
  actor: Actor,
  query = "",
): IndexedClient[] {
  return db.clients
    .map((client, i) => ({ ...client, i }))
    .filter(
      (client) =>
        canAccessClient(actor, client) && matchesClient(client, "", query),
    );
}

export function getVisibleLeads(
  db: CrmStore,
  actor: Actor,
  query = "",
): IndexedLead[] {
  return db.leads
    .map((lead, i) => ({ ...lead, i }))
    .filter((lead) => {
      const client = db.clients[lead.client];
      return (
        !!client &&
        canAccessClient(actor, client) &&
        matchesClient(client, stages[lead.stage], query)
      );
    });
}

export function getOpenLeads(leads: IndexedLead[]): IndexedLead[] {
  return leads.filter((lead) => lead.stage !== LEAD_STAGE.won);
}

export function groupLeadsByStage(leads: IndexedLead[]): LeadStageGroup[] {
  return stages.map((name, index) => ({
    name,
    rows: leads.filter((lead) => lead.stage === index),
  }));
}

export function findFirstMatchingLeadStage(
  db: CrmStore,
  actor: Actor,
  query: string,
): number | undefined {
  for (const lead of db.leads) {
    const client = db.clients[lead.client];
    if (
      client &&
      canAccessClient(actor, client) &&
      matchesClient(client, stages[lead.stage], query)
    ) {
      return lead.stage;
    }
  }
  return undefined;
}
