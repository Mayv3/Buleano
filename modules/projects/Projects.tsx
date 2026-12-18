import { useState } from "react";
import { ChevronRight } from "lucide-react";
import {
  Avatar,
  Choice,
  Empty,
  LinkTo,
  Logo,
  fmt,
  money,
  useApp,
} from "../shared";
import { isAdmin } from "../auth";
import { canViewProject } from "./policies";
import { states } from "./types";

export default function Projects({ short = false }: { short?: boolean }) {
  const { db, uid, role, openRecord } = useApp();
  const actor = { uid, role };
  const showFinancials = isAdmin(actor);
  const [filter, setFilter] = useState(0);
  const rows = db.projects
    .map((project, index) => ({ ...project, i: index }))
    .filter(
      (project) =>
        canViewProject(actor, project) &&
        (!filter || project.state === filter - 1),
    )
    .sort(
      (first, second) =>
        second.date.localeCompare(first.date) || second.i - first.i,
    );

  return (
    <section className="card table">
      <div className="between">
        <h2>{short ? "Proyectos recientes" : "Listado de proyectos"}</h2>
        {short ? (
          <LinkTo page="projects" />
        ) : (
          <Choice
            list={["Todos los estados", ...states]}
            value={filter}
            set={setFilter}
          />
        )}
      </div>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>Proyecto</th>
              <th>Cliente</th>
              {showFinancials && <th>Vendedor</th>}
              <th>Estado</th>
              {showFinancials && <th>Monto</th>}
              <th>Fecha</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, short ? 5 : undefined).map((project) => (
              <tr
                key={project.i}
                onClick={() => openRecord("projectDetails", project.i)}
              >
                <td>
                  <button>
                    <Logo
                      i={project.client}
                      name={db.clients[project.client].name}
                    />
                    {project.title}
                  </button>
                </td>
                <td>{db.clients[project.client].name}</td>
                {showFinancials && (
                  <td>
                    <div className="row">
                      <Avatar i={project.seller} />
                      {db.users[project.seller].name}
                    </div>
                  </td>
                )}
                <td>
                  <span className={"pill p" + project.state}>
                    {states[project.state]}
                  </span>
                </td>
                {showFinancials && (
                  <td>
                    <strong>{money(project.amount)}</strong>
                  </td>
                )}
                <td>{fmt(project.date)}</td>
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
