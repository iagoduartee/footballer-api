import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { JwtAuthGuard } from '../../common/auth/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../../common/auth/optional-jwt-auth.guard';
import { PasswordHasherService } from '../../common/auth/password-hasher.service';
import { CompetitionOrganizerRepository } from '../competition-organizer/repositories/competition-organizer.repository';
import { TypeOrmCompetitionOrganizerRepository } from '../competition-organizer/repositories/typeorm-competition-organizer.repository';
import { ProfilesInfraModule } from '../profiles-infra/profiles-infra.module';
import { UserModule } from '../user/user.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { GetUserLinkedProfilesUseCase } from './use-cases/get-user-linked-profiles.usecase';
import { LoginUserUseCase } from './use-cases/login-user.usecase';
import { RegisterUserUseCase } from './use-cases/register-user.usecase';

const DEFAULT_JWT_SECRET = 'footballer-local-secret';
const DEFAULT_ACCESS_TOKEN_EXPIRES_IN_SECONDS = 60 * 60 * 24 * 7;

@Module({
  imports: [
    UserModule,
    ProfilesInfraModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret:
          configService.get<string>('JWT_SECRET') ?? DEFAULT_JWT_SECRET,
        signOptions: {
          expiresIn:
            configService.get<number>('JWT_ACCESS_TOKEN_EXPIRES_IN_SECONDS') ??
            DEFAULT_ACCESS_TOKEN_EXPIRES_IN_SECONDS,
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    GetUserLinkedProfilesUseCase,
    LoginUserUseCase,
    RegisterUserUseCase,
    JwtAuthGuard,
    OptionalJwtAuthGuard,
    PasswordHasherService,
    {
      provide: CompetitionOrganizerRepository,
      useClass: TypeOrmCompetitionOrganizerRepository,
    },
  ],
  exports: [JwtAuthGuard, OptionalJwtAuthGuard, JwtModule, GetUserLinkedProfilesUseCase],
})
export class AuthModule {}
