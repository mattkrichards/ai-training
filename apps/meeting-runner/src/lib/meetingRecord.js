// Builds the detailed record saved for each meeting (Past meetings).
//
// Each record keeps a small snapshot of the agenda's state (issues, to-dos, rocks, milestones,
// people, agenda items). The next meeting compares against that snapshot, so a record
// shows everything that changed since the last meeting — including issues and to-dos
// added between meetings, people added to the team, and agenda edits.
// Only the newest record keeps its snapshot, so the agenda file stays small.

const key = (p) => (p.email || `${p.first_name || ""} ${p.last_name || ""}`.trim() || p.name || "").toLowerCase();
const personName = (p) => `${p.first_name || ""} ${p.last_name || ""}`.trim() || p.name || p.email || "";

export function snapshotOf({ issues = [], todos = [], rocks = [], team = [], items = [] }) {
  return {
    issues: issues.filter((i) => !i.deleted).map((i) => ({ id: i.id, title: i.title || "", owner: i.owner || "", done: !!i.done })),
    todos: todos.filter((t) => !t.deleted).map((t) => ({ id: t.id, title: t.title || "", assignees: t.assignees || "", done: !!t.done })),
    milestones: rocks
      .filter((r) => !r.deleted)
      .flatMap((r) => (r.milestones || []).map((m) => ({ id: m.id, rock: r.title || "", title: m.title || "", done: !!m.done }))),
    rocks: rocks.map((r) => ({ id: r.id, title: r.title || "", owner: r.owner || "", done: !!r.done, deleted: !!r.deleted })),
    people: team.map((p) => ({ key: key(p), name: personName(p), email: p.email || "" })),
    items: items.map((i) => ({ title: i.title || "", duration: Number(i.duration) || 0 })),
  };
}

const byId = (list = []) => new Map(list.map((x) => [x.id, x]));

// What changed between two snapshots.
export function changesBetween(before, after) {
  const b = before || { issues: [], todos: [], milestones: [], people: [], items: [] };
  const bi = byId(b.issues), bt = byId(b.todos), bm = byId(b.milestones), br = byId(b.rocks);
  // Records saved before rocks were tracked have no rocks list; don't report every rock as changed.
  const hasRocks = Array.isArray(b.rocks);
  const afterRocks = after.rocks || [];
  const rockRow = (r) => ({ id: r.id, title: r.title, owner: r.owner });
  const newlyDone = (x, prev) => x.done && !(prev.get(x.id)?.done);
  const strip = ({ done, ...rest }) => rest; // eslint-disable-line no-unused-vars

  const beforePeople = new Set((b.people || []).map((p) => p.key));
  const afterPeople = new Set((after.people || []).map((p) => p.key));

  const beforeItems = new Map((b.items || []).map((i) => [i.title, i]));
  const afterItems = new Map((after.items || []).map((i) => [i.title, i]));
  const agenda_changes = [];
  if ((b.items || []).length) {
    for (const i of after.items) {
      const prev = beforeItems.get(i.title);
      if (!prev) agenda_changes.push(`Added "${i.title}" (${i.duration} min)`);
      else if (prev.duration !== i.duration) agenda_changes.push(`"${i.title}" changed from ${prev.duration} to ${i.duration} min`);
    }
    for (const i of b.items) if (!afterItems.has(i.title)) agenda_changes.push(`Removed "${i.title}"`);
    const order = (list) => list.map((i) => i.title).filter((t) => beforeItems.has(t) && afterItems.has(t)).join("|");
    if (!agenda_changes.length && order(b.items) !== order(after.items)) agenda_changes.push("Items were reordered");
  }

  return {
    issues_added: after.issues.filter((i) => !bi.has(i.id)).map(strip),
    issues_solved: after.issues.filter((i) => newlyDone(i, bi)).map(strip),
    todos_added: after.todos.filter((t) => !bt.has(t.id)).map(strip),
    todos_completed: after.todos.filter((t) => newlyDone(t, bt)).map(strip),
    milestones_added: after.milestones.filter((m) => !bm.has(m.id)).map(strip),
    milestones_completed: after.milestones.filter((m) => newlyDone(m, bm)).map(strip),
    rocks_added: hasRocks ? afterRocks.filter((r) => !br.has(r.id) && !r.deleted).map(rockRow) : [],
    rocks_completed: hasRocks ? afterRocks.filter((r) => r.done && !br.get(r.id)?.done).map(rockRow) : [],
    rocks_inactive: hasRocks ? afterRocks.filter((r) => r.deleted && br.has(r.id) && !br.get(r.id).deleted).map(rockRow) : [],
    people_added: (b.people || []).length ? after.people.filter((p) => !beforePeople.has(p.key)).map((p) => p.name) : [],
    people_removed: (b.people || []).filter((p) => !afterPeople.has(p.key)).map((p) => p.name),
    agenda_changes,
  };
}
