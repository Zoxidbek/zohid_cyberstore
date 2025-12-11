import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrderService } from './order.service';
import { OrderController } from './order.controller';
import { Order } from '../entities/order.entity';
import { OrderItem } from '../entities/orderitem.entity';
import { Cart } from '../entities/cart.entity';
import { Product } from '../entities/product.entity';
import { PaymentModule } from '../payment/payment.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([Order, OrderItem, Cart, Product]),
        PaymentModule,
    ],
    controllers: [OrderController],
    providers: [OrderService],
    exports: [OrderService]
})
export class OrderModule { }