export type Category = {
  id: string;
  name: string;
};

export type Product = {
  id: string;
  categoryId: string;
  company: string;
  productCode: string;
  name: string;
  price: number;
  unit: string;
  imageUrl: string;
};

export type QuoteItem = {
  product: Product;
  quantity: number;
};
