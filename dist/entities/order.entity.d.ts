import { OrderItem } from './orderitem.entity';
export declare class Order {
    id: string;
    email: string;
    orderNumber: string;
    totalAmount: number;
    discount: number;
    finalAmount: number;
    status: string;
    deliveryOption: string;
    paymentMethod: string;
    paymentStatus: string;
    customerName: string;
    customerPhone: string;
    notes: string;
    createdAt: Date;
    updatedAt: Date;
    items: OrderItem[];
}
