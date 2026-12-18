import { ROLE, isAdmin } from "../auth";
import {
  Actions,
  Field,
  RecordLayout,
  SummaryLine,
  Wa,
  useApp,
  useRecord,
} from "../shared";
import { sources } from "./types";

export function ClientForm() {
  const { db, uid, role, update } = useApp();
  const actor = { uid, role };
  const canAssignSeller = isAdmin(actor);
  const { id, close } = useRecord();
  const client = db.clients[id];

  return (
    <RecordLayout
      art="Clientes"
      title={client?.name}
      context={
        client ? (
          <>
            <h2>Historial del cliente</h2>
            <SummaryLine label="Oportunidades">
              {db.leads.filter((lead) => lead.client === id).length}
            </SummaryLine>
            {client.notes.length ? (
              client.notes.map((note, index) => (
                <p key={index} className="history-note">
                  {note}
                </p>
              ))
            ) : (
              <p>Todavía no hay notas.</p>
            )}
            <Wa
              phone={client.phone}
              msg={
                "Hola " + client.name + ", ¿cómo estás? Te escribo de Buleano."
              }
            />
          </>
        ) : (
          <>
            <h2>Primer contacto</h2>
            <p>
              Guardá el origen de la consulta y lo que acordaron para que el
              equipo pueda retomar la conversación.
            </p>
            <p>Las oportunidades se crean por separado desde el CRM.</p>
          </>
        )
      }
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          const value = (field: string) => String(form.get(field) || "");
          update((draft) => {
            const entry = {
              name: value("name"),
              phone: value("phone"),
              need: value("need"),
              source: value("source"),
              seller: canAssignSeller ? Number(value("seller")) : uid,
              notes: [
                ...(value("note") ? [value("note")] : []),
                ...(client?.notes || []),
              ],
            };
            if (client) draft.clients[id] = entry;
            else draft.clients.push(entry);
          });
          close();
        }}
      >
        <h2>Datos de contacto</h2>
        <div className="field-pair">
          <Field label="Nombre">
            <input required name="name" defaultValue={client?.name} />
          </Field>
          <Field label="WhatsApp">
            <input
              required
              name="phone"
              placeholder="+54 9 11 0000 0000"
              type="tel"
              defaultValue={client?.phone}
            />
          </Field>
        </div>
        <h2>Información comercial</h2>
        <div className="field-pair">
          <Field label="Origen">
            <select name="source" defaultValue={client?.source}>
              {sources.map((source) => (
                <option key={source}>{source}</option>
              ))}
            </select>
          </Field>
          {canAssignSeller && (
            <Field label="Vendedor">
              <select name="seller" defaultValue={client?.seller}>
                {db.users.map(
                  (user, index) =>
                    user.role === ROLE.seller && (
                      <option key={index} value={index}>
                        {user.name}
                      </option>
                    ),
                )}
              </select>
            </Field>
          )}
        </div>
        <Field label="Necesidad">
          <input
            required
            name="need"
            placeholder="¿Qué necesita el cliente?"
            defaultValue={client?.need}
          />
        </Field>
        <Field label="Acuerdos, presupuestos y conversaciones">
          <textarea name="note" placeholder="Agregar una nota…" />
        </Field>
        <Actions>
          <button className="primary">Guardar cliente</button>
        </Actions>
      </form>
    </RecordLayout>
  );
}
