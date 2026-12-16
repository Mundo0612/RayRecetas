/** Dish photos (AI-generated samples) live in public/recipe-photos/<slug>.jpg. */
const photographedDishes = new Set(['fideo', 'picadillo', 'arroz-rojo', 'caldo-de-res', 'barbacoa-de-pavo', 'frijoles-a-la-charra'])

export function dishPhotoUrl(dish: string): string | null {
  const slug = dish.toLowerCase().trim().replace(/\s+/g, '-')
  return photographedDishes.has(slug) ? `/recipe-photos/${slug}.jpg` : null
}
