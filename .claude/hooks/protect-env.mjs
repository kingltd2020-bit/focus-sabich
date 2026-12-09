// PreToolUse guard: blocks any tool call that reads, searches, edits or shows .env.local.
// Allows .env.example, and git commands that only check the file is ignored.
let raw = "";
process.stdin.on("data", (chunk) => (raw += chunk));
process.stdin.on("end", () => {
  const input = JSON.parse(raw || "{}").tool_input || {};
  const text = [input.file_path, input.path, input.pattern, input.glob, input.notebook_path, input.command]
    .filter(Boolean)
    .join(" ");

  if (!/\.env\.local/i.test(text)) process.exit(0);

  const command = (input.command || "").trim();
  const onlyGitCheck = /^git\s+(check-ignore|status)\b[^;&|<>`$]*$/.test(command);
  if (onlyGitCheck) process.exit(0);

  console.error("Blocked: .env.local holds the user's secrets. Do not read, search, edit or show it.");
  process.exit(2);
});
