import { MatchEventSummaryDto } from '../dto/match-event-summary.dto';
import { MatchEvent } from '../entities/match-event.entity';

export function mapMatchEventToSummaryDto(event: MatchEvent): MatchEventSummaryDto {
  const dto = new MatchEventSummaryDto();
  dto.id = event.id;
  dto.type = event.type;
  dto.teamId = event.team.id;
  dto.playerId = event.player.id;
  dto.playerName = event.player.user.name;
  dto.minute = event.minute;
  dto.relatedPlayerId = event.relatedPlayer?.id ?? null;
  dto.relatedPlayerName = event.relatedPlayer?.user.name ?? null;
  return dto;
}
