import { useState } from "react";
import { ROLE, isAdmin } from "../auth";
import { Avatar, Choice, fmt, money, total, useApp } from "../shared";
import { canViewCommissionsFor } from "./policies";
import { COMMISSION_RATE, commissionFor } from "./types";

export function Commissions() {
  const { db, uid, role, update } = useApp();
  const actor = { uid, role };
  const [filter, setFilter] = useState(0);
  const paidPayments = db.payments.filter((payment) => payment.paid);

  function renderSettlementStatus(
    commission: number,
    balance: number,
    key: string,
  ) {
    if (!(commission > 0)) return null;
    if (balance <= 0) return "Liquidada";
    if (!isAdmin(actor)) {
      return "Pendiente de liquidación · " + money(balance);
    }
    return (
      <button
        className="btn"
        onClick={() =>
          update(
            (draft) => draft.settled.push(key + balance),
            "Liquidación registrada",
          )
        }
      >
        Liquidar {money(balance)}
      </button>
    );
  }

  return (
    <section className="card stack">
      <div className="between">
        <h2>Liquidaciones · 30%</h2>
        <Choice
          list={["1 al 15 dic", "16 al 30 dic"]}
          value={filter}
          set={setFilter}
        />
      </div>
      {db.users.map((user, index) => {
        if (user.role !== ROLE.seller || !canViewCommissionsFor(actor, index)) {
          return null;
        }
        const rows = paidPayments.filter((payment) => {
          const paidDay = Number(payment.paid.slice(-2));
          return (
            db.projects[payment.project].seller === index &&
            paidDay > filter * 15 &&
            paidDay <= (filter + 1) * 15
          );
        });
        const commission = Math.round(total(rows) * COMMISSION_RATE);
        const key = index + "-" + filter + "-";
        const settled = db.settled
          .filter((entry) => entry.startsWith(key))
          .reduce((sum, entry) => sum + Number(entry.slice(key.length)), 0);
        const balance = commission - settled;

        return (
          <div className="inset stack" key={index}>
            <div className="between">
              <strong className="row">
                <Avatar i={index} />
                {user.name}
              </strong>
              <strong>{money(commission)}</strong>
            </div>
            <details>
              <summary>
                {money(total(rows))} acreditados · {rows.length} cobros
              </summary>
              {rows.map((payment, rowIndex) => (
                <p key={rowIndex}>
                  {fmt(payment.paid)} ·{" "}
                  {db.clients[db.projects[payment.project].client].name} ·{" "}
                  {money(commissionFor(payment.amount))}
                </p>
              ))}
            </details>
            {renderSettlementStatus(commission, balance, key)}
          </div>
        );
      })}
    </section>
  );
}
