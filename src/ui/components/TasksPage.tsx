import { useState, useMemo } from 'react';
import { useNotes } from '../hooks/useNotes';
import { Button } from '../shared/Button';
import { ScrollArea } from '../shared/ScrollArea';
import { Checkbox } from '../shared/Checkbox';
import { parseTasksFromNote, syncAggregatedChanges, buildAggregatedMarkdown } from '../../core/utils/taskUtils';
import type { TaskItem } from '../../core/entities/Task';

export function TasksPage() {
    const { notes, updateNote } = useNotes();
    const [collapsedSections, setCollapsedSections] = useState<Set<string>>(new Set());
    const [aggregatedMarkdown, setAggregatedMarkdown] = useState('');
    const [isEditing, setIsEditing] = useState(false);

    const tasksByNote = useMemo(() => {
        const map = new Map<string, { noteId: string; tasks: TaskItem[] }>();
        for (const note of notes) {
            const tasks = parseTasksFromNote(note);
            if (tasks.length > 0) {
                map.set(note.title, { noteId: note.id, tasks });
            }
        }
        return map;
    }, [notes]);

    const totalTasks = useMemo(() => {
        let total = 0;
        const entries = Array.from(tasksByNote.values());
        for (let i = 0; i < entries.length; i++) {
            total += entries[i].tasks.length;
        }
        return total;
    }, [tasksByNote]);

    const completedTasks = useMemo(() => {
        let completed = 0;
        const entries = Array.from(tasksByNote.values());
        for (let i = 0; i < entries.length; i++) {
            completed += entries[i].tasks.filter((t: TaskItem) => t.checked).length;
        }
        return completed;
    }, [tasksByNote]);

    const toggleTask = (noteId: string, taskText: string) => {
        const note = notes.find((n) => n.id === noteId);
        if (!note) return;
        const newContent = note.content
            .split('\n')
            .map((line) => {
                const match = line.match(/^(-|\*)\s+\[([ x])\]\s+(.*)$/);
                if (match && match[3] === taskText) {
                    const newCheck = match[2] === 'x' ? ' ' : 'x';
                    return `${match[1]} [${newCheck}] ${match[3]}`;
                }
                return line;
            })
            .join('\n');
        updateNote(noteId, { content: newContent });
    };

    const toggleSection = (title: string) => {
        const newCollapsed = new Set(collapsedSections);
        if (newCollapsed.has(title)) {
            newCollapsed.delete(title);
        } else {
            newCollapsed.add(title);
        }
        setCollapsedSections(newCollapsed);
    };

    const handleAggregatedSave = () => {
        const updatedNotes = syncAggregatedChanges(notes, aggregatedMarkdown);
        for (let i = 0; i < updatedNotes.length; i++) {
            const note = updatedNotes[i];
            const original = notes.find((n) => n.id === note.id);
            if (original && original.content !== note.content) {
                updateNote(note.id, { content: note.content });
            }
        }
        setIsEditing(false);
    };

    const startEditing = () => {
        const map = new Map<string, TaskItem[]>();
        for (const note of notes) {
            const tasks = parseTasksFromNote(note);
            if (tasks.length) {
                map.set(note.title, tasks);
            }
        }
        setAggregatedMarkdown(buildAggregatedMarkdown(map));
        setIsEditing(true);
    };

    const deleteTask = (noteId: string, taskText: string) => {
        const note = notes.find((n) => n.id === noteId);
        if (!note) return;
        const newContent = note.content
            .split('\n')
            .filter((line) => {
                const match = line.match(/^(-|\*)\s+\[([ x])\]\s+(.*)$/);
                return !(match && match[3] === taskText);
            })
            .join('\n');
        updateNote(noteId, { content: newContent });
    };

    const addTask = (noteId: string, taskText: string) => {
        const note = notes.find((n) => n.id === noteId);
        if (!note || !taskText.trim()) return;
        const newContent = `${note.content}\n- [ ] ${taskText.trim()}`;
        updateNote(noteId, { content: newContent });
    };

    if (notes.length === 0) {
        return (
            <div className="flex-1 flex items-center justify-center text-gray-400">
                Нет заметок для отображения задач
            </div>
        );
    }

    return (
        <div className="flex-1 p-6 flex flex-col h-full">
            <div className="flex justify-between items-center mb-4">
                <div>
                    <h1 className="text-2xl font-bold">Задачи</h1>
                    <p className="text-sm text-gray-500">
                        Выполнено {completedTasks} из {totalTasks}
                    </p>
                </div>
                <div className="flex gap-2">
                    {!isEditing ? (
                        <Button onClick={startEditing}>Массовое редактирование</Button>
                    ) : (
                        <>
                            <Button onClick={handleAggregatedSave}>Сохранить изменения</Button>
                            <Button variant="outline" onClick={() => setIsEditing(false)}>
                                Отмена
                            </Button>
                        </>
                    )}
                </div>
            </div>

            {isEditing ? (
                <ScrollArea className="flex-1 border rounded p-4">
                    <textarea
                        value={aggregatedMarkdown}
                        onChange={(e) => setAggregatedMarkdown(e.target.value)}
                        className="w-full h-full min-h-[400px] font-mono text-sm p-2 border rounded"
                        placeholder="## Название заметки&#10;- [ ] задача 1&#10;- [x] задача 2"
                    />
                </ScrollArea>
            ) : (
                <ScrollArea className="flex-1">
                    <div className="space-y-6">
                        {Array.from(tasksByNote.entries()).map(([title, { noteId, tasks }]) => (
                            <div key={noteId} className="border rounded-lg overflow-hidden">
                                <button
                                    className="w-full text-left p-3 bg-gray-100 font-semibold flex justify-between items-center hover:bg-gray-200"
                                    onClick={() => toggleSection(title)}
                                >
                                    <span>{title}</span>
                                    <span>{collapsedSections.has(title) ? '▶' : '▼'}</span>
                                </button>
                                {!collapsedSections.has(title) && (
                                    <div className="p-3 space-y-2">
                                        {tasks.map((task, idx) => (
                                            <div key={idx} className="flex items-center gap-2 group">
                                                <Checkbox
                                                    checked={task.checked}
                                                    onChange={() => toggleTask(noteId, task.taskText)}
                                                />
                                                <span className={task.checked ? 'line-through text-gray-400' : ''}>
                                                    {task.taskText}
                                                </span>
                                                <button
                                                    className="ml-auto text-red-400 opacity-0 group-hover:opacity-100 transition"
                                                    onClick={() => deleteTask(noteId, task.taskText)}
                                                >
                                                    Удалить
                                                </button>
                                            </div>
                                        ))}
                                        <div className="mt-2">
                                            <input
                                                type="text"
                                                placeholder="+ Добавить задачу"
                                                className="w-full p-1 text-sm border rounded"
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                                                        addTask(noteId, e.currentTarget.value);
                                                        e.currentTarget.value = '';
                                                    }
                                                }}
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </ScrollArea>
            )}
        </div>
    );
}