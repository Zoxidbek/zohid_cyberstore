import { Repository } from 'typeorm';
import { Like } from '../entities/like.entity';
import { Product } from '../entities/product.entity';
export declare class LikeService {
    private likeRepository;
    private productRepository;
    constructor(likeRepository: Repository<Like>, productRepository: Repository<Product>);
    likeProduct(email: string, productId: string): Promise<any>;
    unlikeProduct(email: string, productId: string): Promise<any>;
    getUserLikes(email: string): Promise<Like[]>;
    getProductLikes(productId: string): Promise<{
        likes: Like[];
        count: number;
    }>;
}
