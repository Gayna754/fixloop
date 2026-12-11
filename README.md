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

The public sample works without credentials and always uses a deterministic local draft. The public endpoint cannot trigger paid AI requests or write to the database. Optional Groq drafting and Supabase audit storage are available only to authenticated Forge server calls.

## The five-tool stack

| Tool | How FixLoop uses it |
| --- | --- |
| **FirstPrompt.build** | Its free [Anatomy of a prompt lesson](https://www.firstprompt.build/lesson/m2-first-prompt/anatomy) informed the handoff brief's location, output, and purpose. The prompt and safety checklist are in [`FIRSTPROMPT_WORKFLOW.md`](FIRSTPROMPT_WORKFLOW.md); FirstPrompt is not a runtime API. |
| **Groq** | Optionally drafts a structured, human-reviewed handoff using a server-side API key. The AI receives short, redacted summaries, not Jira issue keys or credentials. |
| **Supabase** | Optionally persists only agent-approved issue-key links and aggregate triage counts. Ticket descriptions are not stored. |
| **Vercel** | Hosts the live Vite demo and the `/api/triage` server function. |
| **Canva** | The [FixLoop judge deck](https://www.canva.com/design/DAHdXASJeps/dxZCqS8IZWprTBXSi_y4-Q/edit) is a 10-slide pitch. See [`CANVA_PITCH_BRIEF.md`](CANVA_PITCH_BRIEF.md) for the demo script. |

Atlassian Forge hosts the judge-installable Jira issue panel and resolver. The public Vercel demo is a separate sample experience and does not need a Jira account.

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
FIXLOOP_TRIAGE_TOKEN=the_same_random_secret_in_forge_and_vercel
```

For Supabase, run [`supabase/schema.sql`](supabase/schema.sql) in the project SQL editor. Generate a long random `FIXLOOP_TRIAGE_TOKEN`, add it as a server-only Production environment variable in Vercel, and set the same value as an encrypted Forge production variable with `forge variables set --encrypt --environment production FIXLOOP_TRIAGE_TOKEN`. Then redeploy Vercel and Forge so the settings take effect. Keep the token and all provider keys out of source control. Without this token, the public demo stays local and Forge-created Jira links still work, but optional AI and Supabase logging remain off. Review provider plans and rate limits before enabling paid services.

When configured:

- Groq runs only after an authenticated Forge server call asks for a draft. The app redacts basic email, phone, and long-number patterns and sends summaries only. The AI output is structured, bounded, and marked for human review.
- Supabase receives a ticket-key pair only after an authenticated Forge call follows the agent's explicit **Add** action. Triage telemetry stores an issue key, candidate count, and timestamp, not report text.
- Public calls cannot use Groq or write to Supabase. If the server token or provider credentials are missing, FixLoop uses a local draft and Jira linking remains available.

In the Jira panel, the agent's explicit **Link in Jira** click creates a real Jira **Relates** issue link. The panel can suggest issues across projects the signed-in user can access. The `write:jira-work` Forge scope is required for linking. The public Vercel sample keeps link selections in the current session.

## Vercel deployment

The project includes `vercel.json` and a Vite build configuration. Import the `Gayna754/fixloop` repository in Vercel and leave the project root at the repository root. The configured build command is `npm run vercel-build`; the output is `static/fixloop`. After setting secrets, redeploy so the production function can read them.

The Vercel project is connected to `Gayna754/fixloop`. Pushes to the connected production branch create Vercel deployments automatically.

## Codegeist 2026 readiness

[`CODEGEIST_2026_SUBMISSION.md`](CODEGEIST_2026_SUBMISSION.md) contains the Codegeist story, category, judge instructions, and remaining submission checklist. FixLoop is registered as a Forge app, deployed to Jira, tested on a Jira issue, and shared with a judge installation link. Use the Jira installation link for the Forge app; the Vercel URL is a separate sample demo.

## Jira / Forge setup

The `manifest.yml` and `src/index.cjs` define a Jira issue panel that reads the current issue, extracts keywords from its summary and description, and searches open Bugs across projects with Jira's full-text `text ~` query. The panel then ranks matches using both issue summaries and descriptions, shows the supporting terms and a short description excerpt, and creates a **Relates** link only after a user approves it. The app is registered with Forge and has been deployed and installed on a Jira test site. To install it elsewhere, a Jira site admin uses the generated Forge installation link. Installation requests `read:jira-work` and `write:jira-work` so the app can search issues and create links after user approval.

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
