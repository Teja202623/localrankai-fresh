# Migration Checklist - Old Project to Fresh Project

**Purpose:** Track progress as we migrate features from `/localrankai` to `localrankai-fresh`

---

## Phase 1: Core CRM Functionality

### Database & Schema
- [ ] Set up Prisma schema
- [ ] Copy Prospect model
- [ ] Copy Customer model
- [ ] Copy Company model
- [ ] Set up PostgreSQL connection
- [ ] Run migrations

### Backend - CRM Service
- [ ] Copy CRM service files
- [ ] Set up prospect endpoints (CRUD)
- [ ] Set up customer endpoints
- [ ] Set up company endpoints
- [ ] Add error handling middleware
- [ ] Add validation middleware
- [ ] Test all endpoints with Postman/curl

### Backend - Additional Services
- [ ] Email activity service
- [ ] Call tracking service
- [ ] Task management service

### Frontend - Pages
- [ ] Create CRM layout/main page
- [ ] Create prospects list page
- [ ] Create prospect detail page
- [ ] Create customers page
- [ ] Create companies page

### Frontend - Components
- [ ] Prospect list component
- [ ] Prospect form (create/edit)
- [ ] Customer cards
- [ ] Company selector
- [ ] Status badges
- [ ] Data tables with pagination

### Testing
- [ ] Backend endpoints return correct data
- [ ] Frontend displays data correctly
- [ ] Create/Edit/Delete operations work
- [ ] No console errors
- [ ] Both apps start without errors

### Commit
```
feat(crm): implement core prospect and customer management

BACKEND:
- Prisma schema for Prospect, Customer, Company models
- CRUD endpoints for prospect management
- Email activity tracking
- Call tracking
- Task management service

FRONTEND:
- CRM dashboard page
- Prospects list with pagination
- Prospect detail view
- Create/edit forms
- Status tracking

DATABASE:
- PostgreSQL integration
- Migration files
- Seed data (optional)

Testing: All endpoints verified, UI functional
```

---

## Phase 2: Rankings & SEO Features

### Backend - Rankings Service
- [ ] Copy rankings service
- [ ] Copy DataForSEO integration
- [ ] Create API endpoints for keyword tracking
- [ ] Create endpoint for ranking history
- [ ] Create endpoint for competitor analysis

### Backend - Geo-Grid Service
- [ ] Copy geo-grid service
- [ ] Set up mapping integration
- [ ] Grid data fetching
- [ ] Grid visualization endpoints

### Frontend - Rankings Pages
- [ ] Rankings dashboard
- [ ] Keyword tracking table
- [ ] Ranking history charts
- [ ] Competitor comparison
- [ ] Geo-grid map visualization

### Testing
- [ ] Rankings data loads correctly
- [ ] Charts render properly
- [ ] Competitor data displays
- [ ] Map visualization works

### Commit
```
feat(rankings): implement SEO ranking tracking and geo-grid mapping

BACKEND:
- Rankings service with DataForSEO integration
- Keyword tracking endpoints
- Ranking history endpoints
- Competitor analysis service
- Geo-grid mapping service

FRONTEND:
- Rankings dashboard
- Keyword tracking table with sorting/filtering
- Ranking history line charts
- Competitor comparison view
- Interactive geo-grid map

Testing: All data loads, charts render, maps interactive
```

---

## Phase 3: Citations & Reviews

### Backend - Citations Service
- [ ] Copy citations service
- [ ] Citation audit endpoints
- [ ] Citation consistency checking
- [ ] Citation quality scoring

### Backend - Reviews Service
- [ ] Copy reviews service
- [ ] Review aggregation
- [ ] Rating calculations
- [ ] Review sentiment analysis (if applicable)

### Frontend - Audit Pages
- [ ] Citations audit dashboard
- [ ] Citation quality report
- [ ] Missing citations alerts
- [ ] Reviews dashboard
- [ ] Review sentiment chart

### Testing
- [ ] Citation data displays
- [ ] Quality scores calculate
- [ ] Reviews aggregate correctly
- [ ] Reports generate

### Commit
```
feat(citations,reviews): implement citation audit and review tracking

BACKEND:
- Citation audit service with quality scoring
- Citation consistency validation
- Review aggregation and analytics
- Review sentiment tracking
- Audit report generation

FRONTEND:
- Citation audit dashboard
- Quality score visualization
- Missing citation alerts
- Review analytics dashboard
- Sentiment distribution chart

Testing: Data loads, scores calculate, reports accurate
```

---

## Phase 4: Email Campaigns

### Backend - Email Service
- [ ] Copy email service
- [ ] SendGrid integration
- [ ] Email campaign endpoints
- [ ] Email tracking (open, click, reply)
- [ ] Email template management

### Frontend - Email Pages
- [ ] Email campaigns list
- [ ] Campaign creation wizard
- [ ] Email template selector
- [ ] Campaign performance dashboard
- [ ] Email activity log

