import './Reviews.css'

import { useEffect, useRef, useState } from 'react'

import { reviews } from './content'

export function ReviewsSection() {
  const trackRef = useRef<HTMLUListElement>(null)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)

  useEffect(() => {
    const track = trackRef.current

    if (!track) {
      return
    }

    const updateControls = () => {
      setAtStart(track.scrollLeft <= 1)
      setAtEnd(track.scrollWidth - track.clientWidth - track.scrollLeft <= 1)
    }

    updateControls()
    track.addEventListener('scroll', updateControls, { passive: true })
    const observer = new ResizeObserver(updateControls)
    observer.observe(track)

    return () => {
      track.removeEventListener('scroll', updateControls)
      observer.disconnect()
    }
  }, [])

  function moveByOneCard(direction: -1 | 1) {
    if (direction === -1 ? atStart : atEnd) {
      return
    }

    const track = trackRef.current

    if (!track || track.children.length < 2) {
      return
    }

    const firstLeft = track.children[0].getBoundingClientRect().left
    const secondLeft = track.children[1].getBoundingClientRect().left
    track.scrollBy({ left: direction * (secondLeft - firstLeft) })
  }

  return (
    <section className="reviews" id="reviews" aria-labelledby="reviews-title">
      <div className="container reviews__inner">
        <header className="reviews__header">
          <div className="reviews__heading">
            <h2 className="section-heading" id="reviews-title">
              Отзывы о работе
            </h2>
            <p>Из сообщений клиентов Анне о питании, тренировках и жизни после сопровождения.</p>
          </div>
          <div className="reviews__controls" role="group" aria-label="Листать отзывы">
            <button
              className="button button--secondary"
              type="button"
              aria-label="Предыдущий отзыв"
              aria-controls="reviews-track"
              aria-disabled={atStart}
              onClick={() => moveByOneCard(-1)}
            >
              <span aria-hidden="true">←</span>
            </button>
            <button
              className="button button--secondary"
              type="button"
              aria-label="Следующий отзыв"
              aria-controls="reviews-track"
              aria-disabled={atEnd}
              onClick={() => moveByOneCard(1)}
            >
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </header>
        <ul
          className="reviews__list"
          id="reviews-track"
          ref={trackRef}
          tabIndex={0}
          role="list"
          aria-labelledby="reviews-title"
        >
          {reviews.map(({ title, quote }) => (
            <li key={title}>
              <article className="review-card">
                <header className="review-card__header">
                  <h3>{title}</h3>
                  <span className="review-card__quote-mark" aria-hidden="true">
                    ”
                  </span>
                </header>
                <blockquote>{quote}</blockquote>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
