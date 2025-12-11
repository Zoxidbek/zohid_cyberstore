import { ReviewService } from './rewiew.service';
export declare class ReviewController {
    private reviewService;
    constructor(reviewService: ReviewService);
    createReview(body: {
        email: string;
        productId: string;
        rating: number;
        comment?: string;
    }): Promise<{
        success: boolean;
        message: string;
        review: import("../entities/review.entity").Review;
    }>;
    getProductReviews(productId: string): Promise<{
        success: boolean;
        count: number;
        reviews: {
            id: string;
            email: string;
            rating: number;
            comment: string;
            createdAt: Date;
        }[];
    }>;
    getUserReviews(email: string): Promise<{
        success: boolean;
        count: number;
        reviews: {
            id: string;
            productId: string;
            rating: number;
            comment: string;
            createdAt: Date;
        }[];
    }>;
    getReviewStats(productId: string): Promise<{
        success: boolean;
        averageRating: number;
        totalReviews: number;
        ratingDistribution: {
            [key: number]: number;
        };
    }>;
    updateReview(reviewId: string, body: {
        email: string;
        rating?: number;
        comment?: string;
    }): Promise<{
        success: boolean;
        message: string;
        review: import("../entities/review.entity").Review;
    }>;
    deleteReview(reviewId: string, email: string): Promise<{
        success: boolean;
        message: string;
    }>;
}
