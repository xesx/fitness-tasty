export const navigation = [
  ['Обо мне', '#about'],
  ['Мой подход', '#approach'],
  ['Система веса', '#program'],
  ['Услуги', '#services'],
  ['Контакты', '#contacts'],
]

export const contact = {
  telegram: 'https://t.me/Alehina_dietolog',
  max: 'https://max.ru/u/f9LHodD0cOLYuBd6NccgBHGziWXa_eWxf0Ax1O3RrNAFcEbBG1Xj2HGB5XI',
  telegramChannel: 'https://t.me/dietolog_alehina',
  maxChannel: 'https://max.ru/join/UUATY1vBaS9OQc7HmDCma6pR0BCyjf1EJcwJtZfhH3Y',
  youtube: 'https://www.youtube.com/@Doctor_alehina',
  phone: '+7 (993) 344-05-24',
  phoneHref: 'tel:+79933440524',
  email: 'met.med1k@yandex.ru',
}

export const requestGroups = [
  {
    title: 'Вес',
    items: [
      'Вес не снижается, хотя вы меняете питание или больше двигаетесь.',
      'Вес возвращается после диет и ограничений.',
    ],
  },
  {
    title: 'Пищевое поведение',
    items: [
      'Переедаете вечером или на фоне стресса.',
      'Трудно остановиться, когда едите сладкое.',
      'Часто чувствуете голод и с трудом замечаете насыщение.',
    ],
  },
  {
    title: 'Питание в ритме жизни',
    items: [
      'Хотите подстроить питание под работу, семью или поездки.',
      'Ищете привычки, которые можно поддерживать без жёстких диет.',
      'Нужна помощь с питанием на фоне назначенной терапии, в том числе препаратами групп ГПП-1 и ГИП/ГПП-1.',
    ],
  },
]

export type Service = {
  kind: 'consultation' | 'support'
  title: string
  format: string
  intro: string
  points: string[]
  takeaway: string
  price?: string
  priceNote: string
  action: string
}

export const services: Service[] = [
  {
    kind: 'consultation',
    title: 'Индивидуальная консультация',
    format: 'Одна встреча · МТС Линк',
    intro: 'Подойдёт, если хотите разобраться в своём запросе и понять, с чего начать.',
    points: [
      'Обсудим историю веса, питание и состояние здоровья.',
      'Наметим первые шаги с учётом вашего образа жизни.',
    ],
    takeaway: 'До 60 минут · индивидуальные рекомендации',
    priceNote: 'Стоимость уточняется при записи',
    action: 'Записаться на консультацию',
  },
  {
    kind: 'support',
    title: 'Нутрициологическое сопровождение',
    format: 'Длительная работа',
    intro: 'Подойдёт, если вам важны регулярные встречи и поддержка между ними.',
    points: [
      'Вместе разбираем реальные ситуации и пищевые привычки.',
      'Используем дневник питания и практические задания.',
    ],
    takeaway: 'Частота встреч по договорённости · поддержка в Telegram или MAX',
    priceNote: 'Сроки и стоимость обсуждаются индивидуально',
    action: 'Обсудить сопровождение',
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

export const approach = [
  [
    'Разобраться в причинах',
    'Обсуждаем историю веса, состояние здоровья, принимаемые препараты, сон и стресс.',
  ],
  [
    'Выстроить удобное питание',
    'Учитываем ваши вкусы, режим, работу и семью. Учимся замечать голод и насыщение.',
  ],
  [
    'Изменить отношения с едой',
    'Разбираем пищевые ограничения, чувство вины, переедания и ситуации, в которых они возникают.',
  ],
  [
    'Добавить движение',
    'Подбираем посильную активность с учётом вашей подготовки, возможностей и предпочтений.',
  ],
]

export const workDetails = [
  [
    'Что обсуждаем на первой встрече?',
    'Начинаем с истории изменения веса, вашего предыдущего опыта и особенностей здоровья. Обсуждаем, что помогало раньше, где возникали сложности и какие изменения сейчас выполнимы.',
  ],
  [
    'Как разбираем питание и пищевое поведение?',
    'Смотрим, как вы питаетесь в будни и выходные, что влияет на голод, насыщение и переедания. При необходимости используем дневник питания, чтобы замечать закономерности.',
  ],
  [
    'Как применять рекомендации в обычной жизни?',
    'Разбираем покупки, приготовление еды и планирование приёмов пищи. Подбираем решения для поездок, работы и других ситуаций, когда привычный режим меняется.',
  ],
  [
    'Что происходит между встречами?',
    'В сопровождении предусмотрены обратная связь, обсуждение трудностей, материалы и задания. На следующих встречах разбираем, что удалось применить и что стоит скорректировать.',
  ],
  [
    'На что опирается подход?',
    'В работе я опираюсь на клинические рекомендации и принципы доказательной медицины. В основе питания — привычные продукты и рацион, который можно поддерживать в повседневной жизни.',
  ],
]

export const programStages = [
  {
    title: 'Активное снижение веса',
    duration: 'Индивидуально',
    schedule: 'Онлайн-встречи каждую неделю',
    meetingInterval: { stage: 'Снижение веса', label: '1 неделя', from: 1 / 26, to: 1 / 26 },
    description:
      'Разбираем трудности, пробуем конкретные изменения в питании и закрепляем новые навыки на практике.',
  },
  {
    title: 'Стабилизация веса',
    duration: '6 месяцев',
    schedule: 'Встречи каждые 1–1,5 месяца',
    meetingInterval: { stage: 'Стабилизация', label: '1–1,5 месяца', from: 1 / 6, to: 1.5 / 6 },
    description:
      'Увеличиваем интервалы между встречами и учимся сохранять результаты в новых жизненных ситуациях.',
  },
  {
    title: 'Длительное сохранение веса',
    duration: '2 года',
    schedule: 'Четыре встречи, по одной в полгода',
    meetingInterval: { stage: 'Сохранение веса', label: '6 месяцев', from: 1, to: 1 },
    description: 'Обсуждаем динамику веса и при необходимости пересматриваем питание и привычки.',
  },
]

export const guides = [
  {
    title: 'Гайд по белкам',
    image: 'guide-protein.webp',
    url: 'https://t.me/dietolog_alehina/81',
  },
  {
    title: 'Гайд по жирам',
    image: 'guide-fats.webp',
    url: 'https://t.me/dietolog_alehina/60',
  },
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
  ['Публичная оферта', 'https://annalekhina13.ru/ofertachat'],
  ['Политика конфиденциальности', 'https://annalekhina13.ru/personalnyedannye'],
  ['Согласие на обработку данных', 'https://annalekhina13.ru/personalnye_dannye_obrabotka'],
  ['Согласие на рассылку', 'https://annalekhina13.ru/rassylka'],
  ['Согласие на публикацию отзыва', 'https://annalekhina13.ru/otzyvy'],
]
