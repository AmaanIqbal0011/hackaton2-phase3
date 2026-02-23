"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

import StatisticsContainer from "@/app/components/dashboard/StatisticsContainer";
import AddTaskForm from "@/app/components/forms/AddTaskForm";
import TaskCard from "@/app/components/ui/TaskCard";
import EmptyState from "@/app/components/dashboard/EmptyState";
import FilterControls from "@/app/components/dashboard/FilterControls";

import { calculateTaskStats } from "@/lib/tasks";
import { Todo, User } from "@/lib/types";
import SetTaskForm from "../components/forms/SetTaskForm";

const API_BASE =
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "http://localhost:8000";

interface Toast {
  id: number;
  message: string;
  type: "success" | "error";
}

function useCurrentUser() {
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem("access_token");
      if (!token) return;

      try {
        const res = await axios.get(`${API_BASE}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUser(res.data);
      } catch (err) {
        console.error("Failed to fetch user:", err);
      }
    };

    fetchUser();
  }, []);

  return user;
}

let toastIdCounter = 0;

export default function DashboardPage() {
  const router = useRouter();
  const userName = useCurrentUser();

  const [user, setUser] = useState<User | null>(null);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const [filter, setFilter] = useState<"all" | "active" | "completed">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);

  const addToast = useCallback((message: string, type: "success" | "error") => {
    const id = ++toastIdCounter;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (editingTodo) setEditingTodo(null);
        else if (showAddForm) setShowAddForm(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [editingTodo, showAddForm]);

  useEffect(() => {
    checkAuth();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Listen for task updates from the chat widget (agent adding tasks)
  useEffect(() => {
    const handleTasksUpdated = () => {
      fetchTodos();
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('tasks-updated', handleTasksUpdated);
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('tasks-updated', handleTasksUpdated);
      }
    };
  }, []);

  const checkAuth = async () => {
    try {
      await axios.get(`${API_BASE}/api/todos`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("access_token")}`,
        },
      });

      setUser({
        id: "me",
        email: "authenticated",
        name: userName?.name || "User",
        created_at: new Date().toISOString(),
      });

      fetchTodos();
    } catch {
      router.push("/signin");
    } finally {
      setLoading(false);
    }
  };

  const fetchTodos = async () => {
    try {
      const res = await axios.get(`${API_BASE}/api/todos`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("access_token")}`,
        },
      });
      setTodos(res.data);
    } catch {
      addToast("Failed to load todos", "error");
    }
  };

  const handleAddTodo = async (title: string, description: string) => {
    try {
      const res = await axios.post(
        `${API_BASE}/api/todos`,
        { title, description: description || undefined },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("access_token")}`,
          },
        }
      );
      setTodos((prev) => [res.data, ...prev]);
      setShowAddForm(false);
      addToast("Task created successfully", "success");
      return res.data;
    } catch {
      addToast("Failed to create task", "error");
      throw new Error("Failed to create todo");
    }
  };

  const toggleComplete = async (id: number, completed: boolean) => {
    setTodos((prev) =>
      prev.map((todo) => (todo.id === id ? { ...todo, completed: !completed } : todo))
    );

    try {
      await axios.put(
        `${API_BASE}/api/todos/${id}`,
        { completed: !completed },
        { headers: { Authorization: `Bearer ${localStorage.getItem("access_token")}` } }
      );
      addToast(!completed ? "Task completed! 🎉" : "Task reopened", "success");
    } catch {
      setTodos((prev) =>
        prev.map((todo) => (todo.id === id ? { ...todo, completed } : todo))
      );
      addToast("Failed to update task", "error");
    }
  };

  const deleteTodo = async (id: number) => {
    const backup = todos;
    setTodos((prev) => prev.filter((t) => t.id !== id));

    try {
      await axios.delete(`${API_BASE}/api/todos/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("access_token")}` },
      });
      addToast("Task deleted", "success");
    } catch {
      setTodos(backup);
      addToast("Failed to delete task", "error");
    }
  };

  const editTodo = async (updated: Todo) => {
    setTodos((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));

    try {
      await axios.put(
        `${API_BASE}/api/todos/${updated.id}`,
        updated,
        { headers: { Authorization: `Bearer ${localStorage.getItem("access_token")}` } }
      );
      addToast("Task updated", "success");
    } catch {
      addToast("Failed to update task", "error");
    }
  };

  const logout = () => {
    localStorage.removeItem("access_token");
    router.push("/signin");
  };

  const filteredTodos = todos
    .filter((t) =>
      filter === "all" ? true : filter === "completed" ? t.completed : !t.completed
    )
    .filter((t) => t.title.toLowerCase().includes(searchQuery.toLowerCase()));

  const stats = calculateTaskStats(todos);
  const completionPercent = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center animate-fade-in">
          <div className="inline-block animate-spin rounded-full h-10 w-10 border-[3px] border-indigo-100 border-t-indigo-600 mb-4" />
          <p className="text-sm font-medium text-gray-500">Loading your workspace...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* HEADER */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center shadow-sm">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">TaskFlow</h1>
                <p className="text-[11px] text-gray-400 hidden sm:block leading-none">Stay organized, achieve more</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 bg-gray-50 rounded-xl border border-gray-100">
                <div className="w-7 h-7 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-lg flex items-center justify-center text-white font-semibold text-xs">
                  {userName?.name?.charAt(0).toUpperCase() || "U"}
                </div>
                <span className="text-sm font-medium text-gray-700">{user.name}</span>
              </div>
              <button
                onClick={logout}
                className="px-3.5 py-2 text-sm font-medium text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors duration-200"
              >
                <span className="hidden sm:inline">Sign out</span>
                <svg className="w-5 h-5 sm:hidden" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Welcome + Stats */}
        <div className="animate-fade-in">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1">
            Welcome back{userName?.name ? `, ${userName.name}` : ""} 👋
          </h2>
          <p className="text-gray-500 text-sm mb-6">Here&apos;s an overview of your tasks</p>
          <StatisticsContainer stats={stats} />

          {/* Progress bar */}
          {stats.total > 0 && (
            <div className="mt-4 bg-white rounded-2xl border border-gray-100 p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Overall Progress</span>
                <span className="text-sm font-bold text-indigo-600">{completionPercent}%</span>
              </div>
              <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-700 ease-out"
                  style={{ width: `${completionPercent}%` }}
                />
              </div>
              <p className="text-xs text-gray-400 mt-2">
                {stats.completed} of {stats.total} tasks completed
              </p>
            </div>
          )}
        </div>

        {/* Task section */}
        <div className="animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-4">
            <div className="flex items-center gap-3">
              <h3 className="text-lg font-medium text-gray-900">Your Tasks</h3>
              {filteredTodos.length !== todos.length && (
                <span className="text-xs font-medium text-gray-400 bg-gray-100 px-2.5 py-1 rounded-lg">
                  {filteredTodos.length} of {todos.length}
                </span>
              )}
            </div>
            <button
              onClick={() => setShowAddForm(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-sm font-medium rounded-xl hover:from-indigo-700 hover:to-purple-700 shadow-md shadow-indigo-500/20 hover:shadow-lg hover:shadow-indigo-500/30 hover:-translate-y-0.5 transition-all duration-200"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Task
            </button>
          </div>

          <FilterControls filter={filter} setFilter={setFilter} searchQuery={searchQuery} setSearchQuery={setSearchQuery} />

          {filteredTodos.length === 0 ? (
            todos.length === 0 ? (
              <EmptyState onAddTask={() => setShowAddForm(true)} />
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mb-4">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <p className="text-sm font-medium text-gray-600 mb-1">No matching tasks</p>
                <p className="text-xs text-gray-400">Try adjusting your search or filter</p>
              </div>
            )
          ) : (
            <div className="space-y-3 mt-4 stagger-children">
              {filteredTodos.map((todo) => (
                <div key={todo.id} className="animate-slide-up">
                  <TaskCard
                    task={todo}
                    onToggleComplete={toggleComplete}
                    onDelete={deleteTodo}
                    onEdit={(task) => setEditingTodo(task as Todo)}
                    isCompleted={todo.completed}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Add Task Modal */}
      {showAddForm && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setShowAddForm(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-lg font-semibold text-gray-900">New Task</h3>
              <button
                onClick={() => setShowAddForm(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <AddTaskForm onSubmit={handleAddTodo} />
            <div className="mt-5 flex justify-end gap-3">
              <button
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="add-task-form"
                className="px-4 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl hover:from-indigo-700 hover:to-purple-700 shadow-lg shadow-indigo-500/20 transition-all duration-200"
              >
                Create Task
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Task Modal */}
      {editingTodo && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setEditingTodo(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-lg font-semibold text-gray-900">Edit Task</h3>
              <button
                onClick={() => setEditingTodo(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <SetTaskForm
              onSubmit={async (title: string, description: string) => {
                await editTodo({ ...editingTodo, title, description });
                setEditingTodo(null);
              }}
              initialTitle={editingTodo.title}
              initialDescription={editingTodo.description || ""}
            />
          </div>
        </div>
      )}

      {/* Toast notifications */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`flex items-center gap-3 px-5 py-3.5 rounded-xl shadow-lg animate-slide-up ${
              toast.type === "success"
                ? "bg-white border border-green-200 text-green-700"
                : "bg-white border border-red-200 text-red-700"
            }`}
          >
            {toast.type === "success" ? (
              <svg className="w-5 h-5 shrink-0 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            ) : (
              <svg className="w-5 h-5 shrink-0 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            )}
            <span className="text-sm font-medium">{toast.message}</span>
            <button
              onClick={() => removeToast(toast.id)}
              className="ml-1 p-1 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
