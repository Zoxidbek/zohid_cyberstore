import { Controller, Get, Post, Body, Patch, Param, Delete, Query, Req, UseGuards } from '@nestjs/common';
import { ProductsService } from './products.service';
import { AuthGuard } from 'src/guards/auth.guard';

@Controller('products')
@UseGuards(AuthGuard)
export class ProductsController {
  constructor(private readonly productsService: ProductsService) { }

  // add
  @Post('add_product')
  async create(@Body() productData: any, @Req() req: any) {
    const sellerId = req.user.sellerId.toString()
    return this.productsService.create(productData, sellerId);
  }

  // update
  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateData: any,
    @Req() req: any
  ) {
    const sellerId = req.user.sellerId.toString();
    return this.productsService.update(id, updateData, sellerId);
  }

  // delete
  @Delete(':id')
  async remove(@Param('id') id: string, @Req() req: any) {
    const sellerId = req.user.sellerId.toString();
    return this.productsService.remove(id, sellerId);
  }

  @Get('my-products')
  async getMyProducts(@Req() req: any) {
    const sellerId = req.user.sellerId
    return this.productsService.getMyProducts(sellerId);
  }

  @Get('get_all_products')
  async findAll() {
    return this.productsService.findAll();
  }

@Get(':id')
async findOne(@Param('id') id: string) {
  const product = await this.productsService.findOne(id);
  
  return {
    id: product.id,
    productName: product.productName,
    productPrice: product.productPrice,
    rating: product.rating,
    reviewCount: product.reviewCount,
  };
}


  @Get('seller/:sellerId')
  async findBySeller(@Param('sellerId') sellerId: string) {
    return this.productsService.findBySeller(sellerId);
  }

  @Get('category/:category')
  async findByCategory(@Param('category') category: string) {
    return this.productsService.findByCategory(category);
  }
}