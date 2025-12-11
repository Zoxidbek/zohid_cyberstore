import { Injectable, ConflictException, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserSchema } from '../entities/user.entity';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import * as nodemailer from 'nodemailer';

@Injectable()
export class AuthService {
  private transporter: nodemailer.Transporter;

  constructor(
    @InjectRepository(UserSchema) private userRepo: Repository<UserSchema>,
    private jwtService: JwtService,
  ) {
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER || 'pzoxid2107@gmail.com',
        pass: process.env.EMAIL_PASS || 'jlba ztpo ktyl tsji'
      }
    });
  }

  async getUserById(userId: string) {
    const user = await this.userRepo.findOne({
      where: { id: userId }
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    return {
      id: user.id,
      fullname: user.fullname,
      email: user.email,
      isVerified: user.isVerified
    };
  }

  async register(data: { fullname: string; email: string; password: string }) {
    const existingUser = await this.userRepo.findOne({
      where: { email: data.email }
    });

    if (existingUser) {
      if (existingUser.isVerified) {
        throw new ConflictException('Email already registered and verified');
      } else {
        const newCode = Math.floor(100000 + Math.random() * 900000).toString();

        await this.userRepo.update(
          { email: data.email },
          {
            verificationCode: newCode,
            password: await bcrypt.hash(data.password, 10)
          }
        );

        await this.sendEmail({
          to: data.email,
          subject: 'New Verification Code - CyberStore',
          text: `Your new verification code is: ${newCode}`,
        });

        return {
          success: true,
          message: 'New verification code sent to your email',
          code: process.env.NODE_ENV === 'development' ? newCode : undefined
        };
      }
    }

    const existingFullname = await this.userRepo.findOne({
      where: { fullname: data.fullname }
    });
    if (existingFullname) {
      throw new ConflictException('Fullname already taken');
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    const user = this.userRepo.create({
      fullname: data.fullname,
      email: data.email,
      password: hashedPassword,
      verificationCode: code,
      isVerified: false
    });

    await this.userRepo.save(user);

    await this.sendEmail({
      to: data.email,
      subject: 'Email Verification - CyberStore',
      text: `Your verification code is: ${code}`,
      html: `
        <h2>Welcome to CyberStore!</h2>
        <p>Your verification code: <strong>${code}</strong></p>
      `
    });

    return {
      success: true,
      message: 'Verification code sent! Please check your email.',
      code: process.env.NODE_ENV === 'development' ? code : undefined
    };
  }

  async verifyEmail(data: { email: string; code: string }) {
    const user = await this.userRepo.findOne({ where: { email: data.email } });

    if (!user) throw new BadRequestException('User not found');
    if (user.isVerified) throw new BadRequestException('Already verified');
    if (user.verificationCode !== data.code) throw new BadRequestException('Wrong code');

    await this.userRepo.update(
      { id: user.id },
      {
        isVerified: true,
        verificationCode: undefined
      }
    );

    await this.sendEmail({
      to: data.email,
      subject: 'Email Verified - CyberStore',
      text: 'Your email has been verified successfully!',
      html: `
        <h2>Email Verified!</h2>
        <p>Your account has been successfully verified.</p>
        <p>You can now login to CyberStore.</p>
      `
    });

    return { success: true, message: 'Email verified successfully' };
  }

  async login(data: { email: string; password: string }) {
    const user = await this.userRepo.findOne({ where: { email: data.email } });

    if (!user) throw new UnauthorizedException('Wrong email or password');

    const validPass = await bcrypt.compare(data.password, user.password);
    if (!validPass) throw new UnauthorizedException('Wrong email or password');

    if (!user.isVerified) throw new UnauthorizedException('Please verify your email first');

    const payload = {
      id: user.id,
      email: user.email,
      fullname: user.fullname
    };

    const token = this.jwtService.sign(payload);

    return {
      success: true,
      message: 'Login successful',
      access_token: token,
      user: {
        id: user.id,
        email: user.email,
        fullname: user.fullname,
      }
    };
  }

  // logout
  async logout() {
    return {
      success: true,
      message: 'Logout successful'
    };
  }

  // validate token
  async validateToken(token: string) {
    try {
      return this.jwtService.verify(token);
    } catch (error) {
      return null;
    }
  }

  // forgot password
  async forgotPassword(data: { email: string }) {
    const user = await this.userRepo.findOne({ where: { email: data.email } });

    if (!user) throw new BadRequestException('User not found');

    const code = Math.floor(100000 + Math.random() * 900000).toString();

    await this.userRepo.update(
      { email: data.email },
      { verificationCode: code }
    );

    await this.sendEmail({
      to: data.email,
      subject: 'Password Reset - CyberStore',
      text: `Your password reset code is: ${code}`,
      html: `
        <h2>Password Reset</h2>
        <p>Your password reset code: <strong>${code}</strong></p>
        <p>This code will expire in 1 hour.</p>
        <p>If you didn't request this, please ignore this email.</p>
      `
    });

    return {
      success: true,
      message: 'Password reset code sent to your email',
      code: process.env.NODE_ENV === 'development' ? code : undefined
    };
  }

  // forgot password change
  async forgotPasswordNewPassword(data: {
    email: string;
    code: string;
    newPassword: string;
    confirmPassword: string
  }) {
    if (data.newPassword !== data.confirmPassword) {
      throw new BadRequestException('Passwords do not match');
    }

    const user = await this.userRepo.findOne({ where: { email: data.email } });

    if (!user) throw new BadRequestException('User not found');
    if (user.verificationCode !== data.code) throw new BadRequestException('Wrong code');

    const hashedPassword = await bcrypt.hash(data.newPassword, 10);

    await this.userRepo.update(
      { email: data.email },
      {
        password: hashedPassword,
        verificationCode: undefined
      }
    );

    await this.sendEmail({
      to: data.email,
      subject: 'Password Changed - CyberStore',
      text: 'Your password has been changed successfully.',
      html: `
        <h2>Password Changed</h2>
        <p>Your password has been changed successfully.</p>
        <p>If you didn't make this change, please contact support immediately.</p>
      `
    });

    return { success: true, message: 'Password changed successfully' };
  }

  // change password
  async changePassword(data: {
    userId: string;
    currentPassword: string;
    newPassword: string;
    confirmPassword: string
  }) {
    if (data.newPassword !== data.confirmPassword) {
      throw new BadRequestException('New passwords do not match');
    }

    const user = await this.userRepo.findOne({ where: { id: data.userId } });

    if (!user) throw new BadRequestException('User not found');

    const validPass = await bcrypt.compare(data.currentPassword, user.password);
    if (!validPass) throw new BadRequestException('Current password is wrong');

    const hashedPassword = await bcrypt.hash(data.newPassword, 10);

    await this.userRepo.update(
      { id: data.userId },
      { password: hashedPassword }
    );

    await this.sendEmail({
      to: user.email,
      subject: 'Password Updated - CyberStore',
      text: 'Your password has been updated successfully.',
      html: `
        <h2>Password Updated</h2>
        <p>Your password successfully updated</p>
      `
    });

    return { success: true, message: 'Password changed successfully' };
  }

  // resend verification code
  async resendVerificationCode(email: string) {
    const user = await this.userRepo.findOne({ where: { email } });

    if (!user) throw new BadRequestException('User not found');
    if (user.isVerified) throw new BadRequestException('Already verified');

    const code = Math.floor(100000 + Math.random() * 900000).toString();

    await this.userRepo.update(
      { email },
      { verificationCode: code }
    );

    await this.sendEmail({
      to: email,
      subject: 'New Verification Code - CyberStore',
      text: `Your new verification code is: ${code}`,
      html: `
        <h2>New Verification Code</h2>
        <p>Your verification code: <strong>${code}</strong></p>
      `
    });

    return {
      success: true,
      message: 'New verification code sent',
      code: process.env.NODE_ENV === 'development' ? code : undefined
    };
  }

  private async sendEmail(options: {
    to: string;
    subject: string;
    text: string;
    html?: string;
  }) {
    try {
      await this.transporter.sendMail({
        from: process.env.EMAIL_USER || 'your-email@gmail.com',
        to: options.to,
        subject: options.subject,
        text: options.text,
        html: options.html
      });
      console.log(`Email sent to ${options.to}`);
    } catch (error) {
      console.error('Email sending error:', error);
    }
  }
}