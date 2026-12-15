import { useCallback, useEffect, useRef, useState } from 'react'
import { recordedDraft } from '../data/recipes'
import { Icon, type IconName } from '../components/Icon'
import { Button, Feedback, LangToggle, Sheet, TopBar } from '../components/ui'
import { useStore } from '../lib/store'

/*
  Round 3 recording flow (Figma page "12.1 · Round 3 Prototype", guidelines rule 13):
  who → tips → recording ⇄ paused → (Terminar sheet) → saved → Review.
  Pause and finish never look alike, saving is always visible, and no screen
  moves on by itself.
*/

type Phase = 'who' | 'tips' | 'recording' | 'paused' | 'saved'
const BARS = 22

/** Scripted "live captions" for the prototype: what the app hears over time. */
const HEARD = [
  'Bueno, primero picas el tocino en cuadritos…',
  '…y lo fríes hasta que esté doradito, crujientito.',
  'Le echas el chorizo y lo desbaratas con la cuchara.',
  'Ahí mismo la cebolla, el tomate y el chile, todo picadito.',
  'Cuando la cebolla se vea transparente, le echas los frijoles con su caldo.',
  'Una pizquita de comino y lo dejas hervir despacito.',
  'Al último el cilantro y la sal al gusto.',
]
const SECONDS_PER_LINE = 4

