# FixLoop — Canva pitch deck brief

Create a 5-slide, 16:9 deck in a clear product-demo style. Use deep navy, mint green, warm white, high-contrast text, and simple ticket-link diagrams. Avoid stock photos and invented impact statistics.

## Slide 1 — FixLoop

**Headline:** Close the loop. Keep people in it.
**Subhead:** Turn related customer reports into a human-reviewed engineering handoff.
**Visual:** Three small support-report cards converge into one engineering issue, then flow back as a customer update. Mark the review step with a person icon.

## Slide 2 — The gap

**Headline:** Customer context gets scattered between teams.
**Copy:** Similar reports can be investigated separately. Support may not know what engineering already sees, and customers may have to repeat details.
**Visual:** Two duplicate-looking report cards in separate lanes, with a broken handoff between support and engineering.
**Presenter note:** This is the problem we designed for; we have not yet measured its frequency or cost.

## Slide 3 — How FixLoop helps

**Headline:** Find the signal. Let a human make the call.
**Copy:** FixLoop ranks similar reports, shows shared terms, lets support select real connections, and prepares a reviewable engineering handoff.
**Visual:** Report → evidence cards → agent review → handoff draft.
**Callout:** The match score is a text-overlap signal, not a duplicate probability.

## Slide 4 — Live demo

**Headline:** From one report to a clearer next step.
**Three beats:**

1. Edit the sample report and refresh candidate matches.
2. Inspect the shared signals; add one related item for review.
3. Draft and copy the engineering handoff and customer update.

**Demo link:** [fixloop-nine.vercel.app](https://fixloop-nine.vercel.app)
**Visual:** Use screenshots from the running app after opening the live demo. Keep all ticket data synthetic.

## Slide 5 — Trust, tools, next step

**Headline:** Useful AI, with a human still in control.
**Copy:** Groq can draft structured language; Supabase can store approved links; Vercel hosts the demo. FirstPrompt helped shape the safety prompt, and Canva presents the story. The sample mode works without API keys.
**Guardrails:** No automatic issue creation. No automatic customer messages. Review every AI suggestion.
**Next:** Connect a sandbox Jira site, ask support agents to try the workflow, and measure triage time before making impact claims.

## 60-second presenter script

“A customer reports that checkout keeps loading after a discount code. Support often has to search old tickets and ask engineering whether this is already known. FixLoop ranks related reports and shows the shared terms behind each suggestion. I can edit the report, review the signals, and choose which ticket is actually related. Then FixLoop prepares an engineering checklist and a customer update for a person to review. Groq is optional for the draft; Supabase can persist approved links. The demo uses synthetic tickets, and the score is a ranking signal—not proof. The next step is to test the workflow with a sandbox Jira site and real support feedback.”

## Canva design notes

- Use one strong headline per slide, at least 28 pt for body copy, and ample whitespace.
- Use mint only for actions, matches, and the human-review checkpoint.
- Add a small footer on the demo slide: “Synthetic sample data · AI suggestions require review.”
- Do not add fabricated time savings, accuracy percentages, users, or customer logos.
