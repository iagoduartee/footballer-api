import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../../user/user.service';
import { AuthResponseDto } from '../dto/auth-response.dto';
import { RegisterDto } from '../dto/register.dto';
import { buildAuthResponse } from '../mappers/build-auth-response';
import { GetUserLinkedProfilesUseCase } from './get-user-linked-profiles.usecase';

@Injectable()
export class RegisterUserUseCase {
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
    private readonly getUserLinkedProfilesUseCase: GetUserLinkedProfilesUseCase,
  ) {}

  async execute(input: RegisterDto): Promise<AuthResponseDto> {
    const user = await this.userService.createUser(input);
    const profiles = await this.getUserLinkedProfilesUseCase.execute(user.id);
    return buildAuthResponse(this.jwtService, user, profiles);
  }
}
