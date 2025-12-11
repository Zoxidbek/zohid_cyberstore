import { Controller, Post, Delete, Get, Param, Body } from '@nestjs/common';
import { LikeService } from './like.service';

@Controller('likes')
export class LikeController {
    constructor(private readonly likeService: LikeService) { }

    @Post(':productId')
    async likeProduct(
        @Param('productId') productId: string,
        @Body() body: { email: string }
    ) {
        return this.likeService.likeProduct(body.email, productId);
    }

    @Delete(':productId')
    async unlikeProduct(
        @Param('productId') productId: string,
        @Body() body: { email: string }
    ) {
        return this.likeService.unlikeProduct(body.email, productId);
    }

    @Get('user/:email')
    async getUserLikes(@Param('email') email: string) {
        return this.likeService.getUserLikes(email);
    }

    @Get('product/:productId')
    async getProductLikes(@Param('productId') productId: string) {
        return this.likeService.getProductLikes(productId);
    }
}