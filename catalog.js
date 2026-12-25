

function sendMessageToWhatsApp(phoneNumber, orderId) {
    // Get the text content of the <p> element with the specified id (order6)
    var orderText = document.getElementById(orderId).innerText;

    // Create the WhatsApp message URL with the extracted text
    var whatsappUrl = 'https://wa.me/' + phoneNumber + '?text=' + encodeURIComponent(orderText);

    // Open WhatsApp with the generated message link
    window.open(whatsappUrl, '_blank');
}

const table = document.getElementById('numberGrid');
    const hiddenInput = document.getElementById('selectedValue');
    const displaySpan = document.getElementById('displayValue');
    
    let currentRow;
    let count = 0;

    // Loop from 0.5 to 8 with a 0.5 step
    for (let num = 0.5; num <= 8; num += 0.5) {
      // Create a new table row every 4 items
      if (count % 4 === 0) {
        currentRow = table.insertRow();
      }

      const cell = currentRow.insertCell();
      cell.textContent = num;

      // Handle click event
      cell.addEventListener('click', function() {
        // Remove 'selected' class from all cells
        document.querySelectorAll('#numberGrid td').forEach(td => {
          td.classList.remove('selected');
        });

        // Highlight clicked cell and save value
        this.classList.add('selected');
        hiddenInput.value = num;
        displaySpan.textContent = num;
      });

      count++;
    }