/* North Star Bakery — Touchstone 4 Interactivity, Form Validation & Client-Side Storage */

// Array of objects #1: Bakery menu catalog for filtering and building a pre-order box
const BAKERY_MENU = [
  {
    id: "sourdough-boule",
    name: "Crusty Sourdough Boule",
    category: "breads",
    categoryLabel: "Artisan Breads",
    price: 8.50
  },
  {
    id: "seeded-hearth",
    name: "Seeded Country Hearth Loaf",
    category: "breads",
    categoryLabel: "Artisan Breads",
    price: 8.75
  },
  {
    id: "daily-batard",
    name: "Daily Hearth Batard",
    category: "breads",
    categoryLabel: "Artisan Breads",
    price: 7.50
  },
  {
    id: "choc-nut-cookies",
    name: "Chunky Chocolate & Nut Cookies (2-Pack)",
    category: "pastries",
    categoryLabel: "Pastries & Cookies",
    price: 4.00
  },
  {
    id: "glazed-rounds",
    name: "Glazed Morning Rounds & Pastries",
    category: "pastries",
    categoryLabel: "Pastries & Cookies",
    price: 4.25
  },
  {
    id: "spiced-pastry",
    name: "Filled & Spiced Pastry Classic",
    category: "pastries",
    categoryLabel: "Pastries & Cookies",
    price: 5.00
  },
  {
    id: "bakery-treat-box",
    name: "Bakery Treat Box (Assorted Dozen)",
    category: "cakes",
    categoryLabel: "Cakes & Group Assortments",
    price: 28.00
  },
  {
    id: "celebration-cake",
    name: "Celebration Layer Cake (Base Size)",
    category: "cakes",
    categoryLabel: "Cakes & Group Assortments",
    price: 45.00
  }
];

// Array of objects #2: Validation rules and shop schedule constraints
const CLOSED_DAYS = [
  { dayIndex: 1, dayName: "Monday", reason: "North Star Bakery is closed on Mondays. Please choose Tuesday through Sunday." }
];

const BOX_STORAGE_KEY = "northStarPreorderBox";
const CUSTOMER_STORAGE_KEY = "northStarCustomerInfo";

let preorderBox = [];

/* ---------------- Storage Helpers ---------------- */

function loadBoxFromStorage() {
  try {
    const saved = localStorage.getItem(BOX_STORAGE_KEY);
    if (!saved) {
      return [];
    }
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    return [];
  }
}

function saveBoxToStorage(items) {
  try {
    localStorage.setItem(BOX_STORAGE_KEY, JSON.stringify(items));
  } catch (err) {
    // Ignore storage quota errors in restricted browsing modes
  }
}