export function formatTime(sec: number) {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

export function Record() {
  const { t, createDraft, replace, home } = useStore()
  const [phase, setPhase] = useState<Phase>('who')
  const [helper, setHelper] = useState(false)
  const [holder, setHolder] = useState(recordedDraft.from)
  const [practice, setPractice] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [levels, setLevels] = useState<number[]>(() => Array(BARS).fill(0.1))
  const [confirming, setConfirming] = useState(false)
  const [draftId, setDraftId] = useState<string | null>(null)

  const recorder = useRef<MediaRecorder | null>(null)
  const chunks = useRef<Blob[]>([])
  const stream = useRef<MediaStream | null>(null)
  const audioCtx = useRef<AudioContext | null>(null)
  const analyser = useRef<AnalyserNode | null>(null)
  const raf = useRef<number>(0)
  const timer = useRef<number>(0)

  const stopTicking = useCallback(() => {
    cancelAnimationFrame(raf.current)
    window.clearInterval(timer.current)
  }, [])

  const releaseMic = useCallback(() => {
    stream.current?.getTracks().forEach((tr) => tr.stop())
    stream.current = null
    audioCtx.current?.close().catch(() => {})
    audioCtx.current = null
    analyser.current = null
  }, [])

  useEffect(
    () => () => {
      stopTicking()
      releaseMic()
      if (recorder.current && recorder.current.state !== 'inactive') {
        recorder.current.onstop = null
        recorder.current.stop()
      }
    },
    [stopTicking, releaseMic],
  )

  const animate = useCallback(() => {
    const a = analyser.current
    if (a) {
      const data = new Uint8Array(a.frequencyBinCount)
      a.getByteFrequencyData(data)
      const step = Math.floor(data.length / BARS / 1.5) || 1
      setLevels(Array.from({ length: BARS }, (_, i) => Math.max(0.1, data[i * step] / 255)))
    } else {
      // Practice mode: a gentle, speech-like wobble
      const now = performance.now() / 1000
      setLevels(
        Array.from({ length: BARS }, (_, i) =>
          Math.max(0.12, 0.4 + 0.3 * Math.sin(now * 5 + i * 0.6) * Math.sin(now * 1.3 + i) + Math.random() * 0.15),
        ),
      )
    }
    raf.current = requestAnimationFrame(animate)
  }, [])

  const tick = useCallback(() => {
    window.clearInterval(timer.current)
    timer.current = window.setInterval(() => setSeconds((s) => s + 1), 1000)
    cancelAnimationFrame(raf.current)
    raf.current = requestAnimationFrame(animate)
  }, [animate])

  const start = async () => {
    chunks.current = []
    try {
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
        throw new Error('unsupported')
      }
      const s = await navigator.mediaDevices.getUserMedia({ audio: true })
      stream.current = s
      const rec = new MediaRecorder(s)
      rec.ondataavailable = (e) => e.data.size > 0 && chunks.current.push(e.data)
      rec.start(1000) // a chunk every second: "se guarda solo"
      recorder.current = rec
      const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (Ctx) {
        const ctx = new Ctx()
        const an = ctx.createAnalyser()
        an.fftSize = 256
        ctx.createMediaStreamSource(s).connect(an)
        audioCtx.current = ctx
        analyser.current = an
      }
      setPractice(false)
    } catch {
      // Permission denied or no mic: the flow still runs as a practice recording.
      recorder.current = null
      setPractice(true)
    }
    setSeconds(0)
    setPhase('recording')
    tick()
  }

  const pause = () => {
    stopTicking()
    setLevels(Array(BARS).fill(0.1))
    if (recorder.current?.state === 'recording') recorder.current.pause()
    setPhase('paused')
  }

  const resume = () => {
    if (recorder.current?.state === 'paused') recorder.current.resume()
    setPhase('recording')
    tick()
  }

  const finish = () => {
    setConfirming(false)
    stopTicking()
    const from = helper ? holder : recordedDraft.from
    const done = (url?: string) => {
      releaseMic()
      setDraftId(createDraft({ recordingUrl: url, from, durationSec: seconds }))
      setPhase('saved')
    }
    const rec = recorder.current
    if (rec && rec.state !== 'inactive') {
      rec.onstop = () => {
        const blob = new Blob(chunks.current, { type: rec.mimeType || 'audio/webm' })
        done(blob.size ? URL.createObjectURL(blob) : undefined)
      }
      rec.stop()
    } else {
      done()
    }
  }

  const dish = recordedDraft.dish
  const from = helper ? holder.trim() || recordedDraft.from : recordedDraft.from

  /* ---------- 2 · ¿Quién va a grabar? ---------- */
  if (phase === 'who') {
    const Option = ({ icon, title, sub, onPick }: { icon: IconName; title: string; sub: string; onPick: () => void }) => (
      <button
        type="button"
        onClick={onPick}
        className="flex w-full items-center gap-4 rounded-card border border-line bg-paper p-5 text-left shadow-card transition-colors hover:bg-cream-deep"
      >
        <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-yellow-soft text-terracotta">
          <Icon name={icon} className="size-7" />
        </span>
        <span className="flex-1">
          <span className="block font-display text-title font-semibold text-ink">{title}</span>
          <span className="mt-1 block text-body text-ink-soft">{sub}</span>
        </span>
        <Icon name="next" className="size-6 shrink-0 text-ink-soft" />
      </button>
    )
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        <TopBar title={t.recordRecipe} onBack={home} />
        <div className="scrollbar-none flex flex-1 flex-col gap-4 overflow-y-auto px-5 pb-6 pt-2">
          <h2 className="font-display text-display font-semibold">{t.whoHeading}</h2>
          <p className="text-body text-ink-soft">{t.whoSub}</p>
          <Option
            icon="mic"
            title={t.whoMe}
            sub={t.whoMeSub}
            onPick={() => {
              setHelper(false)
              setPhase('tips')
            }}
          />
          <Option
            icon="heart"
            title={t.whoHelp}
            sub={t.whoHelpSub}
            onPick={() => {
              setHelper(true)
              setPhase('tips')
            }}
          />
          <div>
            <label htmlFor="helper-name" className="text-small font-bold text-ink">
              {t.whoHelpName}
            </label>
            <input
              id="helper-name"
              value={holder}
              onChange={(e) => setHolder(e.target.value)}
              className="mt-1 min-h-tap w-full rounded-chip border-2 border-line bg-paper px-4 py-3 text-body text-ink focus:border-green"
            />
          </div>
        </div>
      </div>
    )
  }

  /* ---------- 3 · Antes de empezar ---------- */
  if (phase === 'tips') {
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        <TopBar title={t.recordRecipe} onBack={() => setPhase('who')} />
        <div className="scrollbar-none flex flex-1 flex-col gap-5 overflow-y-auto px-5 pb-6 pt-2">
          <h2 className="font-display text-display font-semibold">{t.tipsTitle}</h2>
          <p className="text-body text-ink-soft">{t.tipsIntro}</p>
          <Feedback kind="info" lead={t.practiceLead}>
            {t.practiceBefore(recordedDraft.dish)}
          </Feedback>
          <ol className="flex flex-col gap-4 rounded-card border border-line bg-paper p-5 shadow-card">
            {[t.tip1, t.tip2, t.tip3].map((tip, i) => (
              <li key={i} className="flex gap-3">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-yellow-soft text-small font-extrabold text-terracotta-dark">
                  {i + 1}
                </span>
                <span className="text-body text-ink">{tip}</span>
              </li>
            ))}
          </ol>
          <Feedback kind="success" lead={t.tipsSavedLead}>
            {t.tipsSaved}
          </Feedback>
        </div>
        <footer className="border-t border-line bg-cream px-5 pb-6 pt-3">
          <Button size="lg" icon="mic" className="w-full" onClick={start}>
            {t.startRecording}
          </Button>
        </footer>
      </div>
    )
  }

  /* ---------- 7 · Su receta está guardada ---------- */
  if (phase === 'saved') {
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        <header className="flex items-center gap-2 px-5 py-2">
          <h1 className="flex-1 truncate text-lead font-bold">{dish}</h1>
          <LangToggle />
        </header>
        <div className="scrollbar-none flex flex-1 flex-col items-center gap-4 overflow-y-auto px-5 pb-6 pt-8 text-center" role="status">
          <Icon name="checkCircle" className="size-20 text-green" />
          <h2 className="font-display text-display font-semibold">{t.savedTitle}</h2>
          <p className="text-body text-ink-soft">{t.savedSub(formatTime(seconds), dish)}</p>
          <div className="mt-2 w-full rounded-card border border-line bg-paper p-4 text-left shadow-card">
            <p className="text-caption font-extrabold uppercase tracking-wider text-terracotta-dark">{t.writingLabel}</p>
            <p className="mt-3 flex items-center gap-3 text-body">
              <Icon name="checkCircle" className="size-6 shrink-0 text-green" />
              {t.writingIngredients}
            </p>
            <p className="mt-2 flex items-center gap-3 text-body">
              <Icon name="dots" className="size-6 shrink-0 text-terracotta" />
              {t.writingSteps}
            </p>
            <p className="mt-3 text-small text-ink-soft">{t.writingNote}</p>
          </div>
        </div>
        <footer className="border-t border-line bg-cream px-5 pb-6 pt-3">
          <Button size="lg" className="w-full" onClick={() => draftId && replace({ name: 'review', id: draftId })}>
            {t.seeWritten}
          </Button>
        </footer>
      </div>
    )
  }

  /* ---------- 4 · Grabando / 5 · En pausa ---------- */
  const recording = phase === 'recording'
  const time = formatTime(seconds)
  const heardCount = Math.min(HEARD.length, Math.floor(seconds / SECONDS_PER_LINE))
  const heard = HEARD.slice(Math.max(0, heardCount - 2), heardCount)

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex items-center gap-2 px-5 py-2">
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="inline-flex min-h-tap items-center gap-1.5 rounded-full border-2 border-ink-soft/50 bg-paper pl-3 pr-4 text-body font-bold text-ink hover:bg-cream-deep"
        >
          <Icon name="check" className="size-5" />
          {t.finishPill}
        </button>
        <span className="flex-1" />
        <LangToggle />
      </header>

      <div className="scrollbar-none flex flex-1 flex-col items-center overflow-y-auto px-5 pt-3 text-center">
        <p className="text-small text-ink-soft">
          {dish} · {from}
        </p>

        <p
          className={`mt-3 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-caption font-extrabold uppercase tracking-wider ${
            recording ? 'bg-terracotta text-paper' : 'bg-cream-deep text-ink'
          }`}
          aria-live="polite"
        >
          {recording ? (
            <span className="size-2.5 animate-pulse rounded-full bg-paper" aria-hidden="true" />
          ) : (
            <Icon name="pause" className="size-4" />
          )}
          {recording ? t.statusRecording : t.statusPaused}
        </p>

        <div
          className={`mt-2 font-display text-timer font-semibold tabular-nums ${recording ? 'text-ink' : 'text-ink-soft'}`}
          aria-live="off"
        >
          {time}
        </div>

        <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-yellow-soft px-3 py-1 text-small font-bold text-ink">
          <Icon name="check" className="size-4 text-green" />
          {recording ? t.savedChip(time) : t.savedPausedChip(time)}
        </p>

        <div className="mt-4 flex h-14 w-full items-center justify-center gap-1.5" aria-hidden="true">
          {recording
            ? levels.map((l, i) => (
                <span
                  key={i}
                  className="w-1.5 rounded-full bg-terracotta transition-[height] duration-75"
                  style={{ height: `${Math.round(l * 100)}%` }}
                />
              ))
            : Array.from({ length: 24 }, (_, i) => <span key={i} className="size-1.5 rounded-full bg-line" />)}
        </div>

        <section className="mt-4 w-full rounded-card bg-yellow-soft p-4 text-left" aria-live="polite">
          <p className="text-caption font-extrabold uppercase tracking-wider text-terracotta-dark">{t.heardLabel}</p>
          {heard.length === 0 ? (
            <p className="mt-2 text-body text-ink-soft">{t.heardEmpty}</p>
          ) : (
            heard.map((line) => (
              <p key={line} className="mt-2 text-body text-ink">
                “{line}”
              </p>
            ))
          )}
        </section>

        {practice && <p className="mt-3 text-caption font-bold text-ink-soft">{t.practiceMode}</p>}

        <p className="mt-3 text-small text-ink-soft">{recording ? t.hintRecording : t.hintPaused}</p>

        <div className="mt-auto flex flex-col items-center gap-2 pb-7 pt-4">
          <button
            type="button"
            onClick={recording ? pause : resume}
            className={`flex size-28 items-center justify-center rounded-full shadow-card transition-colors ${
              recording
                ? 'border-4 border-terracotta bg-paper text-terracotta hover:bg-terracotta-soft'
                : 'bg-terracotta text-paper hover:bg-terracotta-dark'
            }`}
            aria-label={recording ? t.pause : t.resume}
          >
            <Icon name={recording ? 'pause' : 'mic'} className="size-11" />
          </button>
          <span className={`text-lead font-bold ${recording ? 'text-terracotta' : 'text-ink'}`} aria-hidden="true">
            {recording ? t.pause : t.resume}
          </span>
        </div>
      </div>

      {confirming && (
        <Sheet title={t.finishTitle} onClose={() => setConfirming(false)}>
          <p className="flex items-center gap-2 text-body font-bold text-ink">
            <Icon name="checkCircle" className="size-6 shrink-0 text-green" />
            {t.finishSaved(time)}
          </p>
          <p className="mt-3 text-body text-ink-soft">{t.finishBody}</p>
          <Button size="lg" className="mt-5 w-full" onClick={() => setConfirming(false)}>
            {t.finishKeep}
          </Button>
          <Button size="lg" variant="secondary" className="mt-3 w-full" onClick={finish}>
            {t.finishYes}
          </Button>
        </Sheet>
      )}
    </div>
  )
}
