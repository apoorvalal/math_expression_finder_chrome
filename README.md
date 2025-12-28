# Math Expression Finder - Chrome Extension for Converting LaTeX Tokens to Unicode

Reading technical papers in PDF form can be frustrating when you need to search for Greek letters or other mathematical symbols. This tiny chrome extension helps by converting LaTeX-style tokens into their Unicode equivalents, making it easier to find what you're looking for.

Converts strings like like `\\Psi` or `\\psi \\gamma` into Unicode and copies the result to your clipboard. It ships with a case-sensitive Greek dictionary you can edit, so if you need to add more symbols, you can do so easily.

## Install (unpacked)

1) Open `chrome://extensions`.
2) Enable Developer mode.
3) Click "Load unpacked".
4) Select the folder where you cloned this repository.

## Use

- Click the extension icon.
- Enter a string like `\\Psi` or `\\psi \\gamma`.
- Click "Convert + Copy".

![](searcher.png)

- Paste into chrome's ctrl+F search bar / PDF search bar or wherever you need the Unicode glyphs.

![](searcher2.png)

in the above example, I was searching for a term with additional modifications (i.e. a subscript, parentheses to indicate that $\Gamma$ is a function, etc). The extension is deliberately minimal and does not attempt to parse LaTeX fully - the intent is for the user to enter the LaTeX tokens they need as ingredients to build the final search string.

## Dictionary

- Click "Manage dictionary" in the popup.
- Add/edit/remove key/value pairs (case-sensitive).
- Export and import JSON to move your dictionary between machines.

## Notes

- No build step is required.
- The dictionary is stored per-machine in `chrome.storage.local`.
