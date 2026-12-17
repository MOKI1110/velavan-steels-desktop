import { validateForm } from './validation.js';
import { getBrandName } from './quotation.js';
import { setPrintButtonState, showWhatsAppGuide } from './ui.js';

export async function generateQuotationPdfAndSend(btnEl) {
    if (!validateForm()) return;
    setPrintButtonState(true, btnEl);
    try {
        const filePath = await window.electronAPI.printToPDF(getBrandName());

        const hasShownGuide = localStorage.getItem('whatsapp_guide_shown');
        if (!hasShownGuide) {
            showWhatsAppGuide(filePath);
            await new Promise(resolve => setTimeout(resolve, 10000));
            localStorage.setItem('whatsapp_guide_shown', 'true');
        }

        await window.electronAPI.openWhatsApp(filePath);
    } catch (err) {
        alert('Could not generate PDF: ' + err.message);
    } finally {
        setPrintButtonState(false, btnEl);
    }
}
