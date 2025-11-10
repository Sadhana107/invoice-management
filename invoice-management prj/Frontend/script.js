// Existing fade in/out navigation
const homeSection = document.getElementById('home');
const invoiceSection = document.getElementById('createInvoice');
const toInvoiceBtn = document.getElementById('toInvoiceBtn');
const backBtn = document.getElementById('backBtn');

function fadeOut(element, callback) {
  element.classList.add('fade-out');
  element.classList.remove('fade-in');
  element.addEventListener('animationend', () => {
    element.style.display = 'none';
    callback();
  }, { once: true });
}

function fadeIn(element) {
  element.style.display = 'block';
  element.classList.add('fade-in');
  element.classList.remove('fade-out');
}

toInvoiceBtn.addEventListener('click', () => {
  fadeOut(homeSection, () => fadeIn(invoiceSection));
});

backBtn.addEventListener('click', () => {
  fadeOut(invoiceSection, () => fadeIn(homeSection));
});

// === NEW: Invoice form submission ===
const invoiceForm = document.getElementById('invoiceForm');
if (invoiceForm) {
  invoiceForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(invoiceForm).entries());

    try {
      const res = await fetch('http://127.0.0.1:5000/create-invoice', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(data)
      });

      const result = await res.json();

      if (res.ok) {
        const invoice = result.invoice;
        // Update totals
        document.getElementById('cgst-val').textContent = invoice.cgst.toFixed(2);
        document.getElementById('sgst-val').textContent = invoice.sgst.toFixed(2);
        document.getElementById('igst-val').textContent = invoice.igst.toFixed(2);
        document.getElementById('total-val').textContent = invoice.total_amount.toFixed(2);
        document.getElementById('totals').style.display = 'block';
        alert("Invoice created successfully! ID: " + invoice.id);
        invoiceForm.reset();
      } else {
        alert(result.error || "Error creating invoice");
      }

    } catch (err) {
      alert("Network error: " + err.message);
    }
  });
}
// === SIGNUP (Sign In) form submission ===
const signupForm = document.querySelector('#signupForm');
if (signupForm) {
  signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(signupForm).entries());

    try {
      const res = await fetch('http://127.0.0.1:5000/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      const result = await res.json();
      if (res.ok) {
        alert('Sign-up successful! You can now log in.');
        signupForm.reset();
        window.location.href = 'login.html';
      } else {
        alert(result.error || 'Error during sign-up');
      }
    } catch (err) {
      alert('Network error: ' + err.message);
    }
  });
}

// === LOGIN form submission ===
const loginForm = document.querySelector('#loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(loginForm).entries());

    try {
      const res = await fetch('http://127.0.0.1:5000/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      const result = await res.json();
      if (res.ok) {
        alert('Login successful!');
        loginForm.reset();
        window.location.href = 'index.html'; // redirect to main page
      } else {
        alert(result.error || 'Invalid credentials');
      }
    } catch (err) {
      alert('Network error: ' + err.message);
    }
  });
}

