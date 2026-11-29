import { execFileSync } from "node:child_process";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { join, relative, resolve } from "node:path";
import { crc32, deflateRawSync } from "node:zlib";

const STORE_LIST_URL = "https://raw.githubusercontent.com/PixelIndieDev/Feedscrubber-extension/main/blockLists/blocklist.json";
const extensionRoot = join(import.meta.dirname, "..");
let releaseFolder = join(extensionRoot, "release");
let listSourceArgument = `--list-source=${STORE_LIST_URL}`;
let liveFeedback = true;
let requireIcons = true;
const buildArguments = [];
for (const argument of process.argv.slice(2)) {
    if (argument.startsWith("--release-dir=")) {
        releaseFolder = resolve(argument.slice("--release-dir=".length));
    } else if (argument.startsWith("--list-source=")) {
        listSourceArgument = argument;
    } else if (argument === "--dry-run") {
        liveFeedback = false;
    } else if (argument === "--allow-missing-icons") {
        requireIcons = false;
    } else if (argument === "--dev" || argument.startsWith("--outdir=")) {
        console.error(`${argument} is not allowed for a store package`);
        process.exit(1);
    } else {
        buildArguments.push(argument);
    }
}

const manifest = JSON.parse(await readFile(join(extensionRoot, "manifest.json"), "utf8"));
const packageName = `feedscrubber-${manifest.version}`;
const buildFolder = join(releaseFolder, packageName);
await mkdir(releaseFolder, { recursive: true });
buildArguments.push(listSourceArgument);
if (liveFeedback)
    buildArguments.push("--live-feedback");

if (requireIcons)
    buildArguments.push("--require-icons");

execFileSync(process.execPath, [join(extensionRoot, "build/build.mjs"), ...buildArguments, `--outdir=${buildFolder}`], { stdio: "inherit" });

async function listFiles(folder) {
    const files = [];
    for (const entry of await readdir(folder, { withFileTypes: true })) {
        const entryPath = join(folder, entry.name);
        if (entry.isDirectory()) {
            files.push(...await listFiles(entryPath));
        } else {
            files.push(entryPath);
        }
    }
    return files.sort();
}

const localParts = [];
const centralParts = [];
let offset = 0;
for (const filePath of await listFiles(buildFolder)) {
    const name = Buffer.from(relative(buildFolder, filePath).split("\\").join("/"), "utf8");
    const data = await readFile(filePath);
    const compressed = deflateRawSync(data, { level: 9 });
    const checksum = crc32(data);
    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0x0800, 6);
    localHeader.writeUInt16LE(8, 8);
    localHeader.writeUInt16LE(0, 10);
    localHeader.writeUInt16LE(0x21, 12);
    localHeader.writeUInt32LE(checksum, 14);
    localHeader.writeUInt32LE(compressed.length, 18);
    localHeader.writeUInt32LE(data.length, 22);
    localHeader.writeUInt16LE(name.length, 26);
    localHeader.writeUInt16LE(0, 28);
    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0x0800, 8);
    centralHeader.writeUInt16LE(8, 10);
    centralHeader.writeUInt16LE(0, 12);
    centralHeader.writeUInt16LE(0x21, 14);
    centralHeader.writeUInt32LE(checksum, 16);
    centralHeader.writeUInt32LE(compressed.length, 20);
    centralHeader.writeUInt32LE(data.length, 24);
    centralHeader.writeUInt16LE(name.length, 28);
    centralHeader.writeUInt32LE(offset, 42);
    localParts.push(localHeader, name, compressed);
    centralParts.push(centralHeader, name);
    offset += localHeader.length + name.length + compressed.length;
}

const centralDirectory = Buffer.concat(centralParts);
const endRecord = Buffer.alloc(22);
endRecord.writeUInt32LE(0x06054b50, 0);
endRecord.writeUInt16LE(centralParts.length / 2, 8);
endRecord.writeUInt16LE(centralParts.length / 2, 10);
endRecord.writeUInt32LE(centralDirectory.length, 12);
endRecord.writeUInt32LE(offset, 16);
const zipPath = join(releaseFolder, `${packageName}.zip`);
await writeFile(zipPath, Buffer.concat([...localParts, centralDirectory, endRecord]));
await rm(buildFolder, { recursive: true, force: true });
console.log(`store package written to ${zipPath} (${centralParts.length / 2} files)`);
