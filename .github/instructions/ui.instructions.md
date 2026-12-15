---
description: UI conventions — all UI must be built with shadcn/ui components
applyTo: "app/**/*.tsx,components/**/*.tsx,app/**/*.css"
---

# UI Guidelines

All UI in this app **must** be built with [shadcn/ui](https://ui.shadcn.com) components. Do not create custom components unless absolutely necessary.

Before writing or changing any UI, load and follow the `shadcn` skill (`.agents/skills/shadcn/SKILL.md`). It is the source of truth for up-to-date usage; this file only records project-specific rules.

## Project setup

Defined in [components.json](../../components.json):

- Style `base-nova`, primitives from **Base UI** (`@base-ui/react`), not Radix. Use the `render` prop for custom triggers, never `asChild`. See `.agents/skills/shadcn/rules/base-vs-radix.md`.
- Icons: `lucide-react`. Import icons as components and pass them as objects.
- Tailwind v4; global CSS and theme variables live in `app/globals.css`. Edit that file; never create another.
- Aliases: `@/components/ui` for shadcn components, `@/lib/utils` for `cn()`.
- RSC is enabled: add `"use client"` only to files that use state, effects, event handlers or browser APIs.

## Rules

1. **shadcn components only.** Build pages by composing components from `components/ui/`. Compose first (e.g. Card + Field + Button, Table + Badge, Dialog + Form) before considering anything custom.
2. **Check before you build.** Look in `components/ui/` for an installed component, then run `npx shadcn@latest search` / `npx shadcn@latest docs <component>` to find one. Add it with `npx shadcn@latest add <component>`. Never hand-write a component that shadcn already provides.
3. **Fetch the docs first.** Before using a component, run `npx shadcn@latest docs <component>` and read the result, so the API matches the installed version.
4. **Do not edit `components/ui/*` by hand** except to apply a deliberate, project-wide design change. Prefer built-in variants (`variant`, `size`) over overrides. Update them via the CLI (`add --dry-run` / `--diff`); never use `--overwrite` without approval.
5. **Custom components are a last resort.** Only create one when no shadcn component or composition can do the job. It must itself be built from shadcn components, live outside `components/ui/`, and have a short comment explaining why a shadcn component was not enough.
6. **Review added components.** After `shadcn add`, read the generated files and check imports, composition and icon library.

## Styling

- Use semantic tokens (`bg-background`, `text-muted-foreground`, `bg-primary`). Never use raw colors (`bg-purple-700`) or manual `dark:` color overrides.
- `className` is for layout (spacing, sizing, positioning), not for restyling component colors or typography.
- Use `flex` with `gap-*`, not `space-x-*` / `space-y-*`. Use `size-*` when width and height are equal. Use `truncate`.
- Use `cn()` for conditional classes.
- Do not set `z-index` on overlays (Dialog, Sheet, Popover, etc.).
- Do not size icons inside components. Use `data-icon="inline-start"` / `"inline-end"` on icons inside `Button`.

## Composition

- Forms: `FieldGroup` + `Field` + `FieldLabel` (with `FieldDescription` / `FieldError`); validation via `data-invalid` on `Field` and `aria-invalid` on the control. Use `FieldSet` + `FieldLegend` for grouped checkboxes/radios.
- Items go inside their group (`SelectGroup`, `DropdownMenuGroup`, `CommandGroup`); `TabsTrigger` inside `TabsList`.
- `Dialog`, `Sheet`, `Drawer` and `AlertDialog` always include a title (`sr-only` if hidden).
- Cards use the full structure: `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`.
- Use dedicated components instead of styled markup: `Alert` (callouts), `Empty` (empty states), `Badge` (labels), `Separator` (dividers), `Skeleton` (loading), `Spinner` (pending buttons, with `disabled`), `Avatar` with `AvatarFallback`.
- Toasts: use the `toast` component for Base UI projects. Do not use `sonner` directly.

## Don'ts

- No raw `<button>`, `<input>`, `<select>`, `<textarea>`, `<hr>` or styled `<div>` stand-ins when a shadcn component exists.
- No other component or UI libraries (MUI, Chakra, Mantine, etc.).
- No inline `style` props or custom CSS for things Tailwind utilities and shadcn variants already cover.
