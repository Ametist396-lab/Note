import { useState, useCallback } from 'react';
import { useNotes } from '../hooks/useNotes';
import { Button } from '../shared/Button';
import { Input } from '../shared/Input';
import { SaveStatusIndicator } from '../shared/SaveStatusIndicator';
import { ScrollArea } from '../shared/ScrollArea';
import type { Note } from '../../core/entities/Note';

export function MainPanel() {
    const {
        activeNote,
        updateNote,
        saveStatus,
        setSaveStatus,
        exportToAnki,
    } = useNotes();

    const [title, setTitle] = useState(activeNote?.title || '');
    const [content, setContent] = useState(activeNote?.content || '');
    const [tagInput, setTagInput] = useState('');
    const [showColorPicker, setShowColorPicker] = useState(false);

    // При смене activeNote обновляем локальное состояние без useEffect
    const handleNoteChange = useCallback(() => {
        if (activeNote) {
            setTitle(activeNote.title);
            setContent(activeNote.content);
        }
    }, [activeNote]);

    // Вызываем обновление при смене заметки
    if (activeNote && (activeNote.title !== title || activeNote.content !== content)) {
        handleNoteChange();
    }

    const debouncedSave = useCallback(
        (id: string, updates: Partial<Note>) => {
            setSaveStatus('typing');
            const timer = setTimeout(() => {
                updateNote(id, updates);
                setSaveStatus('saving');
                setTimeout(() => setSaveStatus('saved'), 500);
            }, 1000);
            return () => clearTimeout(timer);
        },
        [updateNote, setSaveStatus],
    );

    const handleTitleChange = (value: string) => {
        setTitle(value);
        if (activeNote) {
            debouncedSave(activeNote.id, { title: value });
        }
    };

    const handleContentChange = (value: string) => {
        setContent(value);
        if (activeNote) {
            debouncedSave(activeNote.id, { content: value });
        }
    };

    const handleAddTag = () => {
        if (!activeNote || !tagInput.trim()) return;
        const newTag = tagInput.trim().toLowerCase();
        if (!activeNote.tags.includes(newTag)) {
            updateNote(activeNote.id, { tags: [...activeNote.tags, newTag] });
        }
        setTagInput('');
    };

    const handleRemoveTag = (tag: string) => {
        if (activeNote) {
            updateNote(activeNote.id, {
                tags: activeNote.tags.filter((t) => t !== tag),
            });
        }
    };

    const handleColorChange = (color: string) => {
        if (activeNote) {
            updateNote(activeNote.id, { color });
            setShowColorPicker(false);
        }
    };

    const colors = ['#ffffff', '#fecaca', '#fed7aa', '#fef08a', '#bbf7d0', '#bfdbfe', '#ddd6fe'];

    if (!activeNote) {
        return (
            <div className="flex-1 flex items-center justify-center text-gray-400">
                Выберите заметку или создайте новую
            </div>
        );
    }

    return (
        <div className="flex-1 flex flex-col h-full">
            <div className="border-b p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-1">
                        <button
                            className="w-8 h-8 rounded border"
                            style={{ backgroundColor: activeNote.color }}
                            onClick={() => setShowColorPicker(!showColorPicker)}
                        />
                        <Input
                            value={title}
                            onChange={(e) => handleTitleChange(e.target.value)}
                            placeholder="Заголовок заметки"
                            className="text-xl font-bold"
                        />
                    </div>
                    <Button onClick={exportToAnki}>Экспорт в Anki</Button>
                    <SaveStatusIndicator status={saveStatus} />
                </div>

                {showColorPicker && (
                    <div className="flex gap-2 p-2 border rounded bg-white">
                        {colors.map((color) => (
                            <button
                                key={color}
                                className="w-8 h-8 rounded-full border"
                                style={{ backgroundColor: color }}
                                onClick={() => handleColorChange(color)}
                            />
                        ))}
                    </div>
                )}

                <div className="flex flex-wrap gap-2 items-center">
                    {activeNote.tags.map((tag) => (
                        <span
                            key={tag}
                            className="bg-gray-200 px-2 py-1 rounded text-sm flex items-center gap-1"
                        >
                            {tag}
                            <button onClick={() => handleRemoveTag(tag)} className="text-red-500">
                                ×
                            </button>
                        </span>
                    ))}
                    <Input
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
                        placeholder="Новый тег..."
                        className="w-32 text-sm"
                    />
                </div>
            </div>

            <ScrollArea className="flex-1 p-4">
                <textarea
                    value={content}
                    onChange={(e) => handleContentChange(e.target.value)}
                    placeholder="Текст заметки (Markdown)..."
                    className="w-full h-full min-h-[500px] p-2 font-mono text-sm border rounded resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
            </ScrollArea>
        </div>
    );
}