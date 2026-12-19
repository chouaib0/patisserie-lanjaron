#!/usr/bin/env node
/* Fetch catalogue images (WebP) into public/images before build.
   The binaries are hosted on the project's static asset host and are
   downloaded (with SHA-256 verification) because they cannot be pushed
   through the git API channel used to publish this repo.
   Idempotent: existing files with a matching checksum are kept. */
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const ASSET_BASE = "https://lanjaron-images-097z.zai-ai.site/assets/images";
const TARGET_DIR = path.join(process.cwd(), "public", "images");

const FILES = {
  "buffet.webp": "0f8812a1861203ca8314bb40827c208a5ae2b1aa03675aa9fcd3348effd49b9a",
  "douceurs.webp": "39f25da8b04021e4339b288ac84f2a79f7017ef6a97e2c6c290baba0532d67db",
  "ftour.webp": "93c8eb13fe1f32574d489bf269902f9b1c1ae117adffaf010d0ba4acffe2b24a",
  "gen-burger.webp": "37a8972802a1f87c735f09eb44592d2e175592deb5886033856dd906b432e401",
  "gen-cheesecake-lotus.webp": "9734e9179eb4b9181a59b6798b2ec989068d041f98938713c08d0cbf0822a9ee",
  "gen-chouquette.webp": "86bd60449a3baa6881ac9454c539bf44a1f32698c3d420408c68151b4f6b772b",
  "gen-cookie-pistache.webp": "7b178c9dbf50f779a1c9f9eb6f050916dc1e39a9e8ca157118d82520d65c5d53",
  "gen-couscous-tfaya.webp": "572cd0abb39987aa2f3ba1155b7cdd959dfe2917f28d07def08af6412046360e",
  "gen-croissant-fourre.webp": "b5f80103bbe2d4869cdeacc6feba530e78b90620a5c2a3774320c210657f3fd1",
  "gen-eclair.webp": "c39ffac6dfc23e33faca4dbf67f1206fec814ab02a75cca502a6972ff235e3db",
  "gen-fond-tarte.webp": "23c9b68c88a87bca7a802023d5d6334c5a8248dbc83a900aaf28704bf5a95263",
  "gen-fourree-noir.webp": "f502ede224d59d7f5ec3018cc2f501af057a0565cae73eccc544cf41c8962ea3",
  "gen-framboise-croquant.webp": "c9ed347dbd6d7043d967b2388e4d23ca0b493fd68db6b3d0f04cb58915ebc4d3",
  "gen-gateau-framboise.webp": "95a8d4c350d0ce6b5b9c9c3246a498facf73b76c33b9dd8662bab666833d866a",
  "gen-gateau-perso.webp": "a876645e068ff8bda2140db3adbb42d90b0c5e6d904d961399aa27466329bbb8",
  "gen-mini-brownies.webp": "f851710b4ba6426019c2fee3dcc57b77c96bba49cd2ebd24c05e962ce74aad5c",
  "gen-mini-pain-pavot.webp": "25a58fcd5e053b2cec43009a518ffe17362504579d60c8e175d9c57c7d942eb4",
  "gen-mini-plateau-prestige.webp": "dcc0ee4a12347abc10425dc163547536e294e479a4fb5289c084651596b143b3",
  "gen-noisette-caramel.webp": "8c3ed69424915a5a685571ccfd86e405f02389b3aa6630d2447ba65eb220fa0c",
  "gen-pack-amande.webp": "cf8fc74d3c24cc989fbc58637c06b650e318271e0e335990b662f1b9edde4c82",
  "gen-panini-mini.webp": "6083a3bf367045aa562ce38ae8546e8f53213483dcc3e95cecf122fa0a5656f8",
  "gen-panini-pavo.webp": "2cc10a47a759de78f3d5ce228e7324766e910486feac305ac6d6ed96d5b5b9ab",
  "gen-panini.webp": "d72e58221767fcc3e516ca31cba62cf2e82978d4cc315092f0aa2e43f0dce3b5",
  "gen-pastilla-prestige.webp": "7d84d44c6304c3c71d12ffecc207ea3903a731b75a7b042c317608486f7b30f1",
  "gen-patte-pizza.webp": "ff225d7dbc703515945535d2c25d2a9d36917af273236c39d0f04f4f1f88a2c2",
  "gen-pizza-individuelle.webp": "cb8e004be027ffd1d1a45d75598dc193124c516bc1dd10133574387910085fdf",
  "gen-pizza-thon.webp": "b4b7f833ea593f896fe90bd529a0313bfb2db96357e434b9679447d5fae64bfc",
  "gen-pizza-viande.webp": "80465f08403c4df4c7bcae7dee7eca44432aeabb1d4d0a13483e39ff3bd43d54",
  "gen-plateau-amande.webp": "f65d8cce342cfc87771c0e0fc8cabb778c493b3a75930c447d02ae1e597d80ae",
  "gen-quiche-complete.webp": "2eb10dba6d6344b44daf0537743e99017d393fa63018a0bbecdcf802795c915c",
  "gen-quiche-fond.webp": "7ad0cf1e11aaef809311be9549ffeefb070b774f45d0d4480f07de4571a912de",
  "gen-rfissa.webp": "66dfe5274b7c390c017e30342e3415e447b2b1069c282fe771c13dc54f2b6d2c",
  "gen-rocher-chocolat.webp": "3a4febb2113dc3bcb06aebd2aa39d6ee36aa80d36a29e6357e68c467d187f8a6",
  "gen-seffa.webp": "1a03b9ae6f9fa03a98cf076cdc7438488acdbe90ec8bfd93ca430a8370908bfb",
  "gen-tiramisu-cafe.webp": "df3f880cd8d88d321b9d48a96b363d34925d5f2cf2728586ca7dac9fde1839b8",
  "gen-trois-chocolats.webp": "635a71760c2a931b180a24eb9b2f86f3de9b809eeabc6b31ed4784270345ae54",
  "gen-trompe-oeil-cafe.webp": "7e4dba5bb729ad9f3587062d36e55589fad16c6e6f0a97d10444692f0a4984b5",
  "gen-verrines.webp": "d6a7a3f7d1c6984059d6297fcbdc047814a06e51d79cd332f2c615ef5f11a2d3",
  "hero.webp": "630bbf48bdceed26c8f7a10a751056b5f474924b28ae2a2fc6d921a88fe0e113",
  "ig-citron-meringue.webp": "0b83a4cf9cbe4447b01b0c9017e232d27fbbb576ae7e599c663b2a469737ec5f",
  "ig-fondant.webp": "44da0593605713c77fe35f0d4b1d1514ea687b95e1e0c3313c690111638cdff4",
  "ig-kaak-beldi.webp": "5e9c53010e98891088145047fa697f5e424535509e9d62fca8050611b99ff662",
  "ig-millefeuille-framboise.webp": "1086495ee87307136158a3642cf680be49664ed72a2e663dc4d7aadadb73030a",
  "ig-opera.webp": "aac566c1381bb7e279d9ddc59f80ddcf070025bc0abd994971777fa55d199325",
  "ig-pain-au-lait.webp": "11143a45b342605b5c35012fb81377876e575ba432920b186f738c7feee99fbe",
  "ig-pastilla-poisson.webp": "266cd75ae0dbca4a994c33264368557ce16dc4c3e55f1d4b80c6da4ba69e58e2",
  "ig-pastilla-poulet.webp": "faacc6c7be8851235da899c99408f83f43a8c531eff632fb221aa1120bd0fadb",
  "ig-plateau-sale-2.webp": "3b1e80fa68571d81f82fc17edb26d9f030537645730698c48c7f2d96eb32151a",
  "ig-plateau-sale.webp": "9fa05578bce0da34f3993f3aec181df4b6ebb12729996068a056d95abe6772cd",
  "ig-tartelettes.webp": "bda86d55b4b2c8b650e3038ae2ef65584f2cb6a1662dea264758829af8917256",
  "ig-trompe-oeil-cafe.webp": "9adbfbfbaf9be793b1f0dc461a90902023e1d006e9a7abd903d8db5924909b1a"
};

