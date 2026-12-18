import { useState } from "react";
import {
  Actions,
  Choice,
  Field,
  RecordLayout,
  SummaryLine,
  fmt,
  money,
  today,
  total,
  useApp,
  useRecord,
} from "../shared";
import { ROLE } from "../auth";
import { createProject } from "./domain";
import { PaymentPreview } from "./PaymentPreview";
import { Tech } from "./Tech";
import { DOMAIN_RENEWAL_KEY, states } from "./types";

export function ProjectForm() {
  const { db, admin, openRecord, update } = useApp();
  const { id } = useRecord();
  const project = db.projects[id];
  const [client, setClient] = useState(0);
  const [amount, setAmount] = useState(0);
  const [due, setDue] = useState("2026-12-30");

  if (!project) {
    return (
      <RecordLayout
        art="Proyectos"
        context={<PaymentPreview amount={amount} due={due} />}
      >
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            update(
              (draft) =>
                createProject(
                  draft,
                  client,
                  String(form.get("title")),
                  Number(form.get("amount")),
                  Number(form.get("dev")),
                  String(form.get("due")),
                ),
              "Proyecto creado con dos cuotas",
            );
            openRecord("projectDetails", db.projects.length);
          }}
        >
          <h2>Datos del proyecto</h2>
          <Field label="Cliente">
            <Choice
              list={db.clients.map((clientItem) => clientItem.name)}
              value={client}
              set={setClient}
            />
          </Field>
          <Field label="Proyecto">
            <input
              key={client}
              name="title"
              required
              defaultValue={db.clients[client].need}
            />
          </Field>
          <div className="field-pair">
            <Field label="Monto en pesos">
              <input
                type="number"
                name="amount"
                onChange={(event) => setAmount(+event.target.value)}
                min="2"
                required
              />
            </Field>
            <Field label="Desarrollador">
              <select name="dev">
                {db.users.map(
                  (user, index) =>
                    user.role === ROLE.developer && (
                      <option key={index} value={index}>
                        {user.name}
                      </option>
                    ),
                )}
              </select>
            </Field>
          </div>
          <Field label="Entrega y pago del saldo (50%)">
            <input
              type="date"
              name="due"
              min={today}
              required
              value={due}
              onChange={(event) => setDue(event.target.value)}
            />
          </Field>
          <Actions>
            <button className="primary">Crear proyecto</button>
          </Actions>
        </form>
      </RecordLayout>
    );
  }

  const payments = db.payments.filter(
    (payment) => payment.project === id,
  );

  return (
    <RecordLayout
      art="Proyectos"
      title={db.clients[project.client].name}
      context={
        <>
          <h2>Información técnica</h2>
          <SummaryLine label="Desarrollador">
            {db.users[project.dev].name}
          </SummaryLine>
          <p>Acceso de prueba · demo / ejemplo-{id + 1}</p>
          <Tech index={id} />
          {admin &&
            id === 0 &&
            !db.done.includes(DOMAIN_RENEWAL_KEY) && (
              <button
                className="btn"
                onClick={() =>
                  update(
                    (draft) => draft.done.push(DOMAIN_RENEWAL_KEY),
                    "Renovación registrada",
                  )
                }
              >
                Registrar renovación anual
              </button>
            )}
        </>
      }
    >
      <div className="project-content">
        <h2>{project.title}</h2>
        <Field label="Estado">
          <Choice
            list={states}
            value={project.state}
            set={(state) =>
              update((draft) => {
                draft.projects[id].state = state;
              })
            }
          />
        </Field>
        {admin && (
          <>
            <SummaryLine label="Vendedor">
              {db.users[project.seller].name}
            </SummaryLine>
            <SummaryLine label={"Venta del " + fmt(project.date)}>
              {money(project.amount)}
            </SummaryLine>
            <button
              className="link"
              onClick={() =>
                openRecord("clientDetails", project.client)
              }
            >
              Ver acuerdos y conversaciones →
            </button>
            <h3>
              Plan de pagos ·{" "}
              {money(
                total(
                  payments.filter((payment) => payment.paid),
                ),
              )}{" "}
              cobrado
            </h3>
            {payments.map((payment) => (
              <button
                key={db.payments.indexOf(payment)}
                className="item"
                onClick={() =>
                  openRecord(
                    "paymentDetails",
                    db.payments.indexOf(payment),
                  )
                }
              >
                {payment.label} · {fmt(payment.due)} ·{" "}
                {money(payment.amount)}{" "}
                <small>
                  {payment.paid ? "Cobrado" : "Editar"}
                </small>
              </button>
            ))}
            <button
              className="btn"
              onClick={() => openRecord("newPayment", id)}
            >
              Agregar cuota o abono
            </button>
          </>
        )}
      </div>
    </RecordLayout>
  );
}
