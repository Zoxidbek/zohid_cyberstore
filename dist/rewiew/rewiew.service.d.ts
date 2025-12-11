import { Repository } from 'typeorm';
import { Review } from '../entities/review.entity';
import { Product } from '../entities/product.entity';
import { Order } from '../entities/order.entity';
export declare class ReviewService {
    private reviewRepository;
    private productRepository;
    private orderRepository;
    constructor(reviewRepository: Repository<Review>, productRepository: Repository<Product>, orderRepository: Repository<Order>);
    createReview(email: string, productId: string, rating: number, comment?: string): Promise<{
        success: boolean;
        message: string;
        review: Review;
    }>;
    private updateProductRating;
    getProductReviews(productId: string): Promise<Review[]>;
    getUserReviews(email: string): Promise<Review[]>;
    updateReview(email: string, reviewId: string, rating?: number, comment?: string): Promise<{
        success: boolean;
        message: string;
        review: Review;
    }>;
    deleteReview(email: string, reviewId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    getReviewStats(productId: string): Promise<{
        success: boolean;
        averageRating: number;
        totalReviews: number;
        ratingDistribution: {
            [key: number]: number;
        };
    }>;
}
