import { useEffect, useState, useRef, useCallback } from "react";
import { useAuthFetch } from "@/hooks/use-auth";
import { ArrowUp, X, Check, GripHorizontal } from "lucide-react";

interface ChatMessage {
  id?: number;
  role: string;
  content: string;
  metadata?: string;
  createdAt?: string;
  foodLogItems?: any[];
  confirmed?: boolean;
}

interface ChatSheetProps {
  isOpen: boolean;
  onClose: () => void;
  initialMessage?: string;
}

export default function ChatSheet({ isOpen, onClose, initialMessage }: ChatSheetProps) {
  const authFetch = useAuthFetch();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [initialSent, setInitialSent] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load today's chat history when opened
  useEffect(() => {
    if (!isOpen) return;
    authFetch("GET", "/api/chat/messages")
      .then((r) => r.json())
      .then((data) => {
        const mapped = (data.messages || []).map((m: any) => {
          let foodLogItems: any[] | undefined;
          if (m.metadata) {
            try {
              const meta = JSON.parse(m.metadata);
              foodLogItems = meta.foodLogItems;
            } catch {}
          }
          return { ...m, foodLogItems, confirmed: foodLogItems ? true : false };
        });
        setMessages(mapped);
      })
      .catch(() => {});
  }, [isOpen, authFetch]);

  // Auto-send initial message
  useEffect(() => {
    if (isOpen && initialMessage && !initialSent && messages.length === 0) {
      setInitialSent(true);
      sendMessage(initialMessage);
    }
  }, [isOpen, initialMessage, initialSent, messages.length]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 300);
    } else {
      setInitialSent(false);
    }
  }, [isOpen]);

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || loading) return;

    const userMsg: ChatMessage = { role: "user", content: text.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await authFetch("POST", "/api/chat/message", { message: text.trim() });
      const data = await res.json();
      const aiMsg: ChatMessage = {
        role: "assistant",
        content: data.response,
        foodLogItems: data.foodLogItems,
        confirmed: false,
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Sorry, I couldn't process that. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  }, [loading, authFetch]);

  const confirmFoodLog = useCallback(async (msgIndex: number, items: any[]) => {
    try {
      await authFetch("POST", "/api/chat/food/confirm", { items });
      setMessages((prev) =>
        prev.map((m, i) => (i === msgIndex ? { ...m, confirmed: true } : m))
      );
      // Add confirmation message
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Added to today's food log." },
      ]);
    } catch {}
  }, [authFetch]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 z-50"
        onClick={onClose}
        data-testid="chat-backdrop"
      />

      {/* Sheet */}
      <div
        className="fixed bottom-0 left-0 right-0 z-[51] flex justify-center"
        data-testid="chat-sheet"
      >
        <div className="w-full max-w-[600px] bg-background rounded-t-2xl shadow-2xl flex flex-col" style={{ height: "85vh" }}>
          {/* Handle + Header */}
          <div className="flex flex-col items-center pt-2 pb-3 px-4 border-b border-border">
            <div className="w-10 h-1 rounded-full bg-muted mb-3" />
            <div className="w-full flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-foreground">Vitallity Chat</h2>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-muted flex items-center justify-center"
                data-testid="chat-close"
              >
                <X className="w-4 h-4 text-foreground" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
            {messages.length === 0 && !loading && (
              <div className="text-center py-12">
                <p className="text-text-mid text-sm">Start a conversation about your health journey.</p>
                <div className="mt-4 flex flex-wrap gap-2 justify-center">
                  {["What should I eat next?", "How am I doing this week?", "I need motivation"].map((q) => (
                    <button
                      key={q}
                      onClick={() => sendMessage(q)}
                      className="px-3 py-1.5 rounded-full border border-border text-xs font-medium text-foreground hover:bg-muted transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg, idx) => (
              <div key={idx}>
                <div
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.role === "user"
                        ? "bg-[#2C5E3F] text-white max-w-[85%]"
                        : "bg-white border border-gray-200 text-foreground max-w-[85%]"
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>

                {/* Food log confirmation card */}
                {msg.role === "assistant" && msg.foodLogItems && msg.foodLogItems.length > 0 && !msg.confirmed && (
                  <div className="mt-2 ml-0 max-w-[85%]">
                    <div className="vitallity-card p-3 border-2 border-primary/20">
                      <p className="text-xs font-semibold text-primary mb-2">Food items detected:</p>
                      <div className="space-y-1.5 mb-3">
                        {msg.foodLogItems.map((item: any, fi: number) => (
                          <div key={fi} className="flex justify-between text-xs">
                            <span className="text-foreground font-medium">
                              {item.name} x{item.qty}
                            </span>
                            <span className="text-text-mid">
                              {item.calories}cal | P:{item.protein}g C:{item.carbs}g F:{item.fat}g
                            </span>
                          </div>
                        ))}
                      </div>
                      <button
                        onClick={() => confirmFoodLog(idx, msg.foodLogItems!)}
                        className="vitallity-btn-primary w-full text-xs py-2"
                        data-testid="confirm-food-log"
                      >
                        <Check className="w-3.5 h-3.5 inline mr-1" />
                        Confirm and Add to Log
                      </button>
                    </div>
                  </div>
                )}

                {msg.role === "assistant" && msg.foodLogItems && msg.confirmed && (
                  <div className="mt-1 ml-0 max-w-[85%]">
                    <p className="text-xs text-primary font-medium flex items-center gap-1">
                      <Check className="w-3 h-3" /> Added to today's log
                    </p>
                  </div>
                )}
              </div>
            ))}

            {/* Loading indicator */}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white border border-gray-200 rounded-2xl px-4 py-3 max-w-[85%]">
                  <div className="flex gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-primary/40 animate-pulse" style={{ animationDelay: "0ms" }} />
                    <div className="w-2 h-2 rounded-full bg-primary/40 animate-pulse" style={{ animationDelay: "150ms" }} />
                    <div className="w-2 h-2 rounded-full bg-primary/40 animate-pulse" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form onSubmit={handleSubmit} className="px-4 py-3 border-t border-border">
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask me anything about your health..."
                className="flex-1 vitallity-input text-sm py-2.5"
                disabled={loading}
                data-testid="chat-input"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="w-10 h-10 rounded-full bg-[#2C5E3F] text-white flex items-center justify-center disabled:opacity-40 transition-opacity flex-shrink-0"
                data-testid="chat-send"
              >
                <ArrowUp className="w-5 h-5" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
