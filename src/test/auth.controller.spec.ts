import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from '../auth/auth.controller';
import { AuthService } from '../auth/auth.service';
import { UnauthorizedException } from '@nestjs/common';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: AuthService;

  const mockAuthService = {
    register: jest.fn(),
    verifyEmail: jest.fn(),
    login: jest.fn(),
    logout: jest.fn(),
    validateToken: jest.fn(),
    forgotPassword: jest.fn(),
    forgotPasswordNewPassword: jest.fn(),
    changePassword: jest.fn(),
    resendVerificationCode: jest.fn(),
  };

  const mockResponse = () => {
    const res: any = {};
    res.cookie = jest.fn().mockReturnValue(res);
    res.clearCookie = jest.fn().mockReturnValue(res);
    return res;
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        { provide: AuthService, useValue: mockAuthService },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('register - muvaffaqiyatli', async () => {
    const dto = { fullname: 'Test', email: 'test@test.com', password: '123' };
    const result = { success: true };
    mockAuthService.register.mockResolvedValue(result);

    expect(await controller.register(dto)).toBe(result);
    expect(mockAuthService.register).toHaveBeenCalledWith(dto);
  });

  it('login - cookie o\'rnatadi', async () => {
    const dto = { email: 'test@test.com', password: '123' };
    const res = mockResponse();
    const loginResult = { access_token: 'token', user: { id: '1' } };
    mockAuthService.login.mockResolvedValue(loginResult);

    const result = await controller.login(dto, res);

    expect(result).toBe(loginResult);
    expect(mockAuthService.login).toHaveBeenCalledWith(dto);
    expect(res.cookie).toHaveBeenCalledWith('access_token', 'token', {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict'
    });
  });

  it('logout - cookieni tozalaydi', async () => {
    const res = mockResponse();
    mockAuthService.logout.mockResolvedValue({ success: true });

    await controller.logout(res);

    expect(res.clearCookie).toHaveBeenCalledWith('access_token');
    expect(mockAuthService.logout).toHaveBeenCalled();
  });

  it('getProfile - token valid', async () => {
    const dto = { token: 'valid-token' };
    const payload = { userId: '1', email: 'test@test.com' };
    mockAuthService.validateToken.mockResolvedValue(payload);

    const result = await controller.getProfile(dto);

    expect(result).toEqual({ success: true, user: payload });
    expect(mockAuthService.validateToken).toHaveBeenCalledWith('valid-token');
  });

  it('getProfile - token invalid', async () => {
    const dto = { token: 'invalid-token' };
    mockAuthService.validateToken.mockResolvedValue(null);

    await expect(controller.getProfile(dto)).rejects.toThrow(UnauthorizedException);
  });

  it('verify - muvaffaqiyatli', async () => {
    const dto = { email: 'test@test.com', code: '123456' };
    const result = { success: true };
    mockAuthService.verifyEmail.mockResolvedValue(result);

    expect(await controller.verify(dto)).toBe(result);
    expect(mockAuthService.verifyEmail).toHaveBeenCalledWith(dto);
  });

  it('forgotPassword - muvaffaqiyatli', async () => {
    const dto = { email: 'test@test.com' };
    const result = { success: true };
    mockAuthService.forgotPassword.mockResolvedValue(result);

    expect(await controller.forgotPassword(dto)).toBe(result);
    expect(mockAuthService.forgotPassword).toHaveBeenCalledWith(dto);
  });

  it('changePassword - muvaffaqiyatli', async () => {
    const dto = { userId: '1', currentPassword: 'old', newPassword: 'new', confirmPassword: 'new' };
    const result = { success: true };
    mockAuthService.changePassword.mockResolvedValue(result);

    expect(await controller.changePassword(dto)).toBe(result);
    expect(mockAuthService.changePassword).toHaveBeenCalledWith(dto);
  });
});