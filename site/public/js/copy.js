// External script for /ai/ copy buttons and directory filters (keeps CSP script-src 'self').
(() => {
  let status = document.querySelector("[data-copy-status]");
  if (!status) {
    status = document.createElement("p");
    status.className = "visually-hidden";
    status.setAttribute("role", "status");
    status.setAttribute("data-copy-status", "");
    (document.querySelector("main") ?? document.body).append(status);
  }
  const say = (button, label, text) => {
    button.textContent = text;
    status.textContent = text;
    clearTimeout(button._copyTimer);
    button._copyTimer = setTimeout(() => {
      button.textContent = label;
      status.textContent = "";
    }, 2000);
  };
  for (const button of document.querySelectorAll("button[data-copy]")) {
    const code = document.getElementById(button.dataset.copy || "");
    if (!code) continue;
    const original = button.textContent || "Copy";
    button.removeAttribute("data-pending");
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(code.textContent || "");
        say(button, original, "Copied");
      } catch {
        const range = document.createRange();
        range.selectNodeContents(code);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
        say(button, original, "Selected");
      }
    });
  }

  const filterButtons = [...document.querySelectorAll("button[data-filter-kind]")];
  const cards = [...document.querySelectorAll("[data-org-kind]")];
  if (filterButtons.length && cards.length) {
    for (const btn of filterButtons) {
      btn.addEventListener("click", () => {
        const kind = btn.dataset.filterKind || "all";
        for (const b of filterButtons) b.setAttribute("aria-pressed", String(b === btn));
        for (const card of cards) {
          const show = kind === "all" || card.dataset.orgKind === kind;
          card.toggleAttribute("hidden", !show);
        }
      });
    }
  }
})();
