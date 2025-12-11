import { ProductCategory, Color, Storage, Brand } from '../enums/category.enum';
export declare class CreateProductDto {
    productName: string;
    productImages: string[];
    stock: number;
    productPrice: number;
    oldPrice?: number;
    category: ProductCategory;
    color?: Color;
    storage?: Storage;
    brand?: Brand;
    screenSize?: number;
    cpu?: string;
    numberOfCores?: number;
    mainCamera?: string;
    frontCamera?: string;
    batteryCapacity?: string;
    description: string;
    weight?: string;
    guaranteed: string;
    isActive?: boolean;
}
