import { useState, useEffect, useRef } from 'react';
import { XIcon } from '../common/Icons';
import { formatDateISO } from '../../contexts/TaskContext';

export function TaskModal({ isOpen, onClose, onSave, initialTask = null }) {
  const isEditing = Boolean(initialTask);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [status, setStatus] = useState('not_started');
  const [startDate, setStartDate] = useState(formatDateISO(new Date()));
  const [dueDate, setDueDate] = useState(formatDateISO(new Date()));
  const [group, setGroup] = useState('General');
  const [validationError, setValidationError] = useState('');

  const titleInputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      if (initialTask) {
        setTitle(initialTask.title || '');
        setDescription(initialTask.description || '');
        setPriority(initialTask.priority || 'medium');
        setStatus(initialTask.status || 'not_started');
        setStartDate(initialTask.start_date || formatDateISO(new Date()));
        setDueDate(initialTask.due_date || formatDateISO(new Date()));
        setGroup(initialTask.group || 'General');
      } else {
        setTitle('');
        setDescription('');
        setPriority('medium');
        setStatus('not_started');
        setStartDate(formatDateISO(new Date()));
        setDueDate(formatDateISO(new Date()));
        setGroup('General');
      }
      setValidationError('');
      setTimeout(() => {
        titleInputRef.current?.focus();
      }, 50);
    }
  }, [isOpen, initialTask]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setValidationError('Judul tugas harus diisi');
      titleInputRef.current?.focus();
      return;
    }

    onSave({
      title: title.trim(),
      description: description.trim(),
      priority,
      status,
      start_date: startDate,
      due_date: dueDate,
      group: group.trim() || 'General',
    });

    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
    >
      <div className="w-full max-w-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg shadow-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]">
          <h2 id="task-modal-title" className="text-base font-semibold text-[var(--text-primary)]">
            {isEditing ? 'Ubah Tugas' : 'Tambah Tugas Baru'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="p-1 rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] transition-colors focus:ring-1 focus:ring-[var(--border-strong)]"
          >
            <XIcon className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {validationError && (
            <div className="p-2.5 text-xs text-[var(--accent-urgent)] bg-[var(--accent-urgent-bg)] border border-[var(--accent-urgent)] rounded">
              {validationError}
            </div>
          )}

          <div>
            <label htmlFor="task-title" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Judul Tugas <span className="text-[var(--accent-urgent)]">*</span>
            </label>
            <input
              id="task-title"
              ref={titleInputRef}
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (validationError) setValidationError('');
              }}
              placeholder="Contoh: Implementasi endpoint autentikasi"
              className="w-full px-3 py-2 text-sm bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--border-strong)] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="task-description" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Deskripsi
            </label>
            <textarea
              id="task-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tambahkan detail ringkas atau catatan pengerjaan..."
              className="w-full px-3 py-2 text-sm bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--border-strong)] focus:outline-none resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="task-status" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Status
              </label>
              <select
                id="task-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
              >
                <option value="not_started">Belum Dimulai</option>
                <option value="in_progress">Sedang Berjalan</option>
                <option value="completed">Selesai</option>
              </select>
            </div>

            <div>
              <label htmlFor="task-priority" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Prioritas
              </label>
              <select
                id="task-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
              >
                <option value="low">Rendah</option>
                <option value="medium">Sedang</option>
                <option value="high">Tinggi</option>
                <option value="urgent">Mendesak</option>
              </select>
            </div>

            <div>
              <label htmlFor="task-group" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Kategori / Grup
              </label>
              <input
                id="task-group"
                type="text"
                value={group}
                onChange={(e) => setGroup(e.target.value)}
                placeholder="General"
                className="w-full px-2.5 py-1.5 text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="task-start-date" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Tanggal Mulai
              </label>
              <input
                id="task-start-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="task-due-date" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Tenggat Waktu (Due Date)
              </label>
              <input
                id="task-due-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] rounded transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 text-xs font-medium text-[var(--bg-surface)] bg-[var(--text-primary)] hover:opacity-90 rounded transition-opacity"
            >
              {isEditing ? 'Perbarui Tugas' : 'Simpan Tugas'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
