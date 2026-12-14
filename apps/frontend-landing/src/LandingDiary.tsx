import { useId, useRef, useState } from 'react'
import { Diary } from './diary/Diary'
import { useDiaryEntries } from './diary/useDiaryEntries'
import './LandingDiary.css'

function DiaryConsultationTip({ formOpen, onBook }: { formOpen: boolean; onBook: () => void }) {
  const titleId = useId()

  return (
    <section className="diary-demo__card landing-diary__tip" aria-labelledby={titleId}>
      <h4 className="diary-demo__card-title" id={titleId}>
        Пример разбора на встрече
      </h4>
      <p>
        Что помешало поесть до 15:40? Обсудим, какой вариант первого приёма пищи впишется в ваш
        рабочий день, и выберем одно изменение на неделю.
      </p>
      {formOpen && (
        <button
          className="button button--secondary"
          type="button"
          aria-haspopup="dialog"
          onClick={onBook}
        >
          Записаться на консультацию
        </button>
      )}
    </section>
  )
}

export function LandingDiary({ onBook }: { onBook: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const journal = useDiaryEntries()

  return (
    <div className="landing-diary">
      <Diary
        id="diary-demo"
        headingAs="h3"
        description="Попробуйте заполнить дневник, который участники «Системы веса» ведут на первом этапе."
        collapsible
        journal={journal}
        actions={
          <div className="landing-diary__actions">
            <a className="text-link" href={`${import.meta.env.BASE_URL}diary/`}>
              Открыть на отдельной странице
            </a>
            <button
              className="text-link"
              type="button"
              aria-haspopup="dialog"
              onClick={() => {
                dialog.current?.showModal()
                setDialogOpen(true)
              }}
            >
              Открыть в окне
            </button>
          </div>
        }
        sidebar={(formOpen) => <DiaryConsultationTip formOpen={formOpen} onBook={onBook} />}
      />
      <dialog
        className="landing-diary__dialog"
        ref={dialog}
        aria-label="Дневник питания"
        onClose={() => setDialogOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close()
        }}
      >
        <div className="landing-diary__dialog-content">
          <button
            className="landing-diary__close"
            type="button"
            aria-label="Закрыть дневник"
            onClick={() => dialog.current?.close()}
          >
            <span aria-hidden="true">×</span>
          </button>
          {dialogOpen && <Diary journal={journal} />}
        </div>
      </dialog>
    </div>
  )
}
