# Research: AI-Powered Todo Chatbot Implementation

## Overview
This document captures the research findings and decisions for implementing the AI-powered todo chatbot feature.

## Decision: MCP Tools Implementation
**Rationale**: Using Model Context Protocol (MCP) tools provides a standardized way for the AI agent to interact with the backend systems. This approach allows for safe, controlled execution of specific functions (task operations) while preventing arbitrary code execution.

**Alternatives considered**:
- Direct function calling: Less secure, harder to validate inputs
- GraphQL API: Overkill for this use case, would require more complex schema management
- REST API endpoints: Would require multiple endpoints instead of unified tool interface

## Decision: OpenAI SDK with Gemini Backend
**Rationale**: Using the OpenAI SDK with Gemini API backend allows leveraging the familiar OpenAI interface while benefiting from Google's Gemini capabilities. This approach provides compatibility with existing OpenAI tool formats and simplifies integration.

**Alternatives considered**:
- Native Google API: Would require different SDK and implementation patterns
- Other LLM providers: Less compatibility with OpenAI function calling format

## Decision: Floating Chat Widget UI
**Rationale**: A floating chat widget provides a non-intrusive interface that's always accessible to users while they navigate the application. This pattern is widely adopted in modern web applications for chat functionality.

**Alternatives considered**:
- Dedicated chat page: Less convenient for quick interactions
- Modal overlay: Could interfere with main application tasks
- Fixed sidebar: Takes up more screen real estate

## Decision: Stateless Backend Architecture
**Rationale**: Maintaining statelessness ensures horizontal scalability and prevents server restarts from losing conversation context. Conversation history is stored in the database and retrieved for each request.

**Alternatives considered**:
- In-memory session storage: Would cause issues with server scaling and restarts
- Client-side storage: Less reliable and harder to maintain conversation history

## Decision: Database Schema Reuse
**Rationale**: The existing conversation and message tables from Phase II provide the necessary structure for storing chat history, eliminating the need for additional migrations.

**Alternatives considered**:
- New tables: Would unnecessarily complicate the schema
- External storage: Would add complexity and dependencies

## Technology Stack Summary
- Backend: Python 3.11, FastAPI, SQLModel, psycopg2-binary
- Frontend: Next.js 14+, React, TypeScript
- AI Integration: OpenAI SDK with Gemini API
- Database: PostgreSQL (Neon)
- Authentication: JWT tokens (from Better Auth)