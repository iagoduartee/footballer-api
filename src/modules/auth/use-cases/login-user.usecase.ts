import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PasswordHasherService } from '../../../common/auth/password-hasher.service';
import { mapUserToPublicDto } from '../../user/mappers/map-user-to-public.mapper';
import { UserRepository } from '../../user/repositories/user.repository';
import { AuthResponseDto } from '../dto/auth-response.dto';
import { LoginDto } from '../dto/login.dto';
import { buildAuthResponse } from '../mappers/build-auth-response';
import { GetUserLinkedProfilesUseCase } from './get-user-linked-profiles.usecase';

@Injectable()
export class LoginUserUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly passwordHasherService: PasswordHasherService,
    private readonly jwtService: JwtService,
    private readonly getUserLinkedProfilesUseCase: GetUserLinkedProfilesUseCase,
  ) {}

  async execute(input: LoginDto): Promise<AuthResponseDto> {
    const user = await this.userRepository.findByEmail(input.email);
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }
    const isPasswordValid = await this.passwordHasherService.compare(
      input.password,
      user.password,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }
    if (user.isBanned) {
      throw new UnauthorizedException('Conta desativada');
    }
    const publicUser = mapUserToPublicDto(user);
    const profiles = await this.getUserLinkedProfilesUseCase.execute(
      publicUser.id,
    );
    return buildAuthResponse(this.jwtService, publicUser, profiles);
  }
}
