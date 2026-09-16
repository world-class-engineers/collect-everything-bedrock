#! /usr/bin/env node

import { readFileSync, writeFileSync } from "fs";
import { join } from "path";

const __dirname = import.meta.dirname;
const itemsDir = join(__dirname, "./scripts/collections/item");
const outputPath = join(itemsDir, "item-numerical-ids.json");

const UNUSED = "§---UNUSED---§";

function readIndex(filename, sign) {
  const text = readFileSync(join(itemsDir, filename), "utf8");
  const result = {};

  text.split("\n").forEach((name, index) => {
    name = name.trim();
    if (!name || name.includes(UNUSED)) return;
    result[`minecraft:${name}`] = sign * (index + 1);
  });

  return result;
}

function writeSorted(entries, path) {
  const sorted = Object.fromEntries(Object.entries(entries).sort((a, b) => a[1] - b[1]));
  writeFileSync(path, JSON.stringify(sorted, null, 2) + "\n");
}

const positive = readIndex("item-numerical-ids-positive.txt", 1);
const negative = readIndex("item-numerical-ids-negative.txt", -1);

const combined = { ...negative, ...positive };

writeSorted(combined, outputPath);
console.log(`Done. ${Object.keys(combined).length} IDs mapped.`);