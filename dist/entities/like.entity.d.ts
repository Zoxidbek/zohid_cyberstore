import { Product } from './product.entity';
export declare class Like {
    id: string;
    email: string;
    productId: string;
    createdAt: Date;
    product: Product;
}
