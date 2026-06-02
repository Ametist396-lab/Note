import { useState, useEffect } from 'react';
import { useNotes } from '../hooks/useNotes';
import { Button } from '../shared/Button';
import { Input } from '../shared/Input';
import { SaveStatusIndicator } from '../shared/SaveStatusIndicator';
import { ScrollArea } from '../shared/ScrollArea';
import { Checkbox } from '../shared/Checkbox';

// ========================================================
// 1. КОМПОНЕНТ ДЛЯ ОБЫЧНОЙ ТЕКСТОВОЙ ЗАМЕТКИ
// ========================================================
function NoteEditor({ activeNote, updateNote, setSaveStatus }) {
    const [content, setContent] = useState(activeNote.content);

    // ИСПРАВЛЕНИЕ: Добавили все пропущенные переменные в массив зависимостей в самом конце!
    useEffect(() => {
        // Если текст совпадает с тем, что уже в базе — ничего не делаем
        if (content === activeNote.content) return;

        setSaveStatus('typing');

        const timer = setTimeout(() => {
            setSaveStatus('saving');
            updateNote(activeNote.id, { content: content });
            setSaveStatus('saved');
        }, 1000);

        return () => clearTimeout(timer);
    }, [content, activeNote.content, activeNote.id, updateNote, setSaveStatus]);
    // Теперь React спокоен: он видит каждую переменную, которая участвует в эффекте

    return (
        <ScrollArea className="flex-1 p-4">
            <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Текст заметки (Markdown)..."
                className="w-full h-full min-h-[500px] p-2 font-mono text-sm border rounded resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
        </ScrollArea>
    );
}

// ========================================================
// 2. КОМПОНЕНТ ДЛЯ ИНТЕРАКТИВНОГО СПИСКА ЗАДАЧ
// ========================================================
function TasksEditor({ activeNote, updateNote }) {
    const lines = activeNote.content.split('\n');

    const handleToggleTask = (indexToToggle) => {
        const updatedLines = [...lines];
        const currentLine = updatedLines[indexToToggle];

        if (currentLine.includes('- [ ]')) {
            updatedLines[indexToToggle] = currentLine.replace('- [ ]', '- [x]');
        } else if (currentLine.includes('- [x]')) {
            updatedLines[indexToToggle] = currentLine.replace('- [x]', '- [ ]');
        }

        updateNote(activeNote.id, { content: updatedLines.join('\n') });
    };

    const handleAddTask = (text) => {
        if (!text.trim()) return;

        const newContent = activeNote.content.trim() === ''
            ? `- [ ] ${text.trim()}`
            : `${activeNote.content}\n- [ ] ${text.trim()}`;

        updateNote(activeNote.id, { content: newContent });
    };

    const handleDeleteTask = (indexToDelete) => {
        const updatedLines = [...lines];
        updatedLines.splice(indexToDelete, 1);
        updateNote(activeNote.id, { content: updatedLines.join('\n') });
    };

    return (
        <ScrollArea className="flex-1 p-4">
            <div className="space-y-3 max-w-xl mx-auto mt-4">
                <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">
                    Список дел:
                </h2>

                {lines.map((line, idx) => {
                    const isChecked = line.includes('- [x]');
                    const isUnchecked = line.includes('- [ ]');

                    if (!isChecked && !isUnchecked && line.trim() === '') return null;

                    const cleanTaskText = line.replace('- [ ]', '').replace('- [x]', '').trim();

                    return (
                        <div key={idx} className="flex items-center gap-3 p-2.5 border rounded-lg bg-white group shadow-sm hover:border-gray-300 transition-colors">
                            <Checkbox
                                checked={isChecked}
                                onChange={() => handleToggleTask(idx)}
                            />
                            <span className={`text-sm ${isChecked ? 'line-through text-gray-400' : 'text-gray-800'}`}>
                                {cleanTaskText || <span className="text-gray-300 italic">Пустая задача</span>}
                            </span>
                            <button
                                type="button"
                                onClick={() => handleDeleteTask(idx)}
                                className="ml-auto text-red-400 hover:text-red-600 text-sm opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                                🗑️
                            </button>
                        </div>
                    );
                })}

                <div className="mt-6">
                    <Input
                        placeholder="+ Добавить новую задачу (Нажмите Enter)..."
                        className="w-full shadow-sm"
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                handleAddTask(e.currentTarget.value);
                                e.currentTarget.value = '';
                            }
                        }}
                    />
                </div>
            </div>
        </ScrollArea>
    );
}

