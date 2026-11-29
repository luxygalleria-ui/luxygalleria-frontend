"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { useCart, parseWeightFromVolume } from "../../context/CartContext";
import { useToast } from "../../context/ToastContext";
import CartAnimation from "../CartAnimation";
import { getImageUrl, getPlaceholderUrl, cloudinaryResized, cloudinarySrcSet, retryOriginalThenPlaceholder } from "../../lib/imageUtils";
import { getAPIURL } from "../../lib/apiClient";

interface Product {
  id: string;
  name: string;
  images: string[];
  rating: number;
  reviewCount: number;
  currentPrice: number;
  originalPrice: number;
  currency: string;
  dealBadge: string;
  benefit: string;
  stock: number;
  weight?: number;
  size?: string;
  variantId?: string;
  variants?: any[];
}

const DEFAULT_PRODUCTS: Product[] = [];

// Removed custom normalizeImg as we will use getImageUrl from imageUtils

function ProductCard({ product, isVisible, index }: { product: Product; isVisible: boolean; index: number }) {
  const [isAdded, setIsAdded] = useState(false);
  const { addToCart, cartCount } = useCart();
  const { showToast } = useToast();

  const router = useRouter();

  const isOutOfStock = (product.stock ?? 0) <= 0;
  const cardImages = product.images.length ? product.images : [getPlaceholderUrl("Product image unavailable")];

  const handleAddToCart = (e: React.MouseEvent<HTMLElement>) => {
    e.preventDefault();
    if (isOutOfStock) {
      showToast(`${product.name} is out of stock.`, "error");
      return;
    }
    const savedUser = localStorage.getItem("luxygalleria_user");
    const added = addToCart({
      id: product.id,
      name: product.name,
      image: cardImages[0],
      price: product.currentPrice,
      currency: product.currency,
      weight: parseWeightFromVolume(product.size || '') || product.weight || 0,
      size: product.size,
      quantity: 1,
      variantId: product.variantId,
      // The card adds the first option, so cap by that option's stock (not the all-options total shown on the card)
      stock: Number(product.variants?.[0]?.stock) || 0,
    });
    if (!added) return;
    const nextCount = cartCount + added;
    showToast(`Added to cart. Cart now has ${nextCount} item${nextCount === 1 ? '' : 's'}.`, "success");
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  return (
    <article
      className={`bg-white rounded-2xl overflow-hidden border border-slate-100 hover:shadow-lg transition-all duration-300 group flex flex-col h-full motion-reduce:transition-none motion-reduce:transform-none ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
        }`}
      style={{ transitionDelay: `${index * 100}ms` }}
    >
      <Link href={`/products/${product.id}`} className="flex flex-col flex-grow outline-none focus:ring-2 focus:ring-[#A68B5B]/50 focus:ring-offset-2 rounded-2xl overflow-hidden">
        {/* Image Area: square, like the product photos (mostly 1:1), so they fill it; wider packs stay whole (contain) */}
        <div className="relative overflow-hidden aspect-square bg-slate-50 flex-shrink-0">
          {cardImages.slice(0, 2).map((img, i) => {
            const hasMultipleImages = cardImages.length > 1;
            return (
              <img
                key={`${product.id}-landing-${i}`}
                // Sized copies (AVIF/WebP) instead of the raw upload, which can be a 1.8 MB PNG shown at ~180 px
                src={cloudinaryResized(getImageUrl(img), 480)}
                srcSet={cloudinarySrcSet(getImageUrl(img), [240, 360, 480, 720])}
                sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
                alt={`${product.name} product image ${i + 1}`}
                className={`absolute inset-0 w-full h-full object-contain object-center transition-all duration-500 ease-in-out group-hover:scale-105 ${hasMultipleImages
                  ? i === 0
                    ? "opacity-100 group-hover:opacity-0"
                    : "opacity-0 group-hover:opacity-100"
                  : "opacity-100"
                  }`}
                onError={retryOriginalThenPlaceholder(getImageUrl(img))}
                // Always below the fold (after hero, intro, categories and brands)
                loading="lazy"
                decoding="async"
              />
            );
          })}
          {isOutOfStock && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/60">
              <span className="bg-slate-900/90 text-white text-[10px] md:text-xs font-bold uppercase tracking-widest px-4 py-2 rounded-full">
                Out of Stock
              </span>
            </div>
          )}
        </div>

        {/* Content Area */}
        <div className="px-3 md:px-4 pt-3 md:pt-4 pb-2 md:pb-3 flex flex-col flex-grow">
          <h3 className="font-sans font-bold text-sm md:text-lg text-slate-900 leading-tight text-center mb-2 md:mb-3 line-clamp-2">
            {product.name}
          </h3>

          <div className="flex items-center justify-center gap-1.5 md:gap-2 mb-2" aria-label={`Sale price ${product.currentPrice}, original price ${product.originalPrice}`}>
            <span className="font-sans font-bold text-lg md:text-2xl text-slate-900">
              {product.currency}{product.currentPrice}
            </span>
            <span className="font-sans font-normal text-xs md:text-sm text-slate-400 line-through">
              {product.currency}{product.originalPrice}
            </span>
          </div>

          <div className="text-red-600 font-sans font-bold text-[10px] sm:text-xs uppercase tracking-wider text-center mb-1 min-h-[1.25em]">
            {product.dealBadge}
          </div>

          <p className="font-sans font-normal text-xs text-slate-500 text-center line-clamp-1 min-h-[1.25em]">
            {product.benefit}
          </p>
        </div>
      </Link>
      <div className="px-3 md:px-4 pb-4 md:pb-5">
        {isOutOfStock ? (
          <button
            type="button"
            disabled
            aria-label={`${product.name} is out of stock`}
            className="w-full inline-flex items-center justify-center text-center leading-none min-h-[44px] pl-[0.1em] text-slate-400 bg-slate-200 font-sans font-bold text-[10px] md:text-xs uppercase tracking-widest py-2 md:py-3 rounded-full cursor-not-allowed"
          >
            OUT OF STOCK
          </button>
        ) : (
          <CartAnimation onAdd={handleAddToCart}>
            <button
              type="button"
              aria-label={`Add ${product.name} to cart`}
              className={`w-full inline-flex items-center justify-center text-center leading-none min-h-[44px] pl-[0.1em] text-white font-sans font-bold text-[10px] md:text-xs uppercase tracking-widest py-2 md:py-3 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-[#A68B5B]/50 focus:ring-offset-2 ${isAdded
                  ? "bg-[#8B5E34] hover:bg-[#6B4423]"
                  : "bg-slate-500 hover:bg-slate-600"
                }`}
            >
              {isAdded ? "ADDED TO CART" : "ADD TO CART"}
            </button>
          </CartAnimation>
        )}
      </div>
    </article>
  );
}

