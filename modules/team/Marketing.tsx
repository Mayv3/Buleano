import { money, total, useApp } from "../shared";

const MARKETING_CHANNELS = [
  { source: "Instagram", format: "Reel" },
  { source: "Meta Ads", format: "Video IA" },
  { source: "YouTube", format: "Video largo" },
  { source: "LinkedIn", format: "Publicación" },
  { source: "Newsletter", format: "Campaña" },
  { source: "SEO", format: "Artículo" },
  { source: "TikTok", format: "Video" },
  { source: "Google Ads", format: "Búsqueda" },
];

export function Marketing() {
  const { db, openRecord } = useApp();

  return (
    <>
      <p>Google Analytics · Tag Manager · Atribución simulada</p>
      <div className="directory">
        {MARKETING_CHANNELS.map((channel, index) => {
          const rows = db.projects.filter(
            (project) =>
              db.clients[project.client].source === channel.source,
          );
          return (
            <section className="campaign" key={index}>
              <div>
                <h3>
                  {channel.source} · {channel.format}
                </h3>
                <small>
                  utm_source={channel.source
                    .toLowerCase()
                    .replace(" ", "_")}
                  &amp;utm_campaign=verano_{index + 1}
                </small>
              </div>
              <div className="traffic">
                <strong>
                  {(14520 - index * 1332).toLocaleString("es-AR")} visitas ·{" "}
                  {460 - index * 41} contactos
                </strong>
                <progress
                  max="15000"
                  value={14520 - index * 1332}
                />
              </div>
              <div className="conversion">
                <span>
                  {rows.length} ventas · {money(total(rows))}
                </span>
                {rows.map((project, rowIndex) => (
                  <button
                    key={rowIndex}
                    className="link"
                    onClick={() =>
                      openRecord("clientDetails", project.client)
                    }
                  >
                    {db.clients[project.client].name} ·{" "}
                    {project.date.slice(5, 7) === "11" ? 2 : 1} mes(es)
                  </button>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
