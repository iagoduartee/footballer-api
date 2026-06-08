import { TournamentRankingRow } from '../../match-player-stats/types/tournament-ranking-row.type';
import { TournamentRankingEntryDto } from '../dto/tournament-ranking-entry.dto';

export function mapTournamentRankingRowToDto(
  row: TournamentRankingRow,
): TournamentRankingEntryDto {
  const dto = new TournamentRankingEntryDto();
  dto.playerId = row.playerId;
  dto.playerName = row.playerName;
  dto.position = row.position;
  dto.teamId = row.teamId;
  dto.teamName = row.teamName;
  dto.value = row.value;
  return dto;
}
