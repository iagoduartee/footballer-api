import { CoachProfileRepository } from '../../coach/repositories/coach-profile.repository';
import { CompetitionOrganizerRepository } from '../../competition-organizer/repositories/competition-organizer.repository';
import { PlayerProfileRepository } from '../../player/repositories/player-profile.repository';
import { GetUserLinkedProfilesUseCase } from './get-user-linked-profiles.usecase';

describe('GetUserLinkedProfilesUseCase', () => {
  let useCase: GetUserLinkedProfilesUseCase;

  const playerProfileRepositoryMock = {
    findByUserId: jest.fn(),
  };
  const playerProfileRepository =
    playerProfileRepositoryMock as unknown as PlayerProfileRepository;

  const coachProfileRepositoryMock = {
    findByUserId: jest.fn(),
  };
  const coachProfileRepository =
    coachProfileRepositoryMock as unknown as CoachProfileRepository;

  const competitionOrganizerRepositoryMock = {
    findByOwnerUserId: jest.fn(),
  };
  const competitionOrganizerRepository =
    competitionOrganizerRepositoryMock as unknown as CompetitionOrganizerRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new GetUserLinkedProfilesUseCase(
      playerProfileRepository,
      coachProfileRepository,
      competitionOrganizerRepository,
    );
    playerProfileRepositoryMock.findByUserId.mockResolvedValue(null);
    coachProfileRepositoryMock.findByUserId.mockResolvedValue(null);
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue(null);
  });

  it('returns all profiles as null when user has no linked profiles', async () => {
    const result = await useCase.execute('user-id');

    expect(result).toEqual({
      player: null,
      coach: null,
      competitionOrganizer: null,
    });
  });

  it('returns player profile when it exists', async () => {
    playerProfileRepositoryMock.findByUserId.mockResolvedValue({
      id: 'player-id',
      position: 'FW',
      foot: 'RIGHT',
      height: 180,
      isAvailableForOffers: true,
    });

    const result = await useCase.execute('user-id');

    expect(result.player).toEqual({
      id: 'player-id',
      position: 'FW',
      foot: 'RIGHT',
      height: 180,
      isAvailableForOffers: true,
    });
    expect(result.coach).toBeNull();
    expect(result.competitionOrganizer).toBeNull();
  });

  it('returns all linked profiles when they exist', async () => {
    playerProfileRepositoryMock.findByUserId.mockResolvedValue({
      id: 'player-id',
      position: 'MID',
      foot: null,
      height: null,
      isAvailableForOffers: false,
    });
    coachProfileRepositoryMock.findByUserId.mockResolvedValue({
      id: 'coach-id',
      licenseLevel: 'A',
      isAvailableForOffers: true,
    });
    competitionOrganizerRepositoryMock.findByOwnerUserId.mockResolvedValue({
      id: 'organizer-id',
      name: 'Liga SP',
    });

    const result = await useCase.execute('user-id');

    expect(result).toEqual({
      player: {
        id: 'player-id',
        position: 'MID',
        foot: null,
        height: null,
        isAvailableForOffers: false,
      },
      coach: {
        id: 'coach-id',
        licenseLevel: 'A',
        isAvailableForOffers: true,
      },
      competitionOrganizer: {
        id: 'organizer-id',
        name: 'Liga SP',
      },
    });
  });
});
