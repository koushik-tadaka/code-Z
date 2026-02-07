/*
  # Create Curricula Table

  1. New Tables
    - `curricula`
      - `id` (uuid, primary key) - Unique identifier for each curriculum
      - `skill` (text) - The skill/subject being taught
      - `education_level` (text) - Education level (e.g., Beginner, Intermediate, Advanced)
      - `num_semesters` (integer) - Number of semesters for the curriculum
      - `weekly_hours` (integer) - Weekly hours of study
      - `industry_focus` (text) - Industry focus area
      - `generated_curriculum` (jsonb) - The full AI-generated curriculum data
      - `created_at` (timestamptz) - Timestamp of creation

  2. Security
    - Enable RLS on `curricula` table
    - Add policy for anyone to read all curricula (public access)
    - Add policy for anyone to insert curricula (public access)

  3. Notes
    - This is a public-facing educational tool, so we allow read/insert access to all users
    - The generated_curriculum field stores the complete AI response as JSON for flexibility
*/

CREATE TABLE IF NOT EXISTS curricula (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  skill text NOT NULL,
  education_level text NOT NULL,
  num_semesters integer NOT NULL,
  weekly_hours integer NOT NULL,
  industry_focus text NOT NULL,
  generated_curriculum jsonb NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE curricula ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read curricula"
  ON curricula FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert curricula"
  ON curricula FOR INSERT
  WITH CHECK (true);