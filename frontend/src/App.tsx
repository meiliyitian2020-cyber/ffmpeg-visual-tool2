import { DndProvider } from 'react-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend'
import { MainLayout } from './components/layout/MainLayout'
import { DebugConsole } from './components/debug/DebugConsole'
import './App.css'

function App() {
  return (
    <div className="app">
      <DndProvider backend={HTML5Backend}>
        <MainLayout />
        <DebugConsole />
      </DndProvider>
    </div>
  )
}

export default App

