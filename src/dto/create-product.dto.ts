import {
  IsString,
  IsNumber,
  IsOptional,
  IsArray,
  Min,
  Max,
  IsUrl,
  IsEnum,
  ValidateIf,
  IsBoolean
} from 'class-validator';
import {
  ProductCategory,
  Color,
  Storage,
  Brand
} from '../enums/category.enum';

export class CreateProductDto {


  @IsString()
  productName: string;

  @IsArray()
  @IsUrl({}, { each: true })
  productImages: string[];

  @IsNumber()
  @Min(0)
  stock: number;

  @IsNumber()
  @Min(0)
  productPrice: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  oldPrice?: number;

  @IsEnum(ProductCategory)
  category: ProductCategory;

  @ValidateIf(dto => dto.category === ProductCategory.PHONE)
  @IsEnum(Color)
  color?: Color;

  @ValidateIf(dto => dto.category === ProductCategory.PHONE)
  @IsEnum(Storage)
  storage?: Storage;

  @ValidateIf(dto =>
    dto.category === ProductCategory.PHONE ||
    dto.category === ProductCategory.SMART_WATCH
  )
  @IsEnum(Brand)
  brand?: Brand;

  @ValidateIf(dto =>
    dto.category === ProductCategory.PHONE ||
    dto.category === ProductCategory.LAPTOP
  )
  @IsNumber()
  @Min(1)
  screenSize?: number;

  @ValidateIf(dto =>
    dto.category === ProductCategory.PHONE ||
    dto.category === ProductCategory.LAPTOP
  )
  @IsString()
  cpu?: string;

  @ValidateIf(dto =>
    dto.category === ProductCategory.PHONE ||
    dto.category === ProductCategory.LAPTOP
  )
  @IsNumber()
  @Min(1)
  numberOfCores?: number;

  @ValidateIf(dto =>
    dto.category === ProductCategory.PHONE ||
    dto.category === ProductCategory.LAPTOP ||
    dto.category === ProductCategory.CAMERA
  )
  @IsString()
  mainCamera?: string;

  @IsOptional()
  @IsString()
  frontCamera?: string;

  @ValidateIf(dto =>
    ['Phone', 'Laptop', 'Smart Watch', 'Headphone']
      .includes(dto.category)
  )
  @IsString()
  batteryCapacity?: string;

  @IsString()
  description: string;

  @IsOptional()
  @IsString()
  weight?: string;

  @IsString()
  guaranteed: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean = true;
}