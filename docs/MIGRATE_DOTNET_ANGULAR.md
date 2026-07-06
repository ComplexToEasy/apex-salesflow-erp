# Apex SalesFlow ERP - .NET Web API + Angular Migration Guide

## 1. Project Overview

Migrate the existing Node.js + React ERP to **.NET 8 Web API** (backend) + **Angular 17+** (frontend) with the same **Oracle 12c** database.

**Current Stack (Source):**
- Backend: Node.js, Express, node-oracledb
- Frontend: React 18, Vite
- Database: Oracle 12c

**Target Stack:**
- Backend: .NET 8 Web API, Oracle.EntityFrameworkCore / Oracle.ManagedDataAccess
- Frontend: Angular 17+, Angular Material or standalone CSS
- Database: Oracle 12c (unchanged)

---

## 2. Database (Unchanged)

The Oracle database schema remains exactly the same. All SQL scripts are in the `database/` folder:

| File | Purpose |
|------|---------|
| `00_create_user.sql` | Creates `APEX_SALESFLOW` Oracle user |
| `01_schema.sql` | 16 tables, sequences, triggers |
| `02_seed_data.sql` | Default data (admin user, categories, products, customers) |
| `03_views.sql` | `vw_stock_summary`, `vw_dashboard_summary` |
| `04_reset_development.sql` | Clears transactional data for dev resets |

### Key Tables

| Table | Columns (relevant) |
|-------|-------------------|
| `app_users` | user_id, full_name, username, password_hash, role_code, is_active |
| `item_category` | category_id, category_code, category_name, is_active |
| `item_mstr` | item_id, category_id, item_code, item_name, uom, trade_price, retail_price, tax_percent, is_active |
| `customer_mstr` | customer_id, route_id, customer_code, shop_name, owner_name, mobile_no, address, credit_limit, current_balance, is_active |
| `route_mstr` | route_id, area_id, salesman_id, route_code, route_name, is_active |
| `salesman_mstr` | salesman_id, branch_id, salesman_code, salesman_name, mobile_no, is_active |
| `order_mstr` | order_id, order_no, order_date, customer_id, salesman_id, order_status, gross_amount, discount_amount, net_amount, remarks |
| `order_dtl` | order_dtl_id, order_id, item_id, qty, rate, discount_amount, line_total |
| `stock_ledger` | stock_id, branch_id, warehouse_id, item_id, trx_date, trx_type, ref_no, qty, rate, remarks |
| `warehouse_mstr` | warehouse_id, branch_id, warehouse_code, warehouse_name, is_active |

### Key Views

```sql
-- Stock summary per item/warehouse
vw_stock_summary: item_code, item_name, warehouse_name, stock_qty, stock_value

-- Dashboard KPIs
vw_dashboard_summary: TODAY_SALES, TODAY_ORDERS, PENDING_ORDERS, TOTAL_CUSTOMERS, TOTAL_PRODUCTS, STOCK_VALUE
```

---

## 3. .NET Web API Backend

### 3.1 Project Setup

```bash
dotnet new webapi -n ApexSalesFlow.Api
cd ApexSalesFlow.Api
dotnet add package Oracle.EntityFrameworkCore
dotnet add package Microsoft.AspNetCore.Authentication.JwtBearer
dotnet add package System.IdentityModel.Tokens.Jwt
dotnet add package BCrypt.Net-Next
```

### 3.2 Project Structure

```
ApexSalesFlow.Api/
├── Program.cs                    # App entry, DI, middleware
├── appsettings.json              # Connection string, JWT config
├── Models/
│   ├── User.cs
│   ├── Product.cs
│   ├── Customer.cs
│   ├── Order.cs
│   ├── OrderItem.cs
│   ├── StockLedger.cs
│   ├── Lookup/*.cs               # Category, Route, Salesman, Item
│   └── Dto/
│       ├── LoginRequest.cs
│       ├── LoginResponse.cs
│       ├── ProductDto.cs
│       ├── CustomerDto.cs
│       ├── OrderCreateDto.cs
│       ├── OrderResponseDto.cs
│       ├── StockAdjustDto.cs
│       └── DashboardSummaryDto.cs
├── Data/ 
│   └── AppDbContext.cs            # EF Core DbContext for Oracle
├── Controllers/
│   ├── AuthController.cs
│   ├── DashboardController.cs
│   ├── ProductsController.cs
│   ├── CustomersController.cs
│   ├── OrdersController.cs
│   ├── StockController.cs
│   └── LookupController.cs
├── Services/
│   ├── IAuthService.cs
│   ├── AuthService.cs
│   ├── IProductService.cs
│   ├── ProductService.cs
│   ├── ICustomerService.cs
│   ├── CustomerService.cs
│   └── ...
└── Middleware/
    └── JwtMiddleware.cs
```

