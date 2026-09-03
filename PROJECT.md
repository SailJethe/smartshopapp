# SmartShop — Inventory & Billing Management System

## 1. Project Overview

SmartShop is a simple web-based Inventory and Billing Management System designed for small local retail shops.

The application focuses on one practical workflow:

1. Admin/shop owner adds products.
2. Admin saves the product's selling price and available stock.
3. During billing, the admin selects products from the inventory.
4. The admin enters the quantity purchased.
5. The application calculates the bill.
6. The bill is printed.
7. Only after successful bill generation/printing, the purchased quantities are deducted from inventory.

This is a TY Sem 5 college project/prototype. Keep the system simple, practical, reliable, and easy to demonstrate.

---

## 2. Technology Stack

Use:

- Angular
- TypeScript
- Angular Material
- SCSS
- Angular Router
- Reactive Forms
- Browser `localStorage`

Do NOT add a backend or database for the current version.

Do NOT introduce unnecessary libraries.

The application should work completely in the browser and should also work without an internet connection after dependencies are installed.

---

## 3. Design Philosophy

The application should look like software that a real small-shop owner could use.

Priorities:

- Simple
- Practical
- Fast to understand
- Clean
- Professional
- Minimal
- Responsive
- Easy to use with mouse/keyboard

Avoid:

- Excessive animations
- Huge hero sections
- Marketing-style landing pages
- Excessive colors
- Complicated dashboards
- Unnecessary charts
- Over-engineering

Use Angular Material components wherever appropriate.

Recommended Material components:

- MatToolbar
- MatSidenav
- MatList
- MatCard
- MatTable
- MatButton
- MatIcon
- MatFormField
- MatInput
- MatSelect
- MatDialog
- MatSnackBar
- MatChips
- MatPaginator where useful

---

## 4. Application Layout

Use a standard admin application layout.

### Sidebar

Display:

- SmartShop logo/name
- Dashboard
- Inventory
- Billing
- Sales History
- Low Stock

### Header

Display:

- Current page title
- SmartShop name
- Optional simple profile/admin indicator

### Main Content

Display the active page using Angular Router.

---

# 5. Core Features

## 5.1 Dashboard

The dashboard should provide a quick overview of the shop.

Display:

- Today's sales
- Total products
- Total stock units
- Low-stock product count
- Bills generated today

Also display:

### Recent Bills

Columns:

- Bill number
- Date
- Customer
- Total

### Low Stock Products

Columns:

- Product
- Current stock
- Minimum stock
- Status

All dashboard values must be calculated from actual application data.

Do not hardcode dashboard statistics.

---

# 6. Inventory Management

Inventory is where the admin manages products.

## Product fields

Each product should contain:

- ID
- Product name
- SKU
- Category
- Selling price
- Stock quantity
- Minimum stock level
- Created date
- Updated date

Purchase price is NOT required for the current project.

The main purpose is to save:

> Product + Selling Price + Stock

## Add Product

Provide an "Add Product" button.

Use an Angular Material dialog or dedicated form.

Fields:

- Product Name
- SKU
- Category
- Selling Price
- Stock Quantity
- Minimum Stock Level

Validation:

- Product name is required.
- SKU is required.
- Category is required.
- Selling price must be greater than or equal to 0.
- Stock quantity must be greater than or equal to 0.
- Minimum stock level must be greater than or equal to 0.
- SKU should be unique.

## Edit Product

Admin can edit:

- Product name
- SKU
- Category
- Selling price
- Stock quantity
- Minimum stock level

## Delete Product

Admin can delete products.

Ask for confirmation before deletion.

Do not allow accidental deletion.

## Inventory Table

Columns:

- Product
- SKU
- Category
- Price
- Stock
- Status
- Actions

Stock status:

### In Stock

When:

`stockQuantity > minimumStock`

### Low Stock

When:

`stockQuantity > 0 && stockQuantity <= minimumStock`

### Out of Stock

When:

`stockQuantity === 0`

Use Material chips/badges for status.

## Search

Provide a search field.

