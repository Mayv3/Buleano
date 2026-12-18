import { Field, money, total, useApp } from "../shared";
import { PROJECT_STATE, infraCost } from "../projects";
import { PARTNER_RATE, commissionFor } from "./types";

export function FinanceOverview() {
  const { db, update } = useApp();
  const income = total(db.payments.filter((payment) => payment.paid));
  const infra = db.projects.reduce(
    (sum, project, index) =>
      project.state === PROJECT_STATE.cancelled
        ? sum
        : sum + infraCost(index),
    0,
  );
  const base = db.expenses + infra;

  return (
    <div className="grid">
      <section className="card stack">
        <h2>Utilidades de diciembre</h2>
        {Object.entries({
          "Ingresos acreditados": income,
          Comisiones: -commissionFor(income),
          Infraestructura: -infra,
          "Gastos operativos": -db.expenses,
          Reserva: (-base * db.reserve) / 100,
          "Disponible para socios":
            income * PARTNER_RATE - base * (1 + db.reserve / 100),
        }).map(([label, amount]) => (
          <div key={label} className="between">
            {label}
            <strong>{money(amount)}</strong>
          </div>
        ))}
      </section>
      <form
        className="card"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          update((draft) => {
            draft.expenses = Number(form.get("cost"));
            draft.reserve = Number(form.get("margin"));
          });
        }}
      >
        <h2>Previsión del próximo mes</h2>
        <Field label="Gastos operativos · AstroPay (ARS)">
          <input
            name="cost"
            type="number"
            min="0"
            required
            defaultValue={db.expenses}
          />
        </Field>
        <Field label="Reserva (%)">
          <input
            name="margin"
            type="number"
            min="0"
            required
            defaultValue={db.reserve}
          />
        </Field>
        <button className="primary">Recalcular</button>
      </form>
    </div>
  );
}
