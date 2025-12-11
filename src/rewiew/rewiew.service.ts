// review.service.ts
import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review } from '../entities/review.entity';
import { Product } from '../entities/product.entity';
import { Order } from '../entities/order.entity';

@Injectable()
export class ReviewService {
  constructor(
    @InjectRepository(Review)
    private reviewRepository: Repository<Review>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
  ) {}

  async createReview(
    email: string,
    productId: string,
    rating: number,
    comment?: string
  ): Promise<{ success: boolean; message: string; review: Review }> {
    // Rating tekshirish
    if (rating < 1 || rating > 5) {
      throw new BadRequestException('Rating 1 dan 5 gacha bo\'lishi kerak');
    }

    // Product borligini tekshirish
    const product = await this.productRepository.findOne({
      where: { id: productId, isActive: true }
    });

    if (!product) {
      throw new NotFoundException('Mahsulot topilmadi');
    }

    // User buyurtma berganligini tekshirish (delivered status'siz)
    const hasPurchased = await this.orderRepository
      .createQueryBuilder('order')
      .innerJoin('order.items', 'items')
      .where('order.email = :email', { email })
      .andWhere('items.productId = :productId', { productId })
      .getCount();

    if (hasPurchased === 0) {
      throw new ForbiddenException('Faqat sotib olgan mahsulotlarga baho bera olasiz');
    }

    // Oldin review qo'shganligini tekshirish
    const existingReview = await this.reviewRepository.findOne({
      where: { email, productId }
    });

    if (existingReview) {
      throw new BadRequestException('Siz allaqachon bu mahsulotga baho bergansiz');
    }

    // Review yaratish
    const review = this.reviewRepository.create({
      email,
      productId,
      rating,
      comment,
    });

    const savedReview = await this.reviewRepository.save(review);

    // Product rating yangilash
    await this.updateProductRating(productId);

    return {
      success: true,
      message: 'Baho muvaffaqiyatli qo\'shildi',
      review: savedReview
    };
  }

  private async updateProductRating(productId: string): Promise<void> {
    const reviews = await this.reviewRepository.find({
      where: { productId }
    });

    if (reviews.length === 0) {
      await this.productRepository.update(productId, {
        rating: 0,
        reviewCount: 0
      });
      return;
    }

    const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
    const averageRating = totalRating / reviews.length;
    const roundedRating = Math.round(averageRating * 10) / 10;

    await this.productRepository.update(productId, {
      rating: roundedRating,
      reviewCount: reviews.length
    });
  }

  async getProductReviews(productId: string): Promise<Review[]> {
    // Product borligini tekshirish
    const product = await this.productRepository.findOne({
      where: { id: productId, isActive: true }
    });

    if (!product) {
      throw new NotFoundException('Mahsulot topilmadi');
    }

    return this.reviewRepository.find({
      where: { productId },
      order: { createdAt: 'DESC' }
    });
  }

  async getUserReviews(email: string): Promise<Review[]> {
    return this.reviewRepository.find({
      where: { email },
      order: { createdAt: 'DESC' }
    });
  }

  async updateReview(
    email: string,
    reviewId: string,
    rating?: number,
    comment?: string
  ): Promise<{ success: boolean; message: string; review: Review }> {
    const review = await this.reviewRepository.findOne({
      where: { id: reviewId, email }
    });

    if (!review) {
      throw new NotFoundException('Baho topilmadi yoki sizga ruxsat yo\'q');
    }

    if (rating !== undefined) {
      if (rating < 1 || rating > 5) {
        throw new BadRequestException('Rating 1 dan 5 gacha bo\'lishi kerak');
      }
      review.rating = rating;
    }

    if (comment !== undefined) {
      review.comment = comment;
    }

    const updatedReview = await this.reviewRepository.save(review);
    
    // Product rating yangilash
    await this.updateProductRating(review.productId);

    return {
      success: true,
      message: 'Baho muvaffaqiyatli yangilandi',
      review: updatedReview
    };
  }

  async deleteReview(email: string, reviewId: string): Promise<{ success: boolean; message: string }> {
    const review = await this.reviewRepository.findOne({
      where: { id: reviewId, email }
    });

    if (!review) {
      throw new NotFoundException('Baho topilmadi yoki sizga ruxsat yo\'q');
    }

    await this.reviewRepository.delete(reviewId);
    
    // Product rating yangilash
    await this.updateProductRating(review.productId);

    return {
      success: true,
      message: 'Baho muvaffaqiyatli o\'chirildi'
    };
  }

  async getReviewStats(productId: string): Promise<{
    success: boolean;
    averageRating: number;
    totalReviews: number;
    ratingDistribution: { [key: number]: number };
  }> {
    const reviews = await this.reviewRepository.find({
      where: { productId }
    });

    if (reviews.length === 0) {
      return {
        success: true,
        averageRating: 0,
        totalReviews: 0,
        ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
      };
    }

    const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
    const averageRating = totalRating / reviews.length;
    
    const ratingDistribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    
    reviews.forEach(review => {
      ratingDistribution[review.rating]++;
    });

    return {
      success: true,
      averageRating: Math.round(averageRating * 10) / 10,
      totalReviews: reviews.length,
      ratingDistribution
    };
  }
}