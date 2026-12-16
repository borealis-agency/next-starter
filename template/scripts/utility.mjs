import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
export const projectRootFolder = path.resolve(currentDirectory, "../");
export const projectSourceFolder = path.resolve(projectRootFolder, "./src");

/**
 * Check if folder exists, if it doesn't create it.
 */
export const ensureFolderExists = (folderPath) => {
  if (!existsSync(folderPath)) {
    mkdirSync(folderPath);
  }
};

/**
 * Write a file only if it doesn't exist yet. Returns `true` if the file was created.
 */
export const writeFileOnce = (filePath, content) => {
  if (existsSync(filePath)) {
    return false;
  }

  writeFileSync(filePath, content);

  return true;
};
