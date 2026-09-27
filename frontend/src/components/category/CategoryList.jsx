import React from 'react';
import { Coffee, Layers } from 'lucide-react';

export default function CategoryList({ categories = [], selectedCategoryId, onSelectCategory }) {
  return (
    <div className="category-nav">
      <button
        className={`category-pill ${!selectedCategoryId ? 'active' : ''}`}
        onClick={() => onSelectCategory(null)}
      >
        <Layers size={16} />
        <span>Tất cả</span>
      </button>

      {categories.map((cat) => (
        <button
          key={cat.id}
          className={`category-pill ${String(selectedCategoryId) === String(cat.id) ? 'active' : ''}`}
          onClick={() => onSelectCategory(cat.id)}
        >
          <Coffee size={16} />
          <span>{cat.name}</span>
        </button>
      ))}
    </div>
  );
}
