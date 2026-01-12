"use client";
import { useState, useEffect, useRef } from "react";
import { Send, Image, FileText, Sun, Moon, User, Bot, Sparkles, Plus, X } from "lucide-react";

const modes = [
  { id: "explain", label: "Explain", icon: "📖" },
  { id: "quiz", label: "Quiz Me", icon: "🎯" },
  { id: "summarize", label: "Summarize", icon: "📝" },
  { id: "teach", label: "Teach", icon: "🎓" },
];

export default function Page() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [mode, setMode] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dark, setDark] = useState(true);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async () => {
    if (!input && !imageBase64) return;

    const userMessage = { role: "user", content: input || "Explain this image" };
    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);

    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: input, mode, imageBase64 }),
    });

    const data = await res.json();
    const text = data.reply || "Something went wrong.";
    let i = 0;
    let current = "";

    setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

    const interval = setInterval(() => {
      current += text[i];
      i++;
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1].content = current;
        return updated;
      });
      if (i >= text.length) clearInterval(interval);
    }, 10);

    setInput("");
    setMode(null);
    setImageBase64(null);
    setLoading(false);
  };

  const handleImage = (file) => {
    const reader = new FileReader();
    reader.onloadend = () => setImageBase64(reader.result);
    reader.readAsDataURL(file);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className={dark ? "dark" : ""}>
      <div className="flex h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-950 dark:to-black text-gray-900 dark:text-gray-50 transition-colors duration-300">
        
        <aside className="w-72 border-r border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-900/50 backdrop-blur-xl p-6 hidden md:flex flex-col">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
              <Sparkles size={20} className="text-white" />
            </div>
            <div>
              <h2 className="font-bold text-lg">EduRAG</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">AI Tutor</p>
            </div>
          </div>

          <button onClick={() => setMessages([])} className="flex items-center gap-2 text-sm font-medium bg-gradient-to-r from-blue-500 to-purple-600 text-white px-4 py-3 rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-200 mb-6">
            <Plus size={18} />
            New Conversation
          </button>

          <div className="flex-1">
            <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">Learning Modes</h3>
            <div className="space-y-2">
              {modes.map((m) => (
                <div key={m.id} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer">
                  <span>{m.icon}</span>
                  <span>{m.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="text-xs text-gray-400 dark:text-gray-500">{messages.length} messages in this session</div>
        </aside>

        <div className="flex flex-col flex-1">
          
          <header className="border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-900/50 backdrop-blur-xl px-6 py-4 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="md:hidden w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <Sparkles size={16} className="text-white" />
              </div>
              <div>
                <h1 className="font-bold text-lg">EduRAG Assistant</h1>
                <p className="text-xs text-gray-500 dark:text-gray-400">Multimodal AI Learning Platform</p>
              </div>
            </div>

            <button onClick={() => setDark(!dark)} className="p-2.5 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </header>

          <main className="flex-1 overflow-y-auto p-6">
            <div className="max-w-4xl mx-auto space-y-6">
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-center py-12">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center mb-6 shadow-2xl">
                    <Sparkles size={32} className="text-white" />
                  </div>
                  <h2 className="text-2xl font-bold mb-2">Welcome to EduRAG</h2>
                  <p className="text-gray-500 dark:text-gray-400 max-w-md">Your personal AI tutor. Ask questions, upload images, or choose a learning mode to get started.</p>
                </div>
              )}

              {messages.map((msg, i) => (
                <div key={i} className={`flex gap-4 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
                  <div className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center shadow-md ${msg.role === "user" ? "bg-gradient-to-br from-blue-500 to-purple-600" : "bg-gradient-to-br from-emerald-500 to-teal-600"}`}>
                    {msg.role === "user" ? <User size={18} className="text-white" /> : <Bot size={18} className="text-white" />}
                  </div>

                  <div className={`flex-1 px-5 py-4 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${msg.role === "user" ? "bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-lg" : "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm"}`}>
                    {msg.content}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-md">
                    <Bot size={18} className="text-white" />
                  </div>
                  <div className="flex-1 px-5 py-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                    <div className="flex gap-1.5">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></div>
                    </div>
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>
          </main>

          <footer className="border-t border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-900/50 backdrop-blur-xl p-6">
            <div className="max-w-4xl mx-auto space-y-4">
              
              <div className="flex flex-wrap gap-2">
                {modes.map((m) => (
                  <button key={m.id} onClick={() => setMode(mode === m.id ? null : m.id)} className={`flex items-center gap-1.5 text-xs font-medium px-4 py-2 rounded-full border-2 transition-all duration-200 ${mode === m.id ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white border-transparent shadow-lg scale-105" : "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-blue-400 dark:hover:border-blue-500"}`}>
                    <span>{m.icon}</span>
                    <span>{m.label}</span>
                  </button>
                ))}
              </div>

              <div className="relative">
                {imageBase64 && (
                  <div className="absolute -top-20 left-0 bg-white dark:bg-gray-800 border-2 border-blue-500 rounded-xl p-2 shadow-xl flex items-center gap-2">
                    <img src={imageBase64} alt="Preview" className="w-12 h-12 rounded-lg object-cover" />
                    <span className="text-xs font-medium text-green-600 dark:text-green-400">Image attached</span>
                    <button onClick={() => setImageBase64(null)} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded">
                      <X size={14} />
                    </button>
                  </div>
                )}

                <div className="flex items-center gap-3 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 px-5 py-4 rounded-2xl shadow-lg hover:border-blue-400 dark:hover:border-blue-500 transition-colors focus-within:border-blue-500 dark:focus-within:border-blue-400">
                  
                  <label className="cursor-pointer p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                    <Image size={20} className="text-gray-500" />
                    <input type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && handleImage(e.target.files[0])} />
                  </label>

                  <label className="cursor-pointer p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                    <FileText size={20} className="text-gray-500" />
                    <input type="file" accept="application/pdf" hidden />
                  </label>

                  <input value={input} onChange={(e) => setInput(e.target.value)} onKeyPress={handleKeyPress} placeholder="Ask anything or upload an image..." className="flex-1 bg-transparent outline-none text-sm placeholder:text-gray-400" />

                  <button onClick={sendMessage} disabled={!input && !imageBase64} className="p-2.5 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl text-white hover:shadow-lg hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100">
                    <Send size={18} />
                  </button>
                </div>
              </div>

              <p className="text-xs text-center text-gray-400">EduRAG can make mistakes. Consider verifying important information.</p>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}