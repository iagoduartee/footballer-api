import { BadRequestException } from '@nestjs/common';
import { FinalizeMatchPlayerStatDto } from '../../match/dto/finalize-match-player-stat.dto';
import { FinalizeMatchEventDto } from '../dto/finalize-match-event.dto';
import { MatchEventType } from '../enums/match-event-type.enum';
import { computeEventStatTotals } from './compute-event-stat-totals';

type ValidatePlayerStatsMatchEventsParams = {
  readonly playerStats: readonly FinalizeMatchPlayerStatDto[];
  readonly events: readonly FinalizeMatchEventDto[];
  readonly teamAId: string;
  readonly teamBId: string;
  readonly rosterPlayerIds: ReadonlySet<string>;
};

export function validatePlayerStatsMatchEvents(
  params: ValidatePlayerStatsMatchEventsParams,
): void {
  if (params.events.length === 0) {
    return;
  }
  assertEventsAreValid(params);
  const expectedTotals = computeEventStatTotals(params.events);
  for (const playerStat of params.playerStats) {
    const expected = expectedTotals.get(playerStat.playerId) ?? {
      goals: 0,
      assists: 0,
      yellowCards: 0,
      redCards: 0,
    };
    const actualGoals = playerStat.didPlay ? playerStat.goals : 0;
    const actualAssists = playerStat.didPlay ? playerStat.assists : 0;
    const actualYellowCards = playerStat.didPlay ? playerStat.yellowCards : 0;
    const actualRedCards = playerStat.didPlay ? playerStat.redCards : 0;
    if (
      actualGoals !== expected.goals ||
      actualAssists !== expected.assists ||
      actualYellowCards !== expected.yellowCards ||
      actualRedCards !== expected.redCards
    ) {
      throw new BadRequestException(
        `Player stats do not match registered events for player ${playerStat.playerId}`,
      );
    }
  }
  for (const [playerId, expected] of expectedTotals.entries()) {
    const playerStat = params.playerStats.find((stat) => stat.playerId === playerId);
    if (!playerStat || !playerStat.didPlay) {
      throw new BadRequestException(
        `Event references player ${playerId} who is not marked as having played`,
      );
    }
    if (
      playerStat.goals !== expected.goals ||
      playerStat.assists !== expected.assists ||
      playerStat.yellowCards !== expected.yellowCards ||
      playerStat.redCards !== expected.redCards
    ) {
      throw new BadRequestException(
        `Player stats do not match registered events for player ${playerId}`,
      );
    }
  }
}

function assertEventsAreValid(
  params: ValidatePlayerStatsMatchEventsParams,
): void {
  const teamIds = new Set([params.teamAId, params.teamBId]);
  for (const event of params.events) {
    if (!teamIds.has(event.teamId)) {
      throw new BadRequestException(
        `Event team ${event.teamId} does not belong to this match`,
      );
    }
    if (!params.rosterPlayerIds.has(event.playerId)) {
      throw new BadRequestException(
        `Event player ${event.playerId} does not belong to this match`,
      );
    }
    if (event.type === MatchEventType.GOAL && event.relatedPlayerId) {
      if (event.relatedPlayerId === event.playerId) {
        throw new BadRequestException('A goal scorer cannot assist their own goal');
      }
      if (!params.rosterPlayerIds.has(event.relatedPlayerId)) {
        throw new BadRequestException(
          `Assist player ${event.relatedPlayerId} does not belong to this match`,
        );
      }
    }
    if (
      event.type !== MatchEventType.GOAL &&
      event.relatedPlayerId != null &&
      event.relatedPlayerId !== undefined
    ) {
      throw new BadRequestException(
        'Only goal events can include a related player',
      );
    }
  }
}
