import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';

@Component({ selector: 'app-sales-history', imports: [MatCardModule], template: `<section class="page-heading"><div><span class="eyebrow">Completed sales</span><h1>Sales History</h1><p>Review completed bills and reprint invoices.</p></div></section><mat-card class="section-card"><h2>All Bills</h2><p class="empty-state">Completed sales will appear here in Phase 5.</p></mat-card>`, styles: `.section-card { min-height: 300px; padding: 24px; border: 1px solid var(--border); box-shadow: none; }` })
export class SalesHistoryComponent {}