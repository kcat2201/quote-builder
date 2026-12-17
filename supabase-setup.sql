-- Supabase에서 실행할 SQL
-- SQL Editor에서 복사 붙여넣기하세요

-- 1. 카테고리 테이블
CREATE TABLE categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL
);

-- 2. 상품 테이블
CREATE TABLE products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  category_id TEXT REFERENCES categories(id),
  company TEXT NOT NULL,
  product_code TEXT NOT NULL,
  name TEXT NOT NULL,
  price INTEGER NOT NULL,
  unit TEXT NOT NULL,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. 카테고리 초기 데이터
INSERT INTO categories (id, name) VALUES
  ('wallpaper', '도배'),
  ('flooring', '장판'),
  ('paint', '페인트'),
  ('tile', '타일');

-- 4. 상품 초기 데이터 (기존 mock 데이터)
INSERT INTO products (category_id, company, product_code, name, price, unit) VALUES
  ('wallpaper', 'LG하우시스', 'LG-82101', '실크벽지 내추럴 베이지', 45000, '롤'),
  ('wallpaper', 'LG하우시스', 'LG-82205', '실크벽지 모던 그레이', 48000, '롤'),
  ('wallpaper', '신한벽지', 'SH-7700', '합지벽지 클래식 화이트', 25000, '롤'),
  ('wallpaper', '신한벽지', 'SH-7812', '합지벽지 플라워 패턴', 28000, '롤'),
  ('wallpaper', '제일벽지', 'JI-3300', '실크벽지 프리미엄 아이보리', 52000, '롤'),
  ('flooring', 'LG하우시스', 'LG-F2201', '모노륨 오크 우드', 35000, 'm²'),
  ('flooring', 'LG하우시스', 'LG-F2305', '모노륨 월넛 브라운', 38000, 'm²'),
  ('flooring', 'KCC', 'KCC-900', '장판 마블 화이트', 30000, 'm²'),
  ('flooring', 'KCC', 'KCC-915', '장판 헤링본 그레이', 42000, 'm²'),
  ('flooring', '동화자연마루', 'DH-5500', '강마루 내추럴 파인', 55000, 'm²'),
  ('paint', '삼화페인트', 'SH-P100', '친환경 수성페인트 화이트', 65000, '18L'),
  ('paint', '삼화페인트', 'SH-P200', '친환경 수성페인트 크림', 68000, '18L'),
  ('paint', '노루페인트', 'NR-E300', '에코 프리미엄 민트', 72000, '18L'),
  ('tile', '현대L&C', 'HD-T400', '포세린 타일 화이트 무광', 25000, 'm²'),
  ('tile', '현대L&C', 'HD-T510', '포세린 타일 그레이 유광', 32000, 'm²'),
  ('tile', '동서산업', 'DS-M100', '모자이크 타일 블루', 45000, 'm²');

-- 5. RLS (Row Level Security) 설정
-- 고객 페이지에서 읽기 허용
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read on categories" ON categories
  FOR SELECT USING (true);

CREATE POLICY "Allow public read on products" ON products
  FOR SELECT USING (true);

CREATE POLICY "Allow public insert on products" ON products
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public update on products" ON products
  FOR UPDATE USING (true);

CREATE POLICY "Allow public delete on products" ON products
  FOR DELETE USING (true);

-- 6. Storage 버킷 생성 (Supabase 대시보드에서 수동 생성 또는 아래 SQL)
-- Supabase 대시보드 > Storage > New Bucket > "products" (Public)
INSERT INTO storage.buckets (id, name, public) VALUES ('products', 'products', true);

-- Storage RLS 정책
CREATE POLICY "Allow public upload to products" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'products');

CREATE POLICY "Allow public read from products" ON storage.objects
  FOR SELECT USING (bucket_id = 'products');
