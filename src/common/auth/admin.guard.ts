import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UserDefaultRole } from '../../modules/user/enums/user-default-role.enum';
import { UserRepository } from '../../modules/user/repositories/user.repository';
import { AuthenticatedRequest } from './authenticated-request';

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly configService: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (this.configService.get<string>('ENABLE_ADMIN_API') !== 'true') {
      throw new ForbiddenException('Admin API is disabled');
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (!request.user?.sub) {
      throw new UnauthorizedException('Authenticated user is required');
    }

    const user = await this.userRepository.findById(request.user.sub);
    if (!user || user.defaultRole !== UserDefaultRole.PLATFORM_ADMIN) {
      throw new ForbiddenException('Admin access required');
    }

    return true;
  }
}
