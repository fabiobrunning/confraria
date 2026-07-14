Segmented tab bar with a gold active pill.

```jsx
<Tabs
  defaultValue="ativos"
  tabs={[{ value: 'ativos', label: 'Ativos' }, { value: 'contemplados', label: 'Contemplados' }]}
  onChange={(v) => setView(v)}
/>
```

Controlled (`value`) or uncontrolled (`defaultValue`). Render panel content yourself.
