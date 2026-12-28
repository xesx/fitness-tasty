export const navigation = [
  ['Консультация', '#formats'],
  ['Программа «Система веса»', '#system'],
  ['Об Анне', '#about'],
  ['Контакты', '#contacts'],
]

export const contact = {
  telegram: 'https://t.me/Alehina_dietolog',
  max: 'https://max.ru/u/f9LHodD0cOLYuBd6NccgBHGziWXa_eWxf0Ax1O3RrNAFcEbBG1Xj2HGB5XI',
  telegramChannel: 'https://t.me/dietolog_alehina',
  maxChannel: 'https://max.ru/join/UUATY1vBaS9OQc7HmDCma6pR0BCyjf1EJcwJtZfhH3Y',
  youtube: 'https://www.youtube.com/@Doctor_alehina',
  email: import.meta.env.VITE_LANDING_CONTACT_EMAIL,
}

type Service = {
  kind: 'consultation' | 'program'
  title: string
  format: string
  intro: string
  points: string[]
  price?: string
  priceNote: string
}

const consultationTitle = 'Индивидуальная консультация'
const programTitle = 'Программа «Система веса»'
const consultationAmount = 7_000
const activeStageMonthlyAmount = 24_000
const activeStagePackageAmount = 60_000
const activeStagePackageMonths = 3
const formatRubles = (amount: number) => `${amount.toLocaleString('ru-RU')}\u00a0₽`

export const consultationPrice = formatRubles(consultationAmount)
export const consultationDurationMinutes = 60
export const activeStageMonthlyPrice = formatRubles(activeStageMonthlyAmount)
export const activeStageMonthlyConsultations = '4 консультации'
export const activeStagePackagePrice = formatRubles(activeStagePackageAmount)
export const activeStagePackageSavings = formatRubles(
  activeStageMonthlyAmount * activeStagePackageMonths - activeStagePackageAmount,
)
export const activeStageFirstMonthBalance = formatRubles(
  activeStageMonthlyAmount - consultationAmount,
)
export const activeStagePackageBalance = formatRubles(activeStagePackageAmount - consultationAmount)

export const services: Service[] = [
  {
    kind: 'consultation',
    title: consultationTitle,
    format: `Онлайн в МТС Линк · до ${consultationDurationMinutes} минут`,
    intro: 'На онлайн-встрече разберём вашу ситуацию и наметим первые шаги по питанию.',
    points: [
      'Разберём историю веса и ваше состояние здоровья.',
      'Обсудим привычный рацион, режим сна и нагрузку.',
      'Наметим первые шаги с учётом вашего образа жизни.',
    ],
    price: consultationPrice,
    priceNote: 'Уточняется при записи',
  },
  {
    kind: 'program',
    title: programTitle,
    format: 'Длительное сопровождение · 3 этапа',
    intro:
      'Регулярные встречи, помощь с изменением привычек и работа над тем, чтобы сохранять вес после активного этапа.',
    points: [
      `${activeStageMonthlyConsultations} в месяц на первом этапе.`,
      '6 месяцев стабилизации, встречи каждые 1–1,5 месяца.',
      '4 контрольные встречи раз в полгода в течение 2 лет.',
    ],
    price: `${activeStageMonthlyPrice} в месяц`,
    priceNote: 'Оплата помесячно',
  },
]

export const qualifications = [
  'Высшее медицинское образование в РНИМУ им. Н. И. Пирогова.',
  'Ординатура по терапии в ГКБ № 13 и по эндокринологии в НМИЦ эндокринологии.',
  'Профессиональная переподготовка по диетологии в НМИЦ эндокринологии.',
  'Подготовка по работе с пищевым поведением в Московском институте психоанализа.',
  'Подготовка по спортивной нутрициологии, персональному тренингу и постуральному фитнесу.',
]

