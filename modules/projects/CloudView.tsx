import { useApp } from "../shared";
import { Tech } from "./Tech";

export function CloudView() {
  const { db, openRecord } = useApp();
  return (
    <>
      <p>Cloudflare · Monitor simulado · Una cuenta</p>
      <div className="directory">
        {db.projects.map((project, index) => (
          <button
            className="site-row"
            key={index}
            onClick={() => openRecord("projectDetails", index)}
          >
            <strong>{db.clients[project.client].name}</strong>
            <Tech index={index} />
          </button>
        ))}
      </div>
    </>
  );
}
