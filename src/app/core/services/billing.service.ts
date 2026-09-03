import { Injectable, signal } from '@angular/core';
import { BillItem } from '../models/bill-item.model';
import { Bill } from '../models/bill.model';
import { ProductService } from './product.service';
import { StorageService } from './storage.service';

const BILLS_KEY = 'smartshop_bills';

export interface BillingTotals {
  subtotal: number;
  discount: number;
  gstPercentage: number;
  gstAmount: number;
  grandTotal: number;
}

@Injectable({ providedIn: 'root' })
export class BillingService {
  readonly bills = signal<Bill[]>([]);

  constructor(
    private readonly storage: StorageService,
    private readonly productService: ProductService,
  ) {
    this.bills.set(this.storage.get<Bill[]>(BILLS_KEY, []));
  }

  calculateTotals(items: BillItem[], discount: number, gstPercentage: number): BillingTotals {
    const subtotal = this.round(items.reduce((total, item) => total + item.total, 0));
    const safeDiscount = Math.min(Math.max(discount, 0), subtotal);
    const safeGstPercentage = Math.max(gstPercentage, 0);
    const taxableAmount = subtotal - safeDiscount;
    const gstAmount = this.round((taxableAmount * safeGstPercentage) / 100);

    return {
      subtotal,
      discount: this.round(safeDiscount),
      gstPercentage: safeGstPercentage,
      gstAmount,
      grandTotal: this.round(taxableAmount + gstAmount),
    };
  }

  round(value: number): number {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }

  createDraftBill(
    items: BillItem[],
    customerName: string,
    discount: number,
    gstPercentage: number,
  ): Bill {
    const totals = this.calculateTotals(items, discount, gstPercentage);
    return {
      id: crypto.randomUUID(),
      billNumber: this.nextBillNumber(),
      date: new Date().toISOString(),
      customerName: customerName.trim() || 'Walk-in Customer',
      items: items.map((item) => ({ ...item })),
      ...totals,
    };
  }

  completeSale(bill: Bill): boolean {
    if (
      this.bills().some((savedBill) => savedBill.id === bill.id) ||
      !this.productService.reduceStock(bill.items)
    ) {
      return false;
    }

    this.bills.update((bills) => [...bills, bill]);
    this.storage.set(BILLS_KEY, this.bills());
    return true;
  }

  private nextBillNumber(): string {
    const highestNumber = this.bills().reduce((highest, bill) => {
      const number = Number(bill.billNumber.replace('SB-', '')) || 0;
      return Math.max(highest, number);
    }, 0);
    return `SB-${String(highestNumber + 1).padStart(4, '0')}`;
  }
}
