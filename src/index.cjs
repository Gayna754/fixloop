const Resolver = require('@forge/resolver').default;
const { default: api, route, fetch: forgeFetch } = require('@forge/api');

const resolver = new Resolver();
const TRIAGE_URL = 'https://fixloop-nine.vercel.app/api/triage';
const triageHeaders = () => ({
  'Content-Type': 'application/json',
  ...(process.env.FIXLOOP_TRIAGE_TOKEN ? { Authorization: `Bearer ${process.env.FIXLOOP_TRIAGE_TOKEN}` } : {})
});
const validIssueKey = (value) => typeof value === 'string' && /^[A-Z][A-Z0-9_]{0,19}-[0-9]{1,12}$/.test(value);
const cleanSummary = (value) => typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, 240) : '';
const searchStopWords = new Set('about after again all also am an and any are as at be because been before being between both but by can could did do does doing down during each few for from further had has have having he her here hers herself him himself his how i if in into is it its itself just me more most my myself no nor not of off on once only or other our ours ourselves out over own same she should so some such than that the their theirs them themselves then there these they this those through to too under until up very was we were what when where which while who whom why will with would you your yours'.split(' '));

function plainText(value) {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.map(plainText).filter(Boolean).join(' ');
  if (!value || typeof value !== 'object') return '';
  if (value.type === 'text' && typeof value.text === 'string') return value.text;
  return Array.isArray(value.content) ? plainText(value.content) : '';
}

function searchKeywords(value) {
  const counts = new Map();
  for (const word of String(value).toLowerCase().match(/[a-z0-9]{3,}/g) || []) {
    if (!searchStopWords.has(word) && !/^\d+$/.test(word)) counts.set(word, (counts.get(word) || 0) + 1);
  }
  return [...counts].sort((a, b) => b[1] - a[1] || b[0].length - a[0].length).slice(0, 8).map(([word]) => word);
}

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
  const description = plainText(data.fields?.description).replace(/\s+/g, ' ').trim().slice(0, 1800);
  const projectKey = data.fields?.project?.key;
  if (!projectKey || !/^[A-Z][A-Z0-9_]{0,19}$/.test(projectKey)) throw new Error('Could not determine the Jira project.');
  // Filter Bugs by the current report's strongest words. Jira's `text` field
  // searches Summary, Description, Environment, Comments, and text custom fields.
  // Jira still applies the signed-in user's permissions to this cross-project query.
  const keywords = searchKeywords(`${summary} ${description}`);
  if (!keywords.length) throw new Error('Add a few descriptive words to the Jira summary or description so FixLoop can search for related work.');
  const keywordQuery = keywords.map((word) => `text ~ "${word}"`).join(' OR ');
  const jql = `issuetype = Bug AND statusCategory != Done AND (${keywordQuery})`;
  const search = await api.asUser().requestJira(
    route`/rest/api/3/search/jql`,
    {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jql,
        fields: ['summary', 'description', 'status', 'issuetype', 'project'],
        maxResults: 100
      })
    }
  );
  if (!search.ok) throw new Error(`Jira could not search for related Bugs (${search.status}).`);
  const results = await search.json();
  const linkedKeys = new Set((data.fields?.issuelinks || []).filter((link) => link.type?.name === 'Relates').map((link) => link.inwardIssue?.key || link.outwardIssue?.key).filter(Boolean));
  return {
    mode: 'jira',
    issue: { key: issueKey, summary, description, status: data.fields?.status?.name || 'Unknown', project: projectKey },
    related: (results.issues || []).filter((item) => item.key !== issueKey).map((item) => ({
      key: item.key,
      summary: item.fields?.summary || 'Untitled issue',
      description: plainText(item.fields?.description).replace(/\s+/g, ' ').trim().slice(0, 1800),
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
    headers: triageHeaders(),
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
      headers: triageHeaders(),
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
