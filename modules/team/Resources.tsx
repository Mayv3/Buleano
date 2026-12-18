import { Wa } from "../shared";
import ShopArt from "./ShopArt";

const RESOURCES = [
  {
    name: "Belleza",
    description:
      "Mostrá el catálogo de tratamientos y la reserva por profesional.",
    slug: "belleza",
  },
  {
    name: "Barbería",
    description:
      "Ofrecé turnos online y recordatorios para reducir ausencias.",
    slug: "barberia",
  },
  {
    name: "Veterinaria",
    description:
      "Destacá la atención de urgencias y las consultas por especialidad.",
    slug: "veterinaria",
  },
  {
    name: "Gastronomía",
    description:
      "Recorré el menú digital y armá un pedido desde el celular.",
    slug: "gastronomia",
  },
  {
    name: "Uñas",
    description:
      "Presentá los diseños por categoría y la agenda de turnos.",
    slug: "unas",
  },
];

export function Resources() {
  return (
    <>
      <div className="between">
        <h2>Guías de venta y demos</h2>
        <Wa msg="Hola, quisiera pedir una cotización." />
      </div>
      <div className="portfolio">
        {RESOURCES.map((resource, index) => (
          <div key={resource.name} className="card stack">
            <ShopArt index={index} />
            <h2>{resource.name}</h2>
            <p>{resource.description}</p>
            <a
              target="_blank"
              rel="noreferrer"
              className="link"
              href={"https://demo-" + resource.slug + ".buleano.com"}
            >
              Abrir demo ↗
            </a>
          </div>
        ))}
      </div>
    </>
  );
}
