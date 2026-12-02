import { useState } from "react";
import TeamSelect from "./TeamSelect";
import { api as base44 } from "@/api/m365";
import { Plus, Trash2, ChevronDown, ChevronUp, X, CheckCircle2, Pencil, Wand2, RotateCcw } from "lucide-react";
import QuickImport from "./QuickImport";

const genId = () => Math.random().toString(36).slice(2, 9);

const emptyForm = () => ({
  title: "", owner: "", start_date: "", due_date: "", on_track: true,
});

// Rock status: done:true = Complete, deleted:true = Inactive, neither = Active.

const emptyMilestone = () => ({ title: "", description: "", due_date: "" });

const todayIso = () => {
  const t = new Date();
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
};

// Milestones in date order; undated ones go last, keeping their added order.
const sortMilestones = (list) =>
  [...(list || [])]
    .map((m, i) => ({ m, i }))
    .sort((a, b) => {
      const da = a.m.due_date || "9999-99-99";
      const db = b.m.due_date || "9999-99-99";
      return da === db ? a.i - b.i : da < db ? -1 : 1;
    })
    .map((x) => x.m);

const shortDate = (d) => {
  if (!d) return "";
  const [y, m, day] = d.split("-").map(Number);
  return new Date(y, m - 1, day).toLocaleDateString(undefined, { month: "short", day: "numeric" });
};

function MilestoneForm({ value, onChange, onSave, onCancel, saveLabel }) {
  return (
    <div className="space-y-1.5 bg-white rounded-xl border border-neutral-200 p-2.5">
      <input
        autoFocus
        type="text"
        placeholder="Milestone title *"
        value={value.title}
        onChange={(e) => onChange({ ...value, title: e.target.value })}
        onKeyDown={(e) => e.key === "Enter" && onSave()}
        className="w-full text-xs font-medium text-neutral-800 placeholder:text-neutral-300 bg-transparent outline-none border-b border-neutral-100 pb-1"
      />
      <textarea
        placeholder="Description (optional): what done looks like, notes"
        value={value.description}
        rows={2}
        onChange={(e) => onChange({ ...value, description: e.target.value })}
        className="w-full text-xs text-neutral-600 placeholder:text-neutral-300 bg-transparent outline-none border-b border-neutral-100 pb-1 resize-y"
      />
      <div>
        <label className="text-[10px] text-neutral-400 uppercase tracking-wider">Date</label>
        <input
          type="date"
          value={value.due_date}
          onChange={(e) => onChange({ ...value, due_date: e.target.value })}
          className="w-full text-xs text-neutral-500 bg-transparent outline-none"
        />
      </div>
      <div className="flex gap-2 pt-0.5">
        <button onClick={onSave} disabled={!value.title.trim()}
          className="px-3 py-1 bg-rs-red text-white text-[10px] font-semibold rounded-lg hover:bg-rs-red-deep disabled:opacity-40 transition-colors">
          {saveLabel}
        </button>
        <button onClick={onCancel}
          className="px-3 py-1 text-[10px] text-neutral-400 hover:text-neutral-700 transition-colors">
          Cancel
        </button>
      </div>
    </div>
  );
}

