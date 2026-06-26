import { useEffect, useRef, useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { Send, Copy, Trash2, Lightbulb } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

interface Message {
  id: string;
  type: "user" | "bot";
  content: string;
  timestamp: Date;
  confidenceScore?: string;
  matchedQuestion?: string;
}

interface Suggestion {
  id: number;
  question: string;
}

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showTyping, setShowTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const queryMutation = trpc.chat.query.useMutation();
  const historyQuery = trpc.chat.history.useQuery();
  const suggestionsQuery = trpc.chat.suggestions.useQuery();
  const clearHistoryMutation = trpc.chat.clearHistory.useMutation();

  // Load chat history on mount
  useEffect(() => {
    if (historyQuery.data) {
      const loadedMessages: Message[] = historyQuery.data.map((msg) => [
        {
          id: `user-${msg.id}`,
          type: "user" as const,
          content: msg.userMessage || "",
          timestamp: new Date(msg.createdAt),
        },
        {
          id: `bot-${msg.id}`,
          type: "bot" as const,
          content: msg.botResponse || "",
          timestamp: new Date(msg.createdAt),
          confidenceScore: msg.confidenceScore || "0%",
          matchedQuestion: msg.userMessage || "",
        },
      ]).flat();
      setMessages(loadedMessages);
    }
  }, [historyQuery.data]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, showTyping]);

  const handleSendMessage = async (message?: string) => {
    const messageToSend = message || input.trim();
    if (!messageToSend) return;

    setInput("");

    // Add user message
    const userMsgId = `user-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      {
        id: userMsgId,
        type: "user",
        content: messageToSend,
        timestamp: new Date(),
      },
    ]);

    setShowTyping(true);
    setIsLoading(true);

    try {
      const result = await queryMutation.mutateAsync({ message: messageToSend });

      setShowTyping(false);

      if (result.success) {
        const botMsgId = `bot-${Date.now()}`;
        const botMessage: Message = {
          id: botMsgId,
          type: "bot",
          content: result.answer || "",
          timestamp: new Date(),
          confidenceScore: result.confidenceScore || "0%",
          matchedQuestion: result.question || "",
        };
        setMessages((prev) => [...prev, botMessage]);
      } else {
        toast.error(result.error || "Failed to get response");
      }
    } catch (error) {
      setShowTyping(false);
      toast.error("Error sending message");
      console.error(error);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleClearHistory = async () => {
    if (
      window.confirm(
        "Are you sure you want to clear all chat history? This cannot be undone."
      )
    ) {
      try {
        await clearHistoryMutation.mutateAsync();
        setMessages([]);
        toast.success("Chat history cleared");
      } catch (error) {
        toast.error("Failed to clear history");
      }
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  };

  const suggestions = suggestionsQuery.data || [];

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      {/* Header */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              FAQ Assistant
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Ask any question and get instant answers
            </p>
          </div>
          {messages.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleClearHistory}
              className="gap-2"
            >
              <Trash2 className="w-4 h-4" />
              Clear History
            </Button>
          )}
        </div>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-4 py-8">
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-full text-center">
              <div className="space-y-6">
                <div className="w-16 h-16 mx-auto bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                  <span className="text-2xl">💬</span>
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
                    Start a conversation
                  </h2>
                  <p className="text-slate-600 dark:text-slate-400 max-w-sm mt-2">
                    Ask me anything about AI, Machine Learning, or general knowledge
                  </p>
                </div>

                {/* Suggested Questions */}
                {suggestions.length > 0 && (
                  <div className="mt-8 space-y-3">
                    <div className="flex items-center justify-center gap-2 text-slate-600 dark:text-slate-400">
                      <Lightbulb className="w-4 h-4" />
                      <span className="text-sm font-medium">Try asking:</span>
                    </div>
                    <div className="flex flex-wrap gap-2 justify-center">
                      {suggestions.map((suggestion) => (
                        <Button
                          key={suggestion.id}
                          variant="outline"
                          onClick={() => handleSendMessage(suggestion.question)}
                          className="text-sm h-auto py-2 px-3 text-left break-words max-w-xs hover:bg-blue-50 dark:hover:bg-blue-950 border-blue-200 dark:border-blue-800"
                        >
                          {suggestion.question}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${
                    message.type === "user" ? "justify-end" : "justify-start"
                  } animate-in fade-in slide-in-from-bottom-2 duration-300`}
                >
                  <div
                    className={`max-w-2xl ${
                      message.type === "user"
                        ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-3xl rounded-tr-lg"
                        : "bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-3xl rounded-tl-lg border border-slate-200 dark:border-slate-700"
                    } px-6 py-4 shadow-lg hover:shadow-xl transition-shadow`}
                  >
                    <p className="text-base leading-relaxed">{message.content}</p>

                    {message.type === "bot" && (
                      <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700 space-y-3">
                        {message.matchedQuestion && (
                          <div className="text-xs text-slate-600 dark:text-slate-400">
                            <span className="font-semibold">Matched:</span>{" "}
                            {message.matchedQuestion}
                          </div>
                        )}
                        {message.confidenceScore && (
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                                Confidence:
                              </span>
                              <div className="flex items-center gap-1">
                                <div className="w-20 h-1.5 bg-slate-300 dark:bg-slate-600 rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-gradient-to-r from-green-400 to-green-600 rounded-full transition-all duration-300"
                                    style={{
                                      width: message.confidenceScore,
                                    }}
                                  />
                                </div>
                                <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
                                  {message.confidenceScore}
                                </span>
                              </div>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => copyToClipboard(message.content)}
                              className="h-6 w-6 p-0"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        )}
                      </div>
                    )}

                    <div className={`text-xs mt-2 opacity-70 ${
                      message.type === "bot"
                        ? "text-slate-500 dark:text-slate-500"
                        : "text-blue-100"
                    }`}>
                      {format(message.timestamp, "HH:mm")}
                    </div>
                  </div>
                </div>
              ))}

              {showTyping && (
                <div className="flex justify-start animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <div className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-3xl rounded-tl-lg px-6 py-4 border border-slate-200 dark:border-slate-700">
                    <div className="flex gap-2">
                      <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" />
                      <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-100" />
                      <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-200" />
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </div>

      {/* Input Area */}
      <div className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-lg">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex gap-3">
            <Input
              ref={inputRef}
              type="text"
              placeholder="Ask me anything..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === "Enter" && !isLoading) {
                  handleSendMessage();
                }
              }}
              disabled={isLoading}
              className="flex-1 rounded-full px-6 py-3 border-2 border-slate-200 dark:border-slate-700 focus:border-blue-500 dark:focus:border-blue-500 focus:ring-0 transition-colors"
            />
            <Button
              onClick={() => handleSendMessage()}
              disabled={isLoading || !input.trim()}
              className="rounded-full px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-lg hover:shadow-xl transition-all gap-2"
            >
              {isLoading ? (
                <Spinner className="w-4 h-4" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
