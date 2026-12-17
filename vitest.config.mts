import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { defineConfig } from "vitest/config";

function leerEnv(fichero: string): Record<string, string> {
  if (!existsSync(fichero)) return {};
  return Object.fromEntries(
    readFileSync(fichero, "utf8")
      .split("\n")
      .filter((l) => l.trim() && !l.trim().startsWith("#") && l.includes("="))
      .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()]),
  );
}

export default defineConfig({
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
  test: {
    env: leerEnv(".env.local"),
    include: ["src/**/*.test.ts", "tests/**/*.test.ts"],
  },
});
