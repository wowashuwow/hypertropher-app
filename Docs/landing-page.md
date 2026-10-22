# Landing page (as-built)

**Source of truth for live UI:** `components/landing-page.tsx`  
**Spec archive:** `Docs/landing-page-spec-final.yaml`

## Routes

| URL | Purpose |
|-----|---------|
| `/` | Marketing page (`LandingRedirect` → `LandingPage` when logged out). Local `className="dark"` wrapper is now redundant — app is globally dark (Stage 13). |
| `/app` | Discover feed (was root `/` before Stage 12) |
| `/?preview=landing` | Preview landing while logged in (local QA) |

## Redirects (`components/landing-redirect.tsx`)

| Session | `/` behavior |
|---------|----------------|
| Logged out | Show landing |
| Logged in, no city | → `/complete-profile` |
| Logged in, profile complete | → `/app` |

## CTAs

- Primary: Request invite → LinkedIn (`INVITE_LINKEDIN_URL` in `lib/constants.ts`)
- Secondary hero button: Browse dishes → `/app`, with “No invite needed to browse.”
- Signup link: “Already have an invite code? → Sign up.” → `/signup`; white,
  semibold and underlined in both hero and final CTA, per user direction.

## Sections (as-built June 2026)

| Section | Notes |
|---------|-------|
| Hero | Original “INVITE ONLY” label, headline and database subtext; red invite and white Browse buttons; separate signup link. Header Browse removed. |
| Pain grid | "Sound familiar?" — 4 cards |
| Goal statement | "Wherever we are in the world, we lifters should always know what to eat. For every budget." |
| Value columns | Search / No scams / Help others (includes "No photo needed. Add from memory.") |
| Who gets in | "Selective on purpose." — 3 criteria cards + invite trust card |
| Final CTA | LinkedIn template + CTA button + no-photo callout below button |
| Hypertrophy definition | "HYPERTROPHY." large display, pronunciation, clinical definition. `text-4xl` mobile. |

## Current hero copy (code checked 2026-10-22)

- **H1:** Find trusted high protein meals in your city.
- **Subhead:** Hypertropher is a community-built database of the best high protein meals available in your city - in restaurants and on food delivery apps.

Other sections follow `landing-page-spec-final.yaml` (pain grid, value columns, who gets in, final CTA + LinkedIn message template).

## Homepage improvement plan — 2026-10-22

**Status: Focused hero change implemented; pending user verification.**
**User correction:** Original eyebrow, subhead and invite helper restored. Header
Browse removed; hero Browse uses a solid white background and dark bold text.
The earlier copy/outlined-button proposals below are superseded by this direction.
Latest local mobile screenshot confirms the restored copy, no header duplicate,
white Browse button and no horizontal overflow.
Both signup links now read “Already have an invite code? → Sign up.” in white,
semibold, underlined text. Final pre-push checks: lint, TypeScript and production
build pass (same 11 lint warnings); 360px and 1440px screenshots inspected, no
horizontal overflow. Clicked Sign up into the email/invite form and Browse into
the loaded public Pune feed. Verified hidden sticky links stay out of tab order.
No form submissions or database writes were performed. User authorized push after
reviewing the local changes; this does not establish production deployment status.
The user requested minimal changes after reviewing this plan. Implemented only
the hero membership label, subhead, paired actions and helper text, mobile hero
spacing, and hidden-sticky-link focus/touch handling. The headline, visual tokens,
remaining sections, final CTA, metadata and routing are unchanged. Broader copy
suggestions and repeated-CTA redesign below remain deferred proposals.

**Agent checks (2026-10-22):** Local screenshots inspected at 360px, 390px and
1440px; no horizontal overflow; hero buttons are 48px high, stacked on phones and
adjacent on desktop. Clicked hero Browse: `/app` loaded 9 Pune dishes after its
loading state, with city selector visible. Verified invite URL/new-tab attributes,
signup href, described helpers, and hidden sticky links at tabIndex -1/restored
to 0 after scrolling. Programmatic focus and doubled-root-font desktop overflow
checks passed; this is not a full keyboard/screen-reader or browser-zoom audit.
Lint, TypeScript and production build pass; lint retains the same 11 existing warnings. No auth
submissions, database writes or signed-in redirect test was performed; redirect
code was untouched. User feedback and production/preview checks remain pending.

