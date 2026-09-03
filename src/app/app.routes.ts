import { Routes } from '@angular/router';
import { BillingComponent } from './features/billing/billing.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { InventoryComponent } from './features/inventory/inventory.component';
import { LowStockComponent } from './features/low-stock/low-stock.component';
import { SalesHistoryComponent } from './features/sales-history/sales-history.component';

export const routes: Routes = [
  { path: 'dashboard', component: DashboardComponent, title: 'Dashboard | SmartShop' },
  { path: 'inventory', component: InventoryComponent, title: 'Inventory | SmartShop' },
  { path: 'billing', component: BillingComponent, title: 'Billing | SmartShop' },
  { path: 'sales', component: SalesHistoryComponent, title: 'Sales History | SmartShop' },
  { path: 'low-stock', component: LowStockComponent, title: 'Low Stock | SmartShop' },
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: '**', redirectTo: 'dashboard' },
];
