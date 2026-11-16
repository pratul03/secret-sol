import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CompanyId,
  CurrentUser,
  RequireFeature,
  RequirePermission,
} from '@/core/common/decorators';
import { FEATURE } from '@/core/common/constants';
import {
  CreateCategoryDto,
  CreateProductDto,
  CreateUomDto,
  QueryProductDto,
  UpdateCategoryDto,
  UpdateProductDto,
} from './dto';
import { InventoryService } from './inventory.service';

@ApiTags('ERP - Products & Master Data')
@ApiBearerAuth()
@RequireFeature(FEATURE.INVENTORY)
@Controller('api/v1/inventory')
export class ProductsController {
  constructor(private readonly inventoryService: InventoryService) {}

  // --- UOM ---
  @Post('uom')
  @ApiOperation({ summary: 'Create a unit of measurement' })
  @RequirePermission('inventory.uom.create')
  async createUom(@CompanyId() companyId: string, @Body() dto: CreateUomDto) {
    return this.inventoryService.createUom(companyId, dto);
  }

  @Get('uom')
  @ApiOperation({ summary: 'List all units of measurement' })
  @RequirePermission('inventory.uom.read')
  async listUoms(@CompanyId() companyId: string) {
    return this.inventoryService.listUoms(companyId);
  }

  // --- Categories ---
  @Post('categories')
  @ApiOperation({ summary: 'Create a product category' })
  @RequirePermission('inventory.categories.create')
  async createCategory(@CompanyId() companyId: string, @Body() dto: CreateCategoryDto) {
    return this.inventoryService.createCategory(companyId, dto);
  }

  @Get('categories')
  @ApiOperation({ summary: 'List hierarchical product categories' })
  @RequirePermission('inventory.categories.read')
  async listCategories(@CompanyId() companyId: string) {
    return this.inventoryService.listCategories(companyId);
  }

  @Patch('categories/:id')
  @ApiOperation({ summary: 'Update product category' })
  @RequirePermission('inventory.categories.update')
  async updateCategory(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @Body() dto: UpdateCategoryDto,
  ) {
    return this.inventoryService.updateCategory(companyId, id, dto);
  }

  // --- Products ---
  @Post('products')
  @ApiOperation({ summary: 'Create a product item' })
  @RequirePermission('inventory.products.create')
  async createProduct(
    @CompanyId() companyId: string,
    @Body() dto: CreateProductDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.inventoryService.createProduct(companyId, dto, actor);
  }

  @Get('products')
  @ApiOperation({ summary: 'List products with pagination and search' })
  @RequirePermission('inventory.products.read')
  async listProducts(@CompanyId() companyId: string, @Query() query: QueryProductDto) {
    return this.inventoryService.listProducts(companyId, query);
  }

  @Get('products/:id')
  @ApiOperation({ summary: 'Get product profile with current stock balance' })
  @RequirePermission('inventory.products.read')
  async getProductById(@CompanyId() companyId: string, @Param('id') id: string) {
    return this.inventoryService.getProductById(companyId, id);
  }

  @Patch('products/:id')
  @ApiOperation({ summary: 'Update product information' })
  @RequirePermission('inventory.products.update')
  async updateProduct(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @Body() dto: UpdateProductDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.inventoryService.updateProduct(companyId, id, dto, actor);
  }

  @Delete('products/:id')
  @ApiOperation({ summary: 'Soft delete product' })
  @RequirePermission('inventory.products.delete')
  async deleteProduct(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.inventoryService.deleteProduct(companyId, id, actor);
  }
}
