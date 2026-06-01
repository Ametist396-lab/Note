import { useState, useMemo } from 'react';
import { useNotes } from '../hooks/useNotes';
import { Button } from '../shared/Button';
import { Input } from '../shared/Input';
import { ScrollArea } from '../shared/ScrollArea';
import { NoteCard } from './NoteCard';

export function Sidebar() {
    const {
        notes,
        activeNoteId,
        setActiveNoteId,
        searchQuery,
        setSearchQuery,
        selectedTags,
        setSelectedTags,
        sortBy,
        setSortBy,
        sortOrder,
        setSortOrder,
        createNote,
        togglePin,
        deleteNote,
        setBulkMode,
    } = useNotes();

    const [showTagFilter, setShowTagFilter] = useState(false);
    const [tagLogic, setTagLogic] = useState<'AND' | 'OR'>('AND');
    const [tempSelectedTags, setTempSelectedTags] = useState<string[]>(selectedTags);

    const allTags = useMemo(() => {
        const tagsSet = new Set<string>();
        notes.forEach((note) => note.tags.forEach((tag) => tagsSet.add(tag)));
        return Array.from(tagsSet).sort();
    }, [notes]);

    const handleApplyTagFilter = () => {
        setSelectedTags(tempSelectedTags);
        setShowTagFilter(false);
    };

    const handleTagToggle = (tag: string) => {
        setTempSelectedTags((prev) =>
            prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
        );
    };

    return (
        <aside className="w-80 border-r bg-gray-50 flex flex-col h-full">
            <div className="p-4">
                <Button onClick={createNote} className="w-full">
                    + Новая заметка
                </Button>
            </div>

            <div className="px-4 pb-2">
                <Input
                    placeholder="Поиск заметок..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>

            <div className="px-4 pb-2 flex gap-2">
                <select
                    className="flex-1 p-1 border rounded text-sm"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as 'default' | 'priority' | 'updated')}
                >
                    <option value="default">По умолчанию</option>
                    <option value="priority">По приоритету</option>
                    <option value="updated">По дате</option>
                </select>
                <button
                    className="p-1 border rounded text-sm w-8"
                    onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                >
                    {sortOrder === 'asc' ? '↑' : '↓'}
                </button>
                <button
                    className="p-1 border rounded text-sm px-2"
                    onClick={() => setShowTagFilter(true)}
                >
                    🏷️ Теги
                </button>
                <button
                    className="p-1 border rounded text-sm px-2"
                    onClick={() => setBulkMode(true)}
                >
                    ☑ Выбрать
                </button>
            </div>

            {showTagFilter && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-4 w-80">
                        <h3 className="font-bold mb-2">Фильтр по тегам</h3>

                        <div className="flex gap-2 mb-3">
                            <button
                                className={`flex-1 p-1 rounded ${tagLogic === 'AND' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
                                onClick={() => setTagLogic('AND')}
                            >
                                И (все теги)
                            </button>
                            <button
                                className={`flex-1 p-1 rounded ${tagLogic === 'OR' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
                                onClick={() => setTagLogic('OR')}
                            >
                                ИЛИ (любой тег)
                            </button>
                        </div>

                        <div className="max-h-60 overflow-auto space-y-1 mb-3">
                            {allTags.map((tag) => (
                                <label key={tag} className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        checked={tempSelectedTags.includes(tag)}
                                        onChange={() => handleTagToggle(tag)}
                                    />
                                    <span>{tag}</span>
                                </label>
                            ))}
                            {allTags.length === 0 && <p className="text-gray-400 text-sm">Нет тегов</p>}
                        </div>

                        <div className="flex gap-2">
                            <Button onClick={handleApplyTagFilter}>Применить</Button>
                            <Button
                                variant="outline"
                                onClick={() => {
                                    setTempSelectedTags([]);
                                    setSelectedTags([]);
                                    setShowTagFilter(false);
                                }}
                            >
                                Сбросить
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            <ScrollArea className="flex-1">
                <div className="space-y-1 p-2">
                    {notes.map((note) => (
                        <NoteCard
                            key={note.id}
                            note={note}
                            isActive={activeNoteId === note.id}
                            onSelect={() => setActiveNoteId(note.id)}
                            onTogglePin={() => togglePin(note.id)}
                            onDelete={() => deleteNote(note.id)}
                        />
                    ))}
                    {notes.length === 0 && (
                        <div className="text-center text-gray-400 py-8">
                            Нет заметок
                            <br />
                            <Button variant="outline" onClick={createNote} className="mt-2">
                                Создать первую заметку
                            </Button>
                        </div>
                    )}
                </div>
            </ScrollArea>
        </aside>
    );
}