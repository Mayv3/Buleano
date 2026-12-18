export type PageId =
  | "summary"
  | "crm"
  | "clients"
  | "projects"
  | "payments"
  | "sellers"
  | "commissions"
  | "marketing"
  | "resources"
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
