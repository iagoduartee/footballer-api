import { Test, TestingModule } from '@nestjs/testing';
import { UserService } from './user.service';
import { CreateUserUseCase } from './use-cases/create-user.usecase';
import { FindUserByIdUseCase } from './use-cases/find-user-by-id.usecase';

describe('UserService', () => {
  let service: UserService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: CreateUserUseCase,
          useValue: { execute: jest.fn() },
        },
        {
          provide: FindUserByIdUseCase,
          useValue: { execute: jest.fn() },
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
