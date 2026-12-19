// Мавзуни парол билан шифрлаш.
// Ишлатиш:  node tools/shifrla.mjs _manba/<фан>/<рақам>.js <ПАРОЛ>
// Натижа:   content/<фан>/<рақам>.js (шифрланган). _manba папкаси GitHub'га юкланмайди.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { webcrypto as crypto } from "node:crypto";
import vm from "node:vm";
import path from "node:path";

const [, , manba, parol] = process.argv;
if (!manba || !parol) { console.error("Ишлатиш: node tools/shifrla.mjs _manba/audit/05.js ПАРОЛ"); process.exit(1); }
const ctx = { window: {} };
vm.runInNewContext(readFileSync(manba, "utf8"), ctx);
const kalit = Object.keys(ctx.window.MAZMUN || {})[0];
if (!kalit) { console.error("Файлда window.MAZMUN[...] топилмади"); process.exit(1); }
const malumot = JSON.stringify(ctx.window.MAZMUN[kalit]);

const iter = 200000;
const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));
const baza = await crypto.subtle.importKey("raw", new TextEncoder().encode(parol), "PBKDF2", false, ["deriveKey"]);
const key = await crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: iter, hash: "SHA-256" }, baza, { name: "AES-GCM", length: 256 }, false, ["encrypt"]);
const data = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(malumot)));
const b64 = (u) => Buffer.from(u).toString("base64");

const [fan, raqam] = [path.basename(path.dirname(manba)), path.basename(manba)];
const chiqish = path.join("content", fan, raqam);
mkdirSync(path.dirname(chiqish), { recursive: true });
writeFileSync(chiqish, `/* ${kalit} — парол билан ҳимояланган */\nwindow.MAZMUN = window.MAZMUN || {};\nwindow.MAZMUN[${JSON.stringify(kalit)}] = { shifr: ${JSON.stringify({ iter, salt: b64(salt), iv: b64(iv), data: b64(data) })} };\n`);
console.log("Тайёр:", chiqish);
