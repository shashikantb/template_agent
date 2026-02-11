# Agent Platform

A powerful, role-based AI Agent Management Platform built with Next.js 14, Prisma, and Groq AI. This platform allows teams to create, test, and deploy specialized AI agents using templates or custom configurations.

## 🏗 Architecture

The application follows a modern full-stack architecture using the Next.js App Router.

```mermaid
graph TD
    Client[Client Browser]
    
    subgraph "Next.js Application Server"
        Router[App Router]
        
        subgraph "Frontend Layer"
            Pages[Pages /dashboard, /login]
            Components[Components TeamDashboard, QADashboard]
        end
        
        subgraph "API Layer"
            AuthAPI[NextAuth /api/auth]
            AgentAPI[/api/agents]
            ChatAPI[/api/chat]
            QaAPI[/api/qa]
        end
    end
    
    subgraph "Data Persistence"
        Prisma[Prisma ORM]
        SQLite[(SQLite Database)]
    end
    
    subgraph "External AI Services"
        Groq[Groq Cloud API]
        Model[Llama 3.3 70B]
    end
    
    Client -->|HTTPS| Router
    Router -->|Renders| Pages
    Pages -->|Imports| Components
    Components -->|Fetch| AgentAPI
    Components -->|Fetch| ChatAPI
    Components -->|Fetch| QaAPI
    
    AuthAPI -->|Validates| Prisma
    AgentAPI -->|CRUD| Prisma
    ChatAPI -->|Inference| Groq
    QaAPI -->|Test Gen & Run| Groq
    
    Groq -->|Uses| Model
    Prisma -->|SQL| SQLite
```

## ✨ Features

- **Role-Based Access Control (RBAC)**:
  - **Super Admin**: Manage all teams and users.
  - **Team Admin**: Manage agents and users within their team.
  - **Agent User**: Read-only access to use agents.
- **Dual Agent Creation Modes**:
  - **Template Wizard**: Create agents from pre-defined templates (Code Reviewer, Bug Hunter, etc.) with configurable parameters.
  - **Custom Agent**: Fully manual creation with "Quick Start" ability to fork templates.
- **Interactive Chat Interface**: Real-time chat with created agents.
- **QA Automation Lab**:
  - Automated test case generation.
  - Manual testing with custom context (code snippets, project descriptions).
  - Performance metrics (latency, token usage).
- **Secure Authentication**: Built-in credential-based authentication.

## 🛠 Tech Stack

- **Framework**: [Next.js 14](https://nextjs.org/) (App Router, Server Actions)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Database**: [SQLite](https://www.sqlite.org/) (Development)
- **ORM**: [Prisma](https://www.prisma.io/)
- **Authentication**: [NextAuth.js](https://next-auth.js.org/)
- **AI Model**: [Groq API](https://groq.com/) (Llama 3.3 70B Versatile)

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Groq API Key

### Installation

1.  **Clone the repository**
    ```bash
    git clone <repository-url>
    cd agent-platform
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Environment Setup**
    Create a `.env` file in the root directory:
    ```env
    DATABASE_URL="file:./dev.db"
    NEXTAUTH_SECRET="your-secret-key-at-least-32-chars"
    NEXTAUTH_URL="http://localhost:3000"
    GROQ_API_KEY="gsk_..."
    ```

4.  **Database Setup**
    Initialize the SQLite database:
    ```bash
    npx prisma migrate dev --name init
    ```

5.  **Run the Development Server**
    ```bash
    npm run dev
    ```
    Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📂 Project Structure

```
src/
├── app/                 # Next.js App Router pages and API routes
│   ├── api/             # Backend API endpoints (agents, chat, qa, auth)
│   ├── dashboard/       # Main application dashboard
│   ├── login/           # Authentication page
│   └── layout.tsx       # Root layout
├── components/          # Reusable React components
│   ├── TeamDashboard.tsx # Main agent management UI
│   ├── QADashboard.tsx   # Testing and QA interface
│   └── ChatInterface.tsx # Chat UI component
├── lib/                 # Utilities and configurations
│   ├── auth.ts          # NextAuth configuration
│   ├── prisma.ts        # Prisma client singleton
│   └── templates.ts     # Agent templates definition
└── types/               # TypeScript type definitions
```

## 🧪 Testing

The platform includes a built-in **QA Lab** for testing agents.
1.  Go to the Dashboard.
2.  Click **"Test Agent"** on any created agent.
3.  Use the **"Context Setup"** tab to provide code or project details.
4.  Run **"Manual Test"** or **"Generate Test Cases"** to verify agent behavior.

## 📄 License

MIT
