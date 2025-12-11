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
exports.LikeService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const like_entity_1 = require("../entities/like.entity");
const product_entity_1 = require("../entities/product.entity");
let LikeService = class LikeService {
    likeRepository;
    productRepository;
    constructor(likeRepository, productRepository) {
        this.likeRepository = likeRepository;
        this.productRepository = productRepository;
    }
    async likeProduct(email, productId) {
        const product = await this.productRepository.findOne({
            where: { id: productId, isActive: true }
        });
        if (!product) {
            throw new common_1.BadRequestException('Mahsulot topilmadi');
        }
        const existingLike = await this.likeRepository.findOne({
            where: { email, productId }
        });
        if (existingLike) {
            throw new common_1.ConflictException('Siz allaqachon bu mahsulotga like bosgansiz');
        }
        const like = this.likeRepository.create({
            email,
            productId
        });
        await this.likeRepository.save(like);
        product.likeCount = (product.likeCount || 0) + 1;
        await this.productRepository.save(product);
        return {
            success: true,
            message: 'Mahsulotga like qo\'shildi',
            likeCount: product.likeCount
        };
    }
    async unlikeProduct(email, productId) {
        const like = await this.likeRepository.findOne({
            where: { email, productId }
        });
        if (!like) {
            throw new common_1.BadRequestException('Like topilmadi');
        }
        await this.likeRepository.remove(like);
        const product = await this.productRepository.findOne({
            where: { id: productId }
        });
        if (product) {
            product.likeCount = Math.max(0, (product.likeCount || 1) - 1);
            await this.productRepository.save(product);
        }
        return {
            success: true,
            message: 'Like olib tashlandi',
            likeCount: product?.likeCount || 0
        };
    }
    async getUserLikes(email) {
        return this.likeRepository.find({
            where: { email },
            relations: ['product'],
            order: { createdAt: 'DESC' }
        });
    }
    async getProductLikes(productId) {
        const [likes, count] = await this.likeRepository.findAndCount({
            where: { productId },
            relations: ['product'],
            order: { createdAt: 'DESC' }
        });
        return { likes, count };
    }
};
exports.LikeService = LikeService;
exports.LikeService = LikeService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(like_entity_1.Like)),
    __param(1, (0, typeorm_1.InjectRepository)(product_entity_1.Product)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], LikeService);
//# sourceMappingURL=like.service.js.map