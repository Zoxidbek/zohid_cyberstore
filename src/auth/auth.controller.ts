import { Controller, Post, Body, Res, UnauthorizedException, Get } from '@nestjs/common';
import { AuthService } from './auth.service';
import express from 'express';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) { }

  @Post('register')
  register(@Body() body: { fullname: string; email: string; password: string }) {
    return this.authService.register(body);
  }

  @Post('verify')
  verify(@Body() body: { email: string; code: string }) {
    return this.authService.verifyEmail(body);
  }

  @Post('login')
  async login(
    @Body() body: { email: string; password: string },
    @Res({ passthrough: true }) res: express.Response
  ) {
    const result = await this.authService.login(body);

    res.cookie('access_token', result.access_token, {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 kun
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict'
    });

    return result;
  }

  @Post('logout')
  logout(@Res({ passthrough: true }) res: express.Response) {
    res.clearCookie('access_token');

    return this.authService.logout();
  }

  @Get('profile')
  async getProfile(@Body() body: { token: string }) {
    const payload = await this.authService.validateToken(body.token);

    if (!payload) {
      throw new UnauthorizedException('Invalid token');
    }

    return {
      success: true,
      user: payload
    };
  }

  @Post('forgot-password')
  forgotPassword(@Body() body: { email: string }) {
    return this.authService.forgotPassword(body);
  }

  @Post('forgot-password-change')
  forgotPasswordChange(@Body() body: {
    email: string;
    code: string;
    newPassword: string;
    confirmPassword: string
  }) {
    return this.authService.forgotPasswordNewPassword(body);
  }

  @Post('change-password')
  changePassword(@Body() body: {
    userId: string;
    currentPassword: string;
    newPassword: string;
    confirmPassword: string
  }) {
    return this.authService.changePassword(body);
  }

  @Post('resend-verification')
  resendVerification(@Body() body: { email: string }) {
    return this.authService.resendVerificationCode(body.email);
  }
}