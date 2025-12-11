import { OrderService } from './order.service';
import { PaymentService } from '../payment/payment.service';
export declare class OrderController {
    private readonly orderService;
    private readonly paymentService;
    constructor(orderService: OrderService, paymentService: PaymentService);
    createOrder(body: {
        email: string;
        deliveryOption: 'chilonzor' | 'beruniy';
        paymentMethod: 'cash' | 'card';
        cardNumber?: string;
        customerName?: string;
        customerPhone?: string;
        notes?: string;
    }): Promise<{
        success: boolean;
        message: string;
        order: import("../entities/order.entity").Order;
        payment: any;
    }>;
    getDeliveryOptions(): {
        id: string;
        name: string;
        address: string;
        workingHours: string;
        phone: string;
    }[];
    getPaymentMethods(): {
        id: string;
        name: string;
    }[];
    getMyOrders(email: string): Promise<import("../entities/order.entity").Order[]>;
    getOrder(orderId: string): Promise<import("../entities/order.entity").Order>;
    updateStatus(orderId: string, status: string): Promise<import("../entities/order.entity").Order>;
    updatePaymentStatus(orderId: string, paymentStatus: string): Promise<import("../entities/order.entity").Order>;
    cancelOrder(orderId: string): Promise<import("../entities/order.entity").Order>;
    getAllOrders(): Promise<import("../entities/order.entity").Order[]>;
    private isValidEmail;
}
