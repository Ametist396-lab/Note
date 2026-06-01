import { useState } from 'react';
import { AppProvider } from './ui/context/AppContext';
import { Sidebar } from './ui/components/Sidebar';
import { MainPanel } from   './ui/components/MainPanel';
import { TasksPage } from './ui/components/TasksPage';
import { Button } from './ui/shared/Button';
import { ErrorBoundary } from './ui/shared/ErrorBoundary';

function AppContent() {
    const [mode, setMode] = useState<'notes' | 'tasks'>('notes');

    return (
        <div className="flex flex-col h-screen">
            <div className="flex justify-end p-2 gap-2 border-b">
                <Button variant={mode === 'notes' ? 'primary' : 'outline'} onClick={() => setMode('notes')}>
                    Заметки
                </Button>
                <Button variant={mode === 'tasks' ? 'primary' : 'outline'} onClick={() => setMode('tasks')}>
                    Задачи
                </Button>
            </div>
            <div className="flex flex-1 overflow-hidden">
                {mode === 'notes' && (
                    <>
                        <Sidebar />
                        <MainPanel />
                    </>
                )}
                {mode === 'tasks' && <TasksPage />}
            </div>
        </div>
    );
}

function App() {
    return (
        <ErrorBoundary>
            <AppProvider>
                <AppContent />
            </AppProvider>
        </ErrorBoundary>
    );
}

export default App;