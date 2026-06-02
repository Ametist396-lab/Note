export interface Note {
    id: string;
    title: string;
    content: string;
    isPinned: boolean;
    tags: string[];
    color: string;
    order: number;
    updatedAt: number;
    // 1. Добавляем новое свойство. Знак вопроса означает, что при создании 
    // свойство может быть необязательным, но у готовой заметки оно будет всегда.
    type?: 'note' | 'todo';
}

// Это TypeScript-магия, которая создает тип для ввода данных, 
// убирая из Note поля 'id' и 'updatedAt'. Она подхватит наш type автоматически!
export type NoteInput = Omit<Note, 'id' | 'updatedAt'>;

// 2. В функции создания устанавливаем значение по умолчанию для type
export function createNote(input: NoteInput): Note {
    return {
        // Подставляем 'note' по умолчанию, но если в input.type придет 'todo',
        // то благодаря оператору ...input оно перезапишется на 'todo'
        type: 'note',
        ...input,
        id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
        updatedAt: Date.now(),
    };
}

// Функция обновления остается прежней, она автоматически умеет обновлять любые поля
export function updateNote(note: Note, updates: Partial<Note>): Note {
    return {
        ...note,
        ...updates,
        updatedAt: Date.now(),
    };
}