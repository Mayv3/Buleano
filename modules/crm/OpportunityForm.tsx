import { useState } from "react";
import {
  Actions,
  Choice,
  Field,
  RecordLayout,
  Wa,
  today,
  useApp,
  useRecord,
} from "../shared";
import { createProject } from "../projects";
import { ClientInfo } from "./ClientInfo";
import { LEAD_STAGE, OPEN_STAGES } from "./types";

export function OpportunityForm() {
  const { db, uid, admin, openRecord, update } = useApp();
  const { id, close } = useRecord();
  const lead = db.leads[id];
  const [clientIndex, setClientIndex] = useState(
    lead?.client ??
      (id >= 0
        ? -1
        : db.clients.findIndex(
            (client) => admin || client.seller === uid,
          )),
  );
  const [stage, setStage] = useState(lead?.stage ?? LEAD_STAGE.new);

  if (clientIndex < 0) {
    return (
      <button
        className="primary"
        onClick={() => openRecord("newClient")}
      >
        Registrar primer cliente
      </button>
    );
  }

  const customer = db.clients[clientIndex];

  return (
    <RecordLayout
      art="CRM"
      title={lead ? customer.name : undefined}
      context={
        <>
          <ClientInfo index={clientIndex} />
          <Wa
            msg={
              "Hola, necesito cotizar " +
              customer.need +
              " para " +
              customer.name
            }
          />
        </>
      }
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          const amount = Number(form.get("amount"));
          const isApproval =
            (event.nativeEvent as SubmitEvent).submitter?.getAttribute(
              "value",
            ) === "approve" &&
            admin &&
            stage === LEAD_STAGE.approval;
          update(
            (draft) => {
              const entry = {
                client: clientIndex,
                amount,
                next: String(form.get("next") || ""),
                stage: isApproval ? LEAD_STAGE.won : stage,
              };
              if (lead) draft.leads[id] = entry;
              else draft.leads.push(entry);
              if (isApproval) {
                createProject(
                  draft,
                  clientIndex,
                  customer.need,
                  amount,
                );
              }
            },
            isApproval
              ? "Venta aprobada y proyecto creado"
              : "Oportunidad guardada",
          );
          if (isApproval) {
            openRecord("projectDetails", db.projects.length);
          } else {
            close();
          }
        }}
      >
        <h2>Datos de la oportunidad</h2>
        {!lead && (
          <Field label="Cliente">
            <select
              disabled={!!lead}
              value={clientIndex}
              onChange={(event) => setClientIndex(+event.target.value)}
            >
              {db.clients.map(
                (client, index) =>
                  (admin || client.seller === uid) && (
                    <option key={index} value={index}>
                      {client.name}
                    </option>
                  ),
              )}
            </select>
          </Field>
        )}
        <Field label="Presupuesto en pesos">
          <input
            name="amount"
            required
            min="2"
            type="number"
            readOnly={stage === LEAD_STAGE.won}
            defaultValue={lead?.amount}
          />
        </Field>
        {stage === LEAD_STAGE.won ? (
          <strong>Venta aprobada</strong>
        ) : (
          <>
            <div className="field-pair">
              <Field label="Etapa">
                <Choice
                  list={OPEN_STAGES}
                  value={stage}
                  set={setStage}
                />
              </Field>
              <Field label="Próximo contacto">
                <input
                  type="date"
                  name="next"
                  defaultValue={lead?.next || today}
                />
              </Field>
            </div>
            {stage === LEAD_STAGE.approval && admin && (
              <p>
                Al aprobar la venta se creará el proyecto con dos cuotas del
                50 %.
              </p>
            )}
            <Actions>
              <button
                className={
                  stage === LEAD_STAGE.approval && admin
                    ? "btn"
                    : "primary"
                }
              >
                Guardar oportunidad
              </button>
              {stage === LEAD_STAGE.approval && admin && (
                <button value="approve" className="primary">
                  Aprobar venta y crear proyecto
                </button>
              )}
            </Actions>
          </>
        )}
      </form>
    </RecordLayout>
  );
}
