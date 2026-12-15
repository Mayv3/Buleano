import { cookies } from "next/headers";
import { ThemeProvider } from "../modules/shared/Theme";
import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/manrope/index.css";
import "./styles.css";
import "./interaction.css";
import "./records.css";
import "./theme.css";
export const metadata = {
  title: "Buleano · Gestión",
  icons: { icon: "/icon.svg" },
};
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const dark = (await cookies()).get("buleano-theme")?.value === "dark";
  return (
    <html lang="es" data-theme={dark ? "dark" : "light"}>
      <body>
        <ThemeProvider initialDark={dark}>{children}</ThemeProvider>
      </body>
    </html>
  );
}
