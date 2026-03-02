# Industrial Saw Blade Catalog (Next.js + Prisma)

Production-oriented B2B catalog website for **"Lưỡi máy cưa công nghiệp"** with:

- Public catalog + technical filtering
- Product detail SEO pages
- Quote cart and quote request workflow
- Admin password login + product CRUD + quote management
- Admin Excel import for bulk create/update products

## Tech Stack

- Next.js (App Router, Server Components)
- TypeScript
- TailwindCSS
- shadcn/ui (local UI components)
- PostgreSQL
- Prisma ORM
- Vercel compatible deployment

## Quick Setup

1. Install Node.js LTS (v20+ recommended).
2. Install dependencies:

```bash
npm install
```

3. Copy env:

```bash
cp .env.example .env
```

4. Configure `.env` values.
5. Generate Prisma client:

```bash
npm run prisma:generate
```

6. Run migrations:

```bash
npm run prisma:migrate
```

7. Seed realistic data:

```bash
npm run prisma:seed
```

8. Start dev server:

```bash
npm run dev
```

## Environment Variables

- `DATABASE_URL`: PostgreSQL connection string
- `ADMIN_PASSWORD`: password for `/admin/login`
- `NEXT_PUBLIC_SITE_URL`: canonical site URL (used for SEO metadata/sitemap)

## Routes

### Public

- `/` Home
- `/san-pham` Catalog + URL-synced technical filters
- `/san-pham/[slug]` Product SEO page + JSON-LD
- `/bao-gia` Quote cart + submit quote request
- `/kien-thuc` Blog list
- `/kien-thuc/[slug]` Blog detail
- `/lien-he` Contact page

### Admin

- `/admin/login`
- `/admin/san-pham` Product list
- `/admin/san-pham/new` Create product
- `/admin/san-pham/[id]` Edit product
- `/admin/bao-gia` Quote request management
- `/admin/import` Excel import page

## Excel Import Workflow

1. Go to `/admin/import`.
2. Click **Download Template (.xlsx)** and fill it.
3. Upload your `.xlsx` file.
4. Click **Validate & Preview**.
5. Review summary and row-level errors.
6. If invalid rows exist, click **Download Error Report (.xlsx)**, fix the file, and validate again.
7. When invalid rows = 0, click **Import Now**.

### Template Format

Headers (must match exactly):

- `SKU`, `Tên sản phẩm`, `Slug`, `Loại lưỡi`, `Thương hiệu`, `Vật liệu lưỡi`, `Vật liệu cắt`, `Giá (VND)`, `Tồn kho`, `Số lượng tồn`, `Mô tả`
- Circular: `D (mm)`, `d (mm)`, `T (mm)`, `Số răng`
- Band: `Dài (mm)`, `Rộng (mm)`, `Dày (mm)`, `TPI`
- Images + extras: `Ảnh 1 URL`, `Ảnh 2 URL`, `Specs JSON`

Notes:

- First sheet only; row 1 is header.
- `SKU` is unique and required.
- `Slug` auto-generates from product name if empty.
- `Vật liệu cắt` uses comma-separated enums.
- `Tồn kho` accepts `YES/NO`, `Y/N`, `TRUE/FALSE`.
- `Giá (VND)` can be empty (stored as contact price).
- For `BAND`, `TPI` accepts `4/6`, `10/14`, or numeric.

### Common Errors and Fixes

- `Thiếu cột bắt buộc`: Ensure every required header is present with exact spelling.
- `SKU trùng trong file`: Make SKU unique per row.
- `Slug đã tồn tại ở sản phẩm khác`: leave slug empty to auto-generate, or provide a unique slug.
- `Vật liệu cắt` invalid token: use only `STEEL`, `STAINLESS`, `ALUMINUM`, `CAST_IRON`, `WOOD`.
- `Tồn kho` invalid: use accepted values only.
- `Specs JSON` invalid: must be a valid JSON object (not array/string).

## Vercel Deployment

1. Push project to GitHub.
2. Import repository in Vercel.
3. Set environment variables:
   - `DATABASE_URL`
   - `ADMIN_PASSWORD`
   - `NEXT_PUBLIC_SITE_URL`
4. Add a managed PostgreSQL DB (Neon/Supabase/RDS or Vercel Postgres).
5. In build/deploy pipeline, run:

```bash
npm run prisma:generate
npm run build
```

6. Run migrations against production DB before go-live:

```bash
npx prisma migrate deploy
```

7. Seed is optional in production; run only if needed:

```bash
npm run prisma:seed
```
