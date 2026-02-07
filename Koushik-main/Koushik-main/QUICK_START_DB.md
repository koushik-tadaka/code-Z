# Quick Start - Database Integration

## 🚀 Quick Setup (5 Minutes)

### 1. Get Supabase Credentials
- Go to https://app.supabase.com
- Create/select your project
- Settings → API → Copy URL and Anon Key

### 2. Update `.env.local`
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-key-here
```

### 3. Create Database Table
- Supabase Dashboard → SQL Editor
- Copy-paste this file's content: `supabase/migrations/20260206_create_curriculum_table.sql`
- Click Run

### 4. Done! 🎉
- Restart dev server: `npm run dev`
- Generate a curriculum
- It auto-saves to database with "UNSAVED" badge
- Click "Save Curriculum" to mark as "SAVED"

---

## 📊 Data Structure

```
Curriculum Entry
├── Skill (e.g., "Web Development")
├── Education Level (Beginner/Intermediate/Advanced)
├── Semesters (1-4)
├── Weekly Hours (5-20)
├── Industry Focus (Healthcare, Finance, Tech, etc.)
├── Generated Curriculum (Full content)
├── is_saved (Boolean)
│   ├── FALSE = Recent Activity / Unsaved
│   └── TRUE = Saved
├── created_at (Generation timestamp)
├── saved_at (Save timestamp, NULL if unsaved)
└── user_id (Optional, for user tracking)
```

---

## 💾 How It Works

### Generate Flow
```
User Fills Form
    ↓
Generates Curriculum
    ↓
✅ Saved to DB (is_saved = FALSE)
    ↓
Shows in "Recent Activity"
    ↓
User can click "Save Curriculum"
    ↓
✅ Updates DB (is_saved = TRUE)
    ↓
Moves to "Saved Curricula"
```

---

## 🎯 Features

✓ **Automatic Save** - Generated curriculums auto-save to database
✓ **Status Tracking** - Know which curriculums are saved/unsaved
✓ **Persistent History** - Data survives browser refresh
✓ **Two Views** - Recent Activity vs Saved Curricula
✓ **Timestamps** - Know when created vs when saved
✓ **Easy Search** - Filter by save status, date, skill, etc.

---

## 🔍 Verify It's Working

1. **Generate a Curriculum**
   - Fill form, click submit
   - Should show green notification

2. **Check Database**
   - Supabase Dashboard → Table Editor → curricula
   - You'll see new entry with `is_saved = FALSE`

3. **Save It**
   - Click "Save Curriculum" button
   - Badge changes from ⚠ UNSAVED to ✓ SAVED

4. **Verify in History**
   - Click "History" tab
   - Saved vs Unsaved items in separate sections

---

## ⚠️ Common Issues

| Issue | Solution |
|-------|----------|
| `is_saved` column doesn't exist | Run the migration SQL |
| "Failed to load" error | Check .env.local credentials |
| Data not persisting | Verify Supabase connection |
| Badge always shows UNSAVED | Click "Save Curriculum" button |

---

## 📝 SQL Schema Summary

```sql
CREATE TABLE curricula (
  id UUID PRIMARY KEY,
  skill VARCHAR(255),
  education_level VARCHAR(50),
  num_semesters INTEGER,
  weekly_hours INTEGER,
  industry_focus VARCHAR(100),
  generated_curriculum JSONB,
  is_saved BOOLEAN DEFAULT FALSE,      -- ← KEY COLUMN
  is_recent_activity BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP,
  updated_at TIMESTAMP,
  saved_at TIMESTAMP,                  -- ← Tracks save time
  user_id UUID
);
```

---

## 🎓 Next Steps

1. ✅ Set up `.env.local`
2. ✅ Run database migration
3. ✅ Test with a curriculum
4. ✅ Verify saved/unsaved status
5. ✅ Use History feature

Enjoy! 🚀
