import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright";

export const CATEGORY_URL =
  "https://www.amazon.in/gp/bestsellers/books/202413285031/ref=pd_zg_hrsr_books";
export const CATEGORY_PAGE_URLS = [
  CATEGORY_URL,
  "https://www.amazon.in/gp/bestsellers/books/202413285031/ref=zg_bs_pg_2_books?ie=UTF8&pg=2",
];
export const RANKING_FILE_URL = new URL("../src/lib/book-ranking.ts", import.meta.url);

export function extractBookRanking(text) {
  const normalized = text
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (
    /automated access to Amazon data/i.test(normalized) ||
    /enter the characters you see below/i.test(normalized) ||
    /Click the button below to continue shopping/i.test(normalized) ||
    /\bvalidateCaptcha\b/i.test(normalized)
  ) {
    throw new Error("Amazon blocked automated access with a CAPTCHA.");
  }

  const productRankMatches = [
    ...normalized.matchAll(/#\s*([\d,]+)\s+in\s+Hard Science Fiction\b/gi),
  ];
  const productRanks = [
    ...new Set(productRankMatches.map((match) => Number(match[1].replaceAll(",", "")))),
  ];
  const titleMatch = /Bloodstone:\s*A Novel/i.exec(normalized);

  if (productRanks.length > 0 && !titleMatch) {
    throw new Error("Amazon did not return the Bloodstone product details.");
  }

  if (productRanks.length > 1) {
    throw new Error(
      `Amazon returned conflicting Hard Science Fiction ranks: ${productRanks.join(", ")}.`,
    );
  }

  if (productRanks.length === 1) {
    return { status: "ranked", rank: productRanks[0] };
  }

  const categoryRankMatch = /#\s*([\d,]+)\s+Bloodstone:\s*A Novel/i.exec(normalized);

  if (categoryRankMatch) {
    return { status: "ranked", rank: Number(categoryRankMatch[1].replaceAll(",", "")) };
  }

  if (titleMatch) {
    if (/Best Sellers Rank/i.test(normalized) && /#\s*[\d,]+\s+in\s+/i.test(normalized)) {
      return { status: "not_listed", rank: null };
    }

    throw new Error("Amazon returned Bloodstone without a readable category rank.");
  }

  if (
    /Hard Science Fiction/i.test(normalized) &&
    /Best Sellers/i.test(normalized) &&
    /#\s*[\d,]+\b/i.test(normalized)
  ) {
    return { status: "not_listed", rank: null };
  }

  throw new Error("Amazon did not return the Hard Science Fiction bestseller list.");
}

function formatIndiaDate(date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

export function createRankingModule(observation, observedAt = new Date()) {
  const ranking = {
    status: observation.status,
    rank: observation.rank,
    date: formatIndiaDate(observedAt),
    observedAt: observedAt.toISOString(),
    category: "Hard Science Fiction Bestsellers",
    market: "Amazon India",
    sourceUrl: CATEGORY_URL,
  };

  return `export type BookRankingStatus = "ranked" | "not_listed";\n
export const rankingAnnouncement = {
  rank: 13,
  date: "10 October 2026",
} as const;\n
export const latestBookRanking: {
  status: BookRankingStatus;
  rank: number | null;
  date: string;
  observedAt: string;
  category: string;
  market: string;
  sourceUrl: string;
} = ${JSON.stringify(ranking, null, 2)};\n`;
}

async function readAmazonPages(urls) {
  const browser = await chromium.launch({ headless: true });

  try {
    const context = await browser.newContext({
      locale: "en-IN",
      timezoneId: "Asia/Kolkata",
      viewport: { width: 1440, height: 1000 },
    });
    const pageTexts = [];

    for (const url of urls) {
      const page = await context.newPage();
      const response = await page.goto(url, {
        waitUntil: "domcontentloaded",
        timeout: 45_000,
      });

      if (!response?.ok()) {
        throw new Error(`Amazon returned HTTP ${response?.status() ?? "unknown"}.`);
      }

      await page.waitForTimeout(2_500);
      await page
        .locator("body")
        .evaluate((body) => window.scrollTo({ top: body.scrollHeight, behavior: "instant" }));
      await page.waitForTimeout(1_000);
      pageTexts.push(await page.locator("body").innerText());
      await page.close();
    }

    return pageTexts;
  } finally {
    await browser.close();
  }
}

async function main() {
  const observations = (await readAmazonPages(CATEGORY_PAGE_URLS)).map(extractBookRanking);
  const rankedObservations = observations.filter((observation) => observation.status === "ranked");

  if (rankedObservations.length > 1) {
    const ranks = new Set(rankedObservations.map((observation) => observation.rank));

    if (ranks.size > 1) {
      throw new Error(
        `Amazon returned conflicting Bloodstone ranks across category pages: ${[...ranks].join(", ")}.`,
      );
    }
  }

  const observation = rankedObservations[0] ?? { status: "not_listed", rank: null };
  const path = fileURLToPath(RANKING_FILE_URL);
  const nextModule = createRankingModule(observation);
  const currentModule = await readFile(path, "utf8");

  if (currentModule === nextModule) {
    console.log("Amazon ranking data is already current.");
    return;
  }

  await writeFile(path, nextModule);
  console.log(
    observation.status === "ranked"
      ? `Updated Bloodstone's Hard Science Fiction rank to #${observation.rank}.`
      : "Updated Bloodstone's status: not listed in Hard Science Fiction.",
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
