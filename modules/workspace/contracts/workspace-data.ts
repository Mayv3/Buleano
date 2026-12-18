import type { Client, Lead } from "../../crm";
import type { Payment, Transfer } from "../../finance";
import type { Project } from "../../projects";
import type { User } from "../../auth";

export type WorkspaceData = {
  clients: Client[];
  projects: Project[];
  payments: Payment[];
  leads: Lead[];
  users: User[];
  expenses: number;
  reserve: number;
  reminders: string;
  links: Record<string, number>;
  settled: string[];
  transfers: Transfer[];
  done: string[];
};
