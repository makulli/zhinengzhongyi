
import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { chatWithTCM } from '../services/geminiService';
import { ChatMessage, DoctorProfile } from '../types';
import { Send, User, Loader2, ShoppingBag, Bot } from 'lucide-react';

export const ChatPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [input, setInput] = useState('');
  const [doctor, setDoctor] = useState<DoctorProfile | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const initialized = useRef(false);

  useEffect(() => {
      // Handle doctor context passed from Home
      if (location.state?.doctor) {
          setDoctor(location.state.doctor);
      }

      // Initialize messages
      if (!initialized.current) {
          const doc = location.state?.doctor as DoctorProfile | undefined;
          const intro = doc 
            ? `您好，我是${doc.name}。擅长${doc.specialty}。请告诉我您的不适，我会运用${doc.tags[0]}的经验为您诊治。`
            : '您好，我是德典中医的坐诊专家。今天感觉气色如何？您可以咨询症状、中药方剂或节气养生建议。';
          
          const initialMessages: ChatMessage[] = [{
              id: 'welcome',
              role: 'model',
              text: intro,
              timestamp: Date.now(),
              doctor: doc
          }];

           // Handle Context (e.g. from Diagnosis)
           if (location.state?.context) {
                const contextMsg = location.state.context;
                initialMessages.push({
                    id: 'context-' + Date.now(),
                    role: 'user',
                    text: contextMsg,
                    timestamp: Date.now()
                });
                
                // Trigger response
                setLoading(true);
                // Simple history for context
                const history = [{ role: 'user', parts: [{ text: contextMsg }] }];
                
                // Customize system instruction if doctor is present
                const systemPrompt = doc 
                    ? `你现在扮演${doc.name}，一位${doc.title}。你的专长是${doc.specialty}。你拥有${doc.tags.join(',')}等荣誉。请用符合老中医的口吻（亲切、稳重、专业）用简体中文回答用户。`
                    : undefined;

                chatWithTCM(contextMsg, [], systemPrompt).then(responseText => {
                    setMessages(prev => [...prev, {
                        id: (Date.now() + 1).toString(),
                        role: 'model',
                        text: responseText || "收到您的诊断结果。根据这些信息，我建议您...",
                        timestamp: Date.now(),
                        doctor: doc
                    }]);
                    setLoading(false);
                }).catch(() => setLoading(false));
           }

           setMessages(initialMessages);
           initialized.current = true;
      }
  }, [location.state]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: Date.now()
    };
    
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
    }));

    try {
      const systemPrompt = doctor 
        ? `你现在扮演${doctor.name}，一位${doctor.title}。你的专长是${doctor.specialty}。你拥有${doctor.tags.join(',')}等荣誉。请用符合老中医的口吻（亲切、稳重、专业）用简体中文回答用户。`
        : undefined;

      const responseText = await chatWithTCM(input, history, systemPrompt);
      
      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText || "抱歉，我无法处理该请求，请重试。",
        timestamp: Date.now(),
        doctor: doctor || undefined
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      console.error(err);
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: "连接知识库时出现问题，请检查网络。",
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      {/* Header if chatting with specific doctor */}
      {doctor && (
          <div className="flex items-center gap-3 p-3 bg-white border-b border-tcm-100 mb-2">
               <div className={`w-10 h-10 rounded-full ${doctor.avatarColor} flex items-center justify-center text-white font-bold font-serif`}>
                  {doctor.name[0]}
               </div>
               <div>
                    <h3 className="font-bold text-tcm-900">{doctor.name}</h3>
                    <p className="text-xs text-stone-500">{doctor.title} | {doctor.tags[0]}</p>
               </div>
          </div>
      )}

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-2 no-scrollbar" ref={scrollRef}>
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[85%] flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden shadow-sm ${
                  msg.role === 'user' 
                    ? 'bg-stone-700 text-white' 
                    : (msg.doctor ? msg.doctor.avatarColor + ' text-white font-serif font-bold' : 'bg-tcm-100 text-tcm-800')
                }`}>
                {msg.role === 'user' ? (
                  <User size={20} />
                ) : msg.doctor ? (
                  msg.doctor.name[0]
                ) : (
                  <Bot size={20} />
                )}
              </div>
              <div 
                className={`p-4 rounded-2xl text-sm leading-relaxed shadow-sm ${
                  msg.role === 'user' 
                    ? 'bg-stone-800 text-stone-50 rounded-tr-none' 
                    : 'bg-white text-stone-800 border border-tcm-100 rounded-tl-none'
                }`}
              >
                {msg.text}
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
             <div className="bg-white border border-tcm-100 p-4 rounded-2xl rounded-tl-none flex items-center gap-2 ml-14">
                <Loader2 size={16} className="animate-spin text-tcm-600"/>
                <span className="text-xs text-stone-400">{doctor ? doctor.name : '专家'}正在斟酌药方...</span>
             </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="mt-4 relative">
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="输入您的问题..."
          className="w-full bg-white border border-tcm-200 rounded-full py-4 pl-6 pr-14 focus:outline-none focus:ring-2 focus:ring-tcm-400 shadow-sm"
        />
        <button 
          onClick={handleSend}
          disabled={loading || !input.trim()}
          className="absolute right-2 top-2 p-2 bg-tcm-700 text-white rounded-full hover:bg-tcm-800 disabled:opacity-50 transition"
        >
          <Send size={20} />
        </button>
      </div>
      
       <div className="mt-2 flex justify-center">
         <button 
            onClick={() => navigate('/checkout')}
            className="text-xs text-tcm-600 flex items-center gap-1 hover:underline"
         >
            <ShoppingBag size={12}/>
            前往药房开方
         </button>
      </div>
    </div>
  );
};
