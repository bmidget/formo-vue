---
aside: false
---

# Layouts & Parts

You don't have to let `<FormoForm>` render every field sequentially. Use `form.fields` handles with `<FormoField>` to place any field, subform, or individual part anywhere in your own grid, card, or even outside the `<form>` element.

## Placing Fields & Rendering Parts

- `<FormoField :field="form.fields.email" />` — renders the full themed field (label, control, help, errors) and marks it placed so `<FormoRest />` skips it.
- `<FormoField :field="form.fields.email" v-slot="{ field }">` — replaces the field's markup while letting you compose `<FormoLabel />`, `<FormoInput />`, `<FormoHelp />`, `<FormoErrors />`, and `<FormoChecklist />` anywhere inside.
- **Standalone part components** — `<FormoInput :field="form.fields.email" />` and `<FormoErrors :field="form.fields.email" />` also work directly on their own (even outside `<FormoForm>`), wired to the same validation and state.
- `<FormoRest />` — renders all remaining unplaced fields in order.

<Demo name="layouts" />