The as-built sections above describe existing behavior. The archived YAML is
decision history, not a replacement for current code: it contains older copy,
invite counts, theme and sticky-bar details. PRD technical sections also predate
email OTP and the restaurant schema; use its product goals, with current code and
Stage 12 decisions governing actual journeys.

### Goal and audience

The PRD's primary goal is a valuable, trusted, community-sourced database that
people actively use. Its North Star is the percentage of active users who have
added at least one dish. Recruiting members who contribute is therefore the
landing page's primary business objective. The visitor's goal is to find meals
worth ordering and decide whether this community is useful to them.

Primary audience: regular lifters who depend on restaurants/delivery apps and
have useful dishes to share. Visitors should quickly understand the product,
recognize themselves, inspect the public list, and see how to join and contribute.
Browsing is a useful route toward trust and membership, not an obligatory step
before requesting an invite. An existing code holder needs a direct signup route.
Returning signed-in users should continue straight to the app.

Success hierarchy: useful contributions and repeat usefulness → suitable new
members → qualified invite requests. Browse clicks are a supporting signal,
not the ultimate objective. Do not optimize invite clicks by concealing the
LinkedIn step or suggesting membership is open/automatic.

### Evidence and working hypothesis

- Stage 12 deliberately separates the explanatory landing `/` from public feed
  `/app`, with Request an Invite primary and Browse secondary. Preserve that.
- FEATURE-021 deliberately gives guests a city selector and a contribution path
  for empty cities. BUG-006 records a previous guest loading regression. Preserve
  guest access and check the destination, not just the landing button.
- Current hero says `INVITE ONLY`, but Browse is a muted text link grouped with
  the existing-code signup link. It does not explicitly explain that an invite
  is unnecessary to browse. This is an observed communication gap.
- The hypothesis is that a visible Browse button plus clear membership wording
  will reduce uncertainty while preserving contributor recruitment. There is no
  current user study or funnel evidence demonstrating a conversion loss or lift.

### Recommended scope and proposed copy

1. **Keep the benefit-led headline:** “Find trusted high-protein meals in your
   city.” Preserve its current type scale and green emphasis. This is a small
   punctuation refinement, not a new positioning concept.
2. **Replace the generic database subhead with audience + mechanism:**
   “Dishes added and rated by lifters who rely on restaurants and delivery apps.
   Find your next meal, then share your own discoveries.” This explains why the
   list is useful and makes contribution reciprocal rather than administrative.
3. **Clarify access near the hero actions:** “Browse without an invite.
   Membership is invite-only.” Retain the invite-only identity, but attach it to
   membership rather than implying that the whole site is inaccessible. Use this
   line in place of the isolated `INVITE ONLY` eyebrow, rather than adding another
   paragraph. Check wrapping and visual balance in the local preview.
4. **Two visible actions:** solid brand-red “Request an Invite” → existing
   LinkedIn URL; outlined “Browse dishes” → `/app`. Request stays primary and is
   first in reading/tab order. Desktop: adjacent; narrow mobile: stacked with
   comfortable touch targets. Associate “Message Ashutosh on LinkedIn. Opens in a
   new tab.” with the invite action only. Remove the duplicate muted Browse link
   from the hero once the button exists.
5. **Keep the existing-code route separate:** “Already have an invite code?”
   remains a quieter link below the main actions, going to `/signup`. Do not
   introduce a new login flow or signup requirement for guests.
6. **Make repeated actions consistent:** retain the header Browse link, give the
   final CTA the same primary/secondary distinction, and make Browse easy to tap
   in the existing mobile sticky bar. Use concise helper text at the hero rather
   than repeating every explanation in all locations.

These are the recommended draft words for review in context, not conversion
claims. Preserve the direct, lifter-oriented voice and the founder's selection
criteria. Do not adopt the tone or visual style of the research sites.

### Rest of the page

Keep the existing sequence: hero → audience qualifier → recognizable problems
→ mission/value → selective membership and contribution → final invite CTA →
Hypertrophy brand section. The existing pain, contribution and qualification
sections already serve the goal; a complete rewrite/reorder has no demonstrated
need. Photos optional and “You'll add dishes. Not just scroll.” remain useful.

