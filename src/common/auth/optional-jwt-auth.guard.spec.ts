import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthenticatedRequest } from './authenticated-request';
import { OptionalJwtAuthGuard } from './optional-jwt-auth.guard';

describe('OptionalJwtAuthGuard', () => {
  const jwtServiceMock = {
    verify: jest.fn(),
  };
  const jwtService = jwtServiceMock as unknown as JwtService;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('allows request without authorization header', () => {
    const request = createRequest();
    const guard = new OptionalJwtAuthGuard(jwtService);

    const result = guard.canActivate(createContext(request));

    expect(result).toBe(true);
    expect(request.user).toBeUndefined();
    expect(jwtServiceMock.verify).not.toHaveBeenCalled();
  });

  it('attaches verified payload when bearer token is present', () => {
    const request = createRequest('Bearer valid-token');
    const guard = new OptionalJwtAuthGuard(jwtService);
    jwtServiceMock.verify.mockReturnValue({
      sub: 'user-id',
      email: 'user@test.com',
    });

    const result = guard.canActivate(createContext(request));

    expect(result).toBe(true);
    expect(request.user).toEqual({
      sub: 'user-id',
      email: 'user@test.com',
    });
  });

  it('throws unauthorized when bearer token is invalid', () => {
    const guard = new OptionalJwtAuthGuard(jwtService);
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
