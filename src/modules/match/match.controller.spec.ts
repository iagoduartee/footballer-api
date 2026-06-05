import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { MatchStatus } from './enums/match-status.enum';
import { MatchController } from './match.controller';
import { MatchService } from './match.service';

describe('MatchController', () => {
  let controller: MatchController;
  let matchService: {
    findById: jest.Mock;
    getPageDetail: jest.Mock;
    scheduleTournamentMatchAsOrganizer: jest.Mock;
    getFinalizationContextAsOrganizer: jest.Mock;
    finalizeAsOrganizer: jest.Mock;
  };

  const userId = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';
  const tournamentId = 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22';

  beforeEach(async () => {
    matchService = {
      findById: jest.fn(),
      getPageDetail: jest.fn(),
      scheduleTournamentMatchAsOrganizer: jest.fn(),
      getFinalizationContextAsOrganizer: jest.fn(),
      finalizeAsOrganizer: jest.fn(),
    };
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MatchController],
      providers: [
        {
          provide: JwtService,
          useValue: { verify: jest.fn() },
        },
        {
          provide: MatchService,
          useValue: matchService,
        },
      ],
    }).compile();

    controller = module.get<MatchController>(MatchController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('gets page detail with optional user id', async () => {
    const matchId = 'd1eebc99-9c0b-4ef8-bb6d-6bb9bd380a44';
    const expected = {
      match: { id: matchId },
      mvp: null,
      teamA: { players: [] },
      teamB: { players: [] },
      myPlayer: null,
    };
    matchService.getPageDetail.mockResolvedValue(expected);

    const result = await controller.getPageDetail(matchId, userId);

    expect(matchService.getPageDetail).toHaveBeenCalledWith(matchId, userId);
    expect(result).toEqual(expected);
  });

  it('schedules tournament match as organizer', async () => {
    const body = {
      teamAId: 'team-a-id',
      teamBId: 'team-b-id',
    };
    const expected = {
      id: 'match-id',
      tournamentId,
      teamAId: body.teamAId,
      teamBId: body.teamBId,
      matchDate: null,
      location: null,
      teamAScore: null,
      teamBScore: null,
      status: MatchStatus.CREATED,
    };
    matchService.scheduleTournamentMatchAsOrganizer.mockResolvedValue(expected);

    const result = await controller.scheduleTournamentMatchAsOrganizer(
      userId,
      tournamentId,
      body,
    );

    expect(matchService.scheduleTournamentMatchAsOrganizer).toHaveBeenCalledWith(
      userId,
      tournamentId,
      body,
    );
    expect(result).toEqual(expected);
  });

  it('gets finalization context as organizer', async () => {
    const expected = {
      match: { id: 'match-id' },
      teamA: { id: 'team-a-id', players: [] },
      teamB: { id: 'team-b-id', players: [] },
    };
    matchService.getFinalizationContextAsOrganizer.mockResolvedValue(expected);

    const result = await controller.getFinalizationContextAsOrganizer(
      userId,
      'd1eebc99-9c0b-4ef8-bb6d-6bb9bd380a44',
    );

    expect(matchService.getFinalizationContextAsOrganizer).toHaveBeenCalledWith(
      userId,
      'd1eebc99-9c0b-4ef8-bb6d-6bb9bd380a44',
    );
    expect(result).toEqual(expected);
  });

  it('finalizes match as organizer', async () => {
    const matchId = 'd1eebc99-9c0b-4ef8-bb6d-6bb9bd380a44';
    const body = {
      teamAScore: 2,
      teamBScore: 1,
      playerStats: [
        {
          playerId: 'f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a55',
          didPlay: true,
          goals: 1,
          assists: 1,
          yellowCards: 0,
          redCards: 0,
          isMvp: true,
        },
      ],
    };
    const expected = {
      id: 'match-id',
      tournamentId,
      teamAId: 'team-a-id',
      teamBId: 'team-b-id',
      matchDate: null,
      location: null,
      teamAScore: 2,
      teamBScore: 1,
      status: MatchStatus.FINISHED,
    };
    matchService.finalizeAsOrganizer.mockResolvedValue(expected);

    const result = await controller.finalizeAsOrganizer(userId, matchId, body);

    expect(matchService.finalizeAsOrganizer).toHaveBeenCalledWith(
      userId,
      matchId,
      body,
    );
    expect(result).toEqual(expected);
  });
});
