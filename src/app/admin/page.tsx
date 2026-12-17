"use client";

import { useState } from "react";
import { Product } from "@/types";
import { categories, products as initialProducts } from "@/data/mock-data";

export default function AdminPage() {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [selectedCategory, setSelectedCategory] = useState(categories[0].id);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  const [form, setForm] = useState({
    categoryId: categories[0].id,
    company: "",
    productCode: "",
    name: "",
    price: 0,
    unit: "롤",
  });

  const filteredProducts = products.filter(
    (p) => p.categoryId === selectedCategory
  );

  function handleEdit(product: Product) {
    setEditingId(product.id);
    setForm({
      categoryId: product.categoryId,
      company: product.company,
      productCode: product.productCode,
      name: product.name,
      price: product.price,
      unit: product.unit,
    });
  }

  function handleSave(id: string) {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, ...form }
          : p
      )
    );
    setEditingId(null);
  }

  function handleAdd() {
    const newProduct: Product = {
      id: `new-${Date.now()}`,
      ...form,
      imageUrl: "/images/placeholder.svg",
    };
    setProducts((prev) => [...prev, newProduct]);
    setShowAddForm(false);
    setForm({
      categoryId: selectedCategory,
      company: "",
      productCode: "",
      name: "",
      price: 0,
      unit: "롤",
    });
  }

  function handleDelete(id: string) {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 헤더 */}
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <a
              href="/"
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </a>
            <h1 className="text-xl font-bold text-gray-900">관리자 - 상품 관리</h1>
          </div>
          <button
            onClick={() => {
              setShowAddForm(true);
              setForm({
                categoryId: selectedCategory,
                company: "",
                productCode: "",
                name: "",
                price: 0,
                unit: selectedCategory === "wallpaper" ? "롤" : "m²",
              });
            }}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
          >
            + 상품 추가
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        {/* 카테고리 필터 */}
        <div className="mb-6 flex gap-2">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                selectedCategory === cat.id
                  ? "bg-blue-600 text-white"
                  : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* 상품 추가 폼 */}
        {showAddForm && (
          <div className="mb-6 rounded-xl border border-blue-200 bg-blue-50 p-6">
            <h3 className="mb-4 text-sm font-bold text-blue-900">새 상품 추가</h3>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              <div>
                <label className="mb-1 block text-xs text-gray-600">카테고리</label>
                <select
                  value={form.categoryId}
                  onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-gray-600">회사</label>
                <input
                  type="text"
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                  placeholder="LG하우시스"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-gray-600">품번</label>
                <input
                  type="text"
                  value={form.productCode}
                  onChange={(e) => setForm({ ...form, productCode: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                  placeholder="LG-82101"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-gray-600">상품명</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                  placeholder="실크벽지 내추럴"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-gray-600">가격 (원)</label>
                <input
                  type="number"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: parseInt(e.target.value) || 0 })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-gray-600">단위</label>
                <input
                  type="text"
                  value={form.unit}
                  onChange={(e) => setForm({ ...form, unit: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                  placeholder="롤, m² 등"
                />
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <button
                onClick={handleAdd}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
              >
                추가
              </button>
              <button
                onClick={() => setShowAddForm(false)}
                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
              >
                취소
              </button>
            </div>
          </div>
        )}

        {/* 상품 목록 테이블 */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200 bg-gray-50">
              <tr>
                <th className="px-5 py-3 text-left font-semibold text-gray-600">회사</th>
                <th className="px-5 py-3 text-left font-semibold text-gray-600">품번</th>
                <th className="px-5 py-3 text-left font-semibold text-gray-600">상품명</th>
                <th className="px-5 py-3 text-right font-semibold text-gray-600">가격</th>
                <th className="px-5 py-3 text-center font-semibold text-gray-600">단위</th>
                <th className="px-5 py-3 text-center font-semibold text-gray-600">관리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredProducts.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                  {editingId === product.id ? (
                    <>
                      <td className="px-5 py-3">
                        <input
                          type="text"
                          value={form.company}
                          onChange={(e) => setForm({ ...form, company: e.target.value })}
                          className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
                        />
                      </td>
                      <td className="px-5 py-3">
                        <input
                          type="text"
                          value={form.productCode}
                          onChange={(e) => setForm({ ...form, productCode: e.target.value })}
                          className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
                        />
                      </td>
                      <td className="px-5 py-3">
                        <input
                          type="text"
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
                        />
                      </td>
                      <td className="px-5 py-3">
                        <input
                          type="number"
                          value={form.price}
                          onChange={(e) => setForm({ ...form, price: parseInt(e.target.value) || 0 })}
                          className="w-full rounded border border-gray-300 px-2 py-1 text-sm text-right"
                        />
                      </td>
                      <td className="px-5 py-3">
                        <input
                          type="text"
                          value={form.unit}
                          onChange={(e) => setForm({ ...form, unit: e.target.value })}
                          className="w-24 mx-auto block rounded border border-gray-300 px-2 py-1 text-sm text-center"
                        />
                      </td>
                      <td className="px-5 py-3 text-center">
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() => handleSave(product.id)}
                            className="rounded-lg bg-green-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-700 transition-colors"
                          >
                            저장
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50 transition-colors"
                          >
                            취소
                          </button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="px-5 py-3 text-gray-900 font-medium">{product.company}</td>
                      <td className="px-5 py-3 text-gray-500">{product.productCode}</td>
                      <td className="px-5 py-3 text-gray-900">{product.name}</td>
                      <td className="px-5 py-3 text-right font-semibold text-gray-900">
                        {product.price.toLocaleString()}원
                      </td>
                      <td className="px-5 py-3 text-center text-gray-500">{product.unit}</td>
                      <td className="px-5 py-3 text-center">
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() => handleEdit(product)}
                            className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50 transition-colors"
                          >
                            수정
                          </button>
                          <button
                            onClick={() => handleDelete(product.id)}
                            className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
                          >
                            삭제
                          </button>
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>

          {filteredProducts.length === 0 && (
            <div className="py-12 text-center text-gray-400">
              이 카테고리에 등록된 상품이 없습니다.
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
