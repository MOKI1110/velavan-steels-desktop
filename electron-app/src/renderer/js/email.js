import { validateForm, validateEmailRecipient } from './validation.js';
import { getBrandName } from './quotation.js';
import { setPrintButtonState, showEmailGuide } from './ui.js';

export async function generateQuotationPdfAndEmail(btnEl) {
    if (!validateForm()) return;

    const emailInput = document.getElementById('email-recipient');
    const { valid, recipient } = validateEmailRecipient(emailInput);
    if (!valid) return;

    setPrintButtonState(true, btnEl);
    try {
        const filePath = await window.electronAPI.printToPDF(getBrandName());

        const hasShownEmailGuide = localStorage.getItem('email_guide_shown');
        if (!hasShownEmailGuide) {
            showEmailGuide();
            await new Promise(resolve => setTimeout(resolve, 10000));
            localStorage.setItem('email_guide_shown', 'true');
        }

        await window.electronAPI.openEmail(filePath, recipient);
    } catch (err) {
        alert('Could not generate PDF: ' + err.message);
    } finally {
        setPrintButtonState(false, btnEl);
    }
}
