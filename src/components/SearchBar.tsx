"use client";

import { Search, X } from "lucide-react";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  placeholder?: string;
  resultsCount?: number;
  totalCount?: number;
}

export default function SearchBar({
  value,
  onChange,
  onClear,
  placeholder = "Search by name, city, specialty, or degree...",
  resultsCount,
  totalCount,
}: SearchBarProps) {
  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-gray-400" />
        </div>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="block w-full pl-12 pr-12 py-4 text-base border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 hover:border-gray-300"
          placeholder={placeholder}
          aria-label="Search advocates"
        />
        {value && (
          <button
            onClick={onClear}
            className="absolute inset-y-0 right-0 pr-4 flex items-center hover:scale-110 transition-transform"
            aria-label="Clear search"
          >
            <X className="h-5 w-5 text-gray-400 hover:text-gray-600" />
          </button>
        )}
      </div>
      {value && resultsCount !== undefined && totalCount !== undefined && (
        <p className="mt-2 text-sm text-gray-600 text-center">
          Showing {resultsCount} of {totalCount} advocates
        </p>
      )}
    </div>
  );
}