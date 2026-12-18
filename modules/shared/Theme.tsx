"use client";

import { createContext, useContext, useState } from "react";
import { Moon, Sun } from "lucide-react";

type ThemeContextValue = {
  dark: boolean;
  toggle: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({
  initialDark,
  children,
}: {
  initialDark: boolean;
  children: React.ReactNode;
}) {
  const [dark, setDark] = useState(initialDark);
  function toggle() {
    const theme = dark ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    document.cookie =
      "buleano-theme=" + theme + "; Path=/; Max-Age=31536000; SameSite=Lax";
    setDark(!dark);
  }
  return (
    <ThemeContext.Provider value={{ dark, toggle }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function ThemeButton() {
  const value = useContext(ThemeContext);
  if (!value) {
    throw new Error("ThemeButton debe usarse dentro de ThemeProvider");
  }
  const { dark, toggle } = value;
  const label = dark ? "Activar tema claro" : "Activar tema oscuro";
  return (
    <button
      className="icon theme-switch"
      type="button"
      aria-label={label}
      title={label}
      onClick={toggle}
    >
      {dark ? <Sun /> : <Moon />}
    </button>
  );
}