Review adjacent copy for factual accuracy before implementation. “No more wasted
workouts,” “No more scams,” and “you know you're making gains” imply outcomes
that member ratings cannot establish. Proposed localized alternatives are
“Find meals worth ordering,” “Recommendations from other lifters,” and “See how
other lifters rated a dish before you order.” Show these edits in the same review;
retain the personality of the pain section rather than flattening the whole page.
Describe trust as member contributions/ratings and selective membership. Do not
imply measured macros, nutrition certification, guaranteed results, implemented
friend endorsements, universal city coverage, or a large user base.

No fabricated testimonials, stock-food hero, live counts, new proof gallery or
automatically embedded feed. Stage 12 explicitly excluded the screenshot/gallery;
the real `/app` is the available product demonstration. External guidance to show
examples does not override that decision. Avoid adding page weight/API calls just
to decorate this change. No design-skill installation or dependency is needed:
the project design system and existing components cover this scope.

### Implementation and verification steps

1. [ ] Capture current local page at 360px, 390px, 768px and desktop widths to
   establish the visual baseline. Confirm actual hero height/action visibility;
   code padding suggests it needs attention, but no new visual inspection has
   been performed during this planning pass.
2. [ ] Implement the proposed hero/action group in `components/landing-page.tsx`
   using existing Button/Link primitives and approved typography, colors, glow,
   content width and spacing. Adjust hero vertical spacing only as needed for the
   copy/actions to fit comfortably on representative phones; avoid rigid
   viewport-height requirements that break text zoom or short screens.
3. [ ] Align repeated CTAs and the small accuracy edits above. Preserve all
   routing/auth logic. Review `app/page.tsx` metadata for the same access distinction;
   proposed description: “High-protein dishes added and rated by lifters who rely
   on restaurants and delivery apps. Browse without an invite; join by invitation
   to contribute.” Do not promise new search ranking or conversion results.
4. [ ] Review default/hover/focus contrast, keyboard order, reduced motion, 200%
   text zoom and mobile safe areas. Measure actual colors instead of repeating
   archived contrast ratios. Target comfortable 44px action heights; WCAG 2.2's
   AA minimum target criterion is 24px with exceptions, not a universal 44px rule.
   Confirm the hidden sticky bar cannot receive focus while hidden; its current
   opacity/pointer-events/aria-hidden styling needs a keyboard check.
5. [ ] Verify guest `/` → Browse → real feed/city selection, invite link → exact
   existing LinkedIn destination/new-tab behavior, code link → signup, and
   signed-in/incomplete-profile redirects. Check empty-city messaging without
   changing its behavior. Do not submit LinkedIn messages or production signup
   forms as part of visual QA. Keep the already identified city-data repair a
   separate workstream; do not use that erroneous record as landing-page proof.
6. [ ] Run lint, TypeScript and build; compare desktop/mobile screenshots and
   verify no new assets, dependencies, backend calls or layout overflow. Record
   actual checks separately from user feedback. Update the as-built sections here
   once implemented; preserve the archived spec as history.
7. [ ] Seek brief feedback from 3–5 target users if available: after an initial
   look, ask what the app is, who contributes, whether they can browse without
   joining, how to request membership, and what they would do next. Use confusion
   to revise copy; this is qualitative validation, not statistical proof. Agent
   inspection cannot substitute for these participants.

Acceptance: a newcomer can identify the purpose and audience, find Browse and
Request Invite without hunting, understand the LinkedIn handoff, and distinguish
public access from membership. Existing members still reach the app as before.
No PostHog/A-B testing setup is required for this small-user phase; use direct
feedback and manually review subsequent member contributions. Manual observations
cannot establish visit-to-invite conversion without a visitor denominator.

### Research applied

- [NN/g: Homepage design principles](https://www.nngroup.com/articles/homepage-design-principles/)
  supports a clear purpose/value proposition and visible next actions. Here that
  means a specific lifter benefit, member-rating mechanism and two clear paths,
  while keeping the site's identity.
- [NN/g: Information scent](https://www.nngroup.com/articles/information-scent/)
  supports labels and context that predict destinations. Here Browse means the
  actual list; Request Invite explicitly means a LinkedIn conversation.
- [GOV.UK: Writing for user interfaces](https://www.gov.uk/service-manual/design/writing-for-user-interfaces)
  supports concise, familiar, scannable wording. Apply those usability principles,
  not government house style or aesthetics.
- [W3C: Target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
  supports usable action targets and spacing. Validate with the actual layout.
