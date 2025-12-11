import { Repository } from 'typeorm';
import { UserSchema } from '../entities/user.entity';
import { JwtService } from '@nestjs/jwt';
export declare class AuthService {
    private userRepo;
    private jwtService;
    private transporter;
    constructor(userRepo: Repository<UserSchema>, jwtService: JwtService);
    getUserById(userId: string): Promise<{
        id: string;
        fullname: string;
        email: string;
        isVerified: boolean;
    }>;
    register(data: {
        fullname: string;
        email: string;
        password: string;
    }): Promise<{
        success: boolean;
        message: string;
        code: string | undefined;
    }>;
    verifyEmail(data: {
        email: string;
        code: string;
    }): Promise<{
        success: boolean;
        message: string;
    }>;
    login(data: {
        email: string;
        password: string;
    }): Promise<{
        success: boolean;
        message: string;
        access_token: string;
        user: {
            id: string;
            email: string;
            fullname: string;
        };
    }>;
    logout(): Promise<{
        success: boolean;
        message: string;
    }>;
    validateToken(token: string): Promise<any>;
    forgotPassword(data: {
        email: string;
    }): Promise<{
        success: boolean;
        message: string;
        code: string | undefined;
    }>;
    forgotPasswordNewPassword(data: {
        email: string;
        code: string;
        newPassword: string;
        confirmPassword: string;
    }): Promise<{
        success: boolean;
        message: string;
    }>;
    changePassword(data: {
        userId: string;
        currentPassword: string;
        newPassword: string;
        confirmPassword: string;
    }): Promise<{
        success: boolean;
        message: string;
    }>;
    resendVerificationCode(email: string): Promise<{
        success: boolean;
        message: string;
        code: string | undefined;
    }>;
    private sendEmail;
}
