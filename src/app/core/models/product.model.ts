export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  sellingPrice: number;
  stockQuantity: number;
  minimumStock: number;
  createdAt: string;
  updatedAt: string;
}

export type StockStatus = 'In Stock' | 'Low Stock' | 'Out of Stock';
