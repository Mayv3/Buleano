export const today = "2026-12-15";

export const date = (day: number) => "2026-12-" + String(day).padStart(2, "0");

export const fmt = (value: string) =>
  new Date(value + "T12:00").toLocaleDateString("es-AR", {
    day: "numeric",
    month: "short",
  });

export const money = (value: number) =>
  "$ " + Math.round(value).toLocaleString("es-AR");

export const total = (rows: { amount: number }[]) =>
  rows.reduce((sum, row) => sum + row.amount, 0);
