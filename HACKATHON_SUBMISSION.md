# FixLoop — hackathon submission draft

## Tagline

Close the loop. Keep people in it.

## Short description

FixLoop helps support teams spot related customer reports, review the evidence, and prepare a clear engineering handoff with a customer update draft.

## About the project

### Inspiration

When a customer reports a problem, support may not know whether engineering has seen a similar report before. Teams can spend time searching across tickets, customers may have to repeat details, and the handoff can lose important context. I wanted to build a small tool that helps teams connect those signals while leaving the important decisions to people.

### What it does

FixLoop ranks candidate reports using shared words and product synonyms, then shows the signals behind each match. A support agent can choose which items to link and prepare an engineering summary, evidence notes, reproduction checks, and a customer update draft. AI output is presented as a draft for review, never as a verdict or an automatically sent message.

The public demo uses synthetic checkout reports and works without credentials. The Jira Forge scaffold reads issues in a project and creates a Jira **Relates** link after an agent chooses **Link in Jira**. Optional Groq and Supabase services need their server-side environment variables before those cloud features are active.

### How I built it

The standalone demo uses Vite and JavaScript. It ranks similar report summaries with a deterministic lexical and synonym-based score, and explains shared signals so the score is inspectable. A Vercel server function can call Groq for a structured handoff draft; the API key stays server-side, and the request contains short summaries after simple pattern-based redaction. Supabase can store approved issue-key links and aggregate triage counts. The Forge scaffold reads the current Jira issue, searches open bugs in the same project, verifies the selected issue, and creates a real Jira relationship using the user's permissions.

I used FirstPrompt's free prompt-design lesson to make the AI task specific about where it runs, what it returns, and why its safety limits matter. Canva is used for the pitch deck; the deck brief and speaking script are in [`CANVA_PITCH_BRIEF.md`](CANVA_PITCH_BRIEF.md).

### Challenges

The hardest design choice was making AI useful without making it sound certain. Text similarity can surface a candidate but cannot prove two issues share a root cause. I addressed this by showing shared terms, calling scores ranking signals, and requiring an explicit human selection before linking. Another challenge was keeping the project usable when keys are missing, so the local demo has a clear fallback instead of failing at setup.

### Accomplishments

- Built a live, responsive demo that works without API keys.
- Made the matching evidence visible and the report editable during a demo.
- Added a structured, human-reviewed handoff and copy action.
- Implemented optional, server-side Groq and Supabase integrations.
- Added a Forge path for user-approved Jira links, with same-project validation.
- Documented privacy boundaries and avoided invented impact claims.

### What I learned

An AI feature is more trustworthy when people can see what evidence it used and when the interface makes uncertainty clear. I also learned to design the fallback path first: a hackathon demo should still tell a coherent story even when external keys or a test Jira site are not available.

### What's next for FixLoop

The next step is to install the Forge app on a sandbox Jira site, configure the optional provider keys, and ask support agents to try the workflow. I would measure triage time and ask whether the handoff contains enough context before claiming any real-world impact.

## Built with

Atlassian Forge, Jira, JavaScript, Vite, Groq, Supabase, Vercel, FirstPrompt.build, Canva, responsible AI, customer support

## Try it out

- **Live demo:** https://fixloop-nine.vercel.app
- **Source code:** https://github.com/Gayna754/fixloop
- **Pitch deck brief and 60-second script:** [`CANVA_PITCH_BRIEF.md`](CANVA_PITCH_BRIEF.md)

## Demo notes

Use the synthetic report in the public demo. Show the editable report, the shared match signals, a manually selected match, and the copied handoff. If Groq or Supabase keys are not configured, say that the local fallback is active. Do not use real customer data or claim measured time savings.
