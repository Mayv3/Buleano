import {
  RecordLayout,
  Actions,
  PaymentPreview,
  SummaryLine,
} from "../shared/Record";
import { useState } from "react";
import { ChevronRight } from "lucide-react";
import {
  useApp,
  Avatar,
  Logo,
  LinkTo,
  Choice,
  Field,
  Empty,
} from "../shared/ui";
import {
  states,
  money,
  fmt,
  today,
  DB,
  infraCost,
  total,
} from "../shared/data";
export function createProject(
  d: DB,
  client: number,
  title: string,
  amount: number,
  dev = 4,
  due = "2026-12-30",
) {
  const project = d.projects.length;
  d.projects.push({
    client,
    title,
    amount,
    seller: d.clients[client].seller,
    state: 0,
    date: today,
    dev,
  });
  [0, 1].forEach((k) =>
    d.payments.push({
      project,
      amount: k ? amount - Math.floor(amount / 2) : Math.floor(amount / 2),
      label: k ? "Saldo" : "Anticipo",
      paid: "",
      due: k ? due : today,
      monthly: false,
      rate: 0,
    }),
  );
}
export default function Projects({ short = false }) {
  const { db, open, admin, uid } = useApp(),
    [filter, set] = useState(0);
  const rows = db.projects
    .map((p, i) => ({ ...p, i }))
    .filter(
      (p) => (admin || p.dev === uid) && (!filter || p.state === filter - 1),
    )
    .sort((a, b) => b.date.localeCompare(a.date) || b.i - a.i);
  return (
    <section className="card table">
      <div className="between">
        <h2>{short ? "Proyectos recientes" : "Listado de proyectos"}</h2>
        {short ? (
          <LinkTo page="Proyectos" />
        ) : (
          <Choice
            list={["Todos los estados", ...states]}
            value={filter}
            set={set}
          />
        )}
      </div>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>Proyecto</th>
              <th>Cliente</th>
              {admin && <th>Vendedor</th>}
              <th>Estado</th>
              {admin && <th>Monto</th>}
              <th>Fecha</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, short ? 5 : undefined).map((p) => (
              <tr key={p.i} onClick={() => open("Detalle del proyecto", p.i)}>
                <td>
                  <button>
                    <Logo i={p.client} />
                    {p.title}
                  </button>
                </td>
                <td>{db.clients[p.client].name}</td>
                {admin && (
                  <td>
                    <div className="row">
                      <Avatar i={p.seller} />
                      {db.users[p.seller].name}
                    </div>
                  </td>
                )}
                <td>
                  <span className={"pill p" + p.state}>{states[p.state]}</span>
                </td>
                {admin && (
                  <td>
                    <strong>{money(p.amount)}</strong>
                  </td>
                )}
                <td>{fmt(p.date)}</td>
                <td>
                  <ChevronRight size={16} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <Empty />}
      </div>
    </section>
  );
}
function Tech({ i }: { i: number }) {
  const { db, admin } = useApp(),
    p = db.projects[i],
    domain =
      db.clients[p.client].name.toLowerCase().replace(/[^a-z0-9]/g, "") +
      (i % 3 ? ".buleano.com" : ".com");
  return (
    <div className="inset stack">
      <strong className="row">{domain}</strong>
      <span>
        Web {i === 6 ? "caída" : i === 2 ? "inactiva" : "activa"} · D1{" "}
        {i === 6 ? "sin conexión" : "activa"}
      </span>
      <span>DNS · Hosting · {1 + (i % 4)} Workers</span>
      <span>
        hola@{domain} · Routing activo · {i * 51 + 84} envíos
      </span>
      <span>
        {i % 3
          ? "Subdominio gratuito"
          : "Renovación anual · " +
            (i === 0
              ? db.done.includes("domain")
                ? "16 dic 2027"
                : "16 dic 2026"
              : "20 ago 2027")}
      </span>
      {admin && <strong>{money(infraCost(i))} / mes</strong>}
    </div>
  );
}
export function CloudView() {
  const { db, open } = useApp();
  return (
    <>
      <p>Cloudflare · Monitor simulado · Una cuenta</p>
      <div className="directory">
        {db.projects.map((p, i) => (
          <button
            className="site-row"
            key={i}
            onClick={() => open("Detalle del proyecto", i)}
          >
            <strong>{db.clients[p.client].name}</strong>
            <Tech i={i} />
          </button>
        ))}
      </div>
    </>
  );
}
export function ProjectForm() {
  const { db, id, admin, open, update, close } = useApp(),
    p = db.projects[id];
  const [client, set] = useState(0);
  const [amount, price] = useState(0),
    [due, schedule] = useState("2026-12-30");
  if (!p)
    return (
      <RecordLayout
        art="Proyectos"
        context={<PaymentPreview amount={amount} due={due} />}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            update(
              (d) =>
                createProject(
                  d,
                  client,
                  String(f.get("title")),
                  +f.get("amount")!,
                  +f.get("dev")!,
                  String(f.get("due")),
                ),
              "Proyecto creado con dos cuotas",
            );
            open("Detalle del proyecto", db.projects.length);
          }}
        >
          <h2>Datos del proyecto</h2>
          <Field label="Cliente">
            <Choice
              list={db.clients.map((c) => c.name)}
              value={client}
              set={set}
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
                onChange={(e) => price(+e.target.value)}
                min="2"
                required
              />
            </Field>
            <Field label="Desarrollador">
              <select name="dev">
                {db.users.map(
                  (u, i) =>
                    u.role === 2 && (
                      <option key={i} value={i}>
                        {u.name}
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
              onChange={(e) => schedule(e.target.value)}
            />
          </Field>
          <Actions>
            <button className="primary">Crear proyecto</button>
          </Actions>
        </form>
      </RecordLayout>
    );
  const payments = db.payments.filter((a) => a.project === id);
  return (
    <RecordLayout
      art="Proyectos"
      title={db.clients[p.client].name}
      context={
        <>
          <h2>Información técnica</h2>
          <SummaryLine label="Desarrollador">
            {db.users[p.dev].name}
          </SummaryLine>
          <p>Acceso de prueba · demo / ejemplo-{id + 1}</p>
          <Tech i={id} />
          {admin && id === 0 && !db.done.includes("domain") && (
            <button
              className="btn"
              onClick={() =>
                update((d) => d.done.push("domain"), "Renovación registrada")
              }
            >
              Registrar renovación anual
            </button>
          )}
        </>
      }
    >
      <div className="project-content">
        <h2>{p.title}</h2>
        <Field label="Estado">
          <Choice
            list={states}
            value={p.state}
            set={(n) =>
              update((d) => {
                d.projects[id].state = n;
              })
            }
          />
        </Field>
        {admin && (
          <>
            <SummaryLine label="Vendedor">
              {db.users[p.seller].name}
            </SummaryLine>
            <SummaryLine label={"Venta del " + fmt(p.date)}>
              {money(p.amount)}
            </SummaryLine>
            <button
              className="link"
              onClick={() => open("Ficha del cliente", p.client)}
            >
              Ver acuerdos y conversaciones →
            </button>
            <h3>
              Plan de pagos · {money(total(payments.filter((a) => a.paid)))}{" "}
              cobrado
            </h3>
            {payments.map((a) => (
              <button
                key={db.payments.indexOf(a)}
                className="item"
                onClick={() =>
                  open("Detalle del cobro", db.payments.indexOf(a))
                }
              >
                {a.label} · {fmt(a.due)} · {money(a.amount)}{" "}
                <small>{a.paid ? "Cobrado" : "Editar"}</small>
              </button>
            ))}
            <button className="btn" onClick={() => open("Nuevo cobro", id)}>
              Agregar cuota o abono
            </button>
          </>
        )}
      </div>
    </RecordLayout>
  );
}
