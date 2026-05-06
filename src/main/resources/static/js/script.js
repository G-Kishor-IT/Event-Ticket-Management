/**
 * Frontend Validation for Ticket Booking
 */
document.addEventListener('DOMContentLoaded', function() {
    const bookingForm = document.getElementById('bookingForm');
    
    if (bookingForm) {
        bookingForm.addEventListener('submit', function(event) {
            let isValid = true;
            const errorMessages = [];

            const userName = document.getElementById('userName').value.trim();
            const email = document.getElementById('email').value.trim();
            const department = document.getElementById('department').value;
            const tickets = parseInt(document.getElementById('numberOfTickets').value);
            const availableTickets = parseInt(document.getElementById('availableTickets').value);

            // Mandatory Field Check
            if (!userName || !email || !department || isNaN(tickets)) {
                isValid = false;
                errorMessages.push("All fields are mandatory.");
            }

            // Email Format Check
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (email && !emailRegex.test(email)) {
                isValid = false;
                errorMessages.push("Please enter a valid email address.");
            }

            // Ticket Count Check
            if (tickets <= 0) {
                isValid = false;
                errorMessages.push("Number of tickets must be at least 1.");
            }

            // Availability Check
            if (tickets > availableTickets) {
                isValid = false;
                errorMessages.push(`Cannot book ${tickets} tickets. Only ${availableTickets} available.`);
            }

            if (!isValid) {
                event.preventDefault();
                showErrors(errorMessages);
            }
        });

        // Live Price Calculation
        const ticketInput = document.getElementById('numberOfTickets');
        const priceElement = document.getElementById('totalPriceDisplay');
        const ticketPrice = parseFloat(document.getElementById('ticketPriceValue')?.value || 0);

        if (ticketInput && priceElement) {
            ticketInput.addEventListener('input', function() {
                const qty = parseInt(this.value) || 0;
                const total = (qty * ticketPrice).toFixed(2);
                priceElement.textContent = ticketPrice === 0 ? 'FREE' : '₹' + total;
            });
        }
    }

    function showErrors(messages) {
        let errorContainer = document.getElementById('errorContainer');
        if (!errorContainer) {
            errorContainer = document.createElement('div');
            errorContainer.id = 'errorContainer';
            errorContainer.className = 'alert alert-danger';
            bookingForm.prepend(errorContainer);
        }
        
        errorContainer.innerHTML = messages.join('<br>');
        errorContainer.scrollIntoView({ behavior: 'smooth' });
    }
});

function resetForm() {
    const form = document.getElementById('bookingForm');
    if (form) {
        form.reset();
        const errorContainer = document.getElementById('errorContainer');
        if (errorContainer) {
            errorContainer.remove();
        }
    }
}
