import { Module } from '@nestjs/common';
import { PasswordHasherService } from '../../common/auth/password-hasher.service';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { CreateUserUseCase } from './use-cases/create-user.usecase';
import { FindUserByIdUseCase } from './use-cases/find-user-by-id.usecase';
import { UserRepository } from './repositories/user.repository';
import { TypeOrmUserRepository } from './repositories/typeorm-user.repository';

@Module({
  controllers: [UserController],
  providers: [
    UserService,
    CreateUserUseCase,
    FindUserByIdUseCase,
    PasswordHasherService,
    {
      provide: UserRepository,
      useClass: TypeOrmUserRepository,
    },
  ],
  exports: [UserService, UserRepository],
})
export class UserModule {}