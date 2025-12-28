const queryInput = document.getElementById("query");
const outputEl = document.getElementById("output");
const statusEl = document.getElementById("status");
const convertBtn = document.getElementById("convert");
const manageBtn = document.getElementById("manage");

function setStatus(message) {
  statusEl.textContent = message;
}

async function ensureDictionary() {
  const result = await chrome.storage.local.get("dictionary");
  if (result.dictionary && typeof result.dictionary === "object") {
    return result.dictionary;
  }
  await chrome.storage.local.set({ dictionary: DEFAULT_DICTIONARY });
  return DEFAULT_DICTIONARY;
}

function normalizeQuery(rawQuery, dictionary) {
  if (!rawQuery) {
    return rawQuery;
  }

  return rawQuery.replace(/\\+([A-Za-z]+)/g, (match, name) => {
    if (Object.prototype.hasOwnProperty.call(dictionary, name)) {
      return dictionary[name];
    }
    return match;
  });
}

async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    return false;
  }
}

async function runConvert() {
  const query = queryInput.value.trim();
  if (!query) {
    setStatus("Enter a search term.");
    return;
  }

  await chrome.storage.local.set({ lastQuery: query });

  const dictionary = await ensureDictionary();
  const normalized = normalizeQuery(query, dictionary);

  outputEl.value = normalized;
  const copied = await copyToClipboard(normalized);

  if (copied) {
    setStatus("Copied to clipboard.");
  } else {
    setStatus("Copy failed. You can still copy from the output box.");
  }
}

convertBtn.addEventListener("click", runConvert);
queryInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    runConvert();
  }
});

manageBtn.addEventListener("click", () => {
  chrome.runtime.openOptionsPage();
});

(async () => {
  const result = await chrome.storage.local.get("lastQuery");
  if (result.lastQuery) {
    queryInput.value = result.lastQuery;
  }
  queryInput.focus();
  queryInput.select();
})();