function loadCustomerFromStorage() {
  try {
    const saved = localStorage.getItem(CUSTOMER_STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch (err) {
    return null;
  }
}

function saveCustomerToStorage(customerObj) {
  try {
    localStorage.setItem(CUSTOMER_STORAGE_KEY, JSON.stringify(customerObj));
  } catch (err) {
    // Ignore storage quota errors
  }
}

/* ---------------- Products Page: Menu Filter & Pre-Order Box Builder ---------------- */

function formatCurrency(amount) {
  return "$" + amount.toFixed(2);
}

function renderMenuPicker(categoryFilter) {
  const listContainer = document.getElementById("menu-builder-list");
  if (!listContainer) {
    return;
  }

  const filteredItems = categoryFilter === "all"
    ? BAKERY_MENU
    : BAKERY_MENU.filter(function (item) {
        return item.category === categoryFilter;
      });

  listContainer.innerHTML = "";

  filteredItems.forEach(function (item) {
    const row = document.createElement("div");
    row.className = "menu-picker-item";

    const meta = document.createElement("div");
    meta.className = "menu-item-meta";

    const title = document.createElement("span");
    title.className = "menu-item-title";
    title.textContent = item.name + " — " + formatCurrency(item.price);

    const cat = document.createElement("span");
    cat.className = "menu-item-cat";
    cat.textContent = "Category: " + item.categoryLabel;

    meta.appendChild(title);
    meta.appendChild(cat);

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "add-box-btn";
    addBtn.textContent = "+ Add to Pre-Order Box";
    addBtn.setAttribute("data-item-id", item.id);
    addBtn.addEventListener("click", function () {
      addItemToBox(item.id);
    });

    row.appendChild(meta);
    row.appendChild(addBtn);
    listContainer.appendChild(row);
  });
}

function addItemToBox(itemId) {
  const menuItem = BAKERY_MENU.find(function (entry) {
    return entry.id === itemId;
  });
  if (!menuItem) {
    return;
  }

  const existing = preorderBox.find(function (entry) {
    return entry.id === itemId;
  });

  if (existing) {
    existing.quantity += 1;
  } else {
    preorderBox.push({
      id: menuItem.id,
      name: menuItem.name,
      price: menuItem.price,
      quantity: 1
    });
  }

  saveBoxToStorage(preorderBox);
  renderPreorderBox("Saved to browser storage — your box stays ready if you refresh or visit Contact & Pre-Orders.");
}

function removeItemFromBox(itemId) {
  const index = preorderBox.findIndex(function (entry) {
    return entry.id === itemId;
  });
  if (index === -1) {
    return;
  }

  if (preorderBox[index].quantity > 1) {
    preorderBox[index].quantity -= 1;
  } else {
    preorderBox.splice(index, 1);
  }

  saveBoxToStorage(preorderBox);
  renderPreorderBox("Updated pre-order box saved in browser storage.");
}

function clearPreorderBox() {
  preorderBox = [];
  saveBoxToStorage(preorderBox);
  renderPreorderBox("Pre-order box cleared.");
}

function renderPreorderBox(statusMessage) {
  const summaryList = document.getElementById("preorder-summary-list");
  const totalDisplay = document.getElementById("preorder-total");
  const noteDisplay = document.getElementById("box-storage-note");

  if (!summaryList || !totalDisplay) {
    return;
  }

  summaryList.innerHTML = "";

  if (preorderBox.length === 0) {
    const emptyLi = document.createElement("li");
    emptyLi.textContent = "Your pre-order box is currently empty. Select any item above to build your pickup list.";
    summaryList.appendChild(emptyLi);
    totalDisplay.textContent = "Estimated Pickup Total: $0.00 (0 items)";
    if (noteDisplay) {
      noteDisplay.textContent = statusMessage || "";
    }
    return;
  }

  let totalCost = 0;
  let totalCount = 0;

  preorderBox.forEach(function (entry) {
    const lineTotal = entry.price * entry.quantity;
    totalCost += lineTotal;
    totalCount += entry.quantity;

    const li = document.createElement("li");
    const labelSpan = document.createElement("span");
    labelSpan.textContent = entry.quantity + "x " + entry.name + " (" + formatCurrency(lineTotal) + ")";

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "remove-item-btn";
    removeBtn.textContent = "Remove 1";
    removeBtn.addEventListener("click", function () {
      removeItemFromBox(entry.id);
    });

    li.appendChild(labelSpan);
    li.appendChild(removeBtn);
    summaryList.appendChild(li);
  });

  totalDisplay.textContent =
    "Estimated Pickup Total: " + formatCurrency(totalCost) + " (" + totalCount + (totalCount === 1 ? " item)" : " items)");

  if (noteDisplay) {
    noteDisplay.textContent = statusMessage || "Restored your saved pre-order box from localStorage.";
  }
}

function initMenuBuilder() {
  const builderSection = document.getElementById("preorder-builder-section");
  if (!builderSection) {
    return;
  }

  preorderBox = loadBoxFromStorage();
  renderMenuPicker("all");
  renderPreorderBox(preorderBox.length > 0 ? "Restored your saved pre-order box from your previous visit." : "");

  const filterButtons = document.querySelectorAll(".filter-btn");
  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filterButtons.forEach(function (b) {
        b.classList.remove("active");
      });
      btn.classList.add("active");
      const selectedCategory = btn.getAttribute("data-category") || "all";
      renderMenuPicker(selectedCategory);
    });
  });

  const clearBtn = document.getElementById("clear-box-btn");
  if (clearBtn) {
    clearBtn.addEventListener("click", clearPreorderBox);
  }
}

