import { diplomas, publications, qualifications } from './content'
import './About.css'

const [teacherProfile, ...interviews] = publications
const primaryQualifications = qualifications.slice(0, 3)
const additionalQualifications = qualifications.slice(3)

export function About() {
  return (
    <section id="about" className="profile" aria-labelledby="about-title">
      <div className="container profile__layout">
        <div className="profile__content">
          <div className="profile__intro">
            <h2 className="section-heading" id="about-title">
              Об Анне Алехиной
            </h2>
            <p>
              Врач-эндокринолог, диетолог, терапевт, специалист по психологии пищевого поведения.
              <span className="profile__intro-description">
                {' '}
                Соединяю доказательную медицину с бережным отношением к привычкам и ритму жизни.
              </span>
            </p>
          </div>

          <ul className="profile__qualifications" role="list">
            {primaryQualifications.map((qualification) => (
              <li key={qualification}>
                <span className="profile__qualification-mark" aria-hidden="true">
                  ✓
                </span>
                {qualification}
              </li>
            ))}
          </ul>

          <div className="profile__actions">
            <a className="text-link" href={teacherProfile[2]} target="_blank" rel="noreferrer">
              Профиль преподавателя в МУИР <span aria-hidden="true">↗</span>
            </a>
            <details className="profile__detail" id="diplomas">
              <summary className="text-link">
                <span>Полный список дипломов и сертификатов</span>
              </summary>
              <ul className="profile__additional-qualifications">
                {additionalQualifications.map((qualification) => (
                  <li key={qualification}>{qualification}</li>
                ))}
              </ul>
              <ul className="profile__diplomas" role="list">
                {diplomas.map((diploma, index) => (
                  <li key={diploma.url}>
                    <a href={diploma.url} target="_blank" rel="noreferrer">
                      <img
                        src={`${import.meta.env.BASE_URL}images/${diploma.image}`}
                        width="360"
                        height="255"
                        alt={`Открыть диплом или сертификат № ${index + 1}`}
                        loading="lazy"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </details>
            <details className="profile__detail">
              <summary className="text-link">
                <span>Публикации и интервью</span>
              </summary>
              <ul className="profile__publications" role="list">
                {interviews.map(([name, subject, url]) => (
                  <li key={url}>
                    <a className="text-link" href={url} target="_blank" rel="noreferrer">
                      {name} <span aria-hidden="true">↗</span>
                    </a>
                    <span>{subject}</span>
                  </li>
                ))}
              </ul>
            </details>
          </div>
        </div>

        <div className="profile__examples">
          <img
            className="profile__photo"
            src={`${import.meta.env.BASE_URL}images/table.webp`}
            width="850"
            height="1134"
            alt="Помидоры, хлеб, сыр и ветчина на столе"
            loading="lazy"
          />
          <figure className="profile__diary">
            <figcaption>
              <strong>Пример дневника питания</strong>
              <span>Вымышленные данные</span>
            </figcaption>
            <p>
              08:30 — омлет с томатами, цельнозерновой хлеб, кофе. Голод 6/10, насыщение комфортное.
              13:15 — запечённая рыба, киноа, салат с оливковым маслом.
            </p>
          </figure>
        </div>
      </div>
    </section>
  )
}
