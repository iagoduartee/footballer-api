import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { MatchPlayerStatRepository } from '../../match-player-stats/repositories/match-player-stat.repository';
import { ListPlayerMatchHistoryQueryDto } from '../dto/list-player-match-history-query.dto';
import { ListPlayerMatchHistoryResponseDto } from '../dto/list-player-match-history-response.dto';
import { PLAYER_MATCH_HISTORY_DEFAULT_LIMIT } from '../constants/player-profile.constants';
import { mapMatchPlayerStatToProfileMatchHistoryItemDto } from '../mappers/map-match-player-stat-to-profile-match-history-item.mapper';
import { PlayerProfileRepository } from '../repositories/player-profile.repository';
import {
  buildMatchHistoryCursor,
  parseMatchHistoryCursor,
} from '../utils/parse-match-history-cursor';

@Injectable()
export class ListPlayerMatchHistoryUseCase {
  constructor(
    private readonly playerProfileRepository: PlayerProfileRepository,
    private readonly matchPlayerStatRepository: MatchPlayerStatRepository,
  ) {}

  async executeByUserId(
    userId: string,
    query: ListPlayerMatchHistoryQueryDto,
  ): Promise<ListPlayerMatchHistoryResponseDto> {
    const player = await this.playerProfileRepository.findByUserId(userId);
    if (!player) {
      throw new NotFoundException('Player profile not found');
    }
    return this.execute(player.id, query);
  }

  async execute(
    playerProfileId: string,
    query: ListPlayerMatchHistoryQueryDto,
  ): Promise<ListPlayerMatchHistoryResponseDto> {
    const player = await this.playerProfileRepository.findById(playerProfileId);
    if (!player) {
      throw new NotFoundException('Player profile not found');
    }

    const limit = query.limit ?? PLAYER_MATCH_HISTORY_DEFAULT_LIMIT;
    const parsedCursor = parseMatchHistoryCursor(query.cursor);
    if (query.cursor && !parsedCursor) {
      throw new BadRequestException('Invalid match history cursor');
    }

    const rows =
      await this.matchPlayerStatRepository.listFinishedByPlayerIdWhereDidPlayPage(
        {
          playerId: playerProfileId,
          limit: limit + 1,
          cursorMatchDate: parsedCursor?.matchDate ?? null,
          cursorId: parsedCursor?.id ?? null,
        },
      );

    const hasMore = rows.length > limit;
    const pageItems = hasMore ? rows.slice(0, limit) : rows;
    const response = new ListPlayerMatchHistoryResponseDto();
    response.items = pageItems.map((stat) =>
      mapMatchPlayerStatToProfileMatchHistoryItemDto(stat),
    );
    const lastItem = pageItems.at(-1);
    response.nextCursor =
      hasMore && lastItem
        ? buildMatchHistoryCursor({
            matchDate: lastItem.match.matchDate,
            id: lastItem.id,
          })
        : null;
    return response;
  }
}
