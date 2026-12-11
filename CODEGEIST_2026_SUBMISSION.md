# FixLoop — Codegeist 2026 submission draft

## Category

**Apps for Software Teams** — Jira issue triage for support and engineering teams.

## Short description

FixLoop uses Jira issue context to surface related bugs, explain the shared signals, and let an agent decide whether to link the work. It prepares an engineering handoff for review.

## About the project

### Inspiration

Support teams can spend time searching for a bug that engineering may already be investigating. I wanted to make useful Jira context easier to find while keeping the support agent in control.

### What it does

Inside a Jira issue, FixLoop searches recent open bugs from the same project and ranks them against the current issue summary using visible word and synonym matches. The agent can inspect the evidence, choose a related issue, and create a Jira **Relates** link. FixLoop can also prepare a human-reviewed engineering handoff and customer update.

### How I built it

The app uses Atlassian Forge: a Jira issue panel calls a Forge resolver, which reads and searches Jira issues with the signed-in user’s permissions. A Vite and JavaScript interface explains matches. The sample web demo is hosted on Vercel; optional Groq and Supabase services are separate and need credentials. Forge is the Atlassian integration and is required for the judge-installable version.

### Challenges we ran into

The main challenge was making text similarity useful without presenting it as proof that two issues share a root cause. FixLoop shows shared terms, describes scores as ranking signals, and requires the agent to choose before creating a Jira link.

### Accomplishments that we're proud of

The project has a Forge Jira issue-panel module, a resolver that searches Jira issues, same-project link checks, duplicate-link checks, and a working public sample demo. The Forge app still needs registration, deployment, test-site installation, and a public installation link before it is ready for Codegeist judging.

### What we learned

Jira context is most useful when it appears beside the issue being worked on. Explainable signals and a human approval step make suggestions easier to review.

### What's next for FixLoop

Register and deploy the Forge app, test it in a Jira development site, make it installable for judges, then record a short end-to-end demonstration.

## Technology requirement

FixLoop is built with Atlassian Forge and integrates with Jira through the `jira:issuePanel` module and Forge resolver. The web demo alone is not the qualifying app; judges must be able to install and test the Forge app.

## Built with

Atlassian Forge, Jira, JavaScript, Vite, Vercel, Groq (optional), Supabase (optional)

## Try it out

- **Sample web demo:** https://fixloop-nine.vercel.app
- **Source code:** https://github.com/Gayna754/fixloop
- **Pitch deck:** https://www.canva.com/design/DAHdXASJeps/dxZCqS8IZWprTBXSi_y4-Q/edit
- **Forge installation link:** Pending registration, production deployment, and sharing setup.
- **Required public demo video:** Pending; Codegeist rules require a public YouTube video under five minutes.

## Judge test instructions

After Forge sharing is enabled, install FixLoop from the installation link onto a Jira development site. Open a Jira issue in the new issue view and select the FixLoop panel. Review the candidate bugs and shared signals, choose one related issue, and approve the Jira link. Use synthetic test issues and a site where the installer has permission to edit issue links.

## Submission checklist

- [ ] Register the app in Forge and replace the placeholder app ID in `manifest.yml`.
- [ ] Run Forge lint and deploy to the production environment.
- [ ] Install and verify the app in a Jira development site.
- [ ] Enable Forge sharing and create an installation link for judges.
- [ ] Record an end-to-end video under five minutes and make it public on YouTube.
- [ ] Provide the category, technology explanation, install link, and judge instructions in Devpost.
