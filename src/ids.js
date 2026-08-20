import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

export const IDS_PATH = resolve("workspace-ids.json");

export function loadWorkspaceIds(path = IDS_PATH) {
  const raw = readFileSync(path, "utf8");
  return JSON.parse(raw);
}

export function saveWorkspaceIds(ids, path = IDS_PATH) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${JSON.stringify(ids, null, 2)}\n`);
  return path;
}

export function requireWorkspaceIds(path = IDS_PATH) {
  try {
    return loadWorkspaceIds(path);
  } catch {
    throw new Error(
      `Missing ${path}. Run npm run provision first so the Notion databases exist.`,
    );
  }
}
