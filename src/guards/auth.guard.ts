import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from "@nestjs/common";

@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();

    const token = req.cookies?.access_token;


    const headerToken = req.headers.authorization?.split(' ')[1];

    if (!token && !headerToken) {
      throw new ForbiddenException(`Ro'yxatdan o'tmagansiz!`);
    }

    (req as any).userId = 'user-id';
    (req as any).sellerId = 'user-id';

    return true;
  }
}