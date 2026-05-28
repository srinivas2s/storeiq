// Shared in-memory store for all API routes
// This persists across requests during the dev server session

export type ShelfStatus = 'active' | 'warning' | 'error';

export interface Shelf {
  id: string;
  status: ShelfStatus;
  locked: boolean;
  stockLevel: number;
  lastPing: string;
}

export interface StatItem {
  label: string;
  value: string;
  trend: string;
  icon: string;
  positive: boolean;
}

export interface ActivityItem {
  time: string;
  action: string;
  detail: string;
  user?: string;
  type: 'add' | 'remove' | 'alert' | 'info';
}

export const shelves: Shelf[] = [
  { id: 'A-12', status: 'active',  locked: true,  stockLevel: 85, lastPing: '2s ago'  },
  { id: 'B-04', status: 'warning', locked: true,  stockLevel: 15, lastPing: '1s ago'  },
  { id: 'C-01', status: 'active',  locked: false, stockLevel: 45, lastPing: '5s ago'  },
  { id: 'A-05', status: 'error',   locked: true,  stockLevel: 0,  lastPing: '12m ago' },
  { id: 'D-22', status: 'active',  locked: true,  stockLevel: 98, lastPing: 'Just now'},
  { id: 'E-10', status: 'warning', locked: false, stockLevel: 22, lastPing: '4s ago'  },
];

export const stats: StatItem[] = [
  { label: 'Total Inventory Items', value: '12,450', trend: '+5.2%', icon: 'Package',      positive: true  },
  { label: 'Active Shelves',        value: '842',    trend: '+12',   icon: 'Server',        positive: true  },
  { label: 'Low Stock Alerts',      value: '14',     trend: '-3',    icon: 'AlertTriangle', positive: true  },
  { label: 'Expiring Soon',         value: '8',      trend: '+2',    icon: 'Clock',         positive: false },
];

export const activityFeed: ActivityItem[] = [
  { time: '2 min ago',   action: 'Stock Added',    detail: '+50 Laptops (Shelf A4)',        user: 'Admin',   type: 'add'    },
  { time: '15 min ago',  action: 'Low Stock Alert',detail: 'Wireless Mice < 10 units',                       type: 'alert'  },
  { time: '1 hour ago',  action: 'Shelf Unlocked', detail: 'Shelf B2 manually overridden', user: 'Manager', type: 'info'   },
  { time: '3 hours ago', action: 'Stock Removed',  detail: '-20 Monitors (Shelf C1)',       user: 'Admin',   type: 'remove' },
];
