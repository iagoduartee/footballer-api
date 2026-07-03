export class MediaCardTeamBrandingDto {
  id: string;
  name: string;
  primaryColor: string | null;
  secondaryColor: string | null;
  accentColor: string | null;
}

export class MediaCardTeamSummaryDto {
  id: string;
  name: string;
  primaryColor: string | null;
  secondaryColor: string | null;
  accentColor: string | null;
  matchesPlayed: number;
}

export class MediaCardTeamPerformanceStatsDto {
  matchesPlayed: number;
  totalGoals: number;
  totalAssists: number;
  averageRating: number | null;
  bestRating: number | null;
  mvpCount: number;
}

export class MediaCardTeamPerformanceDto {
  playerName: string;
  playerPosition: string | null;
  team: MediaCardTeamBrandingDto;
  stats: MediaCardTeamPerformanceStatsDto;
}
