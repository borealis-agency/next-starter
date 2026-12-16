// Creates API client files next to the generated API code if they don't exist yet.
// Existing files are never overwritten since they can contain custom configuration (e.g. axios settings).
import { existsSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const apiDirectory = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "api");

const files = {
  "api-client.ts": `import { Api } from "./api-generated";

export const ApiClient = new Api();
`,
  "index.ts": `export * from "./api-generated";
export * from "./api-client";
`,
};

for (const [fileName, content] of Object.entries(files)) {
  const filePath = join(apiDirectory, fileName);

  if (existsSync(filePath)) {
    // oxlint-disable-next-line no-console
    console.log(`Skipped ${filePath}, file already exists`);
    continue;
  }

  writeFileSync(filePath, content);
  // oxlint-disable-next-line no-console
  console.log(`Created ${filePath}`);
}
