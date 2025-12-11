import { Repository } from 'typeorm';
import { Order } from '../entities/order.entity';
import { OrderItem } from '../entities/orderitem.entity';
import { Cart } from '../entities/cart.entity';
import { Product } from '../entities/product.entity';
export declare class OrderService {
    private orderRepository;
    private orderItemRepository;
    private cartRepository;
    private productRepository;
    constructor(orderRepository: Repository<Order>, orderItemRepository: Repository<OrderItem>, cartRepository: Repository<Cart>, productRepository: Repository<Product>);
    createOrder(email: string, deliveryOption: 'chilonzor' | 'beruniy', paymentMethod: 'cash' | 'card', customerName?: string, customerPhone?: string, notes?: string): Promise<Order>;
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
    getOrderDetails(orderId: string): Promise<Order>;
    getUserOrders(email: string): Promise<Order[]>;
    updateOrderStatus(orderId: string, status: string): Promise<Order>;
    updatePaymentStatus(orderId: string, paymentStatus: string): Promise<Order>;
    getAllOrders(): Promise<Order[]>;
    cancelOrder(orderId: string): Promise<Order>;
    getOrdersByStatus(status: string): Promise<Order[]>;
    getTodaysOrders(): Promise<Order[]>;
}
