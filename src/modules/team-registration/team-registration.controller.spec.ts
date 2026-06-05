import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { RegistrationStatus } from './enums/registration-status.enum';
import { TeamRegistrationController } from './team-registration.controller';
import { TeamRegistrationService } from './team-registration.service';

describe('TeamRegistrationController', () => {
  let controller: TeamRegistrationController;
  let teamRegistrationService: {
    registerTeamForTournamentAsCoach: jest.Mock;
    getMyRegistrationsAsCoach: jest.Mock;
    getTournamentRegistrationsAsOrganizer: jest.Mock;
    approveRegistrationAsOrganizer: jest.Mock;
    rejectRegistrationAsOrganizer: jest.Mock;
  };

  const userId = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';
  const tournamentId = 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22';
  const registrationId = 'c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a33';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TeamRegistrationController],
      providers: [
        {
          provide: JwtService,
          useValue: { verify: jest.fn() },
        },
        {
          provide: TeamRegistrationService,
          useValue: {
            registerTeamForTournamentAsCoach: jest.fn(),
            getMyRegistrationsAsCoach: jest.fn().mockResolvedValue([]),
            getTournamentRegistrationsAsOrganizer: jest.fn().mockResolvedValue([]),
            approveRegistrationAsOrganizer: jest.fn(),
            rejectRegistrationAsOrganizer: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<TeamRegistrationController>(
      TeamRegistrationController,
    );
    teamRegistrationService = module.get(TeamRegistrationService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('registers team for tournament as coach', async () => {
    const expected = {
      id: registrationId,
      teamId: 'team-id',
      tournamentId,
      status: RegistrationStatus.PENDING,
    };
    teamRegistrationService.registerTeamForTournamentAsCoach.mockResolvedValue(
      expected,
    );

    const result = await controller.registerTeamForTournamentAsCoach(
      userId,
      tournamentId,
    );

    expect(
      teamRegistrationService.registerTeamForTournamentAsCoach,
    ).toHaveBeenCalledWith(userId, tournamentId);
    expect(result).toEqual(expected);
  });

  it('gets my registrations as coach', async () => {
    await controller.getMyRegistrationsAsCoach(
      userId,
      RegistrationStatus.PENDING,
    );

    expect(teamRegistrationService.getMyRegistrationsAsCoach).toHaveBeenCalledWith(
      userId,
      RegistrationStatus.PENDING,
    );
  });

  it('gets tournament registrations as organizer', async () => {
    await controller.getTournamentRegistrationsAsOrganizer(
      userId,
      tournamentId,
      undefined,
    );

    expect(
      teamRegistrationService.getTournamentRegistrationsAsOrganizer,
    ).toHaveBeenCalledWith(userId, tournamentId, undefined);
  });
});
