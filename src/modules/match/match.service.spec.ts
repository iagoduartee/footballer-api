import { Test, TestingModule } from '@nestjs/testing';
import { MatchService } from './match.service';
import { FindMatchByIdUseCase } from './use-cases/find-match-by-id.usecase';

describe('MatchService', () => {
  let service: MatchService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MatchService,
        {
          provide: FindMatchByIdUseCase,
          useValue: { execute: jest.fn() },
        },
      ],
    }).compile();

    service = module.get<MatchService>(MatchService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
