import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

@Component({ selector: 'app-low-stock', imports: [MatCardModule, MatIconModule], template: `<section class="page-heading"><div><span class="eyebrow">Stock alerts</span><h1>Low Stock</h1><p>Keep an eye on products that need replenishing.</p></div><mat-icon class="alert-icon">notifications_none</mat-icon></section><mat-card class="section-card"><h2>Products needing attention</h2><p class="empty-state">Low-stock products will appear here in Phase 5.</p></mat-card>`, styles: `.alert-icon { color: var(--warning); font-size: 28px; width: 28px; height: 28px; } .section-card { min-height: 300px; padding: 24px; border: 1px solid var(--border); box-shadow: none; }` })
export class LowStockComponent {}