import { Component, computed, inject } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { ProductService } from '../../core/services/product.service';

@Component({
  selector: 'app-low-stock',
  imports: [MatCardModule, MatIconModule],
  template: `
    <section class="page-heading"><div><span class="eyebrow">Stock alerts</span><h1>Low Stock</h1><p>Keep an eye on products that need replenishing.</p></div><mat-icon class="alert-icon">notifications_none</mat-icon></section>
    <mat-card class="section-card"><div class="card-heading"><div><h2>Products needing attention</h2><span class="record-count">{{ lowStockProducts().length }} products</span></div></div>@if (lowStockProducts().length) { <div class="table-wrap"><table><thead><tr><th>Product</th><th>SKU</th><th>Current stock</th><th>Minimum stock</th><th>Status</th></tr></thead><tbody>@for (product of lowStockProducts(); track product.id) { <tr><td class="product-name" data-label="Product">{{ product.name }}</td><td data-label="SKU">{{ product.sku }}</td><td data-label="Current stock">{{ product.stockQuantity }}</td><td data-label="Minimum stock">{{ product.minimumStock }}</td><td data-label="Status"><span class="status" [class.status-out]="product.stockQuantity === 0">{{ product.stockQuantity === 0 ? 'Out of Stock' : 'Low Stock' }}</span></td></tr> }</tbody></table></div> } @else { <div class="empty-state"><mat-icon>check_circle</mat-icon><strong>All products are well stocked</strong><span>No replenishment is needed.</span></div> }</mat-card>
  `,
  styles: `
    .alert-icon { color: var(--warning); font-size: 28px; width: 28px; height: 28px; } .section-card { padding: 24px; border: 1px solid var(--border); box-shadow: none; } .card-heading { margin-bottom: 18px; } .record-count { display: block; margin-top: 6px; color: var(--muted); font-size: .82rem; } .table-wrap { overflow: visible; } table { width: 100%; border-collapse: collapse; table-layout: fixed; } th, td { padding: 15px 12px; border-bottom: 1px solid var(--border); text-align: left; overflow-wrap: anywhere; } th { color: var(--muted); font-size: .72rem; letter-spacing: .05em; text-transform: uppercase; } td { color: var(--muted); font-size: .9rem; } th:first-child, td:first-child { padding-left: 0; } .product-name { color: var(--ink); font-weight: 650; } .status { display: inline-flex; padding: 5px 9px; border-radius: 999px; color: var(--warning); background: #fff0d9; font-size: .75rem; font-weight: 650; } .status-out { color: #a33f3f; background: #fbe5e2; } .empty-state { display: grid; place-items: center; gap: 8px; min-height: 240px; color: var(--muted); text-align: center; } .empty-state mat-icon { color: var(--success); font-size: 32px; width: 32px; height: 32px; } @media (max-width: 620px) { table, tbody, tr, td { display: block; width: 100%; min-width: 0; } thead { display: none; } tr { margin-bottom: 12px; padding: 10px 0; border-bottom: 1px solid var(--border); } td { display: flex; justify-content: space-between; gap: 16px; padding: 8px 0; white-space: normal; text-align: right; } td::before { color: var(--muted); content: attr(data-label); font-size: .72rem; font-weight: 700; letter-spacing: .04em; text-align: left; text-transform: uppercase; } }
  `,
})
export class LowStockComponent {
  private readonly productService = inject(ProductService);
  protected readonly lowStockProducts = computed(() => this.productService.getLowStockProducts());
}
