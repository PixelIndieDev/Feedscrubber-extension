import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { resolve } from "node:path";

const listPath = resolve(process.argv[2] ?? "../blockLists/blocklist.json");
const port = 8787;

createServer(async (request, response) => {
    if (request.url !== "/blocklist.json") {
        response.writeHead(404).end();
        return;
    }

    let listText;
    try {
        listText = await readFile(listPath, "utf8");
    } catch (error) {
        console.error(`cannot read ${listPath}: ${error.message}`);
        response.writeHead(500).end();
        return;
    }

    const etag = `"${createHash("sha256").update(listText).digest("hex").slice(0, 16)}"`;
    if (request.headers["if-none-match"] === etag) {
        console.log(`${new Date().toLocaleTimeString()} 304 not modified`);
        response.writeHead(304, { ETag: etag }).end();
        return;
    }
    console.log(`${new Date().toLocaleTimeString()} 200 sent ${listText.length} characters`);
    response.writeHead(200, { "Content-Type": "application/json", ETag: etag }).end(listText);
}).listen(port, "localhost", () => console.log(`serving ${listPath} at http://localhost:${port}/blocklist.json, edits apply on the next sync`));
