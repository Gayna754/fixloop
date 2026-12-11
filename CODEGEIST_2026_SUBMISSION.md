# FixLoop — Codegeist 2026 submission draft

## Category

**Apps for Software Teams** — Jira issue triage and support-to-engineering handoffs.

## Short description

FixLoop finds related Jira bugs across projects, explains the matching signals, and helps support teams create human-approved links and handoffs.

## About the project

### Inspiration

Support teams often have to search manually for an engineering issue that already explains a customer report. I built FixLoop to make relevant Jira context easier to find while keeping people in charge of decisions.

### What it does

FixLoop adds a panel to Jira issues. It extracts keywords from the current issue's summary and description, searches for open Bugs the signed-in user can access across projects, and ranks candidates using both summaries and descriptions. The panel shows shared terms and a description excerpt so a person can inspect the evidence before choosing whether to create a Jira **Relates** link. The app can also prepare a concise engineering handoff and customer update for review.

### How I built it

The Jira app is built on Atlassian Forge. A Forge resolver reads the current issue, performs a keyword-filtered Jira full-text search with the user's permissions, and returns descriptions for client-side ranking. The panel creates a link only after the user selects **Link in Jira**. The interface is JavaScript and Vite. The Vercel demo uses synthetic sample reports; Groq and Supabase are optional services and are not required for the basic demo.

### Challenges we ran into

Similarity is useful for finding candidates, but it cannot prove two reports share a cause. FixLoop therefore shows its matching signals, labels the score as a ranking aid, and leaves link creation and message review to a person. Another challenge was integrating the panel with real Jira permissions and keeping the public web demo useful without API keys.

### Accomplishments that we're proud of

FixLoop is registered as a Forge app, deployed to Jira, and tested on a Jira issue. It searches across projects and successfully created a user-approved **Relates** link during testing. The public web demo, source repository, privacy notice, and judge installation link are available.

### What we learned

Putting recommendations beside the Jira issue reduces context switching. Clear evidence, conservative language, and an explicit approval step make an AI-assisted workflow easier to trust.

### What's next for FixLoop

Next, I would ask two or three support practitioners to try the workflow, gather their feedback, and refine the matching before measuring whether cross-project suggestions save time.

## Technology requirement

FixLoop is an Atlassian Forge app integrated with Jira through a `jira:issuePanel` module and Forge resolver. The Jira panel is the judge-installable product; the Vercel page is a separate public sample demo.

## Built with

Atlassian Forge, Jira, JavaScript, Vite, Vercel, Groq (optional), Supabase (optional), Canva

## Try it out

- **Jira installation link (Jira site admin):** use the generated installation link from the [Atlassian distribution page](https://developer.atlassian.com/console/myapps/8bfec36f-5d53-464f-89d9-305c600018cf/manage/distribution). The link is signed and may need to be regenerated if it expires.
- **Public sample demo:** https://fixloop-nine.vercel.app/
- **Source code:** https://github.com/Gayna754/fixloop
- **Pitch deck:** https://www.canva.com/design/DAHdXASJeps/dxZCqS8IZWprTBXSi_y4-Q/edit
- **Privacy notice:** https://raw.githubusercontent.com/Gayna754/fixloop/main/PRIVACY.md
- **Demo video:** Not yet publicly hosted. Codegeist requires a public YouTube video under five minutes; the video still needs to be recorded and published.

## Judge test instructions

1. A Jira site admin opens the Forge installation link and installs FixLoop on a Jira site.
2. Open a Jira issue with a few sentences of synthetic report text, then open the **FixLoop** issue panel.
3. Review the cross-project Bug suggestions and the visible shared signals. Scores rank text similarity; they are not duplicate probabilities.
4. Select an appropriate candidate and click **Link in Jira** to create a Jira **Relates** link. The app uses the installing user's Jira permissions.
5. Choose the handoff action to prepare a draft, then review it before sharing.

The Forge app needs Jira permissions `read:jira-work` and `write:jira-work`. The optional handoff service sends the issue key, a short summary, and selected candidate summaries to the FixLoop Vercel endpoint. Use synthetic information when demonstrating the app.

## Submission readiness

- [x] Forge app registered and Jira issue panel deployed.
- [x] Installed and tested on a Jira site; verified a real user-approved issue link.
- [x] Sharing with anyone enabled and Jira installation link generated.
- [x] Public demo, source repository, pitch deck, and privacy notice linked.
- [ ] Verify production environment is on the latest tested version and reinstall/upgrade the judge site if required.
- [ ] Record and publish the required public YouTube demo under five minutes.
- [ ] Enter these details and links in the Codegeist Devpost form and submit before the deadline.
