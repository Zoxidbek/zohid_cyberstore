import { PaymentService } from './payment.service';
export declare class PaymentController {
    private readonly paymentService;
    constructor(paymentService: PaymentService);
    processPayment(body: {
        orderId: string;
        cardNumber: string;
        amount: number;
    }): Promise<import("../entities/payment.entity").Payment>;
    getPaymentByOrder(orderId: string): Promise<import("../entities/payment.entity").Payment>;
    getAllPayments(): Promise<import("../entities/payment.entity").Payment[]>;
}
