const Resolver = require('@forge/resolver').default;
const { default: api, route, fetch: forgeFetch } = require('@forge/api');

const resolver = new Resolver();
const TRIAGE_URL = 'https://fixloop-nine.vercel.app/api/triage';
const validIssueKey = (value) => typeof value === 'string' && /^[A-Z][A-Z0-9_]{0,19}-[0-9]{1,12}$/.test(value);
const cleanSummary = (value) => typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, 240) : '';

async function currentIssueKey(context, payloadIssueKey) {
  const contextKey = context?.extension?.issue?.key;
  const key = contextKey || payloadIssueKey;
  if (!validIssueKey(key)) throw new Error('Open FixLoop from a Jira issue.');
  if (contextKey && payloadIssueKey && contextKey !== payloadIssueKey) throw new Error('The Jira issue changed. Refresh FixLoop and try again.');
  return key;
}

resolver.define('getIssueContext', async ({ payload, context }) => {
  const issueKey = context?.extension?.issue?.key || payload?.issueKey;
  if (!validIssueKey(issueKey)) return { mode: 'demo', issue: null, related: [] };

  const response = await api.asUser().requestJira(
    route`/rest/api/3/issue/${issueKey}?fields=summary,status,issuetype,project,issuelinks`,
    { headers: { Accept: 'application/json' } }
  );
  if (!response.ok) throw new Error(`Jira returned ${response.status}`);
  const data = await response.json();
  const summary = data.fields?.summary || 'Untitled issue';
  const projectKey = data.fields?.project?.key;
  if (!projectKey || !/^[A-Z][A-Z0-9_]{0,19}$/.test(projectKey)) throw new Error('Could not determine the Jira project.');
  // Search across projects so service-desk reports can find engineering work.
  // Jira applies the current user's permissions to this query.
  const jql = 'issuetype = Bug AND statusCategory != Done ORDER BY updated DESC';
  const search = await api.asUser().requestJira(
    route`/rest/api/3/search/jql?jql=${jql}&fields=summary,status,issuetype,project&maxResults=50`,
    { headers: { Accept: 'application/json' } }
  );
  if (!search.ok) throw new Error(`Jira could not search for related Bugs (${search.status}).`);
  const results = await search.json();
  const linkedKeys = new Set((data.fields?.issuelinks || []).filter((link) => link.type?.name === 'Relates').map((link) => link.inwardIssue?.key || link.outwardIssue?.key).filter(Boolean));
  return {
    mode: 'jira',
    issue: { key: issueKey, summary, status: data.fields?.status?.name || 'Unknown', project: projectKey },
    related: (results.issues || []).filter((item) => item.key !== issueKey).map((item) => ({
      key: item.key,
      summary: item.fields?.summary || 'Untitled issue',
      status: item.fields?.status?.name || 'Unknown',
      kind: item.fields?.issuetype?.name || 'Jira issue',
      updated: `Project ${item.fields?.project?.key || 'Jira'}`,
      linked: linkedKeys.has(item.key)
    }))
  };
});

resolver.define('generateHandoff', async ({ payload, context }) => {
  const liveKey = await currentIssueKey(context, payload?.issue?.key);
  if (payload?.issue?.key !== liveKey) throw new Error('The report changed. Reload FixLoop and try again.');
  const summary = cleanSummary(payload?.issue?.summary);
  if (!summary) throw new Error('A report summary is required.');
  const candidates = Array.isArray(payload?.candidates) ? payload.candidates.slice(0, 4).map((item) => ({
    key: validIssueKey(item?.key) ? item.key : '',
    summary: cleanSummary(item?.summary),
    score: Math.max(0, Math.min(100, Number(item?.score) || 0)),
    selected: item?.selected === true
  })).filter((item) => item.key && item.key !== liveKey && item.summary) : [];

  const response = await forgeFetch(TRIAGE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'triage', issue: { key: liveKey, summary }, candidates })
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'The handoff service is unavailable.');
  return result;
});

resolver.define('saveApprovedLink', async ({ payload, context }) => {
  const liveKey = await currentIssueKey(context, payload?.issue?.key);
  const relatedKey = payload?.relatedKey;
  if (payload?.issue?.key !== liveKey || !validIssueKey(relatedKey) || relatedKey === liveKey) {
    throw new Error('This link could not be verified. Refresh the Jira issue and try again.');
  }

  const currentResponse = await api.asUser().requestJira(
    route`/rest/api/3/issue/${liveKey}?fields=project,issuelinks`,
    { headers: { Accept: 'application/json' } }
  );
  if (!currentResponse.ok) throw new Error('Jira could not verify the current issue.');
  const current = await currentResponse.json();
  const relatedResponse = await api.asUser().requestJira(
    route`/rest/api/3/issue/${relatedKey}?fields=project`,
    { headers: { Accept: 'application/json' } }
  );
  if (!relatedResponse.ok) throw new Error('Jira could not verify the selected related issue.');
  const related = await relatedResponse.json();
  const alreadyLinked = (current.fields?.issuelinks || []).some((link) =>
    (link.inwardIssue?.key === relatedKey || link.outwardIssue?.key === relatedKey) && link.type?.name === 'Relates'
  );
  if (!alreadyLinked) {
    const createLink = await api.asUser().requestJira(route`/rest/api/3/issueLink`, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: { name: 'Relates' },
        inwardIssue: { key: liveKey },
        outwardIssue: { key: relatedKey }
      })
    });
    if (!createLink.ok) throw new Error(`Jira could not create the Relates link (${createLink.status}). Check issue-linking settings and your Jira permissions.`);
  }

  let storage = { saved: false, mode: 'Supabase unavailable' };
  try {
    const response = await forgeFetch(TRIAGE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'link', issue: { key: liveKey }, relatedKey })
    });
    if (response.ok) storage = await response.json();
  } catch { /* Jira linking succeeds even when the optional audit store is offline. */ }
  return {
    ...storage,
    jiraLinked: true,
    alreadyLinked,
    mode: storage.saved ? 'Jira + Supabase' : 'Jira',
    notice: storage.saved ? undefined : 'The Jira link is in place; optional Supabase logging is unavailable.'
  };
});

exports.handler = resolver.getDefinitions();
