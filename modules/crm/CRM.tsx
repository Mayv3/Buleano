import {
  RecordLayout,
  Actions,
  ClientInfo,
  SummaryLine,
} from "../shared/Record";
import { useState } from "react";
import { useApp, Logo, Avatar, Choice, Field, Wa, Empty } from "../shared/ui";
import { today, stages, sources, money, fmt, total } from "../shared/data";
import { createProject } from "../projects/Projects";
import SearchMenu, { normalize } from "../shared/SearchMenu";

export default function CRM({ clients }: { clients: boolean }) {
  const { db, admin, uid, open, update, toast } = useApp();
  const [q, set] = useState(""),
    [mode, view] = useState("Tablero"),
    [stage, choose] = useState(0),
    [target, drag] = useState(-1);
  const allowed = (i: number) => admin || db.clients[i].seller === uid;
  const matches = (i: number, extra = "", term = q) => {
    const c = db.clients[i];
    return (
      allowed(i) &&
      normalize([c.name, extra, c.need, c.phone, c.source].join(" ")).includes(
        normalize(term),
      )
    );
  };
  const visible = db.clients
    .map((c, i) => ({ ...c, i }))
    .filter((c) => matches(c.i));
  const leads = db.leads
    .map((l, i) => ({ ...l, i }))
    .filter((l) => matches(l.client, stages[l.stage]));
  const pipeline = leads.filter((l) => l.stage !== 5);
  const groups = stages.map((name, i) => ({
    name,
    rows: leads.filter((l) => l.stage === i),
  }));
  function drop(raw: string, n: number) {
    drag(-1);
    const i = Number(raw),
      l = db.leads[i];
    if (!raw || !l || !allowed(l.client) || l.stage === 5 || l.stage === n)
      return;
    if (n === 5) {
      if (l.stage === 4) open("Editar oportunidad", i);
      else toast("Pasá la oportunidad a Por aprobar para validar la venta.");
      return;
    }
    update((d) => {
      d.leads[i].stage = n;
    }, "Oportunidad en " + stages[n]);
  }
  return (
    <>
      <div className="crm-tools">
        <SearchMenu
          clients={clients}
          filter={q}
          onFilter={(term) => {
            set(term);
            if (!clients && term) {
              const first = db.leads.find((l) =>
                matches(l.client, stages[l.stage], term),
              );
              if (first) choose(first.stage);
            }
          }}
        />
        {!clients && (
          <div
            className="views"
            role="group"
            aria-label="Vista de oportunidades"
          >
            {["Tablero", "Lista"].map((m) => (
              <button key={m} aria-pressed={m === mode} onClick={() => view(m)}>
                {m}
              </button>
            ))}
          </div>
        )}
        <Wa msg="Hola, necesito una cotización para un proyecto." />
      </div>
      {clients ? (
        <div className="directory">
          {visible.map((c) => (
            <button
              key={c.i}
              className="client-row"
              onClick={() => open("Ficha del cliente", c.i)}
            >
              <strong className="row">
                <Logo i={c.i} />
                {c.name}
              </strong>
              <span>{c.need}</span>
              <span>{c.source}</span>
              <span>+{c.phone}</span>
            </button>
          ))}
          {!visible.length && <Empty />}
        </div>
      ) : (
        <div className="pipeline">
          <div className="pipeline-summary">
            <h2>Embudo de ventas</h2>
            <span>
              {pipeline.length} abiertas ·{" "}
              <strong>{money(total(pipeline))}</strong>
            </span>
          </div>
          {mode === "Tablero" && (
            <div className="stage-pick">
              <button
                aria-label="Etapa anterior"
                disabled={!stage}
                onClick={() => choose(stage - 1)}
              >
                ←
              </button>
              <select
                aria-label="Etapa visible"
                value={stage}
                onChange={(e) => choose(+e.target.value)}
              >
                {groups.map(({ name, rows }, n) => (
                  <option key={name} value={n}>
                    {name} ({rows.length})
                  </option>
                ))}
              </select>
              <button
                aria-label="Etapa siguiente"
                disabled={stage === 5}
                onClick={() => choose(stage + 1)}
              >
                →
              </button>
            </div>
          )}
          {!leads.length && q ? (
            <Empty />
          ) : (
            <div className={mode === "Tablero" ? "board" : "lead-list"}>
              {groups.map(({ name, rows }, n) => (
                <section
                  key={name}
                  className={
                    (n === stage ? "current " : "") +
                    (target === n ? "dropping" : "")
                  }
                  onDragOver={(e) => {
                    e.preventDefault();
                    drag(n);
                  }}
                  onDragLeave={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node))
                      drag(-1);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    drop(e.dataTransfer.getData("lead"), n);
                  }}
                >
                  <div className="stage-heading">
                    <h3>
                      {name}
                      <span>{rows.length}</span>
                    </h3>
                    <small>{money(total(rows))}</small>
                  </div>
                  {rows.map((l) => {
                    const c = db.clients[l.client],
                      seller = db.users[c.seller];
                    return (
                      <button
                        key={l.i}
                        className="lead"
                        draggable={n !== 5}
                        onDragStart={(e) => {
                          e.dataTransfer.setData("lead", String(l.i));
                          e.dataTransfer.effectAllowed = "move";
                        }}
                        onDragEnd={() => drag(-1)}
                        onClick={() => open("Editar oportunidad", l.i)}
                      >
                        <strong>{c.name}</strong>
                        <small>{c.need}</small>
                        <span className="quote">{money(l.amount)}</span>
                        <div className="lead-foot">
                          <span title={seller.name}>
                            <Avatar i={c.seller} />
                          </span>
                          <span>
                            {n === 5
                              ? "Aprobada"
                              : l.next
                                ? fmt(l.next)
                                : "Sin fecha"}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                  {!rows.length && (
                    <p className="no-leads">
                      {n === 5 ? "Sin ventas" : "Sin oportunidades"}
                    </p>
                  )}
                </section>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}

export function CommercialForm() {
  const { db, id, modal, uid, admin, open, update, close } = useApp(),
    client = modal.includes("cliente");
  const lead = client ? undefined : db.leads[id],
    c = client ? db.clients[id] : undefined;
  const [index, set] = useState(
    lead?.client ??
      (id >= 0 && !client
        ? -1
        : db.clients.findIndex((a) => admin || a.seller === uid)),
  );
  const [stage, move] = useState(lead?.stage ?? 0);
  if (client)
    return (
      <RecordLayout
        art="Clientes"
        title={c?.name}
        context={
          c ? (
            <>
              <h2>Historial del cliente</h2>
              <SummaryLine label="Oportunidades">
                {db.leads.filter((l) => l.client === id).length}
              </SummaryLine>
              {c.notes.length ? (
                c.notes.map((note, i) => (
                  <p key={i} className="history-note">
                    {note}
                  </p>
                ))
              ) : (
                <p>Todavía no hay notas.</p>
              )}
              <Wa
                phone={c.phone}
                msg={"Hola " + c.name + ", ¿cómo estás? Te escribo de Buleano."}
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
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget),
              v = (s: string) => String(f.get(s) || "");
            update((d) => {
              const entry = {
                name: v("name"),
                phone: v("phone"),
                need: v("need"),
                source: v("source"),
                seller: admin ? Number(v("seller")) : uid,
                notes: [...(v("note") ? [v("note")] : []), ...(c?.notes || [])],
              };
              if (c) d.clients[id] = entry;
              else d.clients.push(entry);
            });
            close();
          }}
        >
          <h2>Datos de contacto</h2>
          <div className="field-pair">
            <Field label="Nombre">
              <input required name="name" defaultValue={c?.name} />
            </Field>
            <Field label="WhatsApp">
              <input
                required
                name="phone"
                placeholder="+54 9 11 0000 0000"
                type="tel"
                defaultValue={c?.phone}
              />
            </Field>
          </div>
          <h2>Información comercial</h2>
          <div className="field-pair">
            <Field label="Origen">
              <select name="source" defaultValue={c?.source}>
                {sources.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </Field>
            {admin && (
              <Field label="Vendedor">
                <select name="seller" defaultValue={c?.seller}>
                  {db.users.map(
                    (u, i) =>
                      u.role === 1 && (
                        <option key={i} value={i}>
                          {u.name}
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
              defaultValue={c?.need}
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
  if (index < 0)
    return (
      <button className="primary" onClick={() => open("Nuevo cliente")}>
        Registrar primer cliente
      </button>
    );
  const customer = db.clients[index];
  return (
    <RecordLayout
      art="CRM"
      title={lead ? customer.name : undefined}
      context={
        <>
          <ClientInfo index={index} />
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
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget),
            amount = Number(f.get("amount")),
            approve =
              (e.nativeEvent as SubmitEvent).submitter?.getAttribute(
                "value",
              ) === "approve" &&
              admin &&
              stage === 4;
          update(
            (d) => {
              const l = {
                client: index,
                amount,
                next: String(f.get("next") || ""),
                stage: approve ? 5 : stage,
              };
              if (lead) d.leads[id] = l;
              else d.leads.push(l);
              if (approve) createProject(d, index, customer.need, amount);
            },
            approve
              ? "Venta aprobada y proyecto creado"
              : "Oportunidad guardada",
          );
          if (approve) open("Detalle del proyecto", db.projects.length);
          else close();
        }}
      >
        <h2>Datos de la oportunidad</h2>
        {!lead && (
          <Field label="Cliente">
            <select
              disabled={!!lead}
              value={index}
              onChange={(e) => set(+e.target.value)}
            >
              {db.clients.map(
                (a, i) =>
                  (admin || a.seller === uid) && (
                    <option key={i} value={i}>
                      {a.name}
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
            readOnly={stage === 5}
            defaultValue={lead?.amount}
          />
        </Field>
        {stage === 5 ? (
          <strong>Venta aprobada</strong>
        ) : (
          <>
            <div className="field-pair">
              <Field label="Etapa">
                <Choice list={stages.slice(0, 5)} value={stage} set={move} />
              </Field>
              <Field label="Próximo contacto">
                <input
                  type="date"
                  name="next"
                  defaultValue={lead?.next || today}
                />
              </Field>
            </div>
            {stage === 4 && admin && (
              <p>
                Al aprobar la venta se creará el proyecto con dos cuotas del 50
                %.
              </p>
            )}
            <Actions>
              <button className={stage === 4 && admin ? "btn" : "primary"}>
                Guardar oportunidad
              </button>
              {stage === 4 && admin && (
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
