import { useState } from 'react'; // Убрали useMemo
import { useNotes } from '../hooks/useNotes';
import { Button } from '../shared/Button';
import { ScrollArea } from '../shared/ScrollArea';
import { Checkbox } from '../shared/Checkbox';
import { parseTasksFromNote, syncAggregatedChanges, buildAggregatedMarkdown } from '../../core/utils/taskUtils';

export function TasksPage() {
    const { notes, updateNote } = useNotes();

    // Состояние для скрытия/раскрытия заметок (теперь это простой массив названий)
    const [collapsedSections, setCollapsedSections] = useState([]);
    const [aggregatedMarkdown, setAggregatedMarkdown] = useState('');
    const [isEditing, setIsEditing] = useState(false);

    // НОВИЧКОВЫЙ СПОСОБ: Группируем задачи по заметкам с помощью обычного массива объектов
    const getTasksByNote = () => {
        const result = [];
        for (let i = 0; i < notes.length; i++) {
            const note = notes[i];
            const tasks = parseTasksFromNote(note); // Используем утилиту для чтения задач

            if (tasks.length > 0) {
                result.push({
                    noteId: note.id,
                    title: note.title,
                    tasks: tasks
                });
            }
        }
        return result;
    };

    const tasksByNoteList = getTasksByNote();

    // Считаем общее число задач обычным циклом
    let totalTasks = 0;
    let completedTasks = 0;
    for (let i = 0; i < tasksByNoteList.length; i++) {
        const item = tasksByNoteList[i];
        totalTasks += item.tasks.length;

        // Считаем выполненные
        for (let j = 0; j < item.tasks.length; j++) {
            if (item.tasks[j].checked) {
                completedTasks++;
            }
        }
    }

    // Переключение галочки у задачи (выполнено / не выполнено)
    const toggleTask = (noteId, taskText) => {
        const note = notes.find((n) => n.id === noteId);
        if (!note) return;

        // Вместо сложных регулярных выражений бьем текст на строки
        const lines = note.content.split('\n');
        const updatedLines = [];

        for (let i = 0; i < lines.length; i++) {
            let line = lines[i];

            // Если строка содержит нашу задачу
            if (line.includes(taskText)) {
                if (line.includes('- [ ]')) {
                    line = line.replace('- [ ]', '- [x]');
                } else if (line.includes('- [x]')) {
                    line = line.replace('- [x]', '- [ ]');
                }
            }
            updatedLines.push(line);
        }

        updateNote(noteId, { content: updatedLines.join('\n') });
    };

    // Свернуть или развернуть блок заметки
    const toggleSection = (title) => {
        if (collapsedSections.includes(title)) {
            // Если уже скрыто — удаляем из списка скрытых
            setCollapsedSections(collapsedSections.filter((t) => t !== title));
        } else {
            // Если не скрыто — добавляем в список
            setCollapsedSections([...collapsedSections, title]);
        }
    };

    // Добавление новой задачи в конец заметки
    const addTask = (noteId, taskText) => {
        const note = notes.find((n) => n.id === noteId);
        if (!note || !taskText.trim()) return;

        const newContent = note.content + '\n- [ ] ' + taskText.trim();
        updateNote(noteId, { content: newContent });
    };

    // Удаление задачи из текста заметки
    const deleteTask = (noteId, taskText) => {
        const note = notes.find((n) => n.id === noteId);
        if (!note) return;

        const lines = note.content.split('\n');
        const updatedLines = [];

        for (let i = 0; i < lines.length; i++) {
            // Если строка НЕ содержит текст удаляемой задачи, оставляем её
            if (!lines[i].includes(taskText)) {
                updatedLines.push(lines[i]);
            }
        }

        updateNote(noteId, { content: updatedLines.join('\n') });
    };

    // Подготовка данных для массового редактирования
    const startEditing = () => {
        const map = new Map();
        for (let i = 0; i < notes.length; i++) {
            const tasks = parseTasksFromNote(notes[i]);
            if (tasks.length > 0) {
                map.set(notes[i].title, tasks);
            }
        }
        setAggregatedMarkdown(buildAggregatedMarkdown(map));
        setIsEditing(true);
    };

    // Сохранение массового редактирования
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
                            <Button variant="outline" onClick={() => setIsEditing(false)}>Отмена</Button>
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
                        placeholder="## Название заметки&#10;- [ ] задача 1"
                    />
                </ScrollArea>
            ) : (
                <ScrollArea className="flex-1">
                    <div className="space-y-6">
                        {tasksByNoteList.map((item) => (
                            <div key={item.noteId} className="border rounded-lg overflow-hidden">
                                <button
                                    className="w-full text-left p-3 bg-gray-100 font-semibold flex justify-between items-center hover:bg-gray-200"
                                    onClick={() => toggleSection(item.title)}
                                >
                                    <span>{item.title}</span>
                                    <span>{collapsedSections.includes(item.title) ? '▶' : '▼'}</span>
                                </button>

                                {!collapsedSections.includes(item.title) && (
                                    <div className="p-3 space-y-2">
                                        {item.tasks.map((task, idx) => (
                                            <div key={idx} className="flex items-center gap-2 group">
                                                <Checkbox
                                                    checked={task.checked}
                                                    onChange={() => toggleTask(item.noteId, task.taskText)}
                                                />
                                                <span className={task.checked ? 'line-through text-gray-400' : ''}>
                                                    {task.taskText}
                                                </span>
                                                <button
                                                    className="ml-auto text-red-400 opacity-0 group-hover:opacity-100 transition"
                                                    onClick={() => deleteTask(item.noteId, task.taskText)}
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
                                                        addTask(item.noteId, e.currentTarget.value);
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