export const diplomas = [
  {
    image: 'diplomas/1.webp',
    url: 'https://static.tildacdn.com/tild3265-3539-4237-b662-373965363331/IMG_1481.jpeg',
  },
  {
    image: 'diplomas/2.webp',
    url: 'https://static.tildacdn.com/tild3265-3763-4166-b162-653965383033/IMG_1482.png',
  },
  {
    image: 'diplomas/3.webp',
    url: 'https://static.tildacdn.com/tild3232-3636-4662-b664-366465323639/E2D02FD8-374E-4E96-8.jpeg',
  },
  {
    image: 'diplomas/4.webp',
    url: 'https://static.tildacdn.com/tild6439-3064-4664-b035-613239393933/B133B10E-38BD-4182-A.jpeg',
  },
  {
    image: 'diplomas/5.webp',
    url: 'https://static.tildacdn.com/tild3332-3634-4432-b032-323266626637/225E8B79-FECC-4EF5-9.jpeg',
  },
  {
    image: 'diplomas/6.webp',
    url: 'https://static.tildacdn.com/tild6133-6366-4163-b665-653266636163/E25CD878-E012-4773-B.jpeg',
  },
  {
    image: 'diplomas/7.webp',
    url: 'https://static.tildacdn.com/tild3261-6130-4834-b230-653463326637/9E1B4720-3E6F-46DE-A.jpeg',
  },
  {
    image: 'diplomas/8.webp',
    url: 'https://static.tildacdn.com/tild3437-6664-4162-a465-633338306365/1248B981-46EB-43C2-8.jpeg',
  },
  {
    image: 'diplomas/9.webp',
    url: 'https://static.tildacdn.com/tild3964-3030-4562-b136-323661383737/B395013F-7934-41E6-8.jpeg',
  },
  {
    image: 'diplomas/10.webp',
    url: 'https://static.tildacdn.com/tild3239-6465-4466-b963-616139363462/A547E7CD-FBB3-4B42-8.jpeg',
  },
  {
    image: 'diplomas/11.webp',
    url: 'https://static.tildacdn.com/tild3665-6239-4437-b933-333934336332/9D493BE3-15ED-4EAF-9.jpeg',
  },
  {
    image: 'diplomas/12.webp',
    url: 'https://static.tildacdn.com/tild6564-3061-4066-a232-643363343965/7663F124-4F7B-4F77-8.jpeg',
  },
  {
    image: 'diplomas/13.webp',
    url: 'https://static.tildacdn.com/tild3939-6134-4232-b466-323162366638/C776AA98-55E9-49FC-8.jpeg',
  },
  {
    image: 'diplomas/14.webp',
    url: 'https://static.tildacdn.com/tild3630-3031-4061-b830-333661323766/3C3E177C-B5F5-40DC-B.jpeg',
  },
  {
    image: 'diplomas/15.webp',
    url: 'https://static.tildacdn.com/tild6537-3831-4731-a166-326138643732/965F610A-532F-4047-B.jpeg',
  },
  {
    image: 'diplomas/16.webp',
    url: 'https://static.tildacdn.com/tild6131-3765-4062-a365-376564316635/2B0017BC-6E77-4D35-B.jpeg',
  },
  {
    image: 'diplomas/17.webp',
    url: 'https://static.tildacdn.com/tild3330-3837-4432-b134-316134343764/3D265E0E-329A-427F-8.jpeg',
  },
  {
    image: 'diplomas/18.webp',
    url: 'https://static.tildacdn.com/tild3864-3238-4666-b537-653832626465/IMG_9225.jpg',
  },
  {
    image: 'diplomas/19.webp',
    url: 'https://static.tildacdn.com/tild3863-3139-4332-b363-633935353730/IMG_9226.jpg',
  },
  {
    image: 'diplomas/20.webp',
    url: 'https://static.tildacdn.com/tild6535-3962-4432-b964-613738653264/05908963-4409-4BD1-9.jpeg',
  },
  {
    image: 'diplomas/21.webp',
    url: 'https://static.tildacdn.com/tild6430-6561-4533-a337-326662366334/7D9069A5-D4AC-44FE-9.jpeg',
  },
]

