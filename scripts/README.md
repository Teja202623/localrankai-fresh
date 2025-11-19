# Project Scripts

## Emergency Cleanup Script

### When to Use
Use `emergency-cleanup.sh` when:
- Your disk is critically low on space
- You cannot start the development servers
- Git operations are failing due to disk space
- The project won't build or install dependencies

### What It Does
The emergency cleanup script safely deletes:
1. Large log files (>10MB)
2. All logs directories
3. node_modules directories
4. Build artifacts (dist, build)
5. Cache directories
6. Coverage reports
7. Temp files

### How to Use
```bash
# Make executable (first time only)
chmod +x scripts/emergency-cleanup.sh

# Run the cleanup
./scripts/emergency-cleanup.sh

# After cleanup, reinstall dependencies
cd backend && npm install
cd ../frontend && npm install
```

### Before/After
The script shows disk space before and after cleanup, so you can see how much space was freed.

## Pre-commit Hook

### What It Does
The pre-commit hook automatically runs before each `git commit` and:
1. Prevents committing files larger than 1MB
2. Prevents committing log files (*.log)
3. Prevents committing database files (*.db, *.sqlite)
4. Prevents committing environment files (.env)
5. Warns about potential secrets in code

### Installation
The hook is automatically installed to `.git/hooks/pre-commit` when you run the main setup.

To manually install:
```bash
cp scripts/pre-commit .git/hooks/pre-commit
chmod +x .git/hooks/pre-commit
```

### Bypassing (Not Recommended)
If you absolutely must bypass the pre-commit hook:
```bash
git commit --no-verify -m "your message"
```

**WARNING:** Only bypass if you know what you're doing. The hook exists to prevent disasters.

## Prevention is Better than Recovery

### Best Practices
1. **Never redirect dev server output to files**
   ```bash
   # ❌ DON'T DO THIS - Will fill disk!
   npm run dev > server.log 2>&1 &
   
   # ✅ DO THIS - Output to terminal only
   npm run dev
   ```

2. **Use the logger in code, not console.log**
   ```typescript
   // ❌ DON'T
   console.log('Server started');
   
   // ✅ DO
   import { logger } from './lib/logger.js';
   logger.info('Server started');
   ```

3. **Monitor disk space regularly**
   - Check the `/health` endpoint for disk space status
   - The backend automatically monitors disk space every 5 minutes
   - Critical alerts are logged if disk exceeds 90% capacity

4. **Commit frequently**
   - Small, frequent commits are easier to recover from
   - The pre-commit hook will catch problems before they're committed

5. **Use .env.example, never commit .env**
   - Always use `.env.example` with placeholder values
   - Add real credentials only to `.env` (which is gitignored)

### Recovery Checklist
If you experience a crash:
1. Run `./scripts/emergency-cleanup.sh`
2. Check disk space: `df -h .`
3. Try `git status` to verify repository is intact
4. Reinstall dependencies: `npm install`
5. Verify `.env` file has correct paths (no external volumes)
6. Start dev servers: `npm run dev`

### Contact
For issues or questions, check the main project README or open an issue.
