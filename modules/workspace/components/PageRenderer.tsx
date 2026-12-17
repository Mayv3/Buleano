import { CalendarDays, ChevronDown, Plus } from "lucide-react";

import SectionArt from "../../shared/SectionArt";
import Dashboard from "../../dashboard/Dashboard";
import CRM from "../../crm/CRM";
import Projects, { CloudView } from "../../projects/Projects";
import Finance from "../../finance/Finance";
import Team from "../../team/Team";

type Props = {
  page: string;
  role: number;
  admin: boolean;
  action: string | undefined;
  period: number;
  setPeriod: (period: number) => void;
  open: (name: string) => void;
};

export function PageRenderer({
  page,
  role,
  admin,
  action,
  period,
  setPeriod,
  open,
}: Props) {
  const isSummary = page === "Resumen";

  // Control para seleccionar el período del Dashboard.
  const dateControl = (
    <div className="date">
      <CalendarDays />

      <select
        aria-label="Período"
        value={period}
        onChange={(e) => setPeriod(+e.target.value)}
      >
        <option value="0">Este mes</option>
        <option value="1">Últimos 7 días</option>
        <option value="2">Este año</option>
      </select>

      <ChevronDown />
    </div>
  );

  // Determina qué contenido mostrar según la página y el usuario.
  function renderPageContent() {
    if (isSummary) {
      if (admin) {
        return <Dashboard period={period} />;
      }

      if (role === 1) {
        return (
          <>
            <Finance page="Comisiones" />
            <h2>Mis oportunidades</h2>
            <CRM clients={false} />
          </>
        );
      }

      return <Projects />;
    }

    switch (page) {
      case "CRM":
        return <CRM clients={false} />;

      case "Clientes":
        return <CRM clients={true} />;

      case "Proyectos":
        return <Projects />;

      case "Infraestructura":
        return <CloudView />;

      case "Cobros":
      case "Finanzas":
      case "Comisiones":
        return <Finance page={page} />;

      default:
        return <Team page={page} />;
    }
  }

  return (
    <>
      {/* Encabezado */}
      <div
        className={isSummary ? "heading welcome" : "heading section-heading"}
      >
        {isSummary ? (
          <img className="desk" src="/estudio.svg" alt="" />
        ) : (
          <SectionArt page={page} />
        )}

        <h1>{isSummary ? "Resumen general" : page}</h1>

        <div className="row">
          {isSummary && admin && dateControl}

          {role !== 2 && (action || isSummary) && (
            <button
              className="primary"
              onClick={() => open(action || "Crear nuevo")}
            >
              <Plus />

              {action || "Nuevo"}

              {isSummary && <ChevronDown size={15} />}
            </button>
          )}
        </div>
      </div>

      {/* Contenido de la página */}
      {renderPageContent()}
    </>
  );
}
