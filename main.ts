// Boost X entry for 2026-12-17 round: validate the handed-in post list
// and copy it, unchanged in order, to the output folder.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const raw = readFileSync(join(here, "POSTS.json"), "utf8");
const parsed = JSON.parse(raw) as { posts?: unknown };

if (!Array.isArray(parsed.posts)) {
  throw new Error("POSTS.json must hold a posts array");
}
const posts = parsed.posts.map((value) => {
  if (typeof value !== "string") throw new Error("each post must be a string URL");
  return value.trim();
});
if (posts.length < 1 || posts.length > 4) {
  throw new Error(`expected 1 to 4 posts, got ${posts.length}`);
}
if (new Set(posts).size !== posts.length) {
  throw new Error("the same post is listed twice");
}
const pattern = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;
for (const post of posts) {
  if (!pattern.test(post)) throw new Error(`not an X post address: ${post}`);
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/posts.json", JSON.stringify({ posts }, null, 2) + "\n");
console.log(`boost-x-20261217: handed in ${posts.length} post(s)`);
