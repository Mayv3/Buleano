import { useState } from "react";
import {
  RecordLayout,
  Actions,
  SummaryLine,
  useApp,
  useRecord,
  Field,
  Wa,
  Choice,
  Avatar,
  Empty,
  total,
  credit,
  fmt,
  money,
  today,
  infraCost,
} from "../shared";
export default function Finance({ page }: { page: string }) {
  const { db, update, open, uid, admin } = useApp(),
    [filter, set] = useState(0),
    [project, assign] = useState(0);
  const paid = db.payments.filter((p) => p.paid),
    income = total(paid);
  if (page === "Finanzas") {
    const infra = db.projects.reduce(
      (a, p, i) => (p.state === 3 ? a : a + infraCost(i)),
      0,
    );
    const base = db.expenses + infra;
    return (
      <div className="grid">
        <section className="card stack">
          <h2>Utilidades de diciembre</h2>
          {Object.entries({
            "Ingresos acreditados": income,
            Comisiones: -income * 0.3,
            Infraestructura: -infra,
            "Gastos operativos": -db.expenses,
            Reserva: (-base * db.reserve) / 100,
            "Disponible para socios":
              income * 0.7 - base * (1 + db.reserve / 100),
          }).map(([k, v]) => (
            <div key={k} className="between">
              {k}
              <strong>{money(v)}</strong>
            </div>
          ))}
        </section>
        <form
          className="card"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            update((d) => {
              d.expenses = Number(f.get("cost"));
              d.reserve = Number(f.get("margin"));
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
  if (page === "Comisiones")
    return (
      <section className="card stack">
        <div className="between">
          <h2>Liquidaciones · 30%</h2>
          <Choice
            list={["1 al 15 dic", "16 al 30 dic"]}
            value={filter}
            set={set}
          />
        </div>
        {db.users.map((u, i) => {
          if (u.role !== 1 || (!admin && i !== uid)) return null;
          const rows = paid.filter(
            (p) =>
              db.projects[p.project].seller === i &&
              Number(p.paid.slice(-2)) > filter * 15 &&
              Number(p.paid.slice(-2)) <= (filter + 1) * 15,
          );
          const commission = Math.round(total(rows) * 0.3),
            key = i + "-" + filter + "-",
            settled = db.settled
              .filter((s) => s.startsWith(key))
              .reduce((sum, s) => sum + Number(s.slice(key.length)), 0),
            balance = commission - settled;
          return (
            <div className="inset stack" key={i}>
              <div className="between">
                <strong className="row">
                  <Avatar i={i} />
                  {u.name}
                </strong>
                <strong>{money(commission)}</strong>
              </div>
              <details>
                <summary>
                  {money(total(rows))} acreditados · {rows.length} cobros
                </summary>
                {rows.map((p, j) => (
                  <p key={j}>
                    {fmt(p.paid)} ·{" "}
                    {db.clients[db.projects[p.project].client].name} ·{" "}
                    {money(p.amount * 0.3)}
                  </p>
                ))}
              </details>
              {commission > 0 &&
                (balance <= 0 ? (
                  "Liquidada"
                ) : admin ? (
                  <button
                    className="btn"
                    onClick={() =>
                      update(
                        (d) => d.settled.push(key + balance),
                        "Liquidación registrada",
                      )
                    }
                  >
                    Liquidar {money(balance)}
                  </button>
                ) : (
                  "Pendiente de liquidación · " + money(balance)
                ))}
            </div>
          );
        })}
      </section>
    );
  const rows = db.payments
    .map((p, i) => ({ ...p, i }))
    .filter(
      (p) =>
        [true, !p.paid, !!p.paid, !p.paid && p.due < today, p.monthly][filter],
    )
    .sort(
      (a, b) =>
        Number(!!a.paid) - Number(!!b.paid) || a.due.localeCompare(b.due),
    );
  function transfer() {
    update((d) => {
      const t = d.transfers[0] || {
          id: "20-34567890-1",
          name: "Julián Sosa",
          amount: 550000,
        },
        target = d.links[t.id] ?? project;
      d.links[t.id] = target;
      d.transfers = [];
      let index = d.payments.findIndex(
        (p) => p.project === target && !p.paid && p.amount === t.amount,
      );
      if (index < 0)
        index =
          d.payments.push({
            project: target,
            paid: "",
            rate: 0,
            due: today,
            label: "Transferencia",
            monthly: false,
            amount: t.amount,
          }) - 1;
      credit(d, index);
    }, "Transferencia imputada · Comisión actualizada");
  }
  return (
    <>
      <div className="card stack">
        <div className="between">
          <h2>Mercado Pago</h2>
          <small>Dólar blue · $ 1.475 · Simulación</small>
        </div>
        {db.transfers.length ? (
          <>
            <span>
              Sin vincular · Julián Sosa · CUIT 20-34567890-1 · $ 550.000
            </span>
            <div className="row wrap">
              <Choice
                list={db.projects.map(
                  (p) => db.clients[p.client].name + " · " + p.title,
                )}
                value={project}
                set={assign}
              />
              <button className="btn" onClick={transfer}>
                Vincular y acreditar
              </button>
            </div>
          </>
        ) : (
          <button className="btn" onClick={transfer}>
            Simular otro ingreso de Julián Sosa · $ 550.000
          </button>
        )}
      </div>
      <div className="card table">
        <div className="between">
          <h2>{money(total(rows))}</h2>
          <Choice
            value={filter}
            set={set}
            list={["Todos", "Pendientes", "Acreditados", "Vencidos", "Abonos"]}
          />
        </div>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                {[
                  "Cliente",
                  "Concepto",
                  "Vencimiento",
                  "Importe",
                  "Estado",
                  "Blue",
                ].map((a) => (
                  <th key={a}>{a}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.i} onClick={() => open("Detalle del cobro", p.i)}>
                  <td>
                    <button>
                      {db.clients[db.projects[p.project].client].name}
                    </button>
                  </td>
                  <td>{p.label}</td>
                  <td>{fmt(p.due)}</td>
                  <td>{money(p.amount)}</td>
                  <td>
                    <span
                      className={
                        "pill p" + (p.paid ? 2 : p.due < today ? 3 : 0)
                      }
                    >
                      {p.paid
                        ? "Acreditado"
                        : p.due < today
                          ? "Vencido"
                          : "Pendiente"}
                    </span>
                  </td>
                  <td>{p.rate ? money(p.rate) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!rows.length && <Empty />}
        </div>
      </div>
    </>
  );
}
export function PaymentForm() {
  const { db, update } = useApp();
  const { modal, id, close } = useRecord();
  const p = modal === "Nuevo cobro" ? undefined : db.payments[id];
  const [project, set] = useState(p?.project ?? Math.max(0, id)),
    client = db.clients[db.projects[project].client];
  const [amount, setAmount] = useState(p?.amount ?? 0);
  const [removing, remove] = useState(false);
  return (
    <RecordLayout
      art="Cobros"
      title={p ? client.name : undefined}
      context={
        <>
          <h2>{p?.paid ? "Cobro acreditado" : "Al acreditar"}</h2>
          <SummaryLine label="Importe">{money(amount)}</SummaryLine>
          <SummaryLine label="Comisión · 30 %">
            {money(amount * 0.3)}
          </SummaryLine>
          <SummaryLine label="Vendedor">
            {db.users[db.projects[project].seller].name}
          </SummaryLine>
          <p>
            La comisión se incluye en la liquidación de la quincena
            correspondiente al cobro.
          </p>
          {!p?.paid && (
            <Wa
              phone={client.phone}
              msg={
                "Hola " +
                client.name +
                ", te recordamos el pago pendiente de " +
                (amount ? money(amount) : "tu proyecto") +
                "."
              }
            />
          )}
        </>
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget),
            pay =
              (e.nativeEvent as SubmitEvent).submitter?.getAttribute(
                "value",
              ) === "pay";
          update(
            (d) => {
              const index = p ? id : d.payments.length;
              d.payments[index] = {
                label: String(f.get("label")),
                due: String(f.get("due")),
                amount: Number(f.get("amount")),
                monthly: f.has("monthly"),
                project,
                paid: "",
                rate: 0,
              };
              if (pay) credit(d, index);
            },
            pay
              ? "Cobro acreditado · Comisión actualizada"
              : "Plan actualizado",
          );
          close();
        }}
      >
        {p ? (
          <h2>{db.projects[project].title}</h2>
        ) : (
          <Field label="Proyecto">
            <Choice
              list={db.projects.map(
                (a) => db.clients[a.client].name + " · " + a.title,
              )}
              value={project}
              set={set}
            />
          </Field>
        )}
        {p?.paid ? (
          <>
            {p.label} · {fmt(p.paid)}
            <strong>
              {money(p.amount)} · USD {(p.amount / p.rate).toFixed(2)}
            </strong>
            Blue {money(p.rate)}
          </>
        ) : (
          <>
            <Field label="Concepto">
              <input
                required
                name="label"
                defaultValue={p?.label || "Mantenimiento"}
              />
            </Field>
            <div className="field-pair">
              <Field label="Monto en pesos">
                <input
                  type="number"
                  min="1"
                  name="amount"
                  required
                  defaultValue={p?.amount}
                  onChange={(e) => setAmount(+e.target.value)}
                />
              </Field>
              <Field label="Vencimiento">
                <input
                  type="date"
                  name="due"
                  required
                  defaultValue={p?.due || today}
                />
              </Field>
            </div>
            <label className="row">
              <input
                type="checkbox"
                name="monthly"
                defaultChecked={p?.monthly}
              />
              Repetir mensualmente al cobrar
            </label>
            <Actions>
              <button className="btn">Guardar cuota</button>
              <button className="primary" value="pay">
                Acreditar cobro
              </button>
            </Actions>
            {p &&
              (removing ? (
                <div className="remove-check">
                  <p>¿Eliminar esta cuota de {money(p.amount)}?</p>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => remove(false)}
                  >
                    Conservar
                  </button>
                  <button
                    type="button"
                    className="danger"
                    onClick={() => {
                      update((d) => {
                        d.payments.splice(id, 1);
                      }, "Cuota eliminada");
                      close();
                    }}
                  >
                    Eliminar
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="danger"
                  onClick={() => remove(true)}
                >
                  Eliminar cuota pendiente
                </button>
              ))}
          </>
        )}
      </form>
    </RecordLayout>
  );
}
