# Voice-Enabled Task Tracker

A modern task management application inspired by Linear, featuring intelligent voice input powered by Google Gemini AI. Users can create tasks by speaking naturally, and the system intelligently parses the input to extract task details such as title, description, due date, priority, and status.

## ✨ Features

### Core Task Management
- **Create Tasks**: Manual creation with fields for title, description, status, priority, and due date
- **Voice-Based Creation**: Speak naturally to create tasks - AI extracts all relevant details
- **View Tasks**: 
  - Board view (Kanban-style with columns: To Do, In Progress, Done)
  - List view with comprehensive task details
- **Update Tasks**: Edit any task field, move tasks between statuses with drag-and-drop
- **Delete Tasks**: Remove tasks with confirmation
- **Filter & Search**: Filter by status, priority, or due date; search by title or description

### Voice Input Features (Key Differentiator)
- **Speech-to-Text**: Microphone button to start/stop voice recording
- **Intelligent Parsing**: Extracts structured data from natural language using Gemini AI
  - **Title**: Main task description
  - **Due Date**: Parses relative dates ("tomorrow", "next Monday") and absolute dates ("15th January")
  - **Priority**: Identifies keywords like "urgent", "high priority", "low priority"
  - **Status**: Defaults to "To Do" unless specified
  - **Description**: Extracts additional context
  - **Tags**: Identifies relevant categories
- **Review Before Save**: Preview and edit extracted fields before creating the task
- **Graceful Handling**: Shows raw transcript alongside parsed fields for transparency

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 18.3.1 with TypeScript
- **Styling**: Tailwind CSS with custom UI components
- **State Management**: TanStack Query (React Query) for server state
- **Routing**: Wouter
- **UI Components**: Custom component library built on Radix UI
- **Theming**: next-themes for dark/light mode support
- **Build Tool**: Vite

### Backend
- **Framework**: Node.js with Express 4.21.2
- **Language**: TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **AI Provider**: Google Gemini 1.5 Flash (via @google/generative-ai)
- **Validation**: Zod for schema validation
- **Session Management**: express-session with connect-pg-simple

### Key Libraries
- `@google/generative-ai`: Google Gemini AI integration for natural language parsing
- `drizzle-orm`: Type-safe SQL ORM
- `zod`: TypeScript-first schema validation
- `date-fns`: Date manipulation and formatting
- `lucide-react`: Icon library
- `framer-motion`: Animation library

## 📋 Prerequisites

- **Node.js**: Version 20.x or higher
- **PostgreSQL**: Version 14 or higher
- **Google Gemini API Key**: Get yours at [Google AI Studio](https://makersuite.google.com/app/apikey)
- **npm**: Version 9.x or higher

## 🚀 Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Voice-Tasker
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory by copying `.env.example`:

```bash
cp .env.example .env
```

Edit `.env` and fill in your configuration:

```env
# Required: Get your API key from https://makersuite.google.com/app/apikey
GEMINI_API_KEY=your_actual_gemini_api_key

# Required: PostgreSQL connection string
DATABASE_URL=postgresql://username:password@localhost:5432/voice_tasker

# Optional: Session secret for future auth features
SESSION_SECRET=your_secure_random_session_secret

# Environment
NODE_ENV=development
```

### 4. Set Up the Database

Create a PostgreSQL database:

```bash
createdb voice_tasker
```

Push the database schema:

```bash
npm run db:push
```

### 5. Run the Application

Start the development server:

```bash
npm run dev
```

The application will be available at `http://localhost:5000`

## 📚 API Documentation

### Base URL
All API endpoints are prefixed with `/api`

### Endpoints

#### Get All Tasks
```http
GET /api/tasks
```

**Response (200 OK)**
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "title": "Review pull request",
    "description": "Check authentication module PR",
    "status": "todo",
    "priority": "high",
    "dueDate": "2025-12-06",
    "tags": ["code-review", "auth"],
    "createdAt": "2025-12-05T10:00:00Z",
    "updatedAt": "2025-12-05T10:00:00Z"
  }
]
```

#### Get Single Task
```http
GET /api/tasks/:id
```

**Response (200 OK)**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Review pull request",
  "description": "Check authentication module PR",
  "status": "todo",
  "priority": "high",
  "dueDate": "2025-12-06",
  "tags": ["code-review", "auth"],
  "createdAt": "2025-12-05T10:00:00Z",
  "updatedAt": "2025-12-05T10:00:00Z"
}
```

**Error Response (404 Not Found)**
```json
{
  "error": "Task not found"
}
```

#### Create Task
```http
POST /api/tasks
```

**Request Body**
```json
{
  "title": "Review pull request",
  "description": "Check authentication module PR",
  "status": "todo",
  "priority": "high",
  "dueDate": "2025-12-06",
  "tags": ["code-review", "auth"]
}
```

