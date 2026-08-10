/**
 * Further compress exhibition.glb for production.
 * Usage: npm run optimize:glb
 */
import { execSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const input = path.join(root, "public/models/exhibition.glb");
const temp = path.join(root, "public/models/exhibition.tmp.glb");

execSync(
  `npx gltf-transform optimize "${input}" "${temp}" --texture-compress webp --texture-size 1024 --compress draco`,
  { stdio: "inherit", cwd: root }
);

execSync(`mv "${temp}" "${input}"`, { stdio: "inherit" });
console.log("Optimized -> public/models/exhibition.glb");
