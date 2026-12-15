import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/manrope/index.css";
import "./styles.css";
import "./interaction.css";
import "./records.css";
export const metadata = {
  title: "Buleano · Gestión",
  icons: { icon: "/icon.svg" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
