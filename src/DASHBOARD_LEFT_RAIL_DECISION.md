# Dashboard Left Rail — Design Decision (OPEN)

Status: **open, nothing implemented.**
Recorded: 2026-12-14. Raised while investigating the logged-in home dashboard.
Related: `NAVIGATION_WIREFRAME.md` (menus only — does not cover this rail),
`NAVIGATION_WIREFRAME_ISSUES.md` (nav menu issues).

This is a decision note, not a spec. No code was changed when it was written.

---

## The intent

The logged-in home dashboard is a LinkedIn-style three-column shell. The shell's
own header comment states the split: center = composer + prompts + filterable
stream; right rail = picks, jobs, orgs; **left rail = the profile**.

The left rail was modeled on LinkedIn's profile summary: identity, three headline
numbers, then shortcuts. Sticky behavior is part of that pattern — the card holds
position while the feed scrolls.

Two follow-ups were already on the open list before this note:
- fix sticky left-sidebar navigation on the dashboard
- add event and suggested-connection cards to the left sidebar

Neither is a new idea. Both were decided and never built.

## Why it looks half-finished today

The three numbers in the rail — Views, Posts, Network — are read from
`view_count`, `post_count` and `connection_count` on the member profile.
**Those fields do not exist on member records.** Only organizations, gigs,
vendor services, technology products and articles carry a `view_count`.
Nothing in the app records member profile views at all.

The result is silent: the card renders zeros rather than failing.

## The decision

**Views is the only number with no source. Posts and Network can be computed
from records that already exist.**

Available today:
- **Network** — `Connection` records with `status: accepted`, where the member is
  `requester_email` or `recipient_email`. Entity exists and is in use.
- **Posts** — `MemberPost` records where `author_email` is the member and
  `status` is `published`. Entity exists.

Not available:
- **Views** — nothing tracks member profile views. Options:
  1. Add a counter to the member profile, incremented when a profile is opened.
  2. Drop the Views stat and show two numbers.
  3. Replace Views with something already counted (endorsements, follows).

**Decision required before any code: which of these three.**

## Views — and what it depends on

Views is the only number on the card that cannot be computed from records we
already hold. It needs something new: a counter on the member profile, and an
increment each time a profile is opened. Until that exists, the stat can only
ever read zero.

The other unbacked number on the list is **the public profile page's
"0 connections."** It is a different number with a different fix, and the two
must not be conflated:

| Number | Where it is shown | Source | Needs new tracking? |
|---|---|---|---|
| Network | rail card | `Connection` records, `status: accepted`, either side | No |
| Posts | rail card | `MemberPost`, author is the member, `status: published` | No |
| Connections | public profile page | the same accepted `Connection` records, counted for that member | No |
| Views | rail card | nothing records member profile views | **Yes** |

The dependency is one of consistency, not shared data. The rail card and the
profile page describe the same member to the same person, so their numbers have
to agree, and whichever way Views is decided it should be decided once for both
surfaces.

Two consequences worth keeping straight:
- Fixing the profile page's connection count did **not** require a view
  counter, and was done on its own (2026-12-14). The page now counts accepted
  connections for the profile's owner through `getMemberConnectionCount`; the
  relationship check is still there, but only decides what the viewer may see.
- Adding a view counter will **not** change that count. Views remains the only
  open number on this list.

If Views is dropped from the card, nothing else on this list is blocked.

## Also outstanding in this area

- **No events card in either rail.** The feed center already renders events with
  RSVP; the public home page's events column is the pattern to mirror.
- **Suggested connections cannot reach members.** The card sits on the public
  home page *below* the point where signed-in visitors are diverted to the
  dashboard, and it hides itself when there is no member profile — so it renders
  for nobody today. It was meant for the member experience. A 260px rail needs a
  compact variant, not a move.
- **Sticky needs an overflow rule.** A rail taller than the viewport must scroll
  inside itself or it clips. The site header is 64px tall and sticky, so the rail
  has to clear it. The codebase already uses `lg:sticky lg:top-24` elsewhere;
  that pattern is the reference.

## Not in scope of this note

- The public launch gate. Deliberately left alone; it is a separate decision.
- Any redesign of the dashboard's center column or right rail.
