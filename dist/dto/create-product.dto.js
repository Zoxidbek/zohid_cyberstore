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
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateProductDto = void 0;
const class_validator_1 = require("class-validator");
const category_enum_1 = require("../enums/category.enum");
class CreateProductDto {
    productName;
    productImages;
    stock;
    productPrice;
    oldPrice;
    category;
    color;
    storage;
    brand;
    screenSize;
    cpu;
    numberOfCores;
    mainCamera;
    frontCamera;
    batteryCapacity;
    description;
    weight;
    guaranteed;
    isActive = true;
}
exports.CreateProductDto = CreateProductDto;
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateProductDto.prototype, "productName", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsUrl)({}, { each: true }),
    __metadata("design:type", Array)
], CreateProductDto.prototype, "productImages", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateProductDto.prototype, "stock", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateProductDto.prototype, "productPrice", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateProductDto.prototype, "oldPrice", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(category_enum_1.ProductCategory),
    __metadata("design:type", String)
], CreateProductDto.prototype, "category", void 0);
__decorate([
    (0, class_validator_1.ValidateIf)(dto => dto.category === category_enum_1.ProductCategory.PHONE),
    (0, class_validator_1.IsEnum)(category_enum_1.Color),
    __metadata("design:type", String)
], CreateProductDto.prototype, "color", void 0);
__decorate([
    (0, class_validator_1.ValidateIf)(dto => dto.category === category_enum_1.ProductCategory.PHONE),
    (0, class_validator_1.IsEnum)(category_enum_1.Storage),
    __metadata("design:type", String)
], CreateProductDto.prototype, "storage", void 0);
__decorate([
    (0, class_validator_1.ValidateIf)(dto => dto.category === category_enum_1.ProductCategory.PHONE ||
        dto.category === category_enum_1.ProductCategory.SMART_WATCH),
    (0, class_validator_1.IsEnum)(category_enum_1.Brand),
    __metadata("design:type", String)
], CreateProductDto.prototype, "brand", void 0);
__decorate([
    (0, class_validator_1.ValidateIf)(dto => dto.category === category_enum_1.ProductCategory.PHONE ||
        dto.category === category_enum_1.ProductCategory.LAPTOP),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], CreateProductDto.prototype, "screenSize", void 0);
__decorate([
    (0, class_validator_1.ValidateIf)(dto => dto.category === category_enum_1.ProductCategory.PHONE ||
        dto.category === category_enum_1.ProductCategory.LAPTOP),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateProductDto.prototype, "cpu", void 0);
__decorate([
    (0, class_validator_1.ValidateIf)(dto => dto.category === category_enum_1.ProductCategory.PHONE ||
        dto.category === category_enum_1.ProductCategory.LAPTOP),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], CreateProductDto.prototype, "numberOfCores", void 0);
__decorate([
    (0, class_validator_1.ValidateIf)(dto => dto.category === category_enum_1.ProductCategory.PHONE ||
        dto.category === category_enum_1.ProductCategory.LAPTOP ||
        dto.category === category_enum_1.ProductCategory.CAMERA),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateProductDto.prototype, "mainCamera", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateProductDto.prototype, "frontCamera", void 0);
__decorate([
    (0, class_validator_1.ValidateIf)(dto => ['Phone', 'Laptop', 'Smart Watch', 'Headphone']
        .includes(dto.category)),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateProductDto.prototype, "batteryCapacity", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateProductDto.prototype, "description", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateProductDto.prototype, "weight", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateProductDto.prototype, "guaranteed", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateProductDto.prototype, "isActive", void 0);
//# sourceMappingURL=create-product.dto.js.map