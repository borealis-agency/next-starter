# Icons

SVG icons that are used for generating icons SVG sprite go here. Other SVG icons that might not be appropriate for an icon set go into `/src/assets`.

Name these SVG files without the word "icon" in their name. So instead of naming the file `icon-share.svg` or `share-icon.svg`, it should just be `share.svg`. Using "icon" in the name of these icons is redundant, so the SVG sprite generator refuses to run until those files are renamed.

Name of the file is the name of the icon in code (`share.svg` is used as `<Icon name="share" />`). Icons can be grouped into folders, in which case the folder name becomes a prefix of the icon name (`arrows/arrow-left.svg` is used as `<Icon name="arrows--arrow-left" />`).

### First time setup

For first time setup, add your SVG icons to this folder and generate the SVG sprite by using this command:

```bash
npm run generate:icons
```

Besides the SVG sprite, this also creates the Icon component that actually uses that SVG sprite in `/src/components/icon.tsx`. The component is only created if it doesn't exist yet, so it's never overwritten when you update icons later.

And that's it! You can style your newly created Icon component how you wish and it should be ready to go.

### Update icons

If you added a new icon and just want to update existing icon set, just run this command:

```bash
npm run generate:icons
```

This will re-generate the icon set by creating new sprite SVG file and updating appropriate types and file paths where needed.
