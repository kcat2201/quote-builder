"use client";

import { Category } from "@/types";

type Props = {
  categories: Category[];
  selected: string;
  onSelect: (id: string) => void;
};

export default function CategoryTabs({ categories, selected, onSelect }: Props) {
  return (
    <div className="flex gap-2 border-b border-gray-200 pb-1">
      {categories.map((cat) => (
        <button
          key={cat.id}
          onClick={() => onSelect(cat.id)}
          className={`px-5 py-2.5 rounded-t-lg text-sm font-semibold transition-colors ${
            selected === cat.id
              ? "bg-blue-600 text-white"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          {cat.name}
        </button>
      ))}
    </div>
  );
}
