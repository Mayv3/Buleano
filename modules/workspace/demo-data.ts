import { ROLE, type User } from "../auth";
import { date } from "../shared";
import { sources, type Client, type Lead } from "../crm";
import type { Payment, Transfer } from "../finance";
import { PROJECT_STATE, type Project } from "../projects";
import type { WorkspaceData } from "./contracts/workspace-data";

const names = [
  "Estudio Norte",
  "Verde Oliva",
  "Forma Studio",
  "Lumina",
  "Café Distrito",
  "Nexo Digital",
  "Casa Brava",
  "Trama",
  "Áurea",
  "Menta",
  "Bosque",
  "Distrito Sur",
  "Viva Pilates",
  "Taller Uno",
  "Patitas",
  "Clínica Sol",
  "Alto Diseño",
  "La Esquina",
  "Flora",
  "Punto Fit",
  "Kora",
  "Modo Interior",
  "Alma Spa",
  "Nido",
];

const clients: Client[] = names.map((name, index) => ({
  name,
  phone: "549110000" + (1240 + index),
  source: sources[index % sources.length],
  seller: 1 + (index % 3),
  need: [
    "Sitio institucional",
    "Tienda online",
    "Plataforma de reservas",
    "Landing page",
    "Sistema de pedidos",
  ][index % 5],
  notes: [
    "Reunión inicial · Entrega en cuatro semanas. Anticipo del 50% y saldo contra entrega.",
  ],
}));

const projects: Project[] = clients.slice(0, 14).map((client, index) => ({
  client: index,
  state: [
    PROJECT_STATE.inProgress,
    PROJECT_STATE.inProgress,
    PROJECT_STATE.pending,
    PROJECT_STATE.done,
    PROJECT_STATE.inProgress,
    PROJECT_STATE.pending,
    PROJECT_STATE.done,
    PROJECT_STATE.inProgress,
    PROJECT_STATE.inProgress,
    PROJECT_STATE.inProgress,
    PROJECT_STATE.pending,
    PROJECT_STATE.done,
    PROJECT_STATE.inProgress,
    PROJECT_STATE.inProgress,
  ][index],
  title: client.need,
  amount: [
    1200000, 960000, 1700000, 650000, 840000, 1100000, 940000, 800000, 920000,
    1080000, 720000, 560000, 670000, 1280000,
  ][index],
  seller: client.seller,
  date: index < 6 ? date(14 - index) : "2026-11-" + (30 - index),
  dev: 4,
}));

const payments: Payment[] = projects.flatMap((project, index) =>
  [0, 1].map((installment) => {
    const due = installment
      ? date([29, 22, 30, 14, 15, 28, 12, 15, 14, 26, 30, 10, 23, 24][index])
      : project.date;
    const paid = installment
      ? project.state === PROJECT_STATE.done
        ? due
        : ""
      : project.state === PROJECT_STATE.pending
        ? ""
        : index >= 6
          ? date(index - 5)
          : due;
    return {
      project: index,
      amount: project.amount / 2,
      due,
      paid,
      label: installment ? "Saldo" : "Anticipo",
      rate: paid ? 1450 + index : 0,
      monthly: false,
    };
  }),
);

const users: User[] = [
  "Martín Costa",
  "Sofía Gómez",
  "Lucas Díaz",
  "Valentina Ruiz",
  "Juan Pérez",
  "Ana López",
].map((name, index) => ({
  name,
  role: [ROLE.admin, ROLE.seller, ROLE.seller, ROLE.seller, ROLE.developer, ROLE.admin][
    index
  ],
  email: name.split(" ")[0].toLowerCase() + "@buleano.com",
}));

const leads: Lead[] = clients.slice(14).map((_, index) => ({
  client: index + 14,
  stage: index % 5,
  amount: 460000 + index * 50000,
  next: date(15 + index),
}));

const transfers: Transfer[] = [
  { id: "20-34567890-1", name: "Julián Sosa", amount: 550000 },
];

export const INITIAL_WORKSPACE_DATA: WorkspaceData = {
  clients,
  projects,
  payments,
  leads,
  users,
  expenses: 420000,
  reserve: 15,
  reminders: "Telegram",
  links: {},
  settled: [],
  transfers,
  done: [],
};
