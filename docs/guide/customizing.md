---
aside: false
---

# Styling & Custom Components

Every field in `formo-vue` is split into two replaceable layers:

- **Control** — the interactive widget (`<input>`, `<select>`, `StarRating`, `UInput`, etc.).
- **View** — the layout around it (label, control slot, help text, checklist, and errors).

You can style or swap either layer **per field**, **per driver**, **per group**, **per form**, or **app-wide** — or drop down to **slots** whenever you just want to wrap or rearrange parts in a template.

---

## 1. Styling with Tailwind & `classes`

The built-in theme styles every element with Tailwind classes merged through `tailwind-merge`, so your overrides cleanly replace conflicting utilities without duplicating styles.

::: tip Tailwind v4 Setup
Make sure Tailwind scans `formo-vue`'s source classes in your main CSS file:
```css
@import "tailwindcss";
@source "../node_modules/formo-vue/src";
```
:::

### Override `classes` at any level

```ts
// 1. App-wide (src/main.ts)
app.use(createFormo({
  classes: {
    control: 'rounded-none border-2 focus:ring-0',
    label: 'uppercase tracking-wide text-xs',
  },
}))
```

```vue
<!-- 2. Per form -->
<FormoForm :form="form" :classes="{ form: 'space-y-6', buttonPrimary: 'bg-emerald-600 hover:bg-emerald-500' }" />
```

```ts
// 3. Per field (or cascading into a group via theme.classes)
const form = useFormo({
  fields: {
    bio: { driver: 'textarea', classes: { control: 'font-mono text-xs' } },
    address: {
      theme: { classes: { field: 'gap-1' } },
      fields: { street: 'text', zip: 'text' },
    },
  },
})
```

### Common `classes` keys

| Key | Targets |
| --- | --- |
| `form`, `formError` | `<form>` wrapper and form-level error banner |
| `group`, `groupLegend`, `groupBody`, `groupError` | Subform `<fieldset>`, legend, inner stack, and group error |
| `field`, `fieldInline`, `fieldBare`, `fieldset` | Field root container (stacked, inline checkbox, bare, radio/checkbox group) |
| `label`, `labelInline`, `required`, `title` | `<label>`, inline checkbox label, `*` marker, radio/checkbox `<legend>` |
| `control`, `controlInvalid`, `select`, `textarea`, `file` | Input controls and invalid-state ring/border |
| `checkbox`, `radio`, `optionList`, `optionLabel` | Checkboxes, radios, and option lists |
| `help`, `error`, `errorList`, `uneditable` | Help text, error line/list, and read-only value display |
| `button`, `buttonPrimary`, `buttonSecondary` | Submit and secondary buttons |
| `blueprint`, `blueprintRow`, `blueprintAdd`, `blueprintRemove` | Repeatable group container, rows, and add/remove buttons |

---

## 2. Creating a Custom Control Component

### Option A: Any plain `v-model` component

A component doesn't need to import anything from `formo-vue`. Formo passes `modelValue`, listens for `update:modelValue` (and `blur`), and forwards `id`, `name`, `disabled`, and `aria-*` attributes to its root element:

```vue
<!-- StarRating.vue -->
<script setup lang="ts">
const props = withDefaults(defineProps<{ modelValue?: number | null; max?: number }>(), {
  modelValue: 0,
  max: 5,
})
const emit = defineEmits<{ 'update:modelValue': [value: number]; blur: [] }>()
</script>

<template>
  <div class="flex items-center gap-1" role="radiogroup" @focusout="emit('blur')">
    <button
      v-for="n in props.max"
      :key="n"
      type="button"
      :class="n <= (props.modelValue || 0) ? 'text-amber-400' : 'text-slate-300'"
      @click="emit('update:modelValue', n)"
    >
      ★
    </button>
  </div>
</template>
```

Use it directly on a field, with custom `props` and validation `rules`:

```ts
const form = useFormo({
  fields: {
    rating: {
      component: StarRating,
      props: { max: 5 },
      rules: 'required|min_value:1',
    },
  },
})
```

### Option B: Formo-aware control with `useFormoField()`

If your component wants direct access to `field.value`, `field.setValue()`, `field.error`, `field.options`, `field.classes`, or `field.attrs` without declaring props, call `useFormoField()`:

```vue
<script setup lang="ts">
import { useFormoField } from 'formo-vue'

const field = useFormoField()
</script>

<template>
  <div class="flex flex-wrap gap-2">
    <button
      v-for="opt in field.options"
      :key="String(opt.value)"
      type="button"
      :class="[
        'rounded-full px-3 py-1 text-sm border',
        field.value === opt.value ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-300',
      ]"
      @click="field.setValue(opt.value)"
    >
      {{ opt.label }}
    </button>
  </div>
</template>
```

### Option C: Adapt a third-party component with `defineControl()`

