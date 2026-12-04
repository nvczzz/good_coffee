// High quality coffee imagery fallbacks
export const FALLBACK_IMAGES = {
  den: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80',
  sua: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=600&q=80',
  espresso: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?auto=format&fit=crop&w=600&q=80',
  cappuccino: 'https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=600&q=80',
  muoi: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=600&q=80',
  latte: 'https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?auto=format&fit=crop&w=600&q=80',
  bacxiu: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=600&q=80',
  americano: 'https://images.unsplash.com/photo-1551030173-122aabc4489c?auto=format&fit=crop&w=600&q=80',
  mocha: 'https://images.unsplash.com/photo-1578314675249-a6910f80cc4e?auto=format&fit=crop&w=600&q=80',
  macchiato: 'https://images.unsplash.com/photo-1485808191679-5f86510681a2?auto=format&fit=crop&w=600&q=80',
  trung: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=600&q=80',
  dua: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=600&q=80',
  coldbrew: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=600&q=80',
  coldbrewcam: 'https://images.unsplash.com/photo-1499961024600-ad094db305fe?auto=format&fit=crop&w=600&q=80',
  caramel: 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=600&q=80',
  default: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=600&q=80',
};

// Chọn ảnh fallback theo tên/slug nếu sản phẩm chưa có image_url
export function getProductImage(product, { skipImageUrl = false } = {}) {
  if (!skipImageUrl && product?.image_url && typeof product.image_url === 'string' && product.image_url.trim().length > 0) {
    return product.image_url;
  }
  const name = (product?.name || '').toLowerCase();
  const slug = (product?.slug || '').toLowerCase();

  if (name.includes('cold brew cam') || slug.includes('cold-brew-cam')) return FALLBACK_IMAGES.coldbrewcam;
  if (name.includes('cold brew') || slug.includes('cold-brew')) return FALLBACK_IMAGES.coldbrew;
  if (name.includes('macchiato') || slug.includes('macchiato')) return FALLBACK_IMAGES.macchiato;
  if (name.includes('caramel') || slug.includes('caramel')) return FALLBACK_IMAGES.caramel;
  if (name.includes('bạc xỉu') || slug.includes('bac-xiu')) return FALLBACK_IMAGES.bacxiu;
  if (name.includes('americano') || slug.includes('americano')) return FALLBACK_IMAGES.americano;
  if (name.includes('mocha') || slug.includes('mocha')) return FALLBACK_IMAGES.mocha;
  if (name.includes('trứng') || slug.includes('trung')) return FALLBACK_IMAGES.trung;
  if (name.includes('dừa') || slug.includes('dua')) return FALLBACK_IMAGES.dua;
  if (name.includes('muối') || slug.includes('muoi')) return FALLBACK_IMAGES.muoi;
  if (name.includes('sữa') || slug.includes('sua')) return FALLBACK_IMAGES.sua;
  if (name.includes('đen') || slug.includes('den')) return FALLBACK_IMAGES.den;
  if (name.includes('cappuccino') || slug.includes('cappuccino')) return FALLBACK_IMAGES.cappuccino;
  if (name.includes('espresso') || slug.includes('espresso')) return FALLBACK_IMAGES.espresso;
  if (name.includes('latte') || slug.includes('latte')) return FALLBACK_IMAGES.latte;

  return FALLBACK_IMAGES.default;
}

// Chuẩn hóa tiếng Việt không dấu để tìm kiếm chính xác hơn
export function normalizeVietnameseText(str = '') {
  return String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

// Kiểm tra từ khóa tìm kiếm theo tên món, danh mục hoặc slug
export function matchesProductQuery(product, query) {
  const normalizedQuery = normalizeVietnameseText(query);
  if (!normalizedQuery) return true;
  const name = normalizeVietnameseText(product?.name || '');
  const category = normalizeVietnameseText(product?.category?.name || '');
  const slug = normalizeVietnameseText(product?.slug || '');
  return (
    name.includes(normalizedQuery) ||
    category.includes(normalizedQuery) ||
    slug.includes(normalizedQuery)
  );
}
