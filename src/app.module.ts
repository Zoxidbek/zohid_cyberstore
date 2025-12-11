import { MiddlewareConsumer, Module, NestModule, ValidationPipe } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UserSchema } from './entities/user.entity';
import { APP_PIPE } from '@nestjs/core';
import { ProductsModule } from './products/products.module';
import { AuthMiddleware } from './middleware/auth.middleware';
import { ProductsController } from './products/products.controller';
import { Product } from './entities/product.entity';
import { CartModule } from './cart/cart.module';
import { OrderModule } from './order/order.module';
import { Cart } from './entities/cart.entity';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/orderitem.entity';
import { LikeModule } from './like/like.module';
import { Review } from './entities/review.entity';
import { ReviewModule } from './rewiew/rewiew.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: '20080930',
      database: 'auth_db',
      entities: [Product, __dirname + '/**/*.entity{.ts,.js}',UserSchema, Cart,Order,OrderItem],
      synchronize: true,
    }),
    AuthModule,
    ProductsModule,
    CartModule,
    OrderModule,
    LikeModule,
    ReviewModule
  ],
   providers: [
    {
      provide: APP_PIPE,
      useClass: ValidationPipe
    }]
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(AuthMiddleware)
      .forRoutes(ProductsController); 
  }
}