Search by:

- Product name
- SKU
- Category

Search should update the table quickly.

---

# 7. Billing / POS

Billing is the most important feature of the application.

The billing screen should be optimized for quick use.

## Billing workflow

The intended workflow is:

```text
Select Product
      ↓
Enter Quantity
      ↓
Add to Bill
      ↓
Review Cart
      ↓
Calculate Total
      ↓
Generate Bill
      ↓
Print Bill
      ↓
Update Inventory
```

## Product selection

Display products that are available for sale.

The admin should be able to:

- Search products
- Click/select a product
- Enter quantity
- Add it to the bill

A product with zero stock should not be selectable for billing.

When the admin clicks a product, show:

- Product name
- Selling price
- Available stock
- Quantity input
- Add button

## Quantity

The admin enters the quantity purchased.

Rules:

- Quantity must be greater than 0.
- Quantity cannot exceed available stock.
- Quantity must be a whole number.

Example:

```text
Milk 1L
Price: ₹60
Available: 12

Quantity: [ 3 ]

[ Add to Bill ]
```

## Cart

Display:

- Product
- Price
- Quantity
- Total
- Remove

Example:

```text
Product       Price    Qty    Total
------------------------------------
Milk 1L       ₹60       2     ₹120
Bread         ₹40       1      ₹40
Biscuits      ₹20       3      ₹60
------------------------------------
Subtotal                     ₹220
```

Allow:

- Increase quantity
- Decrease quantity
- Remove item

Never allow the cart quantity to exceed available inventory.

If the same product is added again, update the existing cart item's quantity instead of creating a duplicate row.

---

# 8. Billing Calculation

Keep billing calculation simple.

Required:

- Subtotal
- Optional discount
- GST/tax
- Grand total

However, the UI should not become complicated.

Default GST:

5%

The admin may be able to change the GST percentage for the current bill.

Formula:

```text
itemTotal = price × quantity

subtotal = sum(itemTotal)

discountAmount = entered discount

taxableAmount = subtotal - discountAmount

gstAmount = taxableAmount × gstPercentage / 100

grandTotal = taxableAmount + gstAmount
```

Prevent:

- Negative discount
- Discount greater than subtotal
- Negative GST

Round currency values to two decimal places.

---

# 9. Generate Bill

Provide a clear:

`Generate Bill`

button.

Before generating:

- Cart must contain at least one product.
- All quantities must be valid.
- Inventory must still have sufficient stock.

When Generate Bill is clicked:

1. Validate cart.
2. Re-check stock.
3. Create a unique bill number.
4. Calculate totals.
5. Create the bill record.
6. Prepare the invoice view.
7. Allow the admin to print the invoice.

Important:

The application must avoid reducing stock multiple times if the user accidentally clicks Generate Bill repeatedly.

Use a clear bill lifecycle.

Recommended workflow:

```text
Cart
 ↓
Generate Bill
 ↓
Invoice Preview
 ↓
Print Bill
 ↓
Confirm Sale
 ↓
Update Stock
 ↓
Save Bill
```

The inventory should be updated exactly once per completed sale.

---

# 10. Invoice / Print Bill

Create a clean printable invoice.

The invoice should contain:

```text
SMARTSHOP
Inventory & Billing Management

Bill No: SB-0001
Date: DD/MM/YYYY
Customer: Walk-in Customer

-----------------------------------------
Product       Qty     Price       Total
-----------------------------------------
Milk 1L        2      ₹60         ₹120
Bread          1      ₹40          ₹40
-----------------------------------------

Subtotal:                    ₹160
Discount:                     ₹10
GST (5%):                      ₹7.50
-----------------------------------------
Grand Total:                 ₹157.50
-----------------------------------------

Thank you for shopping!
```

Use browser print functionality.

Do not require a complicated PDF generation system.

Use print-specific CSS with `@media print`.

The invoice should print cleanly on:

- A4 paper
- Small receipt/printer paper where practical

Hide application navigation/sidebar/header when printing.

---

# 11. Inventory Update Rule

