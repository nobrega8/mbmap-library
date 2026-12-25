# Low-poly 3D models of meters

**Status: pilot.** The device page draws the model of a map that has one (first:
`site/models3d/lovato-electric/dcrg8.mb3d.json`). Nothing checks the files yet.

A map may have a small 3D model of its meter. The device page shows it, so that
a reader can tell at a glance whether this is the equipment in front of them.
A model is a sketch for recognition, not a drawing to build from.

## The file

A model is a text file that describes simple solids. There is no binary mesh in
the repository: it can be read in a pull request, and a change shows as a diff.

Models belong to the site, outside `maps/`. Each file takes the name of the
map it belongs to:

```text
maps/<vendor>/<name>.mbmap.json
site/models3d/<vendor>/<name>.mb3d.json
```

The name is the only link between the two. A map without a model is complete;
a model without a map is an error.

```json
{
  "mb3d": 1,
  "size": [90, 95, 70],
  "credit": "Jane Doe",
  "source": "Dimension drawing of the installation sheet: title and URL",
  "parts": [
    {"name": "body",     "box": [90, 95, 60], "at": [0, 0, 30],     "color": "case"},
    {"name": "front",    "box": [90, 45, 10], "at": [0, 0, 65],     "color": "case"},
    {"name": "display",  "box": [50, 28, 1],  "at": [-8, 4, 70.5],  "color": "screen"},
    {"name": "button",   "cylinder": [4, 2],  "at": [30, -8, 71],   "color": "control"},
    {"name": "terminal", "box": [12, 10, 14], "at": [-36, 42, 30],  "color": "metal",
     "repeat": {"count": 5, "step": [18, 0, 0]}}
  ]
}
```

The numbers above only show the syntax. They are not the dimensions of any meter.

| Key | Meaning |
|---|---|
| `mb3d` | Format version, `1` |
| `size` | Width, height and depth of the whole meter, in millimetres |
| `credit` | Who made the model |
| `source` | Where the dimensions come from |
| `tilt` | Optional: how far the top tips towards the reader at first, in radians (0.22) |
| `parts` | The solids, at most 40 (a repeated part counts once) |

## Coordinates

Millimetres. The origin is the centre of the back face, `x` points right, `y` up, `z` out of the front, towards
the reader. `at` is the **centre** of a part.

## Parts

| Key | Meaning |
|---|---|
| `name` | `body`, `front`, `display`, `button`, `led`, `terminal`, `port`, `clip` or `detail` |
| `box` | `[width, height, depth]` |
| `radius` | Optional, on a box: rounds its four corners as seen from the front |
| `cylinder` | `[radius, length]`, along `z`; drawn with 12 sides |
| `axis` | `"y"` stands a cylinder upright, `"x"` lays it sideways |
| `at` | Centre, `[x, y, z]` |
| `color` | One of the names below |
| `repeat` | `{"count": n, "step": [x, y, z]}` |

Only boxes (sharp or with rounded corners) and cylinders. A shape that needs more is left out: the outline, the
position of the display and the terminals are what people recognise.

## Colours

A part names a role, never a colour value, so the site can match its light and
dark themes.

| Name | Used for |
|---|---|
| `case` | Light housing |
| `case-dark` | Dark housing and bezels |
| `screen` | Display |
| `lcd-green` | Green display |
| `metal` | Terminals and screws |
| `control` | Buttons |
| `signal` | LEDs |
| `accent` | A coloured band, marking or keypad that makes the meter recognisable |
| `marking` | A blue band or tag |
| `connector` | Green terminal blocks |
| `board` | Bare circuit boards |
| `highlight` | Yellow keys and stripes |
| `led-display` | The dark window of a LED display |

## What a model must not have

- No logos, brand names or lettering.
- No geometry converted from a manufacturer's CAD file. Model it yourself from
  the published dimensions.
- No photographs or textures.

Like the maps, a model is public domain (CC0 1.0). Credit goes in the file, in
`credit`.

## On the site

- A device page with a model shows it beside the name; a page without one looks
  as it does today.
- It turns slowly on its own, and not at all for a reader who asks for reduced
  motion. It can be turned by dragging or with the arrow keys, and carries on
  when let go; the space bar stops and restarts it.
- The text alternative names the device. Nothing is said only by the model.
- The page is usable before the model is drawn: the drawing code loads after
  the content, only on pages that have a model.
- Without JavaScript or WebGL the space is not reserved.

## Open questions

- A model shared by several maps of one family: copy the file, or let a file
  point to another?
- Should the catalogue show a still image of each model?
- Accept `.glb` from Blender as well? It allows curves, but it cannot be
  reviewed as a diff and needs a size limit of its own.
