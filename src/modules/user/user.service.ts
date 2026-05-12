import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { PublicUserDto } from './dto/public-user.dto';
import { CreateUserUseCase } from './use-cases/create-user.usecase';
import { FindUserByIdUseCase } from './use-cases/find-user-by-id.usecase';

@Injectable()
export class UserService {
  constructor(
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly findUserByIdUseCase: FindUserByIdUseCase,
  ) {}

  async createUser(input: CreateUserDto): Promise<PublicUserDto> {
    return this.createUserUseCase.execute(input);
  }

  async findUserById(id: string): Promise<PublicUserDto> {
    return this.findUserByIdUseCase.execute(id);
  }
}