# FixLoop

**Turn repeated customer reports into one clear, human-reviewed engineering handoff.**

FixLoop is a hackathon MVP for the gap between customer support and engineering. It ranks related reports, explains the shared words or product concepts, lets a support agent select the links, and prepares a handoff plus a customer update for a human to review.

**Live demo:** [fixloop-nine.vercel.app](https://fixloop-nine.vercel.app)
**Source:** [github.com/Gayna754/fixloop](https://github.com/Gayna754/fixloop)

## Try the demo

1. Open the live demo. It starts with synthetic checkout reports; no account or API key is needed.
2. Change the report summary and choose **Find related work**.
3. Inspect each shared signal and score. The score ranks text overlap; it is not a duplicate probability.
4. Add a candidate to the review set.
5. Choose **Prepare handoff draft**, then copy the result. Every link and message stays under human control.

The sample experience works without AI or database credentials. When those credentials are configured, the same controls call Groq and Supabase through the Vercel server function.

## The five-tool stack

| Tool | How FixLoop uses it |
| --- | --- |
| **FirstPrompt.build** | Its free [Anatomy of a prompt lesson](https://www.firstprompt.build/lesson/m2-first-prompt/anatomy) informed the handoff brief's location, output, and purpose. The prompt and safety checklist are in [`FIRSTPROMPT_WORKFLOW.md`](FIRSTPROMPT_WORKFLOW.md); FirstPrompt is not a runtime API. |
| **Groq** | Optionally drafts a structured, human-reviewed handoff using a server-side API key. The AI receives short, redacted summaries, not Jira issue keys or credentials. |
| **Supabase** | Optionally persists only agent-approved issue-key links and aggregate triage counts. Ticket descriptions are not stored. |
| **Vercel** | Hosts the live Vite demo and the `/api/triage` server function. |
| **Canva** | The [FixLoop judge deck](https://www.canva.com/design/DAHdXASJeps/dxZCqS8IZWprTBXSi_y4-Q/edit) is a 10-slide pitch. See [`CANVA_PITCH_BRIEF.md`](CANVA_PITCH_BRIEF.md) for the demo script. |

Atlassian Forge is the intended Jira app platform. It is a separate integration scaffold; the public Vercel demo does not need a Jira account.

## Run locally

Requires Node.js 20+ and npm.

```powershell
git clone https://github.com/Gayna754/fixloop.git
cd fixloop
npm install
npm run dev
```

Open the Vite URL shown in the terminal. The sample matching and local draft work without keys.

## Enable Groq and Supabase

Copy `.env.example` to `.env.local` for local serverless development, or add the values in Vercel **Project → Settings → Environment Variables**. Keep these keys server-side; never add a `VITE_` prefix or commit real keys.

```text
GROQ_API_KEY=your_server_side_key
GROQ_MODEL=openai/gpt-oss-20b
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_server_side_service_role_key
```

For Supabase, run [`supabase/schema.sql`](supabase/schema.sql) in the project SQL editor, then redeploy Vercel after setting the environment variables. The public browser never receives the service-role key. Review the provider's current plan and rate limits before using an API key; the local demo itself needs no paid service.

When configured:

- Groq runs only after the agent asks for a draft. The app redacts basic email, phone, and long-number patterns and sends summaries only. The AI output is structured, bounded, and marked for human review.
- Supabase receives a ticket-key pair only after the agent clicks **Add**. Triage telemetry stores an issue key, candidate count, and timestamp, not report text.
- If Groq or Supabase is missing or unavailable, FixLoop explains the fallback and keeps the local demo usable.

In the Jira panel, the agent's explicit **Link in Jira** click creates a real Jira **Relates** issue link. The panel verifies both issues belong to the same project first. The `write:jira-work` Forge scope is required for this action. The public Vercel sample stays in session-only mode unless Supabase is configured.

## Vercel deployment

The project includes `vercel.json` and a Vite build configuration. Import the `Gayna754/fixloop` repository in Vercel and leave the project root at the repository root. The configured build command is `npm run vercel-build`; the output is `static/fixloop`. After setting secrets, redeploy so the production function can read them.

The Vercel project is connected to `Gayna754/fixloop`. Pushes to the connected production branch create Vercel deployments automatically.

## Codegeist 2026 readiness

[`CODEGEIST_2026_SUBMISSION.md`](CODEGEIST_2026_SUBMISSION.md) contains the Codegeist-specific story, category, setup checklist, and judge instructions. FixLoop already has a Forge Jira issue-panel module, but its Forge app is not yet registered or judge-installable. Do not submit the Vercel web-demo URL as the required Forge installation link.

## Jira / Forge setup

The `manifest.yml` and `src/resolver.js` define an issue panel that reads the current Jira issue, searches recent open bugs in the same project, creates a user-approved **Relates** link, and calls the Vercel server function for a draft. To install it, create an Atlassian developer site, install the Forge CLI, replace the placeholder app ID using `forge register`, build the app, then run `forge deploy` and `forge install`. Installation requests `read:jira-work` and `write:jira-work`; approve only on a Jira test site you control.

The Forge panel has not been registered or installed on a Jira site yet. The app ID in `manifest.yml` is still a placeholder, so it cannot be deployed or shared yet. After logging in to Forge, register the app, deploy it, install it on a development site, and enable sharing to create the judge installation link. Use only a site where you are authorized to test; the app requests write access to create links.

## Responsible use and current limits

- Matching is a deterministic lexical and synonym-based ranking. A score is an explainable review signal, not an AI confidence or verified duplicate.
- Groq helps draft language; it does not classify a report as a confirmed duplicate or determine a root cause.
- People choose links and review messages. FixLoop does not auto-create Jira issues or contact customers.
- The public demo uses synthetic reports. Do not paste personal or confidential customer details into it.
- Email, phone, and long-number patterns are masked before Groq. Redaction is a safety aid, not a guarantee; use synthetic text in the public demo.
- This MVP has not been tested with a live support team, and it makes no measured time-saved or customer-satisfaction claims.

## Pitch materials

- [`HACKATHON_SUBMISSION.md`](HACKATHON_SUBMISSION.md) — submission title, story, stack, and demo notes.
- [`FIRSTPROMPT_WORKFLOW.md`](FIRSTPROMPT_WORKFLOW.md) — prompt design and review checklist.
- [`CANVA_PITCH_BRIEF.md`](CANVA_PITCH_BRIEF.md) — slide copy, visual direction, and a short demo script.
