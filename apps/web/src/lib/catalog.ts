import heroImageAsset from "@/assets/hero-handloom.jpg";
import mobileHeroImageAsset from "@/assets/hero-handloom-mobile.jpg";
import collectionImageAsset from "@/assets/saree-collection.jpg";
import artisanImageAsset from "@/assets/artisan-weaving.jpg";

// Static image imports resolve to metadata objects in Next.js; the storefront uses plain URLs.
const heroImage = heroImageAsset.src;
const mobileHeroImage = mobileHeroImageAsset.src;
const collectionImage = collectionImageAsset.src;
const artisanImage = artisanImageAsset.src;

export interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice?: number | undefined;
  weave: string;
  fabric: string;
  color: string;
  occasion: string;
  image: string;
  /** Gallery shown in the product-card carousel; first entry is `image`. */
  images: string[];
  description: string;
  bestseller?: boolean;
  newArrival?: boolean;
  available: boolean;
}

export const editorialImages = { heroImage, mobileHeroImage, collectionImage, artisanImage };

const names = [
  ["Aaranya Kanjivaram Silk Saree", 12500, "Kanjivaram", "Pure Silk", "Coffee", "Wedding"],
  ["Meera Mangalagiri Handloom Saree", 4999, "Mangalagiri", "Cotton Silk", "Cream", "Everyday"],
  ["Saanjh Pure Silk Handloom Saree", 8900, "Soft Silk", "Pure Silk", "Caramel", "Festive"],
  ["Vasudha Gadwal Silk Saree", 15500, "Gadwal", "Silk Cotton", "Golden Beige", "Wedding"],
  ["Noor Banarasi Tissue Saree", 18900, "Banarasi", "Tissue Silk", "Cream", "Occasion"],
  ["Tara Pochampally Ikat Saree", 7200, "Pochampally", "Cotton Silk", "Khaki", "Workwear"],
  ["Avani Mysore Silk Saree", 9800, "Mysore Silk", "Pure Silk", "Caramel", "Festive"],
  ["Ira Handwoven Organza Saree", 6800, "Organza", "Silk Organza", "Cream", "Occasion"],
] as const;

// Placeholder gallery: rotate the editorial photos so each product starts with its own image.
// Replace with real per-product photography when available.
const gallery = [heroImage, collectionImage, artisanImage];
const galleryFor = (index: number) => gallery.map((_, i) => gallery[(index + i) % gallery.length]!);

export const products: Product[] = names.map(([name, price, weave, fabric, color, occasion], index) => ({
  id: `jk-${index + 1}`,
  name,
  slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
  price,
  compareAtPrice: index % 3 === 1 ? Math.round(price * 1.14) : undefined,
  weave,
  fabric,
  color,
  occasion,
  image: galleryFor(index)[0]!,
  images: galleryFor(index),
  description: `A considered ${weave} drape woven in ${fabric.toLowerCase()}, finished by hand for a graceful fall and lasting character.`,
  bestseller: index < 4,
  newArrival: index >= 3,
  available: true,
}));

export const weaves = ["Soft Silk", "Kanjivaram", "Mysore Silk", "Mangalagiri", "Gadwal", "Banarasi", "Pochampally", "Organza"];
export const formatPrice = (price: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(price);
export const findProduct = (slug: string) => products.find((product) => product.slug === slug);
