import { XIcon } from '../common/Icons';

export function PomodoroSettingsPanel({
  tempFocus,
  tempShortBreak,
  tempLongBreak,
  onChangeFocus,
  onChangeShortBreak,
  onChangeLongBreak,
  onSave,
  onClose,
}) {
  return (
    <div className="p-4 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg shadow-sm space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
          Pengaturan Durasi Sesi (Menit)
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup pengaturan"
          className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <XIcon className="w-4 h-4" />
        </button>
      </div>

      <form onSubmit={onSave} className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
        <div>
          <label htmlFor="focus-mins" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
            Sesi Fokus
          </label>
          <input
            id="focus-mins"
            type="number"
            min="1"
            max="120"
            value={tempFocus}
            onChange={(e) => onChangeFocus(e.target.value)}
            className="w-full px-2.5 py-1.5 text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="short-break-mins" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
            Istirahat Pendek
          </label>
          <input
            id="short-break-mins"
            type="number"
            min="1"
            max="60"
            value={tempShortBreak}
            onChange={(e) => onChangeShortBreak(e.target.value)}
            className="w-full px-2.5 py-1.5 text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="long-break-mins" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
            Istirahat Panjang
          </label>
          <input
            id="long-break-mins"
            type="number"
            min="1"
            max="60"
            value={tempLongBreak}
            onChange={(e) => onChangeLongBreak(e.target.value)}
            className="w-full px-2.5 py-1.5 text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
          />
        </div>

        <div className="sm:col-span-3 flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            Batal
          </button>
          <button
            type="submit"
            className="px-3.5 py-1 text-xs font-medium bg-[var(--text-primary)] text-[var(--bg-surface)] rounded"
          >
            Simpan Durasi
          </button>
        </div>
      </form>
    </div>
  );
}
