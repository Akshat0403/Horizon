"use client";

import React, { useEffect, useState } from "react";
import { 
  TrendingUp, 
  CreditCard as CardIcon, 
  Plus, 
  Search, 
  Trash2, 
  Filter, 
  ArrowUpRight, 
  ArrowDownRight, 
  Calendar, 
  DollarSign, 
  Tag, 
  Sparkles,
  Loader2,
  X,
  Wallet,
  Activity,
  Layers,
  ArrowRightLeft
} from "lucide-react";

interface Card {
  id: number;
  card_name: string;
  card_type: 'visa' | 'mastercard' | 'amex';
  card_number_last4: string;
  balance: number;
  color_scheme: string;
}

interface Transaction {
  id: number;
  card_id: number;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  description: string;
  date: string;
  card_name?: string;
  color_scheme?: string;
  card_type?: string;
  card_number_last4?: string;
}

// Fallback Mock Data in case DB is not populated/connected yet
const MOCK_CARDS: Card[] = [
  { id: -101, card_name: "Chase Sapphire Preferred", card_type: "visa", card_number_last4: "4259", balance: 5420.50, color_scheme: "indigo-emerald" },
  { id: -102, card_name: "Amex Gold Card", card_type: "amex", card_number_last4: "1005", balance: 2150.00, color_scheme: "gold-amber" },
  { id: -103, card_name: "Capital One Venture", card_type: "mastercard", card_number_last4: "8821", balance: 1230.15, color_scheme: "crimson-rose" }
];

const MOCK_TRANSACTIONS: Transaction[] = [
  { id: -201, card_id: -101, type: "income", amount: 3500.00, category: "Salary", description: "Monthly Salary Paycheck", date: "2026-07-01T10:00:00Z", card_name: "Chase Sapphire Preferred", color_scheme: "indigo-emerald", card_type: "visa", card_number_last4: "4259" },
  { id: -202, card_id: -101, type: "expense", amount: 120.50, category: "Food", description: "Grocery shopping at Whole Foods", date: "2026-07-05T15:30:00Z", card_name: "Chase Sapphire Preferred", color_scheme: "indigo-emerald", card_type: "visa", card_number_last4: "4259" },
  { id: -203, card_id: -101, type: "expense", amount: 85.00, category: "Utilities", description: "Electric bill payment", date: "2026-07-06T08:15:00Z", card_name: "Chase Sapphire Preferred", color_scheme: "indigo-emerald", card_type: "visa", card_number_last4: "4259" },
  { id: -204, card_id: -102, type: "expense", amount: 45.00, category: "Entertainment", description: "Movie tickets and snacks", date: "2026-07-04T19:45:00Z", card_name: "Amex Gold Card", color_scheme: "gold-amber", card_type: "amex", card_number_last4: "1005" },
  { id: -205, card_id: -102, type: "expense", amount: 250.00, category: "Shopping", description: "New clothes purchase", date: "2026-07-03T12:00:00Z", card_name: "Amex Gold Card", color_scheme: "gold-amber", card_type: "amex", card_number_last4: "1005" },
  { id: -206, card_id: -102, type: "income", amount: 450.00, category: "Freelance", description: "Web design side project", date: "2026-07-02T11:00:00Z", card_name: "Amex Gold Card", color_scheme: "gold-amber", card_type: "amex", card_number_last4: "1005" }
];

