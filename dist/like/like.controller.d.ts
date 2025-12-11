import { LikeService } from './like.service';
export declare class LikeController {
    private readonly likeService;
    constructor(likeService: LikeService);
    likeProduct(productId: string, body: {
        email: string;
    }): Promise<any>;
    unlikeProduct(productId: string, body: {
        email: string;
    }): Promise<any>;
    getUserLikes(email: string): Promise<import("../entities/like.entity").Like[]>;
    getProductLikes(productId: string): Promise<{
        likes: import("../entities/like.entity").Like[];
        count: number;
    }>;
}