### 3.3 Models (Entity Framework)

Map tables to EF Core models using `[Table]` and `[Column]` attributes or fluent API. Use `OracleDbContext` with `UseOracle()` provider.

**Key entity mappings:**
- `item_mstr` → `ItemMaster` entity
- `customer_mstr` → `CustomerMaster` entity
- `order_mstr` + `order_dtl` → `OrderMaster` + `OrderDetail` entities (with navigation property)
- `stock_ledger` → `StockLedger` entity
- `vw_stock_summary` → `StockSummary` (keyless entity, `HasNoKey().ToView("vw_stock_summary")`)
- `vw_dashboard_summary` → `DashboardSummary` (keyless entity)

### 3.4 API Endpoints — Mapping from Express

| Method | Express Route | .NET Controller | Action | Purpose |
|--------|-------------|-----------------|--------|---------|
| POST | `/api/auth/login` | `AuthController` | `Login` | JWT login |
| GET | `/api/dashboard/summary` | `DashboardController` | `GetSummary` | Dashboard KPIs |
| GET | `/api/products` | `ProductsController` | `GetAll` | List products |
| POST | `/api/products` | `ProductsController` | `Create` | Create product |
| PUT | `/api/products/{id}` | `ProductsController` | `Update` | Update product |
| GET | `/api/customers` | `CustomersController` | `GetAll` | List customers |
| POST | `/api/customers` | `CustomersController` | `Create` | Create customer |
| PUT | `/api/customers/{id}` | `CustomersController` | `Update` | Update customer |
| GET | `/api/orders` | `OrdersController` | `GetAll` | List orders |
| POST | `/api/orders` | `OrdersController` | `Create` | Create order (with items) |
| GET | `/api/stock` | `StockController` | `GetAll` | Stock summary view |
| POST | `/api/stock/adjust` | `StockController` | `Adjust` | Stock adjustment entry |
| GET | `/api/lookup/categories` | `LookupController` | `GetCategories` | Category dropdown |
| GET | `/api/lookup/routes` | `LookupController` | `GetRoutes` | Route dropdown |
| GET | `/api/lookup/salesmen` | `LookupController` | `GetSalesmen` | Salesman dropdown |
| GET | `/api/lookup/items` | `LookupController` | `GetItems` | Item dropdown (for orders) |
| GET | `/api/lookup/customers` | `LookupController` | `GetCustomers` | Customer dropdown (for orders) |

### 3.5 Authentication (JWT)

```csharp
// appsettings.json
{
  "Jwt": {
    "Key": "your-256-bit-secret-key-here",
    "Issuer": "ApexSalesFlow",
    "Audience": "ApexSalesFlowApp",
    "ExpiresInHours": 8
  },
  "ConnectionStrings": {
    "OracleConnection": "User Id=APEX_SALESFLOW;Password=Apex@123;Data Source=101.50.75.13:1500/CTE;"
  }
}
```

Configure JWT authentication in `Program.cs`:
- `AddAuthentication().AddJwtBearer()`
- `AddAuthorization()` with policy if needed
- `[Authorize]` attribute on all controllers except `AuthController`

**Login flow:**
1. Accept `{ username, password }`
2. Query `app_users` where `LOWER(username) = LOWER(input) AND is_active = 'Y'`
3. Verify password: if stored hash starts with `$2`, use BCrypt; else plain-text comparison (for seed data)
4. Generate JWT with claims: `id`, `username`, `role`
5. Return `{ token, user }` (exclude password_hash)

### 3.6 Order Creation (Transactional)

The order creation is a transactional operation:

```csharp
[HttpPost]
[Authorize]
public async Task<IActionResult> Create([FromBody] OrderCreateDto dto)
{
    using var transaction = await _context.Database.BeginTransactionAsync();
    try
    {
        // 1. Get next order_id via raw SQL or sequence
        var orderId = await _context.Orders.FromSqlRaw("SELECT order_mstr_seq.NEXTVAL AS ID FROM dual").FirstAsync();
        var orderNo = $"ORD-{DateTime.Now:yyyyMMdd}-{orderId}";

        // 2. Calculate amounts from items
        decimal grossAmount = dto.Items.Sum(i => (i.Qty * i.Rate) - i.DiscountAmount);

        // 3. Insert order_mstr
        var order = new OrderMaster { OrderId = orderId, OrderNo = orderNo, ... };
        _context.Orders.Add(order);

        // 4. Insert order_dtl rows
        foreach (var item in dto.Items)
        {
            _context.OrderDetails.Add(new OrderDetail { OrderId = orderId, ... });
        }

        await _context.SaveChangesAsync();
        await transaction.CommitAsync();

        return CreatedAtAction(nameof(GetAll), new { id = orderId });
    }
    catch
    {
        await transaction.RollbackAsync();
        throw;
    }
}
```

