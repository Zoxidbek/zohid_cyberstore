import { Order } from './order.entity';
import { Product } from './product.entity';
export declare class OrderItem {
    id: string;
    orderId: string;
    productId: string;
    quantity: number;
    price: number;
    totalPrice: number;
    order: Order;
    product: Product;
}