export const programStages = [
  {
    title: 'Активное снижение веса',
    schedule: `Обычно 3–6 месяцев · ${activeStageMonthlyConsultations} в месяц`,
    description:
      'На встрече разбираем прошедшую неделю по дневнику питания и выбираем одно-два изменения на следующую. Ориентир по сроку обсуждаем на первичной консультации.',
  },
  {
    title: 'Стабилизация веса',
    schedule: '6 месяцев · встречи каждые 1–1,5 месяца',
    description:
      'Встречаемся реже и проверяем, как новое питание выдерживает обычную жизнь: отпуск, праздники, загруженные недели.',
  },
  {
    title: 'Длительное сохранение веса',
    schedule: '2 года · четыре встречи, по одной в полгода',
    description:
      'Раз в полгода смотрим на динамику веса. Если что-то изменилось, пересматриваем питание и привычки, пока колебания небольшие.',
  },
]

export const guides = [
  { title: 'Гайд по белкам', image: 'guide-protein.webp', url: 'https://t.me/dietolog_alehina/81' },
  { title: 'Гайд по жирам', image: 'guide-fats.webp', url: 'https://t.me/dietolog_alehina/60' },
  {
    title: 'Сборник готовых обедов',
    image: 'guide-lunch.webp',
    url: 'https://t.me/dietolog_alehina/147',
  },
  {
    title: 'Конструктор белка',
    image: 'guide-planner.webp',
    url: 'https://t.me/dietolog_alehina/83',
  },
]

export const reviews = [
  {
    title: 'Отношения с едой и с собой',
    quote:
      'Аня, спасибо тебе большое за неравнодушие и такой тонкий и чуткий подход. Из каждой нашей встречи я черпала силу и уверенность двигаться дальше. И в плане знаний, и эмоций, твоя уверенность в моем результате помогала не меньше знаний 🙂 Мне очень нравится тот уровень отношений с едой и с собой, к которому я пришла, и которого раньше не было никогда 🌷',
  },
  {
    title: 'Как удаётся сохранять вес',
    quote:
      'По весу хорошо, удается поддерживать. Я планировала 54 кг тогда поддерживать, но он откатился даже у меня ниже до 51,8 кг. Так и держится теперь, и знаешь, по ощущениям даже комфортнее как-то телу стало, поняла, видимо, вот этот вес именно для меня идеален. […] Сейчас не взвешиваюсь особо, раз в месяц если только, питание держится, привычка уже.',
  },
  {
    title: 'Размер порций и состав тарелки',
    quote:
      'Спасибо вам за сопровождение. Мне многое за это время стало понятно. Если раньше я все время задавался вопросом и злился, значит, почему же я так много, казалось бы, усилий прикладываю для того, чтобы быть в том весе, который мне нравится, а я не в нем, то теперь у меня появились ответы на эти вопросы. Действительно, вот переедание жиров, объем порций […] вот все эти штуки оказались действенны и важны.',
  },
  {
    title: 'Восстановление после родов',
    quote:
      'Во-первых, с твоей помощью быстро, мягко и эффективно восстановилась после непростых родов. Во-вторых, по твоим урокам поставила технику силовых упражнений для максимального эффекта. Эти шорты мне были прям впритык в моей лучшей дородовой форме. А теперь болтаются. Вес, кстати, точно такой же как до родов, а форма тела совершенно иная 😄',
  },
]

export const clubUrl = 'https://t.me/dietolog_Alekhina'

export const publications = [
  [
    'Медицинский университет инноваций и развития',
    'Преподаватель',
    'https://медуниверситет.рф/webinars/speakers/alekhina-anna-isaevna-vrach-dietolog/',
  ],
  ['Раскадровка', 'Интервью', 'https://www.youtube.com/watch?v=TJVD886l_74&t=1041s'],
  [
    'Комсомольская правда',
    'Спортивное питание',
    'https://www.kp.ru/expert/spetsialisty/anna-alehina/',
  ],
  ['Лента.ру', 'Публикация о кофе', 'https://lenta.ru/news/2022/08/15/kofe/'],
]

export const documents = [
  ['Публичная оферта', `${import.meta.env.BASE_URL}offer/`],
  ['Политика конфиденциальности', `${import.meta.env.BASE_URL}privacy/`],
  ['Согласие на обработку данных', `${import.meta.env.BASE_URL}consents/personal-data/`],
  ['Согласие на рассылку', `${import.meta.env.BASE_URL}consents/newsletter/`],
  ['Согласие на публикацию отзыва', `${import.meta.env.BASE_URL}consents/reviews/`],
]
