import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cart } from '../entities/cart.entity';
import { Product } from '../entities/product.entity';

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(Cart)
    private cartRepository: Repository<Cart>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
  ) {}

  // add
  async addToCart(email: string, productId: string, quantity: number = 1): Promise<Cart> {
    const product = await this.productRepository.findOne({ 
      where: { id: productId, isActive: true } 
    });
    
    if (!product) {
      throw new NotFoundException('product not found');
    }

    if (product.stock < quantity) {
      throw new BadRequestException('product not enough');
    }

    const existingCart = await this.cartRepository.findOne({
      where: { email, productId, isOrdered: false }
    });

    if (existingCart) {
      existingCart.quantity += quantity;
      existingCart.price = product.productPrice;
      return await this.cartRepository.save(existingCart);
    }

    const cartItem = this.cartRepository.create({
      email,
      productId,
      quantity,
      price: product.productPrice,
      isOrdered: false
    });

    return await this.cartRepository.save(cartItem);
  }

  async getUserCart(email: string): Promise<Cart[]> {
    return this.cartRepository.find({
      where: { email, isOrdered: false }
    });
  }

  async updateCartQuantity(email: string, cartId: string, quantity: number): Promise<Cart> {
    const cartItem = await this.cartRepository.findOne({
      where: { id: cartId, email, isOrdered: false }
    });

    if (!cartItem) {
      throw new NotFoundException('cart item not found');
    }

    const product = await this.productRepository.findOne({ 
      where: { id: cartItem.productId } 
    });
    
    if (!product || product.stock < quantity) {
      throw new BadRequestException('product not enough');
    }

    cartItem.quantity = quantity;
    return await this.cartRepository.save(cartItem);
  }

  async removeFromCart(email: string, cartId: string): Promise<void> {
    const result = await this.cartRepository.delete({ id: cartId, email });
    
    if (result.affected === 0) {
      throw new NotFoundException('cart item not found');
    }
  }

  async clearUserCart(email: string): Promise<void> {
    await this.cartRepository.delete({ email, isOrdered: false });
  }

  async calculateCartTotal(email: string): Promise<number> {
    const cartItems = await this.getUserCart(email);
    
    return cartItems.reduce((total, item) => {
      return total + (item.price * item.quantity);
    }, 0);
  }
}