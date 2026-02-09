---
id: 5
title: Unify Todo Model for Agent and Manual API
stage: general
date_iso: 2026-02-08
surface: agent
model: Qwen
feature: none
branch: main
user: dell
command: "bhi agent ke baney task bhi todo table mey save ho todos table used he na ho."
labels:
  - bugfix
  - backend
  - ai-agent
  - database
  - model-consistency
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files_yaml:
  - C:\Users\dell\OneDrive\Desktop\todos\backend\models.py
  - C:\Users\dell\OneDrive\Desktop\todos\backend\mcp_server.py
  - C:\Users\dell\OneDrive\Desktop\todos\backend\main.py
tests_yaml: []
---

# Unify Todo Model for Agent and Manual API

## User Prompt
```
bhi agent ke baney task bhi todo table mey save ho todos table used he na ho.
```

## Response Summary
Fixed the issue where agent-created tasks and manual tasks were being stored in different tables. Unified the Todo model used by both the AI agent and the manual API to ensure all tasks are stored in the same 'todos' table and properly associated with the correct user.

## Changes Made
- Updated models.py to use a single Todo model with consistent table name and field definitions
- Modified mcp_server.py to use the unified Todo model instead of Task model
- Updated main.py to import Todo model from models.py to avoid duplicate table definitions
- Added the chat endpoint back to main.py to enable AI agent functionality