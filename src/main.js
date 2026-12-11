import './style.css';

const demoIssue = {
  key: 'SUP-1842',
  summary: 'Checkout spins after applying a discount code',
  description: 'A customer reports that checkout keeps loading after entering SAVE20. The order is not placed, and refreshing the page clears the cart.',
  status: 'Waiting for engineering',
  project: 'SUPPORT',
  details: 'Synthetic demo report · The checkout page keeps loading after a shopper applies SAVE20. The order is not completed.'
};

const demoCandidates = [
  { key: 'BUG-391', summary: 'Checkout never finishes when a promo code is applied', description: 'The checkout spinner remains active after a shopper enters any valid discount code. The order is not created until the coupon is removed.', status: 'In progress', kind: 'Engineering bug', updated: 'Updated 2h ago' },
  { key: 'SUP-1827', summary: 'Spinner remains after entering a coupon on checkout', description: 'A shopper entered a promotion code and saw the checkout continue loading. They could not place the order.', status: 'Open', kind: 'Support report', updated: 'Updated yesterday' },
  { key: 'KB-204', summary: 'Troubleshooting failed discount codes', description: 'Steps to investigate coupon validation and checkout loading problems.', status: 'Published', kind: 'Knowledge article', updated: 'Updated 3d ago' },
  { key: 'BUG-402', summary: 'Cart does not refresh after an invalid voucher is removed', description: 'Removing a rejected voucher can leave the order summary stale until the page reloads.', status: 'In review', kind: 'Engineering bug', updated: 'Updated 4d ago' },
  { key: 'SUP-1794', summary: 'Payment is declined on mobile Safari', status: 'Open', kind: 'Support report', updated: 'Updated 5d ago' },
  { key: 'BUG-358', summary: 'Order confirmation page is slow after payment', status: 'Done', kind: 'Engineering bug', updated: 'Updated 1w ago' }
];

const stopWords = new Set('a an and are as at be been but by can code did do does for from had has have how i in into is it its keeps of no not on or our page report remains after the then this to when with'.split(' '));
const synonyms = new Map([
  ['coupon', 'discount'], ['voucher', 'discount'], ['promo', 'discount'], ['promotional', 'discount'], ['discount', 'discount'],
  ['spinner', 'loading'], ['spins', 'loading'], ['spinning', 'loading'], ['hangs', 'loading'], ['stuck', 'loading'], ['loading', 'loading'],
  ['finishes', 'complete'], ['finish', 'complete'], ['completed', 'complete'], ['completion', 'complete'], ['complete', 'complete'],
  ['cart', 'checkout'], ['checkout', 'checkout'], ['checkouts', 'checkout'], ['applies', 'apply'], ['applied', 'apply'], ['applying', 'apply'], ['apply', 'apply']
]);

const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const tokens = (value = '') => new Set(String(value).toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((word) => word.length > 2 && !stopWords.has(word)).map((word) => synonyms.get(word) || word));

function matchReport(report, candidate) {
  const reportTokens = tokens(report);
  const candidateTokens = tokens(candidate);
  const shared = [...reportTokens].filter((token) => candidateTokens.has(token));
  if (!shared.length) return { score: 0, shared };
  const coverage = shared.length / Math.max(1, reportTokens.size);
  const jaccard = shared.length / Math.max(1, new Set([...reportTokens, ...candidateTokens]).size);
  return { score: Math.min(99, Math.round(coverage * 65 + jaccard * 35)), shared };
}

let issue = { ...demoIssue };
let candidates = [...demoCandidates];
let reportDraft = issue.summary;
let issueDescription = issue.description || '';
let linkedKeys = new Set();
let handoff = null;
let busy = false;
let notice = '';
let liveJiraMode = false;

function rankedCandidates() {
  const useDescription = liveJiraMode || reportDraft === demoIssue.summary;
  const reportText = useDescription ? `${reportDraft} ${issueDescription}`.trim() : reportDraft;
  return candidates.map((candidate) => ({
    ...candidate,
    ...matchReport(reportText, `${candidate.summary} ${candidate.description || ''}`.trim())
  }))
    .sort((a, b) => b.score - a.score || a.key.localeCompare(b.key));
}

