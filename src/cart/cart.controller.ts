import { Controller, Post, Get, Body, Param, Delete, Patch } from '@nestjs/common';
import { CartService } from './cart.service';

@Controller('cart')
export class CartController {
    constructor(private readonly cartService: CartService) { }

    // add
    @Post('add')
    async addToCart(
        @Body() body: {
            email: string;
            productId: string;
            quantity?: number
        }
    ) {
        const email = body.email || 'guest@example.com';
        return this.cartService.addToCart(email, body.productId, body.quantity || 1);
    }

    // get user cart
    @Get(':email')
    async getUserCart(@Param('email') email: string) {
        return this.cartService.getUserCart(email);
    }

    // update cart quantity
    @Patch(':id')
    async updateQuantity(
        @Param('id') cartId: string,
        @Body() body: { email: string; quantity: number }
    ) {
        return this.cartService.updateCartQuantity(body.email, cartId, body.quantity);
    }

    // remove from cart
    @Delete(':id')
    async removeFromCart(
        @Param('id') cartId: string,
        @Body() body: { email: string }
    ) {
        return this.cartService.removeFromCart(body.email, cartId);
    }

    @Delete('clear/:email')
    async clearCart(@Param('email') email: string) {
        return this.cartService.clearUserCart(email);
    }

    @Get('total/:email')
    async getCartTotal(@Param('email') email: string) {
        return { total: await this.cartService.calculateCartTotal(email) };
    }
}