function RockCard({ rock, onDelete, onUpdate, onComplete, team = [] }) {
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ title: rock.title, owner: rock.owner || "", start_date: rock.start_date || "", due_date: rock.due_date || "" });
  const [milestoneForm, setMilestoneForm] = useState(emptyMilestone());
  const [showMilestoneForm, setShowMilestoneForm] = useState(false);
  const [editingMilestoneId, setEditingMilestoneId] = useState(null);
  const [editMilestoneForm, setEditMilestoneForm] = useState(emptyMilestone());

  const milestones = sortMilestones(rock.milestones);
  const doneCount = milestones.filter((m) => m.done).length;
  const today = todayIso();
  const overdueCount = milestones.filter((m) => !m.done && m.due_date && m.due_date < today).length;

  const toggleOnTrack = () => onUpdate({ ...rock, on_track: !rock.on_track });

  const saveEdit = () => {
    if (!editForm.title.trim()) return;
    onUpdate({ ...rock, title: editForm.title.trim(), owner: editForm.owner.trim(), start_date: editForm.start_date, due_date: editForm.due_date });
    setEditing(false);
  };

  const addMilestone = () => {
    if (!milestoneForm.title.trim()) return;
    const milestone = {
      id: genId(),
      title: milestoneForm.title.trim(),
      description: milestoneForm.description.trim(),
      due_date: milestoneForm.due_date,
      done: false,
    };
    onUpdate({ ...rock, milestones: [...(rock.milestones || []), milestone] });
    setMilestoneForm(emptyMilestone());
    setShowMilestoneForm(false);
  };

  const toggleMilestoneDone = (id) => {
    const updated = (rock.milestones || []).map((m) =>
      m.id === id ? { ...m, done: !m.done } : m
    );
    onUpdate({ ...rock, milestones: updated });
  };

  const deleteMilestone = (id) => {
    onUpdate({ ...rock, milestones: (rock.milestones || []).filter((m) => m.id !== id) });
  };

  const startEditMilestone = (m) => {
    setShowMilestoneForm(false);
    setEditingMilestoneId(m.id);
    setEditMilestoneForm({ title: m.title, description: m.description || "", due_date: m.due_date || "" });
  };

  const saveEditMilestone = (id) => {
    if (!editMilestoneForm.title.trim()) return;
    const updated = (rock.milestones || []).map((m) =>
      m.id === id
        ? { ...m, title: editMilestoneForm.title.trim(), description: editMilestoneForm.description.trim(), due_date: editMilestoneForm.due_date }
        : m
    );
    onUpdate({ ...rock, milestones: updated });
    setEditingMilestoneId(null);
  };

  return (
    <div className="bg-neutral-50 rounded-2xl border border-neutral-100 overflow-hidden">
      <div className="p-3">
        {editing ? (
          <div className="space-y-1.5">
            <input
              autoFocus
              value={editForm.title}
              onChange={(e) => setEditForm((f) => ({ ...f, title: e.target.value }))}
              onKeyDown={(e) => e.key === "Enter" && saveEdit()}
              className="w-full text-sm font-semibold text-neutral-800 bg-white rounded-lg border border-neutral-200 px-2 py-1 outline-none"
            />
            <TeamSelect team={team} value={editForm.owner}
              onChange={(v) => setEditForm((f) => ({ ...f, owner: v }))} />
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] text-neutral-400 uppercase tracking-wider">Start Date</label>
                <input type="date" value={editForm.start_date}
                  onChange={(e) => setEditForm((f) => ({ ...f, start_date: e.target.value }))}
                  className="w-full text-xs text-neutral-600 bg-white rounded-lg border border-neutral-200 px-2 py-1 outline-none mt-0.5"
                />
              </div>
              <div>
                <label className="text-[10px] text-neutral-400 uppercase tracking-wider">Due Date</label>
                <input type="date" value={editForm.due_date}
                  onChange={(e) => setEditForm((f) => ({ ...f, due_date: e.target.value }))}
                  className="w-full text-xs text-neutral-600 bg-white rounded-lg border border-neutral-200 px-2 py-1 outline-none mt-0.5"
                />
              </div>
            </div>
            <div className="flex gap-2 pt-0.5">
              <button onClick={saveEdit} disabled={!editForm.title.trim()}
                className="px-3 py-1 bg-rs-red text-white text-[10px] font-semibold rounded-lg hover:bg-rs-red-deep disabled:opacity-40 transition-colors">
                Save
              </button>
              <button onClick={() => setEditing(false)}
                className="px-3 py-1 text-[10px] text-neutral-400 hover:text-neutral-700 transition-colors">
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-2">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-neutral-800 leading-snug">{rock.title}</p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-1">
                {rock.owner && <span className="text-xs text-neutral-400">{rock.owner}</span>}
                {rock.start_date && <span className="text-xs text-neutral-300">{rock.start_date}</span>}
                {rock.due_date && <span className="text-xs text-neutral-400">→ {rock.due_date}</span>}
                {milestones.length > 0 && (
                  <button onClick={() => setExpanded((v) => !v)}
                    className="text-xs text-neutral-400 hover:text-neutral-600" title="Milestones done">
                    {doneCount}/{milestones.length} milestones
                  </button>
                )}
                {overdueCount > 0 && (
                  <span className="text-[10px] font-semibold text-red-500">{overdueCount} overdue</span>
                )}
              </div>
              {milestones.length > 0 && (
                <div className="mt-1.5 h-1 bg-neutral-200 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full transition-all"
                    style={{ width: `${Math.round((doneCount / milestones.length) * 100)}%` }} />
                </div>
              )}
            </div>
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <button
                onClick={toggleOnTrack}
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full transition-colors ${
                  rock.on_track
                    ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                    : "bg-red-100 text-red-600 hover:bg-red-200"
                }`}
              >
                {rock.on_track ? "On Track" : "Off Track"}
              </button>
              <button
                onClick={() => onComplete(rock.id)}
                className="p-1 text-neutral-300 hover:text-emerald-500 hover:bg-emerald-50 rounded-lg transition-colors"
                title="Mark complete"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => { setEditing(true); setExpanded(true); }}
                className="p-1 text-neutral-300 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                title="Edit"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setExpanded((v) => !v)}
                className="p-1 text-neutral-300 hover:text-neutral-500 rounded-lg transition-colors"
                title={expanded ? "Hide milestones" : "Show milestones"}
              >
                {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              <button
                onClick={() => onDelete(rock.id)}
                title="Move to Inactive"
                className="p-1 text-neutral-300 hover:text-red-400 hover:bg-red-50 rounded-lg transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {expanded && (
        <div className="border-t border-neutral-100 px-3 pb-3 pt-2">
          <p className="text-[10px] font-semibold tracking-widest text-neutral-400 uppercase mb-2">Milestones</p>
          <div className="space-y-1.5">
            {milestones.length === 0 && !showMilestoneForm && (
              <p className="text-xs text-neutral-300">No milestones yet. Break the rock into steps, each with a date.</p>
            )}
            {milestones.map((m) => {
              const overdue = !m.done && m.due_date && m.due_date < today;
              return (
                <div key={m.id} className="group">
                  {editingMilestoneId === m.id ? (
                    <MilestoneForm
                      value={editMilestoneForm}
                      onChange={setEditMilestoneForm}
                      onSave={() => saveEditMilestone(m.id)}
                      onCancel={() => setEditingMilestoneId(null)}
                      saveLabel="Save"
                    />
                  ) : (
                    <div className="flex items-start gap-2 bg-white rounded-lg border border-neutral-100 px-2 py-1.5">
                      <button onClick={() => toggleMilestoneDone(m.id)} className="flex-shrink-0 mt-0.5" title={m.done ? "Mark not done" : "Mark done"}>
                        <CheckCircle2 className={`w-3.5 h-3.5 ${m.done ? "text-emerald-500" : "text-neutral-300 hover:text-emerald-400"}`} />
                      </button>
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs font-medium ${m.done ? "line-through text-neutral-300" : "text-neutral-700"}`}>{m.title}</p>
                        {m.description && (
                          <p className={`text-[11px] mt-0.5 whitespace-pre-line ${m.done ? "text-neutral-300" : "text-neutral-500"}`}>{m.description}</p>
                        )}
                      </div>
                      {m.due_date && (
                        <span className={`text-[10px] flex-shrink-0 mt-0.5 ${overdue ? "text-red-500 font-semibold" : m.done ? "text-neutral-300" : "text-neutral-400"}`}
                          title={overdue ? "Past due" : m.due_date}>
                          {shortDate(m.due_date)}
                        </span>
                      )}
                      <button onClick={() => startEditMilestone(m)} title="Edit milestone"
                        className="opacity-0 group-hover:opacity-100 p-0.5 text-neutral-300 hover:text-blue-400 transition-all">
                        <Pencil className="w-3 h-3" />
                      </button>
                      <button onClick={() => deleteMilestone(m.id)} title="Delete milestone"
                        className="opacity-0 group-hover:opacity-100 p-0.5 text-neutral-300 hover:text-red-400 transition-all">
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {showMilestoneForm && (
            <div className="mt-2">
              <MilestoneForm
                value={milestoneForm}
                onChange={setMilestoneForm}
                onSave={addMilestone}
                onCancel={() => { setShowMilestoneForm(false); setMilestoneForm(emptyMilestone()); }}
                saveLabel="Add"
              />
            </div>
          )}

          {!showMilestoneForm && (
            <button
              onClick={() => { setEditingMilestoneId(null); setShowMilestoneForm(true); }}
              className="mt-2 flex items-center gap-1 text-[10px] text-neutral-400 hover:text-neutral-600 transition-colors"
            >
              <Plus className="w-3 h-3" /> Add Milestone
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export const rockStatus = (r) => (r.deleted ? "inactive" : r.done ? "complete" : "active");

const STATUS_TABS = [
  { id: "active", label: "Active" },
  { id: "complete", label: "Complete" },
  { id: "inactive", label: "Inactive" },
];

// A completed or inactive rock, shown on its subtab with Restore (and, for inactive, Delete forever).
function ClosedRockCard({ rock, onRestore, onDeleteForever }) {
  const [confirming, setConfirming] = useState(false);
  const milestones = rock.milestones || [];
  const doneCount = milestones.filter((m) => m.done).length;
  const when = rock.done ? rock.completed_at : rock.inactive_at;
  return (
    <div className="bg-neutral-50 rounded-2xl border border-neutral-100 p-3 flex items-start gap-2">
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-semibold leading-snug ${rock.done ? "text-neutral-700" : "text-neutral-400"}`}>
          {rock.done && <CheckCircle2 className="inline w-3.5 h-3.5 text-emerald-500 mr-1 -mt-0.5" />}
          {rock.title}
        </p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-1">
          {rock.owner && <span className="text-xs text-neutral-400">{rock.owner}</span>}
          {rock.due_date && <span className="text-xs text-neutral-300">Due {rock.due_date}</span>}
          {milestones.length > 0 && <span className="text-xs text-neutral-400">{doneCount}/{milestones.length} milestones</span>}
          {when && (
            <span className="text-xs text-neutral-400">
              {rock.done ? "Completed" : "Made inactive"} {shortDate(when.slice(0, 10))}
            </span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-1 flex-shrink-0">
        <button onClick={() => onRestore(rock.id)} title="Move back to Active"
          className="flex items-center gap-1 px-2 py-1 text-[10px] font-semibold text-neutral-500 hover:text-neutral-800 hover:bg-neutral-100 rounded-lg transition-colors">
          <RotateCcw className="w-3 h-3" /> Restore
        </button>
        {onDeleteForever && (confirming ? (
          <>
            <button onClick={() => onDeleteForever(rock.id)}
              className="px-2 py-1 text-[10px] font-semibold text-white bg-red-500 hover:bg-red-600 rounded-lg transition-colors">
              Delete forever
            </button>
            <button onClick={() => setConfirming(false)}
              className="px-1.5 py-1 text-[10px] text-neutral-400 hover:text-neutral-700">Cancel</button>
          </>
        ) : (
          <button onClick={() => setConfirming(true)} title="Delete permanently"
            className="p-1 text-neutral-300 hover:text-red-400 hover:bg-red-50 rounded-lg transition-colors">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        ))}
      </div>
    </div>
  );
}

export default function RockTracker({ agenda, onClose }) {
  // All rocks (active, complete and inactive); each save writes the whole list.
  const [allRocks, setAllRocks] = useState(agenda.rocks || []);
  const [tab, setTab] = useState("active");
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [form, setForm] = useState(emptyForm());

  const rocks = allRocks.filter((r) => rockStatus(r) === "active");
  const shown = allRocks.filter((r) => rockStatus(r) === tab);
  const counts = {
    active: rocks.length,
    complete: allRocks.filter((r) => rockStatus(r) === "complete").length,
    inactive: allRocks.filter((r) => rockStatus(r) === "inactive").length,
  };

  const persist = async (updated) => {
    setAllRocks(updated);
    setSaving(true);
    try {
      await base44.entities.Agenda.update(agenda.id, { rocks: updated });
    } finally {
      setSaving(false);
    }
  };

  const handleAdd = async () => {
    if (!form.title.trim()) return;
    const newRock = {
      id: genId(),
      title: form.title.trim(),
      owner: form.owner.trim(),
      start_date: form.start_date,
      due_date: form.due_date,
      on_track: form.on_track,
      deleted: false,
      done: false,
      milestones: [],
    };
    setForm(emptyForm());
    setShowForm(false);
    await persist([...allRocks, newRock]);
  };

  const handleImport = async (found) => {
    const added = found.map((x) => ({
      id: genId(),
      title: x.title,
      owner: x.owner || "",
      start_date: "",
      due_date: x.due_date || "",
      on_track: true,
      deleted: false,
      done: false,
      milestones: (x.milestones || []).map((m) => ({ id: genId(), title: m.title, description: m.description || "", due_date: m.due_date || "", done: false })),
    }));
    setTab("active");
    await persist([...allRocks, ...added]);
  };

  const patch = (id, changes) => persist(allRocks.map((r) => (r.id === id ? { ...r, ...changes } : r)));

  // Trash on an active rock moves it to Inactive (it can be restored from there).
  const handleDelete = (id) => patch(id, { deleted: true, inactive_at: new Date().toISOString() });
  const handleComplete = (id) => patch(id, { done: true, deleted: false, completed_at: new Date().toISOString() });
  const handleRestore = (id) => patch(id, { done: false, deleted: false, completed_at: "", inactive_at: "" });
  const handleDeleteForever = (id) => persist(allRocks.filter((r) => r.id !== id));
  const handleUpdate = (updatedRock) => persist(allRocks.map((r) => (r.id === updatedRock.id ? updatedRock : r)));

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-white rounded-3xl w-full max-w-lg max-h-[85vh] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-neutral-100">
          <div>
            <h2 className="text-lg font-bold text-neutral-900">Rocks</h2>
            <p className="text-xs text-neutral-400 truncate max-w-xs">{agenda.title}</p>
          </div>
          <div className="flex items-center gap-2">
            {saving && <span className="text-xs text-neutral-400">Saving…</span>}
            <button onClick={onClose} className="p-2 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 rounded-xl transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Active / Complete / Inactive */}
        <div className="flex gap-1 px-6 pt-3">
          {STATUS_TABS.map((t) => (
            <button key={t.id} onClick={() => { setTab(t.id); if (t.id !== "active") setShowForm(false); }}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full transition-colors ${
                tab === t.id ? "bg-neutral-900 text-white" : "text-neutral-500 hover:bg-neutral-100"
              }`}>
              {t.label}
              <span className={`text-[10px] px-1.5 rounded-full ${tab === t.id ? "bg-white/20" : "bg-neutral-100 text-neutral-400"}`}>{counts[t.id]}</span>
            </button>
          ))}
        </div>

        {/* Rock list */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-2">
          {shown.length === 0 && !showForm && (
            <p className="text-sm text-neutral-400 text-center py-8">
              {tab === "active" ? "No active rocks. Add one below."
                : tab === "complete" ? "No completed rocks yet. Use the check mark on a rock to complete it."
                : "No inactive rocks. Deleted rocks land here so they can be restored."}
            </p>
          )}

          {tab === "active" && rocks.map((rock) => (
            <RockCard key={rock.id} rock={rock} onDelete={handleDelete} onUpdate={handleUpdate} onComplete={handleComplete} team={agenda.team || []} />
          ))}

          {tab !== "active" && shown.map((rock) => (
            <ClosedRockCard key={rock.id} rock={rock} onRestore={handleRestore}
              onDeleteForever={tab === "inactive" ? handleDeleteForever : undefined} />
          ))}

          {/* Add form */}
          {showForm && tab === "active" && (
            <div className="bg-neutral-50 rounded-2xl border border-neutral-200 p-4 space-y-2">
              <input
                autoFocus
                type="text"
                placeholder="Rock title *"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                className="w-full text-sm font-semibold text-neutral-800 placeholder:text-neutral-300 bg-transparent outline-none border-b border-neutral-200 pb-1"
              />
              <TeamSelect team={agenda.team || []} value={form.owner}
                onChange={(v) => setForm((f) => ({ ...f, owner: v }))} />
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-neutral-400 uppercase tracking-wider">Start Date</label>
                  <input
                    type="date"
                    value={form.start_date}
                    onChange={(e) => setForm((f) => ({ ...f, start_date: e.target.value }))}
                    className="w-full text-xs text-neutral-600 bg-transparent outline-none mt-0.5"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-neutral-400 uppercase tracking-wider">Due Date</label>
                  <input
                    type="date"
                    value={form.due_date}
                    onChange={(e) => setForm((f) => ({ ...f, due_date: e.target.value }))}
                    className="w-full text-xs text-neutral-600 bg-transparent outline-none mt-0.5"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, on_track: true }))}
                  className={`px-3 py-1 text-xs font-semibold rounded-full transition-colors ${form.on_track ? "bg-emerald-100 text-emerald-700" : "bg-neutral-100 text-neutral-400"}`}
                >
                  On Track
                </button>
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, on_track: false }))}
                  className={`px-3 py-1 text-xs font-semibold rounded-full transition-colors ${!form.on_track ? "bg-red-100 text-red-600" : "bg-neutral-100 text-neutral-400"}`}
                >
                  Off Track
                </button>
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  onClick={handleAdd}
                  disabled={!form.title.trim()}
                  className="px-4 py-1.5 bg-rs-red text-white text-xs font-semibold rounded-lg hover:bg-rs-red-deep disabled:opacity-40 transition-colors"
                >
                  Add Rock
                </button>
                <button
                  onClick={() => { setShowForm(false); setForm(emptyForm()); }}
                  className="px-4 py-1.5 text-xs text-neutral-500 hover:text-neutral-800 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        {!showForm && tab === "active" && (
          <div className="px-6 pb-5 flex gap-2">
            <button
              onClick={() => setShowForm(true)}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 border-2 border-dashed border-neutral-200 rounded-2xl text-sm text-neutral-400 hover:border-neutral-300 hover:text-neutral-600 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Rock
            </button>
            <button
              onClick={() => setShowImport(true)}
              title="Paste notes, a screenshot or a document"
              className="flex items-center justify-center gap-2 px-4 py-2.5 border-2 border-dashed border-neutral-200 rounded-2xl text-sm text-neutral-400 hover:border-neutral-300 hover:text-neutral-600 transition-colors"
            >
              <Wand2 className="w-4 h-4" />
              Quick Import
            </button>
          </div>
        )}
      </div>
      {showImport && (
        <QuickImport kind="rocks" team={agenda.team || []} existing={rocks.map((x) => x.title)}
          onImport={handleImport} onClose={() => setShowImport(false)} />
      )}
    </div>
  );
}