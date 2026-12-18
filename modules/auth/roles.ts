export const ROLE = {
  admin: 0,
  seller: 1,
  developer: 2,
} as const;

export type Role = (typeof ROLE)[keyof typeof ROLE];

export const roles = ["Administrador", "Vendedor", "Desarrollador"];
