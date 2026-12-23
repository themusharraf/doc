import assert from "node:assert/strict";
import { test } from "node:test";
import { internalPath, localize, withoutLang } from "../lib/i18n.ts";

test("addresses without a language are served by the Uzbek pages", () => {
  assert.equal(internalPath("/"), "/uz");
  assert.equal(internalPath("/tizim"), "/uz/tizim");
  assert.equal(internalPath("/tizim/cpu"), "/uz/tizim/cpu");
  assert.equal(internalPath("/rss.xml"), "/uz/rss.xml");
  assert.equal(internalPath("/english"), "/uz/english");
});

test("addresses with a language are left alone", () => {
  for (const path of ["/en", "/en/tizim/cpu", "/uz", "/uz/blog"]) {
    assert.equal(internalPath(path), null);
  }
});

test("switching the language keeps the page", () => {
  assert.equal(withoutLang(localize("/tizim/cpu", "en")), "/tizim/cpu");
  assert.equal(withoutLang(localize("/", "en")), "/");
});
