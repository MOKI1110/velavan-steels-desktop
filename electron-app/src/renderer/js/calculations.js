export function formatINR(num) {
    return Math.round(num).toLocaleString('en-IN');
}

export function formatINRLive(value) {
    if (!value) return '';
    const cleaned = value.replace(/,/g, '');
    return Number(cleaned).toLocaleString('en-IN');
}

export function parseINR(value) {
    return parseFloat(value.replace(/,/g, '')) || 0;
}

export function calculateAll() {
    let grossWeight = 0;
    let subValue = 0;
    let steelValue = 0; // Only steel items for discount

    const unitMode = document.getElementById('unit-toggle').value;
    const rows = document.getElementById('grid-body').querySelectorAll('tr');

    rows.forEach(tr => {
        const nos = parseFloat(tr.querySelector('.row-nos').value) || 0;
        const rate = parseFloat(tr.querySelector('.row-rate').value) || 0;
        const typ = tr.dataset.typ;

        // Add empty class during calculation for print hiding
        tr.classList.toggle('is-empty', nos <= 0);

        let weight = 0;
        if (typ === 'steel') {
            const wtPerRod = parseFloat(tr.dataset.wt) || 0;
            weight = nos * wtPerRod;
        } else {
            weight = nos; // 1 NO means 1 KG
        }

        tr.querySelector('.row-wt').innerText = parseFloat(weight.toFixed(3));

        let value = 0;
        if (unitMode === 'pcs' && typ === 'steel') {
            value = nos * rate; // Pcs mode: value = quantity × rate/pcs
        } else {
            value = weight * rate; // Kgs mode: value = weight × rate/kg
        }

        tr.querySelector('.row-val').innerText = formatINR(value);

        grossWeight += weight;
        subValue += value;

        if (typ === 'steel') {
            steelValue += value;
        }
    });

    // Auto calculate Loading & Unloading based on Gross MT * (300 + 18% GST)
    const grossWeightMt = grossWeight / 1000;
    const calculatedLoading = Math.ceil((grossWeightMt * 300 * 1.18) / 10) * 10;
    const calculatedUnloading = Math.ceil((grossWeightMt * 300 * 1.18) / 10) * 10;

    const loadToggle = document.getElementById('loading-toggle').checked ? 'yes' : 'no';
    const unloadToggle = document.getElementById('unloading-toggle').checked ? 'yes' : 'no';

    let loading = 0;
    if (loadToggle === 'yes') {
        const loadInput = document.getElementById('loading');
        if (loadInput) {
            loadInput.value = calculatedLoading;
            loading = calculatedLoading;
        }
    }

    let unloading = 0;
    if (unloadToggle === 'yes') {
        const unloadInput = document.getElementById('unloading');
        if (unloadInput) {
            unloadInput.value = calculatedUnloading;
            unloading = calculatedUnloading;
        }
    }

    // Freight: YES / NO / EXTRA
    const freightToggle = document.getElementById('freight-toggle').value;

    let freight = 0;

    if (freightToggle === 'yes' || freightToggle === 'extra') {
        freight = parseINR(document.getElementById('freight').value);
    }

    // Discount calculation (only on steel items)
    const discountPercent = parseFloat(document.getElementById('discount-percent').value) || 0;
    const discountAmount = Math.round(steelValue * discountPercent / 100);

    document.getElementById('discount-value').innerText =
        discountAmount > 0 ? '- ' + formatINR(discountAmount) : '0';

    // Print display for percent
    document.getElementById('discount-percent-display').innerText =
        discountAmount > 0 ? `(${discountPercent}%)` : '';

    let totalValue = subValue + loading + unloading + freight - discountAmount;

    // Round to nearest 10
    totalValue = Math.round(totalValue / 10) * 10;

    document.getElementById('gross-weight').innerText =
        parseFloat(grossWeight.toFixed(3));

    document.getElementById('sub-value').innerText =
        formatINR(subValue);

    document.getElementById('total-value').innerText =
        formatINR(totalValue);

    // Update loading/unloading display spans
    const loadSpan = document.getElementById('loading');
    const unloadSpan = document.getElementById('unloading');

    if (loadSpan && loadSpan.tagName === 'SPAN') {
        loadSpan.innerText = formatINR(loading);
    }

    if (unloadSpan && unloadSpan.tagName === 'SPAN') {
        unloadSpan.innerText = formatINR(unloading);
    }

    // Update freight display
    const freightDisplay = document.getElementById('freight-display');

    if (freightDisplay) {
        if (freightToggle === 'no') {
            freightDisplay.innerHTML =
                '<span style="text-red; font-weight:bold;">FREE</span>';
        } else if (freightToggle === 'extra') {
            freightDisplay.innerHTML =
                '<span style="text-red; font-weight:bold;">EXTRA</span>';
        } else {
            freightDisplay.innerText = formatINR(freight);
        }
    }
}