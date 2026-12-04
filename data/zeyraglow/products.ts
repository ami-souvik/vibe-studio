export interface ProductIngredient {
  letter: string;
  name: string;
  description: string;
  image: string;
}

export interface ProductBenefit {
  letter: string;
  label: string;
}

export interface BagContentItem {
  number: string;
  slug: string;
  name: string;
  size: string;
  image: string;
}

export interface StorefrontVariantOptionValue {
  label: string;
  colorHex?: string;
}

export interface StorefrontVariantOption {
  name: string;
  values: StorefrontVariantOptionValue[];
}

export interface StorefrontVariant {
  id: string;
  title: string;
  optionValues: Record<string, string>;
  price: number;
  inventory: number;
  sku?: string;
  image?: string;
}

export interface ProductData {
  id: number;
  slug: string;
  name: string;
  price: number;
  size?: string;
  homeSubtitle: string;
  shopSubtitle: string;
  pdpSubtitle: string;
  collectionDesc: string;
  primaryImage: string;
  hoverImage: string;
  gallery: string[];
  pairWith?: {
    slug: string;
    name: string;
    copy: string;
    image: string;
  };
  benefits?: ProductBenefit[];
  goodToKnow?: string;
  application?: string[];
  ingredients?: ProductIngredient[];
  bagContents?: BagContentItem[];
  collectionSlugs: string[];
  options?: StorefrontVariantOption[];
  variants?: StorefrontVariant[];
}

