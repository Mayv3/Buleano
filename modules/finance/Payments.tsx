import { useState } from "react";
import {
  Choice,
  Empty,
  fmt,
  money,
  today,
  total,
  useApp,
} from "../shared";
import type { Payment } from "./types";
import { credit } from "./domain";

type PaymentRow = Payment & { i: number };

const PAYMENT_FILTERS: ((payment: Payment) => boolean)[] = [
  () => true,
  (payment) => !payment.paid,
  (payment) => !!payment.paid,
  (payment) => !payment.paid && payment.due < today,
  (payment) => payment.monthly,
];

function getPaymentStatus(payment: Payment) {
  if (payment.paid) {
    return { className: "pill p2", label: "Acreditado" };
  }
  if (payment.due < today) {
    return { className: "pill p3", label: "Vencido" };
  }
  return { className: "pill p0", label: "Pendiente" };
}

export function Payments() {
  const { db, openRecord, update } = useApp();
  const [filter, setFilter] = useState(0);
  const [project, setProject] = useState(0);

  const rows: PaymentRow[] = db.payments
    .map((payment, index) => ({ ...payment, i: index }))
    .filter((payment) => PAYMENT_FILTERS[filter](payment))
    .sort(
      (first, second) =>
        Number(!!first.paid) - Number(!!second.paid) ||
        first.due.localeCompare(second.due),
    );

  function transfer() {
    update(
      (draft) => {
        const transfer = draft.transfers[0] || {
          id: "20-34567890-1",
          name: "Julián Sosa",
          amount: 550000,
        };
        const target = draft.links[transfer.id] ?? project;
        draft.links[transfer.id] = target;
        draft.transfers = [];
        let paymentIndex = draft.payments.findIndex(
          (payment) =>
            payment.project === target &&
            !payment.paid &&
            payment.amount === transfer.amount,
        );
        if (paymentIndex < 0) {
          paymentIndex =
            draft.payments.push({
              project: target,
              paid: "",
              rate: 0,
              due: today,
              label: "Transferencia",
              monthly: false,
              amount: transfer.amount,
            }) - 1;
        }
        credit(draft, paymentIndex);
      },
      "Transferencia imputada · Comisión actualizada",
    );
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
                  (projectItem) =>
                    db.clients[projectItem.client].name +
                    " · " +
                    projectItem.title,
                )}
                value={project}
                set={setProject}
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
            set={setFilter}
            list={[
              "Todos",
              "Pendientes",
              "Acreditados",
              "Vencidos",
              "Abonos",
            ]}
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
                ].map((label) => (
                  <th key={label}>{label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((payment) => {
                const status = getPaymentStatus(payment);
                return (
                  <tr
                    key={payment.i}
                    onClick={() =>
                      openRecord("paymentDetails", payment.i)
                    }
                  >
                    <td>
                      <button>
                        {db.clients[db.projects[payment.project].client].name}
                      </button>
                    </td>
                    <td>{payment.label}</td>
                    <td>{fmt(payment.due)}</td>
                    <td>{money(payment.amount)}</td>
                    <td>
                      <span className={status.className}>{status.label}</span>
                    </td>
                    <td>
                      {payment.rate ? money(payment.rate) : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!rows.length && <Empty />}
        </div>
      </div>
    </>
  );
}
