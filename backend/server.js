require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
app.use(cors());
app.use(express.json());

// Helper for generating dates like the frontend did with dayjs
const getPastDate = (daysAgo) => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString().split('T')[0];
};

// In-memory data store
let expenses = [
  { id: '1', amount: 450, category: 'Food', note: 'Dinner', merchant: 'Swiggy', date: getPastDate(0), paymentMode: 'UPI', isRecurring: false },
  { id: '2', amount: 2500, category: 'Transport', note: 'Monthly metro pass', merchant: 'DMRC', date: getPastDate(1), paymentMode: 'UPI', isRecurring: true },
  { id: '3', amount: 199, category: 'Entertainment', note: 'Subscription', merchant: 'Netflix', date: getPastDate(2), paymentMode: 'Card', isRecurring: true },
  { id: '4', amount: 3200, category: 'Groceries', note: 'Weekly groceries', merchant: 'BigBasket', date: getPastDate(3), paymentMode: 'UPI', isRecurring: false },
  { id: '5', amount: 15000, category: 'Rent', note: 'March rent', merchant: 'Landlord', date: getPastDate(5), paymentMode: 'NetBanking', isRecurring: true },
  { id: '6', amount: 800, category: 'Health', note: 'Medicines', merchant: 'Apollo', date: getPastDate(6), paymentMode: 'UPI', isRecurring: false },
  { id: '7', amount: 5000, category: 'EMI', note: 'Laptop EMI', merchant: 'HDFC', date: getPastDate(7), paymentMode: 'NetBanking', isRecurring: true },
  { id: '8', amount: 1200, category: 'Shopping', note: 'T-shirt', merchant: 'Myntra', date: getPastDate(8), paymentMode: 'Card', isRecurring: false },
  { id: '9', amount: 350, category: 'Food', note: 'Lunch', merchant: 'Zomato', date: getPastDate(9), paymentMode: 'UPI', isRecurring: false },
  { id: '10', amount: 600, category: 'Transport', note: 'Uber ride', merchant: 'Uber', date: getPastDate(10), paymentMode: 'UPI', isRecurring: false },
];

let monthlyIncome = 75000;
let budgetLimits = {
  Food: 8000,
  Transport: 5000,
  Entertainment: 3000,
  Shopping: 5000,
  Health: 3000,
  Rent: 15000,
  EMI: 10000,
  Groceries: 6000,
  Utilities: 3000,
};

app.get('/api/data', (req, res) => {
  res.json({ expenses, monthlyIncome, budgetLimits });
});

app.post('/api/expenses', (req, res) => {
  const expense = { ...req.body, id: uuidv4() };
  expenses.unshift(expense);
  res.json(expense);
});

app.put('/api/expenses/:id', (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  expenses = expenses.map(e => e.id === id ? { ...e, ...updates } : e);
  res.json({ success: true });
});

app.delete('/api/expenses/:id', (req, res) => {
  const { id } = req.params;
  expenses = expenses.filter(e => e.id !== id);
  res.json({ success: true });
});

app.put('/api/income', (req, res) => {
  const { income } = req.body;
  monthlyIncome = income;
  res.json({ success: true, monthlyIncome });
});

app.put('/api/budget/:category', (req, res) => {
  const { category } = req.params;
  const { limit } = req.body;
  budgetLimits[category] = limit;
  res.json({ success: true, budgetLimits });
});

// AI Chatbot endpoint using Gemini
app.post('/api/chat', async (req, res) => {
  try {
    const { message, context } = req.body;
    
    // Check if API key is configured
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'paste_your_free_api_key_here') {
      return res.status(500).json({ 
        error: 'Please configure your GEMINI_API_KEY in the backend/.env file.' 
      });
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.5-flash",
      generationConfig: {
        temperature: 0.7, // Balances creativity with factual responses for financial advice
        topP: 0.8,        // Nucleus sampling for safer, more focused outputs
      }
    });

    const prompt = `
You are a helpful, friendly, and expert financial AI Budget Advisor.
The user is asking you for financial advice. Keep responses concise, use emojis, and format clearly with bullet points if needed.

Here is the user's financial context:
- Monthly Income: ₹${context.monthlyIncome}
- Total Spent This Month: ₹${context.totalSpent}
- Total Budgeted Limits: ₹${context.totalBudget}

Here is the user's message:
"${message}"

Please provide a helpful and personalized response.
`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    
    res.json({ reply: responseText });
  } catch (error) {
    console.error('Chatbot error:', error);
    res.status(500).json({ error: 'Failed to get response from AI.' });
  }
});

// Serve static frontend files in production
const frontendDistPath = path.join(__dirname, '../dist');
app.use(express.static(frontendDistPath));

app.use((req, res) => {
  res.sendFile(path.join(frontendDistPath, 'index.html'));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
