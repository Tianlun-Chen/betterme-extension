# BetterMe 2.0 design rationale

BetterMe gives university students control over three moments: what to keep after reflection, what to see when returning, and when to be prompted. The concepts below are design hypotheses grounded in the pitch’s conceptual Value Sensitive Design investigation. They have not been validated by participant research for this build.

## Reflection and privacy

A full note may help future reflection, but retention can make a person less comfortable writing it. Reflect & Release puts the choice after the person has reflected. The implementation builds a new storage record for the chosen outcome. Mood-only records skip note and context entirely, and release creates no record. Drafts remain in React state with browser spellcheck and form autocomplete disabled for note fields. A mood-only record carries a date and can keep the sensitive flag, which preserves the user’s visibility boundary.

## Self-awareness and emotional safety

Calendar visibility lets users choose between readable mood details, a neutral presence marker, and a date-only calendar. The Sensitive flag overrides detailed display and excludes the entry from Insights. Journal reveal is explicit and local to the current page. The Private Calendar setting controls presentation. People sharing an unlocked Chrome profile still need to consider who can open Journal or export data.

Insights reports frequencies over a named time window. The denominator is the count of eligible moods, and the five category counts remain readable as text. Selective saving and flagging shape this sample, so it represents recorded choices rather than someone’s emotional health.

## Pace and autonomy

Reminders default off. Students select a local time and grant notification permission when enabling reminders. Quiet mode pauses reminders without losing the selected time, and Daily Rhythm makes the next planned time visible. Notification text contains no reflection details. The app uses no streaks or engagement scores.

## Visual and interaction decisions

Warm cream cards, muted botanical greens, serif headings, and a botanical specimen layout establish a print-editorial identity. Emotional Bloom is an original CSS composition. Its petal count, shape and color respond to the chosen mood. Text labels and native radio controls convey the same choices, with a visible keyboard focus state and a reduced-motion treatment. The popup stacks the same Today flow used in the dashboard. The interaction and hierarchy review drew on the installed Apple Design guidance for accessibility, layout, typography, color, motion and button roles, translated to browser controls.

## Evaluation questions

Observe whether students can predict which fields each retention choice would keep, distinguish visibility from deletion, and recover the desired disclosure level while sharing a screen. A separate study can compare notification preferences across class and exam schedules. These are proposed evaluation questions and do not represent findings or novelty claims.
