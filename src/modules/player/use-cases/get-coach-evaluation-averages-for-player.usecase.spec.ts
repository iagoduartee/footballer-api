import { CoachProfileRepository } from '../../coach/repositories/coach-profile.repository';
import { PlayerEvaluation } from '../../player-evaluation/entities/player-evaluation.entity';
import { PlayerEvaluationRepository } from '../../player-evaluation/repositories/player-evaluation.repository';
import { TeamMembershipRepository } from '../../team-membership/repositories/team-membership.repository';
import { GetCoachEvaluationAveragesForPlayerUseCase } from './get-coach-evaluation-averages-for-player.usecase';

describe('GetCoachEvaluationAveragesForPlayerUseCase', () => {
  let useCase: GetCoachEvaluationAveragesForPlayerUseCase;

  const coachProfileRepositoryMock = {
    findByUserId: jest.fn(),
  };
  const coachProfileRepository =
    coachProfileRepositoryMock as unknown as CoachProfileRepository;

  const teamMembershipRepositoryMock = {
    findActiveByPlayerIdAndCoachId: jest.fn(),
  };
  const teamMembershipRepository =
    teamMembershipRepositoryMock as unknown as TeamMembershipRepository;

  const playerEvaluationRepositoryMock = {
    findByCoachIdAndPlayerIdAndTeamId: jest.fn(),
  };
  const playerEvaluationRepository =
    playerEvaluationRepositoryMock as unknown as PlayerEvaluationRepository;

  const playerProfileId = 'player-id';
  const viewerUserId = 'viewer-user-id';
  const coachId = 'coach-id';
  const teamId = 'team-id';

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new GetCoachEvaluationAveragesForPlayerUseCase(
      coachProfileRepository,
      teamMembershipRepository,
      playerEvaluationRepository,
    );
  });

  it('returns null when viewer user id is missing', async () => {
    const actualAverages = await useCase.execute(undefined, playerProfileId);

    expect(actualAverages).toBeNull();
    expect(coachProfileRepositoryMock.findByUserId).not.toHaveBeenCalled();
  });

  it('returns null when viewer is not a coach', async () => {
    coachProfileRepositoryMock.findByUserId.mockResolvedValue(null);

    const actualAverages = await useCase.execute(viewerUserId, playerProfileId);

    expect(actualAverages).toBeNull();
    expect(
      teamMembershipRepositoryMock.findActiveByPlayerIdAndCoachId,
    ).not.toHaveBeenCalled();
  });

  it('returns null when player is not on an active team coached by viewer', async () => {
    coachProfileRepositoryMock.findByUserId.mockResolvedValue({ id: coachId });
    teamMembershipRepositoryMock.findActiveByPlayerIdAndCoachId.mockResolvedValue(
      null,
    );

    const actualAverages = await useCase.execute(viewerUserId, playerProfileId);

    expect(actualAverages).toBeNull();
    expect(
      playerEvaluationRepositoryMock.findByCoachIdAndPlayerIdAndTeamId,
    ).not.toHaveBeenCalled();
  });

  it('returns computed averages when coach and player share active team', async () => {
    coachProfileRepositoryMock.findByUserId.mockResolvedValue({ id: coachId });
    teamMembershipRepositoryMock.findActiveByPlayerIdAndCoachId.mockResolvedValue(
      { team: { id: teamId } },
    );
    const evaluation = new PlayerEvaluation();
    evaluation.technicalScore = 7;
    evaluation.tacticalScore = 8;
    evaluation.physicalScore = 6;
    evaluation.teamplayScore = 9;
    evaluation.overallScore = 7.5;
    playerEvaluationRepositoryMock.findByCoachIdAndPlayerIdAndTeamId.mockResolvedValue(
      [evaluation],
    );

    const actualAverages = await useCase.execute(viewerUserId, playerProfileId);

    expect(
      teamMembershipRepositoryMock.findActiveByPlayerIdAndCoachId,
    ).toHaveBeenCalledWith(playerProfileId, coachId);
    expect(
      playerEvaluationRepositoryMock.findByCoachIdAndPlayerIdAndTeamId,
    ).toHaveBeenCalledWith(coachId, playerProfileId, teamId);
    expect(actualAverages).toEqual({
      technicalScore: 7,
      tacticalScore: 8,
      physicalScore: 6,
      teamplayScore: 9,
      overallScore: 7.5,
      evaluationCount: 1,
    });
  });
});
