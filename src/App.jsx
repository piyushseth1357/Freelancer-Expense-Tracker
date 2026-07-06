import React, { useState, useEffect } from 'react';
import { SEED_EXPENSES, generateId, formatCurrency } from './utils/helpers';
import StatCard from './components/StatCard';
import BudgetTracker from './components/BudgetTracker';
import ExpenseForm from './components/ExpenseForm';
import ExpenseList from './components/ExpenseList';
import ExpenseCharts from './components/ExpenseCharts';
import NetworkControls from './components/NetworkControls';

export default function App() {
  // --- Persistent States from LocalStorage ---
  const [expenses, setExpenses] = useState(() => {
    const saved = localStorage.getItem('apex_ledger_expenses');
    return saved ? JSON.parse(saved) : SEED_EXPENSES;
  });

  const [monthlyBudget, setMonthlyBudget] = useState(() => {
    const saved = localStorage.getItem('apex_ledger_budget');
    return saved ? Number(saved) : 3000;
  });

  const [isLatencyEnabled, setIsLatencyEnabled] = useState(() => {
    const saved = localStorage.getItem('apex_ledger_latency');
    return saved ? JSON.parse(saved) : false;
  });

  const [isOfflineEnabled, setIsOfflineEnabled] = useState(() => {
    const saved = localStorage.getItem('apex_ledger_offline');
    return saved ? JSON.parse(saved) : false;
  });

  const [pendingQueue, setPendingQueue] = useState(() => {
    const saved = localStorage.getItem('apex_ledger_pending_queue');
    return saved ? JSON.parse(saved) : [];
  });

  // --- UI feedback states ---
  const [isLoading, setIsLoading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [banner, setBanner] = useState(null); // { type: 'success' | 'offline' | 'synced', message: '' }

  // Sync state to local storage on changes
  useEffect(() => {
    localStorage.setItem('apex_ledger_expenses', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('apex_ledger_budget', monthlyBudget.toString());
  }, [monthlyBudget]);

  useEffect(() => {
    localStorage.setItem('apex_ledger_latency', JSON.stringify(isLatencyEnabled));
  }, [isLatencyEnabled]);

  useEffect(() => {
    localStorage.setItem('apex_ledger_offline', JSON.stringify(isOfflineEnabled));
  }, [isOfflineEnabled]);

  useEffect(() => {
    localStorage.setItem('apex_ledger_pending_queue', JSON.stringify(pendingQueue));
  }, [pendingQueue]);

  // Initial load simulation
  useEffect(() => {
    if (isLatencyEnabled) {
      setIsLoading(true);
      const timer = setTimeout(() => {
        setIsLoading(false);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [isLatencyEnabled]);

  // Sync banner timeout helper
  useEffect(() => {
    if (banner && banner.type !== 'offline') {
      const timer = setTimeout(() => {
        setBanner(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [banner]);

  // Handle banner updates when simulated network changes
  useEffect(() => {
    if (isOfflineEnabled) {
      setBanner({ 
        type: 'offline', 
        message: 'Simulation Warning: Disconnected. Changes will be queued locally.' 
      });
    } else {
      setBanner(prev => {
        if (prev && prev.type === 'offline') {
          return null;
        }
        return prev;
      });
    }
  }, [isOfflineEnabled]);

  // Telemetry logger helper
  const logTelemetry = (action) => {
    console.log(`[Analytics] User interacted with React Expense Tracker - Action: ${action}`);
  };

  // --- Budget and totals calculations ---
  const totals = expenses.reduce((acc, exp) => {
    if (exp.status === 'Approved') {
      acc.approved += exp.amount;
    } else if (exp.status === 'Pending') {
      acc.pending += exp.amount;
    } else if (exp.status === 'Rejected') {
      acc.rejected += exp.amount;
    }
    return acc;
  }, { approved: 0, pending: 0, rejected: 0 });

  const activeSpendTotal = totals.approved + totals.pending;
  const approvedPercent = activeSpendTotal > 0 ? Math.round((totals.approved / activeSpendTotal) * 100) : 100;

  // --- CRUD Functions ---

  // Save Expense (New or Edit)
  const handleSaveExpense = async (data) => {
    const isEditing = !!editingExpense;
    
    // Simulate connection delay if latency enabled
    if (isLatencyEnabled) {
      setIsLoading(true);
      await new Promise(resolve => setTimeout(resolve, 1500));
      setIsLoading(false);
    }

    if (isOfflineEnabled) {
      // Offline Flow
      if (isEditing) {
        // Update local state immediately (Optimistic UI)
        setExpenses(prev => prev.map(exp => exp.id === editingExpense.id ? { ...exp, ...data } : exp));
        // Add to offline queue
        setPendingQueue(prev => [...prev, { type: 'EDIT', payload: { id: editingExpense.id, ...data } }]);
        setBanner({ type: 'success', message: 'Offline: Changes saved locally (sync pending).' });
      } else {
        const newExpense = {
          id: generateId(),
          ...data,
          createdAt: new Date().toISOString()
        };
        // Update local state immediately (Optimistic UI)
        setExpenses(prev => [newExpense, ...prev]);
        // Add to offline queue
        setPendingQueue(prev => [...prev, { type: 'ADD', payload: newExpense }]);
        setBanner({ type: 'success', message: 'Offline: Transaction added locally (sync pending).' });
      }
      setEditingExpense(null);
      return;
    }

    // Online Flow
    if (isEditing) {
      setExpenses(prev => prev.map(exp => exp.id === editingExpense.id ? { ...exp, ...data } : exp));
      setBanner({ type: 'success', message: 'Expense updated successfully.' });
    } else {
      const newExpense = {
        id: generateId(),
        ...data,
        createdAt: new Date().toISOString()
      };
      setExpenses(prev => [newExpense, ...prev]);
      setBanner({ type: 'success', message: 'Expense added successfully.' });
    }
    setEditingExpense(null);
  };

  // Delete Expense
  const handleDeleteExpense = async (id) => {
    // Simulate connection delay if latency enabled
    if (isLatencyEnabled) {
      setIsLoading(true);
      await new Promise(resolve => setTimeout(resolve, 1500));
      setIsLoading(false);
    }

    if (isOfflineEnabled) {
      // Optimistic delete
      setExpenses(prev => prev.filter(exp => exp.id !== id));
      // Queue offline action
      setPendingQueue(prev => [...prev, { type: 'DELETE', payload: id }]);
      setBanner({ type: 'success', message: 'Offline: Record deleted locally (sync pending).' });
      if (editingExpense && editingExpense.id === id) {
        setEditingExpense(null);
      }
      return;
    }

    // Online delete
    setExpenses(prev => prev.filter(exp => exp.id !== id));
    setBanner({ type: 'success', message: 'Expense record deleted.' });
    if (editingExpense && editingExpense.id === id) {
      setEditingExpense(null);
    }
  };

  // Trigger manual sync of offline actions
  const handleSyncQueue = async () => {
    if (pendingQueue.length === 0 || isOfflineEnabled) return;
    
    setIsSyncing(true);
    logTelemetry('SYNC_OFFLINE_QUEUE_START');

    // Simulate longer sync time to show loading and professional overlay
    const delay = isLatencyEnabled ? 2000 : 1000;
    await new Promise(resolve => setTimeout(resolve, delay));

    setIsSyncing(false);
    const syncCount = pendingQueue.length;
    setPendingQueue([]);
    setBanner({ 
      type: 'synced', 
      message: `Sync Complete: Reconciled ${syncCount} transactions successfully.` 
    });
    logTelemetry('SYNC_OFFLINE_QUEUE_SUCCESS');
  };

  return (
    <>
      {/* Syncing Overlay Loader */}
      {isSyncing && (
        <div className="loading-overlay" role="dialog" aria-modal="true" aria-label="Synchronizing records">
          <div className="spinner" />
          <h2 style={{ fontSize: '1.125rem' }}>Synchronizing Transactions</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            Uploading {pendingQueue.length} queued offline changes...
          </p>
        </div>
      )}

      {/* Main Header Area */}
      <header className="app-header">
        <div>
          <h1>Apex Ledger</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '4px' }}>
            Corporate Expense Management Platform for Freelancers
          </p>
        </div>

        <NetworkControls
          isLatencyEnabled={isLatencyEnabled}
          setIsLatencyEnabled={setIsLatencyEnabled}
          isOfflineEnabled={isOfflineEnabled}
          setIsOfflineEnabled={setIsOfflineEnabled}
          pendingQueueCount={pendingQueue.length}
          onTriggerSync={handleSyncQueue}
        />
      </header>

      {/* Banner system */}
      {banner && (
        <div 
          className={`status-banner ${banner.type === 'offline' ? 'offline' : 'synced'}`}
          role="alert"
          aria-live="polite"
        >
          {banner.type === 'offline' ? '⚠️' : '✅'} {banner.message}
        </div>
      )}

      {/* KPI Stats Cards Grid */}
      <section className="stats-grid" aria-label="Key Performance Indicators">
        <StatCard
          title="Total Expenses"
          value={formatCurrency(activeSpendTotal)}
          icon="💵"
          description="Approved + Pending items"
        />
        <StatCard
          title="Approved Expenses"
          value={formatCurrency(totals.approved)}
          icon="✅"
          description="Confirmed ledger items"
          badgeContent={`${approvedPercent}% Reconciled`}
          badgeType="success"
        />
        <StatCard
          title="Pending Approval"
          value={formatCurrency(totals.pending)}
          icon="⏳"
          description="Awaiting verification"
          badgeContent={totals.pending > 0 ? `${expenses.filter(e => e.status === 'Pending').length} items` : 'No pending'}
          badgeType="pending"
        />
        <StatCard
          title="Rejected Records"
          value={formatCurrency(totals.rejected)}
          icon="❌"
          description="Ineligible claims excluded"
          badgeContent={totals.rejected > 0 ? `${expenses.filter(e => e.status === 'Rejected').length} claims` : 'None'}
          badgeType="danger"
        />
      </section>

      {/* Main App Workspace */}
      <main className="dashboard-grid">
        
        {/* Left Hand side layout (Form and Budget limit) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
          {/* Budget tracker card */}
          <BudgetTracker
            currentSpend={activeSpendTotal}
            monthlyBudget={monthlyBudget}
            onUpdateBudget={(val) => {
              setMonthlyBudget(val);
              logTelemetry('ADJUST_BUDGET_LIMIT');
            }}
          />

          {/* New Expense record form card */}
          <ExpenseForm
            onSaveExpense={handleSaveExpense}
            editingExpense={editingExpense}
            onCancelEdit={() => setEditingExpense(null)}
            isSubmitting={isLoading}
          />

          {/* SVG Pie Chart card */}
          <ExpenseCharts expenses={expenses} />
        </div>

        {/* Right Hand side layout (List / Table) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
          <ExpenseList
            expenses={expenses}
            onStartEdit={(exp) => setEditingExpense(exp)}
            onDeleteExpense={handleDeleteExpense}
            isLoading={isLoading}
            editingId={editingExpense ? editingExpense.id : null}
          />
        </div>

      </main>

      {/* Footer system */}
      <footer style={{ marginTop: 'var(--space-2xl)', borderTop: '1px solid var(--border-muted)', paddingTop: 'var(--space-md)', textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
        <p>© 2026 Apex Ledger Inc. All rights reserved. Designed for freelancer transaction compliance.</p>
      </footer>
    </>
  );
}
