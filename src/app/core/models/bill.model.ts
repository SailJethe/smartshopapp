import { BillItem } from './bill-item.model';

export interface Bill {
  id: string;
  billNumber: string;
  date: string;
  customerName: string;
  items: BillItem[];
  subtotal: number;
  discount: number;
  gstPercentage: number;
  gstAmount: number;
  grandTotal: number;
}
