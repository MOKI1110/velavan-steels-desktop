export function validateForm() {
    const brand = document.getElementById('brand-select').value;
    const otherBrand = document.getElementById('other-brand-input').value.trim();

    if (!brand) {
        alert('Please select a Brand.');
        return false;
    }
    if (brand === 'Other Brands' && !otherBrand) {
        alert('Please enter the Brand name.');
        return false;
    }

    const rows = document.getElementById('grid-body').querySelectorAll('tr');
    const hasItem = Array.from(rows).some(tr => {
        return (parseFloat(tr.querySelector('.row-nos')?.value) || 0) > 0;
    });

    if (!hasItem) {
        alert('Please enter quantity for at least one item.');
        return false;
    }

    return true;
}

export function validateEmailRecipient(emailInput) {
    const recipient = emailInput.value.trim();

    if (recipient.length > 0) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(recipient)) {
            emailInput.classList.add('input-error');
            setTimeout(() => emailInput.classList.remove('input-error'), 800);
            return { valid: false, recipient };
        }
    }

    return { valid: true, recipient };
}
