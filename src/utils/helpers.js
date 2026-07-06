/**
 * Generates a unique ID for new expenses.
 * Uses crypto.randomUUID if available, otherwise generates a secure pseudo-random string.
 */
export function generateId() {
  if (typeof window !== 'undefined' && window.crypto && window.crypto.randomUUID) {
    return window.crypto.randomUUID();
  }
  return 'exp_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now().toString(36);
}

/**
 * Formats a numeric value into USD currency.
 * @param {number} amount 
 * @returns {string} Formatted currency string
 */
export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

/**
 * Formats an ISO string or date input to a friendly local format (e.g. MMM DD, YYYY).
 * @param {string} dateStr YYYY-MM-DD
 */
export function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC' // Keep date exact to input YYYY-MM-DD representation
  });
}

// Color and icon registry for Categories
export const CATEGORY_REGISTRY = {
  Software: {
    label: 'Software / SaaS',
    color: '#3b82f6', // Bright Blue
    bg: 'rgba(59, 130, 246, 0.1)',
    icon: '💻'
  },
  Travel: {
    label: 'Travel / Transport',
    color: '#eab308', // Amber
    bg: 'rgba(234, 179, 8, 0.1)',
    icon: '✈️'
  },
  Office: {
    label: 'Office Supplies',
    color: '#a855f7', // Purple
    bg: 'rgba(168, 85, 247, 0.1)',
    icon: '📎'
  },
  Meetings: {
    label: 'Client Meetings',
    color: '#06b6d4', // Cyan
    bg: 'rgba(6, 182, 212, 0.1)',
    icon: '☕'
  },
  Hardware: {
    label: 'Hardware / Gear',
    color: '#f97316', // Orange
    bg: 'rgba(249, 115, 22, 0.1)',
    icon: '🔌'
  },
  Marketing: {
    label: 'Marketing / Ads',
    color: '#ec4899', // Pink
    bg: 'rgba(236, 72, 153, 0.1)',
    icon: '📈'
  },
  Other: {
    label: 'Other',
    color: '#6b7280', // Slate Gray
    bg: 'rgba(107, 114, 128, 0.1)',
    icon: '📦'
  }
};

// Payment Method Options
export const PAYMENT_METHODS = [
  { value: 'Credit Card', label: 'Credit Card' },
  { value: 'Bank Transfer', label: 'Bank Transfer' },
  { value: 'PayPal', label: 'PayPal' },
  { value: 'Cash', label: 'Cash' }
];

// Status Options
export const STATUS_REGISTRY = {
  Approved: {
    label: 'Approved',
    color: '#10b981', // Emerald
    bg: 'rgba(16, 185, 129, 0.15)'
  },
  Pending: {
    label: 'Pending',
    color: '#f59e0b', // Amber/Yellow
    bg: 'rgba(245, 158, 11, 0.15)'
  },
  Rejected: {
    label: 'Rejected',
    color: '#ef4444', // Red
    bg: 'rgba(239, 68, 68, 0.15)'
  }
};

// Initial Seed Dataset
export const SEED_EXPENSES = [
  {
    id: 'exp-seed-1',
    date: '2026-06-15',
    description: 'Adobe Creative Cloud Suite Subscription',
    category: 'Software',
    amount: 54.99,
    client: 'PixelCraft Studio',
    status: 'Approved',
    paymentMethod: 'Credit Card',
    createdAt: new Date('2026-06-15T09:00:00Z').toISOString()
  },
  {
    id: 'exp-seed-2',
    date: '2026-06-20',
    description: 'MacBook Pro M3 Max (16-inch, 64GB RAM)',
    category: 'Hardware',
    amount: 3499.00,
    client: 'Quantum Labs',
    status: 'Approved',
    paymentMethod: 'Bank Transfer',
    createdAt: new Date('2026-06-20T10:30:00Z').toISOString()
  },
  {
    id: 'exp-seed-3',
    date: '2026-06-24',
    description: 'Business Lunch with Core Team & Clients',
    category: 'Meetings',
    amount: 145.20,
    client: 'Veloce Corp',
    status: 'Pending',
    paymentMethod: 'Cash',
    createdAt: new Date('2026-06-24T13:15:00Z').toISOString()
  },
  {
    id: 'exp-seed-4',
    date: '2026-06-28',
    description: 'AWS Enterprise Hosting Fees',
    category: 'Software',
    amount: 324.50,
    client: 'Quantum Labs',
    status: 'Approved',
    paymentMethod: 'Credit Card',
    createdAt: new Date('2026-06-28T04:22:00Z').toISOString()
  },
  {
    id: 'exp-seed-5',
    date: '2026-07-01',
    description: 'Roundtrip Flights to Developer Conference',
    category: 'Travel',
    amount: 450.00,
    client: 'Internal / Self',
    status: 'Rejected',
    paymentMethod: 'PayPal',
    createdAt: new Date('2026-07-01T15:40:00Z').toISOString()
  },
  {
    id: 'exp-seed-6',
    date: '2026-07-02',
    description: 'Co-working Dedicated Desk Monthly Fee',
    category: 'Office',
    amount: 350.00,
    client: 'Internal / Self',
    status: 'Approved',
    paymentMethod: 'Bank Transfer',
    createdAt: new Date('2026-07-02T09:12:00Z').toISOString()
  },
  {
    id: 'exp-seed-7',
    date: '2026-07-04',
    description: 'Google Workspace Enterprise Suite Add-on',
    category: 'Software',
    amount: 18.00,
    client: 'PixelCraft Studio',
    status: 'Pending',
    paymentMethod: 'Credit Card',
    createdAt: new Date('2026-07-04T11:00:00Z').toISOString()
  },
  {
    id: 'exp-seed-8',
    date: '2026-07-05',
    description: 'SaaS Platform Ads Retainer Campaign',
    category: 'Marketing',
    amount: 1200.00,
    client: 'Veloce Corp',
    status: 'Pending',
    paymentMethod: 'PayPal',
    createdAt: new Date('2026-07-05T08:00:00Z').toISOString()
  }
];
