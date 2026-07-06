import React, { useState } from 'react';
import { formatDate, formatCurrency, CATEGORY_REGISTRY } from '../utils/helpers';
import SkeletonLoader from './SkeletonLoader';

/**
 * ExpenseList displays the list of expenses in a structured table.
 * Supports searching, sorting, multi-filtering, page-based pagination, and empty state.
 */
export default function ExpenseList({
  expenses,
  onStartEdit,
  onDeleteExpense,
  isLoading,
  editingId
}) {
  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterPayment, setFilterPayment] = useState('All');
  const [sortBy, setSortBy] = useState('date-desc'); // date-desc, date-asc, amount-desc, amount-asc, desc-asc
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  // Telemetry logger helper
  const logTelemetry = (action) => {
    console.log(`[Analytics] User interacted with React Expense Tracker - Action: ${action}`);
  };

  // Filter Expenses
  const filteredExpenses = expenses.filter(exp => {
    const matchesSearch = 
      exp.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (exp.client && exp.client.toLowerCase().includes(searchQuery.toLowerCase()));
      
    const matchesCategory = filterCategory === 'All' || exp.category === filterCategory;
    const matchesStatus = filterStatus === 'All' || exp.status === filterStatus;
    const matchesPayment = filterPayment === 'All' || exp.paymentMethod === filterPayment;
    
    return matchesSearch && matchesCategory && matchesStatus && matchesPayment;
  });

  // Sort Expenses
  const sortedExpenses = [...filteredExpenses].sort((a, b) => {
    if (sortBy === 'date-desc') {
      return new Date(b.date) - new Date(a.date);
    }
    if (sortBy === 'date-asc') {
      return new Date(a.date) - new Date(b.date);
    }
    if (sortBy === 'amount-desc') {
      return b.amount - a.amount;
    }
    if (sortBy === 'amount-asc') {
      return a.amount - b.amount;
    }
    if (sortBy === 'desc-asc') {
      return a.description.localeCompare(b.description);
    }
    return 0;
  });

  // Pagination Math
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = sortedExpenses.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(sortedExpenses.length / itemsPerPage);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    logTelemetry(`CHANGE_PAGE_TO_${pageNumber}`);
  };

  const handleItemsPerPageChange = (e) => {
    const val = parseInt(e.target.value);
    setItemsPerPage(val);
    setCurrentPage(1);
    logTelemetry(`CHANGE_ITEMS_PER_PAGE_LIMIT_${val}`);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setFilterCategory('All');
    setFilterStatus('All');
    setFilterPayment('All');
    setSortBy('date-desc');
    setCurrentPage(1);
    logTelemetry('RESET_FILTERS');
  };

  // Exporters
  const exportToCSV = () => {
    logTelemetry('EXPORT_EXPENSES_CSV');
    const headers = ['Date', 'Description', 'Category', 'Amount (USD)', 'Client/Project', 'Status', 'Payment Method'];
    const rows = filteredExpenses.map(exp => [
      exp.date,
      `"${exp.description.replace(/"/g, '""')}"`,
      exp.category,
      exp.amount,
      exp.client ? `"${exp.client.replace(/"/g, '""')}"` : '',
      exp.status,
      exp.paymentMethod
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `freelancer_expenses_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToJSON = () => {
    logTelemetry('EXPORT_EXPENSES_JSON');
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(filteredExpenses, null, 2));
    const link = document.createElement("a");
    link.setAttribute("href", dataStr);
    link.setAttribute("download", `freelancer_expenses_export_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <article className="card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }} aria-labelledby="list-heading">
      
      {/* List Header controls */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)', borderBottom: '1px solid var(--border-muted)', paddingBottom: 'var(--space-md)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-md)' }}>
          <h2 id="list-heading" style={{ fontSize: '1rem', textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>
            Expense Transactions Ledger
          </h2>
          <div style={{ display: 'flex', gap: 'var(--space-xs)' }}>
            <button 
              onClick={exportToCSV} 
              disabled={filteredExpenses.length === 0 || isLoading}
              className="btn btn-secondary"
              style={{ padding: '6px 12px', fontSize: '0.75rem' }}
              aria-label="Export filtered expenses to CSV"
            >
              📥 Export CSV
            </button>
            <button 
              onClick={exportToJSON} 
              disabled={filteredExpenses.length === 0 || isLoading}
              className="btn btn-secondary"
              style={{ padding: '6px 12px', fontSize: '0.75rem' }}
              aria-label="Export filtered expenses to JSON"
            >
              📥 Export JSON
            </button>
          </div>
        </div>

        {/* Filters and Search Bar Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 'var(--space-md)' }}>
          {/* Search bar */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="search-input" className="sr-only" style={{ display: 'none' }}>Search expenses</label>
            <input
              id="search-input"
              type="text"
              placeholder="Search by description or client..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
                logTelemetry('SEARCH_EXPENSES');
              }}
              className="input-field"
              aria-label="Search description or client"
            />
          </div>

          {/* Drops selectors */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 'var(--space-xs)' }}>
            
            {/* Category Filter */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label htmlFor="filter-cat" style={{ fontSize: '0.75rem' }}>Category</label>
              <select
                id="filter-cat"
                value={filterCategory}
                onChange={(e) => {
                  setFilterCategory(e.target.value);
                  setCurrentPage(1);
                  logTelemetry('FILTER_EXPENSES');
                }}
                className="input-field"
                style={{ padding: '6px 10px', fontSize: '0.8125rem' }}
              >
                <option value="All">All Categories</option>
                {Object.keys(CATEGORY_REGISTRY).map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Status Filter */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label htmlFor="filter-stat" style={{ fontSize: '0.75rem' }}>Status</label>
              <select
                id="filter-stat"
                value={filterStatus}
                onChange={(e) => {
                  setFilterStatus(e.target.value);
                  setCurrentPage(1);
                  logTelemetry('FILTER_EXPENSES');
                }}
                className="input-field"
                style={{ padding: '6px 10px', fontSize: '0.8125rem' }}
              >
                <option value="All">All Statuses</option>
                <option value="Approved">Approved</option>
                <option value="Pending">Pending</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            {/* Payment Filter */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label htmlFor="filter-pay" style={{ fontSize: '0.75rem' }}>Payment Method</label>
              <select
                id="filter-pay"
                value={filterPayment}
                onChange={(e) => {
                  setFilterPayment(e.target.value);
                  setCurrentPage(1);
                  logTelemetry('FILTER_EXPENSES');
                }}
                className="input-field"
                style={{ padding: '6px 10px', fontSize: '0.8125rem' }}
              >
                <option value="All">All Methods</option>
                <option value="Credit Card">Credit Card</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="PayPal">PayPal</option>
                <option value="Cash">Cash</option>
              </select>
            </div>

            {/* Sorting Dropdown */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label htmlFor="sort-by" style={{ fontSize: '0.75rem' }}>Sort By</label>
              <select
                id="sort-by"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  logTelemetry('SORT_EXPENSES');
                }}
                className="input-field"
                style={{ padding: '6px 10px', fontSize: '0.8125rem' }}
              >
                <option value="date-desc">Date: Newest First</option>
                <option value="date-asc">Date: Oldest First</option>
                <option value="amount-desc">Amount: Highest First</option>
                <option value="amount-asc">Amount: Lowest First</option>
                <option value="desc-asc">Alphabetical (A-Z)</option>
              </select>
            </div>

          </div>
        </div>
      </div>

      {/* Main Table view */}
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th scope="col" style={{ width: '15%' }}>Date</th>
              <th scope="col" style={{ width: '35%' }}>Description</th>
              <th scope="col" style={{ width: '15%' }}>Category</th>
              <th scope="col" style={{ width: '12%' }}>Client</th>
              <th scope="col" style={{ width: '13%' }}>Amount</th>
              <th scope="col" style={{ width: '10%' }}>Status</th>
              <th scope="col" style={{ width: '10%', textAlign: 'center' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <SkeletonLoader rows={itemsPerPage} cols={7} />
            ) : sortedExpenses.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: 'var(--space-xl) var(--space-md)', color: 'var(--text-muted)' }}>
                  <span style={{ fontSize: '2rem', display: 'block', marginBottom: 'var(--space-xs)' }} role="img" aria-label="Inbox Empty">📂</span>
                  <p style={{ fontWeight: '500', color: 'var(--text-secondary)' }}>No matching expense records found.</p>
                  <p style={{ fontSize: '0.8125rem', marginTop: 'var(--space-2xs)' }}>Try clearing your search query or relaxing your filter parameters.</p>
                  <button 
                    onClick={handleResetFilters}
                    className="btn btn-secondary"
                    style={{ marginTop: 'var(--space-md)', padding: '6px 12px', fontSize: '0.8125rem' }}
                  >
                    Reset All Filters
                  </button>
                </td>
              </tr>
            ) : (
              currentItems.map((exp) => {
                const isItemEditing = editingId === exp.id;
                const catRegistry = CATEGORY_REGISTRY[exp.category] || CATEGORY_REGISTRY.Other;

                return (
                  <tr 
                    key={exp.id} 
                    style={{ 
                      backgroundColor: isItemEditing ? 'rgba(255,255,255,0.02)' : 'transparent',
                      borderLeft: isItemEditing ? '3px solid var(--border-focus)' : 'none'
                    }}
                  >
                    {/* Date */}
                    <td>
                      <time dateTime={exp.date} style={{ whiteSpace: 'nowrap' }}>
                        {formatDate(exp.date)}
                      </time>
                    </td>

                    {/* Description */}
                    <td>
                      <div style={{ fontWeight: '500', wordBreak: 'break-word' }}>
                        {exp.description}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                        Paid via {exp.paymentMethod}
                      </div>
                    </td>

                    {/* Category */}
                    <td>
                      <span 
                        className="badge" 
                        style={{ 
                          backgroundColor: catRegistry.bg, 
                          color: catRegistry.color,
                          whiteSpace: 'nowrap'
                        }}
                      >
                        <span style={{ marginRight: '4px' }} aria-hidden="true">{catRegistry.icon}</span>
                        {exp.category}
                      </span>
                    </td>

                    {/* Client */}
                    <td>
                      <span style={{ wordBreak: 'break-word', color: exp.client ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                        {exp.client || '—'}
                      </span>
                    </td>

                    {/* Amount */}
                    <td className="td-amount">
                      {formatCurrency(exp.amount)}
                    </td>

                    {/* Status */}
                    <td>
                      <span 
                        className={`badge badge-${exp.status.toLowerCase()}`}
                        style={{ whiteSpace: 'nowrap' }}
                      >
                        {exp.status}
                      </span>
                    </td>

                    {/* Actions */}
                    <td>
                      <div style={{ display: 'flex', gap: 'var(--space-2xs)', justifyContent: 'center' }}>
                        <button
                          onClick={() => {
                            onStartEdit(exp);
                            logTelemetry('START_EDIT_EXPENSE');
                          }}
                          disabled={isLoading}
                          className="btn btn-secondary"
                          style={{ padding: '6px 8px', fontSize: '0.75rem' }}
                          title="Edit expense"
                          aria-label={`Edit expense: ${exp.description}`}
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Are you sure you want to delete this expense:\n"${exp.description}"?`)) {
                              onDeleteExpense(exp.id);
                              logTelemetry('DELETE_EXPENSE');
                            }
                          }}
                          disabled={isLoading}
                          className="btn btn-danger-ghost"
                          style={{ padding: '6px 8px', fontSize: '0.75rem' }}
                          title="Delete expense"
                          aria-label={`Delete expense: ${exp.description}`}
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls Footer */}
      {!isLoading && sortedExpenses.length > 0 && (
        <div className="pagination-container">
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
            <label htmlFor="limit-select" style={{ fontSize: '0.8125rem' }}>Show</label>
            <select
              id="limit-select"
              value={itemsPerPage}
              onChange={handleItemsPerPageChange}
              className="input-field"
              style={{ width: '70px', padding: '4px 8px', fontSize: '0.8125rem' }}
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
            <span>entries</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
            <span>
              Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, sortedExpenses.length)} of {sortedExpenses.length} entries
            </span>

            <nav aria-label="Pagination" style={{ display: 'flex', gap: 'var(--space-2xs)' }}>
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="btn btn-secondary"
                style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                aria-label="Go to previous page"
              >
                Previous
              </button>
              
              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={`page-btn-${i + 1}`}
                  onClick={() => handlePageChange(i + 1)}
                  className={`btn ${currentPage === i + 1 ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ 
                    padding: '4px 10px', 
                    fontSize: '0.75rem', 
                    minWidth: '28px',
                    backgroundColor: currentPage === i + 1 ? 'var(--text-primary)' : 'transparent',
                    color: currentPage === i + 1 ? 'var(--bg-app)' : 'var(--text-primary)'
                  }}
                  aria-label={`Go to page ${i + 1}`}
                  aria-current={currentPage === i + 1 ? 'page' : undefined}
                >
                  {i + 1}
                </button>
              ))}

              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="btn btn-secondary"
                style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                aria-label="Go to next page"
              >
                Next
              </button>
            </nav>
          </div>
        </div>
      )}

    </article>
  );
}
