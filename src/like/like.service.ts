import { Injectable, BadRequestException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Like } from '../entities/like.entity';
import { Product } from '../entities/product.entity';

@Injectable()
export class LikeService {
    constructor(
        @InjectRepository(Like)
        private likeRepository: Repository<Like>,
        @InjectRepository(Product)
        private productRepository: Repository<Product>,
    ) { }

    async likeProduct(email: string, productId: string): Promise<any> {
        const product = await this.productRepository.findOne({
            where: { id: productId, isActive: true }
        });

        if (!product) {
            throw new BadRequestException('Mahsulot topilmadi');
        }

        const existingLike = await this.likeRepository.findOne({
            where: { email, productId }
        });

        if (existingLike) {
            throw new ConflictException('Siz allaqachon bu mahsulotga like bosgansiz');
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

    async unlikeProduct(email: string, productId: string): Promise<any> {
        const like = await this.likeRepository.findOne({
            where: { email, productId }
        });

        if (!like) {
            throw new BadRequestException('Like topilmadi');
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
    async getUserLikes(email: string): Promise<Like[]> {
        return this.likeRepository.find({
            where: { email },
            relations: ['product'],
            order: { createdAt: 'DESC' }
        });
    }

    async getProductLikes(productId: string): Promise<{ likes: Like[], count: number }> {
        const [likes, count] = await this.likeRepository.findAndCount({
            where: { productId },
            relations: ['product'],
            order: { createdAt: 'DESC' }
        });

        return { likes, count };
    }
}