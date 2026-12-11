# FixLoop — hackathon submission

## Elevator pitch

I’m building FixLoop to match customer feedback with related Jira issues, explain each match, and let a person approve the link—helping teams spot recurring problems and avoid duplicate work.

## About the project

### Inspiration

I wanted to make it easier for a support team to notice when a new customer report may relate to work engineering has already seen.

### What it does

FixLoop ranks related reports using shared words and synonyms, shows the evidence, and prepares an engineering handoff and customer-update draft for review. A person decides whether any suggested relationship is real.

### How I built it

I built a responsive JavaScript and Vite demo with synthetic checkout reports and an Atlassian Forge Jira issue panel. The Forge app is deployed, installed, and tested in Jira: it searches for Bugs using the current report's keywords, compares summaries and descriptions, and creates a Jira link only after a person approves it. Vercel hosts the public demo. Public requests use a local handoff draft; optional Groq drafting and Supabase persistence require an authenticated Forge server call and configured credentials.

### Challenges we ran into

As a solo builder, I had to keep the scope small and make sure a similarity score did not sound like proof. I designed the demo to show shared terms and keep the final choice with a person.

### Accomplishments that we're proud of

The demo runs without API keys, explains its matches, shows description evidence, and creates a handoff draft that a person can copy and review. The Forge panel has also been installed and exercised on a Jira test site.

### What we learned

AI suggestions are more useful when people can see the evidence, understand the limits, and stay in control.

### What's next for FixLoop

Ask two or three support practitioners to try FixLoop, collect their honest feedback, and use it to evaluate matching quality before making impact claims.

## Built with

JavaScript, Vite, CSS, Atlassian Forge, Jira, Vercel, Groq, Supabase, FirstPrompt.build, Canva

## Try it out

- **Live demo:** https://fixloop-nine.vercel.app
- **Source code:** https://github.com/Gayna754/fixloop
- **Pitch deck:** https://www.canva.com/design/DAHdXASJeps/dxZCqS8IZWprTBXSi_y4-Q/edit

## Demo notes

Use the synthetic sample report. Edit it, refresh the matches, inspect the shared signals and description snippets, add a candidate for review, and prepare/copy the handoff. Edited sample reports are matched on the text you enter; the original sample description is included only while using the unchanged sample. Scores are text-overlap ranking signals, not probabilities or verified duplicates. The live Jira app requires a Jira installation; Groq drafts and Supabase persistence require optional credentials and a shared server token. Do not use real customer data or claim measured time savings.
