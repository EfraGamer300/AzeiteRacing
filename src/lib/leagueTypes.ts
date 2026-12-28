export interface LeagueSummary {
  id: number;
  name: string;
  slug: string;
  role: "owner" | "admin" | "member";
  memberCount: number;
  inviteCode?: string;
  createdAt: string;
}