### Testing
- [ ] Emails send correctly
- [ ] Tracking works
- [ ] Campaign stats update
- [ ] Templates render properly

### Commit
```
feat(email): implement SendGrid email campaign management

BACKEND:
- SendGrid integration
- Email campaign CRUD endpoints
- Email activity tracking (open, click, reply)
- Email template management
- Campaign performance reporting

FRONTEND:
- Campaign creation wizard
- Template selector
- Campaign list with filtering
- Performance dashboard
- Activity log

Testing: Emails send, tracking accurate, stats update
```

---

## Phase 5: Advanced Features

### Smart Tasks & Automation
- [ ] Copy smart task service
- [ ] Task generation logic
- [ ] Task assignment endpoints
- [ ] Task tracking UI

### Predictive Modeling
- [ ] Copy prediction service
- [ ] Model training logic
- [ ] Prediction endpoints
- [ ] Forecast visualization

### Insights & Analytics
- [ ] Copy insights service
- [ ] Insight generation
- [ ] Analytics dashboard
- [ ] Trend analysis

### Reports & Exports
- [ ] Report generation
- [ ] PDF export
- [ ] Email reports
- [ ] Scheduled reports

### Commit (One per feature)
```
feat(tasks): implement smart task generation and assignment

feat(predictions): implement predictive modeling and forecasting

feat(insights): implement AI-powered insights generation

feat(reports): implement report generation and email scheduling
```

---

## Phase 6: Polish & Optimization

### Error Handling
- [ ] Add try-catch to all endpoints
- [ ] User-friendly error messages
- [ ] Error logging
- [ ] Error recovery UI

### Input Validation
- [ ] Backend schema validation
- [ ] Frontend form validation
- [ ] Data type checking
- [ ] Business rule validation

### Performance
- [ ] Database query optimization
- [ ] Frontend component lazy loading
- [ ] API response caching
- [ ] Image optimization

### Testing
- [ ] Unit tests for services
- [ ] Integration tests for endpoints
- [ ] E2E tests for critical flows
- [ ] Load testing

### Security
- [ ] Authentication/authorization
- [ ] Input sanitization
- [ ] SQL injection prevention
- [ ] XSS prevention
- [ ] CSRF protection

### Commits
```
fix: improve error handling and user feedback

perf: optimize database queries and API responses

test: add unit and integration tests

chore(security): add input validation and sanitization

style: improve code formatting and consistency
```

---

## Deployment Readiness

### Before Going Live
- [ ] All tests passing
- [ ] No console errors
- [ ] Error logging working
- [ ] Database backups configured
- [ ] Environment variables documented
- [ ] Deployment script created
- [ ] Rollback plan documented

### Deploy Commit
```
chore(deploy): prepare for production deployment

- Error logging configured
- Performance optimized
- Security hardened
- Database migrations tested
- Backup procedures documented
- Deployment scripts created
```

---

## Tracking Progress

### How to Use This Checklist

1. **Pick a feature** - Start with Phase 1
2. **Check off items** as you complete them
3. **Make a commit** when the feature is working
4. **Test thoroughly** before checking boxes
5. **Move to next feature** when current one is done

### Example Workflow

```bash
# 1. Start working on prospect management
# 2. Copy service files from old project
# 3. Create API endpoints
# 4. Create frontend pages
# 5. Test everything
# 6. Make a commit
git commit -m "feat(crm): implement prospect management..."

# 7. Move to next feature
# 8. Repeat
```

---

## Important Reminders

✅ **Do:**
- Test each feature before committing
- Write clear commit messages
- Keep commits focused and small
- Document what changed and why
- Reference this checklist

❌ **Don't:**
- Rush features
- Skip testing
- Commit broken code
- Write vague commit messages
- Make multiple features in one commit

---

## Reference Old Project

**Location:** `/Volumes/Teja MAC Home Folder/Mac Home/Documents/1 Projects/DMG-LOCAL-SEO/localrankai`

Use for:
- ✅ Understanding code structure
- ✅ Finding service implementations
- ✅ Database schema reference
- ✅ API endpoint patterns

Don't:
- ❌ Try to run it (it's broken)
- ❌ Copy entire folders (adapt for fresh project)
- ❌ Use outdated imports

---

## Questions During Migration?

1. **How do I copy a service?**
   - Adapt the old code to match new structure
   - Update imports
   - Test it works

2. **Should I use the old database schema?**
   - Use as reference
   - Adapt for Prisma ORM
   - Create migrations for changes

3. **What if something doesn't work?**
   - Don't force it into git broken
   - Debug the issue
   - Test before committing

4. **Can I skip a phase?**
   - Stick to the order for stability
   - Each phase builds on previous ones

---

**Progress Tracking:**
- Total items: ~60
- Estimated completion: 2-4 weeks (depending on pace)
- Start date: 2025-11-16

Good luck! 🚀
