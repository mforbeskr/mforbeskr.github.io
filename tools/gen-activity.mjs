// Builds activity.json for the "git log --activity" lines on the front page (activity.js).
// Run by .github/workflows/activity.yml every 30 minutes; the file goes to the activity-data branch.
// Local test: GITHUB_TOKEN=$(gh auth token) node tools/gen-activity.mjs > activity.json
//
// GitHub's public events feed (the old source) can lag by hours and never shows private repos, so this
// reads commits and pull requests straight from the repos instead. Private repos keep their activity
// but lose their name: the page shows "a private repo".
//
// Tokens (any that are set are used, results merged):
//   ACTIVITY_TOKEN      read access to your own repos, incl. private (and collaborator repos if classic)
//   ACTIVITY_TOKEN_ORG  read access to an organization's repos (a fine-grained token covers one owner)
//   GITHUB_TOKEN        fallback: public data only
// Output: { generatedAt, events: [...] } in the same shape as GitHub's events, newest first.

const LOGIN = process.env.GH_LOGIN || "mforbeskr";
const DAYS = 30; // how far back to look
const BRANCH_DAYS = 14; // repos pushed within this many days also get their other branches read
const KEEP = 40; // events written to the file
const GAP_MS = 2 * 3600e3; // commits to one repo closer together than this count as one push

const tokens = [process.env.ACTIVITY_TOKEN, process.env.ACTIVITY_TOKEN_ORG, process.env.GITHUB_TOKEN].filter(Boolean);
if (!tokens.length) throw new Error("No token: set ACTIVITY_TOKEN or GITHUB_TOKEN");
const since = new Date(Date.now() - DAYS * 864e5).toISOString();
const branchSince = Date.now() - BRANCH_DAYS * 864e5;

async function api(token, path) {
  const res = await fetch("https://api.github.com" + path, {
    headers: { Authorization: "Bearer " + token, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" },
  });
  if (res.status === 409 || res.status === 404 || res.status === 403) return null; // empty repo, no access
  if (!res.ok) throw new Error(path + ": " + res.status + " " + (await res.text()).slice(0, 200));
  return res.json();
}

// ---- Which repos to read: every repo a token can see that was pushed to lately, plus public repos
// the public feed or commit search mention (collaborator repos a fine-grained token can't list).
const repos = new Map(); // full_name -> { token, private, pushed, created, branch }
function addRepo(r, token) {
  if (repos.has(r.full_name) && !repos.get(r.full_name).fromSearch) return;
  repos.set(r.full_name, { token, private: !!r.private, pushed: Date.parse(r.pushed_at || 0), created: r.created_at, owner: r.owner && r.owner.login, branch: r.default_branch });
}
for (const token of tokens) {
  for (let page = 1; page <= 3; page++) {
    const list = await api(token, `/user/repos?affiliation=owner,collaborator,organization_member&sort=pushed&per_page=100&page=${page}`);
    if (!list || !list.length) break;
    for (const r of list) if (Date.parse(r.pushed_at) > Date.parse(since)) addRepo(r, token);
    if (Date.parse(list[list.length - 1].pushed_at) < Date.parse(since)) break;
  }
}
const pub = tokens[tokens.length - 1];
const feed = (await api(pub, `/users/${LOGIN}/events/public?per_page=100`)) || [];
for (const e of feed) {
  const name = e.repo.name;
  if (repos.has(name)) continue;
  const r = await api(pub, `/repos/${name}`);
  if (r && Date.parse(r.pushed_at) > Date.parse(since)) addRepo(r, pub);
}

// ---- Commits, from every branch of recently pushed repos (the default branch only for older ones)
const commits = new Map(); // sha -> { repo, at }
for (const [name, info] of repos) {
  let branches = [info.branch];
  if (info.pushed > branchSince) {
    const list = await api(info.token, `/repos/${name}/branches?per_page=100`);
    if (list) branches = list.map((b) => b.name).slice(0, 40);
  }
  for (const branch of branches) {
    const list = await api(info.token, `/repos/${name}/commits?author=${LOGIN}&since=${since}&sha=${encodeURIComponent(branch)}&per_page=30`);
    for (const c of list || []) {
      if (commits.has(c.sha)) continue;
      // Merge commits made by GitHub's merge button belong to the PR line, not a push of their own
      if (c.parents && c.parents.length > 1 && c.commit.committer && c.commit.committer.name === "GitHub") continue;
      commits.set(c.sha, { repo: name, at: c.commit.committer.date || c.commit.author.date });
    }
  }
}

// ---- Group commits into pushes: same repo, each within GAP_MS of the next
const events = [];
const sorted = [...commits.entries()].sort((a, b) => (a[1].at < b[1].at ? 1 : -1));
const open = new Map(); // repo -> the push currently being filled (the newest commit comes first)
for (const [sha, c] of sorted) {
  const cur = open.get(c.repo);
  if (cur && Date.parse(cur.last) - Date.parse(c.at) < GAP_MS) {
    cur.event.payload.size++;
    cur.last = c.at;
    continue;
  }
  const event = { type: "PushEvent", created_at: c.at, repo: c.repo, payload: { head: sha, size: 1 } };
  events.push(event);
  open.set(c.repo, { event, last: c.at });
}

// ---- Pull requests (opened and merged) and new repos
for (const token of tokens) {
  const found = await api(token, `/search/issues?q=${encodeURIComponent(`author:${LOGIN} type:pr updated:>=${since.slice(0, 10)}`)}&sort=updated&per_page=50`);
  for (const pr of (found && found.items) || []) {
    const name = pr.repository_url.split("/repos/")[1];
    if (!repos.has(name)) {
      const r = await api(token, `/repos/${name}`);
      if (!r) continue;
      addRepo(r, token);
    }
    const add = (action, at) => {
      if (!at || at < since) return;
      if (events.some((e) => e.type === "PullRequestEvent" && e.repo === name && e.payload.number === pr.number && e.payload.action === action)) return;
      events.push({ type: "PullRequestEvent", created_at: at, repo: name, payload: { action, number: pr.number } });
    };
    add("opened", pr.created_at);
    add("merged", pr.pull_request && pr.pull_request.merged_at);
  }
}
// (only repos under your own name: for an organization's repos the API doesn't say who created them)
for (const [name, info] of repos) {
  if (info.owner === LOGIN && info.created && info.created >= since) {
    events.push({ type: "CreateEvent", created_at: info.created, repo: name, payload: { ref_type: "repository" } });
  }
}

// ---- Private repos lose their name; the newest KEEP events are written
const out = events
  .sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
  .slice(0, KEEP)
  .map((e) => {
    const priv = repos.get(e.repo) && repos.get(e.repo).private;
    return { type: e.type, created_at: e.created_at, private: priv || undefined, repo: { name: priv ? "" : e.repo }, payload: e.payload };
  });
process.stdout.write(JSON.stringify({ generatedAt: new Date().toISOString(), events: out }, null, 1) + "\n");
console.error(`activity: ${repos.size} repos, ${commits.size} commits, ${out.length} events written`);
