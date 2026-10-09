import { useState, useEffect, useRef } from 'react';
import { XIcon } from '../atoms/Icons';
import { Button } from '../atoms/Button';
import { Input } from '../atoms/Input';
import { Textarea } from '../atoms/Textarea';
import { Select } from '../atoms/Select';
import { AlertBox } from '../molecules/AlertBox';
import { formatDateISO } from '../../contexts/TaskContext';

const STATUS_OPTIONS = [
  { value: 'not_started', label: 'Belum Dimulai' },
  { value: 'in_progress', label: 'Sedang Berjalan' },
  { value: 'completed', label: 'Selesai' },
];

const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Rendah' },
  { value: 'medium', label: 'Sedang' },
  { value: 'high', label: 'Tinggi' },
  { value: 'urgent', label: 'Mendesak' },
];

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
          <AlertBox type="error" message={validationError} />

          <Input
            ref={titleInputRef}
            label="Judul Tugas"
            required
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (validationError) setValidationError('');
            }}
            placeholder="Contoh: Implementasi endpoint autentikasi"
          />

          <Textarea
            label="Deskripsi"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Tambahkan detail ringkas atau catatan pengerjaan..."
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Select
              label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              options={STATUS_OPTIONS}
            />

            <Select
              label="Prioritas"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              options={PRIORITY_OPTIONS}
            />

            <Input
              label="Kategori / Grup"
              value={group}
              onChange={(e) => setGroup(e.target.value)}
              placeholder="General"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Tanggal Mulai"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />

            <Input
              label="Tenggat Waktu (Due Date)"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--border-subtle)]">
            <Button type="button" variant="ghost" size="sm" onClick={onClose}>
              Batal
            </Button>
            <Button type="submit" variant="primary" size="sm">
              {isEditing ? 'Perbarui Tugas' : 'Simpan Tugas'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
