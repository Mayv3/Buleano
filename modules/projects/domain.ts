import { today } from "../shared";
import type { Payment } from "../finance";
import type { Project } from "./types";

type ProjectStore = {
  clients: { seller: number }[];
  projects: Project[];
  payments: Payment[];
};

export function createProject(
  db: ProjectStore,
  client: number,
  title: string,
  amount: number,
  dev = 4,
  due = "2026-12-30",
) {
  const project = db.projects.length;
  db.projects.push({
    client,
    title,
    amount,
    seller: db.clients[client].seller,
    state: 0,
    date: today,
    dev,
  });

  [0, 1].forEach((index) =>
    db.payments.push({
      project,
      amount: index ? amount - Math.floor(amount / 2) : Math.floor(amount / 2),
      label: index ? "Saldo" : "Anticipo",
      paid: "",
      due: index ? due : today,
      monthly: false,
      rate: 0,
    }),
  );
}

export const infraCost = (index: number) =>
  9000 + (index % 3 ? 3500 : 0) + (index % 4) * 1200;
