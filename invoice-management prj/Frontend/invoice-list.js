// invoice-list.js — fixed version
document.addEventListener("DOMContentLoaded", () => {
  const tableBody = document.querySelector("#invoiceTable tbody");
  const searchInput = document.getElementById("search");

  const BACKEND_URL = "http://127.0.0.1:5000/invoices"; // Full Flask backend URL

  async function loadInvoices() {
    try {
      const res = await fetch(BACKEND_URL);
      if (!res.ok) throw new Error(`Failed to load invoices: ${res.status}`);
      const invoices = await res.json();
      displayInvoices(invoices);
    } catch (err) {
      console.error("Error loading invoices:", err);
      tableBody.innerHTML = `<tr><td colspan="7">Failed to load invoices.</td></tr>`;
    }
  }

  function safe(n) {
    return n === null || n === undefined ? "-" : String(n);
  }

  function displayInvoices(invoices) {
    tableBody.innerHTML = "";

    if (!invoices || invoices.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="7">No invoices found.</td></tr>`;
      return;
    }

    invoices.forEach(inv => {
      const id = safe(inv.id);
      const client = safe(inv.client_name);
      const contact = safe(inv.state_code_buyer || inv.contact || "-");
      const total = inv.total_amount != null ? Number(inv.total_amount).toFixed(2) : "0.00";
      const gst = ((Number(inv.cgst || 0) + Number(inv.sgst || 0) + Number(inv.igst || 0)) || 0).toFixed(2);
      const paid = safe(inv.paid_amount || "-");
      const balance = safe(inv.balance_amount || "-");
      const date = inv.created_at ? new Date(inv.created_at).toLocaleString() : "-";

      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${id}</td>
        <td>${client}</td>
        <td>${contact}</td>
        <td>Rs. ${total}</td>
        <td>Rs. ${paid}</td>
        <td>Rs. ${balance}</td>
        <td>${date}</td>
      `;
      tableBody.appendChild(row);
    });
  }

  // Search/filter functionality
  searchInput.addEventListener("input", () => {
    const term = (searchInput.value || "").toLowerCase().trim();
    tableBody.querySelectorAll("tr").forEach(r => {
      const text = (r.textContent || "").toLowerCase();
      r.style.display = text.includes(term) ? "" : "none";
    });
  });

  loadInvoices();
});


