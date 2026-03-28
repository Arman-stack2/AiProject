import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Sparkles } from 'lucide-react';
import { useExpenseStore } from '@/store/useExpenseStore';
import { formatCurrency } from '@/constants/categories';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

const quickPrompts = [
  'How can I save more this month?',
  'Am I overspending on food?',
  'Create a savings plan for ₹50,000 in 6 months',
  'Predict my next month spending',
];

const AIAdvisor = () => {
  const { expenses, monthlyIncome, budgets } = useExpenseStore();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: `Hey! 👋 I'm your AI Budget Advisor. I can see your financial data and help you make smarter money decisions.\n\nHere's a quick snapshot:\n- Monthly Income: ${formatCurrency(monthlyIncome)}\n- Total Spent: ${formatCurrency(budgets.reduce((s, b) => s + b.spent, 0))}\n- Budget Categories: ${budgets.length}\n\nAsk me anything about your finances!`,
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const totalSpent = budgets.reduce((s, b) => s + b.spent, 0);
  const overBudget = budgets.filter(b => b.spent > b.limit);

  const generateResponse = (userMessage: string): string => {
    const msg = userMessage.toLowerCase();

    if (msg.includes('save') || msg.includes('saving')) {
      const savings = monthlyIncome - totalSpent;
      return `Based on your current spending of ${formatCurrency(totalSpent)} against income of ${formatCurrency(monthlyIncome)}, you're saving ${formatCurrency(savings)} this month (${Math.round((savings / monthlyIncome) * 100)}%).\n\n**Here's a 3-step plan:**\n1. 🍕 Cut dining out by 30% — switch 2 Swiggy orders/week to home cooking (saves ~₹1,500/month)\n2. 🚗 Use public transport twice a week instead of cabs (saves ~₹800/month)\n3. 📱 Review subscriptions — cancel unused ones\n\n💡 **Pro tip:** Try the 48-hour rule — wait 48 hours before any purchase over ₹1,000.`;
    }

    if (msg.includes('food') || msg.includes('eating')) {
      const foodBudget = budgets.find(b => b.name === 'Food');
      if (foodBudget) {
        const percent = Math.round((foodBudget.spent / foodBudget.limit) * 100);
        return `Your food spending is at **${percent}%** of your ${formatCurrency(foodBudget.limit)} budget (${formatCurrency(foodBudget.spent)} spent).\n\n${percent > 80 ? '⚠️ **You\'re close to your limit!**\n\n' : ''}**Suggestions:**\n- Meal prep on Sundays — saves ₹200-300/week\n- Set a daily food budget of ${formatCurrency(Math.round(foodBudget.limit / 30))}\n- Use Swiggy/Zomato offers strategically — don't order just because of discounts`;
      }
    }

    if (msg.includes('predict') || msg.includes('next month')) {
      return `Based on your spending patterns, here's my **prediction for next month:**\n\n📊 **Estimated Total: ${formatCurrency(Math.round(totalSpent * 1.05))}**\n\n- Food: ${formatCurrency(Math.round((budgets.find(b => b.name === 'Food')?.spent || 0) * 1.1))} (trending up)\n- Transport: ${formatCurrency(budgets.find(b => b.name === 'Transport')?.spent || 0)} (stable)\n- Entertainment: ${formatCurrency(budgets.find(b => b.name === 'Entertainment')?.spent || 0)} (stable)\n\n⚡ **Watch out:** Your weekend spending tends to be 2x weekday average. Planning ahead helps!`;
    }

    if (msg.includes('plan') || msg.includes('goal') || msg.includes('50000') || msg.includes('50,000')) {
      return `**Savings Plan: ₹50,000 in 6 months** 🎯\n\nYou need to save **₹8,333/month**. Currently saving ${formatCurrency(monthlyIncome - totalSpent)}/month.\n\n**Action Plan:**\n1. **Month 1-2:** Cut discretionary spending by 20% (₹${Math.round(totalSpent * 0.2).toLocaleString('en-IN')} saved)\n2. **Month 3-4:** Negotiate bills (internet, phone) — potential ₹500-1000/month savings\n3. **Month 5-6:** Sell unused items, take up a side gig\n\n📌 **Automate:** Set up a recurring SIP of ₹8,333 on salary day to a liquid fund.\n\n${monthlyIncome - totalSpent >= 8333 ? '✅ You\'re already on track!' : '⚠️ You need to cut ₹' + Math.round(8333 - (monthlyIncome - totalSpent)).toLocaleString('en-IN') + ' more per month.'}`;
    }

    return `Great question! Here's what I see in your finances:\n\n- Monthly Income: ${formatCurrency(monthlyIncome)}\n- Spent so far: ${formatCurrency(totalSpent)}\n- Savings: ${formatCurrency(monthlyIncome - totalSpent)}\n${overBudget.length > 0 ? `- ⚠️ Over budget in: ${overBudget.map(b => b.name).join(', ')}` : '- ✅ All categories within budget'}\n\nWould you like me to:\n1. Create a detailed savings plan?\n2. Analyze your spending patterns?\n3. Suggest budget adjustments?`;
  };

  const handleSend = (text?: string) => {
    const message = text || input.trim();
    if (!message) return;

    const userMsg: Message = { id: crypto.randomUUID(), role: 'user', content: message };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const response = generateResponse(message);
      setMessages(prev => [...prev, { id: crypto.randomUUID(), role: 'assistant', content: response }]);
      setIsTyping(false);
    }, 1000 + Math.random() * 1000);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-7rem)]">
      <div className="mb-4">
        <h1 className="text-2xl font-heading font-bold flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-primary" />
          AI Budget Advisor
        </h1>
        <p className="text-sm text-muted-foreground">Get personalized financial advice based on your data</p>
      </div>

      {/* Quick Prompts */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {quickPrompts.map(prompt => (
          <button
            key={prompt}
            onClick={() => handleSend(prompt)}
            className="px-3 py-1.5 rounded-full bg-secondary text-xs text-secondary-foreground hover:bg-primary/10 hover:text-primary transition-colors border border-border"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-1">
        <AnimatePresence>
          {messages.map(msg => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center shrink-0 mt-1">
                  <Bot className="w-4 h-4 text-primary-foreground" />
                </div>
              )}
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm whitespace-pre-line ${
                  msg.role === 'user'
                    ? 'gradient-primary text-primary-foreground rounded-br-md'
                    : 'glass-card text-foreground rounded-bl-md'
                }`}
              >
                {msg.content}
              </div>
              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center shrink-0 mt-1">
                  <User className="w-4 h-4 text-muted-foreground" />
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
        {isTyping && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
            <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 text-primary-foreground" />
            </div>
            <div className="glass-card rounded-2xl rounded-bl-md px-4 py-3">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </motion.div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="flex gap-3">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSend()}
          placeholder="Ask about your finances..."
          className="flex-1 bg-secondary text-foreground rounded-xl px-4 py-3 text-sm border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none"
        />
        <button
          onClick={() => handleSend()}
          disabled={!input.trim()}
          className="px-4 rounded-xl gradient-primary text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          <Send className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default AIAdvisor;
