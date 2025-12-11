import { AuthService } from './auth.service';
import express from 'express';
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
    register(body: {
        fullname: string;
        email: string;
        password: string;
    }): Promise<{
        success: boolean;
        message: string;
        code: string | undefined;
    }>;
    verify(body: {
        email: string;
        code: string;
    }): Promise<{
        success: boolean;
        message: string;
    }>;
    login(body: {
        email: string;
        password: string;
    }, res: express.Response): Promise<{
        success: boolean;
        message: string;
        access_token: string;
        user: {
            id: string;
            email: string;
            fullname: string;
        };
    }>;
    logout(res: express.Response): Promise<{
        success: boolean;
        message: string;
    }>;
    getProfile(body: {
        token: string;
    }): Promise<{
        success: boolean;
        user: any;
    }>;
    forgotPassword(body: {
        email: string;
    }): Promise<{
        success: boolean;
        message: string;
        code: string | undefined;
    }>;
    forgotPasswordChange(body: {
        email: string;
        code: string;
        newPassword: string;
        confirmPassword: string;
    }): Promise<{
        success: boolean;
        message: string;
    }>;
    changePassword(body: {
        userId: string;
        currentPassword: string;
        newPassword: string;
        confirmPassword: string;
    }): Promise<{
        success: boolean;
        message: string;
    }>;
    resendVerification(body: {
        email: string;
    }): Promise<{
        success: boolean;
        message: string;
        code: string | undefined;
    }>;
}
