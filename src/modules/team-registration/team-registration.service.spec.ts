import { Test, TestingModule } from '@nestjs/testing';
import { RegistrationStatus } from './enums/registration-status.enum';
import { TeamRegistrationService } from './team-registration.service';
import { ApproveTeamRegistrationUseCase } from './use-cases/approve-team-registration.usecase';
import { CreateTeamRegistrationAsCoachUseCase } from './use-cases/create-team-registration-as-coach.usecase';
import { GetMyTeamRegistrationsAsCoachUseCase } from './use-cases/get-my-team-registrations-as-coach.usecase';
import { GetTournamentTeamRegistrationsAsOrganizerUseCase } from './use-cases/get-tournament-team-registrations-as-organizer.usecase';
import { RejectTeamRegistrationUseCase } from './use-cases/reject-team-registration.usecase';

describe('TeamRegistrationService', () => {
  let service: TeamRegistrationService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TeamRegistrationService,
        {
          provide: CreateTeamRegistrationAsCoachUseCase,
          useValue: { executeByUserId: jest.fn() },
        },
        {
          provide: GetMyTeamRegistrationsAsCoachUseCase,
          useValue: { executeByUserId: jest.fn() },
        },
        {
          provide: GetTournamentTeamRegistrationsAsOrganizerUseCase,
          useValue: { executeByUserId: jest.fn() },
        },
        {
          provide: ApproveTeamRegistrationUseCase,
          useValue: { executeByUserId: jest.fn() },
        },
        {
          provide: RejectTeamRegistrationUseCase,
          useValue: { executeByUserId: jest.fn() },
        },
      ],
    }).compile();

    service = module.get<TeamRegistrationService>(TeamRegistrationService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('delegates register to create as coach use case', async () => {
    const createAsCoach = service['createTeamRegistrationAsCoachUseCase'] as {
      executeByUserId: jest.Mock;
    };
    createAsCoach.executeByUserId.mockResolvedValue({
      id: 'registration-id',
      status: RegistrationStatus.PENDING,
    });

    const result = await service.registerTeamForTournamentAsCoach(
      'user-id',
      'tournament-id',
    );

    expect(createAsCoach.executeByUserId).toHaveBeenCalledWith(
      'user-id',
      'tournament-id',
    );
    expect(result.id).toBe('registration-id');
  });
});
