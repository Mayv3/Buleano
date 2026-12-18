import { Avatar, Logo, SummaryLine, useApp } from "../shared";

export function ClientInfo({ index }: { index: number }) {
  const { db, openRecord } = useApp();
  const client = db.clients[index];
  return (
    <>
      <h2 className="row">
        <Logo i={index} name={client.name} />
        {client.name}
      </h2>
      <p>{client.need}</p>
      <SummaryLine label="Origen">{client.source}</SummaryLine>
      <SummaryLine label="Vendedor">
        <Avatar i={client.seller} />
        {db.users[client.seller].name}
      </SummaryLine>
      {client.notes.length > 0 && (
        <>
          <h3>Último acuerdo</h3>
          <p>{client.notes[0]}</p>
        </>
      )}
      <button
        type="button"
        className="link"
        onClick={() => openRecord("clientDetails", index)}
      >
        Ver ficha y conversaciones →
      </button>
    </>
  );
}
