import { calculateAll } from './calculations.js';
import {
    initDateDisplay,
    renderProductRows,
    updateBrandPrintDisplay,
    toggleBrand,
    toggleUnit,
    toggleLoadUnload,
    toggleFreight,
    handleFreightInput,
    formatFreightFinal,
} from './quotation.js';
import { initUpdateControls } from './ui.js';
import { triggerPrint, printQuotationPDF } from './pdf.js';
import { generateQuotationPdfAndSend } from './whatsapp.js';
import { generateQuotationPdfAndEmail } from './email.js';

document.addEventListener('DOMContentLoaded', () => {
    initDateDisplay();
    renderProductRows();
    initUpdateControls();

    const refreshBtn = document.querySelector('.btn-refresh');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', () => location.reload());
    }

    const brandSelect = document.getElementById('brand-select');
    if (brandSelect) {
        brandSelect.addEventListener('change', toggleBrand);
    }

    const otherBrandInput = document.getElementById('other-brand-input');
    if (otherBrandInput) {
        otherBrandInput.addEventListener('input', () => {
            otherBrandInput.value = otherBrandInput.value.toUpperCase();
            updateBrandPrintDisplay();
        });
    }

    const unitToggle = document.getElementById('unit-toggle');
    if (unitToggle) {
        unitToggle.addEventListener('change', toggleUnit);
    }

    const loadingToggle = document.getElementById('loading-toggle');
    if (loadingToggle) {
        loadingToggle.addEventListener('change', toggleLoadUnload);
    }

    const unloadingToggle = document.getElementById('unloading-toggle');
    if (unloadingToggle) {
        unloadingToggle.addEventListener('change', toggleLoadUnload);
    }

    const freightToggle = document.getElementById('freight-toggle');
    if (freightToggle) {
        freightToggle.addEventListener('change', toggleFreight);
    }

    const freightInput = document.getElementById('freight');
    if (freightInput) {
        freightInput.addEventListener('input', () => handleFreightInput(freightInput));
        freightInput.addEventListener('focus', () => {
            freightInput.value = freightInput.value.replace(/,/g, '');
            if (freightInput.value === '0') freightInput.value = '';
        });
        freightInput.addEventListener('blur', () => formatFreightFinal(freightInput));
    }

    const discountInput = document.getElementById('discount-percent');
    if (discountInput) {
        discountInput.addEventListener('input', calculateAll);
        discountInput.addEventListener('focus', () => {
            if (discountInput.value === '0') discountInput.value = '';
        });
        discountInput.addEventListener('blur', () => {
            if (discountInput.value !== '') {
                discountInput.value = parseFloat(discountInput.value).toFixed(2);
            } else {
                discountInput.value = '0';
            }
        });
    }

    const printBtn = document.querySelector('.btn-action.print');
    if (printBtn) {
        printBtn.addEventListener('click', triggerPrint);
    }

    const downloadBtn = document.querySelector('.btn-action.download');
    if (downloadBtn) {
        downloadBtn.addEventListener('click', () => printQuotationPDF(downloadBtn));
    }

    const whatsappBtn = document.querySelector('.btn-action.whatsapp');
    if (whatsappBtn) {
        whatsappBtn.addEventListener('click', () => generateQuotationPdfAndSend(whatsappBtn));
    }

    const emailBtn = document.querySelector('.btn-send-mini');
    if (emailBtn) {
        emailBtn.addEventListener('click', () => generateQuotationPdfAndEmail(emailBtn));
    }

    updateBrandPrintDisplay();
    calculateAll(); // Run once
});
