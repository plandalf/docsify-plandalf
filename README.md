# Plandalf for Docsify

Add a Buy button, an inline Checkout or a Deadline timer. Sellers need a Plandalf account. Free for your first $2k in sales.

The browser loads Plandalf's script at `https://<host>/js/plandalf-sdk.js` asynchronously once on pages with an element, or on every page if enabled. No API key or server requests to Plandalf are needed. For Deadline timers use your shop's own host. See https://plandalf.com/docs/help/troubleshooting#csp for content security policy settings.

Setup guide with screenshots: https://plandalf.com/docs/frameworks/docsify

Download [1.0.0](https://github.com/plandalf/docsify-plandalf/releases/download/v1.0.0/docsify-plandalf-1.0.0.tgz), extract package/index.js as docsify-plandalf.js next to index.html and include it after your configuration and before Docsify. These are the defaults.

```html
<script>
window.$docsify = { plandalf: {host:'admin.plandalf.dev', mode:'live', loadOnEveryPage:false} }
</script>
<script src="docsify-plandalf.js"></script>
```

The script stays loaded across page changes. Invalid blocks produce a console warning with the page path. Remove the blocks and script tag to uninstall.

Place one fenced block per element. Choose the type first, then the Checkout link (slug or URL, last path segment) or Timer slug.

```plandalf
{"type":"BuyButton","slug":"course","label":"Buy now","align":"center","frame":"modal","size":"standard","className":"buy","timer":"spring"}
```

```plandalf
{"type":"Checkout","slug":"course","mode":"live"}
```

```plandalf
{"type":"DeadlineTimer","slug":"spring","frame":"inline"}
```

- Button text (`label`) defaults to Buy now. CSS class (`className`) defaults to plandalf-buy. Alignment (`align`) is left, center or right. Remove `timer` unless applying a Timer slug.
- Opens as (`frame`) modal (Centred box), slideout (Panel from the side), bottom (Sheet from the bottom) or fullscreen (Full screen).
- Checkout size (`size`) is standard, compact, wide or fullscreen.
- Shows as (`frame`) inline (In the page), bar (Floating bar) or banner (Strip at the top of the page).
- Omit `mode` for the site default or choose live or test on either Checkout type.

Mode: add your site's address in Plandalf under Settings > Advanced > Test domains and connect a Stripe test account; without both the checkout is live even when you choose Test.

MIT licence.

Tested with Docsify 5.1.0: npm test, then Chrome at 1280 and 390 pixels, moving between pages. No test payment was made.
