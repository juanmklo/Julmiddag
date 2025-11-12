// Interactivity + validation + submit to Apps Script (optional)
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

const hasPlusOne = document.getElementById('hasPlusOne');
const plusOneFields = document.getElementById('plusOneFields');
hasPlusOne.addEventListener('change', () => {
  plusOneFields.classList.toggle('hidden', !hasPlusOne.checked);
  // Toggle required on respective name if checked
  const nameField = plusOneFields.querySelector('input[name="respektive_namn"]');
  if (nameField) nameField.required = hasPlusOne.checked;
});

const form = document.getElementById('regForm');
const statusEl = document.getElementById('formStatus');

// TODO: Replace with your Apps Script Web App URL once deployed
const APPS_SCRIPT_URL = 'YOUR_APPS_SCRIPT_WEB_APP_URL_HERE';

function getSpecialkostValues() {
  return Array.from(document.querySelectorAll('input[name="specialkost"]:checked')).map(c => c.value);
}

function validateField(input) {
  const error = input.parentElement.querySelector('.error');
  if (!error) return true;
  input.setCustomValidity('');
  if (input.required && !input.value.trim()) {
    input.setCustomValidity('Detta fält är obligatoriskt.');
  }
  if (input.type === 'email' && input.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) {
    input.setCustomValidity('Ogiltig e‑postadress.');
  }
  error.textContent = input.validationMessage;
  return input.checkValidity();
}

form.querySelectorAll('input[required], textarea[required], input[type="email"]').forEach(inp => {
  inp.addEventListener('input', () => validateField(inp));
  inp.addEventListener('blur', () => validateField(inp));
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  statusEl.textContent = '';

  // Validate
  let ok = true;
  form.querySelectorAll('input, textarea').forEach(inp => {
    if (inp.hasAttribute('required')) {
      ok = validateField(inp) && ok;
    }
  });
  if (!ok) { statusEl.textContent = 'Kolla fälten markerade med rött.'; return; }

  const fd = new FormData(form);
  const payload = {
    namn: fd.get('namn')?.trim(),
    email: fd.get('email')?.trim(),
    telefon: fd.get('telefon')?.trim(),
    respektive: hasPlusOne.checked ? {
      namn: fd.get('respektive_namn')?.trim(),
      email: fd.get('respektive_email')?.trim()
    } : null,
    specialkost: getSpecialkostValues(),
    specialkost_beskrivning: fd.get('specialkost_beskrivning')?.trim(),
    meddelande: fd.get('meddelande')?.trim(),
    gdpr: fd.get('gdpr') ? true : false,
    timestamp: new Date().toISOString()
  };

  try {
    if (!APPS_SCRIPT_URL || APPS_SCRIPT_URL.includes('YOUR_APPS_SCRIPT')) {
      // Fallback: store locally so nothing is lost
      const key = 'julmiddag_anmalningar';
      const list = JSON.parse(localStorage.getItem(key) || '[]');
      list.push(payload);
      localStorage.setItem(key, JSON.stringify(list));
      statusEl.textContent = '✅ Anmälan sparad lokalt (ingen server konfigurerad ännu).';
      form.reset();
      plusOneFields.classList.add('hidden');
      return;
    }

    const res = await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors', // Apps Script often requires no-cors; success will be opaque
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    // Even with no-cors we assume success; optionally change your Apps Script to return JSON and remove no-cors.
    statusEl.textContent = '✅ Tack! Din anmälan är mottagen.';
    form.reset();
    plusOneFields.classList.add('hidden');
  } catch (err) {
    console.error(err);
    statusEl.textContent = '❌ Något gick fel. Försök igen eller kontakta arrangören.';
  }
});
