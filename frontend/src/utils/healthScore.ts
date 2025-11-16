/**
 * Health Score Utilities
 * Color mapping and helper functions for health/status indicators
 */

export type HealthLevel = 'high' | 'medium' | 'low';

/**
 * Get color classes based on health score percentage
 * Green: >= 60%, Amber: 30-59%, Red: < 30%
 */
export const getHealthColors = (health: number | null): {
  bg: string;
  border: string;
  text: string;
  badge: string;
} => {
  if (health === null || health === undefined) {
    return {
      bg: 'bg-gray-50',
      border: 'border-gray-200',
      text: 'text-gray-700',
      badge: 'bg-gray-100 text-gray-800 border-gray-300',
    };
  }

  if (health >= 60) {
    return {
      bg: 'bg-green-50',
      border: 'border-green-200',
      text: 'text-green-700',
      badge: 'bg-green-100 text-green-800 border-green-300',
    };
  }

  if (health >= 30) {
    return {
      bg: 'bg-amber-50',
      border: 'border-amber-200',
      text: 'text-amber-700',
      badge: 'bg-amber-100 text-amber-800 border-amber-300',
    };
  }

  return {
    bg: 'bg-red-50',
    border: 'border-red-200',
    text: 'text-red-700',
    badge: 'bg-red-100 text-red-800 border-red-300',
  };
};

/**
 * Get color values (not Tailwind classes) for progress bars
 */
export const getHealthColorValue = (
  health: number | null
): 'green' | 'amber' | 'red' | 'gray' => {
  if (health === null || health === undefined) return 'gray';
  if (health >= 60) return 'green';
  if (health >= 30) return 'amber';
  return 'red';
};

/**
 * Get progress bar color based on health score
 */
export const getProgressBarColor = (
  health: number | null
): {
  bg: string;
  fill: string;
} => {
  const colorValue = getHealthColorValue(health);

  const colorMap = {
    green: {
      bg: 'bg-green-100',
      fill: 'bg-green-600',
    },
    amber: {
      bg: 'bg-amber-100',
      fill: 'bg-amber-600',
    },
    red: {
      bg: 'bg-red-100',
      fill: 'bg-red-600',
    },
    gray: {
      bg: 'bg-gray-100',
      fill: 'bg-gray-400',
    },
  };

  return colorMap[colorValue];
};

/**
 * Get health status text
 */
export const getHealthStatusText = (health: number | null): string => {
  if (health === null || health === undefined) {
    return 'No data';
  }

  if (health >= 80) return 'Excellent';
  if (health >= 60) return 'Good';
  if (health >= 40) return 'Fair';
  if (health >= 20) return 'Poor';
  return 'Critical';
};

/**
 * Get health level (for badge/label styling)
 */
export const getHealthLevel = (health: number | null): HealthLevel => {
  if (health === null || health === undefined || health < 30) return 'low';
  if (health < 60) return 'medium';
  return 'high';
};

/**
 * Calculate consistency percentage display text
 */
export const getConsistencyText = (consistency: number): string => {
  if (consistency >= 90) return 'Excellent';
  if (consistency >= 75) return 'Good';
  if (consistency >= 50) return 'Fair';
  return 'Needs work';
};

/**
 * Get CSS class for rating display
 */
export const getRatingColors = (rating: number): {
  text: string;
  bg: string;
} => {
  if (rating >= 4.5) {
    return {
      text: 'text-green-700',
      bg: 'bg-green-50',
    };
  }

  if (rating >= 3.5) {
    return {
      text: 'text-amber-700',
      bg: 'bg-amber-50',
    };
  }

  return {
    text: 'text-red-700',
    bg: 'bg-red-50',
  };
};

/**
 * Format a large number to readable format (e.g., 1234 -> "1.2K")
 */
export const formatNumber = (num: number): string => {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
};

/**
 * Convert rank position to text description
 */
export const getRankDescription = (rank: number | null): {
  text: string;
  level: HealthLevel;
} => {
  if (rank === null || rank === undefined) {
    return { text: 'Unranked', level: 'low' };
  }

  if (rank <= 3) return { text: 'Top 3', level: 'high' };
  if (rank <= 10) return { text: 'Page 1', level: 'medium' };
  if (rank <= 20) return { text: 'Page 2', level: 'medium' };
  return { text: 'Outside Top 20', level: 'low' };
};

/**
 * Get severity badge color
 */
export const getSeverityColors = (
  severity: 'low' | 'medium' | 'high' | 'critical'
): {
  bg: string;
  text: string;
  border: string;
} => {
  const severityMap = {
    low: {
      bg: 'bg-blue-50',
      text: 'text-blue-700',
      border: 'border-blue-200',
    },
    medium: {
      bg: 'bg-amber-50',
      text: 'text-amber-700',
      border: 'border-amber-200',
    },
    high: {
      bg: 'bg-orange-50',
      text: 'text-orange-700',
      border: 'border-orange-200',
    },
    critical: {
      bg: 'bg-red-50',
      text: 'text-red-700',
      border: 'border-red-200',
    },
  };

  return severityMap[severity];
};

/**
 * Format ISO date to readable string
 */
export const formatDate = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return dateString;
  }
};

/**
 * Format ISO date to time-ago format (e.g., "2 hours ago")
 */
export const formatTimeAgo = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;

    return formatDate(dateString);
  } catch {
    return dateString;
  }
};
