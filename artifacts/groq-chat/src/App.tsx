import { useState, useEffect } from "react";
import { ThemeProvider } from "./components/theme-provider";
import { Sidebar } from "./components/sidebar";
import { ChatArea } from "./components/chat-area";
import { SettingsModal } from "./components/settings-modal";
import { useGroqChat } from "./hooks/use-groq-chat";
import { Menu } from "lucide-react";
import { Button } from "./components/ui/button";

function AppContent() {
  const chat = useGroqChat();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Close sidebar on mobile when a conversation is selected
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setSidebarOpen(true);
      } else {
        setSidebarOpen(false);
      }
    };
    
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="flex h-[100dvh] w-full overflow-hidden bg-background text-foreground">
      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-14 border-b border-border bg-background z-20 flex items-center px-4 justify-between">
        <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(!sidebarOpen)}>
          <Menu className="h-5 w-5" />
        </Button>
        <div className="font-semibold text-sm">GroqChat</div>
        <div className="w-9" /> {/* Spacer */}
      </div>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black/50 z-30" 
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed md:relative z-40 h-full w-64 flex-shrink-0 transition-transform duration-200 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <Sidebar 
          chat={chat} 
          onOpenSettings={() => setSettingsOpen(true)} 
          onSelect={() => window.innerWidth < 768 && setSidebarOpen(false)}
        />
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden pt-14 md:pt-0">
        <ChatArea chat={chat} />
      </div>

      <SettingsModal 
        open={settingsOpen} 
        onOpenChange={setSettingsOpen} 
        apiKey={chat.apiKey} 
        setApiKey={chat.setApiKey} 
      />
    </div>
  );
}

function App() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="groq-theme">
      <AppContent />
    </ThemeProvider>
  );
}

export default App;
