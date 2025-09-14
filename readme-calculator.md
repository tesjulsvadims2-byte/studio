# Window & Door Calculator - Application Blueprint

## 1. Overview

The Window & Door Calculator is a public-facing, user-friendly tool designed to guide potential customers through a multi-step process for configuring a custom PVC window or door and receiving an instant price estimate.

It is deeply integrated with the CRM's backend, fetching product and pricing data directly from Firestore and using server-side functions for accurate calculations. This ensures that the prices shown to customers are always up-to-date with the data managed in the admin panel.

## 2. The Multi-Step Workflow

The calculator consists of a 9-step guided process. Below is a breakdown of each step and its functionality.

### Step 1: PVC Konstrukcija (Construction Type)
- **Purpose**: To select the basic type of product.
- **Options**:
    - **Logi** (Windows)
    - **Durvis** (Doors)
    - **Balkona bloks** (Balcony Block)
- **Functionality**: The user selects one of the main product categories. This is a static selection that kicks off the configuration.

### Step 2: Profils (Profile)
- **Purpose**: To choose the PVC profile system.
- **Functionality**: This step is **dynamic**. The available profiles are fetched directly from the `profiles` collection in Firestore. Each card displays the profile's name and description, giving the user key information to make a choice. The selection here determines the `basePricePerM2` for the calculation.

### Step 3: Dalījuma veids (Division Type)
- **Purpose**: To define the physical layout and number of sashes in the window frame.
- **Functionality**: A visual grid of seven different frame division styles is presented using SVG icons. The user's choice here directly impacts the options available in the next step (Opening Type).

### Step 4: Vēršanās veids (Opening Type)
- **Purpose**: To specify how each sash in the window opens.
- **Functionality**: This is a **dynamic step** that changes based on the "Division Type" selected previously.
    - **If Division Type 1 (Single Sash) is chosen**: The user can select from simple opening mechanisms (Fixed, Turn-only, Tilt-only, Tilt-and-Turn).
    - **If Division Type 2 (Two Sashes, Horizontal Split) is chosen**: The user sees combinations for the top and bottom sashes (e.g., "Top Fixed / Bottom Tilt-and-Turn").
    - **For other Division Types**: A message is currently displayed, as the logic for more complex combinations is pending implementation.
- **Visuals**: This step uses custom SVG icons to clearly and accurately depict each opening mechanism.

### Step 5: Izmēri (Dimensions)
- **Purpose**: To set the precise width and height of the unit.
- **Functionality**: The user inputs the width and height in millimeters. These values are crucial for calculating the area (`m²`), which is a primary factor in the final price.

### Step 6: Krāsa (Color)
- **Purpose**: To choose the color of the window profile.
- **Options**:
    - `Balta` (White), `Antracīts` (Anthracite), `Zelta Ozols` (Golden Oak), `Rieksts` (Walnut).
- **Functionality**: A static selection that applies the chosen color to the unit.

### Step 7: Stikla pakete (Glass Package)
- **Purpose**: To select the type of insulated glass unit.
- **Functionality**: This step is **dynamic**. The options are populated from the `glassOptions` array within the selected profile document in Firestore. Each glass package can have an `extraPricePerM2` which is used in the final calculation.

### Step 8: Aprīkojums un Pakalpojumi (Equipment and Services)
- **Purpose**: To add optional accessories and related services.
- **Functionality**: This step is **dynamic**. The checklist of items is fetched from the `accessories` collection in Firestore. Each selected item adds its fixed `pricePerUnit` to the total cost.

### Step 9: Kopsavilkums un Cena (Summary and Price)
- **Purpose**: To review the complete configuration and get the final price.
- **Functionality**: This final screen provides:
    - **A summary table**: Lists all the user's selections from the previous steps.
    - **Price Calculation**:
        1. When the user clicks "Aprēķināt cenu" (Calculate Price), the component calls the `calculatePrice` **Firebase Cloud Function**.
        2. The function is sent all the user's selections (profile ID, dimensions, glass ID, accessory IDs).
        3. The Cloud Function securely fetches the latest prices from Firestore, performs the calculation on the server, and returns a detailed price breakdown (base price, accessory costs, subtotal, VAT, and total).
        4. The returned result is displayed to the user.
    - **Call to Action**: A "Sūtīt pieteikumu" (Send Request) button becomes active once the price is calculated.

## 3. Submission and Invoice Generation

- **Customer Information**: When the user clicks "Send Request", a dialog appears asking for their name and email.
- **Invoice Generation**:
    1.  Upon submitting their details, the component calls the `generateInvoice` **Firebase Cloud Function**.
    2.  This function receives the full calculation result and the customer's information.
    3.  It uses a Handlebars HTML template (`invoice-template.html`) to create a professional invoice.
    4.  The function then uses **Puppeteer** on the server to convert this HTML into a PDF file.
    5.  The generated PDF is saved to Firebase Storage in the `invoices/` directory.
    6.  A public URL for the new PDF is returned to the user.
- **Confirmation**: The dialog updates to show a success message, the new Invoice ID, and a "Download PDF" button that links directly to the file in Firebase Storage.

## 4. Technical Implementation & Data Flow

- **Frontend**: The calculator is a single, complex, stateful React component located at `/app/(app)/kalkulators/page.tsx`.
- **State Management**: The component uses the `useState` hook extensively to manage the user's selections across all 9 steps, the loading state, and the final calculation/invoice results.
- **Data Fetching**: On initial load, the component uses `useEffect` to fetch all necessary data (profiles, accessories) from Firestore and stores it in state. This data is then used to dynamically render the options in each step.
- **UI Components**: The interface is built using ShadCN UI components (`Card`, `Button`, `Progress`, `Dialog`, etc.).
- **Pricing Logic**: All price calculation logic is centralized in the `calculatePrice` Firebase Cloud Function (`functions/src/index.ts`). This is the **single source of truth for pricing**, ensuring consistency and security.
- **PDF Generation**: PDF creation is handled entirely on the server by the `generateInvoice` Firebase Cloud Function, which uses Puppeteer for reliable, high-quality output.
- **Related Pages**:
    - **`/admin/calculator`**: The admin panel where all data for profiles, glass packages, accessories, and global settings (like VAT) is managed (CRUD operations).
    - **`/product-catalog`**: A read-only view of all the products that power the calculator.
