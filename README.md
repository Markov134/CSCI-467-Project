# Auto Parts E-Commerce Web Application (CSCI-467)

## 🧠 Project Overview

Developed by **Team SEAS**, this web app lets customers search for auto parts, check real-time stock, and place orders online. Because the original legacy system had no way to track inventory, we built live stock updates right in, along with four separate interfaces for customers and staff:

1. **Customer & Credit Card Authorization:** Search parts, view stock status, check out online, and generate a payment authorization number.
2. **Warehouse Workstation:** View and print completed orders, pick and pack items, and generate invoices and shipping labels.
3. **Warehouse Receiving Desk:** Log incoming deliveries by part number or description and update on-hand inventory quantities.
4. **Administrative Interface:** View all orders and configure shipping and handling charges.

## 🎯 Initial Project Goals

- Build a database tracking available and out-of-stock parts (addressing missing inventory data in the legacy system).
- Implement payment processing that issues an authorization number upon successful payment.
- Provide a warehouse workstation view for printing orders, picking/packing items, and generating invoices and shipping labels.
- Provide a receiving desk interface to identify delivered parts by number or description and increment quantity on hand.
- Provide an admin view to inspect all orders and manage shipping and handling fees.
  
## 🛠️ Technologies Used

- **Frontend:** React, React-Bootstrap, HTML, CSS, JavaScript
- **Backend & Database:** PostgreSQL, Neon, Nodemailer (used with Ethereal Email), Excel

## 👥 Team SEAS & Roles

- **Assigned Project:** Product System
- **Eli Parish:** Front-end
- **Stephan Markovski:** Front-end
- **Amalia Cortez:** Back-end
- **Sebastian Santellanes:** Back-end

## 📸 Screenshots

### Core Views

![Customer Storefront](public/screenshots/frontpage.png)
*Customer storefront for browsing and searching auto parts.*

![Checkout and Payment Authorization](public/screenshots/checkout.png)
*Order checkout flow that generates a payment authorization number.*

![Warehouse Workstation](public/screenshots/work-orders.png)
*Workstation view for printing orders, packing items, and generating invoices and shipping labels.*

![Warehouse Receiving Desk and Admin](public/screenshots/adminpage.png)
*Receiving and administrative workflows for updating stock and managing shipping fees.*

<details>
<summary>More Screenshots (Additional Views)</summary>

![Search Page](public/screenshots/search-page.png)
![Stock Status](public/screenshots/inventory.png)
![Order Confirmation](public/screenshots/orders.png)
![Add A Delivery](public/screenshots/delivery.png)
![Inventory Quantity Update](public/screenshots/add-inventory.png)
![Shopping Cart](public/screenshots/cart.png)


</details>