export const PRODUCTS: ProductData[] = [
  {
    id: 190,
    slug: "glow-nila-body-cream",
    name: "Glow Nila Body Cream",
    price: 129,
    size: "200ml",
    homeSubtitle: "Soft daily moisture, with argan",
    shopSubtitle: "Soft daily moisture, with argan",
    pdpSubtitle: "Soft daily moisture, with argan",
    collectionDesc: "Soft daily moisture, with argan",
    primaryImage: "/sites/zeyraglow/media/product-page-cream_jar.webp",
    hoverImage: "/sites/zeyraglow/media/product-page-cream_texture.webp",
    gallery: [
      "/sites/zeyraglow/media/product-page-cream_jar.webp",
      "/sites/zeyraglow/media/product-page-cream_texture.webp",
      "/sites/zeyraglow/media/product-page_cream.webp",
      "/sites/zeyraglow/media/product-page-cream_box.webp",
    ],
    pairWith: {
      slug: "glow-nila-body-scrub",
      name: "Glow Nila Body Scrub",
      copy: "Use Glow Nila Scrub before Glow Nila Body Butter to maintain skin comfort, or\u00a0on its own every day",
      image: "/sites/zeyraglow/media/product-page-scrub_jar.webp",
    },
    benefits: [
      { letter: "A.", label: "Lightweight hydration" },
      { letter: "B.", label: "Naturally derived ingredients" },
      { letter: "C.", label: "Absorbs gradually" },
      { letter: "D.", label: "Suitable for warm climates" },
    ],
    goodToKnow:
      "Made in the UAE. Best within 12 months after opening. Suitable for all skin types. For external use only.",
    application: [
      "Apply to dry or slightly damp skin. The texture spreads easily and settles gradually, leaving the skin soft without heaviness.",
      "Best used after bathing or whenever skin feels dry.",
    ],
    ingredients: [
      {
        letter: "A.",
        name: "Shea & cocoa butter",
        description: "Provide lasting softness and help maintain moisture.",
        image: "/sites/zeyraglow/media/Rectangle-1739338300.png",
      },
      {
        letter: "B.",
        name: "Argan & coconut oil",
        description: "Absorb gradually so the finish stays light.",
        image: "/sites/zeyraglow/media/Argan-coconut-oil.png",
      },
      {
        letter: "C.",
        name: "Nila Powder",
        description: "Supports calm skin and links formula to routine.",
        image: "/sites/zeyraglow/media/Nila-Powder.png",
      },
      {
        letter: "D.",
        name: "Vitamin E",
        description: "Helps keep the formula fresh and supports everyday skin comfort.",
        image: "/sites/zeyraglow/media/Vitamin-E.png",
      },
    ],
    collectionSlugs: ["glow-nila-body-scrub", "signature-bag", "glow-nila-powder"],
  },
  {
    id: 210,
    slug: "glow-nila-body-scrub",
    name: "Glow Nila Body Scrub",
    price: 119,
    size: "250ml",
    homeSubtitle: "A rinse-off body scrub with argan, for uneven-feeling",
    shopSubtitle: "A rinse-off body scrub with argan, for uneven-feeling skin",
    pdpSubtitle: "A rinse-off body scrub with argan, for uneven-feeling skin",
    collectionDesc: "A rinse-off body scrub with argan, for uneven-feeling\u2026",
    primaryImage: "/sites/zeyraglow/media/product-page-scrub_jar.webp",
    hoverImage: "/sites/zeyraglow/media/product-page_texture.webp",
    gallery: [
      "/sites/zeyraglow/media/product-page-scrub_jar.webp",
      "/sites/zeyraglow/media/product-page_texture.webp",
      "/sites/zeyraglow/media/product-page-scrub_cream.webp",
      "/sites/zeyraglow/media/product-page-scrub_box.webp",
    ],
    pairWith: {
      slug: "glow-nila-body-cream",
      name: "Glow Nila Body Cream",
      copy: "Use Glow Nila Scrub before Glow Nila Body Butter to maintain skin comfort, or\u00a0on its own every day",
      image: "/sites/zeyraglow/media/product-page-cream_jar.webp",
    },
    benefits: [
      { letter: "A.", label: "Comfortable exfoliation" },
      { letter: "B.", label: "Naturally derived ingredients" },
      { letter: "C.", label: "No heavy residue" },
    ],
    goodToKnow:
      "Made in the UAE. Best within 12 months after opening. For external use only: not suitable for broken, irritated or sensitive skin.",
    application: [
      "Massage onto damp skin in gentle circular motions for 2 to 5 minutes, focusing on rough areas such as elbows, knees and feet. The grains stay noticeable while using it, but rinse away clean without leaving the skin raw.",
      "Most people use it a few times a week or whenever skin feels dull.",
    ],
    ingredients: [
      {
        letter: "A.",
        name: "Sugar grains",
        description: "Provide gentle exfoliation that smooths skin without scratching.",
        image: "/sites/zeyraglow/media/sugar-grains.webp",
      },
      {
        letter: "B.",
        name: "Argan oil",
        description: "Helps the scrub glide on skin for comfort.",
        image: "/sites/zeyraglow/media/Argan-coconut-oil.png",
      },
      {
        letter: "C.",
        name: "Nila Powder",
        description: "Supports balance after exfoliation and keeps the finish gentle.",
        image: "/sites/zeyraglow/media/Nila-Powder.png",
      },
      {
        letter: "D.",
        name: "Shea butter",
        description: "Softens skin during exfoliation, never stripped.",
        image: "/sites/zeyraglow/media/Vitamin-E.png",
      },
    ],
    collectionSlugs: ["glow-nila-powder", "glow-nila-body-cream", "signature-bag"],
  },
  {
    id: 213,
    slug: "glow-nila-powder",
    name: "Glow Nila Powder",
    price: 79,
    size: "100ml",
    homeSubtitle: "A traditional beauty powder with Moroccan roots",
    shopSubtitle: "A traditional beauty powder with Moroccan roots",
    pdpSubtitle: "A traditional beauty powder with Moroccan roots",
    collectionDesc: "A traditional beauty powder with Moroccan roots",
    primaryImage: "/sites/zeyraglow/media/product-page-powder_jar.webp",
    hoverImage: "/sites/zeyraglow/media/product-page-powder_texture.webp",
    gallery: [
      "/sites/zeyraglow/media/product-page-powder_jar.webp",
      "/sites/zeyraglow/media/product-page-powder_texture.webp",
      "/sites/zeyraglow/media/product-page_powder.webp",
      "/sites/zeyraglow/media/product-page-powder_box.webp",
    ],
    pairWith: {
      slug: "signature-bag",
      name: "The Atelier Ritual Bag",
      copy: "Use Glow Nila Scrub before Glow Nila Body Butter to maintain skin comfort, or\u00a0on its own every day",
      image: "/sites/zeyraglow/media/bag.webp",
    },
    benefits: [
      { letter: "A.", label: "Suitable for regular use" },
      { letter: "B.", label: "100% natural, one single ingredient" },
      { letter: "C.", label: "Mild on the skin" },
      { letter: "D.", label: "Light finish after rinsing" },
    ],
    goodToKnow:
      "Made in the UAE. Best within 12 months after opening. For external use only: avoid contact with eyes and avoid inhaling the fine powder.",
    application: [
      "Traditionally used by blending Nila Powder with yogurt to create a rich, creamy mask. Apply evenly to clean skin, allow to dry, then rinse thoroughly with water. For external use only.",
      "Suitable for slow mornings, warm weather, or whenever your skin wants a gentle ritual.",
    ],
    ingredients: [
      {
        letter: "A.",
        name: "Nila (Indigofera Tinctoria Leaf Powder)",
        description:
          "The one and only ingredient.\n\nPure Nila has been treasured in Morocco\u2019s beauty rituals for generations, traditionally used in hammam care to leave the skin soft, even and naturally radiant.\n\nHelps keep the skin feeling balanced and calm with regular use.",
        image: "/sites/zeyraglow/media/Nila-Powder.png",
      },
    ],
    collectionSlugs: ["signature-bag", "glow-nila-body-cream", "glow-nila-body-scrub"],
  },
  {
    id: 214,
    slug: "signature-bag",
    name: "The Atelier Ritual Bag",
    price: 35,
    homeSubtitle: "Elevate your order with our signature Atelier",
    shopSubtitle:
      "Elevate your order with our signature Atelier gift bag, designed to make your ritual ready to gift.",
    pdpSubtitle:
      "Elevate your order with our signature Atelier gift bag, designed to make your ritual ready to gift.",
    collectionDesc: "Elevate your order with our signature Atelier\u2026",
    primaryImage: "/sites/zeyraglow/media/bag.webp",
    hoverImage: "/sites/zeyraglow/media/products.webp",
    gallery: ["/sites/zeyraglow/media/bag.webp", "/sites/zeyraglow/media/products.webp"],
    bagContents: [
      {
        number: "01",
        slug: "glow-nila-powder",
        name: "Glow Nila Powder",
        size: "100ml",
        image: "/sites/zeyraglow/media/product-page-powder_jar-300x300.webp",
      },
      {
        number: "02",
        slug: "glow-nila-body-scrub",
        name: "Glow Nila Body Scrub",
        size: "250ml",
        image: "/sites/zeyraglow/media/product-page-scrub_jar-300x300.webp",
      },
      {
        number: "03",
        slug: "glow-nila-body-cream",
        name: "Glow Nila Body Cream",
        size: "200ml",
        image: "/sites/zeyraglow/media/product-page-cream_jar-300x300.webp",
      },
    ],
    collectionSlugs: ["glow-nila-powder", "glow-nila-body-scrub", "glow-nila-body-cream"],
  },
];

export function getProductBySlug(slug: string): ProductData | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}
