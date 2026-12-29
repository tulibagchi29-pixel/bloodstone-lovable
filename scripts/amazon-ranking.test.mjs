import { deepStrictEqual, throws } from "node:assert/strict";
import { test } from "node:test";

import { extractBookRanking } from "./update-amazon-ranking.mjs";

test("extracts the Hard Science Fiction rank from product details", () => {
  deepStrictEqual(
    extractBookRanking(`
      Bloodstone: A Novel : Shamit Bagchi
      Best Sellers Rank: #18,421 in Books
      #13 in Hard Science Fiction
    `),
    { status: "ranked", rank: 13 },
  );
});

test("supports commas and flexible whitespace in the displayed rank", () => {
  deepStrictEqual(
    extractBookRanking(`
      Bloodstone: A Novel
      Best Sellers Rank:
      #1,234
      in
      Hard Science Fiction
    `),
    { status: "ranked", rank: 1234 },
  );
});

test("records when Amazon provides rankings but not the target category", () => {
  deepStrictEqual(
    extractBookRanking(`
      Bloodstone: A Novel
      Best Sellers Rank: #18,421 in Books
      #92 in General Science Fiction
    `),
    { status: "not_listed", rank: null },
  );
});

test("extracts Bloodstone's position from the bestseller category page", () => {
  deepStrictEqual(
    extractBookRanking(`
      Amazon Best Sellers
      Best Sellers in Hard Science Fiction
      #12 Acts of God
      #13 Bloodstone: A Novel by Shamit Bagchi
      #14 Dune Messiah
    `),
    { status: "ranked", rank: 13 },
  );
});

test("extracts Bloodstone's rank from the second bestseller page", () => {
  deepStrictEqual(
    extractBookRanking(`
      Amazon Best Sellers
      Best Sellers in Hard Science Fiction
      #70 The Plaque
      #71 Bloodstone: A Novel
      Shamit Bagchi
      #72 For We Are Many
    `),
    { status: "ranked", rank: 71 },
  );
});

test("records when Bloodstone is absent from the loaded bestseller category", () => {
  deepStrictEqual(
    extractBookRanking(`
      Amazon Best Sellers
      Best Sellers in Hard Science Fiction
      #1 Project Hail Mary
      #2 The Three-Body Problem
    `),
    { status: "not_listed", rank: null },
  );
});

test("reads a rank beyond the visible category pages from product details", () => {
  deepStrictEqual(
    extractBookRanking(`
      Bloodstone: A Novel : Shamit Bagchi
      Best Sellers Rank: #98,953 in Books (See Top 100 in Books)
      #128 in Hard Science Fiction (Books)
    `),
    { status: "ranked", rank: 128 },
  );
});

test("rejects CAPTCHA and incomplete product pages", () => {
  throws(
    () =>
      extractBookRanking(
        "To discuss automated access to Amazon data, enter the characters you see below.",
      ),
    /blocked automated access/i,
  );
  throws(
    () =>
      extractBookRanking(
        "Click the button below to continue shopping. Continue shopping. © Amazon.in",
      ),
    /blocked automated access/i,
  );
  throws(
    () => extractBookRanking("#13 in Hard Science Fiction Best Sellers Rank: #1 in Books"),
    /Bloodstone product details/i,
  );
  throws(() => extractBookRanking("Amazon.in"), /Hard Science Fiction bestseller list/i);
});
