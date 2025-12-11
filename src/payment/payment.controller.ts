import { Controller, Post, Get, Body, Param } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { v4 as uuidv4 } from 'uuid';

@Controller('payments')
export class PaymentController {
    constructor(private readonly paymentService: PaymentService) { }

    @Post('pay')
    async processPayment(
        @Body() body: {
            orderId: string;
            cardNumber: string;
            amount: number
        }
    ) {
        return this.paymentService.processPayment(
            body.orderId,
            body.cardNumber,
            body.amount
        );
    }

    @Get('order/:orderId')
    async getPaymentByOrder(@Param('orderId') orderId: string) {
        return this.paymentService.getPaymentByOrderId(orderId);
    }

    @Get('all')
    async getAllPayments() {
        return this.paymentService.getAllPayments();
    }


}
