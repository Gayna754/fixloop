# FixLoop Privacy Notice

**Last updated: December 11, 2026**

FixLoop is a hackathon prototype that helps Jira users review related work and prepare a support-to-engineering handoff. This notice explains what the app processes and which services may receive it.

## Jira information

When opened on a Jira issue, FixLoop uses the signed-in user's Jira access to read that issue's key, summary, status, project, issue type, and links. It searches for open Bug issues the user is allowed to see. FixLoop does not read issue descriptions for matching.

Selecting **Link in Jira** creates a Jira **Relates** link between the two chosen issues. FixLoop does not create links or Jira issues automatically.

## Handoff requests and service providers

When a user asks FixLoop to prepare a handoff, the app sends the issue key, summary, and up to four candidate summaries and review signals to the FixLoop API hosted on Vercel. Vercel also processes connection metadata needed to serve and rate-limit requests.

If a Groq API key is configured, the API sends report and candidate summaries to Groq after attempting to remove email addresses, phone numbers, and payment-card-like numbers. This filtering is best-effort and can miss personal or confidential information. Jira keys and credentials are not sent to Groq by the current integration.

If Supabase is configured, FixLoop may store agent-approved issue-key pairs and triage event records containing an issue key, candidate count, and timestamp. It does not send report descriptions to Supabase. These optional integrations are environment-dependent; service providers' own privacy and retention practices apply to data they process.

## Data minimization and user choices

Use synthetic or appropriately redacted text in the public demo. Do not submit personal, confidential, legal, or customer-sensitive details unless your organization has approved that use. Handoff drafts are suggestions for a person to review; FixLoop does not send customer replies or make decisions automatically.

Jira access is governed by the user's Jira permissions and the app's requested `read:jira-work` and `write:jira-work` scopes. Users can avoid sending a handoff by not using that feature. An administrator can uninstall the app to stop future Jira access.

## Contact

For questions about this prototype, use the [FixLoop GitHub issue tracker](https://github.com/Gayna754/fixloop/issues).
