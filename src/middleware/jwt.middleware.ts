
import { Injectable, NestMiddleware, UnauthorizedException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class JwtMiddleware implements NestMiddleware {
  constructor(private jwtService: JwtService) { }

  use(req: Request, res: Response, next: NextFunction) {
    const token =
      req.headers.authorization?.split(' ')[1] ||
      req.cookies?.access_token ||
      req.body.token;

    if (token) {
      try {
        const payload = this.jwtService.verify(token);
        (req as any).userId = payload.id;
        (req as any).sellerId = payload.id
      } catch (error) {
      }
    }

    next();
  }
}