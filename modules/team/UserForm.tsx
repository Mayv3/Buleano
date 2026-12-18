import { useState } from "react";
import { ROLE, roles, type Role } from "../auth";
import {
  Actions,
  Field,
  RecordLayout,
  useApp,
  useRecord,
} from "../shared";

export function UserForm() {
  const { db, update, toast } = useApp();
  const { id, kind, close } = useRecord();
  const [selectedRole, setSelectedRole] = useState<Role>(ROLE.admin);
  const user = db.users[id];
  const isNewSeller = kind === "newSeller";
  const isNewUser = kind === "newUser";
  const role: Role = user?.role ?? (isNewSeller ? ROLE.seller : selectedRole);

  return (
    <RecordLayout
      art={role === ROLE.seller ? "Vendedores" : "Configuración"}
      title={user?.name}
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
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          const email = String(form.get("email"));
          if (
            db.users.some(
              (candidate, index) =>
                index !== id && candidate.email === email,
            )
          ) {
            toast("Ese correo ya está registrado");
            return;
          }
          update((draft) => {
            draft.users[user ? id : draft.users.length] = {
              name: String(form.get("name")),
              email,
              role: user?.role ?? Number(form.get("role") || ROLE.seller),
            };
          });
          close();
        }}
      >
        <Field label="Nombre">
          <input required name="name" defaultValue={user?.name} />
        </Field>
        <Field label="Correo">
          <input
            required
            type="email"
            name="email"
            defaultValue={user?.email}
          />
        </Field>
        {isNewUser && (
          <Field label="Rol">
            <select
              name="role"
              value={role}
              onChange={(event) =>
                setSelectedRole(+event.target.value as Role)
              }
            >
              {roles.map((roleLabel, index) => (
                <option key={roleLabel} value={index}>
                  {roleLabel}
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