function matchLabel(score) {
  if (score >= 35) return 'Strong signal';
  if (score >= 30) return 'Worth reviewing';
  if (score > 0) return 'Some overlap';
  return 'No clear overlap';
}

function render() {
  const ranked = rankedCandidates();
  const matched = ranked.filter((candidate) => candidate.score > 0).length;
  const linkedCount = linkedKeys.size;
  const app = document.querySelector('#app');
  app.innerHTML = `
    <main class="shell ${liveJiraMode ? 'jira-mode' : ''}">
      <header class="topbar">
        <a class="brand" href="#top" aria-label="FixLoop home"><span class="brand-mark">↗</span>fixloop</a>
        <span class="mode-pill ${liveJiraMode ? 'live' : ''}" id="mode-pill">${liveJiraMode ? 'LIVE JIRA' : 'SAMPLE WORKSPACE'}</span>
        <a class="top-link" href="#how-it-works">How it works <span aria-hidden="true">↓</span></a>
      </header>

      <section class="hero" id="top">
        <div class="hero-copy">
          <p class="eyebrow"><span class="eyebrow-dot"></span>SUPPORT → ENGINEERING → CUSTOMER</p>
          <h1>Close the loop.<br><span>Keep people in it.</span></h1>
          <p class="lede">Find related customer reports, give engineering the context they need, and help support send a thoughtful update.</p>
          <div class="hero-proof"><span>✦ Human-reviewed suggestions</span><span>⌁ No auto-created tickets</span></div>
        </div>
        <div class="loop-art" aria-hidden="true"><div class="orbit orbit-one"></div><div class="orbit orbit-two"></div><div class="loop-center">↗</div><div class="node node-support">SUPPORT</div><div class="node node-eng">ENGINEERING</div><div class="node node-customer">CUSTOMER</div><span class="spark s1">✳</span><span class="spark s2">✦</span></div>
      </section>

      <section class="workspace" aria-label="FixLoop report triage demo">
        <div class="main-column">
          <article class="panel report-panel">
            <div class="section-heading"><div><p class="eyebrow">01 / CURRENT REPORT</p><h2>Start with the customer signal</h2></div><span class="issue-key">${escapeHtml(issue.key)}</span></div>
            <div class="issue-meta"><span class="status-pill">${escapeHtml(issue.status)}</span><span>Project ${escapeHtml(issue.project)}</span><span>${escapeHtml(issue.details)}</span></div>
            <label class="field-label" for="report-summary">Report summary <span>Try changing a few words</span></label>
            <textarea id="report-summary" maxlength="240" rows="2" aria-describedby="report-help">${escapeHtml(reportDraft)}</textarea>
            <div class="report-actions"><small id="report-help">Use synthetic text in this public demo. <span id="char-count">${reportDraft.length}</span>/240</small><button id="analyze-button" class="button primary" ${busy ? 'disabled' : ''}>${busy ? 'Working…' : 'Find related work'} <span aria-hidden="true">→</span></button></div>
          </article>

          <article class="panel matches-panel">
            <div class="section-heading"><div><p class="eyebrow">02 / EVIDENCE, NOT VERDICTS</p><h2>Related issues & knowledge</h2></div><span class="result-count">${matched} signals</span></div>
          <p class="section-subtitle">Search and ranking include report and issue descriptions. Shared terms are review signals, not proof of a duplicate.</p>
            <div class="match-list">${ranked.map((candidate) => {
              const selected = linkedKeys.has(candidate.key);
              const signals = candidate.shared.map((token) => ({ checkout: 'checkout', discount: 'discount code', loading: 'loading', complete: 'completion', apply: 'apply' }[token] || token));
              const description = candidate.description || '';
              const descriptionPreview = description.length > 190 ? `${description.slice(0, 190).trimEnd()}…` : description;
              return `<article class="match-card ${candidate.score >= 35 ? 'match-strong' : ''}">
                <div class="match-icon ${candidate.kind === 'Knowledge article' ? 'kb' : ''}" aria-hidden="true">${candidate.kind === 'Knowledge article' ? '▤' : '⌁'}</div>
                <div class="match-copy"><div class="match-title"><strong>${escapeHtml(candidate.key)}</strong><span class="match-status">${escapeHtml(candidate.status)}</span></div><p>${escapeHtml(candidate.summary)}</p>${descriptionPreview ? `<div class="match-description"><strong>Description:</strong> ${escapeHtml(descriptionPreview)}</div>` : ''}<div class="match-reason">${signals.length ? `Shared signals: ${signals.map(escapeHtml).join(' · ')}` : 'No strong shared terms detected'}</div><div class="match-foot"><span>${escapeHtml(candidate.kind)} · ${escapeHtml(candidate.updated)}</span><span class="signal-badge">${matchLabel(candidate.score)}</span></div></div>
                <div class="match-score" aria-label="${candidate.score} text overlap score"><strong>${candidate.score}</strong><small>signal</small></div>
                <button class="link-button ${selected ? 'linked' : ''}" data-link="${escapeHtml(candidate.key)}" aria-pressed="${selected}" ${busy || (liveJiraMode && selected) ? 'disabled' : ''}>${selected ? (liveJiraMode ? '✓ Linked' : '✓ Added') : (liveJiraMode ? 'Link in Jira' : '+ Add')}</button>
              </article>`;
            }).join('')}</div>
            <div class="explain-note"><span aria-hidden="true">✦</span><p><strong>Why the human stays in control</strong><br>FixLoop surfaces evidence. You decide what to link and what to tell the customer.</p></div>
          </article>
        </div>

        <aside class="side-column">
          <article class="panel pulse-card"><p class="eyebrow">YOUR DEMO SESSION</p><h2>Keep the work visible</h2><div class="pulse-stats"><div><strong>${matched}</strong><span>candidate signals</span></div><div><strong>${linkedCount}</strong><span>you selected</span></div></div><div class="pulse-track"><span style="width:${Math.min(100, (linkedCount / Math.max(1, matched)) * 100)}%"></span></div><p class="muted">Only the links you choose count as connected work.</p></article>

          <article class="panel handoff-card"><p class="eyebrow">03 / HUMAN-REVIEWED HANDOFF</p><h2>Give engineering a useful next step</h2><p class="muted">Draft a concise summary, evidence list, reproduction checklist, and customer update for a teammate to review.</p><button id="draft-button" class="button dark" ${busy ? 'disabled' : ''}>${busy ? 'Preparing draft…' : 'Prepare handoff draft'} <span aria-hidden="true">→</span></button><div class="ai-caption"><span class="ai-dot"></span><span>Groq AI is optional · key stays server-side</span></div>
            <div id="notice" class="notice" role="status" aria-live="polite" ${notice ? '' : 'hidden'}>${escapeHtml(notice)}</div>
            ${handoff ? `<section class="draft-result" aria-live="polite"><div class="draft-top"><span class="draft-tag">${handoff.mode === 'Groq AI' ? 'GROQ-POWERED DRAFT' : 'LOCAL DEMO DRAFT'}</span><span class="review-tag">Needs human review</span></div><h3>Engineering summary</h3><p>${escapeHtml(handoff.summary)}</p>${handoff.evidence?.length ? `<h3>Evidence to verify</h3><ul>${handoff.evidence.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>` : ''}<h3>Reproduction checklist</h3><ol>${(handoff.checklist || []).map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ol><h3>Customer update draft</h3><p>${escapeHtml(handoff.customerUpdate)}</p><button id="copy-draft" class="button copy-button">Copy handoff</button></section>` : `<div class="draft-placeholder"><span aria-hidden="true">✳</span><p>Your draft will appear here. Select any useful matches first.</p></div>`}
          </article>
          <div class="privacy-note"><span aria-hidden="true">◈</span><p><strong>Privacy by design</strong><br>Demo tickets are synthetic. When enabled, AI receives short, redacted text only—never API keys or Jira credentials.</p></div>
        </aside>
      </section>

      <section class="how-it-works" id="how-it-works"><div><p class="eyebrow">THE FIXLOOP METHOD</p><h2>One signal. Three teams. A better close.</h2></div><div class="steps"><div><span>01</span><strong>Find patterns</strong><p>Surface related reports and known fixes.</p></div><div><span>02</span><strong>Review together</strong><p>Support chooses which connections are real.</p></div><div><span>03</span><strong>Close the loop</strong><p>Prepare a clear handoff and customer update.</p></div></div></section>

      <footer><a class="brand footer-brand" href="#top"><span class="brand-mark">↗</span>fixloop</a><span>Less duplicate digging. More complete fixes.</span><span class="footer-local">DEMO USES SYNTHETIC DATA</span></footer>
    </main>`;

  document.querySelector('#report-summary').addEventListener('input', (event) => {
    reportDraft = event.currentTarget.value;
    document.querySelector('#char-count').textContent = reportDraft.length;
  });
  document.querySelector('#analyze-button').addEventListener('click', () => {
    if (!reportDraft.trim()) {
      notice = 'Add a short report summary before finding related work.';
      render();
      return;
    }
    issue = { ...issue, summary: reportDraft.trim() };
    reportDraft = issue.summary;
    handoff = null;
    notice = 'Matches refreshed from the report text. Review the shared signals before linking.';
    render();
  });
  document.querySelectorAll('[data-link]').forEach((button) => button.addEventListener('click', () => toggleLink(button.dataset.link)));
  document.querySelector('#draft-button').addEventListener('click', generateHandoff);
  document.querySelector('#copy-draft')?.addEventListener('click', copyHandoff);
}

function fallbackHandoff() {
  const selected = rankedCandidates().filter((candidate) => linkedKeys.has(candidate.key));
  const signals = [...new Set(selected.flatMap((candidate) => candidate.shared))].map((token) => ({ checkout: 'checkout', discount: 'discount code', loading: 'loading', complete: 'completion', apply: 'apply' }[token] || token));
  return {
    mode: 'local demo',
    summary: `${issue.summary}. Review the selected related work before assigning an owner or proposing a fix.`,
    evidence: selected.length ? selected.map((candidate) => `${candidate.key}: ${candidate.summary}`) : ['No related report has been selected yet. Review the suggested matches above.'],
    checklist: ['Reproduce the report using the reporter’s steps and affected feature.', 'Record the expected result and the observed result.', 'Confirm the affected browser, device, and app version with the reporter.'],
    customerUpdate: 'Thanks for reporting this. Our team is reviewing the details and checking for related reports. We will share a verified update when we know more.',
    signals
  };
}

async function toggleLink(key) {
  if (linkedKeys.has(key)) {
    linkedKeys.delete(key);
    notice = `${key} removed from your selected links.`;
    render();
    return;
  }
  linkedKeys.add(key);
  notice = `${key} added for review. Saving the link…`;
  busy = true;
  render();
  try {
    const result = await requestTriage({ action: 'link', issue: { key: issue.key }, relatedKey: key });
    notice = result.jiraLinked
      ? (result.saved ? `Jira link created and logged to Supabase: ${issue.key} ↔ ${key}.` : `Jira link created: ${issue.key} ↔ ${key}. Supabase link logging is not configured.`)
      : (result.saved ? `Approved link ${issue.key} ↔ ${key} saved to Supabase.` : `Link selected in this demo session. Add Supabase keys to persist it across sessions.`);
  } catch (error) {
    if (liveJiraMode) linkedKeys.delete(key);
    notice = `${error.message || 'The link could not be saved.'}${liveJiraMode ? '' : ' The selection stays in this demo session.'}`;
  } finally {
    busy = false;
  }
  render();
}

async function generateHandoff() {
  if (!reportDraft.trim()) {
    notice = 'Add a short report summary before preparing a handoff.';
    render();
    return;
  }
  issue = { ...issue, summary: reportDraft.trim() };
  reportDraft = issue.summary;
  busy = true;
  notice = 'Preparing a human-reviewed draft…';
  render();
  const baseline = fallbackHandoff();
  try {
    const result = await requestTriage({ action: 'triage', issue: { key: issue.key, summary: issue.summary }, candidates: rankedCandidates().filter((candidate) => candidate.score > 0).slice(0, 4).map((candidate) => ({ key: candidate.key, summary: candidate.summary, score: candidate.score, selected: linkedKeys.has(candidate.key) })) });
    handoff = { ...baseline, ...result, mode: result.mode || 'local demo' };
    notice = result.notice || (handoff.mode === 'Groq AI' ? 'Groq created a draft. Review every detail before sharing.' : 'AI is not connected yet; this draft was created locally from the demo data.');
  } catch (error) {
    handoff = baseline;
    notice = `${error.message || 'AI service unavailable.'} Showing the local demo draft instead.`;
  } finally {
    busy = false;
    render();
  }
}

async function requestTriage(payload) {
  if (liveJiraMode) {
    const { invoke } = await import('@forge/bridge');
    const resolverName = payload.action === 'link' ? 'saveApprovedLink' : 'generateHandoff';
    return invoke(resolverName, payload);
  }
  if (payload.action === 'link') return { saved: false, mode: 'local demo' };
  if (import.meta.env.DEV) {
    return { ...fallbackHandoff(), notice: 'Local preview draft. Optional AI and storage run only through authenticated Forge service calls.' };
  }
  const demoApiUrl = new URL('/api/triage', window.location.origin);
  const response = await fetch(demoApiUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'The draft service did not respond.');
  return result;
}

async function copyHandoff() {
  if (!handoff) return;
  const text = [
    'FIXLOOP — HUMAN-REVIEWED HANDOFF',
    `Report: ${issue.key} — ${issue.summary}`,
    '', 'ENGINEERING SUMMARY', handoff.summary,
    '', 'EVIDENCE TO VERIFY', ...(handoff.evidence || []).map((item) => `- ${item}`),
    '', 'REPRODUCTION CHECKLIST', ...(handoff.checklist || []).map((item, index) => `${index + 1}. ${item}`),
    '', 'CUSTOMER UPDATE DRAFT', handoff.customerUpdate,
    '', 'Review before sharing. This draft may contain AI-generated suggestions.'
  ].join('\n');
  try {
    await navigator.clipboard.writeText(text);
    notice = 'Handoff copied. Review it before sharing with anyone.';
  } catch {
    notice = 'Clipboard access was blocked. Select and copy the draft manually.';
  }
  render();
}

render();
loadIssue();

async function loadIssue() {
  if (!window.location.hostname.endsWith('atlassian-dev.net')) return;
  try {
    const { invoke, view } = await import('@forge/bridge');
    const hostContext = await view.getContext();
    const issueKey = hostContext?.extension?.issue?.key || hostContext?.platformContext?.issueKey;
    if (!issueKey) {
      if (hostContext?.extension?.type?.startsWith('jira:')) {
        notice = 'Jira did not provide an issue key. Refresh the issue and open FixLoop again.';
        render();
      }
      return;
    }
    const context = await invoke('getIssueContext', { issueKey });
    if (context?.issue) {
      issue = { ...issue, ...context.issue, details: 'Live Jira issue · Review suggestions before linking.' };
      issueDescription = context.issue.description || '';
      candidates = context.related || [];
      linkedKeys = new Set(candidates.filter((candidate) => candidate.linked).map((candidate) => candidate.key));
      reportDraft = issue.summary;
      liveJiraMode = true;
      render();
    } else {
      notice = 'FixLoop could not load this Jira issue. Check your Jira access, then refresh and try again.';
      render();
    }
  } catch (error) {
    if (window.location.hostname.endsWith('atlassian-dev.net')) {
      console.error('FixLoop could not load Jira issue context.', error);
      notice = 'FixLoop could not connect to Jira. Refresh the issue or ask your Jira admin to check the app installation.';
      render();
    }
  }
}
