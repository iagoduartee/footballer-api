import { Injectable } from '@nestjs/common';
import { TournamentStatus } from '../../tournament/enums/tournament-status.enum';
import { TournamentRepository } from '../../tournament/repositories/tournament.repository';
import { UserRepository } from '../../user/repositories/user.repository';
import { AdminDashboardStatsDto } from '../dto/admin-dashboard-stats.dto';

@Injectable()
export class GetAdminDashboardStatsUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly tournamentRepository: TournamentRepository,
  ) {}

  async execute(): Promise<AdminDashboardStatsDto> {
    const [totalUsers, totalTournaments, activeTournaments] = await Promise.all([
      this.userRepository.countAll(),
      this.tournamentRepository.countAll(),
      this.tournamentRepository.countByStatus(TournamentStatus.IN_PROGRESS),
    ]);

    const dto = new AdminDashboardStatsDto();
    dto.totalUsers = totalUsers;
    dto.totalTournaments = totalTournaments;
    dto.activeTournaments = activeTournaments;
    return dto;
  }
}
