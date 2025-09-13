<script lang="ts">
  import { onMount } from 'svelte';
  import { getFirestore, collection, getDocs, doc, getDoc } from 'firebase/firestore';
  import { getFunctions, httpsCallable } from 'firebase/functions';

  // Reactive variables for form inputs
  let profiles: any[] = [];
  let accessories: any[] = [];
  let selectedProfileId: string = '';
  let selectedGlassId: string = '';
  let width: number = 1000;
  let height: number = 1500;
  let selectedAccessories: { [key: string]: boolean } = {};

  // Variables for the result
  let calculationResult: any = null;
  let isLoading = false;
  let error: string | null = null;

  // --- Firestore and Functions hooks ---
  const db = getFirestore();
  const functions = getFunctions();
  const calculatePrice = httpsCallable(functions, 'calculatePrice');

  // --- Data Loading ---
  onMount(async () => {
    // Load profiles
    const profilesQuery = await getDocs(collection(db, "profiles"));
    profiles = profilesQuery.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    if (profiles.length > 0) {
      selectedProfileId = profiles[0].id;
    }

    // Load accessories
    const accessoriesQuery = await getDocs(collection(db, "accessories"));
    accessories = accessoriesQuery.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  });

  // --- Logic ---
  async function handleCalculate() {
    isLoading = true;
    error = null;
    calculationResult = null;

    const accessoryList = Object.entries(selectedAccessories)
      .filter(([_, checked]) => checked)
      .map(([id]) => ({ id, quantity: 1 })); // Assuming quantity 1 for now

    try {
      const result = await calculatePrice({
        profileId: selectedProfileId,
        glassId: selectedGlassId,
        width,
        height,
        accessories: accessoryList,
      });
      calculationResult = result.data;
    } catch (err: any) {
      console.error("Calculation failed:", err);
      error = err.message || "An unknown error occurred.";
    } finally {
      isLoading = false;
    }
  }

  // Reactive computed values
  $: selectedProfile = profiles.find(p => p.id === selectedProfileId);
  $: glassOptions = selectedProfile?.glassOptions || [];
</script>

<main class="container">
  <h1>PVC Window & Door Calculator</h1>

  <div class="calculator-grid">
    <!-- Column 1: Configuration -->
    <div class="config-column">
      <h2>1. Choose Your Profile</h2>
      <select bind:value={selectedProfileId}>
        {#each profiles as profile}
          <option value={profile.id}>{profile.name}</option>
        {/each}
      </select>

      {#if selectedProfile}
        <p>{selectedProfile.description}</p>
        <p>Depth: {selectedProfile.depth}mm, U(w): {selectedProfile.uw}</p>
      {/if}

      <h2>2. Dimensions (mm)</h2>
      <div class="dimensions">
        <label>Width: <input type="number" bind:value={width}></label>
        <label>Height: <input type="number" bind:value={height}></label>
      </div>

      <h2>3. Glass Options</h2>
      <select bind:value={selectedGlassId}>
        {#each glassOptions as glass}
          <option value={glass.id}>{glass.name} (Ug: {glass.ug})</option>
        {/each}
      </select>

      <h2>4. Accessories</h2>
      <div class="accessories">
        {#each accessories as acc}
          <label>
            <input type="checkbox" bind:checked={selectedAccessories[acc.id]}>
            {acc.name} (+{acc.pricePerUnit} {acc.unit})
          </label>
        {/each}
      </div>

      <button on:click={handleCalculate} disabled={isLoading}>
        {isLoading ? 'Calculating...' : 'Calculate Price'}
      </button>
    </div>

    <!-- Column 2: Results -->
    <div class="results-column">
      <h2>Price Breakdown</h2>
      {#if error}
        <p class="error">Error: {error}</p>
      {/if}

      {#if calculationResult}
        <div class="result-summary">
          <p><strong>Profile:</strong> {calculationResult.profile.name}</p>
          <p><strong>Glass:</strong> {calculationResult.glass.name}</p>
          <p><strong>Area:</strong> {calculationResult.areaM2} m²</p>
          <hr>
          <p>Base Price: €{calculationResult.basePrice.toFixed(2)}</p>
          <p>Accessories: €{calculationResult.accessoriesTotal.toFixed(2)}</p>
          <p><strong>Subtotal: €{calculationResult.subtotal.toFixed(2)}</strong></p>
          <p>VAT (21%): €{calculationResult.vat.toFixed(2)}</p>
          <h3>Total: €{calculationResult.totalWithVat.toFixed(2)}</h3>
        </div>
      {/if}
    </div>
  </div>
</main>

<style>
  .container { max-width: 1200px; margin: auto; padding: 2rem; }
  .calculator-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; }
  .config-column, .results-column { background: #f9f9f9; padding: 1.5rem; border-radius: 8px; }
  h1, h2 { color: #333; }
  select, input { width: 100%; padding: 8px; margin-bottom: 1rem; border: 1px solid #ccc; border-radius: 4px; }
  .dimensions { display: flex; gap: 1rem; }
  .accessories label { display: block; margin-bottom: 0.5rem; }
  button { background-color: #007bff; color: white; padding: 10px 15px; border: none; border-radius: 4px; cursor: pointer; font-size: 1rem; }
  button:disabled { background-color: #ccc; }
  .result-summary { margin-top: 1rem; }
  .error { color: red; }
</style>
