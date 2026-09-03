import { CurrencyPipe, DatePipe } from '@angular/common';
import { AfterViewInit, Component, ElementRef, inject, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Bill } from '../../core/models/bill.model';

@Component({
  selector: 'app-invoice-preview',
  imports: [CurrencyPipe, DatePipe, MatButtonModule, MatIconModule],
  template: `
    <article class="invoice-card" id="invoice" tabindex="-1">
      <div class="invoice-heading">
        <div><span class="eyebrow">Invoice preview</span><h2>SMARTSHOP</h2><p>Inventory &amp; Billing Management</p></div>
        <div class="invoice-meta"><span><strong>Bill No:</strong> {{ bill().billNumber }}</span><span><strong>Date:</strong> {{ bill().date | date:'dd/MM/yyyy' }}</span><span><strong>Customer:</strong> {{ bill().customerName }}</span></div>
      </div>
      <table class="invoice-table"><thead><tr><th>Product</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead><tbody>@for (item of bill().items; track item.productId) { <tr><td>{{ item.productName }}</td><td>{{ item.quantity }}</td><td>{{ item.price | currency:'INR':'symbol':'1.2-2' }}</td><td>{{ item.total | currency:'INR':'symbol':'1.2-2' }}</td></tr> }</tbody></table>
      <div class="invoice-totals"><span>Subtotal <strong>{{ bill().subtotal | currency:'INR':'symbol':'1.2-2' }}</strong></span><span>Discount <strong>{{ bill().discount | currency:'INR':'symbol':'1.2-2' }}</strong></span><span>GST ({{ bill().gstPercentage }}%) <strong>{{ bill().gstAmount | currency:'INR':'symbol':'1.2-2' }}</strong></span><span class="invoice-grand-total">Grand Total <strong>{{ bill().grandTotal | currency:'INR':'symbol':'1.2-2' }}</strong></span></div>
      <p class="invoice-thanks">Thank you for shopping!</p>
      <div class="invoice-actions"><button mat-stroked-button type="button" (click)="print()"><mat-icon>print</mat-icon>Print Bill</button><button mat-flat-button color="primary" type="button" (click)="completeRequested.emit()"><mat-icon>check_circle</mat-icon>Complete Sale</button></div>
    </article>
  `,
  styles: `
    .invoice-card { min-height: auto; margin-top: 16px; padding: 24px; border: 1px solid var(--border); box-shadow: none; background: var(--surface); }
    .invoice-heading { display: flex; justify-content: space-between; gap: 20px; padding-bottom: 24px; border-bottom: 2px solid var(--ink); }
    .invoice-heading h2 { margin-top: 8px; font-size: 1.35rem; letter-spacing: .06em; }
    .invoice-heading p { margin-top: 4px; color: var(--muted); font-size: .8rem; }
    .invoice-meta { display: grid; align-content: end; gap: 5px; color: var(--muted); font-size: .82rem; text-align: right; }
    .invoice-meta strong { color: var(--ink); }
    .invoice-table { width: 100%; margin-top: 20px; border-collapse: collapse; }
    .invoice-table th, .invoice-table td { padding: 10px 8px; border-bottom: 1px solid var(--border); text-align: left; }
    .invoice-table th { color: var(--muted); font-size: .72rem; text-transform: uppercase; }
    .invoice-table th:not(:first-child), .invoice-table td:not(:first-child) { text-align: right; }
    .invoice-totals { display: grid; gap: 8px; max-width: 300px; margin: 20px 0 0 auto; color: var(--muted); font-size: .88rem; }
    .invoice-totals span { display: flex; justify-content: space-between; gap: 24px; }
    .invoice-totals strong { color: var(--ink); }
    .invoice-grand-total { margin-top: 4px; padding-top: 10px; border-top: 1px solid var(--ink); color: var(--ink) !important; font-size: 1rem; }
    .invoice-grand-total strong { color: var(--accent); font-size: 1.15rem; }
    .invoice-thanks { margin-top: 28px; color: var(--muted); text-align: center; }
    .invoice-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 24px; }
    @media (max-width: 620px) { .invoice-heading { align-items: stretch; flex-direction: column; } .invoice-meta { text-align: left; } .invoice-actions { flex-direction: column; } }
    @media print { .invoice-card { margin: 0; border: 0; padding: 0; } .invoice-actions { display: none; } }
  `,
})
export class InvoicePreviewComponent implements AfterViewInit {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly bill = input.required<Bill>();
  readonly autoPrint = input(false);
  readonly completeRequested = output<void>();
  readonly printCompleted = output<void>();

  ngAfterViewInit(): void {
    setTimeout(() => {
      const invoice = this.host.nativeElement.querySelector<HTMLElement>('#invoice');
      invoice?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      invoice?.focus({ preventScroll: true });
      if (this.autoPrint()) this.print();
    }, 0);
  }

  protected print(): void {
    const invoice = this.host.nativeElement.querySelector<HTMLElement>('#invoice');
    if (!invoice) return;

    const printCopy = document.createElement('div');
    printCopy.className = 'invoice-print-root';
    printCopy.innerHTML = invoice.outerHTML;
    document.body.appendChild(printCopy);
    document.body.classList.add('printing-invoice');
    window.addEventListener('afterprint', () => {
      document.body.classList.remove('printing-invoice');
      printCopy.remove();
      this.printCompleted.emit();
    }, { once: true });
    window.print();
  }
}
