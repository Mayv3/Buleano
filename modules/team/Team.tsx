import { RecordLayout, Actions } from "../shared/Record";
import ShopArt from "./ShopArt";
import { useState } from "react";
import { useApp, Avatar, Field, Choice, Wa } from "../shared/ui";
import {
  roles,
  money,
  stages,
  states,
  today,
  total,
  initial,
} from "../shared/data";
export default function Team({ page }: { page: string }) {
  const { db, uid, update, open, close, go, id, toast } = useApp(),
    [index, set] = useState(0),
    [type, select] = useState(0);
  if (page === "Recursos")
    return (
      <>
        <div className="between">
          <h2>Guías de venta y demos</h2>
          <Wa msg="Hola, quisiera pedir una cotización." />
        </div>
        <div className="portfolio">
          {["Belleza", "Barbería", "Veterinaria", "Gastronomía", "Uñas"].map(
            (s, i) => (
              <div key={s} className="card stack">
                <ShopArt index={i} />
                <h2>{s}</h2>
                <p>
                  {
                    [
                      "Mostrá el catálogo de tratamientos y la reserva por profesional.",
                      "Ofrecé turnos online y recordatorios para reducir ausencias.",
                      "Destacá la atención de urgencias y las consultas por especialidad.",
                      "Recorré el menú digital y armá un pedido desde el celular.",
                      "Presentá los diseños por categoría y la agenda de turnos.",
                    ][i]
                  }
                </p>
                <a
                  target="_blank"
                  rel="noreferrer"
                  className="link"
                  href={
                    "https://demo-" +
                    [
                      "belleza",
                      "barberia",
                      "veterinaria",
                      "gastronomia",
                      "unas",
                    ][i] +
                    ".buleano.com"
                  }
                >
                  Abrir demo ↗
                </a>
              </div>
            ),
          )}
        </div>
      </>
    );
  if (page === "Marketing")
    return (
      <>
        <p>Google Analytics · Tag Manager · Atribución simulada</p>
        <div className="directory">
          {[
            "Instagram",
            "Meta Ads",
            "YouTube",
            "LinkedIn",
            "Newsletter",
            "SEO",
            "TikTok",
            "Google Ads",
          ].map((s, i) => {
            const rows = db.projects.filter(
              (p) => db.clients[p.client].source === s,
            );
            return (
              <section className="campaign" key={i}>
                <div>
                  <h3>
                    {s} ·{" "}
                    {
                      [
                        "Reel",
                        "Video IA",
                        "Video largo",
                        "Publicación",
                        "Campaña",
                        "Artículo",
                        "Video",
                        "Búsqueda",
                      ][i]
                    }
                  </h3>
                  <small>
                    utm_source={s.toLowerCase().replace(" ", "_")}
                    &amp;utm_campaign=verano_{i + 1}
                  </small>
                </div>
                <div className="traffic">
                  <strong>
                    {(14520 - i * 1332).toLocaleString("es-AR")} visitas ·{" "}
                    {460 - i * 41} contactos
                  </strong>
                  <progress max="15000" value={14520 - i * 1332} />
                </div>
                <div className="conversion">
                  <span>
                    {rows.length} ventas · {money(total(rows))}
                  </span>
                  {rows.map((p, j) => (
                    <button
                      key={j}
                      className="link"
                      onClick={() => open("Ficha del cliente", p.client)}
                    >
                      {db.clients[p.client].name} ·{" "}
                      {p.date.slice(5, 7) === "11" ? 2 : 1} mes(es)
                    </button>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </>
    );
  if (page === "Asistente MCP")
    return (
      <form
        className="card"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          update((d) => {
            const a = type ? d.projects[index] : d.leads[index];
            if (type) d.projects[index].state = Number(f.get("stage"));
            else {
              d.leads[index].stage = Number(f.get("stage"));
              d.leads[index].next = String(f.get("next"));
            }
            d.clients[a.client].notes.unshift(
              "Claude · " + String(f.get("note")),
            );
          }, "Simulación aplicada");
          go(type ? "Proyectos" : "CRM");
        }}
      >
        <h2>Claude · Simular actualización por MCP</h2>
        <p>
          Revisá los datos propuestos. La captura queda en tu equipo y no se
          analiza.
        </p>
        <input type="file" accept="image/*" />
        <Choice
          list={["Seguimiento comercial", "Estado de proyecto"]}
          value={type}
          set={(n) => {
            select(n);
            set(0);
          }}
        />
        <select value={index} onChange={(e) => set(+e.target.value)}>
          {(type ? db.projects : db.leads).map((a, i) => (
            <option key={i} value={i}>
              {db.clients[a.client].name}
            </option>
          ))}
        </select>
        <select name="stage" key={type} defaultValue="1">
          {(type ? states : stages.slice(0, 5)).map((s, i) => (
            <option value={i} key={i}>
              {s}
            </option>
          ))}
        </select>
        {!type && (
          <Field label="Próximo contacto">
            <input name="next" type="date" defaultValue={today} />
          </Field>
        )}
        <textarea
          name="note"
          required
          defaultValue="Reunión confirmada para revisar la propuesta."
        />
        <button
          className="primary"
          disabled={!type && db.leads[index].stage === 5}
        >
          Aplicar cambios
        </button>
      </form>
    );
  if (
    page === "Nuevo usuario" ||
    page === "Nuevo vendedor" ||
    page === "Editar usuario"
  ) {
    const u = db.users[id];
    const role = u?.role ?? (page === "Nuevo vendedor" ? 1 : index);
    return (
      <RecordLayout
        art={role === 1 ? "Vendedores" : "Configuración"}
        title={u?.name}
        context={
          <>
            <h2>{roles[role]}</h2>
            <p>
              {
                [
                  "Acceso completo a los proyectos, las finanzas y la configuración.",
                  "Puede gestionar sus clientes y oportunidades, consultar recursos y revisar sus comisiones.",
                  "Puede consultar los datos técnicos de los proyectos asignados y actualizar su estado.",
                ][role]
              }
            </p>
          </>
        }
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget),
              email = String(f.get("email"));
            if (db.users.some((v, i) => i !== id && v.email === email)) {
              toast("Ese correo ya está registrado");
              return;
            }
            update((d) => {
              d.users[u ? id : d.users.length] = {
                name: String(f.get("name")),
                email,
                role: u?.role ?? Number(f.get("role") || 1),
              };
            });
            close();
          }}
        >
          <Field label="Nombre">
            <input required name="name" defaultValue={u?.name} />
          </Field>
          <Field label="Correo">
            <input required type="email" name="email" defaultValue={u?.email} />
          </Field>
          {page === "Nuevo usuario" && (
            <Field label="Rol">
              <select
                name="role"
                value={role}
                onChange={(e) => set(+e.target.value)}
              >
                {roles.map((r, i) => (
                  <option key={r} value={i}>
                    {r}
                  </option>
                ))}
              </select>
            </Field>
          )}
          <Actions>
            <button className="primary">Guardar</button>
          </Actions>
        </form>
      </RecordLayout>
    );
  }
  return (
    <>
      <div className="card stack">
        <h2>
          {page === "Configuración" ? "Usuarios y roles" : "Equipo comercial"}
        </h2>
        {db.users.map((u, i) => {
          const rows = db.payments.filter(
            (p) => p.paid && db.projects[p.project].seller === i,
          );
          return (
            (page === "Configuración" || u.role === 1) && (
              <button
                className="item wrap"
                key={i}
                onClick={() => open("Editar usuario", i)}
              >
                <Avatar i={i} />
                <strong>{u.name}</strong>
                <small>
                  {page === "Configuración"
                    ? roles[u.role]
                    : db.leads.filter(
                        (l) =>
                          db.clients[l.client].seller === i && l.stage !== 5,
                      ).length +
                      " leads · " +
                      money(total(rows)) +
                      " cobrado · " +
                      money(total(rows) * 0.3) +
                      " comisión"}
                </small>
              </button>
            )
          );
        })}
      </div>
      {page === "Configuración" ? (
        <div className="card stack">
          <h2>Avisos de cobranza · Simulación</h2>
          <select
            value={db.reminders}
            onChange={(e) =>
              update((d) => {
                d.reminders = e.target.value;
              })
            }
          >
            <option>Telegram</option>
            <option>Correo</option>
          </select>
          <button
            className="btn"
            onClick={() => {
              if (
                confirm("¿Restablecer la demo y descartar los cambios locales?")
              ) {
                update((d) => {
                  const users = d.users.slice(initial.users.length, uid + 1);
                  Object.assign(d, structuredClone(initial));
                  d.users.push(...users);
                });
                go("Resumen");
              }
            }}
          >
            Restablecer demo
          </button>
        </div>
      ) : (
        <button className="btn" onClick={() => go("Comisiones")}>
          Ver liquidaciones
        </button>
      )}
    </>
  );
}