// ========================================================
// 3. ГЛАВНЫЙ КОМПОНЕНТ (ОБЩАЯ ШАПКА + ПЕРЕКЛЮЧАТЕЛЬ)
// ========================================================
export function MainPanel() {
    const {
        activeNote,
        updateNote,
        saveStatus,
        setSaveStatus,
        exportToAnki,
    } = useNotes();

    const [tagInput, setTagInput] = useState('');
    const [showColorPicker, setShowColorPicker] = useState(false);

    const colors = ['#ffffff', '#fecaca', '#fed7aa', '#fef08a', '#bbf7d0', '#bfdbfe', '#ddd6fe'];

    if (!activeNote) {
        return (
            <div className="flex-1 flex items-center justify-center text-gray-400">
                Выберите элемент из списка или создайте новый
            </div>
        );
    }

    const handleAddTag = () => {
        const newTag = tagInput.trim().toLowerCase();
        if (!newTag) return;

        if (!activeNote.tags.includes(newTag)) {
            updateNote(activeNote.id, { tags: [...activeNote.tags, newTag] });
        }
        setTagInput('');
    };

    const handleRemoveTag = (tagToRemove) => {
        const filteredTags = activeNote.tags.filter((t) => t !== tagToRemove);
        updateNote(activeNote.id, { tags: filteredTags });
    };

    return (
        <div className="flex-1 flex flex-col h-full" key={activeNote.id}>
            <div className="border-b p-4 space-y-3 bg-white">
                <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-1">
                        <button
                            type="button"
                            className="w-8 h-8 rounded border shrink-0"
                            style={{ backgroundColor: activeNote.color || '#ffffff' }}
                            onClick={() => setShowColorPicker(!showColorPicker)}
                        />
                        <Input
                            value={activeNote.title}
                            onChange={(e) => updateNote(activeNote.id, { title: e.target.value })}
                            placeholder={activeNote.type === 'todo' ? 'Название списка задач...' : 'Заголовок заметки...'}
                            className="text-xl font-bold"
                        />
                    </div>
                    {activeNote.type !== 'todo' && (
                        <Button onClick={exportToAnki}>Экспорт в Anki</Button>
                    )}
                    {/* ИСПРАВЛЕНИЕ: Переменная saveStatus теперь честно используется внутри этого компонента */}
                    <SaveStatusIndicator status={saveStatus} />
                </div>

                {showColorPicker && (
                    <div className="flex gap-2 p-2 border rounded bg-white shadow-sm absolute z-10 mt-1">
                        {colors.map((color) => (
                            <button
                                key={color}
                                type="button"
                                className="w-8 h-8 rounded-full border hover:scale-105 transition-transform"
                                style={{ backgroundColor: color }}
                                onClick={() => {
                                    updateNote(activeNote.id, { color: color });
                                    setShowColorPicker(false);
                                }}
                            />
                        ))}
                    </div>
                )}

                <div className="flex flex-wrap gap-2 items-center">
                    {activeNote.tags.map((tag) => (
                        <span key={tag} className="bg-gray-200 px-2 py-1 rounded text-sm flex items-center gap-1">
                            {tag}
                            <button type="button" onClick={() => handleRemoveTag(tag)} className="text-red-500 font-bold ml-0.5">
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

            {activeNote.type === 'todo' ? (
                <TasksEditor
                    activeNote={activeNote}
                    updateNote={updateNote}
                />
            ) : (
                <NoteEditor
                    activeNote={activeNote}
                    updateNote={updateNote}
                    setSaveStatus={setSaveStatus}
                />
            )}
        </div>
    );
}