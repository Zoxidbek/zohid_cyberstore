"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("../entities/user.entity");
const bcrypt = __importStar(require("bcryptjs"));
const jwt_1 = require("@nestjs/jwt");
const nodemailer = __importStar(require("nodemailer"));
let AuthService = class AuthService {
    userRepo;
    jwtService;
    transporter;
    constructor(userRepo, jwtService) {
        this.userRepo = userRepo;
        this.jwtService = jwtService;
        this.transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER || 'pzoxid2107@gmail.com',
                pass: process.env.EMAIL_PASS || 'jlba ztpo ktyl tsji'
            }
        });
    }
    async getUserById(userId) {
        const user = await this.userRepo.findOne({
            where: { id: userId }
        });
        if (!user) {
            throw new common_1.BadRequestException('User not found');
        }
        return {
            id: user.id,
            fullname: user.fullname,
            email: user.email,
            isVerified: user.isVerified
        };
    }
    async register(data) {
        const existingUser = await this.userRepo.findOne({
            where: { email: data.email }
        });
        if (existingUser) {
            if (existingUser.isVerified) {
                throw new common_1.ConflictException('Email already registered and verified');
            }
            else {
                const newCode = Math.floor(100000 + Math.random() * 900000).toString();
                await this.userRepo.update({ email: data.email }, {
                    verificationCode: newCode,
                    password: await bcrypt.hash(data.password, 10)
                });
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
            throw new common_1.ConflictException('Fullname already taken');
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
    async verifyEmail(data) {
        const user = await this.userRepo.findOne({ where: { email: data.email } });
        if (!user)
            throw new common_1.BadRequestException('User not found');
        if (user.isVerified)
            throw new common_1.BadRequestException('Already verified');
        if (user.verificationCode !== data.code)
            throw new common_1.BadRequestException('Wrong code');
        await this.userRepo.update({ id: user.id }, {
            isVerified: true,
            verificationCode: undefined
        });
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
    async login(data) {
        const user = await this.userRepo.findOne({ where: { email: data.email } });
        if (!user)
            throw new common_1.UnauthorizedException('Wrong email or password');
        const validPass = await bcrypt.compare(data.password, user.password);
        if (!validPass)
            throw new common_1.UnauthorizedException('Wrong email or password');
        if (!user.isVerified)
            throw new common_1.UnauthorizedException('Please verify your email first');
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
    async logout() {
        return {
            success: true,
            message: 'Logout successful'
        };
    }
    async validateToken(token) {
        try {
            return this.jwtService.verify(token);
        }
        catch (error) {
            return null;
        }
    }
    async forgotPassword(data) {
        const user = await this.userRepo.findOne({ where: { email: data.email } });
        if (!user)
            throw new common_1.BadRequestException('User not found');
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        await this.userRepo.update({ email: data.email }, { verificationCode: code });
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
    async forgotPasswordNewPassword(data) {
        if (data.newPassword !== data.confirmPassword) {
            throw new common_1.BadRequestException('Passwords do not match');
        }
        const user = await this.userRepo.findOne({ where: { email: data.email } });
        if (!user)
            throw new common_1.BadRequestException('User not found');
        if (user.verificationCode !== data.code)
            throw new common_1.BadRequestException('Wrong code');
        const hashedPassword = await bcrypt.hash(data.newPassword, 10);
        await this.userRepo.update({ email: data.email }, {
            password: hashedPassword,
            verificationCode: undefined
        });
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
    async changePassword(data) {
        if (data.newPassword !== data.confirmPassword) {
            throw new common_1.BadRequestException('New passwords do not match');
        }
        const user = await this.userRepo.findOne({ where: { id: data.userId } });
        if (!user)
            throw new common_1.BadRequestException('User not found');
        const validPass = await bcrypt.compare(data.currentPassword, user.password);
        if (!validPass)
            throw new common_1.BadRequestException('Current password is wrong');
        const hashedPassword = await bcrypt.hash(data.newPassword, 10);
        await this.userRepo.update({ id: data.userId }, { password: hashedPassword });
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
    async resendVerificationCode(email) {
        const user = await this.userRepo.findOne({ where: { email } });
        if (!user)
            throw new common_1.BadRequestException('User not found');
        if (user.isVerified)
            throw new common_1.BadRequestException('Already verified');
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        await this.userRepo.update({ email }, { verificationCode: code });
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
    async sendEmail(options) {
        try {
            await this.transporter.sendMail({
                from: process.env.EMAIL_USER || 'your-email@gmail.com',
                to: options.to,
                subject: options.subject,
                text: options.text,
                html: options.html
            });
            console.log(`Email sent to ${options.to}`);
        }
        catch (error) {
            console.error('Email sending error:', error);
        }
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.UserSchema)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        jwt_1.JwtService])
], AuthService);
//# sourceMappingURL=auth.service.js.map