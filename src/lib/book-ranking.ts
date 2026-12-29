export type BookRankingStatus = "ranked" | "not_listed";

export const rankingAnnouncement = {
  rank: 13,
  date: "10 October 2026",
} as const;

export const latestBookRanking: {
  status: BookRankingStatus;
  rank: number | null;
  date: string;
  observedAt: string;
  category: string;
  market: string;
  sourceUrl: string;
} = {
  status: "ranked",
  rank: 128,
  date: "13 December 2026",
  observedAt: "2026-12-13T10:35:55.018Z",
  category: "Hard Science Fiction Bestsellers",
  market: "Amazon India",
  sourceUrl: "https://www.amazon.in/gp/bestsellers/books/202413285031/ref=pd_zg_hrsr_books",
};
