// Past meetings for one agenda: date, length, time per segment, notes, and what changed
// since the meeting before (issues, to-dos, rock milestones, people, agenda).
import { useState } from "react";
import {
  History, X, Clock, CheckCircle2, AlertCircle, ListTodo, ChevronDown, Flag, Users, ListOrdered, Check,
} from "lucide-react";

const fmt = (iso) => {
  if (!iso) return "";
  const d = new Date(iso.length === 10 ? `${iso}T12:00:00` : iso);
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
};
const time = (iso) => (iso ? new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : "");
const mins = (s) => ((s || 0) < 60 ? "under 1 min" : `${Math.round(s / 60)} min`);
const clock = (s) => {
  const t = Math.max(0, Math.round(s || 0));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};

function Section({ icon: Icon, title, color, rows }) {
  if (!rows || !rows.length) return null;
  return (
    <div>
      <p className={`text-[10px] font-semibold uppercase tracking-wider mb-1 flex items-center gap-1 ${color}`}>
        <Icon className="w-3 h-3" /> {title} ({rows.length})
      </p>
      <ul className="space-y-0.5 pl-4 list-disc marker:text-neutral-300">
        {rows.map((r, i) => <li key={i}>{r}</li>)}
      </ul>
    </div>
  );
}

const withWho = (title, who) => (who ? <>{title} <span className="text-neutral-400">— {who}</span></> : title);

