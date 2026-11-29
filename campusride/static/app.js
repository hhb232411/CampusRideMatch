
const mobileMenu = document.querySelector(".mobile-menu");
if (mobileMenu) {
  const nav = mobileMenu.closest(".nav");
  const content = document.getElementById(mobileMenu.getAttribute("aria-controls"));
  nav.classList.add("enhanced");
  mobileMenu.addEventListener("click", () => {
    const isOpen = content.classList.toggle("is-open");
    mobileMenu.setAttribute("aria-expanded", String(isOpen));
  });
}

document.querySelectorAll(".date-field").forEach((field) => {
  const input = field.querySelector('input[type="date"]');
  const syncPlaceholder = () => field.toggleAttribute("data-empty", !input.value);
  input.addEventListener("input", syncPlaceholder);
  input.addEventListener("change", syncPlaceholder);
  window.addEventListener("pageshow", syncPlaceholder);
  syncPlaceholder();
});

document.querySelectorAll(".account-menu").forEach((menu) => {
  document.addEventListener("click", (event) => {
    if (!menu.contains(event.target)) menu.open = false;
  });
  menu.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.open) {
      menu.open = false;
      menu.querySelector("summary").focus();
    }
  });
});

document.querySelectorAll(".searchable-area-select").forEach((select) => {
  const choices = Array.from(select.options, (option) => ({
    value: option.value,
    label: option.textContent.trim(),
  }));
  const label = select.labels[0];
  label.id = select.id + "-label";

  const wrapper = document.createElement("div");
  wrapper.className = "searchable-select";
  select.before(wrapper);
  wrapper.append(select);
  select.classList.add("native-select-hidden");

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.id = select.id + "-toggle";
  toggle.className = "select-toggle";
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-labelledby", label.id + " " + toggle.id);
  label.htmlFor = toggle.id;

  const selectedLabel = document.createElement("span");
  const chevron = document.createElement("span");
  chevron.className = "select-chevron";
  chevron.setAttribute("aria-hidden", "true");
  toggle.append(selectedLabel, chevron);

  const panel = document.createElement("div");
  panel.className = "select-panel";
  panel.id = select.id + "-panel";
  panel.hidden = true;
  toggle.setAttribute("aria-controls", panel.id);

  const search = document.createElement("input");
  search.type = "search";
  search.className = "select-search";
  search.placeholder = select.dataset.searchPlaceholder;
  search.autocomplete = "off";
  search.setAttribute("aria-label", search.placeholder);

  const optionList = document.createElement("div");
  optionList.className = "select-options";
  optionList.setAttribute("role", "listbox");
  optionList.setAttribute("aria-labelledby", label.id);
  panel.append(search, optionList);
  wrapper.prepend(toggle, panel);

  function closePanel(restoreFocus = false) {
    panel.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    if (restoreFocus) toggle.focus();
  }

  function updateLabel() {
    selectedLabel.textContent = select.selectedOptions[0]?.textContent.trim() || "";
  }

  function choose(choice) {
    select.value = choice.value;
    select.dispatchEvent(new Event("change", { bubbles: true }));
    closePanel(true);
  }

  function renderOptions() {
    const query = search.value.trim().toLocaleLowerCase();
    const matches = choices.filter((choice) => choice.label.toLocaleLowerCase().includes(query));
    optionList.replaceChildren();
    for (const choice of matches) {
      const option = document.createElement("button");
      option.type = "button";
      option.className = "select-option";
      option.tabIndex = -1;
      option.textContent = choice.label;
      option.setAttribute("role", "option");
      option.setAttribute("aria-selected", String(choice.value === select.value));
      option.addEventListener("click", () => choose(choice));
      optionList.append(option);
    }
    if (!matches.length) {
      const empty = document.createElement("p");
      empty.className = "select-empty";
      empty.setAttribute("role", "status");
      empty.textContent = select.dataset.noResults;
      optionList.append(empty);
    }
  }

  toggle.addEventListener("click", () => {
    if (!panel.hidden) {
      closePanel();
      return;
    }
    panel.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
    search.value = "";
    renderOptions();
    search.focus();
  });
  select.addEventListener("change", updateLabel);
  search.addEventListener("input", renderOptions);
  wrapper.addEventListener("keydown", (event) => {
    if (panel.hidden) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closePanel(true);
    }
    if (event.key === "Enter" && event.target === search) {
      event.preventDefault();
      optionList.querySelector("button")?.click();
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const options = Array.from(optionList.querySelectorAll("button"));
      const index = options.indexOf(document.activeElement);
      if (event.key === "ArrowDown") options[Math.min(index + 1, options.length - 1)]?.focus();
      else if (index > 0) options[index - 1].focus();
      else search.focus();
    }
  });
  wrapper.addEventListener("focusout", (event) => {
    if (event.relatedTarget && !wrapper.contains(event.relatedTarget)) closePanel();
  });
  document.addEventListener("click", (event) => {
    if (!wrapper.contains(event.target)) closePanel();
  });
  updateLabel();
});

const confirmDialog = document.querySelector("#confirm-dialog");
if (confirmDialog) {
  let confirmedButton = null;
  let pendingButton = null;
  document.querySelectorAll("button[data-confirm]").forEach((button) => {
    button.form.addEventListener("submit", (event) => {
      if (event.submitter !== button || confirmedButton === button) return;
      event.preventDefault();
      pendingButton = button;
      confirmDialog.returnValue = "";
      confirmDialog.querySelector("h2").textContent = button.dataset.confirm;
      confirmDialog.querySelector("[value='confirm']").textContent = button.textContent.trim();
      confirmDialog.showModal();
    });
  });
  confirmDialog.addEventListener("close", () => {
    const button = pendingButton;
    pendingButton = null;
    button?.focus();
    if (confirmDialog.returnValue !== "confirm" || !button) return;
    confirmedButton = button;
    button.form.requestSubmit(button);
    confirmedButton = null;
  });
}
