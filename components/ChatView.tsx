
import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, 
  Bot, 
  User, 
  Sparkles, 
  ChevronRight,
  TrendingUp,
  AlertTriangle,
  Package
} from 'lucide-react';
import { 
  MaterialItem, 
  BudgetPhase, 
  ConstructionTask, 
  Issue, 
  LedgerEntry 
} from '../types';
import { LabourProfile } from './LabourView';

interface ChatViewProps {
  materials: MaterialItem[];
  budgetPhases: BudgetPhase[];
  tasks: ConstructionTask[];
  issues: Issue[];
  workers: LabourProfile[];
  ledger: LedgerEntry[];
}

interface Message {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: Date;
  type?: 'text' | 'analysis' | 'alert';
}

export const ChatView: React.FC<ChatViewProps> = ({ 
  materials, 
  budgetPhases, 
  tasks, 
  issues, 
  workers, 
  ledger 
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'bot',
      text: "Hello! I'm ConstructBot. I have analyzed your live project data. Ask me about budget, inventory, delays, or safety issues.",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // --- THE "AI" LOGIC (Rule-based Analysis) ---
  const analyzeQuery = (query: string): string => {
    const q = query.toLowerCase();

    // 1. INVENTORY QUERIES
    if (q.includes('cement') || q.includes('stock') || q.includes('material')) {
      const lowStock = materials.filter(m => m.status === 'Low Stock' || m.status === 'Out of Stock');
      if (q.includes('low') || q.includes('shortage')) {
        if (lowStock.length === 0) return "✅ All material stocks are healthy. No shortages detected.";
        return `⚠️ Low Stock Alert: ${lowStock.map(m => `${m.name} (${m.stockLevel} ${m.unit})`).join(', ')}. Please raise an indent immediately.`;
      }
      return `📦 Inventory Status: You have ${materials.length} items tracked. ${lowStock.length} are running low. Example: ${materials[0].name} has ${materials[0].stockLevel} ${materials[0].unit}.`;
    }

    // 2. BUDGET QUERIES
    if (q.includes('budget') || q.includes('cost') || q.includes('spend')) {
      let totalRev = 0;
      let totalAct = 0;
      budgetPhases.forEach(p => p.items.forEach(i => { totalRev += i.revisedBudget; totalAct += i.actualCost; }));
      const variance = totalRev - totalAct;
      
      if (q.includes('over') || q.includes('variance')) {
         return variance < 0 
            ? `🚨 We are OVER budget by ₹${Math.abs(variance).toLocaleString()}. Critical areas: Substructure.` 
            : `✅ We are UNDER budget by ₹${variance.toLocaleString()}. Good job!`;
      }
      return `💰 Financial Snapshot: Total Budget is ₹${(totalRev/10000000).toFixed(2)} Cr. We have spent ₹${(totalAct/10000000).toFixed(2)} Cr so far. Usage: ${((totalAct/totalRev)*100).toFixed(1)}%.`;
    }

    // 3. LABOUR QUERIES
    if (q.includes('labour') || q.includes('worker') || q.includes('attendance')) {
      const present = workers.filter(w => w.todayStatus === 'P').length;
      const absent = workers.filter(w => w.todayStatus === 'A').length;
      return `👷‍♂️ Labour Report: Today we have ${present} workers present and ${absent} absent. Total workforce strength is ${workers.length}.`;
    }

    // 4. ISSUE/SAFETY QUERIES
    if (q.includes('issue') || q.includes('safety') || q.includes('critical')) {
      const critical = issues.filter(i => i.priority === 'Critical' && i.status === 'Open');
      if (critical.length > 0) {
        return `🛑 CRITICAL ALERT: There are ${critical.length} critical issues requiring immediate attention. Most recent: "${critical[0].title}".`;
      }
      return `✅ No critical open issues. Total open issues: ${issues.filter(i => i.status === 'Open').length}.`;
    }

    // 5. SCHEDULE/TASK QUERIES
    if (q.includes('task') || q.includes('progress') || q.includes('delay')) {
        const delayed = tasks.filter(t => t.status !== 'Done' && new Date(t.dueDate) < new Date());
        if (delayed.length > 0) return `⚠️ Schedule Slip: ${delayed.length} tasks are overdue. Example: "${delayed[0].title}" was due on ${delayed[0].dueDate}.`;
        return `📅 Schedule is looking okay. We have ${tasks.filter(t => t.status === 'In Progress').length} tasks currently in progress.`;
    }

    return "I can help you analyze Project Budget, Material Stock, Labour Attendance, or Critical Issues. Try asking: 'Do we have enough cement?' or 'What is the budget status?'";
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg: Message = { id: Date.now().toString(), sender: 'user', text: input, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Simulate AI thinking delay
    setTimeout(() => {
      const responseText = analyzeQuery(userMsg.text);
      const botMsg: Message = { 
        id: (Date.now() + 1).toString(), 
        sender: 'bot', 
        text: responseText, 
        timestamp: new Date(),
        type: responseText.includes('⚠️') || responseText.includes('🚨') ? 'alert' : 'analysis'
      };
      setMessages(prev => [...prev, botMsg]);
      setIsTyping(false);
    }, 1000);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mx-auto max-w-4xl">
      {/* Header */}
      <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
           <div className="bg-orange-500 p-2 rounded-lg">
              <Bot className="w-6 h-6 text-white" />
           </div>
           <div>
              <h3 className="font-bold text-lg">ConstructBot AI</h3>
              <p className="text-xs text-slate-300 flex items-center gap-1">
                 <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                 Connected to Live Project Data
              </p>
           </div>
        </div>
      </div>

      {/* Messages Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-6 bg-slate-50/50">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
             <div className={`max-w-[80%] flex gap-3 ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                {/* Avatar */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                   msg.sender === 'user' ? 'bg-slate-200' : 'bg-orange-100'
                }`}>
                   {msg.sender === 'user' ? <User className="w-5 h-5 text-slate-500" /> : <Sparkles className="w-5 h-5 text-orange-600" />}
                </div>

                {/* Bubble */}
                <div className={`p-4 rounded-2xl shadow-sm ${
                   msg.sender === 'user' 
                     ? 'bg-slate-900 text-white rounded-tr-none' 
                     : msg.type === 'alert' ? 'bg-red-50 border border-red-100 text-slate-800 rounded-tl-none' : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none'
                }`}>
                   <p className="text-sm leading-relaxed">{msg.text}</p>
                   <p className={`text-[10px] mt-2 ${msg.sender === 'user' ? 'text-slate-400' : 'text-slate-400'}`}>
                      {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                   </p>
                </div>
             </div>
          </div>
        ))}
        {isTyping && (
           <div className="flex justify-start">
              <div className="bg-white border border-slate-200 p-3 rounded-2xl rounded-tl-none ml-11 flex gap-1">
                 <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></span>
                 <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-100"></span>
                 <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-200"></span>
              </div>
           </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-slate-200">
         <form onSubmit={handleSend} className="flex gap-2">
            <input 
               type="text" 
               value={input}
               onChange={(e) => setInput(e.target.value)}
               placeholder="Ask about budget, stock, or issues..."
               className="flex-1 p-3 border border-slate-200 rounded-xl focus:outline-none focus:border-orange-500 bg-slate-50"
            />
            <button 
               type="submit"
               disabled={!input.trim()}
               className="bg-orange-600 hover:bg-orange-700 text-white p-3 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
               <Send className="w-5 h-5" />
            </button>
         </form>
         
         {/* Suggested Queries */}
         <div className="mt-3 flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            <button onClick={() => setInput("What is the budget status?")} className="whitespace-nowrap px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-medium text-slate-600 flex items-center gap-1 transition-colors">
               <TrendingUp className="w-3 h-3" /> Budget Status
            </button>
            <button onClick={() => setInput("Do we have enough cement?")} className="whitespace-nowrap px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-medium text-slate-600 flex items-center gap-1 transition-colors">
               <Package className="w-3 h-3" /> Check Stock
            </button>
            <button onClick={() => setInput("Any critical issues?")} className="whitespace-nowrap px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-medium text-slate-600 flex items-center gap-1 transition-colors">
               <AlertTriangle className="w-3 h-3" /> Safety Check
            </button>
         </div>
      </div>
    </div>
  );
};
