import fs from "node:fs";
import path from "node:path";
import SVGSpriter from "svg-sprite";

import { currentDirectory, ensureFolderExists, projectRootFolder, projectSourceFolder, writeFileOnce } from "./utility.mjs";

const sourceIconsFolder = path.resolve(projectSourceFolder, "./icons");

/**
 * Get actual file name of the SVG icon without the relative path before it.
 */
const getSvgFileName = (iconFilePath) => iconFilePath.replaceAll("src/icons/", "");

/**
 * Check if the word "icon" is used in the name of the SVG icon file or its folder (e.g. "icon-share.svg", "share-icon.svg"). Names that just happen to contain those letters (e.g. "silicon.svg") are fine.
 */
const hasRedundantIconWord = (iconFilePath) =>
  getSvgFileName(iconFilePath)
    .replace(/\.svg$/, "")
    .toLowerCase()
    .split(/[/\-_\s]+/)
    .includes("icon");

/**
 * Get relative paths of all SVG icon files.
 */
const getAllSvgFilesPaths = () =>
  fs
    .globSync("./src/icons/**/*.svg")
    // Paths are returned with path separators of the operating system, so convert them to ensure that they are always in posix format (/) even on Windows
    .map((iconFilePath) => iconFilePath.split(path.sep).join(path.posix.sep));

/**
 * Generate Typescript string literal type from an array of strings.
 */
const generateStringLiteralType = (stringArray) => stringArray.map((item) => `"${item}"`).join(" | ");

/**
 * Compile SVG sprite and return the name of the file created together with names of all icons inside it.
 */
const compileSvgSprite = (spriterInstance) => {
  return new Promise((resolve) => {
    spriterInstance.compile((_err, result, data) => {
      for (const type in result.symbol) {
        if (Object.hasOwnProperty.call(result.symbol, type)) {
          const element = result.symbol[type];

          fs.mkdirSync(path.dirname(element.path), { recursive: true });
          fs.writeFileSync(element.path, element.contents);
        }
      }

      resolve({
        spriteName: data.symbol.sprite,
        // Use names that actually ended up in the sprite, so that icon names in code always match the sprite. For icons inside folders this isn't the same as their file path (e.g. "arrows/arrow-left.svg" is named "arrows--arrow-left")
        iconNames: data.symbol.shapes.map((shape) => shape.name),
      });
    });
  });
};

const allFilePaths = getAllSvgFilesPaths();

if (allFilePaths.length === 0) {
  process.exitCode = 1;
  throw new Error(`No SVG icon files found. Either you didn't add any icons yet, they aren't SVG or not in proper folder (${sourceIconsFolder})`);
}

const redundantNamedIcons = allFilePaths.filter((iconPath) => hasRedundantIconWord(iconPath)).map((iconPath) => getSvgFileName(iconPath));

if (redundantNamedIcons.length > 0) {
  process.exitCode = 1;
  throw new Error(`At least one icon has the word "icon" in its name. This is redundant and not supported. Icons should be named by what they represent without the word "icon" being used. Using a name such as "icon-share" is redundant because files in "icons/" folder are obviously icons, no need to specify it in their name.
  Rename these icons:
${redundantNamedIcons.join("\n")}
  `);
}

// Remove existing icon sprite folder so that we don't commit multiple SVG sprite files.
// Only one icon sprite file should exist in the project. This is done after all checks above, so that existing sprite stays in place if this script stops because of them
fs.rmSync(path.resolve(projectRootFolder, "./public/icon-sprite"), { recursive: true, force: true });

const spriter = new SVGSpriter({
  dest: "./public/icon-sprite",
  shape: {
    transform: [
      {
        svgo: {
          plugins: [
            // Use default preset for optimization
            "preset-default",
            // Override "removeAttrs" plugin to remove stroke and fill attributes to allow icons to be colored through CSS
            {
              name: "removeAttrs",
              params: {
                attrs: "*:(stroke|fill)*",
              },
            },
          ],
        },
      },
    ],
  },
  mode: {
    symbol: {
      inline: true,
      dest: "",
      example: false,
      bust: true,
      sprite: "icon-symbols.svg",
    },
  },
});

for (const iconRelativePath of allFilePaths) {
  // Force path to posix (/) paths to match svg-sprite comparison logic
  const filePath = path.resolve(currentDirectory, "..", iconRelativePath).split(path.sep).join(path.posix.sep);
  spriter.add(filePath, getSvgFileName(iconRelativePath), fs.readFileSync(iconRelativePath, "utf-8"));
}

const constantsFolderPath = path.resolve(projectSourceFolder, "./constants");
// If constants folder doesn't exist, just create it because we need it to exist when we write our file
ensureFolderExists(constantsFolderPath);

const { spriteName, iconNames } = await compileSvgSprite(spriter);
// Write a file that exports the public URL of the SVG sprite file
fs.writeFileSync(
  path.resolve(constantsFolderPath, "icon-sprite.ts"),
  `// DO NOT EDIT IN ANY WAY!!
// Autogenerated file. All your changes will be overwritten next time this file is generated.
// This is autogenerated code we don't want to format
// oxfmt-ignore
export const ICONS_SPRITE_URL = "/icon-sprite/${spriteName}";
`
);

const typesFolderPath = path.resolve(projectSourceFolder, "./types");
// If types folder doesn't exists, just create it because we need it to exist when we write our file
ensureFolderExists(typesFolderPath);

const allIconNames = iconNames.toSorted();
// Write a file with a custom type for all available icons
fs.writeFileSync(
  path.resolve(typesFolderPath, "icon-sprite.ts"),
  `// DO NOT EDIT IN ANY WAY!!
// Autogenerated file. All your changes will be overwritten next time this file is generated.
// This is autogenerated code we don't want to format
// oxfmt-ignore
export type TIconName = ${generateStringLiteralType(allIconNames)};
`
);

const componentsFolderPath = path.resolve(projectSourceFolder, "./components");
// If components folder doesn't exist, just create it because we need it to exist when we write our file
ensureFolderExists(componentsFolderPath);

// Create the Icon component that uses the SVG sprite. It's only created once so that it can be freely edited and styled afterwards
const wasIconComponentCreated = writeFileOnce(
  path.resolve(componentsFolderPath, "icon.tsx"),
  `import { ICONS_SPRITE_URL } from "@/constants/icon-sprite";
import type { TIconName } from "@/types/icon-sprite";

type IconProps = {
  name: TIconName;
};

export const Icon = ({ name }: IconProps) => {
  const iconUrl = \`\${ICONS_SPRITE_URL}#\${name}\`;

  return (
    <svg className="inline-flex h-[1em] min-h-[1em] w-[1em] min-w-[1em] fill-current" aria-hidden="true">
      <use href={iconUrl} />
    </svg>
  );
};
`
);

// oxlint-disable-next-line no-console
console.log();
// oxlint-disable-next-line no-console
console.log("Icon sprite created!");

if (wasIconComponentCreated) {
  // oxlint-disable-next-line no-console
  console.log("Icon component created in src/components/icon.tsx");
}

// oxlint-disable-next-line no-console
console.log();
