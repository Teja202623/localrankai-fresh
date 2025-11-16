export interface RankingRecord {
  keyword: string;
  rank: number;
  url: string;
  search_location: number;
  device: string;
  date: string;
}

export interface RankingQueryParams {
  keyword: string;
  location_code: number;
  device: "desktop" | "mobile";
}
