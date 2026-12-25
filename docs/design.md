# Interface design

The aim is an app that feels known on the first visit. Layout and behaviour borrow conventions
from products people already use; color, type and the ice pop make it ours.

## What we took, and from where

| Source              | Principle                                                                                                                         | What it decided here                                                                                                  |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| GitHub Primer       | Text forms save on submit; toggles and segmented controls save at once, with an inline message instead of a toast                 | Settings: name and password have buttons, appearance and sharing apply immediately and say "Saved" beside the control |
| GitHub Primer       | Short persistent labels, errors that say how to fix the field, focus moves to the first invalid field, no disabled submit buttons | Every form. Buttons stay enabled and explain what is missing                                                          |
| GitHub Primer       | An empty state has a title, one line of help and one main action                                                                  | First run, no results and no keys each get their own copy and action                                                  |
| Linear              | "Don't compete for attention you haven't earned" and "Structure should be felt not seen"                                          | Sidebar is dimmer than the content, lines are soft, icons are small, lists use rows and not cards                     |
| Material 3 (Gemini) | Navigation changes with the window: bar at the bottom on small screens, a side panel on large ones                                | Four destinations in a bottom bar under 760px, the same four in the sidebar above it                                  |
| Gemini              | In the app, motion guides rather than decorates                                                                                   | The ice pop melts or refreezes when a check finishes. Off with reduced motion                                         |
| Claude              | Account and settings live in one menu at the foot of the sidebar; light, dark or match system                                     | Account menu holds theme, settings and sign out                                                                       |
| Stripe              | Overview, then list, then detail, each with its own URL; one main action in the page header                                       | Overview, Records, record page. Filters and search live in the URL, so views can be bookmarked                        |

The Claude and Linear command-menu conventions (Ctrl or Cmd K, arrow keys, Enter) are followed from
general familiarity, not from a published guideline.

## Our own decisions

- **The ice pop always shows real data.** The first bytes of the fingerprint set its layers and flavors. In
  lists it is a quick visual ID; on a check it melts or matches. Two files could look alike, so the answer
  always comes from comparing fingerprints, and the words always say it too.
- **The landing page plays, the app stays calm.** Throwable pops, drips and scroll motion live on the landing
  page. The app keeps the colors and the wobble on buttons, and nothing else moves by itself.
- **Reduced motion turns all of it off**, including the pile, which then rests where it is drawn.
- **Plain words.** See the word list in `brand.md`.
- **Test networks are labelled** on every record and shared page, because a test record is not evidence.
- **Privacy is stated at the point of worry**, next to the file picker: the file stays on the device.
- **Preferences are cookies**, so the server renders the right theme and there is no flash.
- **Single-key shortcuts can be turned off** in Settings (WCAG 2.1.4).
- **Phone first where it counts:** checking a file and reading a shared proof are single-column tasks
  with 44px targets.

## Sources

- Primer: [saving](https://primer.style/product/ui-patterns/saving/), [forms](https://primer.style/product/ui-patterns/forms/), [empty states](https://primer.style/product/ui-patterns/empty-states/)
- Linear: [Behind the latest design refresh](https://linear.app/now/behind-the-latest-design-refresh)
- Google: [Gemini visual design](https://design.google/library/gemini-ai-visual-design), [adaptive navigation](https://developer.android.com/develop/adaptive-apps/guides/build-adaptive-navigation)
- Stripe: [Design your app](https://docs.stripe.com/stripe-apps/design)
- Claude: [Appearance settings](https://support.claude.com/en/articles/8887527-customizing-your-appearance-settings)
