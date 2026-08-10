/**
 * Split public/models/exhibition.glb into progressive-load modules.
 *
 * Output:
 *  - hall-shell.glb      (architecture / glass)
 *  - hall-furniture.glb  (sofa, chairs, tables...)
 *  - hall-decor.glb      (plants / secondary props)
 *  - hall-exhibits.glb   (pedestals, art, interactive)
 *
 * Usage: node scripts/split-exhibition-glb.mjs
 */
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import {
  dedup,
  prune,
  resample,
  textureCompress,
  draco,
} from "@gltf-transform/functions";
import draco3d from "draco3dgltf";
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const inputPath = path.join(root, "public/models/exhibition.glb");
const outDir = path.join(root, "public/models");

const MODULES = {
  "hall-shell.glb": [
    /^Arch_/i,
    /^Hall_/i,
    /^Wall_/i,
    /^Wainscot_/i,
    /^Cove_/i,
    /Glass/i,
    /Window/i,
  ],
  "hall-furniture.glb": [
    /Sofa/i,
    /Chair/i,
    /Ottoman/i,
    /CoffeeTable/i,
    /WoodenTable/i,
    /Shelf/i,
    /Table/i,
  ],
  "hall-decor.glb": [
    /plant/i,
    /Plant/i,
    /Lamp/i,
    /CeilingLamp/i,
  ],
  "hall-exhibits.glb": [
    /^Exhibit_/i,
    /^ArtPanel_/i,
    /picture_frame/i,
    /FancyFrame/i,
    /Pedestal/i,
    /Retopo/i,
    /Ionic/i,
  ],
};

function matchModule(nodeName, patterns) {
  return patterns.some((re) => re.test(nodeName || ""));
}

function classifyNode(name) {
  for (const [file, patterns] of Object.entries(MODULES)) {
    if (matchModule(name, patterns)) return file;
  }
  // leftover small props → decor
  return "hall-decor.glb";
}

async function createIO() {
  return new NodeIO()
    .registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({
      "draco3d.decoder": await draco3d.createDecoderModule(),
      "draco3d.encoder": await draco3d.createEncoderModule(),
    });
}

async function optimizeDoc(doc, textureSize = 1024) {
  await doc.transform(
    dedup(),
    prune(),
    resample(),
    textureCompress({
      encoder: sharp,
      targetFormat: "webp",
      resize: [textureSize, textureSize],
    }),
    prune(),
    draco({ method: "edgebreaker" })
  );
}

async function main() {
  if (!fs.existsSync(inputPath)) {
    throw new Error(`Missing ${inputPath}`);
  }

  const io = await createIO();
  const src = await io.read(inputPath);
  const srcRoot = src.getRoot();
  const scene = srcRoot.listScenes()[0];
  if (!scene) throw new Error("No scene in exhibition.glb");

  /** @type {Record<string, string[]>} */
  const groups = Object.fromEntries(Object.keys(MODULES).map((k) => [k, []]));

  for (const node of scene.listChildren()) {
    const file = classifyNode(node.getName());
    groups[file].push(node.getName());
  }

  console.log("Classification:");
  for (const [file, names] of Object.entries(groups)) {
    console.log(`  ${file}: ${names.length} nodes`);
    names.forEach((n) => console.log(`    - ${n || "(unnamed)"}`));
  }

  const manifest = {
    generatedAt: new Date().toISOString(),
    source: "exhibition.glb",
    modules: {},
  };

  for (const [file, keepNames] of Object.entries(groups)) {
    const keep = new Set(keepNames);
    // Clone via re-read for isolation
    const doc = await io.read(inputPath);
    const root = doc.getRoot();
    const sc = root.listScenes()[0];

    // Remove nodes not in this module
    for (const node of [...sc.listChildren()]) {
      if (!keep.has(node.getName())) {
        node.dispose();
      }
    }

    // Texture budget: shell/exhibits keep 1024, furniture/decor 768
    const texSize =
      file === "hall-shell.glb" || file === "hall-exhibits.glb" ? 1024 : 768;

    await optimizeDoc(doc, texSize);

    // If empty scene, skip writing empty file (still write tiny placeholder scene)
    const remaining = sc.listChildren().length;
    const outPath = path.join(outDir, file);
    await io.write(outPath, doc);
    const size = fs.statSync(outPath).size;
    manifest.modules[file] = {
      nodes: remaining,
      bytes: size,
      kb: Math.round(size / 1024),
      names: keepNames,
    };
    console.log(`Wrote ${file} (${(size / 1024 / 1024).toFixed(2)} MB, ${remaining} nodes)`);
  }

  // Keep original as archive alias (already optimized monolith)
  const monoStat = fs.statSync(inputPath);
  manifest.modules["exhibition.glb"] = {
    nodes: scene.listChildren().length,
    bytes: monoStat.size,
    kb: Math.round(monoStat.size / 1024),
    note: "monolith fallback; prefer split modules",
  };

  const manifestPath = path.join(outDir, "manifest.json");
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  console.log("Wrote manifest.json");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
