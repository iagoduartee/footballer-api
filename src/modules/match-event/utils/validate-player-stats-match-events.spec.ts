import { BadRequestException } from '@nestjs/common';
import { FinalizeMatchPlayerStatDto } from '../../match/dto/finalize-match-player-stat.dto';
import { FinalizeMatchEventDto } from '../dto/finalize-match-event.dto';
import { MatchEventType } from '../enums/match-event-type.enum';
import { validatePlayerStatsMatchEvents } from './validate-player-stats-match-events';

describe('validatePlayerStatsMatchEvents', () => {
  it('skips validation when events are empty', () => {
    expect(() =>
      validatePlayerStatsMatchEvents({
        playerStats: [createPlayerStat('player-a-id', { goals: 3 })],
        events: [],
        teamAId: 'team-a-id',
        teamBId: 'team-b-id',
        rosterPlayerIds: new Set(['player-a-id']),
      }),
    ).not.toThrow();
  });

  it('accepts matching player stats and events', () => {
    expect(() =>
      validatePlayerStatsMatchEvents({
        playerStats: [
          createPlayerStat('player-a-id', { goals: 1, isMvp: true }),
          createPlayerStat('player-b-id', { assists: 1 }),
        ],
        events: [
          createEvent({
            type: MatchEventType.GOAL,
            playerId: 'player-a-id',
            relatedPlayerId: 'player-b-id',
            minute: 12,
          }),
        ],
        teamAId: 'team-a-id',
        teamBId: 'team-b-id',
        rosterPlayerIds: new Set(['player-a-id', 'player-b-id']),
      }),
    ).not.toThrow();
  });

  it('throws when player stats do not match events', () => {
    expect(() =>
      validatePlayerStatsMatchEvents({
        playerStats: [createPlayerStat('player-a-id', { goals: 2 })],
        events: [
          createEvent({
            type: MatchEventType.GOAL,
            playerId: 'player-a-id',
            minute: 12,
          }),
        ],
        teamAId: 'team-a-id',
        teamBId: 'team-b-id',
        rosterPlayerIds: new Set(['player-a-id']),
      }),
    ).toThrow(BadRequestException);
  });

  it('throws when event references a player who did not play', () => {
    expect(() =>
      validatePlayerStatsMatchEvents({
        playerStats: [
          createPlayerStat('player-a-id', { goals: 1 }),
          createPlayerStat('player-b-id', { assists: 1, didPlay: false }),
        ],
        events: [
          createEvent({
            type: MatchEventType.GOAL,
            playerId: 'player-a-id',
            relatedPlayerId: 'player-b-id',
            minute: 12,
          }),
        ],
        teamAId: 'team-a-id',
        teamBId: 'team-b-id',
        rosterPlayerIds: new Set(['player-a-id', 'player-b-id']),
      }),
    ).toThrow(BadRequestException);
  });
});

function createPlayerStat(
  playerId: string,
  overrides: Partial<FinalizeMatchPlayerStatDto> = {},
): FinalizeMatchPlayerStatDto {
  return {
    playerId,
    didPlay: true,
    goals: 0,
    assists: 0,
    yellowCards: 0,
    redCards: 0,
    isMvp: false,
    ...overrides,
  };
}

function createEvent(
  overrides: Partial<FinalizeMatchEventDto> = {},
): FinalizeMatchEventDto {
  return {
    type: MatchEventType.GOAL,
    teamId: 'team-a-id',
    playerId: 'player-a-id',
    minute: 10,
    ...overrides,
  };
}
