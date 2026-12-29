# ⚡ Supabase Integration & Provisioning Guide

This document assists developers with setting up the remote database backends on Supabase for **Wasteage Solution**.

---

## 📅 Initial Installation Flow

### 1. Cloud Database Creation
1. Go to the [Supabase Dashboard](https://supabase.com).
2. Click **New Project** and allocate it to your closest database region (e.g., `ap-south-1` for Indian users).
3. Assign a robust security password and save it securely.

### 2. Table Schemas Configuration
1. Open the **SQL Editor** tab in the left-hand navigation pane.
2. Click **New Query** to instantiate a blank workspace.
3. Open `DATABASE_SCHEMA.sql` located inside the root project directory, copy the complete script, and paste it into the Supabase editor.
4. Click **Run** to execute. Verify that all 5 tables (`profiles`, `vendors`, `categories`, `pickup_requests`, `notifications`) build successfully.

---

## 🔒 Row-Level Security Verification (RLS)

Safety is highly enforced. Our database schema implements strict rules regarding data isolation:

- **Customers** are prevented from reading or viewing other customers' requests or contact details.
- **Vendors** can query requests located only in their assigned tasks panel.
- **Admins** maintain a global view across all customer directory profiles and dispatch operations.

To inspect RLS settings, browse the **Database -> Policies** view in the Supabase workspace. Ensure that ALL 5 tables are protected.

---

## 🔌 Web Application Settings

Enable the connection by configuring the local runtime environment variable keys inside your production server details:

```env
# .env.local
NEXT_PUBLIC_SUPABASE_URL="https://your-project-id.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-public-key"
```

For server actions or route protection, the application references standard credentials directly from Supabase Authentication Metadata.

## Updating an existing admin dashboard

Apply the block from `-- BEGIN ADMIN ACCESS` through `-- END ADMIN ACCESS` in DATABASE_SCHEMA.sql once in the SQL editor before deploying the frontend. The existing tables must have RLS enabled and vendors.account_type must use public.service_account_type. Review any custom policies separately. Do not rerun the table definitions or seeds.

Admin signup uses a separate Auth session. If email confirmation is enabled, the new user must confirm their address. If service profile creation fails after signup, inspect the new identity in Auth before retrying. The two application records are transactional but Auth signup is separate.

## Admin product and price management

Use the existing Wastedge project. Admin access depends on the protected profiles.role described above.
Run RATE_CARD_SETUP.sql once in the Supabase SQL Editor. It contains only the rate card block from DATABASE_SCHEMA.sql.
Existing rates are preserved by ID. The script adds product settings, applies read and write policies, and fills missing catalog items.
No service key is needed in the browser. Refresh Admin Dashboard > Rate Card after applying the script.
If the setup column is absent the app reads available prices and disables product saves.

Use Add product or Edit to set a price, unit, rate card category, booking category, image path or HTTPS link, note and visibility.
Older unmatched rows start hidden from this website. Review their units and images before making them available.
The latest saved price is applied in the current session and other open pages refresh on focus or within a minute.
Run the local permissions and product tests with node --import tsx --test tests/rates.test.ts.

## Granting administrator access

Run ADMIN_PROMOTION_SETUP.sql once in the Wastedge Supabase SQL Editor for an existing installation. Fresh installations include the same block in DATABASE_SCHEMA.sql. The setup grants no user a role.
An existing admin can search for a registered customer in Manage Admins or Manage Customers and confirm Make Admin. Check the account email and phone before confirming. This grants full admin access including the ability to promote others. The customer must have a confirmed sign-in email matching their profile. Vendor and collector accounts are excluded. Successful promotions are recorded in wastedge_private.admin_promotions.
