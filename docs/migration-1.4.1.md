# Upgrading to Legato UI 1.4.1

Legato UI 1.4.1 fixes the numeral `4` at weights between 600 and 700 in variable
Legato Sans and its Gavia Sans alias. The fix covers upright and italic faces,
Core and full coverage, and tabular and proportional numerals.

```sh
pnpm add legato-ui@1.4.1
```

Continue using the [font imports and weight settings](guide/font-legato.md) for
your theme. If you host the font files separately, replace the variable WOFF2
files with the corresponding faces from the updated standalone ZIP.
