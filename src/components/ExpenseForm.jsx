import React, { useState, useEffect } from 'react';
import { PAYMENT_METHODS, CATEGORY_REGISTRY } from '../utils/helpers';
import { sanitizeString } from '../utils/sanitizer';

const INITIAL_FORM_STATE = {
  date: new Date().toISOString().split('T')[0], // Defaults to today
  description: '',
  category: 'Software',
  amount: '',
  client: '',
  paymentMethod: 'Credit Card',
  status: 'Pending'
};

/**
 * ExpenseForm manages adding and editing business expenses.
 * Handles form validation, XSS sanitization, and accessible error layouts.
 */
export default function ExpenseForm({ 
  onSaveExpense, 
  editingExpense, 
  onCancelEdit,
  isSubmitting 
}) {
  const [formValues, setFormValues] = useState(INITIAL_FORM_STATE);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  // Detect when we enter Edit mode
  useEffect(() => {
    if (editingExpense) {
      setFormValues({
        date: editingExpense.date,
        description: editingExpense.description,
        category: editingExpense.category,
        amount: editingExpense.amount.toString(),
        client: editingExpense.client || '',
        paymentMethod: editingExpense.paymentMethod,
        status: editingExpense.status
      });
      setErrors({});
      setTouched({});
    } else {
      setFormValues(INITIAL_FORM_STATE);
    }
  }, [editingExpense]);

  // Validation engine
  const validateField = (name, value) => {
    let error = '';
    
    if (name === 'description') {
      const val = (value || '').trim();
      if (!val) {
        error = 'Description is required.';
      } else if (val.length < 3) {
        error = 'Description must be at least 3 characters.';
      } else if (val.length > 80) {
        error = 'Description must not exceed 80 characters.';
      }
    }

    if (name === 'amount') {
      const val = parseFloat(value);
      if (!value) {
        error = 'Amount is required.';
      } else if (isNaN(val) || val <= 0) {
        error = 'Amount must be a positive number greater than 0.';
      }
    }

    if (name === 'date') {
      if (!value) {
        error = 'Date is required.';
      } else {
        const selectedDate = new Date(value);
        const today = new Date();
        today.setHours(23, 59, 59, 999); // Set to end of today
        if (selectedDate > today) {
          error = 'Expense date cannot be in the future.';
        }
      }
    }

    if (name === 'client') {
      if (value && value.length > 50) {
        error = 'Client name must not exceed 50 characters.';
      }
    }

    return error;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormValues(prev => ({ ...prev, [name]: value }));
    
    if (touched[name]) {
      const error = validateField(name, value);
      setErrors(prev => ({ ...prev, [name]: error }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    const error = validateField(name, value);
    setErrors(prev => ({ ...prev, [name]: error }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Trigger validation on all fields
    const newErrors = {};
    Object.keys(formValues).forEach(key => {
      const error = validateField(key, formValues[key]);
      if (error) {
        newErrors[key] = error;
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      // Mark all fields as touched to show red borders
      const allTouched = {};
      Object.keys(formValues).forEach(key => { allTouched[key] = true; });
      setTouched(allTouched);

      // Accessibility: Focus the first field with an error
      const firstErrorKey = Object.keys(newErrors)[0];
      const element = document.getElementById(`form-${firstErrorKey}`);
      if (element) {
        element.focus();
      }
      return;
    }

    // 1. Sanitize text fields before saving
    const sanitizedDescription = sanitizeString(formValues.description);
    const sanitizedClient = sanitizeString(formValues.client);

    // 2. Prepare payload
    const expenseData = {
      date: formValues.date,
      description: sanitizedDescription,
      category: formValues.category,
      amount: parseFloat(formValues.amount),
      client: sanitizedClient,
      paymentMethod: formValues.paymentMethod,
      status: formValues.status
    };

    // Telemetry - Console logging required analytics action
    const action = editingExpense ? 'EDIT_EXPENSE' : 'ADD_EXPENSE';
    console.log(`[Analytics] User interacted with React Expense Tracker - Action: ${action}`);

    // Save
    onSaveExpense(expenseData);
    
    // Reset if adding new
    if (!editingExpense) {
      setFormValues(INITIAL_FORM_STATE);
      setErrors({});
      setTouched({});
    }
  };

  return (
    <article className="card" aria-labelledby="form-heading">
      <h2 id="form-heading" style={{ fontSize: '1rem', textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.05em', marginBottom: 'var(--space-lg)' }}>
        {editingExpense ? 'Edit Expense Record' : 'Record New Expense'}
      </h2>

      <form onSubmit={handleSubmit} noValidate>
        {/* Date Field */}
        <div className="form-group">
          <label htmlFor="form-date">
            Date <span style={{ color: 'var(--color-danger)' }} aria-hidden="true">*</span>
          </label>
          <input
            id="form-date"
            name="date"
            type="date"
            value={formValues.date}
            onChange={handleChange}
            onBlur={handleBlur}
            disabled={isSubmitting}
            className={`input-field ${errors.date && touched.date ? 'error' : ''}`}
            aria-required="true"
            aria-invalid={!!(errors.date && touched.date)}
            aria-describedby={errors.date && touched.date ? 'form-date-error' : undefined}
          />
          {errors.date && touched.date && (
            <span id="form-date-error" className="error-message" role="alert">
              {errors.date}
            </span>
          )}
        </div>

        {/* Description Field */}
        <div className="form-group">
          <label htmlFor="form-description">
            Description <span style={{ color: 'var(--color-danger)' }} aria-hidden="true">*</span>
          </label>
          <input
            id="form-description"
            name="description"
            type="text"
            placeholder="e.g., AWS Cloud Hosting Fees"
            value={formValues.description}
            onChange={handleChange}
            onBlur={handleBlur}
            disabled={isSubmitting}
            className={`input-field ${errors.description && touched.description ? 'error' : ''}`}
            aria-required="true"
            aria-invalid={!!(errors.description && touched.description)}
            aria-describedby={errors.description && touched.description ? 'form-description-error' : undefined}
            maxLength={100}
          />
          {errors.description && touched.description && (
            <span id="form-description-error" className="error-message" role="alert">
              {errors.description}
            </span>
          )}
        </div>

        {/* Amount & Client Fields */}
        <div className="form-row two-col">
          <div className="form-group">
            <label htmlFor="form-amount">
              Amount (USD) <span style={{ color: 'var(--color-danger)' }} aria-hidden="true">*</span>
            </label>
            <input
              id="form-amount"
              name="amount"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              value={formValues.amount}
              onChange={handleChange}
              onBlur={handleBlur}
              disabled={isSubmitting}
              className={`input-field ${errors.amount && touched.amount ? 'error' : ''}`}
              aria-required="true"
              aria-invalid={!!(errors.amount && touched.amount)}
              aria-describedby={errors.amount && touched.amount ? 'form-amount-error' : undefined}
              style={{ fontFamily: 'var(--font-mono)' }}
            />
            {errors.amount && touched.amount && (
              <span id="form-amount-error" className="error-message" role="alert">
                {errors.amount}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="form-client">Client / Project</label>
            <input
              id="form-client"
              name="client"
              type="text"
              placeholder="e.g., PixelCraft Corp"
              value={formValues.client}
              onChange={handleChange}
              onBlur={handleBlur}
              disabled={isSubmitting}
              className={`input-field ${errors.client && touched.client ? 'error' : ''}`}
              aria-invalid={!!(errors.client && touched.client)}
              aria-describedby={errors.client && touched.client ? 'form-client-error' : undefined}
              maxLength={50}
            />
            {errors.client && touched.client && (
              <span id="form-client-error" className="error-message" role="alert">
                {errors.client}
              </span>
            )}
          </div>
        </div>

        {/* Category & Payment Method */}
        <div className="form-row two-col">
          <div className="form-group">
            <label htmlFor="form-category">Category</label>
            <select
              id="form-category"
              name="category"
              value={formValues.category}
              onChange={handleChange}
              disabled={isSubmitting}
              className="input-field"
            >
              {Object.entries(CATEGORY_REGISTRY).map(([key, item]) => (
                <option key={key} value={key}>
                  {item.icon} {item.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="form-paymentMethod">Payment Method</label>
            <select
              id="form-paymentMethod"
              name="paymentMethod"
              value={formValues.paymentMethod}
              onChange={handleChange}
              disabled={isSubmitting}
              className="input-field"
            >
              {PAYMENT_METHODS.map(method => (
                <option key={method.value} value={method.value}>
                  {method.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Status selection (only shown if editing, or optionally default pending) */}
        {editingExpense && (
          <div className="form-group">
            <label htmlFor="form-status">Expense Status</label>
            <select
              id="form-status"
              name="status"
              value={formValues.status}
              onChange={handleChange}
              disabled={isSubmitting}
              className="input-field"
            >
              <option value="Pending">⚠️ Pending Approval</option>
              <option value="Approved">✅ Approved</option>
              <option value="Rejected">❌ Rejected</option>
            </select>
          </div>
        )}

        {/* Action buttons */}
        <div style={{ display: 'flex', gap: 'var(--space-md)', marginTop: 'var(--space-lg)' }}>
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn btn-primary"
            style={{ flex: 1 }}
            aria-label={editingExpense ? 'Save modifications to expense' : 'Add new expense record'}
          >
            {isSubmitting ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="spinner" style={{ width: '14px', height: '14px', borderWidth: '2px' }} />
                Saving...
              </span>
            ) : editingExpense ? (
              'Save Changes'
            ) : (
              'Add Expense'
            )}
          </button>
          
          {editingExpense && (
            <button
              type="button"
              onClick={onCancelEdit}
              disabled={isSubmitting}
              className="btn btn-secondary"
              style={{ flex: 1 }}
              aria-label="Cancel editing expense"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </article>
  );
}
