import { Controller, Get, Post, Body, Param, Patch, BadRequestException } from '@nestjs/common';
import { OrderService } from './order.service';
import { PaymentService } from '../payment/payment.service';

@Controller('orders')
export class OrderController {
    constructor(
        private readonly orderService: OrderService,
        private readonly paymentService: PaymentService
    ) { }

    @Post('create')
    async createOrder(
        @Body() body: {
            email: string
            deliveryOption: 'chilonzor' | 'beruniy';
            paymentMethod: 'cash' | 'card';
            cardNumber?: string;
            customerName?: string;
            customerPhone?: string;
            notes?: string;
        }
    ) {
        const email = body.email || 'guest@example.com';

        if (!this.isValidEmail(email)) {
            throw new BadRequestException('Noto\'g\'ri email formati');
        }

        const order = await this.orderService.createOrder(
            email,
            body.deliveryOption,
            body.paymentMethod,
            body.customerName,
            body.customerPhone,
            body.notes
        );

        let payment: any = null;
        if (body.paymentMethod === 'card' && body.cardNumber) {
            const cleanedCardNumber = body.cardNumber.replace(/\s/g, '');

            if (!/^\d{16}$/.test(cleanedCardNumber)) {
                throw new BadRequestException('Karta raqami 16 ta raqamdan iborat bo\'lishi kerak');
            }

            payment = await this.paymentService.processPayment(
                order.id,
                cleanedCardNumber,
                order.finalAmount
            );
        }

        return {
            success: true,
            message: body.paymentMethod === 'cash'
                ? 'Buyurtma yaratildi. Naqd to\'lov qilib berasiz.'
                : 'Buyurtma yaratildi va to\'lov qilindi.',
            order,
            payment
        };
    }

    @Get('delivery-options')
    getDeliveryOptions() {
        return this.orderService.getDeliveryOptions();
    }

    @Get('payment-methods')
    getPaymentMethods() {
        return this.orderService.getPaymentMethods();
    }

    @Get('my-orders/:email')
    async getMyOrders(@Param('email') email: string) {
        return this.orderService.getUserOrders(email);
    }

    @Get(':id')
    async getOrder(@Param('id') orderId: string) {
        return this.orderService.getOrderDetails(orderId);
    }

    @Patch(':id/status')
    async updateStatus(
        @Param('id') orderId: string,
        @Body('status') status: string
    ) {
        return this.orderService.updateOrderStatus(orderId, status);
    }

    @Patch(':id/payment-status')
    async updatePaymentStatus(
        @Param('id') orderId: string,
        @Body('paymentStatus') paymentStatus: string
    ) {
        return this.orderService.updatePaymentStatus(orderId, paymentStatus);
    }


    @Patch(':id/cancel')
    async cancelOrder(@Param('id') orderId: string) {
        return this.orderService.cancelOrder(orderId);
    }

    @Get('all/admin')
    async getAllOrders() {
        return this.orderService.getAllOrders();
    }

    private isValidEmail(email: string): boolean {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
}