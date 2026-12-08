# Carry · My Space

**Collect the cards you need. Put them in one dashboard.**

Carry is a small dashboard interaction built with HTML, CSS, and vanilla JavaScript. Save a useful chart or table as you move through a dashboard, then assemble those selections into **My Space** instead of switching back and forth between sections.

## Try the demo

1. Open a chart or table in **Overview**, **Expenses**, or **Planning** and choose **Save to Carry**.
2. Open **Carry Tray** in the sidebar, review your selections, and choose **Build My Space**. You can keep adding cards later.
3. Reorder or remove cards in My Space. Each card keeps the period you saved; **View source** returns to the original section and period.

The figures and scenarios are fictional. The demo does not connect to banks or transmit data. Only the selected card IDs and their order are kept in browser storage; **Reset demo** clears both the board and tray.

## Run locally

Use any static web server. There are no dependencies, accounts, API keys, or build steps. For example, from this directory:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000/` for the full interaction or `http://localhost:8000/starter.html` for a small two-section example with different data.

## Reuse it

Add `carry-state.js` to a dashboard that already renders its own cards. Give each selectable card a stable ID; if the period matters, include it in the ID. Wire **Save** to `toggle`, render `queue` in your sidebar, then render `board` in the custom view. The state module has no finance, charting, or DOM assumptions. The demo in `index.html` shows one way to implement the sidebar tray and animation; the starter shows the minimum needed to use the state model.

```html
<script src="./carry-state.js"></script>
<script>
  const carry = createCarryState({ key: 'my-dashboard-carry' });
  carry.toggle('inventory:stock:dec');
  carry.toggle('shipping:dispatch:dec');
  carry.build();
  console.log(carry.board); // ['inventory:stock:dec', 'shipping:dispatch:dec']
</script>
```

- `toggle(id)` saves or unsaves an item in the tray. Already placed cards are not duplicated.
- `discard(id)` removes a queued item, and `build()` adds the queue to the board in selection order.
- `remove(id)`, `move(index, delta)`, and `reset()` edit the board or clear the selection.
- `queue` and `board` return copies. Optionally pass `isValid` to ignore unknown IDs and `storage` to supply a storage adapter. Omit `key` for in-memory use.

The full demo uses keyboard-operable actions, visible focus, a status region for updates, and reduced-motion preferences. If you adapt it, keep the same affordances even if your styling changes.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Responsive dashboard demo and visual styles |
| `space.js` | Fictional data, charts, interaction, and sidebar animation |
| `carry-state.js` | Reusable tray, board, and optional persistence |
| `starter.html` | Minimal integration example |
| `carry-state.test.cjs` | State tests, runnable with `node --test carry-state.test.cjs` |

## License

Pending review.