/* ---------------- Contact Page: Storage Restoration & Form Validation ---------------- */

function buildBoxSummaryText(items) {
  if (!items || items.length === 0) {
    return "";
  }
  let total = 0;
  const lines = items.map(function (item) {
    const subtotal = item.price * item.quantity;
    total += subtotal;
    return "- " + item.quantity + "x " + item.name + " (" + formatCurrency(subtotal) + ")";
  });
  lines.push("Estimated Pickup Total: " + formatCurrency(total));
  return lines.join("\n");
}

function restoreContactFormState() {
  const form = document.getElementById("preorder-form");
  if (!form) {
    return;
  }

  const banner = document.getElementById("form-status-banner");
  const nameInput = document.getElementById("name");
  const emailInput = document.getElementById("email");
  const requestTypeSelect = document.getElementById("request-type");
  const itemDetailsInput = document.getElementById("item-details");

  const savedCustomer = loadCustomerFromStorage();
  const savedBox = loadBoxFromStorage();
  const restoredNotes = [];

  if (savedCustomer) {
    if (nameInput && savedCustomer.name) {
      nameInput.value = savedCustomer.name;
    }
    if (emailInput && savedCustomer.email) {
      emailInput.value = savedCustomer.email;
    }
    if (savedCustomer.name || savedCustomer.email) {
      restoredNotes.push("your saved contact details");
    }
  }

  if (savedBox.length > 0 && itemDetailsInput && !itemDetailsInput.value.trim()) {
    itemDetailsInput.value = buildBoxSummaryText(savedBox);
    if (requestTypeSelect) {
      requestTypeSelect.value = "pre-order";
    }
    restoredNotes.push("your saved Pre-Order Box items");
  }

  if (banner && restoredNotes.length > 0) {
    banner.textContent = "Welcome back! Restored " + restoredNotes.join(" and ") + " from localStorage.";
    banner.className = "form-status-banner status-info";
  }
}

function setFieldError(inputEl, errorId, message) {
  const errorEl = document.getElementById(errorId);
  if (inputEl) {
    inputEl.classList.add("input-invalid");
    inputEl.setAttribute("aria-invalid", "true");
  }
  if (errorEl) {
    errorEl.textContent = message;
  }
}

function clearFieldError(inputEl, errorId) {
  const errorEl = document.getElementById(errorId);
  if (inputEl) {
    inputEl.classList.remove("input-invalid");
    inputEl.removeAttribute("aria-invalid");
  }
  if (errorEl) {
    errorEl.textContent = "";
  }
}

function isValidEmailFormat(emailValue) {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  return emailPattern.test(emailValue);
}

function validatePickupDate(dateString) {
  if (!dateString) {
    return "Please select a pickup date (at least 24 hours in advance).";
  }

  const parts = dateString.split("-");
  if (parts.length !== 3) {
    return "Please enter a valid calendar date.";
  }

  const selectedDate = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  if (selectedDate < tomorrow) {
    return "Pre-orders require at least 24 hours notice. Please choose tomorrow or a later date.";
  }

  const closedMatch = CLOSED_DAYS.find(function (entry) {
    return entry.dayIndex === selectedDate.getDay();
  });
  if (closedMatch) {
    return closedMatch.reason;
  }

  return "";
}