This is a critical business rule.

Inventory must be updated when a sale is completed.

For every bill item:

```text
newStock = currentStock - purchasedQuantity
```

Example:

Before sale:

```text
Milk stock = 20
```

Customer buys:

```text
5 Milk
```

After completed sale:

```text
Milk stock = 15
```

The stock update must happen exactly once.

After stock is updated:

- Dashboard statistics should update.
- Inventory table should update.
- Low Stock page should update.
- Product availability on billing page should update.
- Sales history should contain the new bill.

---

# 12. Sales History

Create a Sales History page.

Display all completed bills.

Columns:

- Bill number
- Date
- Customer
- Number of items
- Grand total
- Actions

Actions:

- View
- Print

Provide a search field for:

- Bill number
- Customer

Sort newest bills first.

---

# 13. Low Stock Page

Create a dedicated Low Stock page.

Show products where:

```text
stockQuantity <= minimumStock
```

Include out-of-stock products.

Columns:

- Product
- SKU
- Current stock
- Minimum stock
- Status

Clearly distinguish:

- Low Stock
- Out of Stock

---

# 14. Data Models

Create TypeScript interfaces.

## Product

```typescript
export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  sellingPrice: number;
  stockQuantity: number;
  minimumStock: number;
  createdAt: string;
  updatedAt: string;
}
```

## BillItem

```typescript
export interface BillItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  total: number;
}
```

## Bill

```typescript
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
```

---

# 15. Services

Use Angular services to keep business logic out of components.

Recommended:

```text
ProductService
BillingService
StorageService
```

## StorageService

Responsible for localStorage operations.

Use keys such as:

```text
smartshop_products
smartshop_bills
```

Components should NOT directly manipulate localStorage.

## ProductService

Responsible for:

- Get products
- Add product
- Update product
- Delete product
- Search/filter products
- Calculate stock status
- Get low-stock products
- Update stock

## BillingService

Responsible for:

- Create bills
- Calculate totals
- Generate bill numbers
- Get sales history
- Get today's sales
- Complete sales

---

# 16. Sample Data

On first application launch, seed around 15 realistic products.

Example:

```text
Milk 1L
Bread
Tata Salt
Sugar 1kg
Rice 5kg
Wheat Flour 5kg
Tea 250g
Coffee 100g
Biscuits
Potato Chips
Cold Drink
Mineral Water
Soap
Shampoo
Toothpaste
```

Use realistic Indian Rupee prices.

Only seed data when no products exist.

Do not overwrite existing user data.

---

# 17. Application State

Do not use NgRx or another complex state management system.

For this project:

- Angular services
- RxJS where useful
- localStorage

are sufficient.

Keep state management simple.

---

# 18. Suggested Folder Structure

Use a clean Angular structure such as:

```text
src/app/

core/
  models/
    product.model.ts
    bill.model.ts
    bill-item.model.ts

  services/
    storage.service.ts
    product.service.ts
    billing.service.ts

features/
  dashboard/
  inventory/
  billing/
  sales-history/
  low-stock/

shared/
  components/

app.component.ts
app.routes.ts
```

Use standalone Angular components.

---

# 19. Routing

Create routes:

```text
/dashboard
/inventory
/billing
/sales
/low-stock
```

Default route:

```text
/dashboard
```

Unknown routes should redirect to dashboard.

---

# 20. Error Handling

Use Angular Material SnackBar for useful feedback.

Examples:

```text
Product added successfully.
Product updated successfully.
Product deleted successfully.
Product added to bill.
Bill generated successfully.
Sale completed successfully.
```

Errors:

```text
Please enter a valid quantity.
Insufficient stock.
Please add at least one product.
Discount cannot exceed subtotal.
Product SKU already exists.
```

---

# 21. Responsive Design

Desktop is the primary target.

Also support:

- Laptop
- Tablet
- Mobile

On smaller screens:

- Collapse sidebar
- Tables should remain usable
- Billing cart should stack appropriately
- Buttons should remain accessible

Do not spend excessive time on advanced mobile layouts.

