export type PlayerTeamStatsRow = {
  readonly matchesPlayed: number;
  readonly totalGoals: number;
  readonly totalAssists: number;
  readonly mvpCount: number;
  readonly averageRating: number | null;
  readonly bestRating: number | null;
};

export type PlayerMediaCardTeamRow = {
  readonly teamId: string;
  readonly teamName: string;
  readonly primaryColor: string | null;
  readonly secondaryColor: string | null;
  readonly accentColor: string | null;
  readonly matchesPlayed: number;
};
