import { useState, useRef, useEffect } from "react";
import { Send, Square, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { ChatMessage } from "./chat-message";

export function ChatArea({ chat }: any) {
  const [input, setInput] = useState("");
  const endOfMessagesRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat.activeConversation?.messages, chat.isGenerating]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (input.trim() && !chat.isGenerating) {
        chat.sendMessage(input.trim());
        setInput("");
      }
    }
  };

  const adjustTextareaHeight = () => {
    const el = textareaRef.current;
    if (el) {
      el.style.height = 'auto';
      el.style.height = `${Math.min(el.scrollHeight, 150)}px`;
    }
  };

  if (!chat.activeConversation) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-background">
        <div className="w-16 h-16 bg-primary/20 text-primary rounded-2xl flex items-center justify-center mb-6">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
          </svg>
        </div>
        <h1 className="text-2xl font-bold mb-2">Welcome to GroqChat</h1>
        <p className="text-muted-foreground max-w-md">
          Lightning-fast AI responses powered by the Groq API. Start a new chat to begin.
        </p>
        <Button 
          className="mt-6" 
          onClick={() => chat.createConversation()}
        >
          Start Chatting
        </Button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-background relative">
      <div className="flex-1 overflow-y-auto p-4 md:p-6 pb-32">
        <div className="max-w-3xl mx-auto flex flex-col gap-2">
          {chat.activeConversation.messages.map((msg: any) => (
            <ChatMessage key={msg.id} message={msg} />
          ))}
          
          {chat.isGenerating && (
            <div className="flex w-full py-4 justify-start">
              <div className="flex gap-1.5 items-center bg-muted/50 dark:bg-muted text-foreground rounded-2xl rounded-bl-sm px-5 py-4 border border-border/50">
                <span className="w-1.5 h-1.5 rounded-full bg-primary/80 animate-[bounce_1s_infinite] delay-100"></span>
                <span className="w-1.5 h-1.5 rounded-full bg-primary/80 animate-[bounce_1s_infinite] delay-200"></span>
                <span className="w-1.5 h-1.5 rounded-full bg-primary/80 animate-[bounce_1s_infinite] delay-300"></span>
              </div>
            </div>
          )}
          
          <div ref={endOfMessagesRef} className="h-4" />
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-background via-background to-transparent p-4 md:p-6 pt-10">
        <div className="max-w-3xl mx-auto flex flex-col gap-2">
          {chat.error && (
            <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 p-3 rounded-lg border border-destructive/20 mb-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{chat.error}</span>
            </div>
          )}
          
          <div className="relative flex items-end gap-2 bg-card border border-border rounded-xl shadow-sm focus-within:ring-1 focus-within:ring-primary/50 transition-shadow">
            <Textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                adjustTextareaHeight();
              }}
              onKeyDown={handleKeyDown}
              placeholder="Message Groq..."
              className="min-h-[52px] max-h-[150px] resize-none border-0 shadow-none focus-visible:ring-0 py-3.5 px-4 bg-transparent"
              disabled={chat.isGenerating}
            />
            <div className="p-2 flex-shrink-0">
              {chat.isGenerating ? (
                <Button 
                  size="icon" 
                  variant="secondary"
                  onClick={chat.stopGeneration}
                  className="w-9 h-9 rounded-lg"
                >
                  <Square className="w-4 h-4 fill-current" />
                </Button>
              ) : (
                <Button 
                  size="icon" 
                  onClick={() => {
                    if (input.trim()) {
                      chat.sendMessage(input.trim());
                      setInput("");
                      if (textareaRef.current) textareaRef.current.style.height = 'auto';
                    }
                  }}
                  disabled={!input.trim()}
                  className="w-9 h-9 rounded-lg bg-primary hover:bg-primary/90"
                >
                  <Send className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
          <div className="text-center text-[10px] text-muted-foreground pb-1">
            Groq API calls are made directly from your browser.
          </div>
        </div>
      </div>
    </div>
  );
}
