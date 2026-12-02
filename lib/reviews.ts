import { Product, ProductReview, RatingBreakdown } from "@/types";

const FIRST_NAMES = [
  "Sarah", "James", "Emily", "Michael", "Jessica", "David", "Amanda", "Robert",
  "Jennifer", "Chris", "Lauren", "Daniel", "Rachel", "Mark", "Ashley", "Brian",
  "Nicole", "Kevin", "Stephanie", "Jason", "Michelle", "Ryan", "Laura", "Eric",
  "Heather", "Matt", "Kimberly", "Andrew", "Lisa", "Thomas",
];

const LAST_INITIALS = "ABCDEFGHJKLMNPRSTW";

const REVIEW_TITLES_5 = [
  "Absolutely love this",
  "Exceeded my expectations",
  "Worth every penny",
  "Perfect quality",
  "Highly recommend",
  "Exactly what I needed",
  "Outstanding product",
  "My new favorite",
  "Couldn't be happier",
  "Great value for the price",
  "Works perfectly",
];

const REVIEW_TITLES_4 = [
  "Very good, minor issue",
  "Great overall",
  "Almost perfect",
  "Good quality, small learning curve",
  "Really nice, slightly smaller than expected",
  "Solid product",
  "Happy with it",
  "Good but not perfect",
];

const REVIEW_TITLES_3 = [
  "Decent but expected more",
  "It's okay",
  "Average quality",
  "Mixed feelings",
  "Not bad, not great",
];

// Placeholders: {name} product name, {f1}/{f2} product features, {F1}/{F2} capitalized, {ctx} how it's used.
const BODIES_5 = [
  "I've used the {name} {ctx} for a few weeks now and it's held up really well. Highlights for me: {f1} and {f2}.",
  "Exactly what I was looking for. {F1} — just as described, and {f2} is a nice bonus.",
  "Replaced an older one with the {name} and it's a clear upgrade. Feels well made, and details like the {f2} make a real difference.",
  "Simple to use from day one. What makes the {name} stand out: {f1}, {f2}, and solid build quality.",
  "We use the {name} {ctx} almost every day. It feels sturdy, works exactly as described, and {f1} turned out to be genuinely useful.",
  "Bought the {name} as a gift and ended up getting a second one for myself. {F1} sealed it for me.",
  "Looks even better in person than in the photos. {F1} and {f2} both live up to the description.",
  "Really impressed with the quality of the {name}. It's sturdy, easy to use {ctx}, and features like the {f1} work exactly as promised.",
];

const BODIES_4 = [
  "Really like the {name} overall. {F1} — excellent. Knocking one star only because it took a little getting used to.",
  "Good quality and it does the job {ctx}. A bit smaller than I pictured, but features like the {f2} make up for it.",
  "Solid product. {F1} and {f2} both work well; the included instructions could be a little clearer.",
  "The {name} does what it promises, and {f1} is the highlight. A couple more color options would make it perfect.",
];

const BODIES_3 = [
  "It's fine. Features like the {f1} work, but overall the {name} didn't stand out as much as I'd hoped.",
  "Decent for the price. {F2} comes in handy, though the overall feel is a bit basic.",
  "Works as described {ctx}, but nothing special. {F1} is the best part of it.",
];

// Matched against the product's category slug, first match wins.
const CATEGORY_CONTEXT: [RegExp, string[]][] = [
  [/gaming/, ["during long gaming sessions", "on game nights"]],
  [/kitchen|dining|food|entertain/, ["in the kitchen", "for weeknight dinners", "every morning"]],
  [/bath|towel|robe/, ["in our bathroom", "after every shower"]],
  [/pet/, ["for our dog", "for our pets"]],
  [/baby/, ["in the nursery", "for our little one"]],
  [/toy|educational|family|game/, ["with the kids", "on family nights"]],
  [/beauty|personal/, ["in my morning routine", "in my evening routine"]],
  [/wellness|fitness|health|sport|training|performance/, ["after workouts", "at the gym", "at the end of the day"]],
  [/travel|road/, ["on every trip", "when I travel"]],
  [/outdoor|camp|trail|weekend/, ["on weekend trips", "outdoors"]],
  [/tech|electronic|computer|gadget/, ["at my desk", "around the house", "on my commute"]],
  [/office|workspace|work|productivity|paper/, ["at my desk", "during long work days"]],
  [/apparel|fashion|accessor|footwear|carry/, ["every day", "when I'm out"]],
  [/janitorial|cleaning/, ["for weekly cleaning", "around the house"]],
  [/tool|industrial|utility/, ["around the house", "on weekend projects"]],
  [/home|living|decor|furniture|lighting|organization|storage/, ["around the house", "in our living room"]],
];

