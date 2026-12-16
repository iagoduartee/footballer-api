import { Test, TestingModule } from '@nestjs/testing';
import { MatchStatus } from './enums/match-status.enum';
import { MatchService } from './match.service';
import { CreateTournamentMatchAsOrganizerUseCase } from './use-cases/create-tournament-match-as-organizer.usecase';
import { FinalizeMatchAsOrganizerUseCase } from './use-cases/finalize-match-as-organizer.usecase';
import { FindMatchByIdUseCase } from './use-cases/find-match-by-id.usecase';
import { GetMatchFinalizationContextAsOrganizerUseCase } from './use-cases/get-match-finalization-context-as-organizer.usecase';
import { CancelMatchAsOrganizerUseCase } from './use-cases/cancel-match-as-organizer.usecase';
import { GetMatchPageDetailUseCase } from './use-cases/get-match-page-detail.usecase';
import { GetTeamMatchesUseCase } from './use-cases/get-team-matches.usecase';
import { UpdateMatchScheduleAsOrganizerUseCase } from './use-cases/update-match-schedule-as-organizer.usecase';

describe('MatchService', () => {
  let service: MatchService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MatchService,
        {
          provide: FindMatchByIdUseCase,
          useValue: { execute: jest.fn() },
        },
        {
          provide: CreateTournamentMatchAsOrganizerUseCase,
          useValue: { executeByUserId: jest.fn() },
        },
        {
          provide: GetMatchFinalizationContextAsOrganizerUseCase,
          useValue: { executeByUserId: jest.fn() },
        },
        {
          provide: FinalizeMatchAsOrganizerUseCase,
          useValue: { executeByUserId: jest.fn() },
        },
        {
          provide: GetMatchPageDetailUseCase,
          useValue: { execute: jest.fn() },
        },
        {
          provide: CancelMatchAsOrganizerUseCase,
          useValue: { executeByUserId: jest.fn() },
        },
        {
          provide: UpdateMatchScheduleAsOrganizerUseCase,
          useValue: { executeByUserId: jest.fn() },
        },
        {
          provide: GetTeamMatchesUseCase,
          useValue: { execute: jest.fn() },
        },
      ],
    }).compile();

    service = module.get<MatchService>(MatchService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('delegates schedule to create tournament match as organizer use case', async () => {
    const createUseCase = service[
      'createTournamentMatchAsOrganizerUseCase'
    ] as { executeByUserId: jest.Mock };
    createUseCase.executeByUserId.mockResolvedValue({
      id: 'match-id',
      status: MatchStatus.CREATED,
    });

    const result = await service.scheduleTournamentMatchAsOrganizer(
      'user-id',
      'tournament-id',
      { teamAId: 'team-a-id', teamBId: 'team-b-id' },
    );

    expect(createUseCase.executeByUserId).toHaveBeenCalledWith(
      'user-id',
      'tournament-id',
      { teamAId: 'team-a-id', teamBId: 'team-b-id' },
    );
    expect(result.id).toBe('match-id');
  });

  it('delegates finalization context to organizer use case', async () => {
    const finalizationUseCase = service[
      'getMatchFinalizationContextAsOrganizerUseCase'
    ] as { executeByUserId: jest.Mock };
    finalizationUseCase.executeByUserId.mockResolvedValue({
      match: { id: 'match-id' },
      teamA: { id: 'team-a-id', players: [] },
      teamB: { id: 'team-b-id', players: [] },
    });

    const result = await service.getFinalizationContextAsOrganizer(
      'user-id',
      'match-id',
    );

    expect(finalizationUseCase.executeByUserId).toHaveBeenCalledWith(
      'user-id',
      'match-id',
    );
    expect(result.match.id).toBe('match-id');
  });

  it('delegates match finalization to organizer use case', async () => {
    const finalizeUseCase = service['finalizeMatchAsOrganizerUseCase'] as {
      executeByUserId: jest.Mock;
    };
    finalizeUseCase.executeByUserId.mockResolvedValue({
      id: 'match-id',
      status: MatchStatus.FINISHED,
    });
    const input = {
      teamAScore: 2,
      teamBScore: 1,
      playerStats: [
        {
          playerId: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
          didPlay: true,
          goals: 1,
          assists: 0,
          yellowCards: 0,
          redCards: 0,
          isMvp: true,
        },
      ],
    };

    const result = await service.finalizeAsOrganizer('user-id', 'match-id', input);

    expect(finalizeUseCase.executeByUserId).toHaveBeenCalledWith(
      'user-id',
      'match-id',
      input,
    );
    expect(result.status).toBe(MatchStatus.FINISHED);
  });

  it('delegates page detail to get match page detail use case', async () => {
    const pageDetailUseCase = service['getMatchPageDetailUseCase'] as {
      execute: jest.Mock;
    };
    pageDetailUseCase.execute.mockResolvedValue({
      match: { id: 'match-id' },
      mvp: null,
      teamA: { players: [] },
      teamB: { players: [] },
      myPlayer: null,
    });

    const result = await service.getPageDetail('match-id', 'user-id');

    expect(pageDetailUseCase.execute).toHaveBeenCalledWith('match-id', 'user-id');
    expect(result.match.id).toBe('match-id');
  });
});