### 3.7 Oracle Password Verifier Issue

If connecting via Oracle.ManagedDataAccess throws `NJS-116` or similar password verifier errors, ensure the NuGet package `Oracle.ManagedDataAccess` (not `Oracle.DataAccess`) is used — it has better compatibility. Alternatively, set `DbConnection` property in EF Core to use thick mode with `OracleConfiguration.OracleDataSources` if needed.

---

## 4. Angular Frontend

### 4.1 Project Setup

```bash
ng new apex-salesflow-frontend --standalone --routing
cd apex-salesflow-frontend
ng add @angular/material  # optional, for UI components
npm install bootstrap      # optional, or use plain CSS
```

### 4.2 Project Structure

```
src/
├── app/
│   ├── app.config.ts              # App configuration + HTTP interceptors
│   ├── app.routes.ts               # Route definitions
│   ├── app.component.ts            # Root component
│   ├── guards/
│   │   └── auth.guard.ts           # Route guard for authenticated pages
│   ├── interceptors/
│   │   └── auth.interceptor.ts     # Attaches JWT Bearer token
│   ├── services/
│   │   ├── auth.service.ts         # Login, token storage (localStorage)
│   │   ├── api.service.ts          # Base HTTP service (wraps HttpClient)
│   │   ├── product.service.ts
│   │   ├── customer.service.ts
│   │   ├── order.service.ts
│   │   ├── stock.service.ts
│   │   └── lookup.service.ts
│   ├── models/
│   │   ├── user.model.ts
│   │   ├── product.model.ts
│   │   ├── customer.model.ts
│   │   ├── order.model.ts
│   │   └── lookup.model.ts
│   ├── pages/
│   │   ├── login/
│   │   │   ├── login.component.ts
│   │   │   ├── login.component.html
│   │   │   └── login.component.css
│   │   ├── dashboard/
│   │   ├── products/
│   │   ├── customers/
│   │   ├── orders/
│   │   └── stock/
│   └── shared/
│       ├── layout/
│       │   ├── layout.component.ts       # Sidebar + Topbar shell
│       │   ├── layout.component.html
│       │   └── layout.component.css
│       ├── data-table/
│       │   └── data-table.component.ts   # Reusable table component
│       ├── modal/
│       │   └── modal.component.ts        # Reusable modal component
│       └── models.ts
├── assets/
└── styles.css                # Global styles (copy from existing frontend/styles.css)
```

### 4.3 Routing

```typescript
// app.routes.ts
export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [AuthGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'products', component: ProductsComponent },
      { path: 'customers', component: CustomersComponent },
      { path: 'orders', component: OrdersComponent },
      { path: 'stock', component: StockComponent }
    ]
  }
];
```

### 4.4 Component Mapping (React → Angular)

| React Component | Angular Component | Notes |
|----------------|-------------------|-------|
| `Login` | `LoginComponent` | Form with username/password fields |
| `Layout` | `LayoutComponent` | Sidebar + topbar shell; uses `<router-outlet>` |
| `Dashboard` | `DashboardComponent` | 6 KPI cards + sales chart + focus list |
| `DataTable` | `DataTableComponent` | Reusable `@Input()` columns/rows |
| `Module` | *(removed)* | Each page handles its own header |
| `Products` | `ProductsComponent` | Table + "New Entry" button |
| `ProductModal` | Product add/edit form | Either separate component or inline dialog |
| `Customers` | `CustomersComponent` | Table + "New Entry" button |
| `CustomerModal` | Customer add/edit form | Either separate component or inline dialog |
| `Orders` | `OrdersComponent` | Table + "New Entry" button |
| `OrderModal` | Order create form | Complex: customer + salesman + line items |
| `Stock` | `StockComponent` | Table + "Adjust" button |
| `StockModal` | Stock adjustment form | Type (ADJUST_IN/OUT/PURCHASE) + qty + rate |

### 4.5 Angular Services — API Consumption

Create a base `ApiService` that wraps `HttpClient`:

```typescript
// services/api.service.ts
@Injectable({ providedIn: 'root' })
export class ApiService {
  private baseUrl = 'http://localhost:5000/api';

  constructor(private http: HttpClient) {}

  get<T>(path: string): Observable<T> {
    return this.http.get<T>(`${this.baseUrl}${path}`);
  }

  post<T>(path: string, body: any): Observable<T> {
    return this.http.post<T>(`${this.baseUrl}${path}`, body);
  }

  put<T>(path: string, body: any): Observable<T> {
    return this.http.put<T>(`${this.baseUrl}${path}`, body);
  }
}
```

