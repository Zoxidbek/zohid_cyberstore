import { Repository } from 'typeorm';
import { Payment } from '../entities/payment.entity';
import { Order } from '../entities/order.entity';
export declare class PaymentService {
    private paymentRepository;
    private orderRepository;
    constructor(paymentRepository: Repository<Payment>, orderRepository: Repository<Order>);
    processPayment(orderId: string, cardNumber: string, amount: number): Promise<Payment>;
    getPaymentByOrderId(orderId: string): Promise<Payment>;
    getAllPayments(): Promise<Payment[]>;
}
