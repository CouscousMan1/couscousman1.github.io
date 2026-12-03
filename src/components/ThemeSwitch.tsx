"use client";

import { useState } from "react";
import { Disc3, Moon, Sparkles, Sun } from "lucide-react";

const KEY = "ambiance";
const OPTIONS = [
  { value: "clair", label: "Clair", Icon: Sun },
  { value: "normal", label: "Normal", Icon: Sparkles },
  { value: "fonce", label: "Foncé", Icon: Moon },
  { value: "disco", label: "Disco", Icon: Disc3 },
] as const;

function applyTheme(value: string) {
  const root = document.documentElement;
  try {
    if (value === "normal") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, value);
  } catch {}
  if (value === "normal") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", value);
}

/** Ambiance du portfolio : plus clair, tel quel, plus foncé ou boule à facettes multicolore. Le choix est gardé pour les visites suivantes. */
export function ThemeSwitch() {
  const [theme, setTheme] = useState<string>(() =>
    typeof document === "undefined" ? "normal" : (document.documentElement.dataset.theme ?? "normal"),
  );

  const choose = (value: string) => {
    applyTheme(value);
    setTheme(value);
  };

  return (
    <div className="px-3 py-2">
      <p className="display mb-2 text-xs">Ambiance</p>
      <div role="group" aria-label="Ambiance du portfolio" className="grid grid-cols-2 gap-1.5">
        {OPTIONS.map(({ value, label, Icon }) => (
          <button
            key={value}
            type="button"
            aria-pressed={theme === value}
            onClick={() => choose(value)}
            className="bevel flex h-9 flex-1 items-center justify-center gap-1.5 px-2 text-[0.8rem]"
          >
            <Icon size={15} strokeWidth={2.5} aria-hidden />
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
