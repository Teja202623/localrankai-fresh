#!/bin/bash

echo "Starting backend server..."
cd backend
npm run dev > /tmp/backend.log 2>&1 &
BACKEND_PID=$!
sleep 4

BASE_URL="http://localhost:3001"

echo ""
echo "========================================"
echo "Testing API Endpoints"
echo "========================================"

echo ""
echo "1. GET /api/companies"
echo "---"
curl -s "$BASE_URL/api/companies" | python3 -m json.tool | head -50

echo ""
echo "2. GET /api/prospects"
echo "---"
curl -s "$BASE_URL/api/prospects" | python3 -m json.tool | head -50

echo ""
echo "3. POST /api/companies (Create new)"
echo "---"
curl -s -X POST "$BASE_URL/api/companies" \
  -H "Content-Type: application/json" \
  -d '{"name":"Green Energy Solutions","website":"www.greenenergy.com","industry":"Energy","employeeCount":20}' | python3 -m json.tool

echo ""
echo "4. GET /api/companies (should now have 3)"
echo "---"
curl -s "$BASE_URL/api/companies" | python3 -m json.tool | head -30

echo ""
echo "5. Cleanup: Killing backend"
kill $BACKEND_PID 2>/dev/null || true

echo ""
echo "========================================"
echo "✅ All endpoint tests completed!"
echo "========================================"
