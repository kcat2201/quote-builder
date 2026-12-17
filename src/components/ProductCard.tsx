"use client";

import { Product } from "@/types";

type Props = {
  product: Product;
  isSelected: boolean;
  onToggle: (product: Product) => void;
};

export default function ProductCard({ product, isSelected, onToggle }: Props) {
  return (
    <div
      onClick={() => onToggle(product)}
      className={`cursor-pointer rounded-xl border-2 p-4 transition-all hover:shadow-md ${
        isSelected
          ? "border-blue-500 bg-blue-50 shadow-md"
          : "border-gray-200 bg-white hover:border-gray-300"
      }`}
    >
      {/* 이미지 영역 */}
      <div className="relative mb-3 aspect-square w-full overflow-hidden rounded-lg bg-gray-100">
        <div className="flex h-full items-center justify-center text-gray-400">
          <svg
            className="h-12 w-12"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
        </div>
        {isSelected && (
          <div className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-white">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          </div>
        )}
      </div>

      {/* 상품 정보 */}
      <div className="space-y-1">
        <p className="text-xs font-medium text-blue-600">{product.company}</p>
        <h3 className="text-sm font-semibold text-gray-900 leading-tight">
          {product.name}
        </h3>
        <p className="text-xs text-gray-400">품번: {product.productCode}</p>
        <p className="mt-2 text-lg font-bold text-gray-900">
          {product.price.toLocaleString()}
          <span className="ml-1 text-xs font-normal text-gray-500">
            원/{product.unit}
          </span>
        </p>
      </div>
    </div>
  );
}
