import type { Text } from "../i18n.ts";

/**
 * Data of the vector search scene. Real embeddings have hundreds of dimensions; here they are
 * unit vectors in 3D, placed by hand into topics. The similarities are computed from them.
 */
export type Vector = [number, number, number];
export type Chunk = { title: Text; vector: Vector };

const unit = ([x, y, z]: Vector): Vector => {
  const length = Math.hypot(x, y, z);
  return [x / length, y / length, z / length];
};

export const cosine = (a: Vector, b: Vector) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

const chunk = (uz: string, en: string, ...vector: Vector): Chunk => ({ title: { uz, en }, vector: unit(vector) });

export const CHUNKS: Chunk[] = [
  chunk("Tovarni 14 kun ichida qaytarish", "Returning items within 14 days", 0.92, 0.3, 0.3),
  chunk("Pul qaytarish muddati", "How long refunds take", 0.88, 0.12, 0.42),
  chunk("Nuqsonli tovarni almashtirish", "Replacing a faulty item", 0.9, 0.5, 0.1),
  chunk("Qaytarib boʻlmaydigan tovarlar", "Items that cannot be returned", 0.98, 0.28, -0.12),
  chunk("Kafolat shartlari", "Warranty terms", 0.72, 0.68, 0.22),
  chunk("Toshkent boʻylab yetkazish", "Delivery in Tashkent", -0.3, 0.42, 0.85),
  chunk("Viloyatlarga yetkazish narxi", "Delivery price to the regions", -0.48, 0.28, 0.85),
  chunk("Kuryer bilan bogʻlanish", "Contacting the courier", -0.18, 0.18, 0.95),
  chunk("Buyurtmani kuzatish", "Tracking an order", -0.08, 0.58, 0.8),
  chunk("Yetkazish vaqtini oʻzgartirish", "Changing the delivery time", -0.45, 0.6, 0.66),
  chunk("Karta orqali toʻlash", "Paying by card", 0.2, -0.75, 0.62),
  chunk("Boʻlib toʻlash", "Paying in instalments", 0.4, -0.85, 0.35),
  chunk("Toʻlov oʻtmadi, nima qilish kerak", "What to do when a payment fails", 0.05, -0.6, 0.8),
  chunk("Chekni qayta olish", "Getting a receipt again", 0.42, -0.6, 0.68),
  chunk("Parolni tiklash", "Resetting a password", -0.85, -0.42, 0.3),
  chunk("Telefon raqamini almashtirish", "Changing the phone number", -0.92, -0.2, 0.34),
  chunk("Ikki bosqichli kirish", "Two-step sign-in", -0.86, -0.5, 0.05),
  chunk("Hisobni oʻchirish", "Deleting an account", -0.95, -0.1, 0.08),
];

export const QUESTIONS: Chunk[] = [
  chunk("Buyurtmani qancha vaqtda qaytarsa boʻladi?", "How long do I have to return an order?", 0.93, 0.24, 0.28),
  chunk("Kuryer qachon keladi?", "When will the courier arrive?", -0.24, 0.4, 0.88),
  chunk("Kartamdan pul yechilmadi", "My card was not charged", 0.14, -0.68, 0.72),
];

/** Every chunk, closest first. */
export function rank(question: Vector, chunks: Chunk[] = CHUNKS) {
  return chunks
    .map((it, index) => ({ index, score: cosine(question, it.vector) }))
    .sort((a, b) => b.score - a.score);
}
