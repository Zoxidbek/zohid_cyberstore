import { Repository } from 'typeorm';
import { Cart } from '../entities/cart.entity';
import { Product } from '../entities/product.entity';
export declare class CartService {
    private cartRepository;
    private productRepository;
    constructor(cartRepository: Repository<Cart>, productRepository: Repository<Product>);
    addToCart(email: string, productId: string, quantity?: number): Promise<Cart>;
    getUserCart(email: string): Promise<Cart[]>;
    updateCartQuantity(email: string, cartId: string, quantity: number): Promise<Cart>;
    removeFromCart(email: string, cartId: string): Promise<void>;
    clearUserCart(email: string): Promise<void>;
    calculateCartTotal(email: string): Promise<number>;
}
