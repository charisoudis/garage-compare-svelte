<script lang="ts">
    import { goto } from '$app/navigation';
    import {
        BRANDS,
        CHECKLIST_ITEMS,
        type Brand,
        type ChecklistItem,
        type ChecklistState,
        type VehicleRecord
    } from '$lib/types';
    import { checklistProgress, checkedChecklistCount, groupedChecklistItems, leaseTotalCost } from '$lib/checklist';
    import { formatChf, formatPercent } from '$lib/format';
    import StatCard from '$lib/components/StatCard.svelte';

    export let initialVehicle: VehicleRecord;
    export let mode: 'create' | 'edit' = 'create';

    type NumericInputValue = string | number | undefined;

    type VehicleFormState = {
        id: string;
        brand: Brand;
        model: string;
        modelYear: NumericInputValue;
        enginePowerKw: NumericInputValue;
        buyPriceChf: NumericInputValue;
        sellingPriceChf: NumericInputValue;
        mileageKm: NumericInputValue;
        garageName: string;
        location: string;
        vin: string;
        inspectedAt: string;
        conditionSummary: string;
        inspectionNotes: string;
        checklist: ChecklistState;
        leaseOffer: {
            downpaymentChf: NumericInputValue;
            monthly48Chf: NumericInputValue;
            monthly60Chf: NumericInputValue;
            rest48Chf: NumericInputValue;
            rest60Chf: NumericInputValue;
        };
    };

    type NormalizedLeaseOffer = {
        downpaymentChf: number | null;
        monthly48Chf: number | null;
        monthly60Chf: number | null;
        rest48Chf: number | null;
        rest60Chf: number | null;
    };

    const checklistGroups: Array<[string, ChecklistItem[]]> = Array.from(groupedChecklistItems().entries());

    let form = toFormState(initialVehicle);
    let isSaving = false;
    let isDeleting = false;
    let saveMessage = '';
    let errorMessage = '';

    let sellingPriceChf: number | null = null;
    let normalizedLeaseOffer: NormalizedLeaseOffer = {
        downpaymentChf: null,
        monthly48Chf: null,
        monthly60Chf: null,
        rest48Chf: null,
        rest60Chf: null
    };
    let lease48Total: number | null = null;
    let lease60Total: number | null = null;
    let effectiveInterestRate48Pct: number | null = null;
    let effectiveInterestRate60Pct: number | null = null;
    let completedChecklistCount = 0;
    let checklistPct = 0;

    $: completedChecklistCount = checkedChecklistCount(form.checklist);
    $: checklistPct = checklistProgress(form.checklist);

    $: sellingPriceChf = parseNullableNumber(form.sellingPriceChf) ?? parseNullableNumber(form.buyPriceChf);

    $: normalizedLeaseOffer = {
        downpaymentChf: parseNullableNumber(form.leaseOffer.downpaymentChf),
        monthly48Chf: parseNullableNumber(form.leaseOffer.monthly48Chf),
        monthly60Chf: parseNullableNumber(form.leaseOffer.monthly60Chf),
        rest48Chf: parseNullableNumber(form.leaseOffer.rest48Chf),
        rest60Chf: parseNullableNumber(form.leaseOffer.rest60Chf)
    };

    $: lease48Total = leaseTotalCost(normalizedLeaseOffer, 48);
    $: lease60Total = leaseTotalCost(normalizedLeaseOffer, 60);

    $: effectiveInterestRate48Pct = calculateEffectiveInterestRate(sellingPriceChf, normalizedLeaseOffer, 48);
    $: effectiveInterestRate60Pct = calculateEffectiveInterestRate(sellingPriceChf, normalizedLeaseOffer, 60);

    function toInputNumber(value: number | null | undefined): string {
        return value == null ? '' : String(value);
    }

    function toFormState(vehicle: VehicleRecord): VehicleFormState {
        return {
            id: vehicle.id,
            brand: vehicle.brand,
            model: vehicle.model,
            modelYear: toInputNumber(vehicle.modelYear),
            enginePowerKw: toInputNumber(vehicle.enginePowerKw),
            buyPriceChf: toInputNumber(vehicle.buyPriceChf),
            sellingPriceChf: toInputNumber(vehicle.sellingPriceChf),
            mileageKm: toInputNumber(vehicle.mileageKm),
            garageName: vehicle.garageName,
            location: vehicle.location,
            vin: vehicle.vin,
            inspectedAt: vehicle.inspectedAt,
            conditionSummary: vehicle.conditionSummary,
            inspectionNotes: vehicle.inspectionNotes,
            checklist: structuredClone(vehicle.checklist),
            leaseOffer: {
                downpaymentChf: toInputNumber(vehicle.leaseOffer.downpaymentChf),
                monthly48Chf: toInputNumber(vehicle.leaseOffer.monthly48Chf),
                monthly60Chf: toInputNumber(vehicle.leaseOffer.monthly60Chf),
                rest48Chf: toInputNumber(vehicle.leaseOffer.rest48Chf),
                rest60Chf: toInputNumber(vehicle.leaseOffer.rest60Chf)
            }
        };
    }

    function parseNullableNumber(value: string | number | null | undefined): number | null {
        if (value == null || value === '') {
            return null;
        }

        if (typeof value === 'number') {
            return Number.isFinite(value) ? value : null;
        }

        const normalized = value.trim().replace(',', '.');
        if (!normalized) {
            return null;
        }

        const parsed = Number(normalized);
        return Number.isFinite(parsed) ? parsed : null;
    }

    function calculateEffectiveInterestRate(
        sellingPrice: number | null,
        leaseOffer: NormalizedLeaseOffer,
        months: 48 | 60
    ): number | null {
        if (sellingPrice == null || sellingPrice <= 0) {
            return null;
        }

        const downpayment = leaseOffer.downpaymentChf ?? 0;
        const financedAmount = sellingPrice - downpayment;

        if (financedAmount <= 0) {
            return null;
        }

        const monthlyPayment = months === 48 ? leaseOffer.monthly48Chf : leaseOffer.monthly60Chf;
        const restPayment = months === 48 ? leaseOffer.rest48Chf : leaseOffer.rest60Chf;

        if (monthlyPayment == null || monthlyPayment <= 0) {
            return null;
        }

        const balloon = restPayment ?? 0;

        const presentValueAtMonthlyRate = (monthlyRate: number): number => {
            let pv = 0;

            for (let month = 1; month <= months; month += 1) {
                pv += monthlyPayment / Math.pow(1 + monthlyRate, month);
            }

            pv += balloon / Math.pow(1 + monthlyRate, months);

            return pv;
        };

        if (presentValueAtMonthlyRate(0) < financedAmount) {
            return null;
        }

        let low = 0;
        let high = 0.02;

        while (presentValueAtMonthlyRate(high) > financedAmount && high < 1) {
            high *= 2;
        }

        if (presentValueAtMonthlyRate(high) > financedAmount) {
            return null;
        }

        for (let i = 0; i < 80; i += 1) {
            const mid = (low + high) / 2;

            if (presentValueAtMonthlyRate(mid) > financedAmount) {
                low = mid;
            } else {
                high = mid;
            }
        }

        const monthlyRate = (low + high) / 2;
        return (Math.pow(1 + monthlyRate, 12) - 1) * 100;
    }

    function payloadFromForm(current: VehicleFormState) {
        return {
            id: current.id,
            brand: current.brand,
            model: current.model.trim(),
            modelYear: parseNullableNumber(current.modelYear),
            enginePowerKw: parseNullableNumber(current.enginePowerKw),
            buyPriceChf: parseNullableNumber(current.buyPriceChf),
            sellingPriceChf: parseNullableNumber(current.sellingPriceChf),
            mileageKm: parseNullableNumber(current.mileageKm),
            garageName: current.garageName.trim(),
            location: current.location.trim(),
            vin: current.vin.trim(),
            inspectedAt: current.inspectedAt,
            conditionSummary: current.conditionSummary.trim(),
            inspectionNotes: current.inspectionNotes.trim(),
            checklist: current.checklist,
            leaseOffer: {
                downpaymentChf: parseNullableNumber(current.leaseOffer.downpaymentChf),
                monthly48Chf: parseNullableNumber(current.leaseOffer.monthly48Chf),
                monthly60Chf: parseNullableNumber(current.leaseOffer.monthly60Chf),
                rest48Chf: parseNullableNumber(current.leaseOffer.rest48Chf),
                rest60Chf: parseNullableNumber(current.leaseOffer.rest60Chf),
                effectiveInterestRate48Pct,
                effectiveInterestRate60Pct
            }
        };
    }

    async function readErrorMessage(response: Response): Promise<string> {
        const contentType = response.headers.get('content-type') ?? '';

        if (contentType.includes('application/json')) {
            const body = (await response.json().catch(() => null)) as { message?: string } | null;
            return body?.message ?? 'The request failed.';
        }

        const text = await response.text();
        return text || 'The request failed.';
    }

    async function saveVehicle() {
        errorMessage = '';
        saveMessage = '';
        isSaving = true;

        try {
            const payload = payloadFromForm(form);
            const response = await fetch(mode === 'create' ? '/api/vehicles' : `/api/vehicles/${initialVehicle.id}`, {
                method: mode === 'create' ? 'POST' : 'PUT',
                headers: {
                    'content-type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                throw new Error(await readErrorMessage(response));
            }

            const body = (await response.json()) as { vehicle: VehicleRecord };
            form = toFormState(body.vehicle);
            saveMessage = mode === 'create' ? 'Vehicle created.' : 'Vehicle saved.';

            if (mode === 'create') {
                await goto(`/vehicles/${body.vehicle.id}`);
            }
        } catch (error) {
            errorMessage = error instanceof Error ? error.message : 'Failed to save the vehicle.';
        } finally {
            isSaving = false;
        }
    }

    async function removeVehicle() {
        if (mode !== 'edit') {
            return;
        }

        const confirmed = window.confirm('Delete this vehicle entry? This removes its JSON file.');
        if (!confirmed) {
            return;
        }

        errorMessage = '';
        saveMessage = '';
        isDeleting = true;

        try {
            const response = await fetch(`/api/vehicles/${initialVehicle.id}`, { method: 'DELETE' });

            if (!response.ok) {
                throw new Error(await readErrorMessage(response));
            }

            await goto('/vehicles');
        } catch (error) {
            errorMessage = error instanceof Error ? error.message : 'Failed to delete the vehicle.';
        } finally {
            isDeleting = false;
        }
    }
</script>

<div class="page-section">
    <div class="section-header">
        <div>
            <h2>{mode === 'create' ? 'Add a vehicle' : `${form.brand} ${form.model || 'vehicle'}`}</h2>
            <p>Keep one file per vehicle, tick inspection items during the meeting, and capture the lease offer in CHF.</p>
        </div>

        <div class="button-row">
            {#if mode === 'edit'}
                <button class="secondary danger" type="button" on:click={removeVehicle} disabled={isDeleting || isSaving}>
                    {isDeleting ? 'Deleting…' : 'Delete'}
                </button>
            {/if}

            <button class="primary" type="button" on:click={saveVehicle} disabled={isSaving || isDeleting}>
                {isSaving ? 'Saving…' : mode === 'create' ? 'Create vehicle' : 'Save changes'}
            </button>
        </div>
    </div>

    <div class="stats-grid">
        <StatCard
                label="Checklist completion"
                value={`${checklistPct}%`}
                hint={`${completedChecklistCount}/${CHECKLIST_ITEMS.length} checks ticked`}
        />
        <StatCard label="48-month total" value={formatChf(lease48Total)} hint="Downpayment + 48 months + rest payment" />
        <StatCard label="60-month total" value={formatChf(lease60Total)} hint="Shown only when 60-month terms exist" />
        <StatCard
                label="Effective interest — 48m"
                value={formatPercent(effectiveInterestRate48Pct)}
                hint="Calculated from selling price and 48-month cash flows"
        />
        <StatCard
                label="Effective interest — 60m"
                value={formatPercent(effectiveInterestRate60Pct)}
                hint="Calculated from selling price and 60-month cash flows"
        />
    </div>

    {#if errorMessage}
        <div class="message error">{errorMessage}</div>
    {/if}

    {#if saveMessage}
        <div class="message success">{saveMessage}</div>
    {/if}
</div>

<div class="grid two-up">
    <section class="page-section">
        <div class="section-header">
            <div>
                <h3>Vehicle details</h3>
                <p>The core commercial details you want to capture on site.</p>
            </div>
            <span class="pill">One vehicle = one JSON file</span>
        </div>

        <div class="form-grid">
            <label>
                <span>Brand</span>
                <select bind:value={form.brand}>
                    {#each BRANDS as brand}
                        <option value={brand}>{brand}</option>
                    {/each}
                </select>
            </label>

            <label>
                <span>Model</span>
                <input bind:value={form.model} placeholder="e.g. 320d Touring" />
            </label>

            <label>
                <span>Model year</span>
                <input bind:value={form.modelYear} type="number" min="1980" max="2035" step="1" placeholder="2021" />
            </label>

            <label>
                <span>Engine power (kW)</span>
                <input bind:value={form.enginePowerKw} type="number" min="0" step="1" placeholder="140" />
            </label>

            <label>
                <span>New / catalog price (CHF)</span>
                <input bind:value={form.buyPriceChf} type="number" min="0" step="1" placeholder="58500" />
            </label>

            <label>
                <span>Selling / listed price (CHF)</span>
                <input bind:value={form.sellingPriceChf} type="number" min="0" step="1" placeholder="48500" />
            </label>

            <label>
                <span>Mileage (km)</span>
                <input bind:value={form.mileageKm} type="number" min="0" step="1" placeholder="32000" />
            </label>

            <label>
                <span>Garage name</span>
                <input bind:value={form.garageName} placeholder="Garage Müller AG" />
            </label>

            <label>
                <span>Location</span>
                <input bind:value={form.location} placeholder="Zurich" />
            </label>

            <label>
                <span>VIN</span>
                <input bind:value={form.vin} placeholder="Optional" />
            </label>

            <label>
                <span>Inspection date</span>
                <input bind:value={form.inspectedAt} type="date" />
            </label>
        </div>

        <label>
            <span>Condition summary</span>
            <textarea
                    bind:value={form.conditionSummary}
                    rows="3"
                    placeholder="Quick top-line summary of the car and your impression"
            ></textarea>
        </label>

        <label>
            <span>Inspection notes</span>
            <textarea
                    bind:value={form.inspectionNotes}
                    rows="7"
                    placeholder="Anything notable during the meeting or drive test"
            ></textarea>
        </label>
    </section>

    <section class="page-section">
        <div class="section-header">
            <div>
                <h3>Lease offer</h3>
                <p>Leave 48- or 60-month inputs blank when the garage does not support that term.</p>
            </div>
            <span class="pill">All values in CHF except calculated interest</span>
        </div>

        <div class="form-grid">
            <label>
                <span>Downpayment</span>
                <input bind:value={form.leaseOffer.downpaymentChf} type="number" min="0" step="1" placeholder="5000" />
            </label>

            <div class="lease-metric">
                <span>Calculated effective interest — 48 months</span>
                <strong>{formatPercent(effectiveInterestRate48Pct)}</strong>
                <small>Uses selling price, downpayment, 48 monthly instalments and residual payment.</small>
            </div>

            <label>
                <span>Monthly rate – 48 months</span>
                <input bind:value={form.leaseOffer.monthly48Chf} type="number" min="0" step="1" placeholder="499" />
            </label>

            <label>
                <span>Rest payment – 48 months</span>
                <input bind:value={form.leaseOffer.rest48Chf} type="number" min="0" step="1" placeholder="18900" />
            </label>

            <label>
                <span>Monthly rate – 60 months</span>
                <input bind:value={form.leaseOffer.monthly60Chf} type="number" min="0" step="1" placeholder="430" />
            </label>

            <label>
                <span>Rest payment – 60 months</span>
                <input bind:value={form.leaseOffer.rest60Chf} type="number" min="0" step="1" placeholder="17200" />
            </label>
        </div>

        <div class="totals">
            <div>
                <span>48-month total</span>
                <strong>{formatChf(lease48Total)}</strong>
                <small>Effective interest: {formatPercent(effectiveInterestRate48Pct)}</small>
            </div>

            <div>
                <span>60-month total</span>
                <strong>{formatChf(lease60Total)}</strong>
                <small>Effective interest: {formatPercent(effectiveInterestRate60Pct)}</small>
            </div>
        </div>
    </section>
</div>

<section class="page-section">
    <div class="section-header">
        <div>
            <h3>Analytic physical-meeting checklist</h3>
            <p>
                This checklist is designed for fast on-site filtering: document integrity, condition, drive-test behaviour,
                and clarity of the lease offer.
            </p>
        </div>
        <span class="pill">Simple checkboxes, grouped for speed</span>
    </div>

    <div class="checklist-grid">
        {#each checklistGroups as [category, items]}
            <section class="checklist-card">
                <header>
                    <h4>{category}</h4>
                    <span>{items.length} items</span>
                </header>

                <div class="checklist-items">
                    {#each items as item}
                        <label class="check-item" title={item.hint}>
                            <input type="checkbox" bind:checked={form.checklist[item.key]} />
                            <div>
                                <strong>{item.title}</strong>
                                <small>{item.hint}</small>
                            </div>
                        </label>
                    {/each}
                </div>
            </section>
        {/each}
    </div>
</section>

<style>
    .grid.two-up {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 1rem;
    }

    .button-row {
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-end;
        gap: 0.75rem;
    }

    button {
        border: 0;
        border-radius: 14px;
        padding: 0.85rem 1.15rem;
        font-weight: 700;
        cursor: pointer;
        transition: transform 0.15s ease, opacity 0.15s ease, background 0.15s ease;
    }

    button:hover:enabled {
        transform: translateY(-1px);
    }

    button:disabled {
        opacity: 0.65;
        cursor: not-allowed;
    }

    .primary {
        background: linear-gradient(135deg, #2563eb, #1d4ed8);
        color: white;
    }

    .secondary {
        background: rgba(241, 245, 249, 0.95);
        color: #0f172a;
    }

    .secondary.danger {
        background: rgba(254, 226, 226, 0.9);
        color: #b91c1c;
    }

    .form-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 0.95rem;
    }

    label {
        display: grid;
        gap: 0.45rem;
    }

    label > span {
        font-size: 0.9rem;
        color: #334155;
        font-weight: 700;
    }

    input,
    select,
    textarea {
        width: 100%;
        border: 1px solid rgba(148, 163, 184, 0.35);
        border-radius: 14px;
        background: rgba(255, 255, 255, 0.95);
        padding: 0.85rem 0.95rem;
        color: #0f172a;
        transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }

    input:focus,
    select:focus,
    textarea:focus {
        outline: none;
        border-color: rgba(37, 99, 235, 0.7);
        box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.12);
    }

    textarea {
        resize: vertical;
    }

    .message {
        padding: 0.9rem 1rem;
        border-radius: 14px;
        font-weight: 600;
    }

    .message.success {
        background: rgba(220, 252, 231, 0.8);
        color: #166534;
    }

    .message.error {
        background: rgba(254, 226, 226, 0.9);
        color: #991b1b;
    }

    .lease-metric {
        border: 1px solid rgba(148, 163, 184, 0.25);
        border-radius: 18px;
        background: rgba(248, 250, 252, 0.9);
        padding: 0.95rem 1rem;
        display: grid;
        align-content: start;
        gap: 0.35rem;
    }

    .lease-metric span {
        color: #64748b;
        font-size: 0.88rem;
        font-weight: 700;
    }

    .lease-metric strong {
        font-size: 1.2rem;
        color: #0f172a;
    }

    .lease-metric small {
        color: #64748b;
        line-height: 1.35;
    }

    .totals {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 0.95rem;
    }

    .totals > div {
        padding: 1rem;
        border-radius: 18px;
        border: 1px solid rgba(148, 163, 184, 0.25);
        background: rgba(248, 250, 252, 0.9);
    }

    .totals span {
        display: block;
        color: #64748b;
        margin-bottom: 0.35rem;
        font-weight: 600;
    }

    .totals strong {
        font-size: 1.3rem;
    }

    .totals small {
        display: block;
        margin-top: 0.4rem;
        color: #64748b;
        font-size: 0.9rem;
        font-weight: 600;
    }

    .checklist-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
        gap: 1rem;
    }

    .checklist-card {
        border-radius: 20px;
        background: rgba(248, 250, 252, 0.92);
        border: 1px solid rgba(148, 163, 184, 0.22);
        padding: 1rem;
        display: grid;
        gap: 0.9rem;
    }

    .checklist-card header {
        display: flex;
        justify-content: space-between;
        gap: 1rem;
        align-items: baseline;
    }

    .checklist-card h4 {
        margin: 0;
        font-size: 1rem;
    }

    .checklist-card header span {
        color: #64748b;
        font-size: 0.84rem;
        font-weight: 700;
    }

    .checklist-items {
        display: grid;
        gap: 0.8rem;
    }

    .check-item {
        display: grid;
        grid-template-columns: auto 1fr;
        gap: 0.75rem;
        align-items: start;
        padding: 0.65rem;
        border-radius: 14px;
        background: white;
        border: 1px solid rgba(226, 232, 240, 0.95);
    }

    .check-item input {
        width: 1.1rem;
        height: 1.1rem;
        margin-top: 0.15rem;
        accent-color: #2563eb;
    }

    .check-item strong {
        display: block;
        font-size: 0.94rem;
        margin-bottom: 0.2rem;
    }

    .check-item small {
        color: #64748b;
        line-height: 1.35;
    }

    @media (max-width: 980px) {
        .grid.two-up,
        .form-grid,
        .totals {
            grid-template-columns: 1fr;
        }
    }
</style>