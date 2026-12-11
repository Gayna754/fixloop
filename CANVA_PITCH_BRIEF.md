# FixLoop — pitch deck and demo notes

The [10-slide FixLoop deck](https://www.canva.com/design/DAHdXASJeps/dxZCqS8IZWprTBXSi_y4-Q/edit) covers the project from problem through pilot ask.

## Slide outline

1. **FixLoop:** Close the loop. Keep people in it.
2. **The problem:** Customer context gets scattered between support and engineering.
3. **The solution:** Find related reports, show the evidence, and let a person decide.
4. **Live demo:** Edit a synthetic report, refresh matches, review signals, select a candidate, and prepare a handoff.
5. **Matching:** Explainable word and synonym matching; optional Groq draft.
6. **Architecture:** Vite and JavaScript UI, Vercel demo, an installed Forge/Jira issue panel, optional Groq and Supabase.
7. **Privacy and control:** AI is optional; people review matches and drafts.
8. **What works today:** The sample demo works; live Jira and optional cloud services still need setup.
9. **Learning and next steps:** Keep evidence visible; validate with a sandbox Jira project and support team.
10. **The ask:** Pilot FixLoop with one support team.

## 60-second presenter script

“I built FixLoop to help support teams connect new customer feedback with Jira issues that may already exist. In this demo, I can edit a synthetic checkout report, refresh the candidate matches, and see the shared words behind each suggestion, including description text. I choose which connection is worth reviewing, then prepare an engineering handoff and a customer-update draft. The score is only a text-overlap signal, not proof of a duplicate. The public demo runs without API keys; its draft uses a local fallback because Groq is not configured. The Jira panel is deployed and installed on a test site. My next step is to collect feedback from support practitioners.”

## Demo checklist

- Open the live demo and keep the sample data synthetic.
- Edit the report and select **Find related work**.
- Point out the shared signals and clarify that scores are ranking signals.
- Add one candidate and prepare/copy the handoff.
- Explain honestly that Jira, Groq, and Supabase need setup.
