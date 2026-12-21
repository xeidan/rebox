export type ProductVariant = {
  id: number;
  product_id: number;
  colour: string | null;
  storage: string | null;
  battery_health: number | null;
  price: number | null;
  stock: number | null;
  image: string | null;
  condition: string | null;
  inspection_score: number | null;
  is_default?: boolean | null;
  colour_hex?: string | null;
  sku?: string | null;
};

export type Product = {
  description?: string | null;
  id: number;
  title: string;
  slug: string;
  brand: string | null;
  verified?: boolean | null;
  ram?: string | null;
  processor?: string | null;
  screen_size?: string | null;
  operating_system?: string | null;
  warranty_months?: number | null;
  original_price?: number | null;
  rating?: number | null;
  review_count?: number | null;
  gallery?: string[] | null;
  product_variants: ProductVariant[];
};
