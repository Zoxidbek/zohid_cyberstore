import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const token = req.cookies?.access_token;

    if (token) {
      try {
        const payload = JSON.parse(
          Buffer.from(token.split('.')[1], 'base64').toString()
        );

        (req as any).user = {
          id: payload.userId || payload.sub || payload.id,
          role: payload.role || 'user'
        };
        (req as any).sellerId = payload.userId || payload.sub || payload.id;

      } catch (error) {
        console.log('Token decode qilishda xatolik');
      }
    }

    next();
  }
}