import React, { useState } from 'react';

interface ManualPasteProps {
  onSubmit: (title: string, description: string) => void;
  onCancel: () => void;
}

export default function ManualPaste({ onSubmit, onCancel }: ManualPasteProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = () => {
    if (description.trim().length < 20) return;
    onSubmit(title.trim(), description.trim());
  };

  return (
    <div className="card">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-xs font-semibold">Paste Job Description</h3>
        <button
          onClick={onCancel}
          className="text-[10px] text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
        >
          Cancel
        </button>
      </div>

      <input
        type="text"
        placeholder="Job title (optional)"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="mb-2 w-full rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-900 placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 dark:placeholder:text-gray-500"
      />

      <textarea
        placeholder="Paste the full job description here..."
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows={6}
        className="mb-2 w-full resize-none rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs text-gray-900 placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 dark:placeholder:text-gray-500"
      />

      <div className="flex items-center justify-between">
        <span className="text-[10px] text-gray-400">
          {description.length > 0 ? `${description.length} characters` : 'Min 20 characters'}
        </span>
        <button
          onClick={handleSubmit}
          disabled={description.trim().length < 20}
          className="btn-primary text-xs disabled:cursor-not-allowed disabled:opacity-50"
        >
          Use This Description
        </button>
      </div>
    </div>
  );
}
