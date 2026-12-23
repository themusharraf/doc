import assert from "node:assert/strict";
import { test } from "node:test";
import { formatDate, searchArticles } from "../lib/text.ts";

const entries = [
  { title: "PgBouncer", description: "Maʼlumotlar bazasi", href: "/a", topic: "DB", headings: [] },
  { title: "Maʼlumotlar bazasini boʻlish", description: "", href: "/b", topic: "DB", headings: ["Sharding"] },
];

test("dates follow the language of the page", () => {
  assert.equal(formatDate("14-06-2025", "uz"), "2025-yil 14-iyun");
  assert.equal(formatDate("14-06-2025", "en"), "14 June 2025");
});

test("search ignores apostrophes and ranks title matches first", () => {
  assert.deepEqual(searchArticles(entries, "malumot").map((it) => it.href), ["/b", "/a"]);
  assert.deepEqual(searchArticles(entries, "bo'lish").map((it) => it.href), ["/b"]);
});

test("search requires every word and covers headings", () => {
  assert.deepEqual(searchArticles(entries, "sharding bazasi").map((it) => it.href), ["/b"]);
  assert.deepEqual(searchArticles(entries, "sharding redis"), []);
});
