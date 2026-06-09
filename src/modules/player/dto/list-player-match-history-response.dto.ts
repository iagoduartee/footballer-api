import { PlayerProfileMatchHistoryItemDto } from './player-profile-match-history-item.dto';

export class ListPlayerMatchHistoryResponseDto {
  items: PlayerProfileMatchHistoryItemDto[];
  nextCursor: string | null;
}
