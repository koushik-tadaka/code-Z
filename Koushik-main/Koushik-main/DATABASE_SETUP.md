# Database Setup Guide - GenAI Curriculum Generator

This guide will help you set up the Supabase database to store curriculum data with save status tracking.

## Prerequisites

1. **Supabase Account** - Create one at https://supabase.com
2. **Supabase Project** - Create a new project
3. **Environment Variables** - Already set in `.env.local`

---

## Step 1: Get Your Supabase Credentials

1. Go to https://app.supabase.com
2. Select your project
3. Navigate to **Settings** → **API**
4. Copy:
   - **Project URL** (VITE_SUPABASE_URL)
   - **Anon Public Key** (VITE_SUPABASE_ANON_KEY)

---

## Step 2: Update Environment Variables

Update your `.env.local` file with real credentials:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

---

## Step 3: Create the Database Table

### Option A: Using Supabase Dashboard (Recommended)

1. Go to Supabase Dashboard → **SQL Editor**
2. Click **New Query**
3. Copy and paste the SQL from `supabase/migrations/20260206_create_curriculum_table.sql`
4. Click **Run**

### Option B: Using SQL File

Run the migration file located at:
```
supabase/migrations/20260206_create_curriculum_table.sql
```

---

## Database Schema

### `curricula` Table

```sql
CREATE TABLE curricula (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Form inputs
  skill VARCHAR(255) NOT NULL,
  education_level VARCHAR(50) NOT NULL,
  num_semesters INTEGER NOT NULL,
  weekly_hours INTEGER NOT NULL,
  industry_focus VARCHAR(100) NOT NULL,
  
  -- Generated content
  generated_curriculum JSONB NOT NULL,
  
  -- Track save status
  is_saved BOOLEAN DEFAULT FALSE,
  is_recent_activity BOOLEAN DEFAULT TRUE,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  saved_at TIMESTAMP WITH TIME ZONE,
  
  -- User tracking
  user_id UUID
);
```

### Column Descriptions

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Unique identifier (auto-generated) |
| `skill` | VARCHAR | The skill/subject name (e.g., "Web Development") |
| `education_level` | VARCHAR | Level: Beginner, Intermediate, Advanced |
| `num_semesters` | INTEGER | Number of semesters (1-4) |
| `weekly_hours` | INTEGER | Weekly hours commitment |
| `industry_focus` | VARCHAR | Industry focus (Healthcare, Finance, Tech, etc.) |
| `generated_curriculum` | JSONB | Full curriculum content (JSON format) |
| `is_saved` | BOOLEAN | TRUE if user clicked "Save", FALSE if just generated |
| `is_recent_activity` | BOOLEAN | TRUE for recent activity (unsaved), FALSE for saved |
| `created_at` | TIMESTAMP | When the curriculum was generated |
| `updated_at` | TIMESTAMP | Last update timestamp |
| `saved_at` | TIMESTAMP | When the curriculum was saved (NULL if unsaved) |
| `user_id` | UUID | User who created it (optional, for multi-user support) |

---

## How the System Works

### 1. **Generating a Curriculum**
- User fills form and clicks submit
- Curriculum is generated
- ✅ **Automatically saved to database** with `is_saved = FALSE` (Recent Activity)
- Appears in "Recent Activity (Not Saved)" section in History

### 2. **Saving a Curriculum**
- User views curriculum and clicks "Save Curriculum" button
- Database updates: `is_saved = TRUE`, `saved_at = NOW()`
- ✅ **Moves** from Recent Activity to "Saved Curricula" section

### 3. **Viewing History**
- **Recent Activity**: All unsaved curriculums (is_saved = FALSE)
- **Saved Curricula**: Only explicitly saved curriculums (is_saved = TRUE)
- All data persists across browser sessions

---

## API Functions

### Load Recent Activity
```typescript
const { data } = await supabase
  .from('curricula')
  .select('*')
  .eq('is_saved', false)
  .order('created_at', { ascending: false });
```

### Load Saved Curricula
```typescript
const { data } = await supabase
  .from('curricula')
  .select('*')
  .eq('is_saved', true)
  .order('saved_at', { ascending: false });
```

### Save a Curriculum
```typescript
const { error } = await supabase
  .from('curricula')
  .update({
    is_saved: true,
    saved_at: new Date().toISOString()
  })
  .eq('id', curriculumId);
```

---

## Status Indicators in UI

### ✓ SAVED (Green Badge)
- Explicitly saved by user
- `is_saved = TRUE`
- Shows "Saved" date

### ⚠ UNSAVED (Yellow Badge)
- Recently generated but not saved
- `is_saved = FALSE`
- Shows "Created" date
- Can be saved later

---

## Row Level Security (Optional)

The migration includes RLS policies for security:
- Users can only see their own data
- Each user is identified by their `user_id`
- To enable this, set `user_id` when inserting

```typescript
{
  ...curriculumData,
  user_id: supabaseUser.id // Must be authenticated
}
```

---

## Testing the Database Connection

### 1. Check Connection
The app will show an error if database connection fails.

### 2. Verify Table Creation
In Supabase Dashboard:
- Go to **Database** → **Tables**
- You should see the `curricula` table

### 3. Test Data
- Generate a curriculum in the app
- Go to Supabase Dashboard → **Table Editor**
- Select `curricula` table
- You should see your generated curriculum with `is_saved = FALSE`

---

## Troubleshooting

### "Failed to load saved curricula"
- Check Supabase URL and key in `.env.local`
- Verify table exists: `supabase/migrations/20260206_create_curriculum_table.sql`
- Check Supabase Dashboard for errors

### Data not persisting
- Ensure `.env.local` has correct credentials
- Verify table exists and has correct schema
- Check browser console for detailed errors

### All data showing as unsaved
- Generate a curriculum
- Click "Save Curriculum" button
- Should move to Saved section and show green badge

---

## Next Steps

1. ✅ Update `.env.local` with Supabase credentials
2. ✅ Run the migration SQL
3. ✅ Test by generating a curriculum
4. ✅ Click "Save" to test save functionality
5. ✅ Check History to see saved/unsaved items

---

## Support

For Supabase issues: https://supabase.com/docs
For app issues: Check browser console for error messages
