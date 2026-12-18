export type Project = {
  client: number;
  title: string;
  amount: number;
  seller: number;
  state: number;
  dev: number;
  date: string;
};

export const states = [
  "Por empezar",
  "En progreso",
  "Terminado",
  "Cancelado",
];

export const PROJECT_STATE = {
  pending: 0,
  inProgress: 1,
  done: 2,
  cancelled: 3,
} as const;

export const DOMAIN_RENEWAL_KEY = "domain";
