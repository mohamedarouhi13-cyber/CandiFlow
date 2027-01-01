import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  CheckCircle2,
  AlertCircle,
  X,
  ShieldAlert,
  RefreshCw,
} from 'lucide-react'

const Messages = createContext(null)
export const useFeedback = () => useContext(Messages)

export function Feedback({ children }) {
  const [toast, show] = useState(null)
  const [question, ask] = useState(null)
  const dialog = useRef(null)
  function notify(text, kind = 'success') {
    show({ text, kind })
  }
  function confirmAction(text, en = false) {
    return new Promise((resolve) => ask({ text, en, resolve }))
  }
  function finish(answer) {
    dialog.current.close()
    question.resolve(answer)
    ask(null)
  }
  useEffect(() => {
    if (question) dialog.current.showModal()
  }, [question])
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(
      () => show(null),
      toast.kind === 'error' ? 8500 : 4100,
    )
    return () => clearTimeout(timer)
  }, [toast])
  return (
    <Messages.Provider
      value={{ confirmAction, notify, report: (text) => notify(text, 'error') }}
    >
      {children}
      {toast && (
        <div
          className={'notice ' + toast.kind}
          role={toast.kind === 'error' ? 'alert' : 'status'}
        >
          {toast.kind === 'error' ? <AlertCircle /> : <CheckCircle2 />}
          <span>{toast.text}</span>
          <button aria-label="Fermer / Close" onClick={() => show(null)}>
            <X />
          </button>
        </div>
      )}
      <dialog
        className="question"
        ref={dialog}
        aria-labelledby="confirm-title"
        onCancel={(e) => {
          e.preventDefault()
          finish(false)
        }}
      >
        {question && (
          <>
            <ShieldAlert />
            <h2 id="confirm-title">{question.text}</h2>
            <p>
              {question.en
                ? 'This action cannot be undone.'
                : 'Cette action est irréversible.'}
            </p>
            <div className="flex">
              <button autoFocus onClick={() => finish(false)}>
                {question.en ? 'Cancel' : 'Annuler'}
              </button>
              <button className="danger" onClick={() => finish(true)}>
                {question.en ? 'Confirm' : 'Confirmer'}
              </button>
            </div>
          </>
        )}
      </dialog>
    </Messages.Provider>
  )
}

export function Loading({ error }) {
  return (
    <div className="boot" role="status">
      <h2>CandiFlow</h2>
      {error ? (
        <>
          <p>{error}</p>
          <button className="primary" onClick={() => location.reload()}>
            <RefreshCw /> Réessayer / Retry
          </button>
        </>
      ) : (
        <div className="shimmer" aria-label="Chargement">
          <div />
          <div />
          <div />
          <div />
          <div />
        </div>
      )}
    </div>
  )
}

export class Boundary extends React.Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? (
      <Loading error="Affichage interrompu. Rechargez la page pour réessayer. / Unable to display this view. Please reload." />
    ) : (
      this.props.children
    )
  }
}
