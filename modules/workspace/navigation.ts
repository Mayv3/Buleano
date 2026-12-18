import { ROLE, type Role } from "../auth";
import type { DialogId, PageId, RecordKind } from "../shared";

export type NavItem = {
  group: string;
  page: PageId;
  label: string;
  roles: readonly Role[];
};

export type RecordEntry = {
  kind: RecordKind;
  id: number;
  scroll: number;
};

export const PAGE_LABELS: Record<PageId, string> = {
  summary: "Resumen",
  crm: "CRM",
  clients: "Clientes",
  projects: "Proyectos",
  payments: "Cobros",
  sellers: "Vendedores",
  commissions: "Comisiones",
  finance: "Finanzas",
  infrastructure: "Infraestructura",
  marketing: "Marketing",
  resources: "Recursos",
  mcpAssistant: "Asistente MCP",
  settings: "Configuración",
};

export const NAV_ITEMS: NavItem[] = [
  {
    group: "Principal",
    page: "summary",
    label: PAGE_LABELS.summary,
    roles: [ROLE.admin, ROLE.seller, ROLE.developer],
  },
  {
    group: "",
    page: "crm",
    label: PAGE_LABELS.crm,
    roles: [ROLE.admin, ROLE.seller],
  },
  {
    group: "",
    page: "clients",
    label: PAGE_LABELS.clients,
    roles: [ROLE.admin, ROLE.seller],
  },
  {
    group: "",
    page: "projects",
    label: PAGE_LABELS.projects,
    roles: [ROLE.admin, ROLE.developer],
  },
  {
    group: "Gestión",
    page: "payments",
    label: PAGE_LABELS.payments,
    roles: [ROLE.admin],
  },
  {
    group: "",
    page: "sellers",
    label: PAGE_LABELS.sellers,
    roles: [ROLE.admin],
  },
  {
    group: "",
    page: "commissions",
    label: PAGE_LABELS.commissions,
    roles: [ROLE.admin, ROLE.seller],
  },
  {
    group: "",
    page: "finance",
    label: PAGE_LABELS.finance,
    roles: [ROLE.admin],
  },
  {
    group: "Herramientas",
    page: "infrastructure",
    label: PAGE_LABELS.infrastructure,
    roles: [ROLE.admin],
  },
  {
    group: "",
    page: "marketing",
    label: PAGE_LABELS.marketing,
    roles: [ROLE.admin],
  },
  {
    group: "",
    page: "resources",
    label: PAGE_LABELS.resources,
    roles: [ROLE.admin, ROLE.seller],
  },
  {
    group: "",
    page: "mcpAssistant",
    label: PAGE_LABELS.mcpAssistant,
    roles: [ROLE.admin],
  },
  {
    group: "",
    page: "settings",
    label: PAGE_LABELS.settings,
    roles: [ROLE.admin],
  },
];

export const PAGE_PRIMARY_RECORD: Partial<Record<PageId, RecordKind>> = {
  crm: "newOpportunity",
  clients: "newClient",
  projects: "newProject",
  payments: "newPayment",
  sellers: "newSeller",
  settings: "newUser",
};

export const RECORD_LABELS: Record<RecordKind, string> = {
  newClient: "Nuevo cliente",
  clientDetails: "Ficha del cliente",
  newOpportunity: "Nueva oportunidad",
  editOpportunity: "Editar oportunidad",
  newProject: "Nuevo proyecto",
  projectDetails: "Detalle del proyecto",
  newPayment: "Nuevo cobro",
  paymentDetails: "Detalle del cobro",
  newSeller: "Nuevo vendedor",
  editUser: "Editar usuario",
  newUser: "Nuevo usuario",
};

export const DIALOG_LABELS: Record<DialogId, string> = {
  register: "Registro gratuito",
  account: "Mi cuenta",
  demoAccess: "Acceso de demostración",
  createNew: "Crear nuevo",
  nextSteps: "Próximos pasos",
};

const QUICK_CREATE_RECORDS: RecordKind[] = [
  "newOpportunity",
  "newClient",
  "newProject",
  "newPayment",
  "newSeller",
];

export function getQuickCreateRecords(isAdmin: boolean): RecordKind[] {
  if (isAdmin) return QUICK_CREATE_RECORDS;
  return ["newOpportunity", "newClient"];
}
