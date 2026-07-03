import { Injectable } from '@nestjs/common';
import { PublicUserDto } from '../user/dto/public-user.dto';
import { TournamentDetailDto } from '../tournament/dto/tournament-detail.dto';
import { AdminDashboardStatsDto } from './dto/admin-dashboard-stats.dto';
import { AdminUserDetailDto } from './dto/admin-user-detail.dto';
import { ListAdminQueryDto } from './dto/list-admin-query.dto';
import { ListAdminTournamentsQueryDto } from './dto/list-admin-tournaments-query.dto';
import { PaginatedAdminTournamentsDto } from './dto/paginated-admin-tournaments.dto';
import { PaginatedAdminUsersDto } from './dto/paginated-admin-users.dto';
import { ResetAdminUserPasswordDto } from './dto/reset-admin-user-password.dto';
import { UpdateAdminTournamentDto } from './dto/update-admin-tournament.dto';
import { UpdateAdminUserDto } from './dto/update-admin-user.dto';
import { BanAdminUserUseCase } from './use-cases/ban-admin-user.usecase';
import { CancelAdminTournamentUseCase } from './use-cases/cancel-admin-tournament.usecase';
import { GetAdminDashboardStatsUseCase } from './use-cases/get-admin-dashboard-stats.usecase';
import { GetAdminTournamentDetailUseCase } from './use-cases/get-admin-tournament-detail.usecase';
import { GetAdminUserDetailUseCase } from './use-cases/get-admin-user-detail.usecase';
import { ListAdminTournamentsUseCase } from './use-cases/list-admin-tournaments.usecase';
import { ListAdminUsersUseCase } from './use-cases/list-admin-users.usecase';
import { ResetAdminUserPasswordUseCase } from './use-cases/reset-admin-user-password.usecase';
import { UnbanAdminUserUseCase } from './use-cases/unban-admin-user.usecase';
import { UpdateAdminTournamentUseCase } from './use-cases/update-admin-tournament.usecase';
import { UpdateAdminUserUseCase } from './use-cases/update-admin-user.usecase';

@Injectable()
export class AdminService {
  constructor(
    private readonly getAdminDashboardStatsUseCase: GetAdminDashboardStatsUseCase,
    private readonly listAdminUsersUseCase: ListAdminUsersUseCase,
    private readonly getAdminUserDetailUseCase: GetAdminUserDetailUseCase,
    private readonly updateAdminUserUseCase: UpdateAdminUserUseCase,
    private readonly banAdminUserUseCase: BanAdminUserUseCase,
    private readonly unbanAdminUserUseCase: UnbanAdminUserUseCase,
    private readonly resetAdminUserPasswordUseCase: ResetAdminUserPasswordUseCase,
    private readonly listAdminTournamentsUseCase: ListAdminTournamentsUseCase,
    private readonly getAdminTournamentDetailUseCase: GetAdminTournamentDetailUseCase,
    private readonly updateAdminTournamentUseCase: UpdateAdminTournamentUseCase,
    private readonly cancelAdminTournamentUseCase: CancelAdminTournamentUseCase,
  ) {}

  getDashboardStats(): Promise<AdminDashboardStatsDto> {
    return this.getAdminDashboardStatsUseCase.execute();
  }

  listUsers(query: ListAdminQueryDto): Promise<PaginatedAdminUsersDto> {
    return this.listAdminUsersUseCase.execute(query);
  }

  getUserDetail(userId: string): Promise<AdminUserDetailDto> {
    return this.getAdminUserDetailUseCase.execute(userId);
  }

  updateUser(
    actorUserId: string,
    userId: string,
    input: UpdateAdminUserDto,
  ): Promise<PublicUserDto> {
    return this.updateAdminUserUseCase.execute(actorUserId, userId, input);
  }

  banUser(actorUserId: string, userId: string): Promise<PublicUserDto> {
    return this.banAdminUserUseCase.execute(actorUserId, userId);
  }

  unbanUser(userId: string): Promise<PublicUserDto> {
    return this.unbanAdminUserUseCase.execute(userId);
  }

  resetUserPassword(
    userId: string,
    input: ResetAdminUserPasswordDto,
  ): Promise<PublicUserDto> {
    return this.resetAdminUserPasswordUseCase.execute(userId, input);
  }

  listTournaments(
    query: ListAdminTournamentsQueryDto,
  ): Promise<PaginatedAdminTournamentsDto> {
    return this.listAdminTournamentsUseCase.execute(query);
  }

  getTournamentDetail(tournamentId: string): Promise<TournamentDetailDto> {
    return this.getAdminTournamentDetailUseCase.execute(tournamentId);
  }

  updateTournament(
    tournamentId: string,
    input: UpdateAdminTournamentDto,
  ): Promise<TournamentDetailDto> {
    return this.updateAdminTournamentUseCase.execute(tournamentId, input);
  }

  cancelTournament(tournamentId: string): Promise<TournamentDetailDto> {
    return this.cancelAdminTournamentUseCase.execute(tournamentId);
  }
}