function validateOrderForm() {
  const nameInput = document.getElementById("name");
  const emailInput = document.getElementById("email");
  const requestTypeSelect = document.getElementById("request-type");
  const pickupDateInput = document.getElementById("pickup-date");
  const itemDetailsInput = document.getElementById("item-details");

  let isValid = true;

  // 1. Name: required + minimum 2 characters
  const nameVal = nameInput ? nameInput.value.trim() : "";
  if (!nameVal) {
    setFieldError(nameInput, "error-name", "Please enter your full name.");
    isValid = false;
  } else if (nameVal.length < 2) {
    setFieldError(nameInput, "error-name", "Name must be at least 2 characters long.");
    isValid = false;
  } else {
    clearFieldError(nameInput, "error-name");
  }

  // 2. Email: required + valid email format
  const emailVal = emailInput ? emailInput.value.trim() : "";
  if (!emailVal) {
    setFieldError(emailInput, "error-email", "Please enter your email address so we can confirm your order.");
    isValid = false;
  } else if (!isValidEmailFormat(emailVal)) {
    setFieldError(emailInput, "error-email", "Please enter a valid email address (for example, alex@example.com).");
    isValid = false;
  } else {
    clearFieldError(emailInput, "error-email");
  }

  // 3. Request Type: required selection
  const typeVal = requestTypeSelect ? requestTypeSelect.value : "";
  if (!typeVal) {
    setFieldError(requestTypeSelect, "error-request-type", "Please choose either Pre-Order or General Question.");
    isValid = false;
  } else {
    clearFieldError(requestTypeSelect, "error-request-type");
  }

  // 4. Pickup Date: required + at least 24 hours ahead + not Monday
  const dateVal = pickupDateInput ? pickupDateInput.value : "";
  const dateError = validatePickupDate(dateVal);
  if (dateError) {
    setFieldError(pickupDateInput, "error-pickup-date", dateError);
    isValid = false;
  } else {
    clearFieldError(pickupDateInput, "error-pickup-date");
  }

  // 5. Item Details: required + minimum 10 characters
  const detailsVal = itemDetailsInput ? itemDetailsInput.value.trim() : "";
  if (!detailsVal) {
    setFieldError(itemDetailsInput, "error-item-details", "Please list the bakery items or question details for your request.");
    isValid = false;
  } else if (detailsVal.length < 10) {
    setFieldError(itemDetailsInput, "error-item-details", "Please provide at least 10 characters describing your items or inquiry.");
    isValid = false;
  } else {
    clearFieldError(itemDetailsInput, "error-item-details");
  }

  return isValid;
}

function initContactForm() {
  const form = document.getElementById("preorder-form");
  if (!form) {
    return;
  }

  restoreContactFormState();

  const fieldPairs = [
    { inputId: "name", errorId: "error-name" },
    { inputId: "email", errorId: "error-email" },
    { inputId: "request-type", errorId: "error-request-type" },
    { inputId: "pickup-date", errorId: "error-pickup-date" },
    { inputId: "item-details", errorId: "error-item-details" }
  ];

  fieldPairs.forEach(function (pair) {
    const el = document.getElementById(pair.inputId);
    if (el) {
      el.addEventListener("input", function () {
        clearFieldError(el, pair.errorId);
      });
      el.addEventListener("change", function () {
        clearFieldError(el, pair.errorId);
      });
    }
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const banner = document.getElementById("form-status-banner");

    if (!validateOrderForm()) {
      if (banner) {
        banner.textContent = "Please fix the highlighted fields below before submitting your request.";
        banner.className = "form-status-banner status-error";
      }
      return;
    }

    const nameVal = document.getElementById("name").value.trim();
    const emailVal = document.getElementById("email").value.trim();
    const pickupDateVal = document.getElementById("pickup-date").value;

    saveCustomerToStorage({
      name: nameVal,
      email: emailVal
    });

    if (banner) {
      banner.textContent =
        "Thank you, " + nameVal + "! Your request for " + pickupDateVal +
        " is validated and ready. Your contact info is saved in localStorage for future visits.";
      banner.className = "form-status-banner status-success";
    }
  });

  const clearSavedBtn = document.getElementById("clear-saved-data-btn");
  if (clearSavedBtn) {
    clearSavedBtn.addEventListener("click", function () {
      try {
        localStorage.removeItem(BOX_STORAGE_KEY);
        localStorage.removeItem(CUSTOMER_STORAGE_KEY);
      } catch (err) {
        // Ignore storage errors
      }
      form.reset();
      fieldPairs.forEach(function (pair) {
        clearFieldError(document.getElementById(pair.inputId), pair.errorId);
      });
      const banner = document.getElementById("form-status-banner");
      if (banner) {
        banner.textContent = "Saved contact details and pre-order box items have been cleared from localStorage.";
        banner.className = "form-status-banner status-info";
      }
    });
  }
}

document.addEventListener("DOMContentLoaded", function () {
  initMenuBuilder();
  initContactForm();
});