function sha256(buf) {
  return createHash("sha256").update(buf).digest("hex");
}

async function upToDate(dest, expected) {
  try {
    return sha256(await readFile(dest)) === expected;
  } catch {
    return false;
  }
}

async function fetchOne(name, expected) {
  const dest = path.join(TARGET_DIR, name);
  if (await upToDate(dest, expected)) return "cached";
  let lastErr = "unknown error";
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(`${ASSET_BASE}/${name}`, {
        signal: AbortSignal.timeout(45000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      const got = sha256(buf);
      if (got !== expected) throw new Error(`sha256 mismatch (got ${got})`);
      await writeFile(dest, buf);
      return "downloaded";
    } catch (e) {
      lastErr = e && e.message ? e.message : String(e);
      await new Promise((r) => setTimeout(r, attempt * 1000));
    }
  }
  throw new Error(`${name}: ${lastErr}`);
}

export async function ensureAssets() {
  await mkdir(TARGET_DIR, { recursive: true });
  const names = Object.keys(FILES);
  const queue = [...names];
  let downloaded = 0;
  let cached = 0;
  const failures = [];
  const workers = Array.from({ length: 8 }, async () => {
    for (;;) {
      const name = queue.shift();
      if (!name) return;
      try {
        if ((await fetchOne(name, FILES[name])) === "downloaded") downloaded++;
        else cached++;
      } catch (e) {
        failures.push(e.message);
      }
    }
  });
  await Promise.all(workers);
  if (failures.length > 0) {
    throw new Error(
      `fetch-assets: ${failures.length}/${names.length} images failed:\n` +
        failures.join("\n")
    );
  }
  console.log(
    `fetch-assets: OK - ${downloaded} downloaded, ${cached} already present (${names.length} total)`
  );
}

/* Run directly (node scripts/fetch-assets.mjs) */
if (process.argv[1] && process.argv[1].endsWith("fetch-assets.mjs")) {
  ensureAssets().catch((e) => {
    console.error("fetch-assets FAILED:", e.message);
    process.exit(1);
  });
}
