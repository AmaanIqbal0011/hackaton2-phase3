"use client";

import { useState } from "react";

interface Task {
  id: number;
  title: string;
  description: string;
  completed: boolean;
}
interface AddTaskFormProps {
  onSubmit: (title: string, description: string) => Promise<Task>;
  initialTitle?: string;
  initialDescription?: string;
  disabled?: boolean;
}

export default function AddTaskForm({
  onSubmit,
  initialTitle = "",
  initialDescription = "",
  disabled = false,
}: AddTaskFormProps) {
  const [title, setTitle] = useState(initialTitle);
  const [description, setDescription] = useState(initialDescription);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError("Title is required");
      return;
    }

    try {
      setLoading(true);
      await onSubmit(title.trim(), description.trim());
      setTitle("");
      setDescription("");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      id="add-task-form"
      onSubmit={handleSubmit}
      className="space-y-5"
    >
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Task title
        </label>
        <input
          type="text"
          value={title}
          disabled={disabled || loading}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Finish dashboard UI"
          className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-300 focus:bg-white disabled:bg-gray-100 disabled:text-gray-400 transition-all duration-200"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Description <span className="font-normal text-gray-400">(optional)</span>
        </label>
        <textarea
          value={description}
          disabled={disabled || loading}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Add any extra details..."
          rows={3}
          className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-300 focus:bg-white resize-none disabled:bg-gray-100 disabled:text-gray-400 transition-all duration-200"
        />
      </div>

      {error && (
        <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3 animate-slide-down">
          <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
          {error}
        </div>
      )}
    </form>
  );
}
