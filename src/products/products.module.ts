import { Module, NestModule, MiddlewareConsumer, RequestMethod } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { Product } from '../entities/product.entity';
import { UserSchema } from '../entities/user.entity';
import { JwtMiddleware } from '../middleware/jwt.middleware';

@Module({
  imports: [
    TypeOrmModule.forFeature([Product, UserSchema]),
    JwtModule.registerAsync({
      imports: [],
      useFactory: () => ({
        secret: process.env.JWT_SECRET || 'cyberstore-secret-key',
        signOptions: { expiresIn: '7d' }
      }),
    }),
  ],
  controllers: [ProductsController],
  providers: [ProductsService],
  exports: [ProductsService, JwtModule]
})
export class ProductsModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(JwtMiddleware)
      .forRoutes(
        { path: 'products', method: RequestMethod.POST },
        { path: 'products/my-products', method: RequestMethod.GET },
        { path: 'products/:id', method: RequestMethod.PATCH },
        { path: 'products/:id', method: RequestMethod.DELETE },
        { path: 'products/:id/stock', method: RequestMethod.PATCH }
      );
  }
}