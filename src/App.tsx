import { ChatbotWidgetView } from './components/ChatbotWidgetView';
import { FullWorkspaceView } from './components/FullWorkspaceView';
import { getInitialView } from './lib/viewMode';

export default function App() {
  const version = getInitialView(
    window.location.search,
    document.referrer,
    window.self !== window.top
  );

  return (
    <div className="flex h-[100dvh] w-full overflow-hidden">
      {version === 'chatbot' ? <ChatbotWidgetView embedOnly /> : <FullWorkspaceView />}
    </div>
  );
}
