import { Injectable } from '@nestjs/common';
import { AuthResponseDto } from './dto/auth-response.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { LoginUserUseCase } from './use-cases/login-user.usecase';
import { RegisterUserUseCase } from './use-cases/register-user.usecase';

@Injectable()
export class AuthService {
  constructor(
    private readonly loginUserUseCase: LoginUserUseCase,
    private readonly registerUserUseCase: RegisterUserUseCase,
  ) {}

  async register(input: RegisterDto): Promise<AuthResponseDto> {
    return this.registerUserUseCase.execute(input);
  }

  async login(input: LoginDto): Promise<AuthResponseDto> {
    return this.loginUserUseCase.execute(input);
  }
}
