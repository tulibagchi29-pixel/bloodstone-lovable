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
  "status": "not_listed",
  "rank": null,
  "date": "2 January 2027",
  "observedAt": "2027-01-01T21:46:18.032Z",
  "category": "Hard Science Fiction Bestsellers",
  "market": "Amazon India",
  "sourceUrl": "https://www.amazon.in/gp/bestsellers/books/202413285031/ref=pd_zg_hrsr_books"
};
