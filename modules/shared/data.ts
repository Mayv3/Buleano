export const today = "2026-12-15";
export const date = (i: number) => "2026-12-" + String(i).padStart(2, "0");
export const fmt = (d: string) =>
  new Date(d + "T12:00").toLocaleDateString("es-AR", {
    day: "numeric",
    month: "short",
  });
export const money = (n: number) =>
  "$ " + Math.round(n).toLocaleString("es-AR");
export const roles = ["Administrador", "Vendedor", "Desarrollador"];
export const states = ["Por empezar", "En progreso", "Terminado", "Cancelado"];
export const stages = [
  "Nuevo",
  "Contactado",
  "Propuesta",
  "Negociación",
  "Por aprobar",
  "Ganado",
];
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
export type Project = {
  client: number;
  title: string;
  amount: number;
  seller: number;
  state: number;
  dev: number;
  date: string;
};
export type Payment = {
  project: number;
  amount: number;
  due: string;
  paid: string;
  label: string;
  rate: number;
  monthly: boolean;
};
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
const clients: Client[] = names.map((name, i) => ({
  name,
  phone: "549110000" + (1240 + i),
  source: sources[i % sources.length],
  seller: 1 + (i % 3),
  need: [
    "Sitio institucional",
    "Tienda online",
    "Plataforma de reservas",
    "Landing page",
    "Sistema de pedidos",
  ][i % 5],
  notes: [
    "Reunión inicial · Entrega en cuatro semanas. Anticipo del 50% y saldo contra entrega.",
  ],
}));
const projects: Project[] = clients.slice(0, 14).map((c, i) => ({
  client: i,
  state: [1, 1, 0, 2, 1, 0, 2, 1, 1, 1, 0, 2, 1, 1][i],
  title: c.need,
  amount: [
    1200000, 960000, 1700000, 650000, 840000, 1100000, 940000, 800000, 920000,
    1080000, 720000, 560000, 670000, 1280000,
  ][i],
  seller: c.seller,
  date: i < 6 ? date(14 - i) : "2026-11-" + (30 - i),
  dev: 4,
}));
const payments: Payment[] = projects.flatMap((p, i) =>
  [0, 1].map((k) => {
    const due = k
      ? date([29, 22, 30, 14, 15, 28, 12, 15, 14, 26, 30, 10, 23, 24][i])
      : p.date;
    const paid = k
      ? p.state === 2
        ? due
        : ""
      : p.state === 0
        ? ""
        : i >= 6
          ? date(i - 5)
          : due;
    return {
      project: i,
      amount: p.amount / 2,
      due,
      paid,
      label: k ? "Saldo" : "Anticipo",
      rate: paid ? 1450 + i : 0,
      monthly: false,
    };
  }),
);
export const initial = {
  clients,
  projects,
  payments,
  leads: clients.slice(14).map((_, i): Lead => ({
    client: i + 14,
    stage: i % 5,
    amount: 460000 + i * 50000,
    next: date(15 + i),
  })),
  users: [
    "Martín Costa",
    "Sofía Gómez",
    "Lucas Díaz",
    "Valentina Ruiz",
    "Juan Pérez",
    "Ana López",
  ].map((name, i) => ({
    name,
    role: [0, 1, 1, 1, 2, 0][i],
    email: name.split(" ")[0].toLowerCase() + "@buleano.com",
  })),
  expenses: 420000,
  reserve: 15,
  reminders: "Telegram",
  links: {} as Record<string, number>,
  settled: [] as string[],
  transfers: [{ id: "20-34567890-1", name: "Julián Sosa", amount: 550000 }],
  done: [] as string[],
};
export type DB = typeof initial;
export function credit(db: DB, index: number) {
  const p = db.payments[index];
  if (p.paid) return;
  p.paid = today;
  p.rate = 1475;
  if (p.monthly) {
    const d = new Date(p.due + "T12:00");
    const last = new Date(d.getFullYear(), d.getMonth() + 2, 0).getDate();
    d.setMonth(d.getMonth() + 1, Math.min(d.getDate(), last));
    db.payments.push({
      ...p,
      due: d.toISOString().slice(0, 10),
      paid: "",
      rate: 0,
    });
  }
}
export const total = (rows: { amount: number }[]) =>
  rows.reduce((a, r) => a + r.amount, 0);
export const infraCost = (i: number) =>
  9000 + (i % 3 ? 3500 : 0) + (i % 4) * 1200;
