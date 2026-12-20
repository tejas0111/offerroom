# Intelligent UI component reference

`@openuidev/intelligent-ui-library` v0.0.6 - 52 components and 59 `@functions` for OpenUI Lang
answers. `Col` is the root of every program.

**Reading the signatures:** arguments are positional, in the order below. `?` marks an optional
argument; unmarked arguments are required. To skip an optional argument and set a later one, pass
`null`. Prop order comes from the runtime Zod schemas (`src/lib/*/schema.ts`), which the package's own
examples confirm is the argument order; the `.d.mts` type printer sometimes reorders keys (it prints
`Rect`'s `rx` first), so trust this document for order.

**Statements:** every component is a statement bound to a name, and `root = Col([...])` assembles
the page. Inputs bind state to `$variables`, and `@Set($v, value)` changes it:

```text
root = Col([title, stepper])
$guests = 4
title = Title("Pasta night for " + @Plural($guests, "guest"), "lg")
stepper = Row([IconButton("minus", @Set($guests, @Clamp($guests - 1, 1, 20)), "Fewer")], 3)
```

## Shared vocabulary

- `Node[]` - children: a list of components (some slots also accept plain strings).
- `Color` - a token (`ink`, `muted`, `faint`, `surface`, `info`, `success`, `warning`, `danger`,
  `purple`, `pink`, `chart1`..`chart6`) or a CSS color. As a background, status colors are soft tints.
- `Length` - a px number or a CSS length such as `"50%"`.
- `Radius` - `"sm" | "md" | "lg" | "xl" | "full"` or a px number.
- `Option` - `"label"` or `{ value, label }`; RadioGroup also takes `{ value, label, description }`.
- `Rules` - `{ required?, email?, url?, numeric?, min?, max?, minLength?, maxLength?, pattern? }`.
- `Action` - `@ToAssistant("...")`, `@Set(...)`, or `{ type: "open_url", url }` /
  `{ type: "continue_conversation", context? }` / `{ type, params? }`.
- `align` - `start | center | end | stretch`; `justify` - `start | center | end | between`.

## Layout (9)

- `Col(children, gap?, align?)` - vertical layout, the root. Without gap it spaces blocks like an article.
- `Row(children, gap?, align?, justify?, wrap?)` - horizontal layout; items are vertically centered.
- `Box(children?, direction?, gap?, padding?, background?, radius?, border?, width?, height?, flex?, align?, justify?, wrap?)` - flex container, a column by default; radius also clips content.
- `Grid(children, columns?, minChildWidth?, gap?)` - equal columns 1-12 (default 2); minChildWidth (px) drops columns on narrow screens.
- `Card(children, variant?, gap?, padding?)` - bordered panel; variant `outline | soft` (soft is a filled panel for summaries).
- `Carousel(children, itemWidth?, gap?)` - scrolling, snapping row; each child is itemWidth px wide (default 240).
- `Popover(trigger, content)` - small panel when the trigger is clicked; trigger is text or an Icon, never a Button.
- `Divider()` - thin horizontal rule between blocks.
- `Spacer()` - fills the free space in a Row.

`gap` and `padding` count 4px steps.

## Text (12)

- `Title(text, size?, color?)` - heading; size `sm|md|lg|xl|2xl|3xl` (md card title, lg section, 2xl big number).
- `Text(text, size?, color?, weight?, italic?, lineThrough?, tabularNums?, maxLines?)` - paragraph with `**bold**`, `*italic*`, `` `code` `` and links; text may be a list mixing strings and inline components.
- `Caption(text, color?)` - small secondary text.
- `Label(text)` - field or group label.
- `Badge(text, color?, icon?)` - pill tag; icon is a lucide name.
- `Link(text, url)` - opens an http(s) URL in a new tab.
- `List(items, marker?, timeline?)` - items are strings or ListItem; marker `bullet | number | none`.
- `ListItem(title, description?, marker?, children?)` - marker replaces the bullet, e.g. a time or emoji.
- `Markdown(text)` - prose with headings, lists, quotes, code and tables.
- `Quote(text, cite?)` - quotation or callout with a side rule; cite names the source.
- `Code(code, language?)` - code block with a copy button.
- `Math(tex, inline?)` - LaTeX formula; inline true sits in a Text list.

`Text` size is `xs|sm|md|lg`; `weight` is `normal | medium | semibold`.

## Inputs (13)

An input's first argument is its value, usually a `$variable`; rules are checked before a Form sends.

- `Button(label, action?, variant?, color?, size?, icon?, disabled?, block?)` - variant `solid|outline|soft|ghost`, color `primary|danger|success`; without an action it sends its label.
- `IconButton(icon, action?, label?, variant?)` - round icon-only button, variant `outline|ghost|solid`; label is read aloud.
- `Pressable(children, action?, selected?, padding?, background?, radius?)` - makes any content clickable; needs an action.
- `Input(value, label?, type?, placeholder?, rules?)` - text or number field (`type` `text|number`); a number field stores numbers and null when emptied.
- `TextArea(value, label?, placeholder?, rows?, rules?)` - multi-line field; rows 2-20 (default 3).
- `Select(value, options, label?, placeholder?, rules?)` - dropdown for long option lists.
- `SegmentedControl(value, options, block?)` - 2 to 4 short choices in a row.
- `Slider(value, min, max, step?, label?, unit?, marks?)` - marks are `{ value, label }` objects; unit like `"%"`.
- `Checkbox(checked, label, lineThrough?, rules?)` - rules takes only required; lineThrough strikes the label when checked.
- `RadioGroup(value, options, label?, variant?, rules?)` - variant `list | pills | cards`.
- `DatePicker(value, label?, min?, max?, rules?)` - dates as `"YYYY-MM-DD"`; rules takes only required.
- `Timer(seconds, label?)` - countdown with start, pause and reset.
- `Form(children)` - groups fields; values go with any `@ToAssistant` inside once every field's rules pass.

## Media and data (5)

- `Image(src, alt, aspectRatio?, radius?, fit?)` - aspectRatio 0.2-5 (default 1.5), fit `cover | contain`; never invent a URL.
- `Icon(name, size?, color?)` - lucide icon by name, e.g. `"map-pin"`; size `sm|md|lg|xl`.
- `Table(columns, rows)` - rows list cells in column order; a cell may be a component; number columns align right.
- `Chart(type, data, x?, series?, format?, stacked?, height?)` - type `bar|line|area|pie|donut|scatter`; data is a list of objects; x is the category key, series the value keys (default every number key); format `number|percent` (pie/donut only); stacked stacks bar/area.
- `YouTube(video, title?)` - embedded video by id or URL.

## Play (2)

- `Flashcard(front, back, hint?)` - card that flips between front and back when tapped.
- `Celebration(when)` - bursts confetti when its condition turns true, e.g. `Celebration($score == 5)`.

## Drawing (11)

Paint props (`fill?, stroke?, strokeWidth?, opacity?`) follow the geometry props. Fill defaults to
the text color; with only a stroke the shape stays unfilled.

- `Svg(children, viewBox, label?, width?, height?)` - drawing; scales to its width; always give label for screen readers.
- `G(children, transform?, opacity?)` - group; transform like `"rotate(30 50 50)"` or `"translate(10 0)"`.
- `Circle(cx, cy, r, fill?, stroke?, strokeWidth?, opacity?)`
- `Ellipse(cx, cy, rx, ry, fill?, stroke?, strokeWidth?, opacity?)`
- `Rect(x, y, width, height, fill?, stroke?, strokeWidth?, opacity?, rx?)` - rx rounds corners.
- `Line(x1, y1, x2, y2, stroke?, strokeWidth?, opacity?)` - text color, 2 wide, unless stroke/strokeWidth set.
- `Path(d, fill?, stroke?, strokeWidth?, opacity?)` - d is SVG path data only; unfilled unless fill is set.
- `Polyline(points, fill?, stroke?, strokeWidth?, opacity?)` - points like `"0,0 10,5 20,0"`.
- `Polygon(points, fill?, stroke?, strokeWidth?, opacity?)` - closed shape; same point syntax.
- `SvgText(text, x, y, size?, fill?, anchor?, weight?)` - anchor `start|middle|end` sets which end sits on x.
- `HtmlView(html, height?, title?)` - sandboxed HTML page with inline JS (games, canvas); no network except script CDNs.

## @functions (59)

Called as `@Name(args)`; bad arguments make the call evaluate to `null`. Grouped as in the package.

- **Lists (19):** `@Append(list, item)`, `@Prepend(list, item)`, `@Concat(list, more)`, `@Remove(list, field, value)`, `@RemoveAt(list, index)`, `@Update(list, field, value, setField, setValue)`, `@Toggle(list, item)`, `@Includes(list, item)`, `@Find(list, field, value)`, `@IndexOf(list, item)`, `@Take(list, n)`, `@Slice(list, start, end?)`, `@Unique(list)`, `@Reverse(list)`, `@Range(start, end, step?)`, `@Pick(list)`, `@Shuffle(list)`, `@Flatten(list)`, `@Chunk(list, size)`
- **Numbers (9):** `@Pow(base, exponent)`, `@Sqrt(number)`, `@Random(min, max, integer?)`, `@Clamp(number, min, max)`, `@Percent(part, total)`, `@Lerp(a, b, t)`, `@Allocate(total, weights, decimals?)`, `@Payment(principal, rate, periods)`, `@Convert(value, from, to)`
- **Text (12):** `@Format(value, kind?, decimals?, currency?)`, `@Join(list, sep?, field?)`, `@Plural(n, word, plural?)`, `@Pad(value, length, char?)`, `@Upper(text)`, `@Lower(text)`, `@Trim(text)`, `@Capitalize(text)`, `@Split(text, sep?)`, `@Replace(text, find, replacement)`, `@Duration(seconds, style?)`, `@Default(value?, fallback)`
- **Colors (1):** `@MixColor(from, to, t)`
- **Dates (8):** `@Now()`, `@FormatDate(date, style?)`, `@AddDays(date, days)`, `@DaysBetween(from, to)`, `@Today()`, `@AddMonths(date, months)`, `@MonthsBetween(from, to)`, `@StartOf(date, unit)`
- **Data (10):** `@GroupBy(rows, key, field?, agg?)`, `@Pivot(rows, rowKey, colKey, field?, agg?)`, `@Top(rows, field, n, direction?)`, `@Between(rows, field, min?, max?)`, `@Bucket(rows, dateField, unit, field?, agg?)`, `@Cumulative(rows, field)`, `@MovingAvg(rows, field, window)`, `@Change(current, previous)`, `@Histogram(values, bins, min?, max?)`, `@Stats(values)`

`@Random`, `@Pick`, `@Shuffle`, `@Now` and `@Today` are not pure: call them inside `@Set`.

## Prompt options

Exported from the package root for `generateSystemPrompt({ library, promptOptions })`.

- `promptOptions` - the `PromptOptions` object the system prompt is built from: `{ bindings: true, additionalRules, examples }`.
- `additionalRules` - a list of generation-rule strings: compose like a page, spacing tiers, Image URLs, compact cards, answer with a working tool, assume missing details, `@ToAssistant` only for what the page cannot compute, `$variable` defaults are literals, edit lists with `@Append`/`@Remove`/`@Update`, derive rows with `@Each`, pure randomness inside `@Set`, pick the medium, draw with `Svg`, format with `@Format`/`@Plural`/`@FormatDate`, dates from `@Today()`, carry `$variable` names over from an earlier answer, guard number inputs with `@Default`/`@Clamp`.
- `examples` - three example programs as strings: a guest stepper with a shopping list, a composed trip answer, and step-by-step drawings driven by `$step`.

## Other root exports

`library` (the `createLibrary` result keyed on `Col`), `componentGroups` (the six groups with their
notes), `intelligentComponents` (the component definitions, without a library), `ThemeProvider`
plus the `Theme` / `IntelligentTheme` / `ThemeProviderProps` types.
