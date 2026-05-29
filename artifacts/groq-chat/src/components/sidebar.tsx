import { useState, useRef, useEffect } from "react";
import { Plus, MessageSquare, Trash2, Edit2, Settings, Sun, Moon, Check, X } from "lucide-react";
import { Button } from "./ui/button";
import { useTheme } from "./theme-provider";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";

export function Sidebar({ chat, onOpenSettings, onSelect }: any) {
  const { theme, setTheme } = useTheme();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const startEditing = (id: string, currentTitle: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(id);
    setEditTitle(currentTitle);
  };

  const saveEdit = (e?: React.MouseEvent | React.FormEvent) => {
    e?.stopPropagation();
    if (editingId && editTitle.trim()) {
      chat.renameConversation(editingId, editTitle.trim());
    }
    setEditingId(null);
  };

  useEffect(() => {
    if (editingId && inputRef.current) {
      inputRef.current.focus();
    }
  }, [editingId]);

  return (
    <div className="flex flex-col h-full bg-sidebar border-r border-border">
      <div className="p-4">
        <Button 
          className="w-full justify-start gap-2 h-10 font-medium" 
          onClick={() => { chat.createConversation(); onSelect?.(); }}
          data-testid="new-chat-button"
        >
          <Plus className="h-4 w-4" />
          New Chat
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1 scrollbar-thin">
        {chat.conversations.map((conv: any) => (
          <div
            key={conv.id}
            onClick={() => { chat.setActiveId(conv.id); onSelect?.(); }}
            className={cn(
              "group relative flex items-center justify-between p-2 rounded-lg cursor-pointer text-sm transition-colors",
              chat.activeId === conv.id ? "bg-sidebar-accent text-sidebar-accent-foreground" : "hover:bg-sidebar-accent/50 text-muted-foreground hover:text-foreground"
            )}
            data-testid={`conv-item-${conv.id}`}
          >
            <div className="flex items-center gap-2 overflow-hidden flex-1">
              <MessageSquare className="h-4 w-4 flex-shrink-0" />
              {editingId === conv.id ? (
                <form onSubmit={saveEdit} className="flex-1 flex items-center gap-1">
                  <input
                    ref={inputRef}
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="flex-1 bg-background text-foreground text-sm rounded px-1.5 py-0.5 border-none outline-none ring-1 ring-ring"
                    onClick={(e) => e.stopPropagation()}
                    onBlur={() => saveEdit()}
                  />
                  <button type="submit" className="p-1 hover:text-primary" onClick={(e) => e.stopPropagation()}>
                    <Check className="h-3 w-3" />
                  </button>
                  <button type="button" className="p-1 hover:text-destructive" onClick={(e) => { e.stopPropagation(); setEditingId(null); }}>
                    <X className="h-3 w-3" />
                  </button>
                </form>
              ) : (
                <div className="flex flex-col overflow-hidden w-full">
                  <span className="truncate block font-medium">{conv.title}</span>
                  <span className="text-[10px] text-muted-foreground opacity-70">
                    {formatDistanceToNow(conv.updatedAt, { addSuffix: true })}
                  </span>
                </div>
              )}
            </div>

            {editingId !== conv.id && (
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={(e) => startEditing(conv.id, conv.title, e)}
                  className="p-1.5 text-muted-foreground hover:text-foreground rounded-md hover:bg-background/50"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); chat.deleteConversation(conv.id); }}
                  className="p-1.5 text-muted-foreground hover:text-destructive rounded-md hover:bg-background/50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="p-4 border-t border-border flex flex-col gap-2">
        <Button 
          variant="ghost" 
          className="w-full justify-start gap-2 h-10 text-muted-foreground hover:text-foreground"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
        </Button>
        <Button 
          variant="ghost" 
          className="w-full justify-start gap-2 h-10 text-muted-foreground hover:text-foreground"
          onClick={onOpenSettings}
        >
          <Settings className="h-4 w-4" />
          Settings
        </Button>
      </div>
    </div>
  );
}
