export type Client = {
  name: string;
  phone: string;
  source: string;
  notes: string[];
  seller: number;
  need: string;
};

export type Lead = {
  client: number;
  stage: number;
  amount: number;
  next: string;
};

export const stages = [
  "Nuevo",
  "Contactado",
  "Propuesta",
  "Negociación",
  "Por aprobar",
  "Ganado",
];

export const LEAD_STAGE = {
  new: 0,
  contacted: 1,
  proposal: 2,
  negotiation: 3,
  approval: 4,
  won: 5,
} as const;

export const OPEN_STAGES = stages.slice(0, LEAD_STAGE.approval + 1);

export const sources = [
  "Web",
  "Instagram",
  "Contacto directo",
  "Vendedor",
  "LinkedIn",
  "YouTube",
  "Meta Ads",
  "Newsletter",
  "SEO",
  "TikTok",
  "Google Ads",
];
