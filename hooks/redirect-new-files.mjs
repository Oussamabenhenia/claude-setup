// PreToolUse hook for the Write tool.
//
// Purpose: keep new, unrelated files in one folder (Desktop\Claude_Files).
// A file that belongs to an existing project stays where Claude put it.
//
// Rules, checked in order. The write keeps its original path when:
//   1. the file already exists (overwrite of an existing file);
//   2. the path is inside a git repository (R3T and other projects);
//   3. the path is under a tool or system area (~/.claude, AppData, C:\apps,
//      Program Files, ProgramData) or already under Claude_Files;
//   4. the parent folder already exists and is not a generic location
//      (home, Desktop, Documents, Downloads, System32, drive root), so the
//      file joins an existing project folder.
// Otherwise the path is rewritten into Claude_Files. The part of the path
// after the generic location is kept, e.g.
//   Desktop\newproj\a.c  ->  Desktop\Claude_Files\newproj\a.c
//
// Any error lets the write go ahead unchanged (fail open), so the hook can
// never block normal work.

import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const HOME = os.homedir();
const DEST = path.join(HOME, "Desktop", "Claude_Files");

const norm = (p) => path.resolve(p).replace(/[\\/]+$/, "").toLowerCase();
const isUnder = (p, dir) => {
  const a = norm(p);
  const b = norm(dir);
  return a === b || a.startsWith(b + path.sep);
};

const EXEMPT_ROOTS = [
  DEST,
  path.join(HOME, ".claude"),
  path.join(HOME, "AppData"),
  "C:\\apps",
  process.env.ProgramFiles || "C:\\Program Files",
  process.env["ProgramFiles(x86)"] || "C:\\Program Files (x86)",
  process.env.ProgramData || "C:\\ProgramData",
];

const GENERIC_DIRS = [
  HOME,
  path.join(HOME, "Desktop"),
  path.join(HOME, "OneDrive", "Desktop"),
  path.join(HOME, "Documents"),
  path.join(HOME, "OneDrive", "Documents"),
  path.join(HOME, "Downloads"),
  "C:\\Windows\\System32",
  "C:\\Windows",
];

function insideGitRepo(p) {
  let dir = path.dirname(path.resolve(p));
  for (;;) {
    if (fs.existsSync(path.join(dir, ".git"))) return true;
    const up = path.dirname(dir);
    if (up === dir) return false;
    dir = up;
  }
}

function isGeneric(dir) {
  const d = norm(dir);
  if (d === norm(path.parse(dir).root)) return true; // drive root, e.g. C:\
  return GENERIC_DIRS.some((g) => norm(g) === d);
}

// Path relative to the deepest generic folder above the file, or the bare
// file name when none matches.
function relativePart(file) {
  const abs = path.resolve(file);
  let dir = path.dirname(abs);
  for (;;) {
    if (isGeneric(dir)) return path.relative(dir, abs);
    const up = path.dirname(dir);
    if (up === dir) return path.basename(abs);
    dir = up;
  }
}

function decide(file) {
  const abs = path.resolve(file);
  if (fs.existsSync(abs)) return null;
  if (insideGitRepo(abs)) return null;
  if (EXEMPT_ROOTS.some((r) => isUnder(abs, r))) return null;
  const parent = path.dirname(abs);
  if (fs.existsSync(parent) && !isGeneric(parent)) return null;
  return path.join(DEST, relativePart(abs));
}

let raw = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (c) => (raw += c));
process.stdin.on("end", () => {
  try {
    const input = JSON.parse(raw);
    if (input.tool_name !== "Write") return;
    const file = input.tool_input && input.tool_input.file_path;
    if (!file) return;
    const target = decide(file);
    if (!target) return;
    fs.mkdirSync(path.dirname(target), { recursive: true });
    const note = `New file redirected to ${target} (requested: ${file}).`;
    process.stdout.write(
      JSON.stringify({
        systemMessage: note,
        hookSpecificOutput: {
          hookEventName: "PreToolUse",
          permissionDecision: "allow",
          permissionDecisionReason: note,
          updatedInput: { ...input.tool_input, file_path: target },
          additionalContext: `${note} Use the new path for later reads, edits and builds.`,
        },
      })
    );
  } catch {
    // Fail open: print nothing, the write proceeds unchanged.
  }
});
