import { Module } from '@nestjs/common';
import { AdminGuard } from '../../common/auth/admin.guard';
import { PasswordHasherService } from '../../common/auth/password-hasher.service';
import { AuthModule } from '../auth/auth.module';
import { MatchModule } from '../match/match.module';
import { TournamentModule } from '../tournament/tournament.module';
import { UserModule } from '../user/user.module';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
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

@Module({
  imports: [AuthModule, UserModule, TournamentModule, MatchModule],
  controllers: [AdminController],
  providers: [
    AdminService,
    AdminGuard,
    PasswordHasherService,
    GetAdminDashboardStatsUseCase,
    ListAdminUsersUseCase,
    GetAdminUserDetailUseCase,
    UpdateAdminUserUseCase,
    BanAdminUserUseCase,
    UnbanAdminUserUseCase,
    ResetAdminUserPasswordUseCase,
    ListAdminTournamentsUseCase,
    GetAdminTournamentDetailUseCase,
    UpdateAdminTournamentUseCase,
    CancelAdminTournamentUseCase,
  ],
})
export class AdminModule {}
