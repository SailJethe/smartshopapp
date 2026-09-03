import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { BillingService } from '../../core/services/billing.service';
import { ProductService } from '../../core/services/product.service';

interface DashboardMetric {
  label: string;
  value: string;
  note: string;
  icon: string;
}

@Component({
  selector: 'app-dashboard',
  imports: [CurrencyPipe, DatePipe, MatCardModule, MatIconModule],
  template: `
    <section class="page-heading"><div><span class="eyebrow">Overview</span><h1>Good morning, admin</h1><p>Here is today's shop activity at a glance.</p></div></section>
    <section class="metric-grid">@for (metric of metrics(); track metric.label) { <mat-card class="metric-card"><mat-icon>{{ metric.icon }}</mat-icon><span>{{ metric.label }}</span><strong>{{ metric.value }}</strong><small>{{ metric.note }}</small></mat-card> }</section>
    <section class="dashboard-grid">
      <mat-card class="section-card"><div class="card-heading"><h2>Recent Bills</h2><span class="record-count">{{ recentBills().length }} latest bills</span></div>@if (recentBills().length) { <div class="table-wrap"><table><thead><tr><th>Bill number</th><th>Date</th><th>Customer</th><th>Total</th></tr></thead><tbody>@for (bill of recentBills(); track bill.id) { <tr><td class="bill-number">{{ bill.billNumber }}</td><td>{{ bill.date | date:'dd/MM/yyyy' }}</td><td>{{ bill.customerName }}</td><td>{{ bill.grandTotal | currency:'INR':'symbol':'1.2-2' }}</td></tr> }</tbody></table></div> } @else { <p class="empty-state">Completed bills will appear here.</p> }</mat-card>
      <mat-card class="section-card"><div class="card-heading"><h2>Low Stock Products</h2><span class="record-count">{{ lowStockProducts().length }} alerts</span></div>@if (lowStockProducts().length) { <div class="table-wrap"><table><thead><tr><th>Product</th><th>Current</th><th>Minimum</th><th>Status</th></tr></thead><tbody>@for (product of lowStockProducts(); track product.id) { <tr><td class="product-name">{{ product.name }}</td><td>{{ product.stockQuantity }}</td><td>{{ product.minimumStock }}</td><td><span class="status" [class.status-out]="product.stockQuantity === 0">{{ product.stockQuantity === 0 ? 'Out of Stock' : 'Low Stock' }}</span></td></tr> }</tbody></table></div> } @else { <p class="empty-state">No stock alerts right now.</p> }</mat-card>
    </section>
  `,
  styles: `
    .metric-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin: 28px 0; } .metric-card { display: grid; gap: 8px; padding: 20px; border: 1px solid var(--border); box-shadow: none; } .metric-card mat-icon { color: var(--accent); } .metric-card span, .metric-card small { color: var(--muted); } .metric-card strong { font-size: 1.8rem; } .dashboard-grid { display: grid; grid-template-columns: 1.4fr 1fr; gap: 16px; } .section-card { min-height: 230px; padding: 24px; border: 1px solid var(--border); box-shadow: none; } .card-heading { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; } .record-count { color: var(--muted); font-size: .78rem; } .table-wrap { overflow-x: auto; margin-top: 20px; } table { width: 100%; border-collapse: collapse; } th, td { padding: 12px 8px; border-bottom: 1px solid var(--border); text-align: left; white-space: nowrap; } th { color: var(--muted); font-size: .7rem; letter-spacing: .04em; text-transform: uppercase; } td { color: var(--muted); font-size: .85rem; } th:first-child, td:first-child { padding-left: 0; } .bill-number, .product-name { color: var(--ink); font-weight: 650; } .status { display: inline-flex; padding: 4px 8px; border-radius: 999px; color: var(--warning); background: #fff0d9; font-size: .7rem; font-weight: 650; } .status-out { color: #a33f3f; background: #fbe5e2; } .empty-state { margin-top: 28px; color: var(--muted); }
    @media (max-width: 900px) { .metric-grid, .dashboard-grid { grid-template-columns: 1fr 1fr; } } @media (max-width: 560px) { .metric-grid, .dashboard-grid { grid-template-columns: 1fr; } .card-heading { flex-direction: column; } }
  `,
})
export class DashboardComponent {
  private readonly productService = inject(ProductService);
  private readonly billingService = inject(BillingService);
  protected readonly lowStockProducts = computed(() => this.productService.getLowStockProducts());
  protected readonly recentBills = computed(() => [...this.billingService.bills()].sort((first, second) => second.date.localeCompare(first.date)).slice(0, 5));
  protected readonly todayBills = computed(() => this.billingService.bills().filter((bill) => this.isToday(bill.date)));
  protected readonly todaySales = computed(() => this.billingService.round(this.todayBills().reduce((total, bill) => total + bill.grandTotal, 0)));
  protected readonly metrics = computed<DashboardMetric[]>(() => [
    { label: "Today's sales", value: this.formatCurrency(this.todaySales()), note: `${this.todayBills().length} bills today`, icon: 'payments' },
    { label: 'Total products', value: String(this.productService.products().length), note: 'Inventory records', icon: 'inventory_2' },
    { label: 'Total stock units', value: String(this.productService.products().reduce((total, product) => total + product.stockQuantity, 0)), note: 'Across all products', icon: 'stacked_bar_chart' },
    { label: 'Low stock', value: String(this.lowStockProducts().length), note: 'Needs attention', icon: 'warning_amber' },
  ]);

  private isToday(date: string): boolean { const value = new Date(date); const today = new Date(); return value.getFullYear() === today.getFullYear() && value.getMonth() === today.getMonth() && value.getDate() === today.getDate(); }
  private formatCurrency(value: number): string { return `₹${value.toFixed(2)}`; }
}
