# Implementation Plan: AI-Powered Todo Chatbot

**Branch**: `1-ai-chatbot` | **Date**: 2026-02-08 | **Spec**: [specs/1-ai-chatbot/spec.md](specs/1-ai-chatbot/spec.md)

**Note**: This template is filled in by the `/sp.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Implement an AI-powered chatbot interface for the existing todo application that allows users to manage their tasks through natural language commands. The system will use OpenAI-compatible API with Gemini backend to process natural language and execute corresponding task operations via MCP tools. The chat interface will be presented as a floating widget visible only to authenticated users.

## Technical Context

**Language/Version**: Python 3.11, TypeScript/JavaScript (Next.js 14+)
**Primary Dependencies**: FastAPI, SQLModel, Next.js, React, OpenAI SDK
**Storage**: PostgreSQL (Neon) with existing user, task, conversation, and message tables
**Testing**: pytest for backend, Jest for frontend
**Target Platform**: Web application (Next.js frontend + FastAPI backend)
**Project Type**: Web application with frontend and backend components
**Performance Goals**: Chat response time < 3 seconds (P95)
**Constraints**: Zero breaking changes to existing Phase II functionality, stateless architecture, JWT authentication integration
**Scale/Scope**: Individual user conversations, persistent across sessions

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [ ] All functionality testable (unit/integration tests for each component)
- [ ] No breaking changes to existing interfaces (Phase II compatibility)
- [ ] Proper error handling and graceful degradation
- [ ] Security considerations addressed (JWT validation, user data isolation)
- [ ] Observable behavior (logging for debugging)

## Project Structure

### Documentation (this feature)

```text
specs/1-ai-chatbot/
├── plan.md              # This file (/sp.plan command output)
├── research.md          # Phase 0 output (/sp.plan command)
├── data-model.md        # Phase 1 output (/sp.plan command)
├── quickstart.md        # Phase 1 output (/sp.plan command)
├── contracts/           # Phase 1 output (/sp.plan command)
└── tasks.md             # Phase 2 output (/sp.tasks command - NOT created by /sp.plan)
```

### Source Code (repository root)

```text
backend/
├── mcp_server.py        # MCP tools implementation for task operations
├── agent.py            # AI agent logic with conversation management
├── main.py             # Updated with chat endpoint addition
├── models.py           # Existing models (possibly updated with conversation/message models)
├── database.py         # Database connection and session management
└── pyproject.toml      # Updated with new dependencies (openai, python-dotenv)

frontend/
├── app/components/ChatWidget.tsx    # Floating chat widget UI
├── lib/api.ts                       # Updated with chat API integration
└── app/layout.tsx                  # Updated to include ChatWidget
```

**Structure Decision**: Selected Option 2 (Web application) as the feature involves both frontend chat interface and backend AI processing with API integration. The existing Phase II structure (backend + frontend) will be extended with new components while maintaining backward compatibility.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| MCP Tools Architecture | Required for AI to interact with task operations safely | Direct AI-to-database access would be less secure |
| Stateful conversation persistence | Required for chat history continuity | Stateless would lose context between messages |