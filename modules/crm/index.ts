export { default } from "./CRM";
export { ClientForm } from "./ClientForm";
export { ClientInfo } from "./ClientInfo";
export { OpportunityForm } from "./OpportunityForm";
export { LEAD_STAGE, OPEN_STAGES, sources, stages } from "./types";
export type { Client, Lead } from "./types";
export {
  canAccessClient,
  canApproveSale,
  canMoveOpportunity,
} from "./policies";
export {
  findFirstMatchingLeadStage,
  getOpenLeads,
  getVisibleClients,
  getVisibleLeads,
  groupLeadsByStage,
} from "./selectors";
export type { IndexedClient, IndexedLead, LeadStageGroup } from "./selectors";
