import { useState } from "react";
import {
  Actions,
  Choice,
  Field,
  RecordLayout,
  SummaryLine,
  Wa,
  fmt,
  money,
  today,
  useApp,
  useRecord,
} from "../shared";
import { credit } from "./domain";
import { commissionFor } from "./types";

export function PaymentForm() {
  const { db, update } = useApp();
  const { id, kind, close } = useRecord();
  const payment = kind === "newPayment" ? undefined : db.payments[id];
  const [project, setProject] = useState(
    payment?.project ?? Math.max(0, id),
  );
  const client = db.clients[db.projects[project].client];
  const [amount, setAmount] = useState(payment?.amount ?? 0);
  const [isRemoving, setIsRemoving] = useState(false);

  return (
    <RecordLayout
      art="Cobros"
      title={payment ? client.name : undefined}
      context={
        <>
          <h2>{payment?.paid ? "Cobro acreditado" : "Al acreditar"}</h2>
          <SummaryLine label="Importe">{money(amount)}</SummaryLine>
          <SummaryLine label="Comisión · 30 %">
            {money(commissionFor(amount))}
          </SummaryLine>
          <SummaryLine label="Vendedor">
            {db.users[db.projects[project].seller].name}
          </SummaryLine>
          <p>
            La comisión se incluye en la liquidación de la quincena
            correspondiente al cobro.
          </p>
          {!payment?.paid && (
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
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          const isPaying =
            (event.nativeEvent as SubmitEvent).submitter?.getAttribute(
              "value",
            ) === "pay";
          update(
            (draft) => {
              const index = payment ? id : draft.payments.length;
              draft.payments[index] = {
                label: String(form.get("label")),
                due: String(form.get("due")),
                amount: Number(form.get("amount")),
                monthly: form.has("monthly"),
                project,
                paid: "",
                rate: 0,
              };
              if (isPaying) credit(draft, index);
            },
            isPaying
              ? "Cobro acreditado · Comisión actualizada"
              : "Plan actualizado",
          );
          close();
        }}
      >
        {payment ? (
          <h2>{db.projects[project].title}</h2>
        ) : (
          <Field label="Proyecto">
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
          </Field>
        )}
        {payment?.paid ? (
          <>
            {payment.label} · {fmt(payment.paid)}
            <strong>
              {money(payment.amount)} · USD{" "}
              {(payment.amount / payment.rate).toFixed(2)}
            </strong>
            Blue {money(payment.rate)}
          </>
        ) : (
          <>
            <Field label="Concepto">
              <input
                required
                name="label"
                defaultValue={payment?.label || "Mantenimiento"}
              />
            </Field>
            <div className="field-pair">
              <Field label="Monto en pesos">
                <input
                  type="number"
                  min="1"
                  name="amount"
                  required
                  defaultValue={payment?.amount}
                  onChange={(event) => setAmount(+event.target.value)}
                />
              </Field>
              <Field label="Vencimiento">
                <input
                  type="date"
                  name="due"
                  required
                  defaultValue={payment?.due || today}
                />
              </Field>
            </div>
            <label className="row">
              <input
                type="checkbox"
                name="monthly"
                defaultChecked={payment?.monthly}
              />
              Repetir mensualmente al cobrar
            </label>
            <Actions>
              <button className="btn">Guardar cuota</button>
              <button className="primary" value="pay">
                Acreditar cobro
              </button>
            </Actions>
            {payment &&
              (isRemoving ? (
                <div className="remove-check">
                  <p>¿Eliminar esta cuota de {money(payment.amount)}?</p>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => setIsRemoving(false)}
                  >
                    Conservar
                  </button>
                  <button
                    type="button"
                    className="danger"
                    onClick={() => {
                      update((draft) => {
                        draft.payments.splice(id, 1);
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
                  onClick={() => setIsRemoving(true)}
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