**Response (201 Created)**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Review pull request",
  "description": "Check authentication module PR",
  "status": "todo",
  "priority": "high",
  "dueDate": "2025-12-06",
  "tags": ["code-review", "auth"],
  "createdAt": "2025-12-05T10:00:00Z",
  "updatedAt": "2025-12-05T10:00:00Z"
}
```

**Error Response (400 Bad Request)**
```json
{
  "error": "Invalid task data",
  "details": [
    {
      "path": ["title"],
      "message": "Required"
    }
  ]
}
```

#### Update Task
```http
PATCH /api/tasks/:id
```

**Request Body** (all fields optional)
```json
{
  "title": "Updated title",
  "status": "in_progress",
  "priority": "urgent"
}
```

**Response (200 OK)**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Updated title",
  "description": "Check authentication module PR",
  "status": "in_progress",
  "priority": "urgent",
  "dueDate": "2025-12-06",
  "tags": ["code-review", "auth"],
  "createdAt": "2025-12-05T10:00:00Z",
  "updatedAt": "2025-12-05T12:00:00Z"
}
```

#### Delete Task
```http
DELETE /api/tasks/:id
```

**Response (204 No Content)**

**Error Response (404 Not Found)**
```json
{
  "error": "Task not found"
}
```

#### Parse Voice Input
```http
POST /api/parse-voice
```

**Request Body**
```json
{
  "text": "Create a high priority task to review the pull request for the authentication module by tomorrow evening"
}
```

**Response (200 OK)**
```json
{
  "title": "Review the pull request for the authentication module",
  "description": "Authentication module code review",
  "status": "todo",
  "priority": "high",
  "dueDate": "2025-12-06",
  "tags": ["code-review", "authentication"]
}
```

**Fallback Response** (when Gemini API is unavailable)
```json
{
  "title": "Create a high priority task to review the pull request",
  "status": "todo",
  "priority": "medium"
}
```

### Valid Enum Values

**Status**: `backlog`, `todo`, `in_progress`, `done`, `cancelled`

**Priority**: `low`, `medium`, `high`, `urgent`

## 🎯 User Flows

### Flow 1: Manual Task Creation
1. User clicks "Add Task" button
2. A form appears with fields for title, description, status, priority, and due date
3. User fills in the fields and clicks "Save"
4. Task appears in the appropriate column/list

