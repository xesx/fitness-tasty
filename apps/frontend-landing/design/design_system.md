---
name: "Анна Алехина — Editorial Medical & Nutrition"
description: "Тёплый молочный и тёмно-синий дизайн-системный язык для персонального сайта врача-эндокринолога и диетолога Анны Алехиной."
---

## Overview

Дизайн-система строится вокруг спокойного, доказательного и человечного медицинского личного бренда. Целевая аудитория — взрослые люди, которые устали от жёстких диет и ищут понятную, научно обоснованную помощь врача-эндокринолога и диетолога для снижения и удержания веса.

Стиль сочетает **Editorial Minimalism** и **Modern Medical Trust**: выразительная антиква в заголовках задаёт интеллектуальный и личный тон, а тёплый молочный фон и глубокий тёмно-синий цвет формируют ощущение надёжности, чистоты и спокойствия без визуального шума.

## Colors

Палитра опирается на глубокий тёмно-синий (`primary` и `primary-container`) и тёплый молочный фон (`surface` и `surface-container-low`). Для основного целевого действия (запись на консультацию) используется единая контрастная заливка `primary`, а для второстепенных переходов — спокойная текстовая ссылка.

- **Primary (`#00132E` / `#162844`):** Тёмно-синяя основа для шапки, акцентных блоков и единственной контрастной кнопки записи.
- **Surface (`#FAF7F2` / `#F4EFE6`):** Тёплый молочный фон страницы и карточек, создающий мягкую альтернативу стерильному белому.
- **Tertiary (`#5C421A`):** Тёплый песочно-бронзовый акцент для деликатных разделителей и меток этапов.

```yaml
colors:
  light:
    primary: "#00132E"
    on-primary: "#FFFFFF"
    primary-container: "#162844"
    on-primary-container: "#D6E3FF"
    secondary: "#585E6C"
    on-secondary: "#FFFFFF"
    secondary-container: "#DADFF0"
    on-secondary-container: "#151C27"
    tertiary: "#5C421A"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FFEEDC"
    on-tertiary-container: "#291800"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FAF7F2"
    on-background: "#1B1B1E"
    surface: "#FAF7F2"
    surface-dim: "#E8E2D9"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F4EFE6"
    surface-container: "#EDE7DC"
    surface-container-high: "#E4DDD0"
    surface-container-highest: "#DBD3C4"
    on-surface: "#1B1B1E"
    surface-variant: "#E1E2EA"
    on-surface-variant: "#44474D"
    outline: "#75777E"
    outline-variant: "#C5C6CE"
    inverse-surface: "#162844"
    inverse-on-surface: "#FAF7F2"
    inverse-primary: "#B5C7EB"
    shadow: "#000000"
    scrim: "#000000"
  dark:
    primary: "#B5C7EB"
    on-primary: "#1F314D"
    primary-container: "#162844"
    on-primary-container: "#D6E3FF"
    secondary: "#C1C6D6"
    on-secondary: "#2A313D"
    secondary-container: "#414754"
    on-secondary-container: "#DDE2F2"
    tertiary: "#E7C08D"
    on-tertiary: "#432C05"
    tertiary-container: "#392300"
    on-tertiary-container: "#FFEEDC"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#131315"
    on-background: "#E4E2E5"
    surface: "#131315"
    surface-dim: "#131315"
    surface-bright: "#39393B"
    surface-container-lowest: "#0D0E10"
    surface-container-low: "#1B1B1E"
    surface-container: "#1F1F22"
    surface-container-high: "#292A2C"
    surface-container-highest: "#343537"
    on-surface: "#E4E2E5"
    surface-variant: "#44474D"
    on-surface-variant: "#C5C6CE"
    outline: "#8E9098"
    outline-variant: "#44474D"
    inverse-surface: "#E4E2E5"
    inverse-on-surface: "#303033"
    inverse-primary: "#4E5F7E"
    shadow: "#000000"
    scrim: "#000000"
```

## Typography

Шрифтовая пара объединяет **Cormorant Garamond** для крупных редакционных заголовков с засечками и **Lato** для основного текста и интерфейса. Оба шрифта поддерживают кириллицу и сохраняют высокую читаемость. Основной текст на мобильных устройствах — не менее `16px`, контраст обычного текста — от `4.5:1`.

```yaml
typography:
  display-lg:
    fontFamily: "Cormorant Garamond"
    fontSize: 52px
    fontWeight: 600
    lineHeight: 58px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Cormorant Garamond"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Cormorant Garamond"
    fontSize: 36px
    fontWeight: 600
    lineHeight: 42px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Cormorant Garamond"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.15px
  headline-md:
    fontFamily: "Cormorant Garamond"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Lato"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Lato"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Lato"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "Lato"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 25px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Lato"
    fontSize: 16px
    fontWeight: 700
    lineHeight: 22px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Lato"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Lato"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 0.4px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
```

## Layout & Spacing

На десктопе используется центрированная 12-колоночная сетка с максимальной шириной контейнера `1200px` и внешними полями `32px`. На мобильных экранах (360–430 px) — строго одна колонка с полями `20px` и вертикальным ритмом на базе шага `8px`.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section-sm: 48px
  section-lg: 72px
  page-margin: 24px
```

## Elevation & Depth

Иерархия строится через тональные слои (`surface` → `surface-container-low` → `surface-container-lowest`) и тонкие контуры `outline-variant` без тяжёлых теней и размытия. Всплывающее окно выбора канала записи использует мягкую фоновую подложку `scrim` и чистую карточку `surface-container-lowest`.

## Shapes

Спокойная, собранная геометрия с умеренным скруглением: карточки услуг и FAQ имеют радиус `16px` (`lg`), кнопки — `8px` (`DEFAULT`), пилюли/бейджи этапов — `9999px` (`full`).

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Переходы быстрые и сдержанные: смена состояния кнопок и ссылок занимает `150ms`, открытие окна выбора канала и аккордеона FAQ — `220ms` с мягким замедлением. Декоративные цикличные анимации не используются.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Тон:** уважительный, спокойный, доказательный, без обещаний «волшебных» результатов и без чувства вины. Единое обращение на «вы».
- **Действия:** глагольные формулировки с понятным результатом — «Записаться на консультацию», «Посмотреть программу», «Узнать условия программы», «Написать в Telegram», «Написать в MAX».
- **Запреты (Do's and Don'ts):**
  - Не использовать декоративные номера (`01`, `02`, `03`) у запросов и секций; номера допустимы только на схеме из трёх этапов программы «Система веса».
  - На телефоне использовать одну колонку и основной текст от `16px`, высота кликабельных кнопок — не менее `44px`.
  - Для записи использовать одну контрастную заливку, для вторичных действий — текстовую ссылку.
  - Исключить стоковые весы, сантиметровые ленты и коллажи «до и после».

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Accordion** → `@components/accordion.html` — `accordion-single`, `accordion-group`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
