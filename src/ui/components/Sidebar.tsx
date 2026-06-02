import { useState } from 'react'; // Убрали useMemo, оставляем только useState
import { useNotes } from '../hooks/useNotes';
import { Button } from '../shared/Button';
import { Input } from '../shared/Input';
import { ScrollArea } from '../shared/ScrollArea';
import { NoteCard } from './NoteCard';

export function Sidebar() {
    // Достаем инструменты из нашего глобального хранилища заметок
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

    // Локальные состояния боковой панели
    const [showTagFilter, setShowTagFilter] = useState(false);
    const [tagLogic, setTagLogic] = useState('AND');
    const [tempSelectedTags, setTempSelectedTags] = useState(selectedTags);

    // НОВИЧКОВЫЙ СПОСОБ: Собираем список всех тегов без всяких сложных useMemo
    // Мы просто создаем функцию, которая пробегается по всем заметкам
    const getAllTags = () => {
        const list = [];
        for (let i = 0; i < notes.length; i++) {
            const note = notes[i];
            for (let j = 0; j < note.tags.length; j++) {
                const tag = note.tags[j];
                // Если такого тега еще нет в нашем списке, добавляем его
                if (!list.includes(tag)) {
                    list.push(tag);
                }
            }
        }
        return list.sort(); // Сортируем по алфавиту
    };

    const allTags = getAllTags(); // Получаем массив тегов

    const handleApplyTagFilter = () => {
        setSelectedTags(tempSelectedTags);
        setShowTagFilter(false);
    };

    // Функция выбора/отмены выбора тега в окошке фильтра
    const handleTagToggle = (tag) => {
        if (tempSelectedTags.includes(tag)) {
            // Если тег уже был выбран — убираем его (фильтруем массив)
            setTempSelectedTags(tempSelectedTags.filter((t) => t !== tag));
        } else {
            // Если не был — добавляем в список к остальным выбранным
            setTempSelectedTags([...tempSelectedTags, tag]);
        }
    };

    return (
        <aside className="w-80 border-r bg-gray-50 flex flex-col h-full">
            {/* Кнопка создания новой заметки */}
            <div className="flex gap-2 w-full">
                <Button onClick={() => createNote('note')} className="flex-1">
                    📝 Заметка
                </Button>
                <Button onClick={() => createNote('todo')} className="flex-1" variant="outline">
                    ☑️ Список задач
                </Button>
            </div>

            {/* Поле поиска */}
            <div className="px-4 pb-2">
                <Input
                    placeholder="Поиск заметок..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>

            {/* Панель сортировки и настроек */}
            <div className="px-4 pb-2 flex gap-2">
                <select
                    className="flex-1 p-1 border rounded text-sm"
                    value={sortBy}
                    // ИСПРАВЛЕНИЕ ЗДЕСЬ: используем "as" для уточнения типа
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
                <button className="p-1 border rounded text-sm px-2" onClick={() => setShowTagFilter(true)}>
                    🏷️ Теги
                </button>
                <button className="p-1 border rounded text-sm px-2" onClick={() => setBulkMode(true)}>
                    ☑ Выбрать
                </button>
            </div>

            {/* Модальное окно фильтрации тегов */}
            {showTagFilter && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-4 w-80">
                        <h3 className="font-bold mb-2">Фильтр по тегам</h3>

                        <div className="flex gap-2 mb-3">
                            <button
                                className={`flex-1 p-1 rounded ${tagLogic === 'AND' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
                                onClick={() => setTagLogic('AND')}
                            >
                                И (все)
                            </button>
                            <button
                                className={`flex-1 p-1 rounded ${tagLogic === 'OR' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
                                onClick={() => setTagLogic('OR')}
                            >
                                ИЛИ (любой)
                            </button>
                        </div>

                        {/* Список тегов с чекбоксами */}
                        <div className="max-h-60 overflow-auto space-y-1 mb-3">
                            {allTags.map((tag) => (
                                <label key={tag} className="flex items-center gap-2 cursor-pointer">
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

            {/* Сам список карточек заметок */}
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
                            Нет заметок <br />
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