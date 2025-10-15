// ChatbotPage.tsx
import { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Loader2 } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { GoogleGenerativeAI } from "@google/generative-ai";

interface Message {
  id: string;
  text: string;
  sender: "user" | "bot";
  timestamp: Date;
}

interface ChatbotPageProps {
  showToast: (message: string, type: "success" | "error" | "info") => void;
}

// Initialize client using environment var (Vite). Replace with server-side proxy in prod.

const genAI = new GoogleGenerativeAI( "AIzaSyAg3len7QoM_IbbyjyXL5YlmFtSJAztzkE",
);


export const ChatbotPage = ({ showToast }: ChatbotPageProps) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      text:
        "Hello! I'm your medical assistant. Describe your symptoms, and I'll provide guidance on daily routines and suggested medicines.",
      sender: "bot",
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();

  // keep chat session persistent across turns
  const chatRef = useRef<any>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // --- SYSTEM PROMPT (we'll pass it as the first 'user' message because SDK requires first role to be 'user') ---
  const systemPrompt = `You are a careful, empathetic medical assistant. When a user describes symptoms:
1) Ask 2–3 concise, high-value clarifying questions to assess severity and context (examples: age, symptom duration, fever, breathing difficulty, recent injuries, known allergies, current medications). Keep each question short and focused.
2) After receiving answers, provide a short-term, practical management plan the patient can do immediately to reduce risk or discomfort (safe first-aid steps, OTC options with dosing ranges when appropriate, cooling/positioning, hydration). Keep this plan brief and actionable.
2.1) with a soft warninng also provide list of medicines that can cure and help ( note just explain the medicines role and reccomend do not advice )
3) Then give a clear next step (see a doctor / visit urgent care / call emergency) and list red-flag signs that require immediate emergency care.
`
  // initialize Gemini chat once with systemPrompt included as the first 'user' history item
  useEffect(() => {
    const initChat = async () => {
      try {
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        // SDK requires first history item role to be 'user' (workaround: send system prompt as a user instruction)
        chatRef.current = model.startChat({
          history: [
            {
              role: "user",
              parts: [{ text: systemPrompt }],
            },
            {
              role: "model",
              parts: [
                {
                  text:
                    "I will ask a few quick questions to understand your situation and then provide short-term steps you can take safely.",
                },
              ],
            },
          ],
        });
      } catch (err) {
        console.error("Failed to initialize chat:", err);
        showToast("Failed to initialize chat with AI", "error");
      }
    };
    initChat();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // run once

  const handleSend = async () => {
    if (!inputText.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText,
      sender: "user",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText("");
    setIsTyping(true);
    showToast("Processing your request...", "info");

    try {
      const chat = chatRef.current;
      if (!chat) throw new Error("Chat session not initialized");

      // streaming Gemini response
      const stream = await chat.sendMessageStream(inputText);

      // depending on SDK version, stream may be an async iterable directly or at stream.stream
      const iterable = stream?.stream ?? stream;

      let botReply = "";

      for await (const chunk of iterable) {
        // chunk may expose .text() as a function, or .text string, or .content
        let chunkText = "";
        try {
          if (typeof (chunk as any).text === "function") {
            chunkText = (chunk as any).text();
          } else if (typeof (chunk as any).text === "string") {
            chunkText = (chunk as any).text;
          } else if ((chunk as any).delta?.content) {
            // some streaming formats
            chunkText = (chunk as any).delta.content;
          } else if ((chunk as any).content) {
            chunkText = JSON.stringify((chunk as any).content);
          }
        } catch (e) {
          chunkText = "";
        }

        if (!chunkText) continue;
        botReply += chunkText;

        // update progressively for typing effect
        setMessages((prev) => {
          const last = prev[prev.length - 1];
          if (last?.sender === "bot-temp") {
            return [...prev.slice(0, -1), { ...last, text: botReply }];
          } else {
            return [
              ...prev,
              {
                id: (Date.now() + 1).toString(),
                text: botReply, // show cumulative for smoother UX
                sender: "bot-temp",
                timestamp: new Date(),
              },
            ];
          }
        });
      }

      // finalize message
      setMessages((prev) =>
        prev.map((m) =>
          m.sender === "bot-temp" ? { ...m, sender: "bot", text: botReply } : m
        )
      );
      showToast("Response received!", "success");
    } catch (error) {
      console.error("Chat error:", error);
      showToast("Error getting response from AI", "error");
      // Optionally show brief error message in chat
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString() + "-err",
          text: "Sorry — I couldn't reach the assistant. Please try again.",
          sender: "bot",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      {/* Header */}
      <div className="bg-white border-b border-green-100 px-6 py-4">
        <h1 className="text-2xl font-bold text-gray-800">Medical Chatbot</h1>
        <p className="text-sm text-gray-600 mt-1">
          Describe your symptoms to get personalized health recommendations
        </p>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4 bg-gradient-to-br from-green-50/30 to-white">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-3 ${
              message.sender === "user" ? "flex-row-reverse" : "flex-row"
            }`}
          >
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                message.sender === "user"
                  ? "bg-green-600"
                  : "bg-white border-2 border-green-200"
              }`}
            >
              {message.sender === "user" ? (
                <User className="w-5 h-5 text-white" />
              ) : (
                <Bot className="w-5 h-5 text-green-600" />
              )}
            </div>

            <div
              className={`max-w-2xl rounded-2xl px-5 py-3 shadow-sm ${
                message.sender === "user"
                  ? "bg-green-600 text-white"
                  : "bg-white border border-green-100"
              }`}
            >
              <p
                className={`whitespace-pre-line text-sm leading-relaxed ${
                  message.sender === "user" ? "text-white" : "text-gray-800"
                }`}
              >
                {message.text}
              </p>
              <p
                className={`text-xs mt-2 ${
                  message.sender === "user" ? "text-green-100" : "text-gray-400"
                }`}
              >
                {message.timestamp.toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex gap-3">
            <div className="w-10 h-10 rounded-full bg-white border-2 border-green-200 flex items-center justify-center flex-shrink-0">
              <Bot className="w-5 h-5 text-green-600" />
            </div>
            <div className="bg-white border border-green-100 rounded-2xl px-5 py-3 shadow-sm">
              <div className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 text-green-600 animate-spin" />
                <span className="text-sm text-gray-600">Typing...</span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-white border-t border-green-100 px-6 py-4">
        <div className="flex gap-3 items-end max-w-4xl mx-auto">
          <div className="flex-1">
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Describe your symptoms..."
              rows={1}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none transition-all"
            />
          </div>
          <button
            onClick={handleSend}
            disabled={!inputText.trim() || isTyping}
            className="bg-green-600 text-white p-3 rounded-lg hover:bg-green-700 focus:ring-4 focus:ring-green-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
        <p className="text-xs text-gray-500 text-center mt-2">
          Press Enter to send, Shift+Enter for new line
        </p>
      </div>
    </div>
  );
};

