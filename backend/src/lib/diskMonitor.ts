import { execSync } from 'child_process';
import { logger } from './logger.js';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface DiskSpaceInfo {
  totalGB: number;
  usedGB: number;
  availableGB: number;
  usedPercent: number;
  status: 'ok' | 'warning' | 'critical' | 'error';
  message: string;
}

/**
 * Check disk space and return status
 */
export function checkDiskSpace(): DiskSpaceInfo {
  try {
    // Run df command to check disk space
    const df = execSync('df -k .').toString();
    const lines = df.split('\n');

    if (lines.length < 2) {
      return {
        totalGB: 0,
        usedGB: 0,
        availableGB: 0,
        usedPercent: 0,
        status: 'error',
        message: 'Unable to parse disk space information'
      };
    }

    const dataLine = lines[1];
    const parts = dataLine.split(/\s+/);

    // Parse df output: Filesystem 1K-blocks Used Available Capacity Mounted
    const totalKB = parseInt(parts[1]) || 0;
    const usedKB = parseInt(parts[2]) || 0;
    const availableKB = parseInt(parts[3]) || 0;
    const usedPercentStr = parts[4] || '0%';
    const usedPercent = parseInt(usedPercentStr.replace('%', '')) || 0;

    const totalGB = Math.round(totalKB / 1024 / 1024 * 10) / 10;
    const usedGB = Math.round(usedKB / 1024 / 1024 * 10) / 10;
    const availableGB = Math.round(availableKB / 1024 / 1024 * 10) / 10;

    let status: 'ok' | 'warning' | 'critical' | 'error' = 'ok';
    let message = `Disk space OK: ${usedPercent}% used (${availableGB}GB available)`;

    if (usedPercent >= 95) {
      status = 'critical';
      message = `CRITICAL: Disk ${usedPercent}% full! Only ${availableGB}GB available. Clean up immediately!`;
      logger.error(message);
    } else if (usedPercent >= 90) {
      status = 'critical';
      message = `CRITICAL: Disk ${usedPercent}% full! Only ${availableGB}GB available.`;
      logger.error(message);
    } else if (usedPercent >= 80) {
      status = 'warning';
      message = `WARNING: Disk ${usedPercent}% full. ${availableGB}GB available.`;
      logger.warn(message);
    } else {
      logger.debug(message);
    }

    return {
      totalGB,
      usedGB,
      availableGB,
      usedPercent,
      status,
      message
    };
  } catch (error) {
    const errorMsg = `Failed to check disk space: ${error instanceof Error ? error.message : 'Unknown error'}`;
    logger.error(errorMsg);
    return {
      totalGB: 0,
      usedGB: 0,
      availableGB: 0,
      usedPercent: 0,
      status: 'error',
      message: errorMsg
    };
  }
}

/**
 * Check size of logs directory and warn if too large
 */
export function checkLogsDirSize(): void {
  try {
    const logsDir = path.join(__dirname, '../../logs');

    if (!fs.existsSync(logsDir)) {
      return; // No logs directory yet
    }

    let totalSize = 0;
    const files = fs.readdirSync(logsDir);

    for (const file of files) {
      const filePath = path.join(logsDir, file);
      const stats = fs.statSync(filePath);
      totalSize += stats.size;
    }

    const totalMB = Math.round(totalSize / 1024 / 1024 * 10) / 10;

    if (totalMB > 100) {
      logger.warn(`Logs directory is ${totalMB}MB. Consider cleanup.`);
    } else if (totalMB > 50) {
      logger.info(`Logs directory size: ${totalMB}MB`);
    }
  } catch (error) {
    logger.error(`Failed to check logs directory size: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Clean up old log files if disk space is critical
 */
export function emergencyCleanupLogs(): void {
  try {
    const logsDir = path.join(__dirname, '../../logs');

    if (!fs.existsSync(logsDir)) {
      return;
    }

    const files = fs.readdirSync(logsDir);
    let deletedCount = 0;
    let freedMB = 0;

    for (const file of files) {
      const filePath = path.join(logsDir, file);
      const stats = fs.statSync(filePath);

      // Delete files older than 2 days
      const ageInDays = (Date.now() - stats.mtime.getTime()) / (1000 * 60 * 60 * 24);

      if (ageInDays > 2) {
        const sizeMB = stats.size / 1024 / 1024;
        fs.unlinkSync(filePath);
        deletedCount++;
        freedMB += sizeMB;
        logger.info(`Deleted old log file: ${file} (${Math.round(sizeMB * 10) / 10}MB)`);
      }
    }

    if (deletedCount > 0) {
      logger.info(`Emergency cleanup: Deleted ${deletedCount} log files, freed ${Math.round(freedMB * 10) / 10}MB`);
    }
  } catch (error) {
    logger.error(`Emergency cleanup failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Start disk space monitoring
 * Checks every 5 minutes and performs emergency cleanup if critical
 */
export function startDiskMonitoring(): void {
  // Initial check
  const initialCheck = checkDiskSpace();
  logger.info(`Disk monitoring started: ${initialCheck.message}`);

  // Check logs directory size
  checkLogsDirSize();

  // If critical, perform emergency cleanup
  if (initialCheck.status === 'critical') {
    logger.warn('Performing emergency log cleanup due to critical disk space');
    emergencyCleanupLogs();
  }

  // Set up periodic monitoring (every 5 minutes)
  const monitoringInterval = setInterval(() => {
    const check = checkDiskSpace();

    if (check.status === 'critical') {
      logger.error('CRITICAL DISK SPACE! Performing emergency cleanup...');
      emergencyCleanupLogs();

      // Check again after cleanup
      const afterCleanup = checkDiskSpace();
      if (afterCleanup.status === 'critical') {
        logger.error('STILL CRITICAL after cleanup! Manual intervention required!');
      }
    }

    // Check logs directory size every hour
    checkLogsDirSize();
  }, 5 * 60 * 1000); // 5 minutes

  // Cleanup interval on process exit
  process.on('SIGINT', () => {
    clearInterval(monitoringInterval);
  });

  process.on('SIGTERM', () => {
    clearInterval(monitoringInterval);
  });
}

export default {
  checkDiskSpace,
  checkLogsDirSize,
  emergencyCleanupLogs,
  startDiskMonitoring,
};
