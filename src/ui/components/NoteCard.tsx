
import type { Note } from '../../core/entities/Note';

interface NoteCardProps {
    note: Note;
    isActive: boolean;
    onSelect: () => void;
    onTogglePin: () => void;
    onDelete: () => void;
}

export function NoteCard({
    note,
    isActive,
    onSelect,
    onTogglePin,
    onDelete,
}: NoteCardProps) {
    const previewText = note.content.slice(0, 60).replace(/\n/g, ' ');

    return (
        <div
            className={`p-3 rounded-lg cursor-pointer transition-all hover:bg-gray-100 border ${isActive ? 'bg-blue-50 border-blue-300' : 'border-transparent'
                }`}
            style={{ borderLeftColor: note.color, borderLeftWidth: '4px' }}
            onClick={onSelect}
        >
            <div className="flex items-start justify-between gap-2">
                <h3 className="font-medium text-sm flex-1 truncate">{note.title || 'Без названия'}</h3>
                <div className="flex items-center gap-1 shrink-0">
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onTogglePin();
                        }}
                        className="text-gray-400 hover:text-yellow-500 transition"
                    >
                        {note.isPinned ? '📌' : '📍'}
                    </button>
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onDelete();
                        }}
                        className="text-gray-400 hover:text-red-500 transition"
                    >
                        🗑️
                    </button>
                </div>
            </div>
            {previewText && (
                <p className="text-xs text-gray-500 mt-1 line-clamp-2">{previewText}</p>
            )}
            {note.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                    {note.tags.slice(0, 3).map((tag) => (
                        <span
                            key={tag}
                            className="text-xs bg-gray-200 px-1.5 py-0.5 rounded"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {tag}
                        </span>
                    ))}
                    {note.tags.length > 3 && (
                        <span className="text-xs text-gray-400">+{note.tags.length - 3}</span>
                    )}
                </div>
            )}
        </div>
    );
}