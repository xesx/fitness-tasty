import './Reviews.css'

import { useEffect, useRef, useState } from 'react'

import { reviewExamples } from './content'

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
            <p>
              Истории о том, с каким запросом приходили клиенты, что делали на встречах и что стало
              проще в повседневной жизни.
            </p>
          </div>
          <div className="reviews__toolbar">
            <p className="reviews__notice">Вымышленные примеры для согласования</p>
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
          {reviewExamples.map(({ author, service, arrival, request, approach, outcome }) => (
            <li key={author}>
              <article className="review-card">
                <header className="review-card__header">
                  <div className="review-card__byline">
                    <h3>{author}</h3>
                    <p>{service}</p>
                  </div>
                  <span className="review-card__quote-mark" aria-hidden="true">
                    ”
                  </span>
                </header>
                <dl className="review-card__details">
                  <div>
                    <dt>С каким запросом {arrival}</dt>
                    <dd>{request}</dd>
                  </div>
                  <div>
                    <dt>Что делали на встречах</dt>
                    <dd>{approach}</dd>
                  </div>
                  <div className="review-card__outcome">
                    <dt>Что стало проще</dt>
                    <dd>{outcome}</dd>
                  </div>
                </dl>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
