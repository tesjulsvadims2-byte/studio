# Comprehensive Guide to WindowDoor CRM Pro

This document provides a detailed overview of the WindowDoor CRM Pro application, covering its core features, data structures, and the current capabilities and limitations of each page.

---

## Table of Contents
1.  [Calculator V2 (`/calculator-2`)](#1-calculator-v2-calculator-2)
2.  [Quotes (`/quotes`)](#2-quotes-quotes)
3.  [Customers (`/customers`)](#3-customers-customers)
4.  [Projects (`/projects`)](#4-projects-projects)
5.  [Team (`/team`)](#5-team-team)

---

## 1. Calculator V2 (`/calculator-2`)

This is the advanced, internal-facing quote builder designed for sales staff. It allows for the creation of complex, multi-item quotes for specific customers.

### **Core Capabilities**

*   **Customer-Centric Quoting**: You must select an existing customer or create a new one before you can begin building a quote.
*   **Multi-Item Cart**: Unlike the previous calculator, you can configure multiple different window/door products and add them as individual line items to a single quote summary.
*   **Dynamic Configuration**: All product options (Profiles, Colors, Glass, Accessories, and structural configurations) are fetched live from the Firestore database.
*   **Detailed Pricing**: Each added item has its own price, and the final quote summary includes calculations for subtotal, VAT (21%), and a manual discount percentage.
*   **Quote Saving**: The entire quote, including all line items and customer information, is saved as a new document in the `quotes` collection in Firestore.

### **Quote Item Data Structure**

When an item is added to the quote using the "Pievienot piedāvājumam" button, the following comprehensive data object is created and stored in the `quoteItems` state array:

```javascript
{
  id: "item-1725540000000", // Unique identifier for the line item
  image: "URL_to_the_window_image.jpg", // Visual preview
  description: {
    Profils: "Rehau 80",
    Stiklojums: "Triple Glass",
    'Krāsa no ārpuses': "Antracīts",
    'Krāsa no iekšpuses': "Balta",
  },
  sashDimensions: { sash1Width: 600, sash2Width: 600 }, // Specific sash measurements
  width: 1200, // Overall width
  height: 1500, // Overall height
  quantity: 2, // Number of identical units
  unitPrice: 580.50, // Price for a single unit
  totalPrice: 1161.00, // Total for the line item (unitPrice * quantity)
  fullSelections: { ... }, // A complete snapshot of all user selections for this item
  divisionConfig: { ... } // A snapshot of the selected division configuration
}
```

### **Current Limitations**

*   **No Quote Editing**: Once a quote is saved from this page, it cannot be loaded back into the calculator for editing. Changes must be made from the Quotes page.
*   **Static VAT**: The VAT percentage is hardcoded at 21% in the final calculation.
*   **No Draft Saving**: The quote building process is not saved. If you refresh the page, the current list of items will be lost.

---

## 2. Quotes (`/quotes`)

This page provides a centralized view of all quotes created in the system, both from the calculator and through manual entry.

### **Core Capabilities**

*   **View All Quotes**: Displays a data table of every quote document from the Firestore `quotes` collection.
*   **Search and Filter**: You can search for quotes by customer name.
*   **Status Update**: You can change the status of any quote directly from the list (`Draft`, `Sent`, `Accepted`, `Rejected`).
    *   **Project Creation**: When a quote's status is changed to **`Accepted`**, a new project is automatically created in the `projects` collection.
*   **Manual Quote Creation**: The "Создать предложение" button opens a dialog to manually create a quote by adding line items.
*   **AI Quote Generation**: The "Создать с AI" button opens a dialog where you can describe customer needs in text, and an AI will generate a draft quote.
*   **View Details**: Clicking "Просмотр деталей" on a quote opens a dialog showing a detailed breakdown of its line items and pricing.
*   **Export to PDF**: You can generate and download a PDF version of any quote.

### **Current Limitations**

*   **No Bulk Deletion**: There is no functionality to select and delete multiple quotes at once.
*   **No Sorting/Filtering by Date or Amount**: The table currently only supports searching by customer name and sorting by ID.
*   **PDF Template is Fixed**: The design of the generated PDF is based on a static HTML template and is not customizable through the UI.

---

## 3. Customers (`/customers`)

This section is for managing all customer profiles.

### **Core Capabilities**

*   **View All Customers**: Displays a data table of all customers from the `customers` collection.
*   **Create New Customer**: The "Новый клиент" button opens a dialog to add a new customer.
    *   **Address is Mandatory**.
    *   Name, Email, and Phone are optional.
    *   A unique **Client ID** (e.g., `IV1234`) is automatically generated.
*   **Import Quote**: The "Импорт предложения" button navigates to a page where a PDF quote can be uploaded. The system uses AI to parse the PDF and create a new quote and potentially a new customer profile.
*   **Edit Customer**: You can edit a customer's name, email, type, and status.
*   **AI Sentiment Analysis**: An action in the dropdown menu allows you to analyze the sentiment of the latest note in a customer's interaction history.
*   **View Customer Details**: Clicking "Просмотр" navigates to a dedicated detail page (`/customers/[id]`) which shows:
    *   Customer contact information and status.
    *   A list of all associated **Projects**.
    *   A list of all associated **Quotes**.
    *   A placeholder tab for **Invoices**.

### **Current Limitations**

*   **No Customer Deletion**: There is no UI functionality to delete a customer. This must be done directly in the database.
*   **Interaction History is Read-Only**: You cannot add new interaction notes from the customer list or detail page. Notes are only added automatically (e.g., when a quote is imported).
*   **No Filtering**: The customer list cannot be filtered by status or type.

---

## 4. Projects (`/projects`)

This page is for tracking the status of installation jobs that result from accepted quotes.

### **Core Capabilities**

*   **View All Projects**: Displays a data table of all projects from the `projects` collection, sorted by start date.
*   **Create New Project**: The "Добавить проект" button opens a dialog to manually create a new project and associate it with a customer and team.
*   **Search**: You can search for projects by name.
*   **View Project Details**: An action in the dropdown menu opens a dialog showing key project details, including status, assigned team, customer, and important dates.

### **Current Limitations**

*   **No Project Editing or Deletion**: You cannot edit or delete a project directly from the user interface.
*   **No Status Updates**: The project status cannot be changed from the UI.
*   **Team Assignment is Basic**: While you can assign a team, there is no advanced scheduling or resource management functionality.

---

## 5. Team (`/team`)

This page is for managing the employees who use the CRM.

### **Core Capabilities**

*   **View All Team Members**: Displays a data table of all users from the `teamMembers` collection.
*   **Add New Member**: You can add a new team member by providing their name, email, and assigning a role (`Admin`, `Sales`, `Installer`).
*   **Search**: You can search for team members by name or email.

### **Current Limitations**

*   **No Editing or Deletion**: You cannot edit a team member's role or delete them from the system via the UI.
*   **No Permissions System**: The roles (`Admin`, `Sales`, `Installer`) are currently informational and do not restrict access to any parts of the application. All users can see all pages.
*   **No "Teams" Concept**: This page only manages individual *members*. There is no functionality yet to group these members into distinct installation teams (e.g., "Alpha Team," "Bravo Team").