export default function ProductSection() {
  const [isVisible, setIsVisible] = useState(false);
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading");
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchLandingProducts = async () => {
      try {
        const apiURL = getAPIURL();
        // Everything except Gifting, which lives exclusively on /gifting
        const res = await axios.get(`${apiURL}/products`, { params: { general: true } });
        if (res.data.success && res.data.data) {
          const mappedProds = res.data.data.map((p: any) => ({
            id: p._id,
            name: p.name,
            stock: (p.variants && p.variants.length > 0)
              ? p.variants.reduce((sum: number, v: any) => sum + (Number(v.stock) || 0), 0)
              : (Number(p.stock) || 0),
            images: [...new Set([...(Array.isArray(p.images) ? p.images : []), ...(p.variants || []).map((v: any) => v.image)].filter(Boolean))].map(getImageUrl),
            rating: p.starRating || 0,
            reviewCount: p.reviewsCount || 0,
            currentPrice: p.variants?.[0]?.price || 0,
            originalPrice: p.variants?.[0]?.oldPrice || p.variants?.[0]?.price || 0,
            currency: "₹",
            dealBadge: p.offerText || "",
            benefit: p.keyFeatures || "",
            weight: p.variants?.[0]?.weight || p.weight || 0,
            size: p.variants?.[0]?.volume || "Standard",
            variantId: p.variants?.[0]?._id || p.variants?.[0]?.id || "",
            variants: p.variants || [],
          }));
          setProducts(mappedProds);
        }
        setStatus("ready");
      } catch (err) {
        console.error("Failed to fetch landing products", err);
        setStatus("error");
      }
    };
    fetchLandingProducts();
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="bg-background py-8 md:py-12 w-full">
      {/* Section Header */}
      <div className="text-center px-6">
        <h2
          className={`font-sans font-black text-3xl md:text-4xl lg:text-5xl tracking-[0.15em] uppercase text-slate-900 mb-3 transition-all duration-600 ease-out motion-reduce:transition-none motion-reduce:transform-none ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
            }`}
        >
          OUR PRODUCTS
        </h2>
        <div
          className={`w-20 h-1 bg-slate-500 mx-auto mt-3 mb-6 md:mb-8 transition-transform duration-500 delay-200 origin-center motion-reduce:transition-none motion-reduce:transform-none ${isVisible ? "scale-x-100" : "scale-x-0"
            }`}
        />
      </div>

      {/* Product Grid */}
      {products.length === 0 && (
        <p className="text-center text-slate-500 text-sm px-6 py-8" role="status">
          {status === "loading" ? "Loading products…" : status === "error" ? "Products could not be loaded. Please refresh the page." : "No products available right now."}
        </p>
      )}
      <div className="w-full px-4 md:px-8 lg:px-12">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {products.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              isVisible={isVisible}
              index={index}
            />
          ))}
        </div>
      </div>

      {/* View All Products Button */}
      <div className="flex justify-center mt-8 px-6">
        <Link
          href="/products"
          className="border border-slate-500 text-slate-500 font-sans font-bold text-xs md:text-sm uppercase tracking-widest py-4 px-12 hover:bg-slate-500 hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-[#A68B5B]/50 focus:ring-offset-2"
        >
          VIEW ALL PRODUCTS
        </Link>
      </div>
    </section>
  );
}
