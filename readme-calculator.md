# Window & Door Calculator - Application Blueprint

## 1. Overview

The Window & Door Calculator is a powerful, user-facing tool designed to guide customers through a multi-step process for configuring and estimating the cost of PVC windows and doors. It allows users to make detailed selections for construction type, profiles, dimensions, colors, and accessories, and receive an instant, approximate price for their configuration.

The calculator is built to be dynamic, with certain steps intelligently updating based on previous selections to ensure valid configurations.

## 2. The Multi-Step Workflow

The calculator consists of a 9-step guided process. Below is a breakdown of each step and its functionality.

### Step 1: PVC Konstrukcija (Construction Type)
- **Purpose**: To select the basic type of product.
- **Options**:
    - **Logi** (Windows)
    - **Durvis** (Doors)
    - **Balkona bloks** (Balcony Block)
- **Functionality**: The user selects one of the main product categories to begin the configuration.

### Step 2: Profils (Profile)
- **Purpose**: To choose the PVC profile system.
- **Options**:
    - **Brillant 80**: A standard, high-quality profile.
    - **Synego 80**: A profile with enhanced thermal insulation.
    - **BluEnergy T**: A premium profile for maximum energy efficiency.
- **Functionality**: Each profile has distinct characteristics (thermal coefficient, depth, etc.) and a base price that affects the final calculation.

### Step 3: Dalījuma veids (Division Type)
- **Purpose**: To define the physical layout and number of sashes in the window frame.
- **Options**: A visual grid of seven different frame division styles, from a single sash to complex multi-part layouts.
- **Functionality**: The user's choice here directly impacts the options available in the next step (Opening Type).

### Step 4: Vēršanās veids (Opening Type)
- **Purpose**: To specify how each sash in the window opens.
- **Functionality**: This is a **dynamic step** that changes based on the "Division Type" selected previously.
    - **If Division Type 1 (Single Sash) is chosen**: The user can select from simple opening mechanisms:
        - `Neatverams` (Fixed/Non-opening)
        - `Atverams` (Turn-only)
        - `Verams no augšas` (Tilt-only)
        - `Atverams / Verams` (Tilt-and-Turn)
    - **If Division Type 2 (Two Sashes, Horizontal Split) is chosen**: The user sees combinations for the top and bottom sashes:
        - `Augšā Fiksēts / Apakšā Fiksēts` (Top Fixed / Bottom Fixed)
        - `Augšā Fiksēts / Apakšā Atv./Verams` (Top Fixed / Bottom Tilt-and-Turn)
        - ...and other valid combinations.
    - **For other Division Types**: A message is currently displayed, as the logic for more complex combinations is pending implementation.
- **Visuals**: This step uses custom SVG icons to clearly and accurately depict each opening mechanism.

### Step 5: Izmēri (Dimensions)
- **Purpose**: To set the precise width and height of the unit.
- **Functionality**: The user can input the width and height in millimeters. The interface includes plus/minus buttons for quick adjustments and enforces a minimum dimension of 500mm. These values are used to calculate the area for pricing.

### Step 6: Krāsa (Color)
- **Purpose**: To choose the color of the window profile.
- **Options**:
    - `Balta` (White)
    - `Antracīts` (Anthracite)
    - `Zelta Ozols` (Golden Oak)
    - `Rieksts` (Walnut)
- **Functionality**: For simplicity, this step currently applies the selected color to both the interior and exterior.

### Step 7: Stikla pakete (Glass Package)
- **Purpose**: To select the type of insulated glass unit.
- **Options**:
    - **Standarta Pakete (2 stikli)**: Standard double-glazed unit.
    - **Trīs Stiklu Pakete**: Triple-glazed unit for better insulation.
    - **Saules Aizsardzības Pakete**: Solar control glass.
- **Functionality**: Each option has a different price uplift, which is added to the total cost.

### Step 8: Aprīkojums un Pakalpojumi (Equipment and Services)
- **Purpose**: To add optional accessories and related services.
- **Options**: A checklist of items including:
    - Interior and exterior sills (`Palodze`)
    - Mosquito nets (`Moskītu tīkls`)
    - Blinds (`Žalūzijas`)
    - Installation (`Montāža`)
    - Finishing (`Apdare`)
    - Debris removal (`Būvgružu izvešana`)
- **Functionality**: The user can select multiple items. Each selected item adds its fixed price to the total cost.

### Step 9: Kopsavilkums un Cena (Summary and Price)
- **Purpose**: To review the complete configuration and see the estimated price.
- **Functionality**: This final screen provides:
    - **A summary table**: Lists all the user's selections from the previous steps.
    - **Price calculation**:
        - A base price is calculated using the area and selected profile.
        - Prices for the selected glass package and accessories are added.
        - VAT (21%) is calculated.
        - A final total price is displayed.
    - **Call to Action**: A "Sūtīt pieteikumu" (Send Request) button allows the user to submit their configuration (note: the submission logic is not yet implemented).

## 3. Technical Implementation

- **Frontend**: The calculator is built as a single, stateful React component within the Next.js application.
- **State Management**: The `useState` hook manages the user's selections across all steps.
- **UI Components**: The interface is built using ShadCN UI components (`Card`, `Button`, `Progress`, etc.).
- **Visuals**: Custom SVG icons are used for opening and division types to provide clear, scalable diagrams. Placeholder images from `picsum.photos` are used for other visual elements.
- **Pricing Logic**: A basic pricing formula is implemented directly in the component for instant estimation. In the future, this will be moved to a backend service for greater accuracy and manageability.