export default function Dashboard() {
  const [cards, setCards] = useState<Card[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [usingMock, setUsingMock] = useState(false);

  // Filter States
  const [selectedCardId, setSelectedCardId] = useState<string>("all");
  const [selectedType, setSelectedType] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Modals Toggle States
  const [isCardModalOpen, setIsCardModalOpen] = useState(false);
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);

  // New Card Form States
  const [newCardName, setNewCardName] = useState("");
  const [newCardType, setNewCardType] = useState<"visa" | "mastercard" | "amex">("visa");
  const [newCardNumber, setNewCardNumber] = useState("");
  const [newCardBalance, setNewCardBalance] = useState("");
  const [newCardColor, setNewCardColor] = useState("indigo-emerald");
  const [cardFormError, setCardFormError] = useState<string | null>(null);
  const [cardFormLoading, setCardFormLoading] = useState(false);

  // New Transaction Form States
  const [newTxCardId, setNewTxCardId] = useState("");
  const [newTxType, setNewTxType] = useState<"income" | "expense">("expense");
  const [newTxAmount, setNewTxAmount] = useState("");
  const [newTxCategory, setNewTxCategory] = useState("Food");
  const [newTxDesc, setNewTxDesc] = useState("");
  const [newTxDate, setNewTxDate] = useState("");
  const [txFormError, setTxFormError] = useState<string | null>(null);
  const [txFormLoading, setTxFormLoading] = useState(false);

  // New Transfer Form States
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [transferSourceCardId, setTransferSourceCardId] = useState("");
  const [transferRecipientType, setTransferRecipientType] = useState<"card" | "user">("card");
  const [transferTargetCardId, setTransferTargetCardId] = useState("");
  const [transferRecipientEmail, setTransferRecipientEmail] = useState("");
  const [transferAmount, setTransferAmount] = useState("");
  const [transferDesc, setTransferDesc] = useState("");
  const [transferFormError, setTransferFormError] = useState<string | null>(null);
  const [transferFormLoading, setTransferFormLoading] = useState(false);

  // Interactive Chart States
  const [hoveredCategorySegment, setHoveredCategorySegment] = useState<string | null>(null);

  // Load user data, cards, and transactions
  const fetchData = async () => {
    setLoading(true);
    try {
      const cardsRes = await fetch("/api/cards");
      const txsRes = await fetch("/api/transactions");

      if (cardsRes.ok && txsRes.ok) {
        const cardsData = await cardsRes.json();
        const txsData = await txsRes.json();
        
        setCards(cardsData.cards || []);
        setTransactions(txsData.transactions || []);
        setUsingMock(false);
      } else {
        // Fallback if APIs are not reachable or DB failed
        console.warn("API endpoints returned non-ok status. Falling back to mock data.");
        setCards(MOCK_CARDS);
        setTransactions(MOCK_TRANSACTIONS);
        setUsingMock(true);
      }
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
      setCards(MOCK_CARDS);
      setTransactions(MOCK_TRANSACTIONS);
      setUsingMock(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Summary Metrics calculations
  const totalBalance = cards.reduce((acc, card) => acc + Number(card.balance), 0);
  const totalIncome = transactions
    .filter(t => t.type === "income")
    .reduce((acc, t) => acc + Number(t.amount), 0);
  const totalExpense = transactions
    .filter(t => t.type === "expense")
    .reduce((acc, t) => acc + Number(t.amount), 0);

  // Unique categories list
  const categories = Array.from(new Set(transactions.map(t => t.category)));

  // Filtered transactions
  const filteredTransactions = transactions.filter(t => {
    const matchesCard = selectedCardId === "all" || t.card_id === Number(selectedCardId);
    const matchesType = selectedType === "all" || t.type === selectedType;
    const matchesCategory = selectedCategory === "all" || t.category === selectedCategory;
    const matchesSearch = searchQuery === "" || 
      t.description.toLowerCase().includes(searchQuery.toLowerCase()) || 
      t.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCard && matchesType && matchesCategory && matchesSearch;
  });

  // Handle Add Card Submit
  const handleAddCard = async (e: React.FormEvent) => {
    e.preventDefault();
    setCardFormError(null);

    if (!newCardName || !newCardNumber || !newCardBalance) {
      setCardFormError("Please fill in all details");
      return;
    }

    if (newCardNumber.length !== 4 || isNaN(Number(newCardNumber))) {
      setCardFormError("Last 4 digits must be exactly 4 numbers");
      return;
    }

    if (usingMock) {
      // Simulate client side creation for visual validation
      const mockNewCard: Card = {
        id: -Math.floor(Math.random() * 1000) - 1000,
        card_name: newCardName,
        card_type: newCardType,
        card_number_last4: newCardNumber,
        balance: parseFloat(newCardBalance),
        color_scheme: newCardColor
      };
      setCards([...cards, mockNewCard]);
      setIsCardModalOpen(false);
      resetCardForm();
      return;
    }

    setCardFormLoading(true);
    try {
      const res = await fetch("/api/cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cardName: newCardName,
          cardType: newCardType,
          cardNumberLast4: newCardNumber,
          balance: parseFloat(newCardBalance),
          colorScheme: newCardColor
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to create card");
      }

      setCards([data.card, ...cards]);
      setIsCardModalOpen(false);
      resetCardForm();
    } catch (err: any) {
      setCardFormError(err.message || "Something went wrong.");
    } finally {
      setCardFormLoading(false);
    }
  };

  const resetCardForm = () => {
    setNewCardName("");
    setNewCardType("visa");
    setNewCardNumber("");
    setNewCardBalance("");
    setNewCardColor("indigo-emerald");
    setCardFormError(null);
  };

  // Handle Add Transaction Submit
  const handleAddTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    setTxFormError(null);

    const targetCardId = newTxCardId || (cards.length > 0 ? cards[0].id.toString() : "");

    if (!targetCardId || !newTxAmount || !newTxCategory) {
      setTxFormError("Please fill in required fields");
      return;
    }

    const txAmountVal = parseFloat(newTxAmount);
    if (isNaN(txAmountVal) || txAmountVal <= 0) {
      setTxFormError("Amount must be a positive number");
      return;
    }

    if (usingMock) {
      // Simulate client side creation for visual validation
      const selectedCard = cards.find(c => c.id === Number(targetCardId));
      const mockNewTx: Transaction = {
        id: -Math.floor(Math.random() * 1000) - 2000,
        card_id: Number(targetCardId),
        type: newTxType,
        amount: txAmountVal,
        category: newTxCategory,
        description: newTxDesc || `${newTxType === "income" ? "Deposit" : "Payment"} at ${newTxCategory}`,
        date: newTxDate ? new Date(newTxDate).toISOString() : new Date().toISOString(),
        card_name: selectedCard?.card_name || "Unknown Card",
        color_scheme: selectedCard?.color_scheme || "indigo-emerald",
        card_type: selectedCard?.card_type || "visa",
        card_number_last4: selectedCard?.card_number_last4 || "0000"
      };

      // Adjust card balance
      setCards(cards.map(c => {
        if (c.id === Number(targetCardId)) {
          return {
            ...c,
            balance: newTxType === "expense" ? c.balance - txAmountVal : c.balance + txAmountVal
          };
        }
        return c;
      }));

      setTransactions([mockNewTx, ...transactions]);
      setIsTxModalOpen(false);
      resetTxForm();
      return;
    }

    setTxFormLoading(true);
    try {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cardId: Number(targetCardId),
          type: newTxType,
          amount: txAmountVal,
          category: newTxCategory,
          description: newTxDesc,
          date: newTxDate ? new Date(newTxDate).toISOString() : undefined
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to create transaction");
      }

      // Add to list and update card balance in state
      setTransactions([data.transaction, ...transactions]);
      setCards(cards.map(c => {
        if (c.id === Number(targetCardId)) {
          return { ...c, balance: data.newBalance };
        }
        return c;
      }));

      setIsTxModalOpen(false);
      resetTxForm();
    } catch (err: any) {
      setTxFormError(err.message || "Something went wrong.");
    } finally {
      setTxFormLoading(false);
    }
  };

  const resetTxForm = () => {
    setNewTxCardId("");
    setNewTxType("expense");
    setNewTxAmount("");
    setNewTxCategory("Food");
    setNewTxDesc("");
    setNewTxDate("");
    setTxFormError(null);
  };

  const handleAddTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    setTransferFormError(null);

    const sourceId = transferSourceCardId || (cards.length > 0 ? cards[0].id.toString() : "");
    const amountVal = parseFloat(transferAmount);

    if (!sourceId || isNaN(amountVal) || amountVal <= 0) {
      setTransferFormError("Please fill in source card and enter a valid positive amount");
      return;
    }

    if (transferRecipientType === "card" && !transferTargetCardId) {
      setTransferFormError("Please select a target card");
      return;
    }

    if (transferRecipientType === "card" && sourceId === transferTargetCardId) {
      setTransferFormError("Source and target cards cannot be the same");
      return;
    }

    if (transferRecipientType === "user" && !transferRecipientEmail) {
      setTransferFormError("Please enter recipient email");
      return;
    }

    const sourceCard = cards.find(c => c.id === Number(sourceId));
    if (!sourceCard || sourceCard.balance < amountVal) {
      setTransferFormError(`Insufficient funds on source card (Balance: $${sourceCard?.balance.toFixed(2) || '0.00'})`);
      return;
    }

    if (usingMock) {
      // Simulate client side creation for visual validation
      const updatedCards = cards.map(c => {
        if (c.id === Number(sourceId)) {
          return { ...c, balance: c.balance - amountVal };
        }
        if (transferRecipientType === "card" && c.id === Number(transferTargetCardId)) {
          return { ...c, balance: c.balance + amountVal };
        }
        return c;
      });

      const sourceCardName = sourceCard.card_name;
      const targetCard = cards.find(c => c.id === Number(transferTargetCardId));
      const targetCardName = targetCard?.card_name || "Recipient Card";

      // 1. Transaction for source card (expense)
      const mockSrcTx: Transaction = {
        id: -Math.floor(Math.random() * 1000) - 3000,
        card_id: Number(sourceId),
        type: "expense",
        amount: amountVal,
        category: "Transfer",
        description: transferDesc || (transferRecipientType === "card" 
          ? `Transfer to ${targetCardName}` 
          : `Sent to ${transferRecipientEmail}`),
        date: new Date().toISOString(),
        card_name: sourceCardName,
        color_scheme: sourceCard.color_scheme,
        card_type: sourceCard.card_type,
        card_number_last4: sourceCard.card_number_last4
      };

      const newTxs = [mockSrcTx];

      // 2. If internal card transfer, create transaction for target card (income)
      if (transferRecipientType === "card" && targetCard) {
        const mockTargetTx: Transaction = {
          id: -Math.floor(Math.random() * 1000) - 4000,
          card_id: Number(transferTargetCardId),
          type: "income",
          amount: amountVal,
          category: "Transfer",
          description: `Transfer from ${sourceCardName}`,
          date: new Date().toISOString(),
          card_name: targetCardName,
          color_scheme: targetCard.color_scheme,
          card_type: targetCard.card_type,
          card_number_last4: targetCard.card_number_last4
        };
        newTxs.push(mockTargetTx);
      }

      setCards(updatedCards);
      setTransactions([...newTxs, ...transactions]);
      setIsTransferModalOpen(false);
      resetTransferForm();
      return;
    }

    setTransferFormLoading(true);
    try {
      const res = await fetch("/api/transfers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourceCardId: Number(sourceId),
          recipientType: transferRecipientType,
          targetCardId: transferRecipientType === "card" ? Number(transferTargetCardId) : undefined,
          recipientEmail: transferRecipientType === "user" ? transferRecipientEmail : undefined,
          amount: amountVal,
          description: transferDesc
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to make transfer");
      }

      await fetchData();

      setIsTransferModalOpen(false);
      resetTransferForm();
    } catch (err: any) {
      setTransferFormError(err.message || "Something went wrong.");
    } finally {
      setTransferFormLoading(false);
    }
  };

  const resetTransferForm = () => {
    setTransferSourceCardId("");
    setTransferRecipientType("card");
    setTransferTargetCardId("");
    setTransferRecipientEmail("");
    setTransferAmount("");
    setTransferDesc("");
    setTransferFormError(null);
  };

  // Handle Delete/Rollback Transaction
  const handleDeleteTransaction = async (id: number) => {
    if (usingMock) {
      // Simulate client side rollback
      const targetTx = transactions.find(t => t.id === id);
      if (!targetTx) return;

      setCards(cards.map(c => {
        if (c.id === targetTx.card_id) {
          // Reverse direction
          const adjustment = targetTx.type === "expense" ? targetTx.amount : -targetTx.amount;
          return { ...c, balance: c.balance + adjustment };
        }
        return c;
      }));

      setTransactions(transactions.filter(t => t.id !== id));
      return;
    }

    try {
      const res = await fetch(`/api/transactions/${id}`, {
        method: "DELETE"
      });

      if (!res.ok) {
        throw new Error("Failed to delete transaction");
      }

      const data = await res.json();

      // Remove from state list and update card balance
      setTransactions(transactions.filter(t => t.id !== id));
      setCards(cards.map(c => {
        if (c.id === data.cardId) {
          return { ...c, balance: data.newBalance };
        }
        return c;
      }));
    } catch (err) {
      console.error("Error deleting transaction:", err);
      alert("Could not delete transaction. Please try again.");
    }
  };

  // Category Color Map
  const getCategoryColor = (cat: string) => {
    switch (cat.toLowerCase()) {
      case "salary": return "bg-emerald-500/20 text-emerald-400 border-emerald-500/20";
      case "freelance": return "bg-teal-500/20 text-teal-400 border-teal-500/20";
      case "food": return "bg-blue-500/20 text-blue-400 border-blue-500/20";
      case "utilities": return "bg-amber-500/20 text-amber-400 border-amber-500/20";
      case "entertainment": return "bg-purple-500/20 text-purple-400 border-purple-500/20";
      case "shopping": return "bg-rose-500/20 text-rose-400 border-rose-500/20";
      case "investment": return "bg-violet-500/20 text-violet-400 border-violet-500/20";
      case "rent": return "bg-orange-500/20 text-orange-400 border-orange-500/20";
      case "transfer": return "bg-indigo-500/20 text-indigo-400 border-indigo-500/20";
      default: return "bg-zinc-500/20 text-zinc-400 border-zinc-500/20";
    }
  };

  // Gradient Mapping for Cards
  const getCardGradient = (scheme: string) => {
    switch (scheme) {
      case "indigo-emerald": return "from-indigo-600 via-indigo-700 to-emerald-500 shadow-indigo-600/20";
      case "gold-amber": return "from-amber-500 via-amber-600 to-yellow-600 shadow-amber-500/20";
      case "crimson-rose": return "from-rose-600 via-rose-700 to-pink-500 shadow-rose-600/20";
      case "violet-blue": return "from-violet-600 via-purple-700 to-blue-500 shadow-violet-600/20";
      case "emerald-teal": return "from-emerald-500 via-teal-600 to-indigo-500 shadow-emerald-500/20";
      default: return "from-zinc-800 via-zinc-900 to-zinc-700 shadow-zinc-800/20";
    }
  };

  // Category Aggregation for SVG Donut Chart
  const expenseTransactions = transactions.filter(t => t.type === "expense");
  const totalExpenseSum = expenseTransactions.reduce((acc, t) => acc + Number(t.amount), 0);

  const categoryAggregates = expenseTransactions.reduce((acc: Record<string, number>, t) => {
    acc[t.category] = (acc[t.category] || 0) + Number(t.amount);
    return acc;
  }, {});

  const donutSegments = Object.entries(categoryAggregates).map(([category, amount]) => ({
    category,
    amount,
    percentage: totalExpenseSum > 0 ? (amount / totalExpenseSum) * 100 : 0
  })).sort((a, b) => b.amount - a.amount);

  // Compute angles for SVG stroke-dasharray
  let accumulatedPercentage = 0;
  const radius = 70;
  const circumference = 2 * Math.PI * radius; // ~439.8

  const colorsList = [
    "#3b82f6", // Blue
    "#a855f7", // Purple
    "#ec4899", // Pink
    "#f59e0b", // Amber
    "#10b981", // Emerald
    "#f97316", // Orange
    "#84cc16", // Lime
    "#06b6d4"  // Cyan
  ];

  // Bar Chart calculations for Income vs Expense
  const chartDays = 5;
  const groupedTrends = Array.from({ length: chartDays }).map((_, idx) => {
    const date = new Date();
    date.setDate(date.getDate() - (chartDays - 1 - idx));
    const label = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    
    // Sum for this day
    const dayStart = new Date(date.setHours(0,0,0,0)).getTime();
    const dayEnd = new Date(date.setHours(23,59,59,999)).getTime();

    const incomeSum = transactions
      .filter(t => t.type === "income" && new Date(t.date).getTime() >= dayStart && new Date(t.date).getTime() <= dayEnd)
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const expenseSum = transactions
      .filter(t => t.type === "expense" && new Date(t.date).getTime() >= dayStart && new Date(t.date).getTime() <= dayEnd)
      .reduce((sum, t) => sum + Number(t.amount), 0);

    return { label, income: incomeSum, expense: expenseSum };
  });

  // Calculate highest value in trends to scale bars
  const maxTrendVal = Math.max(...groupedTrends.map(t => Math.max(t.income, t.expense)), 500);

  if (loading) {
    return (
      <div className="flex h-[80vh] w-full flex-col items-center justify-center gap-4 text-center">
        <Loader2 className="h-10 w-10 text-indigo-500 animate-spin" />
        <h3 className="text-lg font-semibold text-zinc-200">Loading your financial data...</h3>
        <p className="text-sm text-zinc-500">Preparing customized summary panels and SVG analytics charts</p>
      </div>
    );
  }

  return (
    <div className="space-y-10 py-6">
      
      {/* Top Banner alert if using mock data */}
      {usingMock && (
        <div className="rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-indigo-400 font-semibold text-sm">
              <Sparkles className="h-4 w-4" />
              Demo / Sandbox Mode Active
            </div>
            <p className="text-xs text-zinc-400 mt-1">
              Could not establish connection to local PostgreSQL database. Loaded sandbox mock dataset. You can view, add, and delete items inside the browser session!
            </p>
          </div>
          <button 
            onClick={fetchData} 
            className="shrink-0 text-xs font-semibold bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-400 border border-indigo-500/25 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
          >
            Retry Connection
          </button>
        </div>
      )}

      {/* Header and Welcome */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-zinc-900 pb-6">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
            Workspace Overview
            <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          </h2>
          <p className="text-sm text-zinc-400 mt-1">Welcome back. Here is your portfolio statement as of today.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setIsCardModalOpen(true)}
            className="flex items-center gap-2 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 px-4 py-2.5 text-xs font-semibold text-zinc-200 hover:text-white transition-all cursor-pointer"
          >
            <CardIcon className="h-4 w-4 text-indigo-400" />
            Add New Card
          </button>

          <button
            onClick={() => setIsTransferModalOpen(true)}
            className="flex items-center gap-2 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 px-4 py-2.5 text-xs font-semibold text-zinc-200 hover:text-white transition-all cursor-pointer"
          >
            <ArrowRightLeft className="h-4 w-4 text-emerald-400" />
            Transfer Funds
          </button>
          
          <button
            onClick={() => setIsTxModalOpen(true)}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-indigo-600/20 transition-all cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Log Transaction
          </button>
        </div>
      </div>

      {/* 3 Overview Stat Panels */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Net Worth */}
        <div className="glass-panel rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between h-40 group">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
            <Wallet className="h-28 w-28 text-white" />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Total Net Worth</span>
            <div className="h-7 w-7 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400">
              <Wallet className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2">
            <h3 className="text-3xl font-bold tracking-tight text-white">${totalBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
            <p className="text-[11px] text-zinc-500 mt-1 flex items-center gap-1">
              Across {cards.length} active credit/debit accounts
            </p>
          </div>
          <div className="w-full bg-zinc-900 h-1 rounded-full overflow-hidden mt-4">
            <div className="bg-gradient-to-r from-indigo-500 to-emerald-500 h-full w-[70%]" />
          </div>
        </div>

        {/* Total Income */}
        <div className="glass-panel rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between h-40 group">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
            <ArrowUpRight className="h-28 w-28 text-emerald-400" />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Deposits / Income</span>
            <div className="h-7 w-7 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400">
              <ArrowUpRight className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2">
            <h3 className="text-3xl font-bold tracking-tight text-emerald-400">${totalIncome.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
            <p className="text-[11px] text-emerald-500 mt-1 flex items-center gap-1 font-semibold">
              +12.4% vs last billing cycle
            </p>
          </div>
          <div className="w-full bg-zinc-900 h-1 rounded-full overflow-hidden mt-4">
            <div className="bg-emerald-500 h-full w-[65%]" />
          </div>
        </div>

        {/* Total Expense */}
        <div className="glass-panel rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between h-40 group">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
            <ArrowDownRight className="h-28 w-28 text-rose-400" />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Expenditures</span>
            <div className="h-7 w-7 rounded-lg bg-rose-500/10 flex items-center justify-center text-rose-400">
              <ArrowDownRight className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2">
            <h3 className="text-3xl font-bold tracking-tight text-rose-400">${totalExpense.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
            <p className="text-[11px] text-rose-400 mt-1 flex items-center gap-1 font-semibold">
              68% utilization limit
            </p>
          </div>
          <div className="w-full bg-zinc-900 h-1 rounded-full overflow-hidden mt-4">
            <div className="bg-rose-500 h-full w-[45%]" />
          </div>
        </div>
      </section>

      {/* Credit Cards Horizontal View */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            Your Cards Portfolio
            <span className="text-xs font-normal text-zinc-400">({cards.length} cards linked)</span>
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {cards.map((card) => (
            <div
              key={card.id}
              className={`relative h-56 rounded-3xl bg-gradient-to-br ${getCardGradient(card.color_scheme)} p-6 text-white flex flex-col justify-between overflow-hidden shadow-xl hover:-translate-y-1 transition-all duration-300 group`}
            >
              {/* Card glossy reflections */}
              <div className="absolute top-[-30%] left-[-20%] h-[12rem] w-[18rem] rounded-full bg-white/10 blur-xl pointer-events-none transform -rotate-45" />
              <div className="absolute bottom-[-10%] right-[-10%] h-[10rem] w-[10rem] rounded-full bg-black/20 blur-xl pointer-events-none" />

              {/* Top Row: Type and Name */}
              <div className="flex justify-between items-start relative z-10">
                <div>
                  <h4 className="font-bold text-sm truncate max-w-[12rem] tracking-tight">{card.card_name}</h4>
                  <p className="text-[10px] text-white/70 uppercase tracking-widest mt-0.5">{card.card_type}</p>
                </div>
                
                {/* Visual Card Chip */}
                <div className="flex flex-col gap-0.5 w-8 h-6 rounded-md bg-gradient-to-tr from-amber-400 to-yellow-200 p-1 justify-between border border-yellow-500/20 shadow-inner shrink-0">
                  <div className="grid grid-cols-3 gap-0.5 h-full w-full opacity-60">
                    <div className="border border-zinc-800/30 rounded-xs" />
                    <div className="border border-zinc-800/30 rounded-xs" />
                    <div className="border border-zinc-800/30 rounded-xs" />
                    <div className="border border-zinc-800/30 rounded-xs" />
                    <div className="border border-zinc-800/30 rounded-xs" />
                    <div className="border border-zinc-800/30 rounded-xs" />
                  </div>
                </div>
              </div>

              {/* Middle Row: Balance */}
              <div className="relative z-10 my-auto">
                <span className="text-[9px] uppercase tracking-widest text-white/60">Current Balance</span>
                <p className="text-2xl font-bold tracking-tight">${Number(card.balance).toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
              </div>

              {/* Bottom Row: Number and Name */}
              <div className="flex justify-between items-end relative z-10 text-xs mt-auto">
                <div className="font-mono text-sm tracking-wider text-white/90">
                  •••• •••• •••• {card.card_number_last4}
                </div>
                
                <span className="text-[10px] bg-white/10 backdrop-blur-md px-2 py-1 rounded-md text-white border border-white/10 uppercase font-semibold">
                  12 / 31
                </span>
              </div>
            </div>
          ))}

          {/* Glowing Create Account Card Slot */}
          <button
            onClick={() => setIsCardModalOpen(true)}
            className="h-56 rounded-3xl border-2 border-dashed border-zinc-800 bg-zinc-950 hover:bg-zinc-900/50 hover:border-zinc-700 p-6 flex flex-col items-center justify-center gap-3 text-zinc-400 hover:text-white transition-all cursor-pointer group"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-900 border border-zinc-850 group-hover:scale-110 group-hover:border-zinc-700 transition-all">
              <Plus className="h-6 w-6 text-zinc-400 group-hover:text-indigo-400" />
            </div>
            <div className="text-center">
              <p className="text-sm font-semibold">Add New Card</p>
              <p className="text-[11px] text-zinc-500 mt-0.5">Integrate credit or savings accounts</p>
            </div>
          </button>
        </div>
      </section>

      {/* SVG Analytics Charts Section */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Expenditure Pie Donut SVG Chart */}
        <div className="glass-panel rounded-3xl p-6 md:p-8 flex flex-col justify-between min-h-[350px]">
          <div>
            <h4 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
              <Activity className="h-4.5 w-4.5 text-indigo-400" />
              Category expenditure break-down
            </h4>
            <p className="text-xs text-zinc-500 mt-0.5">Donut analysis of expense distribution by category</p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-8 mt-6">
            {/* SVG Render */}
            <div className="relative w-44 h-44 shrink-0">
              {donutSegments.length === 0 ? (
                <div className="w-full h-full rounded-full border border-zinc-900 flex items-center justify-center text-center text-xs text-zinc-500 p-4">
                  No expenditure logged yet
                </div>
              ) : (
                <>
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 200 200">
                    <circle cx="100" cy="100" r={radius} fill="transparent" stroke="#18181b" strokeWidth="20" />
                    {donutSegments.map((seg, idx) => {
                      const segmentColor = colorsList[idx % colorsList.length];
                      const strokeDasharray = `${(seg.percentage / 100) * circumference} ${circumference}`;
                      const strokeDashoffset = -((accumulatedPercentage / 100) * circumference);
                      accumulatedPercentage += seg.percentage;

                      const isHovered = hoveredCategorySegment === seg.category;

                      return (
                        <circle
                          key={seg.category}
                          cx="100"
                          cy="100"
                          r={radius}
                          fill="transparent"
                          stroke={segmentColor}
                          strokeWidth={isHovered ? "26" : "20"}
                          strokeDasharray={strokeDasharray}
                          strokeDashoffset={strokeDashoffset}
                          strokeLinecap="round"
                          className="transition-all duration-300 cursor-pointer"
                          onMouseEnter={() => setHoveredCategorySegment(seg.category)}
                          onMouseLeave={() => setHoveredCategorySegment(null)}
                        />
                      );
                    })}
                  </svg>
                  {/* Center Text displaying hover info or overall stats */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none p-4">
                    {hoveredCategorySegment ? (
                      <>
                        <span className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider truncate max-w-[80px]">{hoveredCategorySegment}</span>
                        <span className="text-lg font-bold text-white mt-0.5">
                          ${(categoryAggregates[hoveredCategorySegment] || 0).toFixed(0)}
                        </span>
                        <span className="text-[9px] text-indigo-400 font-bold">
                          {((categoryAggregates[hoveredCategorySegment] / totalExpenseSum) * 100).toFixed(0)}%
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="text-[9px] text-zinc-500 font-semibold uppercase tracking-wider">Total Outflow</span>
                        <span className="text-lg font-bold text-white mt-0.5">${totalExpense.toFixed(0)}</span>
                        <span className="text-[9px] text-zinc-400 mt-0.5">{donutSegments.length} categories</span>
                      </>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Labels Legend */}
            <div className="flex-1 w-full space-y-2 max-h-48 overflow-y-auto pr-2">
              {donutSegments.map((seg, idx) => {
                const isHovered = hoveredCategorySegment === seg.category;
                return (
                  <div
                    key={seg.category}
                    className={`flex items-center justify-between text-xs p-1.5 rounded-lg border transition-all ${
                      isHovered 
                        ? "bg-zinc-900 border-zinc-800 scale-102" 
                        : "border-transparent hover:bg-zinc-900/40"
                    }`}
                    onMouseEnter={() => setHoveredCategorySegment(seg.category)}
                    onMouseLeave={() => setHoveredCategorySegment(null)}
                  >
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: colorsList[idx % colorsList.length] }} />
                      <span className="font-semibold text-zinc-300">{seg.category}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-zinc-200">${seg.amount.toFixed(2)}</span>
                      <span className="text-[10px] text-zinc-500 block">{seg.percentage.toFixed(0)}%</span>
                    </div>
                  </div>
                );
              })}
              {donutSegments.length === 0 && (
                <p className="text-xs text-zinc-500 text-center py-4">No categories logged yet.</p>
              )}
            </div>
          </div>
        </div>

        {/* Income vs Expense Bar SVG Chart */}
        <div className="glass-panel rounded-3xl p-6 md:p-8 flex flex-col justify-between min-h-[350px]">
          <div>
            <h4 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
              <Layers className="h-4.5 w-4.5 text-indigo-400" />
              Recent flow comparison
            </h4>
            <p className="text-xs text-zinc-500 mt-0.5">Real-time daily incoming deposits versus cash outflows</p>
          </div>

          {/* SVG Bar chart rendering */}
          <div className="flex-1 flex flex-col justify-end mt-8 h-44">
            <div className="flex justify-between items-end h-32 px-2 relative">
              
              {/* Horizontal Grid lines */}
              <div className="absolute inset-x-0 bottom-0 border-b border-zinc-900 pointer-events-none" />
              <div className="absolute inset-x-0 bottom-[50%] border-b border-dashed border-zinc-900/50 pointer-events-none" />
              <div className="absolute inset-x-0 bottom-[100%] border-b border-dashed border-zinc-900/30 pointer-events-none" />

              {groupedTrends.map((t, idx) => {
                // Calculate height percentages based on max value
                const incHeight = (t.income / maxTrendVal) * 100;
                const expHeight = (t.expense / maxTrendVal) * 100;

                return (
                  <div key={idx} className="flex flex-col items-center flex-1 group">
                    <div className="flex items-end gap-1.5 h-28 w-full justify-center">
                      
                      {/* Income Bar (Green) */}
                      <div 
                        style={{ height: `${Math.max(incHeight, 4)}%` }}
                        className="w-3 sm:w-4 rounded-t-sm bg-gradient-to-t from-emerald-600 to-emerald-400 group-hover:brightness-110 transition-all duration-300 relative"
                      >
                        {t.income > 0 && (
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 hidden group-hover:block bg-zinc-900 border border-zinc-800 text-[9px] font-bold text-emerald-400 px-1.5 py-0.5 rounded-md whitespace-nowrap shadow-xl z-20">
                            +${t.income}
                          </div>
                        )}
                      </div>

                      {/* Expense Bar (Red) */}
                      <div 
                        style={{ height: `${Math.max(expHeight, 4)}%` }}
                        className="w-3 sm:w-4 rounded-t-sm bg-gradient-to-t from-rose-600 to-rose-400 group-hover:brightness-110 transition-all duration-300 relative"
                      >
                        {t.expense > 0 && (
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 hidden group-hover:block bg-zinc-900 border border-zinc-800 text-[9px] font-bold text-rose-400 px-1.5 py-0.5 rounded-md whitespace-nowrap shadow-xl z-20">
                            -${t.expense}
                          </div>
                        )}
                      </div>

                    </div>
                    {/* X axis Label */}
                    <span className="text-[10px] text-zinc-500 font-semibold tracking-tight mt-2">{t.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mini Legend */}
          <div className="flex justify-center items-center gap-6 mt-4 border-t border-zinc-900 pt-4 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-emerald-500" />
              <span className="text-zinc-400 font-semibold">Incoming Deposits</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-rose-500" />
              <span className="text-zinc-400 font-semibold">Cash Outflow</span>
            </div>
          </div>
        </div>

      </section>

      {/* Transaction Log and Filters */}
      <section className="glass-panel rounded-3xl p-6 md:p-8 space-y-6">
        
        {/* Title and Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h4 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              <ArrowRightLeft className="h-4.5 w-4.5 text-indigo-400" />
              Statement Transaction History
            </h4>
            <p className="text-xs text-zinc-500 mt-0.5">Manage and filter all income and expenses linked to your cards</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Live Search Input */}
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-zinc-500">
                <Search className="h-3.5 w-3.5" />
              </span>
              <input
                type="text"
                placeholder="Search transactions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full sm:w-56 pl-9 pr-4 py-2 text-xs rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-200 placeholder-zinc-500 focus:border-indigo-500 focus:outline-none transition-all"
              />
            </div>

            {/* Type selector */}
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="px-3 py-2 text-xs rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 focus:border-indigo-500 focus:outline-none transition-all cursor-pointer"
            >
              <option value="all">All Types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>

            {/* Card selector */}
            <select
              value={selectedCardId}
              onChange={(e) => setSelectedCardId(e.target.value)}
              className="px-3 py-2 text-xs rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 focus:border-indigo-500 focus:outline-none transition-all cursor-pointer max-w-[12rem]"
            >
              <option value="all">All Cards</option>
              {cards.map(c => (
                <option key={c.id} value={c.id}>{c.card_name} (•• {c.card_number_last4})</option>
              ))}
            </select>

            {/* Category Selector */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 text-xs rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 focus:border-indigo-500 focus:outline-none transition-all cursor-pointer"
            >
              <option value="all">All Categories</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Transactions Table/List */}
        <div className="overflow-x-auto">
          <div className="min-w-full inline-block align-middle">
            <div className="overflow-hidden border border-zinc-900 rounded-2xl bg-zinc-950/40">
              <table className="min-w-full divide-y divide-zinc-900">
                <thead>
                  <tr className="bg-zinc-900/30 text-left text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                    <th scope="col" className="px-6 py-4">Transaction / Date</th>
                    <th scope="col" className="px-6 py-4">Category</th>
                    <th scope="col" className="px-6 py-4">Linked Card</th>
                    <th scope="col" className="px-6 py-4 text-right">Amount</th>
                    <th scope="col" className="px-6 py-4 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-900 text-sm text-zinc-300">
                  {filteredTransactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-zinc-900/35 transition-all group">
                      
                      {/* Title & Date */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${
                            tx.type === "income" 
                              ? "bg-emerald-500/10 text-emerald-400" 
                              : "bg-zinc-800 text-zinc-400"
                          }`}>
                            {tx.type === "income" ? <ArrowUpRight className="h-4.5 w-4.5" /> : <ArrowDownRight className="h-4.5 w-4.5" />}
                          </div>
                          <div>
                            <p className="font-semibold text-zinc-100 truncate max-w-xs">{tx.description}</p>
                            <p className="text-[10px] text-zinc-500 flex items-center gap-1 mt-0.5">
                              <Calendar className="h-3 w-3" />
                              {new Date(tx.date).toLocaleDateString(undefined, {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Category Label */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-full border ${getCategoryColor(tx.category)}`}>
                          <Tag className="h-3 w-3" />
                          {tx.category}
                        </span>
                      </td>

                      {/* Card Info */}
                      <td className="px-6 py-4 whitespace-nowrap text-zinc-400">
                        <div className="flex items-center gap-2">
                          <span className={`h-2.5 w-2.5 rounded-full bg-gradient-to-tr ${getCardGradient(tx.color_scheme || "indigo-emerald")}`} />
                          <span className="text-xs font-medium text-zinc-300">
                            {tx.card_name || "Account"} (•• {tx.card_number_last4 || "0000"})
                          </span>
                        </div>
                      </td>

                      {/* Amount */}
                      <td className="px-6 py-4 whitespace-nowrap text-right font-bold">
                        <span className={tx.type === "income" ? "text-emerald-400" : "text-zinc-100"}>
                          {tx.type === "income" ? "+" : "-"}${Number(tx.amount).toFixed(2)}
                        </span>
                      </td>

                      {/* Delete Rollback action */}
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <button
                          onClick={() => handleDeleteTransaction(tx.id)}
                          className="text-zinc-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-red-500/10 rounded-lg cursor-pointer"
                          title="Delete statement record and reverse balance"
                        >
                          <Trash2 className="h-4.5 w-4.5" />
                        </button>
                      </td>

                    </tr>
                  ))}
                  {filteredTransactions.length === 0 && (
                    <tr>
                      <td colSpan={5} className="text-center py-10 text-zinc-500 text-xs font-medium">
                        No transactions found matching your selected filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </section>

      {/* MODAL 1: ADD NEW CREDIT CARD */}
      {isCardModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in">
          <div className="glass-panel w-full max-w-md rounded-3xl p-6 md:p-8 shadow-2xl relative animate-scale-up">
            <button 
              onClick={() => setIsCardModalOpen(false)}
              className="absolute top-4 right-4 text-zinc-500 hover:text-white p-1 hover:bg-zinc-900 rounded-lg transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-xl font-bold text-white tracking-tight flex items-center gap-2 mb-2">
              <CardIcon className="h-5 w-5 text-indigo-400" />
              Add Banking Card
            </h3>
            <p className="text-xs text-zinc-400 mb-6">Create a card segment to associate transaction statement logs.</p>

            {cardFormError && (
              <div className="mb-4 bg-red-500/15 border border-red-500/20 text-red-400 text-xs rounded-xl p-3.5">
                {cardFormError}
              </div>
            )}

            <form onSubmit={handleAddCard} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2">Card Holder & Issuer Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Amex Everyday Savings"
                  value={newCardName}
                  onChange={(e) => setNewCardName(e.target.value)}
                  className="w-full text-sm px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white placeholder-zinc-500 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2">Card Type</label>
                  <select
                    value={newCardType}
                    onChange={(e) => setNewCardType(e.target.value as any)}
                    className="w-full text-sm px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-200 focus:border-indigo-500 focus:outline-none transition-all cursor-pointer"
                  >
                    <option value="visa">Visa</option>
                    <option value="mastercard">MasterCard</option>
                    <option value="amex">American Express</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2">Last 4 Digits</label>
                  <input
                    type="text"
                    required
                    maxLength={4}
                    placeholder="e.g. 5420"
                    value={newCardNumber}
                    onChange={(e) => setNewCardNumber(e.target.value)}
                    className="w-full text-sm px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white placeholder-zinc-500 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-all font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2">Starting Ledger Balance ($)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="e.g. 2500.00"
                  value={newCardBalance}
                  onChange={(e) => setNewCardBalance(e.target.value)}
                  className="w-full text-sm px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white placeholder-zinc-500 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2">Gradient Style</label>
                <div className="grid grid-cols-5 gap-2.5 mt-1">
                  {[
                    { id: "indigo-emerald", class: "from-indigo-600 to-emerald-500" },
                    { id: "gold-amber", class: "from-amber-500 to-yellow-600" },
                    { id: "crimson-rose", class: "from-rose-600 to-pink-500" },
                    { id: "violet-blue", class: "from-violet-600 to-blue-500" },
                    { id: "emerald-teal", class: "from-emerald-500 to-indigo-500" }
                  ].map(scheme => (
                    <button
                      key={scheme.id}
                      type="button"
                      onClick={() => setNewCardColor(scheme.id)}
                      className={`h-9 rounded-xl bg-gradient-to-br ${scheme.class} relative border transition-all cursor-pointer ${
                        newCardColor === scheme.id ? "border-white scale-110" : "border-transparent opacity-75 hover:opacity-100"
                      }`}
                      title={scheme.id}
                    >
                      {newCardColor === scheme.id && (
                        <span className="absolute inset-0 m-auto h-2 w-2 rounded-full bg-white shadow-md animate-scale-up" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsCardModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-zinc-800 text-xs font-semibold text-zinc-400 hover:text-white transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={cardFormLoading}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white shadow-lg shadow-indigo-600/25 transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-75"
                >
                  {cardFormLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Save Account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: LOG NEW TRANSACTION */}
      {isTxModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in">
          <div className="glass-panel w-full max-w-md rounded-3xl p-6 md:p-8 shadow-2xl relative animate-scale-up">
            <button 
              onClick={() => setIsTxModalOpen(false)}
              className="absolute top-4 right-4 text-zinc-500 hover:text-white p-1 hover:bg-zinc-900 rounded-lg transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-xl font-bold text-white tracking-tight flex items-center gap-2 mb-2">
              <Plus className="h-5 w-5 text-indigo-400" />
              Log Transaction
            </h3>
            <p className="text-xs text-zinc-400 mb-6">Log an expenditure or deposit and automatically update balances.</p>

            {txFormError && (
              <div className="mb-4 bg-red-500/15 border border-red-500/20 text-red-400 text-xs rounded-xl p-3.5">
                {txFormError}
              </div>
            )}

            <form onSubmit={handleAddTransaction} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2">Select Account / Card</label>
                <select
                  value={newTxCardId}
                  onChange={(e) => setNewTxCardId(e.target.value)}
                  required
                  className="w-full text-sm px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-200 focus:border-indigo-500 focus:outline-none transition-all cursor-pointer"
                >
                  <option value="" disabled>Choose account...</option>
                  {cards.map(c => (
                    <option key={c.id} value={c.id}>{c.card_name} (•• {c.card_number_last4})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2">Transaction Flow</label>
                  <div className="grid grid-cols-2 gap-2 mt-1">
                    <button
                      type="button"
                      onClick={() => setNewTxType("expense")}
                      className={`py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                        newTxType === "expense"
                          ? "bg-rose-500/10 border-rose-500/30 text-rose-400"
                          : "border-zinc-850 bg-zinc-900/40 text-zinc-500 hover:text-zinc-300"
                      }`}
                    >
                      Expense
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewTxType("income")}
                      className={`py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                        newTxType === "income"
                          ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                          : "border-zinc-850 bg-zinc-900/40 text-zinc-500 hover:text-zinc-300"
                      }`}
                    >
                      Income
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2">Amount ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="0.00"
                    value={newTxAmount}
                    onChange={(e) => setNewTxAmount(e.target.value)}
                    className="w-full text-sm px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white placeholder-zinc-500 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-all mt-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2">Category</label>
                  <select
                    value={newTxCategory}
                    onChange={(e) => setNewTxCategory(e.target.value)}
                    className="w-full text-sm px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-200 focus:border-indigo-500 focus:outline-none transition-all cursor-pointer"
                  >
                    <option value="Food">Food</option>
                    <option value="Utilities">Utilities</option>
                    <option value="Entertainment">Entertainment</option>
                    <option value="Shopping">Shopping</option>
                    <option value="Salary">Salary (Income)</option>
                    <option value="Freelance">Freelance (Income)</option>
                    <option value="Investment">Investment</option>
                    <option value="Rent">Rent</option>
                    <option value="Others">Others</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2">Transaction Date</label>
                  <input
                    type="datetime-local"
                    value={newTxDate}
                    onChange={(e) => setNewTxDate(e.target.value)}
                    className="w-full text-xs px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-all font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2">Description / Notes</label>
                <input
                  type="text"
                  placeholder="e.g. Whole Foods store visit"
                  value={newTxDesc}
                  onChange={(e) => setNewTxDesc(e.target.value)}
                  className="w-full text-sm px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white placeholder-zinc-500 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-all"
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsTxModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-zinc-800 text-xs font-semibold text-zinc-400 hover:text-white transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={txFormLoading}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white shadow-lg shadow-indigo-600/25 transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-75"
                >
                  {txFormLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Log Entry"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: TRANSFER FUNDS */}
      {isTransferModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in">
          <div className="glass-panel w-full max-w-md rounded-3xl p-6 md:p-8 shadow-2xl relative animate-scale-up">
            <button 
              onClick={() => setIsTransferModalOpen(false)}
              className="absolute top-4 right-4 text-zinc-500 hover:text-white p-1 hover:bg-zinc-900 rounded-lg transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-xl font-bold text-white tracking-tight flex items-center gap-2 mb-2">
              <ArrowRightLeft className="h-5 w-5 text-indigo-400" />
              Transfer Funds
            </h3>
            <p className="text-xs text-zinc-400 mb-6">Transfer capital between your cards or send money to another person instantly.</p>

            {transferFormError && (
              <div className="mb-4 bg-red-500/15 border border-red-500/20 text-red-400 text-xs rounded-xl p-3.5">
                {transferFormError}
              </div>
            )}

            <form onSubmit={handleAddTransfer} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2">Source Account / Card</label>
                <select
                  value={transferSourceCardId}
                  onChange={(e) => setTransferSourceCardId(e.target.value)}
                  required
                  className="w-full text-sm px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-200 focus:border-indigo-500 focus:outline-none transition-all cursor-pointer"
                >
                  <option value="" disabled>Choose source account...</option>
                  {cards.map(c => (
                    <option key={c.id} value={c.id}>{c.card_name} (Balance: ${Number(c.balance).toFixed(2)})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2">Recipient Type</label>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  <button
                    type="button"
                    onClick={() => setTransferRecipientType("card")}
                    className={`py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      transferRecipientType === "card"
                        ? "bg-indigo-500/10 border-indigo-500/30 text-indigo-400"
                        : "border-zinc-850 bg-zinc-900/40 text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    Between my cards
                  </button>
                  <button
                    type="button"
                    onClick={() => setTransferRecipientType("user")}
                    className={`py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      transferRecipientType === "user"
                        ? "bg-indigo-500/10 border-indigo-500/30 text-indigo-400"
                        : "border-zinc-850 bg-zinc-900/40 text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    To another person (P2P)
                  </button>
                </div>
              </div>

              {transferRecipientType === "card" ? (
                <div>
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2">Destination Account / Card</label>
                  <select
                    value={transferTargetCardId}
                    onChange={(e) => setTransferTargetCardId(e.target.value)}
                    required
                    className="w-full text-sm px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-200 focus:border-indigo-500 focus:outline-none transition-all cursor-pointer"
                  >
                    <option value="" disabled>Choose destination account...</option>
                    {cards
                      .filter(c => c.id.toString() !== transferSourceCardId)
                      .map(c => (
                        <option key={c.id} value={c.id}>{c.card_name} (•• {c.card_number_last4})</option>
                      ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2">Recipient Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. friend@example.com"
                    value={transferRecipientEmail}
                    onChange={(e) => setTransferRecipientEmail(e.target.value)}
                    className="w-full text-sm px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white placeholder-zinc-500 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-all"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2">Amount ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="0.00"
                    value={transferAmount}
                    onChange={(e) => setTransferAmount(e.target.value)}
                    className="w-full text-sm px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white placeholder-zinc-500 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2">Memo / Description (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Split dinners, rent share"
                  value={transferDesc}
                  onChange={(e) => setTransferDesc(e.target.value)}
                  className="w-full text-sm px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white placeholder-zinc-500 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-all"
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsTransferModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-zinc-800 text-xs font-semibold text-zinc-400 hover:text-white transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={transferFormLoading}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white shadow-lg shadow-indigo-600/25 transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-75"
                >
                  {transferFormLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Execute Transfer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
