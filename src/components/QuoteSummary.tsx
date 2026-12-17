"use client";

import { QuoteItem } from "@/types";

type Props = {
  items: QuoteItem[];
  onQuantityChange: (productId: string, quantity: number) => void;
  onRemove: (productId: string) => void;
};

export default function QuoteSummary({ items, onQuantityChange, onRemove }: Props) {
  const total = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-8 text-center">
        <svg
          className="mx-auto h-12 w-12 text-gray-300"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
          />
        </svg>
        <p className="mt-3 text-sm text-gray-500">
          상품을 선택하면 여기에 견적이 표시됩니다
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white">
      <div className="border-b border-gray-200 px-5 py-4">
        <h2 className="text-lg font-bold text-gray-900">견적 내역</h2>
        <p className="text-sm text-gray-500">{items.length}개 항목 선택됨</p>
      </div>

      <div className="divide-y divide-gray-100">
        {items.map((item) => (
          <div key={item.product.id} className="flex items-center gap-4 px-5 py-4">
            <div className="flex-1 min-w-0">
              <p className="text-xs text-blue-600 font-medium">{item.product.company}</p>
              <p className="text-sm font-semibold text-gray-900 truncate">
                {item.product.name}
              </p>
              <p className="text-xs text-gray-400">{item.product.productCode}</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  onQuantityChange(item.product.id, Math.max(1, item.quantity - 1))
                }
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-100 transition-colors"
              >
                -
              </button>
              <input
                type="number"
                min={1}
                value={item.quantity}
                onChange={(e) =>
                  onQuantityChange(
                    item.product.id,
                    Math.max(1, parseInt(e.target.value) || 1)
                  )
                }
                className="w-14 rounded-lg border border-gray-300 px-2 py-1.5 text-center text-sm"
              />
              <button
                onClick={() =>
                  onQuantityChange(item.product.id, item.quantity + 1)
                }
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-100 transition-colors"
              >
                +
              </button>
              <span className="ml-1 w-10 text-xs text-gray-400">
                {item.product.unit}
              </span>
            </div>

            <div className="text-right w-28">
              <p className="text-sm font-bold text-gray-900">
                {(item.product.price * item.quantity).toLocaleString()}원
              </p>
            </div>

            <button
              onClick={() => onRemove(item.product.id)}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ))}
      </div>

      <div className="border-t-2 border-gray-900 px-5 py-5">
        <div className="flex items-center justify-between">
          <span className="text-base font-semibold text-gray-900">총 견적 금액</span>
          <span className="text-2xl font-bold text-blue-600">
            {total.toLocaleString()}원
          </span>
        </div>
      </div>
    </div>
  );
}
