import { ArrowRight } from "lucide-react";
import { signIn } from "next-auth/react";
import { Brand, Field, ThemeButton } from "../../shared";
import type { DialogId } from "../../shared";

type Props = {
  oauth: boolean;
  registering: boolean;
  onOpenDialog: (dialogId: DialogId) => void;
  onCloseDialog: () => void;
  onRegister: (form: FormData) => void;
};

export function LoginScreen({
  oauth,
  registering,
  onOpenDialog,
  onCloseDialog,
  onRegister,
}: Props) {
  function continueWithProvider() {
    if (oauth) {
      signIn("google");
      return;
    }
    onOpenDialog("demoAccess");
  }

  return (
    <div className="login">
      <section className="card stack">
        <ThemeButton />
        <Brand />
        <img className="login-art" alt="" src="/estudio.svg" />

        {registering ? (
          <>
            <h1>Registro gratuito</h1>
            <form action={onRegister} className="registration">
              <Field label="Nombre y apellido">
                <input required name="name" autoComplete="name" />
              </Field>
              <Field label="Correo">
                <input
                  type="email"
                  required
                  name="email"
                  autoComplete="email"
                />
              </Field>
              <button className="primary">Crear cuenta demo</button>
              <button
                type="button"
                className="cancel"
                onClick={onCloseDialog}
              >
                Volver al ingreso
              </button>
            </form>
          </>
        ) : (
          <>
            <h1>Bienvenido a Buleano</h1>
            <p>Ingresá a tu espacio de gestión.</p>
            <button className="btn" onClick={continueWithProvider}>
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.6 12.25q0-1.1-.2-2.05H12v4.1h6a5.2 5.2 0 0 1-2.25 3.4v2.75h3.6q3.25-3 3.25-8.2"
                />
                <path
                  fill="#34A853"
                  d="M12 23q4.45 0 7.35-2.55l-3.6-2.75A6.6 6.6 0 0 1 5.8 14H2v2.8A11 11 0 0 0 12 23"
                />
                <path
                  fill="#FBBC05"
                  d="M5.8 14a7 7 0 0 1 0-4V7.2H2a11 11 0 0 0 0 9.6Z"
                />
                <path
                  fill="#EA4335"
                  d="M5.8 10a6.55 6.55 0 0 1 10.74-2.9l3.1-3.1A11 11 0 0 0 2 7.2Z"
                />
              </svg>{" "}
              Continuar con Google
            </button>
            <button
              className="primary"
              onClick={() => onOpenDialog("demoAccess")}
            >
              Explorar la demo <ArrowRight />
            </button>
            <button
              className="link"
              onClick={() => onOpenDialog("register")}
            >
              Registrarme como vendedor
            </button>
          </>
        )}
      </section>
    </div>
  );
}
