"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReviewService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const review_entity_1 = require("../entities/review.entity");
const product_entity_1 = require("../entities/product.entity");
const order_entity_1 = require("../entities/order.entity");
let ReviewService = class ReviewService {
    reviewRepository;
    productRepository;
    orderRepository;
    constructor(reviewRepository, productRepository, orderRepository) {
        this.reviewRepository = reviewRepository;
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
    }
    async createReview(email, productId, rating, comment) {
        if (rating < 1 || rating > 5) {
            throw new common_1.BadRequestException('Rating 1 dan 5 gacha bo\'lishi kerak');
        }
        const product = await this.productRepository.findOne({
            where: { id: productId, isActive: true }
        });
        if (!product) {
            throw new common_1.NotFoundException('Mahsulot topilmadi');
        }
        const hasPurchased = await this.orderRepository
            .createQueryBuilder('order')
            .innerJoin('order.items', 'items')
            .where('order.email = :email', { email })
            .andWhere('items.productId = :productId', { productId })
            .getCount();
        if (hasPurchased === 0) {
            throw new common_1.ForbiddenException('Faqat sotib olgan mahsulotlarga baho bera olasiz');
        }
        const existingReview = await this.reviewRepository.findOne({
            where: { email, productId }
        });
        if (existingReview) {
            throw new common_1.BadRequestException('Siz allaqachon bu mahsulotga baho bergansiz');
        }
        const review = this.reviewRepository.create({
            email,
            productId,
            rating,
            comment,
        });
        const savedReview = await this.reviewRepository.save(review);
        await this.updateProductRating(productId);
        return {
            success: true,
            message: 'Baho muvaffaqiyatli qo\'shildi',
            review: savedReview
        };
    }
    async updateProductRating(productId) {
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
    async getProductReviews(productId) {
        const product = await this.productRepository.findOne({
            where: { id: productId, isActive: true }
        });
        if (!product) {
            throw new common_1.NotFoundException('Mahsulot topilmadi');
        }
        return this.reviewRepository.find({
            where: { productId },
            order: { createdAt: 'DESC' }
        });
    }
    async getUserReviews(email) {
        return this.reviewRepository.find({
            where: { email },
            order: { createdAt: 'DESC' }
        });
    }
    async updateReview(email, reviewId, rating, comment) {
        const review = await this.reviewRepository.findOne({
            where: { id: reviewId, email }
        });
        if (!review) {
            throw new common_1.NotFoundException('Baho topilmadi yoki sizga ruxsat yo\'q');
        }
        if (rating !== undefined) {
            if (rating < 1 || rating > 5) {
                throw new common_1.BadRequestException('Rating 1 dan 5 gacha bo\'lishi kerak');
            }
            review.rating = rating;
        }
        if (comment !== undefined) {
            review.comment = comment;
        }
        const updatedReview = await this.reviewRepository.save(review);
        await this.updateProductRating(review.productId);
        return {
            success: true,
            message: 'Baho muvaffaqiyatli yangilandi',
            review: updatedReview
        };
    }
    async deleteReview(email, reviewId) {
        const review = await this.reviewRepository.findOne({
            where: { id: reviewId, email }
        });
        if (!review) {
            throw new common_1.NotFoundException('Baho topilmadi yoki sizga ruxsat yo\'q');
        }
        await this.reviewRepository.delete(reviewId);
        await this.updateProductRating(review.productId);
        return {
            success: true,
            message: 'Baho muvaffaqiyatli o\'chirildi'
        };
    }
    async getReviewStats(productId) {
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
};
exports.ReviewService = ReviewService;
exports.ReviewService = ReviewService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(review_entity_1.Review)),
    __param(1, (0, typeorm_1.InjectRepository)(product_entity_1.Product)),
    __param(2, (0, typeorm_1.InjectRepository)(order_entity_1.Order)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], ReviewService);
//# sourceMappingURL=rewiew.service.js.map