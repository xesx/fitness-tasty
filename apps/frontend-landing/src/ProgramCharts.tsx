import { programStages } from './content'
import './ProgramCharts.css'

export default function ProgramCharts() {
  return (
    <div className="program-figures">
      <figure className="program-figure" aria-labelledby="weight-figure-title">
        <h3 id="weight-figure-title">Почему вес может вернуться</h3>
        <div className="weight-plot" aria-hidden="true">
          <span className="plot-axis">Вес</span>
          <div className="weight-plot__grid">
            <div className="weight-plot__line" />
            <span className="weight-plot__loss">Снижение</span>
            <span className="weight-plot__regain">Возврат</span>
          </div>
          <span className="plot-axis weight-plot__time">Время →</span>
        </div>
        <figcaption>
          Условный сценарий, в котором вес снижается и снова растёт после возврата к прежним
          привычкам.
        </figcaption>
      </figure>

      <figure className="program-figure" aria-labelledby="meetings-figure-title">
        <h3 id="meetings-figure-title">Интервалы между встречами</h3>
        <div className="meeting-plot">
          {programStages.map(({ meetingInterval }) => {
            const { stage, label, from, to } = meetingInterval

            return (
              <div className="meeting-plot__row" key={stage}>
                <div className="meeting-plot__label">
                  <span>{stage}</span>
                  <strong>{label}</strong>
                </div>
                <div className="meeting-plot__track" aria-hidden="true">
                  <span className="meeting-plot__bar" style={{ width: `${from * 100}%` }} />
                  {to > from && (
                    <span
                      className="meeting-plot__range"
                      style={{ left: `${from * 100}%`, width: `${(to - from) * 100}%` }}
                    />
                  )}
                </div>
              </div>
            )
          })}
          <div className="plot-axis meeting-plot__axis" aria-hidden="true">
            <span>0</span>
            <span>6 месяцев</span>
          </div>
        </div>
        <figcaption>
          Длина полосы показывает интервал между встречами. Штриховка отмечает диапазон на этапе
          стабилизации.
        </figcaption>
      </figure>
    </div>
  )
}
