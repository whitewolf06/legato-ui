# Upgrading to Legato UI 1.5.0

Vue 3.4 and 3.5 are supported. Existing imports, theme paths and model types
still work. Update the package and its styles together.

## Forms and keyboard navigation

- WlMultiSelect submits the displayed label by default. Empty selections and
  disabled controls omit the field. If your server expects a key for an empty
  selection, supply its default when reading the form.
- For one field per ID, set `formValueMode="values"` and `optionValue="id"`
  and read `formData.getAll(name)`. Use primitive IDs for reloaded objects.
  An original object and its Vue proxy match. A new object with the same fields
  still has a different identity.
- Escape in a Select or MultiSelect filter restores focus to the field. An
  empty Autocomplete search accepts Backspace to remove the last chip.
- WlTimePicker supports manual input and an explicit confirmation panel.
  WlDateTimePicker stores local time without a time zone. The calendar aligns
  to the center by default. Use `panelOptions` to customize alignment and width.

## Optional imports

Import the eight new components from `legato-ui`. If you already load
`legato-ui/styles/base.css`, no extra component CSS is needed. For selective
styles, use the component CSS paths shown in the examples.

Use the [collection helpers](guide/utilities.md) from `legato-ui/utils` without
mounting Vue. Use a stable, unique `rowKey` for table rows. WlTreeTable requires
it and keeps descendant selection when a branch is collapsed.
