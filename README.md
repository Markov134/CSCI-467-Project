# Auto Parts E-Commerce Web Application (CSCI-467)

This was a project made for our Intro to Software Engineering class.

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


<details>
<summary>Click to view Customer Storefront</summary>
  
![Customer Storefront](autoparts-website/public/screenshots/frontpage.png)
*Customer storefront for browsing and searching auto parts.*

</details>

<details>
<summary>Click to view Checkout and Payment Authorization</summary>
  
![Checkout and Payment Authorization](autoparts-website/public/screenshots/checkout.png)
*Order checkout flow that generates a payment authorization number.*

</details>

<details>
<summary>Click to view Warehouse Workstation</summary>
  
![Warehouse Workstation](autoparts-website/public/screenshots/work-orders.png)
*Workstation view for printing orders, packing items, and generating invoices and shipping labels.*

</details>


<details>
<summary>Click to view Warehouse Receiving Desk and Admin</summary>
  
![Warehouse Receiving Desk and Admin](autoparts-website/public/screenshots/adminpage.png)
*Receiving and administrative workflows for updating stock and managing shipping fees.*

</details>

<details>
<summary>More Screenshots (Additional Views)</summary>

![Search Page](autoparts-website/public/screenshots/search-page.png)
![Stock Status](autoparts-website/public/screenshots/inventory.png)
![Order Confirmation](autoparts-website/public/screenshots/orders.png)
![Add A Delivery](autoparts-website/public/screenshots/delivery.png)
![Inventory Quantity Update](autoparts-website/public/screenshots/add-inventory.png)
![Shopping Cart](autoparts-website/public/screenshots/cart.png)


</details>
