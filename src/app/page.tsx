"use client";

import { useState, useEffect } from "react";
import { Product, Category, QuoteItem } from "@/types";
import { getSupabase } from "@/lib/supabase";
import CategoryTabs from "@/components/CategoryTabs";
import ProductCard from "@/components/ProductCard";
import QuoteSummary from "@/components/QuoteSummary";

export default function Home() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [quoteItems, setQuoteItems] = useState<QuoteItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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
        if (cats.length > 0) {
          setSelectedCategory(cats[0].id);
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

    fetchData();
  }, []);

  const filteredProducts = products.filter(
    (p) => p.categoryId === selectedCategory
  );

  const selectedIds = new Set(quoteItems.map((item) => item.product.id));

  function toggleProduct(product: Product) {
    if (selectedIds.has(product.id)) {
      setQuoteItems((prev) => prev.filter((item) => item.product.id !== product.id));
    } else {
      setQuoteItems((prev) => [...prev, { product, quantity: 1 }]);
    }
  }

  function handleQuantityChange(productId: string, quantity: number) {
    setQuoteItems((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  }

  function handleRemove(productId: string) {
    setQuoteItems((prev) => prev.filter((item) => item.product.id !== productId));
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
          <h1 className="text-xl font-bold text-gray-900">견적 만들기</h1>
          <a
            href="/admin"
            className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 transition-colors"
          >
            관리자
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* 왼쪽: 상품 선택 영역 */}
          <div className="lg:col-span-2">
            <CategoryTabs
              categories={categories}
              selected={selectedCategory}
              onSelect={setSelectedCategory}
            />

            {/* 상품 그리드 */}
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isSelected={selectedIds.has(product.id)}
                  onToggle={toggleProduct}
                />
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <div className="mt-12 text-center text-gray-400">
                이 카테고리에 등록된 상품이 없습니다.
              </div>
            )}
          </div>

          {/* 오른쪽: 견적 요약 */}
          <div className="lg:col-span-1">
            <div className="sticky top-8">
              <QuoteSummary
                items={quoteItems}
                onQuantityChange={handleQuantityChange}
                onRemove={handleRemove}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
