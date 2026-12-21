import * as esbuild from "esbuild";
import { existsSync } from "node:fs";
import { copyFile, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, relative, resolve, sep } from "node:path";

const DEFAULT_ADDITIONS_URL = "https://feedscr-additions.pixelindiedev-cloudflare.workers.dev/v1/additions";
const extensionRoot = join(import.meta.dirname, "..");
let outdir = join(extensionRoot, "dist");
let listSource = join(extensionRoot, "blockLists", "blocklist.json");
let devBuild = false;
let liveFeedback = false;
let requireIcons = false;
let additionsUrl = DEFAULT_ADDITIONS_URL;
for (const argument of process.argv.slice(2)) {
    if (argument.startsWith("--list-source=")) {
        listSource = argument.slice("--list-source=".length);
    } else if (argument.startsWith("--outdir=")) {
        outdir = resolve(argument.slice("--outdir=".length));
    } else if (argument === "--dev") {
        devBuild = true;
    } else if (argument === "--live-feedback") {
        liveFeedback = true;
    } else if (argument === "--require-icons") {
        requireIcons = true;
    } else if (argument.startsWith("--additions-url=")) {
        additionsUrl = argument.slice("--additions-url=".length);
    } else {
        console.error(`unknown argument ${argument}`);
        process.exit(1);
    }
}

let remoteListUrl = null;
if (/^https?:\/\//.test(listSource)) {
    remoteListUrl = new URL(listSource);
    const localTestServer = remoteListUrl.hostname === "localhost" || remoteListUrl.hostname === "127.0.0.1";
    if (remoteListUrl.protocol !== "https:" && !localTestServer) {
        console.error(`--list-source must use https, plain http is only allowed for localhost: ${listSource}`);
        process.exit(1);
    }
}

if (additionsUrl !== "" && new URL(additionsUrl).protocol !== "https:") {
    console.error(`--additions-url must use https: ${additionsUrl}`);
    process.exit(1);
}

const manifest = JSON.parse(await readFile(join(extensionRoot, "manifest.json"), "utf8"));
if (remoteListUrl !== null && !manifest.host_permissions.includes(`${remoteListUrl.origin}/*`)) {
    manifest.host_permissions.push(`${remoteListUrl.origin}/*`);
}

const iconFiles = Object.values(manifest.icons);
const missingIcons = iconFiles.filter((iconFile) => !existsSync(join(extensionRoot, iconFile)));
if (missingIcons.length > 0 && requireIcons) {
    console.error(`missing icons: ${missingIcons.join(", ")}`);
    process.exit(1);
}
if (missingIcons.length > 0) {
    console.warn(`icons missing (${missingIcons.join(", ")}), building without icons`);
    delete manifest.icons;
    delete manifest.action.default_icon;
}

const define = { __FEEDSCR_LIST_URL__: JSON.stringify(remoteListUrl === null ? "" : remoteListUrl.href), __FEEDSCR_DEV__: JSON.stringify(devBuild), __FEEDSCR_LIVE_FEEDBACK__: JSON.stringify(liveFeedback), __FEEDSCR_ADDITIONS_URL__: JSON.stringify(additionsUrl) };
const pageEntryPoints = [{ in: "src/content/main-world/index.ts", out: "main-world" }, { in: "src/content/isolated/index.ts", out: "isolated" }, { in: "src/pages/popup/assets/typescript/popup.ts", out: "assets/typescript/popup" }, { in: "src/pages/player-question/assets/typescript/player-question.ts", out: "assets/typescript/player-question" }];
const pageNames = devBuild ? ["popup", "player-question", "dev"] : ["popup", "player-question"];

await rm(outdir, { recursive: true, force: true });
await esbuild.build({
    absWorkingDir: extensionRoot,
    entryPoints: [{ in: devBuild ? "src/background/dev/dev-service-worker.ts" : "src/background/service-worker.ts", out: "service-worker" }],
    bundle: true,
    format: "esm",
    outdir,
    define,
    minifySyntax: true,
    logLevel: "warning",
});

await esbuild.build({
    absWorkingDir: extensionRoot,
    entryPoints: devBuild ? [...pageEntryPoints, { in: "src/pages/dev/assets/typescript/dev.ts", out: "assets/typescript/dev" }, { in: "src/pages/popup/assets/typescript/popup-dev.ts", out: "assets/typescript/popup-dev" }] : pageEntryPoints,
    bundle: true,
    format: "iife",
    outdir,
    define,
    minifySyntax: true,
    logLevel: "warning",
});

await writeFile(join(outdir, "manifest.json"), JSON.stringify(manifest, null, 2));
if (missingIcons.length === 0) {
    await mkdir(join(outdir, "icons"), { recursive: true });
    for (const iconFile of iconFiles) {
        await copyFile(join(extensionRoot, iconFile), join(outdir, iconFile));
    }
}

for (const pageName of [...pageNames, "shared"]) {
    const pageFolder = join(extensionRoot, "src/pages", pageName);
    if (pageName !== "shared") await copyFile(join(pageFolder, `${pageName}.html`), join(outdir, `${pageName}.html`));

    for (const assetEntry of await readdir(join(pageFolder, "assets"), { recursive: true, withFileTypes: true })) {
        const assetPath = relative(pageFolder, join(assetEntry.parentPath, assetEntry.name));
        if (!assetEntry.isFile() || assetPath.split(sep)[1] === "typescript") continue;
        if (!devBuild && assetEntry.name.includes("-dev.")) continue;

        if (existsSync(join(outdir, assetPath))) {
            console.error(`two pages have the asset ${assetPath}, give one of them another name`);
            process.exit(1);
        }
        await mkdir(join(outdir, dirname(assetPath)), { recursive: true });
        await copyFile(join(pageFolder, assetPath), join(outdir, assetPath));
    }
}
if (devBuild) {
    const popupPage = await readFile(join(outdir, "popup.html"), "utf8");
    await writeFile(join(outdir, "popup.html"), popupPage.replace('<script src="assets/typescript/popup.js"></script>', '<script src="assets/typescript/popup.js"></script>\n  <script src="assets/typescript/popup-dev.js"></script>').replace('<link rel="stylesheet" href="assets/css/popup.css">', '<link rel="stylesheet" href="assets/css/popup.css">\n  <link rel="stylesheet" href="assets/css/popup-dev.css">'));
}
if (remoteListUrl === null) {
    await copyFile(resolve(listSource), join(outdir, "blocklist.json"));
}
await copyFile(join(extensionRoot, "THIRD_PARTY_LICENSES.txt"), join(outdir, "THIRD_PARTY_LICENSES.txt"));
for (const localeEntry of await readdir(join(extensionRoot, "_locales"), { withFileTypes: true })) {
    if (!localeEntry.isDirectory()) continue;
    await mkdir(join(outdir, "_locales", localeEntry.name), { recursive: true });
    await copyFile(join(extensionRoot, "_locales", localeEntry.name, "messages.json"), join(outdir, "_locales", localeEntry.name, "messages.json"));
}
console.log(`built ${devBuild ? "dev" : "production"} extension (feedback ${liveFeedback ? "LIVE, requests are sent to YouTube" : `dry run, nothing is sent${devBuild ? ", requests are logged" : ""}`}) in ${outdir} with list source ${remoteListUrl === null ? `packaged file ${resolve(listSource)}` : remoteListUrl.href}, manual addition sharing ${additionsUrl === "" ? "off (empty --additions-url)" : `to ${additionsUrl}`}`);
