// create-invoice.js
document.addEventListener("DOMContentLoaded", () => {
  const clientSearch = document.getElementById("client_search");
  const clientList = document.getElementById("client-list");
  const clientDetailsFields = document.querySelector(".client-details-fields");
  const createClientBtn = document.getElementById("create_client");
  const clientNameInput = document.getElementById("client_name");
  const stateCodeBuyerInput = document.getElementById("state_code_buyer");
  const referenceNumberInput = document.getElementById("reference_number");
  const contactInfoInput = document.getElementById("contact_info");
  const itemsTable = document.getElementById("itemsTable").querySelector("tbody");
  const addLineBtn = document.getElementById("add-line");
  const subTotalVal = document.getElementById("sub-total-val");
  const cgstVal = document.getElementById("cgst-val");
  const sgstVal = document.getElementById("sgst-val");
  const totalVal = document.getElementById("total-val");
  const paidAmount = document.getElementById("paid-amount");
  const balanceVal = document.getElementById("balance-val");

  let clients = JSON.parse(localStorage.getItem("clients")) || [];

  // 🔍 Client Search
  clientSearch.addEventListener("input", () => {
    const query = clientSearch.value.toLowerCase();
    clientList.innerHTML = "";
    if (!query) {
      clientList.style.display = "none";
      return;
    }

    const matched = clients.filter(c => c.name.toLowerCase().includes(query));

    if (matched.length > 0) {
      matched.forEach(c => {
        const div = document.createElement("div");
        div.textContent = c.name;
        div.classList.add("client-item");

        div.addEventListener("click", () => {
          // ✅ Fill client details when clicked
          clientSearch.value = c.name;
          stateCodeBuyerInput.value = c.stateCode || "";
          referenceNumberInput.value = c.reference || "";
          contactInfoInput.value = c.contact || "";

          clientDetailsFields.style.display = "block"; // Show fields for clarity
          clientList.style.display = "none";
          toastr.success(`Client "${c.name}" loaded successfully!`);
        });

        clientList.appendChild(div);
      });
    } else {
      const div = document.createElement("div");
      div.textContent = "➕ Create New Client";
      div.style.fontWeight = "bold";
      div.classList.add("create-new-client");

      div.addEventListener("click", () => {
        clientDetailsFields.style.display = "block";
        clientList.style.display = "none";
        clientNameInput.value = clientSearch.value;
        stateCodeBuyerInput.value = "";
        referenceNumberInput.value = "";
        contactInfoInput.value = "";
      });

      clientList.appendChild(div);
    }

    clientList.style.display = "block";
  });

  document.addEventListener("click", (e) => {
    if (!clientSearch.contains(e.target) && !clientList.contains(e.target)) {
      clientList.style.display = "none";
    }
  });

  // ✅ Create Client
  createClientBtn.addEventListener("click", () => {
    const name = clientNameInput.value.trim();
    const state = stateCodeBuyerInput.value.trim();
    const ref = referenceNumberInput.value.trim();
    const contact = contactInfoInput.value.trim();

    if (!name || !state) {
      toastr.error("Please fill in Client Name and State Code.");
      return;
    }

    const exists = clients.some(c => c.name.toLowerCase() === name.toLowerCase());
    if (exists) {
      toastr.warning("Client already exists!");
      return;
    }

    const newClient = { name, stateCode: state, reference: ref, contact };
    clients.push(newClient);
    localStorage.setItem("clients", JSON.stringify(clients));

    toastr.success("Client created successfully!");
    clientDetailsFields.style.display = "none";
    clientSearch.value = name;
  });

  // ➕ Add Line
  addLineBtn.addEventListener("click", () => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td><input type="text" placeholder="Product" /></td>
      <td><input type="number" value="1" /></td>
      <td><input type="number" value="0" /></td>
      <td><input type="text" value="Rs. 0" readonly /></td>
      <td><button class="delete-btn">🗑</button></td>
    `;
    itemsTable.appendChild(row);
    attachRowEvents(row);
  });

  // 🧾 Row Events
  function attachRowEvents(row) {
    const qtyInput = row.querySelector("td:nth-child(2) input");
    const priceInput = row.querySelector("td:nth-child(3) input");
    const amountInput = row.querySelector("td:nth-child(4) input");
    const deleteBtn = row.querySelector(".delete-btn");

    function updateAmount() {
      const qty = parseFloat(qtyInput.value) || 0;
      const price = parseFloat(priceInput.value) || 0;
      const amount = qty * price;
      amountInput.value = `Rs. ${amount.toFixed(2)}`;
      updateTotals();
    }

    qtyInput.addEventListener("input", updateAmount);
    priceInput.addEventListener("input", updateAmount);
    deleteBtn.addEventListener("click", () => {
      row.remove();
      updateTotals();
    });
  }
  itemsTable.querySelectorAll("tr").forEach(attachRowEvents);

  // 💰 Totals with 5% GST
  function updateTotals() {
    let subtotal = 0;
    itemsTable.querySelectorAll("tr").forEach(row => {
      const amountText = row.querySelector("td:nth-child(4) input").value;
      const amount = parseFloat(amountText.replace("Rs.", "").trim()) || 0;
      subtotal += amount;
    });

    const gstRate = 5;
    const cgst = subtotal * (gstRate / 200);
    const sgst = subtotal * (gstRate / 200);
    const total = subtotal + cgst + sgst;
    const paid = parseFloat(paidAmount.value) || 0;
    const balance = total - paid;

    subTotalVal.textContent = `Rs. ${subtotal.toFixed(2)}`;
    cgstVal.textContent = `Rs. ${cgst.toFixed(2)}`;
    sgstVal.textContent = `Rs. ${sgst.toFixed(2)}`;
    totalVal.textContent = `Rs. ${total.toFixed(2)}`;
    balanceVal.textContent = `Rs. ${balance.toFixed(2)}`;
  }

  paidAmount.addEventListener("input", updateTotals);
  updateTotals();

  // 💾 Save Invoice
  document.getElementById("save-btn").addEventListener("click", () => {
    const firstRow = itemsTable.querySelector("tr");
    if (!firstRow) {
      toastr.error("Please add at least one product.");
      return;
    }

    const medicineName = firstRow.querySelector("td:nth-child(1) input").value || "Unknown";
    const quantity = parseFloat(firstRow.querySelector("td:nth-child(2) input").value) || 0;
    const unitPrice = parseFloat(firstRow.querySelector("td:nth-child(3) input").value) || 0;

    const clientName = clientSearch.value.trim() || clientNameInput.value.trim();
    if (!clientName) {
      toastr.error("Please select or create a client before saving.");
      return;
    }

    const invoiceData = {
      client_name: clientName,
      medicine_name: medicineName,
      quantity: quantity,
      unit_price: unitPrice,
      gst_rate: 5,
      state_code_buyer: stateCodeBuyerInput.value.trim(),
      state_code_seller: "29"
    };

    fetch("http://localhost:5000/create-invoice", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(invoiceData)
})
      .then(res => res.json())
      .then(data => {
        if (data.message === "Invoice created successfully") {
          toastr.success(`Invoice (${clientName}) saved successfully!`);
          setTimeout(() => {
            window.location.href = "invoice-list.html";
          }, 1500);
        } else {
          toastr.error(data.error || "Error saving invoice.");
        }
      })
      .catch(err => {
        console.error("Fetch Error:", err);
        toastr.error("Server error while saving invoice.");
      });
  });
});
