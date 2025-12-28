const listEl = document.getElementById("list");
const statusEl = document.getElementById("status");
const addKeyEl = document.getElementById("add-key");
const addValueEl = document.getElementById("add-value");
const addBtn = document.getElementById("add");
const exportBtn = document.getElementById("export");
const importBtn = document.getElementById("import");
const jsonEl = document.getElementById("json");

let dictionary = {};

function setStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.classList.toggle("error", isError);
}

async function ensureDictionary() {
  const result = await chrome.storage.local.get("dictionary");
  if (result.dictionary && typeof result.dictionary === "object") {
    return result.dictionary;
  }
  await chrome.storage.local.set({ dictionary: DEFAULT_DICTIONARY });
  return DEFAULT_DICTIONARY;
}

function sanitizeDictionary(input) {
  const output = {};
  if (!input || typeof input !== "object") {
    return output;
  }
  for (const [key, value] of Object.entries(input)) {
    if (typeof key !== "string" || typeof value !== "string") {
      continue;
    }
    if (!key.trim()) {
      continue;
    }
    output[key] = value;
  }
  return output;
}

async function saveDictionary() {
  await chrome.storage.local.set({ dictionary });
}

function renderList() {
  listEl.innerHTML = "";
  const keys = Object.keys(dictionary).sort((a, b) => a.localeCompare(b));

  for (const key of keys) {
    const entry = document.createElement("div");
    entry.className = "entry";

    const keyInput = document.createElement("input");
    keyInput.value = key;

    const valueInput = document.createElement("input");
    valueInput.value = dictionary[key];

    const saveBtn = document.createElement("button");
    saveBtn.textContent = "Save";

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.className = "secondary";

    saveBtn.addEventListener("click", async () => {
      const newKey = keyInput.value.trim();
      const newValue = valueInput.value;
      if (!newKey) {
        setStatus("Key cannot be empty.", true);
        return;
      }
      if (newKey !== key && Object.prototype.hasOwnProperty.call(dictionary, newKey)) {
        setStatus("That key already exists.", true);
        return;
      }
      delete dictionary[key];
      dictionary[newKey] = newValue;
      await saveDictionary();
      setStatus("Entry saved.");
      renderList();
    });

    deleteBtn.addEventListener("click", async () => {
      delete dictionary[key];
      await saveDictionary();
      setStatus("Entry deleted.");
      renderList();
    });

    entry.appendChild(keyInput);
    entry.appendChild(valueInput);
    entry.appendChild(saveBtn);
    entry.appendChild(deleteBtn);
    listEl.appendChild(entry);
  }
}

async function addEntry() {
  const key = addKeyEl.value.trim();
  const value = addValueEl.value;
  if (!key) {
    setStatus("Key cannot be empty.", true);
    return;
  }
  if (Object.prototype.hasOwnProperty.call(dictionary, key)) {
    setStatus("That key already exists.", true);
    return;
  }
  dictionary[key] = value;
  await saveDictionary();
  addKeyEl.value = "";
  addValueEl.value = "";
  setStatus("Entry added.");
  renderList();
}

function exportJson() {
  jsonEl.value = JSON.stringify(dictionary, null, 2);
}

async function importJson() {
  try {
    const parsed = JSON.parse(jsonEl.value);
    dictionary = sanitizeDictionary(parsed);
    await saveDictionary();
    setStatus("Dictionary imported.");
    renderList();
  } catch (err) {
    setStatus("Invalid JSON.", true);
  }
}

addBtn.addEventListener("click", addEntry);
exportBtn.addEventListener("click", exportJson);
importBtn.addEventListener("click", importJson);

(async () => {
  dictionary = sanitizeDictionary(await ensureDictionary());
  await saveDictionary();
  renderList();
})();
