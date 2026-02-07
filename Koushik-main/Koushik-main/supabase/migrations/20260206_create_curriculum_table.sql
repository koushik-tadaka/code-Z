-- Create curricula table for storing generated and saved curriculums
CREATE TABLE IF NOT EXISTS curricula (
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
  
  -- User tracking (optional - for multi-user support)
  user_id UUID,
  
  -- Indexes for faster queries
  CONSTRAINT curricula_generated_curriculum_not_empty CHECK (generated_curriculum IS NOT NULL)
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_curricula_created_at ON curricula(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_curricula_is_saved ON curricula(is_saved);
CREATE INDEX IF NOT EXISTS idx_curricula_user_id ON curricula(user_id);
CREATE INDEX IF NOT EXISTS idx_curricula_is_recent_activity ON curricula(is_recent_activity);

-- Create view for recent activity (unsaved)
CREATE OR REPLACE VIEW recent_activity AS
SELECT * FROM curricula
WHERE is_saved = FALSE AND is_recent_activity = TRUE
ORDER BY created_at DESC;

-- Create view for saved curricula
CREATE OR REPLACE VIEW saved_curricula AS
SELECT * FROM curricula
WHERE is_saved = TRUE
ORDER BY saved_at DESC NULLS LAST;

-- Enable Row Level Security (optional - for security)
ALTER TABLE curricula ENABLE ROW LEVEL SECURITY;

-- Create RLS policies (optional - customize based on your auth setup)
-- Allow authenticated users to see their own data
CREATE POLICY "Users can view their own curricula" ON curricula
  FOR SELECT USING (auth.uid() = user_id OR user_id IS NULL);

-- Allow authenticated users to insert their own data
CREATE POLICY "Users can insert their own curricula" ON curricula
  FOR INSERT WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

-- Allow authenticated users to update their own data
CREATE POLICY "Users can update their own curricula" ON curricula
  FOR UPDATE USING (auth.uid() = user_id OR user_id IS NULL);

-- Allow authenticated users to delete their own data
CREATE POLICY "Users can delete their own curricula" ON curricula
  FOR DELETE USING (auth.uid() = user_id OR user_id IS NULL);
