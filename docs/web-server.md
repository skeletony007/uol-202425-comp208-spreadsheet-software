# Run a Python web server for testing

```
python3 -m http.server --bind localhost
```

Then visit `http://localhost:8000` in a web browser.

# Disable browser cache

Do this to fix web page not updating to latest on refresh.

**Chromium**

Open DevTools, click the settings icon (cog), and enable

> Disable Cache (while DevTools is open)

under "Network".

**Firefox**

Open the developer toolbox, three dots (top right), click the settings icon
(cog), and enable

> Disable HTTP Cache (when toolbox is open)

under "Advanced settings".
