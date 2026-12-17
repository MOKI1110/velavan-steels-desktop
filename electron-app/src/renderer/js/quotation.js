import { DATE_OPTIONS, items } from './data.js';
import { calculateAll, formatINRLive } from './calculations.js';

export function initDateDisplay() {
    const dateEl = document.getElementById('current-date');
    if (dateEl) {
        dateEl.innerText = new Date().toLocaleDateString('en-GB', DATE_OPTIONS).toUpperCase();
    }
}

export function renderProductRows() {
    const tbody = document.getElementById('grid-body');
    tbody.innerHTML = '';

    items.forEach(item => {
        const tr = document.createElement('tr');
        tr.dataset.id = item.id;
        tr.dataset.typ = item.typ;

        if (item.typ === 'steel') {
            tr.dataset.wt = item.wtPerRod;
        }

        tr.innerHTML = `
            <td class="col-dia">${item.name}</td>
            <td><input type="number" class="row-nos text-right" style="text-align: right; padding-right: 10px;" value="${item.defNos}"></td>
            <td><span class="val-display row-wt">0</span></td>
            <td><input type="number" class="row-rate" style="color: var(--primary); text-align: right;" value="${item.rate.toFixed(2)}"></td>
            <td class="row-val">0</td>
        `;

        const nosInput = tr.querySelector('.row-nos');
        nosInput.addEventListener('input', () => {
            nosInput.value = nosInput.value.replace(/^0+(?=[1-9])/, '');
            calculateAll();
        });
        nosInput.addEventListener('focus', () => {
            if (nosInput.value === '0') nosInput.value = '';
        });
        nosInput.addEventListener('blur', () => {
            nosInput.value = nosInput.value === '' ? 0 : parseFloat(nosInput.value) || 0;
            calculateAll();
        });

        const rateInput = tr.querySelector('.row-rate');
        rateInput.addEventListener('input', calculateAll);
        rateInput.addEventListener('blur', () => {
            if (rateInput.value !== '') {
                rateInput.value = parseFloat(rateInput.value).toFixed(2);
            }
        });

        tbody.appendChild(tr);
    });
}

export function updateBrandPrintDisplay() {
    const brand = document.getElementById('brand-select').value;
    const otherBrandInput = document.getElementById('other-brand-input');
    const printDisplay = document.getElementById('brand-print-display');

    if (brand === 'Other Brands') {
        printDisplay.innerText = otherBrandInput.value.toUpperCase();
    } else {
        printDisplay.innerText = brand.toUpperCase();
    }
}

export function getBrandName() {
    const brand = document.getElementById('brand-select').value;
    const otherBrand = document.getElementById('other-brand-input').value.trim();
    return brand === 'Other Brands' ? otherBrand : brand;
}

export function toggleFreight() {
    const toggle = document.getElementById('freight-toggle').value;
    const textSpan = document.getElementById('freight-text');
    const input = document.getElementById('freight');
    const display = document.getElementById('freight-display');

    if (toggle === 'yes') {
        textSpan.innerText = 'FREIGHT CHARGES APPLICABLE';

        input.style.display = 'block';
        display.style.display = 'none';

        input.style.background = 'rgba(15, 23, 42, 0.4)';
        input.style.border = '1px solid var(--border-color)';
        input.style.color = 'var(--text-main)';
        input.style.borderRadius = '4px';
        input.style.width = '100px';
        input.style.marginLeft = 'auto';
        input.style.textAlign = 'right';
        input.style.padding = '4px 7px 4px 10px';
        input.style.fontWeight = '600';

    } else if (toggle === 'extra') {
        textSpan.innerText = 'EXTRA';

        input.style.display = 'none';

        display.style.display = 'block';
        display.innerHTML =
            '<span class="text-red" style="font-weight:bold;">EXTRA</span>';

    } else {
        textSpan.innerText = 'NO FREIGHT CHARGES';

        input.style.display = 'none';
        input.value = '0';

        display.style.display = 'block';
        display.innerHTML =
            '<span class="text-red" style="font-weight:bold;">FREE</span>';
    }

    calculateAll();
}

export function toggleBrand() {
    const brand = document.getElementById('brand-select').value;
    const otherBrandInput = document.getElementById('other-brand-input');
    const unitToggle = document.getElementById('unit-toggle');
    const brandSelect = document.getElementById('brand-select');

    if (brand === 'Other Brands') {
        otherBrandInput.style.display = 'block';
        otherBrandInput.focus();
    } else {
        brandSelect.style.display = '';
        otherBrandInput.style.display = 'none';
        otherBrandInput.value = '';
    }

    if (brand === 'TATA TISCON FE550D') {
        unitToggle.style.display = 'inline-block';
    } else {
        unitToggle.style.display = 'none';
        unitToggle.value = 'kg';
        document.getElementById('rate-header').innerText = 'RATE / KG';
        document.getElementById('discount-row').style.display = 'none';
        document.getElementById('discount-percent').value = '0';
    }

    updateBrandPrintDisplay();
    document.getElementById('freight-toggle').value = 'yes';
    toggleFreight();
    calculateAll();
}

export function toggleUnit() {
    const unit = document.getElementById('unit-toggle').value;
    const rateHeader = document.getElementById('rate-header');
    const discountRow = document.getElementById('discount-row');

    if (unit === 'pcs') {
        rateHeader.innerText = 'RATE / PCS';
        discountRow.style.display = 'table-row';
    } else {
        rateHeader.innerText = 'RATE / KG';
        discountRow.style.display = 'none';
        document.getElementById('discount-percent').value = '0';
    }
    calculateAll();
}

export function toggleLoadUnload() {
    const loadToggle = document.getElementById('loading-toggle').checked ? 'yes' : 'no';
    const unloadToggle = document.getElementById('unloading-toggle').checked ? 'yes' : 'no';
    const loadCell = document.getElementById('loading-cell');
    const unloadCell = document.getElementById('unloading-cell');

    if (loadToggle === 'no') {
        loadCell.innerHTML = '<span class="text-red" style="display:block; text-align:right; font-weight:bold; padding-right:8px;">FREE</span>';
    } else {
        loadCell.innerHTML = '<span id="loading" class="val-total" style="display:block; text-align:right; font-weight:600; padding-right:8px;">0</span>';
    }

    if (unloadToggle === 'no') {
        unloadCell.innerHTML = '<span class="text-red" style="display:block; text-align:right; font-weight:bold; padding-right:8px;">FREE</span>';
    } else {
        unloadCell.innerHTML = '<span id="unloading" class="val-total" style="display:block; text-align:right; font-weight:600; padding-right:8px;">0</span>';
    }

    calculateAll();
}

export function handleFreightInput(el) {
    const clean = el.value.replace(/[^0-9]/g, '');
    el.value = formatINRLive(clean);
    calculateAll();
}

export function formatFreightFinal(el) {
    if (el.value === '') el.value = '0';
    el.value = formatINRLive(el.value);
    calculateAll();
}
