import type { NextConfig } from "next";
import { spawnSync } from "node:child_process";
import path from "node:path";

/* Images du catalogue : les binaires ne pouvant pas être versionnés via le
   canal API utilisé pour publier ce dépôt, ils sont servis par un hôte
   d'assets statique et téléchargés (avec vérification SHA-256) avant chaque
   build — voir scripts/fetch-assets.mjs. */
function ensureCatalogueAssets(): void {
  const script = path.join(process.cwd(), "scripts", "fetch-assets.mjs");
  const res = spawnSync(process.execPath, [script], { stdio: "inherit" });
  if (res.status !== 0) {
    throw new Error(
      "fetch-assets: impossible de récupérer les images du catalogue — build interrompu."
    );
  }
}

ensureCatalogueAssets();

const nextConfig: NextConfig = {
  output: "export",
  images: {
    unoptimized: true,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