function Details({ m }) {
  const c = m.changes || {};
  const segments = m.segments || [];
  const hasChanges = ["issues_added", "issues_solved", "todos_added", "todos_completed", "rocks_added", "rocks_completed", "rocks_inactive", "milestones_added", "milestones_completed", "people_added", "people_removed", "agenda_changes"]
    .some((k) => Array.isArray(c[k]) && c[k].length);
  const segmentNotes = segments.filter((s) => s.notes);

  return (
    <div className="px-4 pb-4 text-xs text-neutral-600 space-y-4 border-t border-neutral-100 pt-3">
      <p className="text-neutral-400">
        {time(m.started_at)}–{time(m.ended_at)}{m.run_by ? ` · run by ${m.run_by}` : ""}
      </p>

      {segments.length > 0 && (
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400 mb-1">Time by segment</p>
          <table className="w-full">
            <thead>
              <tr className="text-neutral-400 text-[10px] uppercase tracking-wider">
                <th className="text-left font-medium py-1">Segment</th>
                <th className="text-right font-medium py-1">Planned</th>
                <th className="text-right font-medium py-1">Actual</th>
              </tr>
            </thead>
            <tbody>
              {segments.map((s, i) => {
                const over = s.actual_seconds > s.planned_minutes * 60;
                return (
                  <tr key={i} className="border-t border-neutral-100">
                    <td className="py-1 pr-2">
                      <span className="inline-flex items-center gap-1">
                        {s.completed ? <Check className="w-3 h-3 text-emerald-500" /> : <span className="w-3" />}
                        {s.title}
                      </span>
                    </td>
                    <td className="py-1 text-right tabular-nums text-neutral-400">{s.planned_minutes}:00</td>
                    <td className={`py-1 text-right tabular-nums font-medium ${over ? "text-red-600" : "text-neutral-700"}`}>{clock(s.actual_seconds)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div>
        <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400 mb-1">Notes</p>
        {segmentNotes.length > 0 ? (
          <div className="space-y-2">
            {segmentNotes.map((s, i) => (
              <div key={i}>
                <p className="font-semibold text-neutral-800">{s.title}</p>
                <p className="whitespace-pre-wrap leading-relaxed">{s.notes}</p>
              </div>
            ))}
          </div>
        ) : m.notes ? (
          <p className="whitespace-pre-wrap leading-relaxed">{m.notes}</p>
        ) : (
          <p className="text-neutral-400">No notes were taken.</p>
        )}
      </div>

      {hasChanges && (
        <div className="space-y-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
            {m.changes_since ? `Changes since the meeting on ${fmt(m.changes_since)}` : "Changes during this meeting"}
          </p>
          <Section icon={AlertCircle} title="New issues" color="text-orange-600" rows={(c.issues_added || []).map((i) => withWho(i.title, i.owner))} />
          <Section icon={CheckCircle2} title="Issues solved" color="text-emerald-600" rows={(c.issues_solved || []).map((i) => withWho(i.title, i.owner))} />
          <Section icon={ListTodo} title="To-dos created" color="text-blue-600" rows={(c.todos_added || []).map((t) => withWho(t.title, t.assignees))} />
          <Section icon={CheckCircle2} title="To-dos completed" color="text-emerald-600" rows={(c.todos_completed || []).map((t) => withWho(t.title, t.assignees))} />
          <Section icon={Flag} title="Rocks added" color="text-violet-600" rows={(c.rocks_added || []).map((r) => withWho(r.title, r.owner))} />
          <Section icon={CheckCircle2} title="Rocks completed" color="text-emerald-600" rows={(c.rocks_completed || []).map((r) => withWho(r.title, r.owner))} />
          <Section icon={Flag} title="Rocks made inactive" color="text-neutral-500" rows={(c.rocks_inactive || []).map((r) => withWho(r.title, r.owner))} />
          <Section icon={Flag} title="Rock milestones added" color="text-violet-600" rows={(c.milestones_added || []).map((x) => withWho(x.title, x.rock))} />
          <Section icon={Flag} title="Rock milestones completed" color="text-violet-600" rows={(c.milestones_completed || []).map((x) => withWho(x.title, x.rock))} />
          <Section icon={Users} title="People added" color="text-sky-600" rows={c.people_added} />
          <Section icon={Users} title="People removed" color="text-neutral-500" rows={c.people_removed} />
          <Section icon={ListOrdered} title="Agenda changes" color="text-neutral-600" rows={c.agenda_changes} />
        </div>
      )}
    </div>
  );
}

export default function MeetingHistory({ agenda, onClose }) {
  const history = agenda.meeting_history || (agenda.last_meeting ? [agenda.last_meeting] : []);
  const [open, setOpen] = useState(history[0]?.id || null);

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[85vh] flex flex-col shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-5 border-b border-neutral-100">
          <div>
            <h2 className="text-lg font-bold text-neutral-900 flex items-center gap-2"><History className="w-4 h-4 text-neutral-400" /> Past meetings</h2>
            <p className="text-xs text-neutral-400 truncate max-w-xs">{agenda.title}</p>
          </div>
          <button onClick={onClose} className="p-2 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 rounded-xl"><X className="w-4 h-4" /></button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-2">
          {!history.length && (
            <p className="text-sm text-neutral-400 text-center py-10">
              No meetings recorded yet. A meeting is saved here when you finish it, or leave after at least a minute.
            </p>
          )}
          {history.map((m) => (
            <div key={m.id || m.ended_at} className="rounded-2xl border border-neutral-200">
              <button onClick={() => setOpen(open === m.id ? null : m.id)} className="w-full flex items-center gap-3 p-4 text-left">
                <div className="flex-1">
                  <p className="text-sm font-semibold text-neutral-900">
                    {fmt(m.date)}
                    {m.ended_early && <span className="ml-2 text-[10px] font-semibold uppercase tracking-wider text-amber-600">Ended early</span>}
                  </p>
                  <p className="text-xs text-neutral-500 mt-0.5 flex flex-wrap gap-x-3">
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {mins(m.duration_seconds)}{m.planned_minutes ? ` of ${m.planned_minutes} planned` : ""}</span>
                    <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> {m.items_completed}/{m.items_total} items</span>
                    {(m.changes?.issues_added || []).length > 0 && <span className="flex items-center gap-1 text-orange-600"><AlertCircle className="w-3 h-3" /> {m.changes.issues_added.length} new</span>}
                    {m.issues_solved > 0 && <span className="flex items-center gap-1 text-emerald-600"><AlertCircle className="w-3 h-3" /> {m.issues_solved} solved</span>}
                    {(m.todos_added > 0 || m.todos_completed > 0) && (
                      <span className="flex items-center gap-1 text-blue-600"><ListTodo className="w-3 h-3" /> +{m.todos_added || 0} / {m.todos_completed || 0} done</span>
                    )}
                    {(m.changes?.milestones_completed || []).length > 0 && (
                      <span className="flex items-center gap-1 text-violet-600"><Flag className="w-3 h-3" /> {m.changes.milestones_completed.length} milestones</span>
                    )}
                  </p>
                </div>
                <ChevronDown className={`w-4 h-4 text-neutral-300 transition-transform ${open === m.id ? "rotate-180" : ""}`} />
              </button>
              {open === m.id && <Details m={m} />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
