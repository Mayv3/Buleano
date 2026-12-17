export type GoogleUser = {
  email: string;
  name: string;
  admin: boolean;
};

export type AuthBootstrap = {
  oauth: boolean;
  google: GoogleUser | null;
};