When a library component uses different prop/event names (e.g. `value` / `change`, or `items` instead of `options`), wrap it once with `defineControl()`:

```ts
import { createFormo, defineControl } from 'formo-vue'
import NativeSlider from './NativeSlider.vue'

app.use(createFormo({
  components: {
    slider: defineControl({
      component: NativeSlider,
      model: { prop: 'value', event: 'change' },
      props: (field) => ({ 'aria-invalid': field.invalid || undefined }),
    }),
  },
}))
```

### Registering as a driver or by name (for JSON / server forms)

```ts
app.use(createFormo({
  // Usable by name in JSON: { component: 'color-swatches' }
  components: {
    'color-swatches': ColorSwatches,
  },
  // Usable as a driver: { driver: 'rating' }
  drivers: {
    rating: { component: StarRating, defaultValue: () => 0 },
  },
}))
```

<Demo name="custom-components" />

---

## 3. Swapping Parts & Using Slots

You never have to replace a whole component just to add an icon, `$` prefix, or custom wrapper around an input.

### Region slots (`#label`, `#input`, `#help`, `#checklist`, `#errors`)

Keep the field's view and replace or wrap just **one region** on `<FormoField>`:

```vue
<FormoField :field="form.fields.price">
  <template #input>
    <div class="flex items-center rounded-lg border border-slate-300 bg-white focus-within:border-indigo-500">
      <span class="pl-3 text-sm text-slate-400">$</span>
      <!-- Bare <FormoInput /> auto-wires to the enclosing <FormoField> -->
      <FormoInput class="border-0 shadow-none focus:ring-0" />
      <span class="pr-3 text-xs text-slate-400">USD</span>
    </div>
  </template>
</FormoField>
```

### Targeted slots directly on `<FormoForm>`

You can use the exact same region slots on `<FormoForm>` by appending `:<path>` — no need to lay out the whole form manually:

```vue
<FormoForm :form="form">
  <!-- Wrap just the control for `price` -->
  <template #input:price>
    <div class="flex items-center gap-2">
      <span>$</span>
      <FormoInput />
    </div>
  </template>

  <!-- Replace the entire field markup for `address.zip` -->
  <template #field:address.zip="{ field }">
    <div class="flex items-baseline gap-3">
      <FormoLabel :field="field" />
      <FormoInput :field="field" class="w-32" />
      <FormoErrors :field="field" />
    </div>
  </template>
</FormoForm>
```

### Full-field default slot on `<FormoField>`

Pass `v-slot="{ field }"` to `<FormoField>` to take full control of the field's markup while reusing `<FormoLabel>`, `<FormoInput>`, `<FormoHelp>`, `<FormoErrors>`, and `<FormoChecklist>` anywhere inside:

```vue
<FormoField :field="form.fields.email" v-slot="{ field }">
  <div class="grid grid-cols-3 items-start gap-4">
    <FormoLabel class="pt-2 font-semibold" />
    <div class="col-span-2 space-y-1">
      <FormoInput :class="field.invalid && 'border-rose-500'" />
      <FormoHelp />
      <FormoErrors />
    </div>
  </div>
</FormoField>
```

---

## 4. Custom Views & Themes (`defineTheme()`)

A **view** is a Vue component that receives `formo` (`FormoFieldState`) and places the 5 region slots (`label`, `input`, `help`, `checklist`, `errors`):

```vue
<!-- HorizontalFieldView.vue -->
<script setup lang="ts">
import type { FormoFieldState } from 'formo-vue'

defineProps<{ formo: FormoFieldState }>()
</script>

<template>
  <div class="grid grid-cols-3 items-start gap-4" :data-invalid="formo.invalid || undefined">
    <div class="pt-2"><slot name="label" /></div>
    <div class="col-span-2 space-y-1">
      <slot name="input" />
      <slot name="help" />
      <slot name="checklist" />
      <slot name="errors" />
    </div>
  </div>
</template>
```

Bundle views, controls, and Tailwind classes into a reusable theme with `defineTheme()`:

```ts
import { defineTheme } from 'formo-vue'
import HorizontalFieldView from './HorizontalFieldView.vue'

export const horizontalTheme = defineTheme({
  views: {
    field: HorizontalFieldView,
  },
  classes: {
    form: 'space-y-4',
    label: 'text-sm font-semibold text-slate-700',
  },
})
```

Apply it app-wide (`createFormo({ theme: horizontalTheme })`), on `<FormoForm :theme="horizontalTheme" />`, or per field (`{ view: HorizontalFieldView }`).

<Demo name="theming" />

---

## 5. Translations (i18n)

Built-in locales (`en`, `fr`, `es`, `de`, `nl`) plus adapters for `vue-i18n`, `laravel-vue-i18n`, and `@vee-validate/i18n`:

<Demo name="i18n" />
