/* ---------------------------------------------------------------
   Password gate.

   NOTE: this is a client-side gate for keeping casual visitors
   out of a preview — NOT real security. The password lives in
   this file, so anyone who views source can read it. Don't put
   anything sensitive behind it.
----------------------------------------------------------------*/

const PASSWORD = "preview2026";
const STORAGE_KEY = "palette_access";

const gate = document.getElementById("gate");
const form = document.getElementById("gate-form");
const input = document.getElementById("gate-input");
const box = form ? form.querySelector(".gate-box") : null;
const errorEl = document.getElementById("gate-error");

// If a returning visitor was already unlocked, the inline <head>
// script added .unlocked — just remove the gate from the DOM.
if (document.documentElement.classList.contains("unlocked")) {
  if (gate) gate.remove();
} else if (input) {
  input.focus();
}

function unlock() {
  try { localStorage.setItem(STORAGE_KEY, "1"); } catch (e) { /* private mode: stays for this visit */ }
  document.documentElement.classList.add("unlocked");
  if (gate) {
    gate.style.transition = "opacity 0.35s ease";
    gate.style.opacity = "0";
    setTimeout(() => gate.remove(), 360);
  }
}

function reject() {
  if (errorEl) {
    errorEl.textContent = "That’s not the password — give it another try.";
    errorEl.classList.add("show");
  }
  if (box) {
    box.classList.remove("shake");
    void box.offsetWidth; // restart animation
    box.classList.add("shake");
  }
  if (input) { input.value = ""; input.focus(); }
}

if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (input.value === PASSWORD) {
      unlock();
    } else {
      reject();
    }
  });

  // clear the error as soon as they start retyping
  input.addEventListener("input", () => {
    if (errorEl) errorEl.classList.remove("show");
  });
}
