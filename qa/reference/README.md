# Reference inspection

Inspected the [reference homepage](https://danielzanbaltazar.com/) and [individual case study](https://danielzanbaltazar.com/projects/skeloom) in Microsoft Edge using Playwright on December 11, 2026. Screenshots in this directory document the comparison only. They contain the reference owner's materials and belong outside the portfolio's public assets.

| Surface | Observations |
| --- | --- |
| Desktop hero | At 1440 px, the content begins 140 px from the viewport edge. A small circular author portrait introduces the left column. A large business-focused headline, brief supporting copy, checklist, proposal action and compact evidence row follow. A bordered, softly shadowed logo matrix fills the right column. |
| Navigation and spacing | The header puts the identity at left, four section links in the center and theme and proposal controls at right. A small underline indicates the active section. Large section gaps alternate with close alignment inside related groups. |
| Typography and color | The desktop heading uses a 700-weight system sans at roughly 70/73 px. The background is white, headline ink is near black, body copy is softer, borders are thin gray and yellow marks selected details. Dark mode reverses the canvas and primary button while preserving readable logo backgrounds. |
| Mobile | At 390 px, side margins are 24 px and the headline measures 40/42 px. Content stacks vertically, the theme control stays visible, and a compact menu replaces the desktop links. The assistant sits at lower right. |
| Project discovery | Category selection and a text search precede featured case studies, then a larger gallery. Cards expose an image, title, category, status and selected technical context. Featured entries link directly to their case studies. |
| Case studies | A return link, status and category frame the project name, concise overview and an external action. A ruled metadata row leads into a wide visual of the actual product. |
| Experience and technology | Roles and organizations are easy to scan. Technology entries are grouped by development area with recognizable small icons. |
| Contact and footer | The booking panel includes a month calendar, date-dependent times and contact fields. Its sibling inquiry tab collects project context. Footer links return to sections. The assistant opens from a floating control and offers common questions. |
| Motion | The hero headline reveals in stages on first load. Navigation selection, high-contrast buttons and the color-mode toggle provide small interaction cues. |

## Application to JGHT

Use the headline, evidence, project discovery and consultation sequence to organize the page. Retain the requested JGHT identity, blue accent, actual project descriptions and verified facts. Industry categories can occupy the role of the logo showcase while the portrait slot awaits John's photograph.

## Captures

- [Desktop, 1440 × 960](desktop.png)
- [Mobile, 390 × 844](mobile.png)
- [Dark mode](dark-theme.png)
- [Project filters and featured cases](projects.png)
- [Contact and booking calendar](contact.png)
- [Case study](case-study.png)

To repeat the capture with Edge installed, run `node qa/reference/capture.mjs` from the project root. The reference must be reachable over HTTPS.