function contextsFor(categorySlug: string): string[] {
  const slug = (categorySlug || "").toLowerCase();
  for (const [pattern, contexts] of CATEGORY_CONTEXT) {
    if (pattern.test(slug)) return contexts;
  }
  return ["every day", "around the house"];
}

function lowerFirst(text: string): string {
  // Keep acronyms and model terms (LED, IPX5, BPA-free, 1080p) as written.
  if (text.length > 1 && /[A-Z]/.test(text[0]) && /[a-z]/.test(text[1])) {
    return text[0].toLowerCase() + text.slice(1);
  }
  return text;
}

function upperFirst(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function seededRandom(seed: number): () => number {
  return () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
}

function pick<T>(arr: T[], rand: () => number): T {
  return arr[Math.floor(rand() * arr.length)];
}

function formatDate(daysAgo: number): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

export function generateReviewsForProduct(product: Product): ProductReview[] {
  const productId = product.id;
  const seed = hashString(productId);
  const rand = seededRandom(seed);
  const count = 12 + Math.floor(rand() * 9);

  const reviews: ProductReview[] = [];
  const features = product.features && product.features.length > 0 ? product.features : [product.category];
  const contexts = contextsFor(product.categorySlug);
  const shortName = product.name.split(/,| - | \| | – | — /)[0].trim() || product.name;
  const fill = (template: string): string => {
    const i1 = Math.floor(rand() * features.length);
    const i2 = features.length > 1 ? (i1 + 1 + Math.floor(rand() * (features.length - 1))) % features.length : i1;
    const f1 = lowerFirst(features[i1]);
    const f2 = lowerFirst(features[i2]);
    return template
      .replace(/\{name\}/g, shortName)
      .replace(/\{F1\}/g, upperFirst(f1))
      .replace(/\{F2\}/g, upperFirst(f2))
      .replace(/\{f1\}/g, f1)
      .replace(/\{f2\}/g, f2)
      .replace(/\{ctx\}/g, pick(contexts, rand));
  };

  const ratingDistribution: number[] = [];
  for (let i = 0; i < count; i++) {
    const r = rand();
    if (r < 0.62) ratingDistribution.push(5);
    else if (r < 0.85) ratingDistribution.push(4);
    else if (r < 0.95) ratingDistribution.push(3);
    else if (r < 0.98) ratingDistribution.push(2);
    else ratingDistribution.push(1);
  }

  ratingDistribution.sort((a, b) => b - a);

  for (let i = 0; i < count; i++) {
    const rating = ratingDistribution[i];
    const firstName = pick(FIRST_NAMES, rand);
    const lastInitial = LAST_INITIALS[Math.floor(rand() * LAST_INITIALS.length)];

    let title: string;
    let body: string;

    if (rating >= 5) {
      title = pick(REVIEW_TITLES_5, rand);
      body = fill(pick(BODIES_5, rand));
    } else if (rating >= 4) {
      title = pick(REVIEW_TITLES_4, rand);
      body = fill(pick(BODIES_4, rand));
    } else {
      title = pick(REVIEW_TITLES_3, rand);
      body = fill(pick(BODIES_3, rand));
    }

    const daysAgo = Math.floor(rand() * 365) + 1;
    const hasImage = rating >= 4 && rand() > 0.75;

    reviews.push({
      id: `${productId}-review-${i}`,
      productId,
      name: `${firstName} ${lastInitial}.`,
      rating,
      title,
      body,
      date: formatDate(daysAgo),
      verified: rand() > 0.15,
      helpful: Math.floor(rand() * 48),
      image: hasImage && product.images && product.images.length > 0 ? product.images[Math.floor(rand() * product.images.length)] : undefined,
    });
  }

  return reviews.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getRatingBreakdown(reviews: ProductReview[]): RatingBreakdown {
  const breakdown: RatingBreakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  reviews.forEach((r) => {
    const key = r.rating as keyof RatingBreakdown;
    if (key >= 1 && key <= 5) breakdown[key]++;
  });
  return breakdown;
}

export function getAverageRating(reviews: ProductReview[]): number {
  if (reviews.length === 0) return 0;
  const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
  return Math.round((sum / reviews.length) * 10) / 10;
}

export function getReviewCount(reviews: ProductReview[]): number {
  return reviews.length;
}
