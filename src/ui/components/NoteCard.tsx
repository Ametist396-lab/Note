// Мы убрали сложную строчку "interface NoteCardProps" и импорт типа Note.
// Просто перечисляем в круглых скобках то, что принимает карточка.
export function NoteCard({ note, isActive, onSelect, onTogglePin, onDelete }) {

    // Новичковый способ сделать превью текста:
    // Берем первые 60 символов, а встроенная функция replace убирает переносы строк,
    // чтобы текст не ломал карточку и шел одной строкой.
    const previewText = note.content.slice(0, 60).replace(/\n/g, ' ');

    // Создаем понятную переменную для цвета рамки карточки
    const cardStyle = {
        borderLeftColor: note.color,
        borderLeftWidth: '4px'
    };

    return (
        <div
            // Здесь мы собираем строчку классов CSS. 
            // Если карточка активна (isActive === true), добавляем ей голубой фон.
            className={`p-3 rounded-lg cursor-pointer transition-all hover:bg-gray-100 border ${isActive ? 'bg-blue-50 border-blue-300' : 'border-transparent'
                }`}
            style={cardStyle}
            onClick={onSelect} // Кликнули на карточку — она выбралась
        >
            <div className="flex items-start justify-between gap-2">
                {/* Если у заметки нет названия, пишем "Без названия" с помощью оператора || */}
                <h3 className="font-medium text-sm flex-1 truncate">
                    {note.title || 'Без названия'}
                </h3>

                <div className="flex items-center gap-1 shrink-0">
                    {/* Кнопка закрепления заметки */}
                    <button
                        onClick={(e) => {
                            e.stopPropagation(); // МАГИЯ: останавливает клик, чтобы не выбралась сама карточка
                            onTogglePin();
                        }}
                        className="text-gray-400 hover:text-yellow-500 transition"
                    >
                        {note.isPinned ? '📌' : '📍'}
                    </button>

                    {/* Кнопка удаления */}
                    <button
                        onClick={(e) => {
                            e.stopPropagation(); // Тоже останавливаем клик, чтобы кнопка удаления просто удаляла
                            onDelete();
                        }}
                        className="text-gray-400 hover:text-red-500 transition"
                    >
                        🗑️
                    </button>
                </div>
            </div>

            {/* Показываем текст-превью, только если он вообще есть */}
            {previewText && (
                <p className="text-xs text-gray-500 mt-1 line-clamp-2">{previewText}</p>
            )}

            {/* Блок с тегами (показываем максимум 3 штуки, чтобы не захламлять) */}
            {note.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                    {note.tags.slice(0, 3).map((tag) => (
                        <span
                            key={tag}
                            className="text-xs bg-gray-200 px-1.5 py-0.5 rounded"
                            onClick={(e) => e.stopPropagation()} // Клик по тегу не должен выбирать заметку
                        >
                            {tag}
                        </span>
                    ))}
                    {/* Если тегов больше 3, пишем например "+2" */}
                    {note.tags.length > 3 && (
                        <span className="text-xs text-gray-400">+{note.tags.length - 3}</span>
                    )}
                </div>
            )}
        </div>
    );
}