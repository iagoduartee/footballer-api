import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthenticatedRequest } from './authenticated-request';
import { JwtAuthGuard } from './jwt-auth.guard';

describe('JwtAuthGuard', () => {
  const jwtServiceMock = {
    verify: jest.fn(),
  };
  const jwtService = jwtServiceMock as unknown as JwtService;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('attaches verified payload to the request', () => {
    const request = createRequest('Bearer valid-token');
    const context = createContext(request);
    const guard = new JwtAuthGuard(jwtService);
    jwtServiceMock.verify.mockReturnValue({
      sub: 'user-id',
      email: 'user@test.com',
    });

    const result = guard.canActivate(context);

    expect(result).toBe(true);
    expect(request.user).toEqual({
      sub: 'user-id',
      email: 'user@test.com',
    });
  });

  it('throws unauthorized when token is missing', () => {
    const guard = new JwtAuthGuard(jwtService);

    expect(() => guard.canActivate(createContext(createRequest()))).toThrow(
      UnauthorizedException,
    );
  });

  it('throws unauthorized when token is invalid', () => {
    const guard = new JwtAuthGuard(jwtService);
    jwtServiceMock.verify.mockImplementation(() => {
      throw new Error('invalid token');
    });

    expect(() =>
      guard.canActivate(createContext(createRequest('Bearer invalid-token'))),
    ).toThrow(UnauthorizedException);
  });
});

function createRequest(authorization?: string): AuthenticatedRequest {
  return {
    headers: { authorization },
  } as AuthenticatedRequest;
}

function createContext(request: AuthenticatedRequest): ExecutionContext {
  return {
    switchToHttp: () => ({
      getRequest: () => request,
    }),
  } as unknown as ExecutionContext;
}
