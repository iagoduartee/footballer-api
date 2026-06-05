import { BadRequestException, Injectable } from '@nestjs/common';
import { PasswordHasherService } from '../../../common/auth/password-hasher.service';
import { CreateUserDto } from '../dto/create-user.dto';
import { PublicUserDto } from '../dto/public-user.dto';
import { User } from '../entities/user.entity';
import { mapUserToPublicDto } from '../mappers/map-user-to-public.mapper';
import { UserRepository } from '../repositories/user.repository';

@Injectable()
export class CreateUserUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly passwordHasherService: PasswordHasherService,
  ) {}

  async execute(input: CreateUserDto): Promise<PublicUserDto> {
    const existingUser = await this.userRepository.findByEmail(input.email);

    if (existingUser) {
      throw new BadRequestException('Email already in use');
    }

    if (input.username) {
      const taken = await this.userRepository.findByUsername(input.username);
      if (taken) {
        throw new BadRequestException('Username already in use');
      }
    }

    const user = new User();
    user.name = input.name;
    user.email = input.email;
    user.password = await this.passwordHasherService.hash(input.password);
    user.username = input.username ?? null;
    user.birthdate = new Date(input.birthdate);
    user.defaultRole = null;

    const saved = await this.userRepository.create(user);

    return mapUserToPublicDto(saved);
  }
}