import { useEffect, useState } from 'react'
import { Button, Feedback, Sheet } from '../components/ui'
import { FAMILY_NAME, type Recipe } from '../data/recipes'
import { drawRecipeCard } from '../lib/shareCard'
import { useStore } from '../lib/store'

/*
  Share a recipe card to Instagram, WhatsApp, Facebook, etc. through the
  phone's own share menu. Nothing posts by itself: she (or whoever shares)
  sees the card and a public-post warning first, then picks where it goes.
*/
export function ShareSheet({ recipe, onClose }: { recipe: Recipe; onClose: () => void }) {
  const { t, notify } = useStore()
  const [blob, setBlob] = useState<Blob | null>(null)
  const [url, setUrl] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const fileName = `${recipe.id}.png`
  const caption = `${recipe.dish} · ${t.fromHolder(recipe.from)}\n“${recipe.intro}”\n${t.familyCookbook(FAMILY_NAME)}`

  useEffect(() => {
    let objectUrl: string | null = null
    let alive = true
    drawRecipeCard(recipe, {
      from: t.fromHolder(recipe.from),
      ingredients: t.ingredients,
      more: t.moreIngredients,
      footer: t.familyCookbook(FAMILY_NAME),
      samplePhoto: t.samplePhoto,
    }).then((b) => {
      if (!alive) return
      objectUrl = URL.createObjectURL(b)
      setBlob(b)
      setUrl(objectUrl)
    })
    return () => {
      alive = false
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [recipe, t])

  const download = () => {
    if (!url) return
    const a = document.createElement('a')
    a.href = url
    a.download = fileName
    a.click()
    navigator.clipboard?.writeText(caption).catch(() => undefined)
    notify('success', t.cardSavedLead, t.cardSaved)
  }

  const share = async () => {
    if (!blob) return
    const file = new File([blob], fileName, { type: 'image/png' })
    const data = { files: [file], title: recipe.dish, text: caption }
    if (!navigator.canShare?.(data)) return download()
    setBusy(true)
    try {
      await navigator.share(data)
      notify('success', t.sharedLead, t.shared)
      onClose()
    } catch (e) {
      if ((e as DOMException).name !== 'AbortError') download()
    } finally {
      setBusy(false)
    }
  }

  return (
    <Sheet title={t.shareTitle} onClose={onClose}>
      <div className="mx-auto w-3/4 overflow-hidden rounded-chip border border-line bg-paper shadow-card">
        {url ? (
          <img src={url} alt={t.cardAlt(recipe.dish)} className="block w-full" />
        ) : (
          <div className="flex aspect-[4/5] items-center justify-center text-small text-ink-soft">{t.makingCard}</div>
        )}
      </div>

      <Feedback kind="warning" lead={t.sharePublicLead} className="mt-4">
        {t.sharePublic(recipe.from)}
      </Feedback>

      <div className="mt-4 flex flex-col gap-3">
        <Button variant="green" icon="share" size="lg" className="w-full" disabled={!blob || busy} onClick={share}>
          {t.shareNow}
        </Button>
        <Button variant="secondary" className="w-full" disabled={!blob} onClick={download}>
          {t.saveImage}
        </Button>
      </div>
    </Sheet>
  )
}
