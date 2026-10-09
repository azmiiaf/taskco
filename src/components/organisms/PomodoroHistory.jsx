import { CheckIcon, ClockIcon } from '../common/Icons';

export function PomodoroHistory({ history }) {
  return (
    <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg p-4 sm:p-5 space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
          Riwayat Sesi Selesai ({history.length})
        </h2>
        <ClockIcon className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
      </div>

      {history.length === 0 ? (
        <p className="text-xs text-[var(--text-secondary)] py-3 text-center">
          Belum ada sesi yang selesai dicatat hari ini.
        </p>
      ) : (
        <div className="divide-y divide-[var(--border-subtle)] max-h-56 overflow-y-auto">
          {history.slice(0, 10).map((record) => (
            <div key={record.id} className="py-2.5 flex items-center justify-between text-xs">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 font-medium text-[var(--text-primary)]">
                  <CheckIcon className="w-3 h-3 text-[var(--accent-success)]" />
                  <span>
                    Sesi {record.mode === 'focus' ? 'Fokus' : 'Istirahat'} ({record.durationMinutes} menit)
                  </span>
                </div>
                {record.taskTitle && (
                  <p className="text-[11px] text-[var(--text-secondary)] pl-5">
                    Tugas: {record.taskTitle}
                  </p>
                )}
              </div>

              <span className="text-[11px] text-[var(--text-muted)] shrink-0">
                {new Date(record.completedAt).toLocaleTimeString('id-ID', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
