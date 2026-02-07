# GenAI Curriculum Generator - Hugging Face Integration Setup

This application generates AI-powered curricula using Hugging Face models instead of JSON Server or local Ollama.

## Prerequisites

- Node.js 18+ (for built-in fetch support)
- npm or pnpm
- Hugging Face API key (free at https://huggingface.co/settings/tokens)

## Setup Instructions

### 1. Get Your Hugging Face API Key

1. Go to [Hugging Face Settings](https://huggingface.co/settings/tokens)
2. Create a new API token (read permissions are sufficient)
3. Copy the token

### 2. Configure Environment Variables

Edit the `.env.backend` file in the `Koushik-main` directory:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=Veda@2631
DB_NAME=curriculum_db
NODE_ENV=development
HUGGINGFACE_API_KEY=your_actual_huggingface_api_key_here
```

Replace `your_actual_huggingface_api_key_here` with your actual Hugging Face token.

### 3. Install Dependencies

```bash
cd Koushik-main/Koushik-main
npm install
# or
pnpm install
```

### 4. Run the Application

#### Option A: Run Backend and Frontend Together

In the `Koushik-main/Koushik-main` directory:

```bash
# Terminal 1: Start the backend server
npm run dev:server
# or
pnpm dev:server

# Terminal 2: Start the frontend development server
npm run dev
# or
pnpm dev
```

#### Option B: Run Just the Frontend (with existing backend)

```bash
npm run dev
# or
pnpm dev
```

Then visit `http://localhost:5173` in your browser.

### 5. Using the Application

1. **Fill in the curriculum form** with:
   - Skill/Subject (e.g., "Web Development", "Data Science")
   - Education Level (Beginner, Intermediate, Advanced, Expert)
   - Number of Semesters (1-8)
   - Weekly Hours (1-40)
   - Industry Focus (Technology, Healthcare, Finance, etc.)

2. **Click "Generate Curriculum"** - The backend will:
   - Send your input to Hugging Face API
   - Generate a comprehensive curriculum
   - Display the result in the frontend

3. **Save the curriculum** - Saves to the MySQL database (if configured)

4. **View History** - See all previously saved curricula

## API Endpoints

### Generate Curriculum
`POST /api/generate-curriculum`

**Request Body:**
```json
{
  "skill": "Web Development",
  "education_level": "Intermediate",
  "num_semesters": 2,
  "weekly_hours": 15,
  "industry_focus": "Technology"
}
```

**Response:**
```json
{
  "success": true,
  "curriculum": "Generated curriculum text...",
  "metadata": {
    "skill": "Web Development",
    "education_level": "Intermediate",
    "num_semesters": 2,
    "weekly_hours": 15,
    "industry_focus": "Technology",
    "generated_at": "2026-02-07T12:00:00.000Z"
  }
}
```

## Hugging Face Models Used

Currently configured to use: **meta-llama/Llama-2-7b-chat-hf**

You can modify the model URL in `server.js`:
```javascript
const response = await fetch(
  'https://api-inference.huggingface.co/models/meta-llama/Llama-2-7b-chat-hf',
  // ... rest of code
);
```

Other popular models:
- `mistralai/Mistral-7B-Instruct-v0.1`
- `google/flan-t5-large`
- `meta-llama/Llama-2-13b-chat-hf` (requires more resources)

## Troubleshooting

### "HUGGINGFACE_API_KEY not configured" Error
- Make sure `.env.backend` has the correct token
- Server must be restarted after changing `.env.backend`

### Model Loading Takes Too Long
- First request to a model takes time to load
- Subsequent requests are faster
- Consider using a smaller model for faster responses

### CORS Errors
- Make sure backend server is running on `http://localhost:5000`
- The frontend dev server (`localhost:5173`) should communicate via proxy

### API Rate Limiting
- Hugging Face free tier has rate limits
- Wait a bit between requests if you hit limits

## Architecture Overview

```
Frontend (React)
    ↓
Express Backend (server.js)
    ↓
Hugging Face API
    ↓
MySQL (for saving curricula)
```

1. User fills form and clicks "Generate"
2. Frontend sends data to backend `/api/generate-curriculum`
3. Backend calls Hugging Face API with the curriculum prompt
4. Hugging Face generates curriculum text
5. Backend returns curriculum to frontend
6. Frontend displays curriculum and allows saving to MySQL

## Notes

- No local Ollama required (unlike previous setup)
- No JSON Server required
- MySQL is optional (for saving curricula history)
- Requires internet connection for Hugging Face API calls
- All API calls go through the backend (no exposed API keys in frontend)
