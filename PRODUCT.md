# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Primary: an integrator with a Modbus device in front of them who opens its page to look up registers: address, type, scale and connection parameters.

## Product Purpose
MBMap is a public registry of Modbus register maps. The site publishes every map in this repository as a page that can be read, searched and downloaded.

## Capabilities and Constraints
- Static Astro site with no backend, built from this repository.
- Pages are rendered in many languages from one view.
- Device page text such as the English map overview and guide links exists partly for search engines: it may be moved or collapsed but stays in the HTML.

## Brand Commitments
The site has the look of nobrega.me: flat panels over an ASCII terrain, a floating title bar, a status bar for a footer, IBM Plex Sans and JetBrains Mono. Text always sits on a panel, never straight on the terrain.

## Product Principles
- The register table is the reason a device page exists; everything else supports reading it.
- State how far a map can be trusted before someone writes to a live device.

## Accessibility & Inclusion
Small text reaches 4.5:1 contrast in both themes.
