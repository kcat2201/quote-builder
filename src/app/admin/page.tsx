"use client";

import { useState, useEffect, useRef } from "react";
import { Product, Category } from "@/types";
import { getSupabase } from "@/lib/supabase";

export default function AdminPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const editFileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    categoryId: "",
    company: "",
    productCode: "",
    name: "",
    price: 0,
    unit: "롤",
  });
  const [imageFile, setImageFile] = useState<File | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    const sb = getSupabase();
    const [catRes, prodRes] = await Promise.all([
      sb.from("categories").select("*").order("id"),
      sb.from("products").select("*").order("created_at"),
    ]);

    if (catRes.data) {
      const cats: Category[] = catRes.data.map((c) => ({
        id: c.id,
        name: c.name,
      }));
      setCategories(cats);
      if (cats.length > 0 && !selectedCategory) {
        setSelectedCategory(cats[0].id);
        setForm((prev) => ({ ...prev, categoryId: cats[0].id }));
      }
    }

    if (prodRes.data) {
      const prods: Product[] = prodRes.data.map((p) => ({
        id: p.id,
        categoryId: p.category_id,
        company: p.company,
        productCode: p.product_code,
        name: p.name,
        price: p.price,
        unit: p.unit,
        imageUrl: p.image_url || "",
      }));
      setProducts(prods);
    }

    setLoading(false);
  }

  async function uploadImage(file: File): Promise<string | null> {
    const ext = file.name.split(".").pop();
    const fileName = `${Date.now()}.${ext}`;
    const sb = getSupabase();
    const { error } = await sb.storage
      .from("products")
      .upload(fileName, file);

    if (error) {
      console.error("Image upload error:", error);
      return null;
    }

    const { data } = sb.storage
      .from("products")
      .getPublicUrl(fileName);

    return data.publicUrl;
  }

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
    setImageFile(null);
  }

  async function handleSave(id: string) {
    setSaving(true);

    let imageUrl: string | undefined;
    if (imageFile) {
      const url = await uploadImage(imageFile);
      if (url) imageUrl = url;
    }

    const updateData: Record<string, unknown> = {
      category_id: form.categoryId,
      company: form.company,
      product_code: form.productCode,
      name: form.name,
      price: form.price,
      unit: form.unit,
    };
    if (imageUrl) {
      updateData.image_url = imageUrl;
    }

    const { error } = await getSupabase()
      .from("products")
      .update(updateData)
      .eq("id", id);

    if (error) {
      console.error("Update error:", error);
      alert("수정 중 오류가 발생했습니다.");
    } else {
      setEditingId(null);
      setImageFile(null);
      await fetchData();
    }

    setSaving(false);
  }

  async function handleAdd() {
    setSaving(true);

    let imageUrl = "";
    if (imageFile) {
      const url = await uploadImage(imageFile);
      if (url) imageUrl = url;
    }

    const { error } = await getSupabase().from("products").insert({
      category_id: form.categoryId,
      company: form.company,
      product_code: form.productCode,
      name: form.name,
      price: form.price,
      unit: form.unit,
      image_url: imageUrl,
    });

    if (error) {
      console.error("Insert error:", error);
      alert("추가 중 오류가 발생했습니다.");
    } else {
      setShowAddForm(false);
      setImageFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setForm({
        categoryId: selectedCategory,
        company: "",
        productCode: "",
        name: "",
        price: 0,
        unit: "롤",
      });
      await fetchData();
    }

    setSaving(false);
  }

  async function handleDelete(id: string) {
    if (!confirm("정말 삭제하시겠습니까?")) return;

    const { error } = await getSupabase().from("products").delete().eq("id", id);

    if (error) {
      console.error("Delete error:", error);
      alert("삭제 중 오류가 발생했습니다.");
    } else {
      await fetchData();
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-gray-500">로딩 중...</p>
      </div>
    );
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
              setImageFile(null);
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
            <div className="mt-4">
              <label className="mb-1 block text-xs text-gray-600">상품 이미지</label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                className="text-sm text-gray-600"
              />
            </div>
            <div className="mt-4 flex gap-2">
              <button
                onClick={handleAdd}
                disabled={saving}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {saving ? "추가 중..." : "추가"}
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
                      <td className="px-5 py-3">
                        <div className="mb-2">
                          <input
                            ref={editFileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                            className="text-xs text-gray-600 w-full"
                          />
                        </div>
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() => handleSave(product.id)}
                            disabled={saving}
                            className="rounded-lg bg-green-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-700 disabled:opacity-50 transition-colors"
                          >
                            {saving ? "저장 중..." : "저장"}
                          </button>
                          <button
                            onClick={() => { setEditingId(null); setImageFile(null); }}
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
