export interface CreatorStat {
  readonly id: string;
  readonly numericValue: number;
  readonly label: string;
  readonly displayText: string;
}

export const CREATOR_STATS: readonly CreatorStat[] = [
  {
    id: "followers",
    numericValue: 141,
    label: "Followers",
    displayText: "141"
  },
  {
    id: "posts",
    numericValue: 12,
    label: "Posts",
    displayText: "12"
  },
  {
    id: "views",
    numericValue: 2436,
    label: "Avg. views",
    displayText: "2.4K"
  }
];