---

# 22. Security Scope

This is a college prototype.

Do not implement:

- Authentication
- Authorization
- Passwords
- Payment processing
- Online payments
- Customer accounts

These are outside the scope.

---

# 23. Database Scope

Do NOT implement a database for the current version.

Use browser localStorage.

In project documentation, describe this as:

> "The prototype uses browser localStorage for persistent client-side data. In a production environment, the application can be extended with a backend API and relational database such as MySQL."

Do not pretend localStorage is a production database.

---

# 24. Development Rules for the Coding Agent

Before changing code:

1. Inspect the existing Angular project.
2. Inspect package.json.
3. Inspect the Angular version.
4. Follow the existing project conventions where reasonable.
5. Read this entire PROJECT.md.

Implementation rules:

- Use Angular standalone components.
- Use Angular Material.
- Use Reactive Forms.
- Keep components reasonably small.
- Keep business logic in services.
- Use strongly typed TypeScript.
- Avoid `any` unless absolutely necessary.
- Avoid unnecessary dependencies.
- Avoid duplicated logic.
- Do not rewrite unrelated files.
- Do not create fake functionality.
- Buttons must perform real actions.
- Data must persist after page refresh.

---

# 25. Implementation Phases

Implement incrementally.

## Phase 1 — Application Shell

Build:

- Angular Material setup
- Sidebar
- Header
- Routing
- Basic page layouts

Do not implement complex business logic yet.

## Phase 2 — Inventory

Build:

- Product model
- StorageService
- ProductService
- Sample data
- Inventory table
- Add product
- Edit product
- Delete product
- Search
- Stock status

Verify localStorage persistence.

## Phase 3 — Billing

Build:

- Product selection
- Product search
- Quantity selection
- Cart
- Cart editing
- Stock validation
- Subtotal
- Discount
- GST
- Grand total

## Phase 4 — Invoice and Sale Completion

Build:

- Bill number generation
- Invoice preview
- Print CSS
- Sale completion
- Inventory stock reduction
- Save bill

Verify that stock is reduced exactly once.

## Phase 5 — Sales and Low Stock

Build:

- Sales history
- View bill
- Reprint bill
- Low Stock page

## Phase 6 — Dashboard

Connect dashboard to real data:

- Today's sales
- Total products
- Total stock
- Low stock count
- Bills today
- Recent bills

## Phase 7 — Final Polish

Check:

- Validation
- Error messages
- Empty states
- Responsive layout
- Print layout
- Navigation
- localStorage persistence
- TypeScript errors
- Angular template errors
- Console errors

---

# 26. Definition of Done

The project is complete when the following scenario works from start to finish:

### Scenario

1. Open SmartShop.
2. Dashboard displays sample data.
3. Go to Inventory.
4. Add a new product:
   - Name: Chocolate
   - SKU: CHOC001
   - Price: ₹50
   - Stock: 20
   - Minimum stock: 5
5. Product appears in inventory.
6. Go to Billing.
7. Click/select Chocolate.
8. Enter quantity: 3.
9. Add it to the bill.
10. Grand total is calculated.
11. Generate the bill.
12. Invoice appears.
13. Print the invoice.
14. Complete the sale.
15. Inventory now shows Chocolate stock as 17.
16. Sales History contains the new bill.
17. Dashboard statistics update.
18. Refresh the browser.
19. Data is still present.

This end-to-end workflow must work reliably.

---

# 27. Important Scope Rule

When making implementation decisions, prioritize this principle:

> "A small number of features that work correctly is better than a large number of unfinished features."

Do not add features outside this specification unless explicitly requested.

The core product workflow is:

```text
ADMIN
  ↓
ADD PRODUCT
  ↓
SAVE PRICE + STOCK
  ↓
BILLING
  ↓
SELECT PRODUCT
  ↓
ENTER QUANTITY
  ↓
GENERATE BILL
  ↓
PRINT / COMPLETE SALE
  ↓
STOCK IS UPDATED
```

Keep SmartShop focused on this workflow.
