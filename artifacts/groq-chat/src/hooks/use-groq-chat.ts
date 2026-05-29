import { useState, useEffect, useCallback, useRef } from "react";

export type Role = "user" | "assistant" | "system";

export interface Message {
  id: string;
  role: Role;
  content: string;
  timestamp: number;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
}

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "llama-3.3-70b-versatile";

export function useGroqChat() {
  const [conversations, setConversations] = useState<Conversation[]>(() => {
    const saved = localStorage.getItem("groq_conversations");
    return saved ? JSON.parse(saved) : [];
  });
  
  const [activeId, setActiveId] = useState<string | null>(null);
  const [apiKey, setApiKey] = useState<string>(() => localStorage.getItem("groq_api_key") || "");
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    localStorage.setItem("groq_conversations", JSON.stringify(conversations));
  }, [conversations]);

  useEffect(() => {
    localStorage.setItem("groq_api_key", apiKey);
  }, [apiKey]);

  const activeConversation = conversations.find((c) => c.id === activeId) || null;

  const createConversation = useCallback(() => {
    const newId = crypto.randomUUID();
    const newConv: Conversation = {
      id: newId,
      title: "New Chat",
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setConversations((prev) => [newConv, ...prev]);
    setActiveId(newId);
    return newId;
  }, []);

  const deleteConversation = useCallback((id: string) => {
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (activeId === id) setActiveId(null);
  }, [activeId]);

  const renameConversation = useCallback((id: string, title: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, title, updatedAt: Date.now() } : c))
    );
  }, []);

  const stopGeneration = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsGenerating(false);
    }
  }, []);

  const sendMessage = useCallback(async (content: string) => {
    if (!apiKey) {
      setError("Please set your Groq API Key in settings.");
      return;
    }

    let currentId = activeId;
    if (!currentId) {
      currentId = createConversation();
    }

    setError(null);
    setIsGenerating(true);

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content,
      timestamp: Date.now(),
    };

    setConversations((prev) =>
      prev.map((c) => {
        if (c.id === currentId) {
          const isFirstMessage = c.messages.length === 0;
          return {
            ...c,
            title: isFirstMessage ? content.slice(0, 40) + (content.length > 40 ? "..." : "") : c.title,
            messages: [...c.messages, userMessage],
            updatedAt: Date.now(),
          };
        }
        return c;
      })
    );

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const conv = conversations.find(c => c.id === currentId) || { messages: [] };
      const apiMessages = [
        { role: "system", content: "Responde siempre en español, independientemente del idioma en que te escriban." },
        ...[...conv.messages, userMessage].map((m) => ({
          role: m.role,
          content: m.content,
        })),
      ];

      const res = await fetch(GROQ_API_URL, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: MODEL,
          messages: apiMessages,
          stream: false,
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        if (res.status === 401) throw new Error("Invalid API Key (401 Unauthorized)");
        if (res.status === 429) throw new Error("Rate limit exceeded (429)");
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error?.message || `API Error: ${res.status}`);
      }

      const data = await res.json();
      const assistantContent = data.choices[0].message.content;

      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: assistantContent,
        timestamp: Date.now(),
      };

      setConversations((prev) =>
        prev.map((c) =>
          c.id === currentId
            ? { ...c, messages: [...c.messages, assistantMessage], updatedAt: Date.now() }
            : c
        )
      );
    } catch (err: any) {
      if (err.name === "AbortError") {
        console.log("Request aborted");
      } else {
        setError(err.message || "An unknown error occurred");
      }
    } finally {
      setIsGenerating(false);
      abortControllerRef.current = null;
    }
  }, [activeId, apiKey, conversations, createConversation]);

  return {
    conversations,
    activeId,
    activeConversation,
    apiKey,
    setApiKey,
    setActiveId,
    createConversation,
    deleteConversation,
    renameConversation,
    sendMessage,
    isGenerating,
    stopGeneration,
    error,
    setError,
  };
}
