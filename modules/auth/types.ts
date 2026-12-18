import type { Role } from "./roles";

export type GoogleUser = {
  email: string;
  name: string;
  admin: boolean;
};

export type AuthBootstrap = {
  oauth: boolean;
  google: GoogleUser | null;
};

export type User = {
  name: string;
  email: string;
  role: Role;
};
