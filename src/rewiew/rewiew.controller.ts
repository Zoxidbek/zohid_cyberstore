// review.controller.ts
import { Controller, Post, Body, Get, Param, Delete, Put, Query } from '@nestjs/common';
import { ReviewService } from './rewiew.service';

@Controller('reviews')
export class ReviewController {
  constructor(private reviewService: ReviewService) {}

  @Post()
  async createReview(
    @Body() body: {
      email: string;
      productId: string;
      rating: number;
      comment?: string;
    }
  ) {
    return await this.reviewService.createReview(
      body.email,
      body.productId,
      body.rating,
      body.comment
    );
  }

  @Get('product/:productId')
  async getProductReviews(@Param('productId') productId: string) {
    const reviews = await this.reviewService.getProductReviews(productId);
    return {
      success: true,
      count: reviews.length,
      reviews: reviews.map(review => ({
        id: review.id,
        email: review.email,
        rating: review.rating,
        comment: review.comment, // ✅ Comment ham bor
        createdAt: review.createdAt
      }))
    };
  }

  @Get('user/:email')
  async getUserReviews(@Param('email') email: string) {
    const reviews = await this.reviewService.getUserReviews(email);
    return {
      success: true,
      count: reviews.length,
      reviews: reviews.map(review => ({
        id: review.id,
        productId: review.productId,
        rating: review.rating,
        comment: review.comment, // ✅ Comment ham bor
        createdAt: review.createdAt
      }))
    };
  }

  @Get('stats/:productId')
  async getReviewStats(@Param('productId') productId: string) {
    return await this.reviewService.getReviewStats(productId);
  }

  @Put(':reviewId')
  async updateReview(
    @Param('reviewId') reviewId: string,
    @Body() body: {
      email: string;
      rating?: number;
      comment?: string;
    }
  ) {
    return await this.reviewService.updateReview(
      body.email,
      reviewId,
      body.rating,
      body.comment
    );
  }

  @Delete(':reviewId')
  async deleteReview(
    @Param('reviewId') reviewId: string,
    @Query('email') email: string
  ) {
    return await this.reviewService.deleteReview(email, reviewId);
  }
}