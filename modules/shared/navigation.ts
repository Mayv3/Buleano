export type PageId =
  | "summary"
  | "crm"
  | "clients"
  | "projects"
  | "payments"
  | "sellers"
  | "commissions"
  | "finance"
  | "infrastructure"
  | "marketing"
  | "resources"
  | "mcpAssistant"
  | "settings";

export type DialogId =
  | "register"
  | "account"
  | "demoAccess"
  | "createNew"
  | "nextSteps";

export type RecordKind =
  | "newClient"
  | "clientDetails"
  | "newOpportunity"
  | "editOpportunity"
  | "newProject"
  | "projectDetails"
  | "newPayment"
  | "paymentDetails"
  | "newSeller"
  | "editUser"
  | "newUser";
