import { Injectable, signal } from '@angular/core';
import { BillItem } from '../models/bill-item.model';
import { Product, StockStatus } from '../models/product.model';
import { StorageService } from './storage.service';

const PRODUCTS_KEY = 'smartshop_products';

@Injectable({ providedIn: 'root' })
export class ProductService {
  readonly products = signal<Product[]>([]);

  constructor(private readonly storage: StorageService) {
    const storedProducts = this.storage.get<Product[]>(PRODUCTS_KEY, []);
    this.products.set(storedProducts.length > 0 ? storedProducts : this.createSampleProducts());
    this.persist();
  }

  addProduct(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Product {
    const now = new Date().toISOString();
    const createdProduct: Product = {
      ...product,
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
    };
    this.products.update((products) => [...products, createdProduct]);
    this.persist();
    return createdProduct;
  }

  updateProduct(
    id: string,
    changes: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>,
  ): Product | undefined {
    const existingProduct = this.products().find((product) => product.id === id);
    if (!existingProduct) {
      return undefined;
    }

    const updatedProduct: Product = {
      ...existingProduct,
      ...changes,
      updatedAt: new Date().toISOString(),
    };
    this.products.update((products) =>
      products.map((product) => (product.id === id ? updatedProduct : product)),
    );
    this.persist();
    return updatedProduct;
  }

  deleteProduct(id: string): void {
    this.products.update((products) => products.filter((product) => product.id !== id));
    this.persist();
  }

  hasSku(sku: string, ignoredId?: string): boolean {
    const normalizedSku = sku.trim().toLowerCase();
    return this.products().some(
      (product) => product.id !== ignoredId && product.sku.toLowerCase() === normalizedSku,
    );
  }

  getStatus(product: Product): StockStatus {
    if (product.stockQuantity === 0) {
      return 'Out of Stock';
    }
    return product.stockQuantity <= product.minimumStock ? 'Low Stock' : 'In Stock';
  }

  getLowStockProducts(): Product[] {
    return this.products().filter((product) => product.stockQuantity <= product.minimumStock);
  }

  reduceStock(items: Pick<BillItem, 'productId' | 'quantity'>[]): boolean {
    const currentProducts = this.products();
    const canReduce = items.every((item) => {
      const product = currentProducts.find((entry) => entry.id === item.productId);
      return product !== undefined && item.quantity > 0 && product.stockQuantity >= item.quantity;
    });
    if (!canReduce) {
      return false;
    }

    const updatedProducts = currentProducts.map((product) => {
      const item = items.find((entry) => entry.productId === product.id);
      return item
        ? {
            ...product,
            stockQuantity: product.stockQuantity - item.quantity,
            updatedAt: new Date().toISOString(),
          }
        : product;
    });
    this.products.set(updatedProducts);
    this.persist();
    return true;
  }

  private persist(): void {
    this.storage.set(PRODUCTS_KEY, this.products());
  }

  private createSampleProducts(): Product[] {
    const now = new Date().toISOString();
    return [
      ['Milk 1L', 'MLK001', 'Dairy', 60, 24, 6],
      ['Bread', 'BRD001', 'Bakery', 40, 18, 5],
      ['Tata Salt', 'SALT001', 'Groceries', 28, 30, 8],
      ['Sugar 1kg', 'SUG001', 'Groceries', 52, 25, 6],
      ['Rice 5kg', 'RICE005', 'Groceries', 320, 12, 4],
      ['Wheat Flour 5kg', 'FLOUR005', 'Groceries', 285, 10, 3],
      ['Tea 250g', 'TEA250', 'Beverages', 145, 16, 5],
      ['Coffee 100g', 'COF100', 'Beverages', 110, 14, 4],
      ['Biscuits', 'BIS001', 'Snacks', 30, 20, 6],
      ['Potato Chips', 'CHIP001', 'Snacks', 20, 35, 10],
      ['Cold Drink', 'DRK001', 'Beverages', 45, 22, 6],
      ['Mineral Water', 'WTR001', 'Beverages', 20, 40, 12],
      ['Soap', 'SOAP001', 'Personal Care', 38, 15, 5],
      ['Shampoo', 'SHMP001', 'Personal Care', 125, 9, 3],
      ['Toothpaste', 'TP001', 'Personal Care', 95, 13, 4],
    ].map(([name, sku, category, sellingPrice, stockQuantity, minimumStock], index) => ({
      id: `sample-${index + 1}`,
      name: name as string,
      sku: sku as string,
      category: category as string,
      sellingPrice: sellingPrice as number,
      stockQuantity: stockQuantity as number,
      minimumStock: minimumStock as number,
      createdAt: now,
      updatedAt: now,
    }));
  }
}
