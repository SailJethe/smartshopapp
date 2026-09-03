import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-dashboard',
  imports: [MatCardModule, MatIconModule],
  template: `
    <section class="page-heading"><div><span class="eyebrow">Overview</span><h1>Good morning, admin</h1><p>Here is today's shop activity at a glance.</p></div></section>
    <section class="metric-grid">
      @for (metric of metrics; track metric.label) {
        <mat-card class="metric-card"><mat-icon>{{ metric.icon }}</mat-icon><span>{{ metric.label }}</span><strong>{{ metric.value }}</strong><small>{{ metric.note }}</small></mat-card>
      }
    </section>
    <section class="dashboard-grid"><mat-card class="section-card"><h2>Recent Bills</h2><p class="empty-state">Completed bills will appear here.</p></mat-card><mat-card class="section-card"><h2>Low Stock Products</h2><p class="empty-state">Stock alerts will appear here.</p></mat-card></section>
  `,
  styles: `
    .metric-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin: 28px 0; }
    .metric-card { display: grid; gap: 8px; padding: 20px; border: 1px solid var(--border); box-shadow: none; }
    .metric-card mat-icon { color: var(--accent); } .metric-card span, .metric-card small { color: var(--muted); } .metric-card strong { font-size: 1.8rem; }
    .dashboard-grid { display: grid; grid-template-columns: 1.4fr 1fr; gap: 16px; }
    .section-card { min-height: 230px; padding: 24px; border: 1px solid var(--border); box-shadow: none; }
    @media (max-width: 800px) { .metric-grid, .dashboard-grid { grid-template-columns: 1fr 1fr; } } @media (max-width: 520px) { .metric-grid, .dashboard-grid { grid-template-columns: 1fr; } }
  `,
})
export class DashboardComponent {
  protected readonly metrics = [
    { label: "Today's sales", value: '₹0.00', note: 'No completed sales yet', icon: 'payments' },
    { label: 'Total products', value: '0', note: 'Inventory records', icon: 'inventory_2' },
    { label: 'Total stock units', value: '0', note: 'Across all products', icon: 'stacked_bar_chart' },
    { label: 'Low stock', value: '0', note: 'Needs attention', icon: 'warning_amber' },
  ];
}