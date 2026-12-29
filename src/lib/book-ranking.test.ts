import { test } from "node:test";
import { deepStrictEqual } from "node:assert";
import { latestBookRanking, rankingAnnouncement } from "./book-ranking.ts";

test("10 October 2026 announcement records Bloodstone at #13 in bestsellers", () => {
  deepStrictEqual(rankingAnnouncement, {
    rank: 13,
    date: "10 October 2026",
  });
});

test("automated check stores the latest observed Bloodstone rank", () => {
  deepStrictEqual(latestBookRanking, {
    status: "ranked",
    rank: 71,
    date: "29 December 2026",
    observedAt: "2026-12-29T11:05:08.513Z",
    category: "Hard Science Fiction Bestsellers",
    market: "Amazon India",
    sourceUrl: "https://www.amazon.in/gp/bestsellers/books/202413285031/ref=pd_zg_hrsr_books",
  });
});
