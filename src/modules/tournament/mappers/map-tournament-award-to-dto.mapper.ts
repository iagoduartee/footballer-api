import { TournamentAwardDto } from '../dto/tournament-award.dto';
import { TournamentAward } from '../entities/tournament-award.entity';
import { TournamentAwardType } from '../enums/tournament-award-type.enum';

export function mapTournamentAwardToDto(
  award: TournamentAward,
  input: {
    teamId: string;
    teamName: string;
    statValue: number | null;
  },
): TournamentAwardDto {
  const dto = new TournamentAwardDto();
  dto.id = award.id;
  dto.type = award.type;
  dto.playerId = award.player.id;
  dto.playerName = award.player.user.name;
  dto.teamId = input.teamId;
  dto.teamName = input.teamName;
  dto.statValue = input.statValue;
  dto.tournamentId = award.tournament.id;
  dto.tournamentName = award.tournament.name;
  dto.createdAt = award.createdAt.toISOString();
  return dto;
}

export function resolveTournamentAwardStatValue(
  type: TournamentAwardType,
  statValues: Record<TournamentAwardType, number | null>,
): number | null {
  return statValues[type] ?? null;
}