### Flow 2: Voice Task Creation
1. User clicks the microphone icon
2. User speaks: "Remind me to send the project proposal to the client by next Wednesday, it's high priority"
3. Application stops recording (automatically after silence or manually via button)
4. A preview modal shows:
   - **Transcript**: "Remind me to send the project proposal to the client by next Wednesday, it's high priority"
   - **Parsed Title**: "Send the project proposal to the client"
   - **Parsed Due Date**: [Next Wednesday's date]
   - **Parsed Priority**: High
   - **Status**: To Do
5. User reviews, optionally edits, and clicks "Create Task"
6. Task is saved and appears on the board

### Flow 3: Task Update
1. User clicks on an existing task
2. Task details open in an edit view or modal
3. User modifies fields and saves
4. Task updates in real-time on the board

## 🧠 Design Decisions & Assumptions

### AI Integration
- **Google Gemini over OpenAI**: Selected Gemini 1.5 Flash for cost-effectiveness and excellent JSON mode support
- **Graceful Degradation**: Application works without AI - falls back to basic text extraction if API key is missing
- **JSON Response Format**: Uses Gemini's native JSON mode for reliable structured output
- **Date Parsing**: Relies on AI to interpret relative dates ("tomorrow", "next week") based on current date context

### Database Schema
- **UUID-based IDs**: Uses varchar for flexibility with different ID generation strategies
- **Text-based Enums**: Status and priority stored as text for PostgreSQL compatibility
- **Array Support**: Tags stored as PostgreSQL text array for flexible categorization
- **Timestamps**: Separate createdAt/updatedAt fields for audit trail

### Frontend Architecture
- **Component-Based**: Modular UI components for reusability
- **Server State Management**: React Query for efficient data fetching and caching
- **Optimistic Updates**: UI updates immediately for better UX
- **Theme Support**: Dark/light mode for accessibility

### Assumptions
- Single-user application (no authentication required for MVP)
- Voice input transcription handled by browser Web Speech API or external service
- English language input for AI parsing
- Tasks are not archived, only deleted
- No real-time collaboration needed
- Browser supports modern JavaScript features (ES2020+)

## 🤖 AI Tools Usage

### Tools Used
- **GitHub Copilot**: Primary AI assistant for code generation and debugging
- **ChatGPT (GPT-4)**: Architecture planning and problem-solving discussions
- **Claude (Sonnet)**: Code review and optimization suggestions
- **Google Gemini**: Natural language parsing for voice input feature

### What They Helped With

#### Boilerplate & Setup
- Generated initial Express server setup with TypeScript
- Created Drizzle ORM schema definitions
- Built React component boilerplate for UI library
- Set up Tailwind CSS configuration

#### Feature Implementation
- **Voice Parsing Logic**: Helped design the prompt engineering for Gemini AI to extract structured task data
- **Date Parsing**: Suggested approaches for handling relative date expressions
- **Error Handling**: Generated comprehensive error handling patterns
- **Validation Logic**: Created Zod schemas for type-safe validation

#### Debugging
- Identified TypeScript type errors in React Query usage
- Resolved CORS issues in Express configuration
- Fixed database connection pooling problems
- Debugged Drizzle ORM query builder syntax

#### Design Patterns
- Suggested repository pattern for data access layer
- Recommended React Query for server state management
- Advised on component composition patterns
- Helped structure the API routes

### Notable Prompts & Approaches

1. **Voice Parsing Prompt**:
   ```
   "Create a system prompt for an AI that parses natural language task descriptions 
   into structured JSON with fields for title, description, priority (low/medium/high/urgent), 
   status (backlog/todo/in_progress/done/cancelled), due date (YYYY-MM-DD format), 
   and tags. Handle relative dates like 'tomorrow', 'next week', 'in 3 days'."
   ```

2. **Database Schema Design**:
   ```
   "Design a PostgreSQL schema for a task tracking app with Drizzle ORM. 
   Include tasks with title, description, status enum, priority enum, 
   due date, tags array, and timestamps."
   ```

3. **Error Handling Pattern**:
   ```
   "Generate a consistent error handling pattern for Express routes that 
   returns proper HTTP status codes and structured error responses with 
   Zod validation details."
   ```

### What I Learned

- **Prompt Engineering**: The quality of AI responses heavily depends on providing clear context (like current date for relative date parsing)
- **JSON Mode Reliability**: Gemini's JSON mode is more reliable than asking for JSON in the prompt
- **Fallback Strategies**: Always implement fallbacks when working with external AI APIs
- **Type Safety**: TypeScript + Zod + Drizzle provides excellent type safety across the stack
- **Component Reusability**: AI-generated components still need human refinement for consistency

### Changes Based on AI Suggestions

1. **Switched from OpenAI to Gemini**: Initially used OpenAI, but AI suggested Gemini for better cost-performance ratio
2. **Added Graceful Degradation**: AI recommended fallback parsing when API is unavailable
3. **Improved Error Messages**: AI suggested showing raw transcript alongside parsed fields
4. **React Query Integration**: AI recommended this over Redux for simpler server state management
5. **Zod Schema Sharing**: AI suggested sharing schemas between frontend and backend for type safety

## 🔧 Build & Deployment

### Build for Production

```bash
npm run build
```

This creates an optimized production build in the `dist` directory.

### Start Production Server

```bash
npm start
```

### Type Checking

```bash
npm run check
```

## 📝 Development Notes

### Database Migrations

When making schema changes, run:

```bash
npm run db:push
```

This pushes the schema changes to your database.

### Code Structure

```
Voice-Tasker/
├── client/           # Frontend React application
│   ├── src/
│   │   ├── components/  # UI components
│   │   ├── hooks/      # Custom React hooks
│   │   ├── lib/        # Utilities and configurations
│   │   └── pages/      # Page components
│   └── public/        # Static assets
├── server/           # Backend Express application
│   ├── index.ts      # Server entry point
│   ├── routes.ts     # API route definitions
│   ├── gemini.ts     # Gemini AI integration
│   ├── storage.ts    # Database operations
│   └── static.ts     # Static file serving
├── shared/           # Shared code between frontend and backend
│   └── schema.ts     # Zod schemas and types
└── script/           # Build scripts
```

## 🚨 Known Limitations

- Voice transcription requires browser support for Web Speech API
- AI parsing accuracy depends on clear, well-structured voice input
- No offline support - requires internet connection for AI features
- Single-user application - no multi-user or collaboration features
- No task attachments or file uploads
- No recurring tasks
- No email notifications

## 🔐 Security Considerations

- API keys stored in environment variables
- Input validation on both frontend and backend
- SQL injection prevention through Drizzle ORM
- XSS prevention through React's default escaping
- CORS configuration for API access control

## 📄 License

MIT

## 🙏 Acknowledgments

- Built with guidance from AI tools (Copilot, ChatGPT, Claude)
- UI components inspired by shadcn/ui
- Design inspired by Linear and modern task management tools
- Powered by Google Gemini AI for natural language understanding

---

**Note**: This is a demonstration project for educational purposes. For production use, add proper authentication, authorization, and enhanced security measures.
