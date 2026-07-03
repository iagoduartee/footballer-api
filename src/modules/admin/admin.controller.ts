import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUserId } from '../../common/auth/current-user-id.decorator';
import { AdminGuard } from '../../common/auth/admin.guard';
import { JwtAuthGuard } from '../../common/auth/jwt-auth.guard';
import { PublicUserDto } from '../user/dto/public-user.dto';
import { TournamentDetailDto } from '../tournament/dto/tournament-detail.dto';
import { AdminService } from './admin.service';
import { AdminDashboardStatsDto } from './dto/admin-dashboard-stats.dto';
import { AdminUserDetailDto } from './dto/admin-user-detail.dto';
import { ListAdminQueryDto } from './dto/list-admin-query.dto';
import { ListAdminTournamentsQueryDto } from './dto/list-admin-tournaments-query.dto';
import { PaginatedAdminTournamentsDto } from './dto/paginated-admin-tournaments.dto';
import { PaginatedAdminUsersDto } from './dto/paginated-admin-users.dto';
import { ResetAdminUserPasswordDto } from './dto/reset-admin-user-password.dto';
import { UpdateAdminTournamentDto } from './dto/update-admin-tournament.dto';
import { UpdateAdminUserDto } from './dto/update-admin-user.dto';

@Controller('admin')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('dashboard/stats')
  getDashboardStats(): Promise<AdminDashboardStatsDto> {
    return this.adminService.getDashboardStats();
  }

  @Get('users')
  listUsers(@Query() query: ListAdminQueryDto): Promise<PaginatedAdminUsersDto> {
    return this.adminService.listUsers(query);
  }

  @Get('users/:id')
  getUserDetail(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<AdminUserDetailDto> {
    return this.adminService.getUserDetail(id);
  }

  @Patch('users/:id')
  updateUser(
    @CurrentUserId() actorUserId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: UpdateAdminUserDto,
  ): Promise<PublicUserDto> {
    return this.adminService.updateUser(actorUserId, id, body);
  }

  @Post('users/:id/ban')
  banUser(
    @CurrentUserId() actorUserId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<PublicUserDto> {
    return this.adminService.banUser(actorUserId, id);
  }

  @Post('users/:id/unban')
  unbanUser(@Param('id', ParseUUIDPipe) id: string): Promise<PublicUserDto> {
    return this.adminService.unbanUser(id);
  }

  @Post('users/:id/reset-password')
  resetUserPassword(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: ResetAdminUserPasswordDto,
  ): Promise<PublicUserDto> {
    return this.adminService.resetUserPassword(id, body);
  }

  @Get('tournaments')
  listTournaments(
    @Query() query: ListAdminTournamentsQueryDto,
  ): Promise<PaginatedAdminTournamentsDto> {
    return this.adminService.listTournaments(query);
  }

  @Get('tournaments/:id')
  getTournamentDetail(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<TournamentDetailDto> {
    return this.adminService.getTournamentDetail(id);
  }

  @Patch('tournaments/:id')
  updateTournament(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: UpdateAdminTournamentDto,
  ): Promise<TournamentDetailDto> {
    return this.adminService.updateTournament(id, body);
  }

  @Post('tournaments/:id/cancel')
  cancelTournament(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<TournamentDetailDto> {
    return this.adminService.cancelTournament(id);
  }
}
