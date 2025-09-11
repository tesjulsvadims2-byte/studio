# WindowDoor CRM Pro - Application Blueprint

## 1. Overview

WindowDoor CRM Pro is a comprehensive Customer Relationship Management (CRM) application designed specifically for window and door installation businesses. It provides a centralized platform to manage customers, generate quotes, track projects, and manage installation teams. The application leverages modern web technologies and integrates AI-powered features to streamline workflows and improve efficiency.

## 2. Core Features

### Customer Management (`/customers`)
- **Centralized Database**: All customer information is stored securely in Firebase Firestore.
- **Customer Profiles**: Create and manage detailed customer profiles, including name, email, type (Residential/Business), and status (Lead, Active, Closed).
- **Interaction History**: Each customer has a history of interactions, providing context for sales and support.
- **Detailed View**: A dedicated page for each customer shows their contact details, projects, and quotes.
- **AI Sentiment Analysis**: Analyze customer notes and emails for sentiment to identify at-risk clients and improve retention.

### Quote Management (`/quotes`)
- **Manual Quote Creation**: Manually create detailed quotes with line items, quantities, and pricing.
- **AI-Assisted PDF Import (`/quotes/upload`)**: Upload a PDF of an existing quote, and the AI (powered by Google Gemini) will parse the document, extract key information, and automatically create a new quote and customer record in the database.
- **AI-Generated Quotes**: Describe a customer's needs in plain text, and the AI will generate a complete draft quote.
- **Status Tracking**: Quotes can be tracked through various statuses: Draft, Sent, Pending, Accepted, or Rejected.

### Project Management (`/projects`)
- **Automated Project Creation**: When a quote's status is changed to "Accepted," a new project is automatically created, linking the quote details and customer information.
- **Manual Project Creation**: Flexibility to create new projects manually.
- **Project Tracking**: Track project status (Not Started, In Progress, Completed), start and due dates, and assigned teams.
- **Detailed View**: A dialog provides a quick overview of project details, including the customer, assigned team, and timeline.

### Team Management (`/team`)
- **Member Profiles**: Add and manage team members, including their name, email, and role (Admin, Sales, Installer).
- **Project Assignment**: Assign team members to specific projects, clarifying responsibility and workload.

### Dashboard (`/dashboard`)
- **At-a-Glance Metrics**: The dashboard provides a high-level overview of key business metrics, including total customers, active quotes, running projects, and monthly revenue.
- **Quick Actions**: Easily access common tasks like creating a customer or uploading a quote directly from the dashboard.
- **Recent Activity**: View lists of recent quotes and upcoming jobs to stay on top of your business.

## 3. Application Workflow

The CRM is designed to guide a user through the typical lifecycle of a window/door installation job.

1.  **Lead/Customer Creation**:
    *   A new customer can be added manually via the **Customers** page (`/customers`).
    *   Alternatively, uploading a quote PDF via the **Upload Quote** page (`/quotes/upload`) will automatically create a new customer if they don't already exist.

2.  **Quote Generation**:
    *   Once a customer exists, a quote can be created for them.
    *   Use the **Create Quote** button on the **Quotes** page (`/quotes`) for manual entry.
    *   Use the **Generate with AI** feature to draft a quote from a simple text description.

3.  **Quote to Project Conversion**:
    *   On the **Quotes** page, find the relevant quote in the table.
    *   Change its status from `Draft`, `Sent`, or `Pending` to **`Accepted`**.
    *   This action automatically triggers the creation of a new project in the **Projects** section, carrying over the customer details and quote amount.

4.  **Project Execution**:
    *   Navigate to the **Projects** page (`/projects`).
    *   The newly created project will appear with a "Not Started" status.
    *   Here, you can assign an installation team and update the project's status as it moves from "In Progress" to "Completed."

5.  **Management and Oversight**:
    *   The **Dashboard** provides a constant, high-level view of all business activities.
    *   The **Team** page (`/team`) is used to manage the personnel who will be assigned to projects.
    *   The individual **Customer Detail** page (`/customers/[id]`) provides a complete 360-degree view of all interactions, quotes, and projects related to a single customer.

## 4. Technical Stack

-   **Framework**: Next.js (with App Router)
-   **Language**: TypeScript
-   **Styling**: Tailwind CSS with Radix UI and ShadCN UI components for a modern and accessible component library.
-   **Database**: Firebase Firestore (NoSQL, cloud-based) for persistent data storage.
-   **Generative AI**: Google's Genkit with the Gemini model for features like PDF parsing, sentiment analysis, and quote generation.
-   **Deployment**: Ready for deployment on Firebase App Hosting.

## 5. Firebase Setup

To run this application and use its cloud-based features, a few one-time setup steps are required in your Firebase/Google Cloud project:

1.  **Enable Firestore API**: The Cloud Firestore API must be enabled for your project via the Google Cloud Console.
2.  **Create a Firestore Database**: A Firestore database instance must be created from the Firebase Console. It's recommended to start in **test mode** for development, which allows open read/write access.
    *   **Important**: For a production application, you must configure [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/get-started) to protect your data.
