#!/bin/bash
# Emergency Cleanup Script
# Use this when disk space is critically low and you can't start the project

set -e

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo "================================================"
echo "Emergency Cleanup Script"
echo "================================================"
echo ""
echo "Project root: $PROJECT_ROOT"
echo ""

# Check disk space before cleanup
echo "📊 Disk space BEFORE cleanup:"
df -h "$PROJECT_ROOT" | tail -1
echo ""

# Function to safely delete files
safe_delete() {
  local path=$1
  local description=$2

  if [ -d "$path" ] || [ -f "$path" ]; then
    local size=$(du -sh "$path" 2>/dev/null | cut -f1 || echo "unknown")
    echo "🗑️  Deleting $description ($size)..."
    rm -rf "$path"
    echo "   ✅ Deleted"
  else
    echo "⏭️  $description not found, skipping..."
  fi
}

# 1. Find and delete large log files (>10MB)
echo "1️⃣  Searching for large log files (>10MB)..."
find "$PROJECT_ROOT" -name "*.log" -size +10M -exec ls -lh {} \; 2>/dev/null | while read line; do
  echo "   Found: $line"
done

find "$PROJECT_ROOT" -name "*.log" -size +10M -delete 2>/dev/null && echo "   ✅ Large log files deleted" || echo "   ℹ️  No large log files found"
echo ""

# 2. Delete all log files in logs/ directories
echo "2️⃣  Deleting logs directories..."
safe_delete "$PROJECT_ROOT/backend/logs" "backend/logs"
safe_delete "$PROJECT_ROOT/frontend/logs" "frontend/logs"
safe_delete "$PROJECT_ROOT/logs" "root logs"
echo ""

# 3. Delete node_modules
echo "3️⃣  Deleting node_modules..."
safe_delete "$PROJECT_ROOT/node_modules" "root node_modules"
safe_delete "$PROJECT_ROOT/backend/node_modules" "backend/node_modules"
safe_delete "$PROJECT_ROOT/frontend/node_modules" "frontend/node_modules"
echo ""

# 4. Delete build artifacts
echo "4️⃣  Deleting build artifacts..."
safe_delete "$PROJECT_ROOT/dist" "root dist"
safe_delete "$PROJECT_ROOT/backend/dist" "backend/dist"
safe_delete "$PROJECT_ROOT/frontend/dist" "frontend/dist"
safe_delete "$PROJECT_ROOT/build" "root build"
safe_delete "$PROJECT_ROOT/backend/build" "backend/build"
safe_delete "$PROJECT_ROOT/frontend/build" "frontend/build"
echo ""

# 5. Delete cache directories
echo "5️⃣  Deleting cache directories..."
safe_delete "$PROJECT_ROOT/.cache" ".cache"
safe_delete "$PROJECT_ROOT/.vite" ".vite"
safe_delete "$PROJECT_ROOT/frontend/.vite" "frontend/.vite"
echo ""

# 6. Delete coverage reports
echo "6️⃣  Deleting coverage reports..."
safe_delete "$PROJECT_ROOT/coverage" "root coverage"
safe_delete "$PROJECT_ROOT/backend/coverage" "backend/coverage"
safe_delete "$PROJECT_ROOT/frontend/coverage" "frontend/coverage"
echo ""

# 7. Delete temp files
echo "7️⃣  Deleting temp files..."
find "$PROJECT_ROOT" -name "*.tmp" -delete 2>/dev/null && echo "   ✅ Temp files deleted" || echo "   ℹ️  No temp files found"
find "$PROJECT_ROOT" -name ".DS_Store" -delete 2>/dev/null && echo "   ✅ .DS_Store files deleted" || echo "   ℹ️  No .DS_Store files found"
echo ""

# Check disk space after cleanup
echo "================================================"
echo "📊 Disk space AFTER cleanup:"
df -h "$PROJECT_ROOT" | tail -1
echo ""
echo "✅ Cleanup complete!"
echo ""
echo "Next steps:"
echo "1. Run: cd $PROJECT_ROOT"
echo "2. Run: git status (to check repository state)"
echo "3. Run: npm install (in both frontend and backend)"
echo "4. Run: npm run dev (to start servers)"
echo ""
echo "================================================"