### 4.6 Auth Interceptor

```typescript
@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  intercept(req: HttpRequest<any>, next: HttpHandler) {
    const token = localStorage.getItem('apex_salesflow_token');
    if (token) {
      req = req.clone({
        headers: req.headers.set('Authorization', `Bearer ${token}`)
      });
    }
    return next.handle(req);
  }
}
```

### 4.7 Responsive Design

Copy the existing CSS from `frontend/src/styles.css` into `src/styles.css`. The layout already uses CSS Grid with `@media (max-width: 900px)` breakpoints for mobile. If using Angular Material, wrap the layout in `<mat-sidenav-container>` for better responsive behavior.

---

## 5. Feature Matrix

| Feature | Backend (Node) | Backend (.NET) | Frontend (React) | Frontend (Angular) |
|---------|---------------|----------------|------------------|-------------------|
| JWT Login | `auth.controller.js` | `AuthController.cs` | `Login` component | `LoginComponent` |
| Dashboard KPIs | `dashboard.controller.js` | `DashboardController.cs` | `Dashboard` component | `DashboardComponent` |
| Products CRUD | `product.controller.js` | `ProductsController.cs` | `Products` + `ProductModal` | `ProductsComponent` |
| Customers CRUD | `customer.controller.js` | `CustomersController.cs` | `Customers` + `CustomerModal` | `CustomersComponent` |
| Orders Create | `order.controller.js` | `OrdersController.cs` | `Orders` + `OrderModal` | `OrdersComponent` |
| Stock View | `stock.controller.js` | `StockController.cs` | `Stock` component | `StockComponent` |
| Stock Adjust | `stock.controller.js` (adjust) | `StockController.cs` (Adjust) | `StockModal` | Stock adjustment form |
| Lookup APIs | `lookup.controller.js` | `LookupController.cs` | Fetched on modal open | Fetched via services |

---

## 6. Key Implementation Notes

### 6.1 Oracle Connection in .NET

```csharp
// Program.cs
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseOracle(builder.Configuration.GetConnectionString("OracleConnection")));
```

For raw SQL (sequence nextval, complex queries), use `_context.Database.SqlQueryRaw<T>()`.

### 6.2 JWT in .NET

```csharp
// Program.cs
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidAudience = builder.Configuration["Jwt:Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"]))
        };
    });
```

### 6.3 Password Verification

The seed data uses plain-text password (`admin123`). In production, bcrypt hashes are used. The .NET backend should handle both:

```csharp
bool verified = storedHash.StartsWith("$2")
    ? BCrypt.Net.BCrypt.Verify(inputPassword, storedHash)
    : inputPassword == storedHash;
```

### 6.4 Angular Reactive Forms

Use reactive forms for all data entry:

```typescript
// product-form.component.ts
this.form = this.fb.group({
  categoryId: [''],
  itemCode: ['', Validators.required],
  itemName: ['', Validators.required],
  uom: ['PCS'],
  tradePrice: [0],
  retailPrice: [0],
  taxPercent: [0]
});
```

### 6.5 Order Line Items (FormArray)

For orders with dynamic line items, use Angular `FormArray`:

```typescript
get lineItems(): FormArray {
  return this.form.get('items') as FormArray;
}

addItem() {
  this.lineItems.push(this.fb.group({
    itemId: ['', Validators.required],
    qty: ['', Validators.required],
    rate: [''],
    discountAmount: [0]
  }));
}
```

---
  
## 7. Deployment Configuration
 
### 7.1 .NET Backend

- Publish: `dotnet publish -c Release -o ./publish`
- Host on IIS, Kestrel behind Nginx, or Docker
- Environment variables: `ORACLE_USER`, `ORACLE_PASSWORD`, `ORACLE_CONNECT_STRING`, `JWT_SECRET`

### 7.2 Angular Frontend

- Build: `ng build --configuration production`
- Deploy to `dist/` folder
- Serve via Nginx, IIS, or any static file server
- API URL configured via `src/environments/environment.prod.ts`

---

## 8. Recommended Libraries

### .NET Backend
- `Oracle.EntityFrameworkCore` — EF Core provider for Oracle
- `Oracle.ManagedDataAccess` — Oracle data access (included with EF provider)
- `Microsoft.AspNetCore.Authentication.JwtBearer` — JWT support
- `BCrypt.Net-Next` — Password hashing
- `Swashbuckle.AspNetCore` — Swagger/OpenAPI docs

### Angular Frontend
- `@angular/material` — UI components (optional, can use plain CSS)
- `@angular/forms` — Reactive forms
- `@angular/router` — Routing
- `bootstrap` — CSS framework (optional)
