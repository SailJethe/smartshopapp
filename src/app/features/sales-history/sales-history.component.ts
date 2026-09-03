import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Bill } from '../../core/models/bill.model';
import { BillingService } from '../../core/services/billing.service';
import { InvoicePreviewComponent } from '../billing/invoice-preview.component';

@Component({
  selector: 'app-sales-history',
  imports: [CurrencyPipe, DatePipe, InvoicePreviewComponent, MatButtonModule, MatCardModule, MatFormFieldModule, MatIconModule, MatInputModule, MatTooltipModule],
  template: `
    <section class="page-heading"><div><span class="eyebrow">Completed sales</span><h1>Sales History</h1><p>Review completed bills and reprint invoices.</p></div></section>
    <mat-card class="section-card">
      <div class="card-toolbar"><div><h2>All Bills</h2><span class="record-count">{{ filteredBills().length }} completed bills</span></div><mat-form-field appearance="outline" class="search-field"><mat-label>Search bills</mat-label><mat-icon matPrefix>search</mat-icon><input matInput placeholder="Bill number or customer" (input)="onSearch($event)" /></mat-form-field></div>
      @if (filteredBills().length) { <div class="table-wrap"><table><thead><tr><th>Bill number</th><th>Date</th><th>Customer</th><th>Items</th><th>Total</th><th class="actions-heading">Actions</th></tr></thead><tbody>@for (bill of filteredBills(); track bill.id) { <tr><td class="bill-number" data-label="Bill number">{{ bill.billNumber }}</td><td data-label="Date">{{ bill.date | date:'dd/MM/yyyy' }}</td><td data-label="Customer">{{ bill.customerName }}</td><td data-label="Items">{{ bill.items.length }}</td><td data-label="Total">{{ bill.grandTotal | currency:'INR':'symbol':'1.2-2' }}</td><td class="actions" data-label="Actions"><button mat-icon-button aria-label="View bill" matTooltip="View bill" (click)="viewBill(bill)"><mat-icon>visibility</mat-icon></button><button mat-icon-button aria-label="Print bill" matTooltip="Print bill" (click)="printBill(bill)"><mat-icon>print</mat-icon></button></td></tr> }</tbody></table></div> } @else { <div class="empty-state"><mat-icon>receipt_long</mat-icon><strong>No completed bills found</strong><span>Completed sales will appear here.</span></div> }
    </mat-card>
    @if (selectedBill(); as bill) { <app-invoice-preview [bill]="bill" [autoPrint]="printBillId() === bill.id" (printCompleted)="finishPrint()" (completeRequested)="closeBill()" /> }
  `,
  styles: `
    .section-card { padding: 24px; border: 1px solid var(--border); box-shadow: none; } .card-toolbar { display: flex; align-items: flex-start; justify-content: space-between; gap: 20px; margin-bottom: 18px; } .record-count { display: block; margin-top: 6px; color: var(--muted); font-size: .82rem; } .search-field { width: min(100%, 300px); } .table-wrap { overflow: visible; } table { width: 100%; border-collapse: collapse; table-layout: fixed; } th, td { padding: 15px 12px; border-bottom: 1px solid var(--border); text-align: left; overflow-wrap: anywhere; } th { color: var(--muted); font-size: .72rem; letter-spacing: .05em; text-transform: uppercase; } td { color: var(--muted); font-size: .9rem; } th:first-child, td:first-child { padding-left: 0; } .bill-number { color: var(--ink); font-weight: 650; } .actions-heading, .actions { padding-right: 0; text-align: right; } .actions button { color: var(--muted); } .empty-state { display: grid; place-items: center; gap: 8px; min-height: 240px; color: var(--muted); text-align: center; } .empty-state mat-icon { color: var(--accent); font-size: 32px; width: 32px; height: 32px; } @media (max-width: 620px) { .card-toolbar { flex-direction: column; } .search-field { width: 100%; } table, tbody, tr, td { display: block; width: 100%; min-width: 0; } thead { display: none; } tr { margin-bottom: 12px; padding: 10px 0; border-bottom: 1px solid var(--border); } td { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 8px 0; white-space: normal; text-align: right; } td::before { color: var(--muted); content: attr(data-label); font-size: .72rem; font-weight: 700; letter-spacing: .04em; text-align: left; text-transform: uppercase; } th:first-child, td:first-child, th:last-child, td:last-child { padding-left: 0; padding-right: 0; } .actions { justify-content: flex-end; } .actions::before { margin-right: auto; } }
  `,
})
export class SalesHistoryComponent {
  private readonly billingService = inject(BillingService);
  private readonly searchTerm = signal('');
  protected readonly selectedBill = signal<Bill | undefined>(undefined);
  protected readonly printBillId = signal<string | undefined>(undefined);
  protected readonly filteredBills = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    return [...this.billingService.bills()].sort((first, second) => second.date.localeCompare(first.date)).filter((bill) => !query || bill.billNumber.toLowerCase().includes(query) || bill.customerName.toLowerCase().includes(query));
  });

  protected onSearch(event: Event): void { this.searchTerm.set((event.target as HTMLInputElement).value); }
  protected viewBill(bill: Bill): void { this.printBillId.set(undefined); this.selectedBill.set(bill); }
  protected printBill(bill: Bill): void { this.selectedBill.set(undefined); this.printBillId.set(bill.id); setTimeout(() => this.selectedBill.set(bill), 0); }
  protected finishPrint(): void { this.printBillId.set(undefined); }
  protected closeBill(): void { this.selectedBill.set(undefined); }
}
