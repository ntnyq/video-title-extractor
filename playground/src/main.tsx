import { createRoot } from 'react-dom/client'
import { App } from './App'
import { TooltipProvider } from './components/ui/tooltip'

const root = document.getElementById('root')

if (root) {
  createRoot(root).render(
    <TooltipProvider delayDuration={300}>
      <App />
    </TooltipProvider>,
  )
}
