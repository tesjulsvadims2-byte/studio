# WindowDoor CRM Pro - Application Blueprint

## 1. Overview

WindowDoor CRM Pro is a comprehensive Customer Relationship Management (CRM) application designed specifically for window and door installation businesses. It provides a centralized platform to manage customers, generate quotes, track projects, and manage installation teams. The application leverages modern web technologies, integrates AI-powered features to streamline workflows, and includes a public-facing calculator for instant customer estimates.

## 2. Core Features

### Dashboard (`/dashboard`)
- **Purpose**: Provides a high-level, at-a-glance overview of key business metrics.
- **Functionality**:
    - Displays vital statistics like total customers, active quotes, running projects, and monthly revenue.
    - Offers "Quick Actions" for common tasks like creating a customer, uploading a quote PDF, or creating a new quote/project.
    - Shows lists of recent quotes and upcoming jobs to help users stay on top of their business.

### Customer Management (`/customers`)
- **Purpose**: To manage all customer information and interactions in one place.
- **Functionality**:
    - **Centralized Database**: All customer information is stored securely in Firebase Firestore.
    - **Customer Profiles**: Create and manage detailed customer profiles, including name, email, type (Residential/Business), and status (Lead, Active, Closed).
    - **Detailed View (`/customers/[id]`)**: A dedicated page for each customer shows their contact details, a summary of their interaction history, and lists all associated projects and quotes.
    - **AI Sentiment Analysis**: An available action on the customer table to analyze notes and communications for sentiment, helping to identify at-risk clients.

### Quote Management (`/quotes`)
- **Purpose**: To create, manage, and track customer price quotes.
- **Functionality**:
    - **Manual Quote Creation**: A dialog allows for the manual creation of detailed quotes with line items, quantities, and pricing.
    - **AI-Assisted PDF Import (`/quotes/upload`)**: Users can upload a PDF of an existing quote. The AI (powered by Google Gemini) parses the document, extracts key information (customer details, line items, totals), and automatically creates a new quote and customer record in the database.
    - **AI-Generated Quotes**: A feature to generate a complete draft quote from a simple, natural language description of a customer's needs.
    - **Status Tracking**: Quotes can be tracked through various statuses: `Draft`, `Sent`, `Pending`, `Accepted`, or `Rejected`.

### Project Management (`/projects`)
- **Purpose**: To track the status and details of ongoing and completed installation jobs.
- **Functionality**:
    - **Automated Project Creation**: When a quote's status is changed to "Accepted," a new project is automatically created, linking the quote details and customer information. This provides a seamless transition from sales to operations.
    - **Manual Project Creation**: Flexibility to create new projects manually as needed.
    - **Project Tracking**: Track project status (`Not Started`, `In Progress`, `Completed`), start and due dates, and assigned teams.
    - **Detailed View**: A dialog provides a quick overview of project details, including the customer, assigned team, and timeline.

### Window & Door Calculator (`/kalkulators`)
- **Purpose**: A public-facing, user-friendly tool for potential customers to configure a window or door and receive an instant price estimate.
- **Functionality**: A 9-step guided process:
    1.  **Construction Type**: Select the product type (Window, Door, Balcony Block).
    2.  **Profile**: Choose the PVC profile system.
    3.  **Division Type**: Define the frame layout (e.g., single sash, two sashes).
    4.  **Opening Type**: Dynamically choose how each sash opens based on the selected division type. (Currently implemented for single and double-sash horizontal divisions).
    5.  **Dimensions**: Set the width and height.
    6.  **Color**: Choose the profile color.
    7.  **Glass Package**: Select the type of insulated glass unit.
    8.  **Accessories & Services**: Add optional items like sills, mosquito nets, and installation services.
    9.  **Summary & Price**: Review the configuration and see the calculated price. The user can then submit their request to receive a formal invoice PDF.

