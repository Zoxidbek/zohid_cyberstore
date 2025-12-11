import { CartService } from './cart.service';
export declare class CartController {
    private readonly cartService;
    constructor(cartService: CartService);
    addToCart(body: {
        email: string;
        productId: string;
        quantity?: number;
    }): Promise<import("../entities/cart.entity").Cart>;
    getUserCart(email: string): Promise<import("../entities/cart.entity").Cart[]>;
    updateQuantity(cartId: string, body: {
        email: string;
        quantity: number;
    }): Promise<import("../entities/cart.entity").Cart>;
    removeFromCart(cartId: string, body: {
        email: string;
    }): Promise<void>;
    clearCart(email: string): Promise<void>;
    getCartTotal(email: string): Promise<{
        total: number;
    }>;
}
