import { useRef, useState } from 'react'
import { isPracticeRecipe, type Ingredient, type Step } from '../data/recipes'
import { Icon } from '../components/Icon'
import { Button, Feedback, HerWords, LangToggle, SectionLabel, Sheet, SuggestionChip, TopBar, UnsureNotice } from '../components/ui'
import { useStore } from '../lib/store'
import { formatTime } from './Record'

/*
  Round 3 review (guidelines rules 6, 7, 13): her exact words, a "Corregir" on
  every line (only she can change them, the original is kept), suggestions under
  their own line, and who will see it before she saves.
*/

type Kind = 'ingredient' | 'step'

function initials(name: string) {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

function WillSee({ names, onChange }: { names: string[]; onChange?: () => void }) {
  const { t } = useStore()
  return (
    <section className="rounded-card border border-line bg-paper p-4 shadow-card" aria-label={t.willSee}>
      <SectionLabel>{t.willSee}</SectionLabel>
      <div className="mt-3 flex items-center gap-3">
        <div className="flex -space-x-2" aria-hidden="true">
          {names.map((n, i) => (
            <span
              key={n}
              className={`flex size-10 items-center justify-center rounded-full border-[3px] border-paper text-small font-extrabold text-terracotta-dark ${
                i % 2 ? 'bg-cream-deep' : 'bg-yellow-soft'
              }`}
            >
              {initials(n)}
            </span>
          ))}
        </div>
        <p className="flex-1 text-body font-bold text-ink">{t.joinNames(names)}</p>
        {onChange && (
          <button type="button" onClick={onChange} className="min-h-tap px-1 text-body font-bold text-terracotta-dark underline">
            {t.change}
          </button>
        )}
      </div>
      <p className="mt-2 flex items-center gap-2 text-small text-ink-soft">
        <Icon name="lock" className="size-4 shrink-0" />
        {t.privateNote}
      </p>
    </section>
  )
}

function CorrectButton({ onClick, label }: { onClick: () => void; label: string }) {
  const { t } = useStore()
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${t.correct}: ${label}`}
      className="inline-flex min-h-tap shrink-0 items-center gap-1 rounded-chip px-2 text-body font-bold text-terracotta-dark hover:bg-cream-deep"
    >
      <Icon name="edit" className="size-5" />
      {t.correct}
    </button>
  )
}

function CorrectedTag() {
  const { t } = useStore()
  return (
    <p className="mt-2 inline-flex items-center gap-1.5 rounded-chip bg-green-soft px-3 py-1 text-caption font-bold text-green">
      <Icon name="edit" className="size-3.5 shrink-0" />
      {t.correctedTag}
    </p>
  )
}

export function Review({ id }: { id: string }) {
  const { t, getRecipe, setSuggestion, editWords, saveRecipe, notify, back, home, go, recordingFor } = useStore()
  const recipe = getRecipe(id)
  const audio = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [editing, setEditing] = useState<{ kind: Kind; item: Ingredient | Step } | null>(null)
  const [draft, setDraft] = useState('')
  const [error, setError] = useState(false)
  const [saved, setSaved] = useState(false)

  if (!recipe) {
    return (
      <div className="flex flex-1 flex-col">
        <TopBar onBack={home} />
      </div>
    )
  }

  const url = recordingFor(id)
  const pending = [...recipe.ingredients, ...recipe.steps].filter((i) => i.suggestion?.status === 'pending').length

  /* ---------- 11 · Receta guardada ---------- */
  if (saved) {
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        <header className="flex items-center gap-2 px-5 py-2">
          <h1 className="flex-1 truncate text-lead font-bold">{t.appName}</h1>
          <LangToggle />
        </header>
        <div className="scrollbar-none flex flex-1 flex-col items-center gap-4 overflow-y-auto px-5 pb-6 pt-10 text-center" role="status">
          <Icon name="checkCircle" className="size-20 text-green" />
          <h2 className="font-display text-display font-semibold">{t.finalTitle}</h2>
          <p className="text-body text-ink-soft">{t.finalSub(recipe.dish, recipe.from)}</p>
          <div className="w-full text-left">
            <WillSee names={recipe.sharedWith} />
          </div>
        </div>
        <footer className="border-t border-line bg-cream px-5 pb-6 pt-3">
          <Button size="lg" className="w-full" onClick={home}>
            {t.goHome}
          </Button>
        </footer>
      </div>
    )
  }

  const save = () => {
    if (recipe.draft) {
      saveRecipe(id)
      setSaved(true)
    } else {
      notify('success', t.changesSavedLead, t.changesSaved)
      back()
    }
  }

  const openCorrect = (kind: Kind, item: Ingredient | Step) => {
    setEditing({ kind, item })
    setDraft(item.words)
    setError(false)
  }

  const saveCorrection = () => {
    if (!editing) return
    if (!draft.trim()) return setError(true)
    editWords(id, editing.kind, editing.item.id, draft.trim())
    setEditing(null)
    notify('success', t.correctionSavedLead, t.correctionSaved)
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <TopBar title={t.reviewTitle} onBack={recipe.draft ? home : back} />

      <div className="scrollbar-none flex-1 overflow-y-auto px-5 pb-6">
        <div className="flex items-start gap-3 pt-1">
          <Icon name="checkCircle" className="mt-0.5 size-6 shrink-0 text-green" />
          <p className="text-small text-ink-soft">
            <strong className="block text-body font-extrabold text-ink">{t.reviewLead}</strong>
            {t.reviewLeadSub}
          </p>
        </div>

        {isPracticeRecipe(recipe) && (
          <Feedback kind="info" lead={t.practiceLead} className="mt-4">
            {t.practiceReview}
          </Feedback>
        )}

        <h2 className="mt-5 font-display text-display font-semibold">{recipe.dish}</h2>
        <p className="mt-1 text-small font-bold text-terracotta-dark">
          {t.fromHolder(recipe.from)}
          {recipe.durationSec ? ` · ${formatTime(recipe.durationSec)}` : ''}
        </p>

        {url && (
          <>
            <audio ref={audio} src={url} onEnded={() => setPlaying(false)} onPause={() => setPlaying(false)} />
            <Button
              variant="secondary"
              icon={playing ? 'pause' : 'speaker'}
              className="mt-3 w-full"
              onClick={() => {
                const el = audio.current
                if (!el) return
                if (el.paused) el.play().then(() => setPlaying(true)).catch(() => setPlaying(false))
                else el.pause()
              }}
            >
              {playing ? t.stopVoice : t.listenRecording}
            </Button>
          </>
        )}

        <section className="mt-5 rounded-card border border-line bg-paper px-4 py-3 shadow-card" aria-label={t.ingredients}>
          <SectionLabel>
            {t.ingredients} · {recipe.ingredients.length}
          </SectionLabel>
          <ul className="mt-2 divide-y divide-line">
            {recipe.ingredients.map((ing) => (
              <li key={ing.id} className="py-2">
                <div className="flex items-center gap-2">
                  <p className="flex-1 text-body text-ink">
                    <span aria-hidden="true">• </span>
                    {ing.words}
                  </p>
                  <CorrectButton label={ing.words} onClick={() => openCorrect('ingredient', ing)} />
                </div>
                {ing.original && <CorrectedTag />}
                {ing.suggestion && (
                  <SuggestionChip suggestion={ing.suggestion} onChange={(s) => setSuggestion(id, 'ingredient', ing.id, s)} />
                )}
                {ing.unsure && <UnsureNotice holder={recipe.from} />}
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-5 rounded-card border border-line bg-paper px-4 py-3 shadow-card" aria-label={t.steps}>
          <SectionLabel>
            {t.steps} · {recipe.steps.length}
          </SectionLabel>
          <ol className="mt-2 divide-y divide-line">
            {recipe.steps.map((step, idx) => (
              <li key={step.id} className="py-2">
                <div className="flex items-center gap-2">
                  <p className="flex-1 text-caption font-extrabold uppercase tracking-wide text-green">
                    {t.step} {idx + 1}
                  </p>
                  <CorrectButton label={`${t.step} ${idx + 1}`} onClick={() => openCorrect('step', step)} />
                </div>
                <HerWords>{step.words}</HerWords>
                {step.original && <CorrectedTag />}
                {step.suggestion && (
                  <SuggestionChip suggestion={step.suggestion} onChange={(s) => setSuggestion(id, 'step', step.id, s)} />
                )}
                {step.unsure && <UnsureNotice holder={recipe.from} />}
              </li>
            ))}
          </ol>
        </section>

        <div className="mt-5">
          <WillSee names={recipe.sharedWith} onChange={() => go({ name: 'family' })} />
        </div>
      </div>

      <footer className="border-t border-line bg-cream px-5 pb-6 pt-3">
        {pending > 0 && (
          <p className="mb-2 flex items-start gap-2 text-caption text-ink-soft">
            <Icon name="info" className="size-5 shrink-0" />
            <span>
              <strong className="font-extrabold text-ink">{t.pendingCount(pending)}.</strong> {t.pendingNote}
            </span>
          </p>
        )}
        <Button size="lg" icon="check" className="w-full" onClick={save}>
          {recipe.draft ? t.saveRecipe : t.saveChanges}
        </Button>
      </footer>

      {editing && (
        <Sheet title={t.correct} onClose={() => setEditing(null)}>
          <div className="rounded-chip bg-yellow-soft px-4 py-3">
            <SectionLabel>{t.youSaid}</SectionLabel>
            <p className="mt-1 text-body text-ink">“{editing.item.original ?? editing.item.words}”</p>
          </div>
          <label htmlFor="correct-input" className="mt-4 block text-small font-bold text-ink">
            {t.correctLabel}
          </label>
          <textarea
            id="correct-input"
            value={draft}
            rows={2}
            autoFocus
            onChange={(e) => {
              setDraft(e.target.value)
              setError(false)
            }}
            className="mt-1 w-full rounded-chip border-2 border-green bg-paper p-3 text-body text-ink"
          />
          {error && (
            <Feedback kind="error" lead={t.emptyLineLead} className="mt-2">
              {t.emptyLine}
            </Feedback>
          )}
          <Button
            size="lg"
            variant="secondary"
            icon="mic"
            className="mt-4 w-full"
            onClick={() => notify('info', t.reRecordLead, t.reRecordNote)}
          >
            {t.reRecord}
          </Button>
          <Button size="lg" className="mt-3 w-full" onClick={saveCorrection}>
            {t.saveCorrection}
          </Button>
          <p className="mt-3 text-center text-small text-ink-soft">{t.originalKept}</p>
        </Sheet>
      )}
    </div>
  )
}