### Team Management (`/team`)
- **Purpose**: To manage the personnel who perform sales and installation work.
- **Functionality**:
    - **Member Profiles**: Add and manage team members, including their name, email, and role (Admin, Sales, Installer).
    - **Project Assignment**: Assign team members to specific projects, clarifying responsibility and workload.

---

## 3. Unimplemented Features & Pages

The following pages and features are part of the application's vision but have **not yet been created**:

-   **Admin Panel for Calculator Pricing**:
    -   A dedicated backend interface where an administrator can manage the data that powers the `/kalkulators` page. This includes:
        -   CRUD (Create, Read, Update, Delete) operations for **Profiles** (e.g., Aluplast, Brillant) and their `basePricePerM2`.
        -   CRUD for **Glass Packages** and their price uplifts.
        -   CRUD for **Accessories and Services** and their unit prices.
        -   Global settings like the **VAT percentage**.

-   **Product Catalog (`/product-catalog`)**:
    -   A page for managing the master list of all sellable items, including window profiles, door styles, hardware, and accessories. This would be the "single source of truth" for pricing and product details, feeding both the manual quote creator and the public calculator.

-   **Inventory Management (`/inventory`)**:
    -   A feature to track stock levels of raw materials and finished products. This page is currently a placeholder in the sidebar.

-   **Invoicing (`/invoices`)**:
    -   A dedicated section to view, manage, and track the payment status of all generated invoices. This page is also a placeholder.

---

## 4. Application Workflow

The CRM is designed to guide a user through the typical lifecycle of a window/door installation job.

1.  **Lead/Customer Creation**:
    -   A new customer can be added manually via the **Customers** page (`/customers`).
    -   Alternatively, uploading a quote PDF via the **Upload Quote** page (`/quotes/upload`) will automatically create a new customer if they don't already exist.

2.  **Quote Generation**:
    -   Once a customer exists, a quote can be created for them using the manual "Create Quote" dialog.
    -   Use the **Generate with AI** feature to draft a quote from a simple text description.
    -   A potential customer can also generate their own preliminary quote using the public **Calculator** (`/kalkulators`).

3.  **Quote to Project Conversion**:
    -   On the **Quotes** page, find the relevant quote in the table.
    -   Change its status from `Draft`, `Sent`, or `Pending` to **`Accepted`**.
    -   This action automatically triggers the creation of a new project in the **Projects** section, carrying over the customer details and quote amount.

4.  **Project Execution**:
    -   Navigate to the **Projects** page (`/projects`).
    -   The newly created project will appear with a "Not Started" status.
    -   Here, you can assign an installation team and update the project's status as it moves from "In Progress" to "Completed."

5.  **Management and Oversight**:
    -   The **Dashboard** provides a constant, high-level view of all business activities.
    -   The **Team** page (`/team`) is used to manage the personnel who will be assigned to projects.
    -   The individual **Customer Detail** page (`/customers/[id]`) provides a complete 360-degree view of all interactions, quotes, and projects related to a single customer.

---

## 5. Technical Stack

-   **Framework**: Next.js (with App Router)
-   **Language**: TypeScript
-   **Styling**: Tailwind CSS with Radix UI and ShadCN UI components for a modern and accessible component library.
-   **Database**: Firebase Firestore (NoSQL, cloud-based) for persistent data storage.
-   **Generative AI**: Google's Genkit with the Gemini model for features like PDF parsing, sentiment analysis, and quote generation.
-   **Deployment**: Ready for deployment on Firebase App Hosting.

## 6. Firebase Setup

To run this application and use its cloud-based features, a few one-time setup steps are required in your Firebase/Google Cloud project:

1.  **Enable Firestore API**: The Cloud Firestore API must be enabled for your project via the Google Cloud Console.
2.  **Create a Firestore Database**: A Firestore database instance must be created from the Firebase Console. It's recommended to start in **test mode** for development, which allows open read/write access.
    -   **Important**: For a production application, you must configure [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/get-started) to protect your data.
