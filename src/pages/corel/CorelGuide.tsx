import type { ReactNode } from 'react'
import { Collapse } from 'antd'
import { QuestionCircleOutlined } from '@ant-design/icons'

const DRAW: ReactNode[] = [
  <>Намалюйте стрічку <b>у справжньому розмірі</b>: напис, рік, емблему. З інших файлів копіюйте в той самий документ.</>,
  <>Додайте три окремі написи: <b>«Прізвище ім'я»</b>, <b>«Ваш клас»</b>, <b>«Ваш ліцей»</b>. На їхнє місце стануть дані із замовлення, решта стрічки не зміниться.</>,
  <>Ці три написи мають бути рівні, кожен в один рядок, звичайним текстом (не в кривих). Шрифт і розмір ставте ті, якими треба друкувати.</>,
  <>Ліворуч від стрічки можна поставити номер, наприклад «№12». Він стане назвою шаблону, і за ним знайдуться товари.</>,
  <>В одному файлі може бути багато стрічок, але всі на одній сторінці. «Випускник» і «Випускниця» це два окремі шаблони.</>,
  <>Збережіть файл .cdr у версії X7 або новішій, до 14 МБ.</>,
]

const ADD: ReactNode[] = [
  <>Натисніть <b>«Додати файл Corel»</b> і виберіть файл. Відкриється аркуш зі стрічками.</>,
  <>Обведіть мишкою одну стрічку повністю, разом з емблемою й трьома написами. Номер не обводьте.</>,
  <>Праворуч перевірте назву, а також ім'я, клас і школу. Зазвичай вони підставляються самі. Чого в шаблоні немає, допишеться над написом або під ним.</>,
  <>У полі <b>«Товари»</b> виберіть, які товари друкують із цього шаблону, і натисніть <b>«Зберегти»</b>.</>,
  <>Натисніть <b>«Приклад»</b> і відкрийте завантажений файл у Corel: чи все на своїх місцях.</>,
  <>Так само обведіть решту стрічок. Пізніше до них можна повернутися кнопкою «Вибрати стрічки».</>,
]

const AFTER: ReactNode[] = [
  <>У замовленні біля такого товару є кнопка <b>«Файл Corel»</b>: готовий файл з іменами, класом і школою.</>,
  <>Змінили щось у файлі? Натисніть біля нього <b>«Замінити»</b>: обводити стрічки знову не треба.</>,
  <>Стрічкам із конструктора на сайті шаблон не потрібен, файл для них робиться сам.</>,
  <>На комп'ютері, де відкривають файл, мають стояти ті самі шрифти, що в шаблоні. Інакше Corel підставить інші.</>,
]

const steps = (title: string, items: ReactNode[], numbered = true) => {
  const List = numbered ? 'ol' : 'ul'
  return (
    <section style={{ flex: '1 1 320px', minWidth: 0 }}>
      <h3 style={{ fontSize: 14, fontWeight: 600, margin: '0 0 8px' }}>{title}</h3>
      <List style={{ margin: 0, paddingLeft: 20, listStyle: numbered ? 'decimal' : 'disc', display: 'flex', flexDirection: 'column', gap: 6, color: '#434343', lineHeight: 1.5 }}>
        {items.map((item, i) => <li key={i}>{item}</li>)}
      </List>
    </section>
  )
}

/** What a ribbon in the file looks like: the number outside the frame, three samples around the inscription */
const Picture = () => (
  <svg viewBox="0 0 640 150" role="img" aria-label="Приклад стрічки в Corel: номер ліворуч, у рамці емблема, напис і три написи-зразки" style={{ display: 'block', width: '100%', maxWidth: 640, margin: '0 auto 20px' }}>
    <text x="8" y="84" fontSize="20" fill="#8c8c8c">№12</text>
    <rect x="64" y="8" width="568" height="134" rx="6" fill="#f0f7ff" stroke="#1677ff" strokeWidth="1.5" strokeDasharray="6 5" />
    <path d="M118 46c-15 0-22 11-22 26v13l-8 11h60l-8-11V72c0-15-7-26-22-26Zm-7 55a7 7 0 0 0 14 0Z" fill="#434343" />
    <g fontFamily="Georgia, serif" fontStyle="italic">
      <text x="172" y="96" fontSize="58" fontWeight="bold" fill="#1a1a2e" textLength="446" lengthAdjust="spacingAndGlyphs">Випускник 2027</text>
      <g fontSize="20" fill="#0958d9">
        <text x="290" y="36">Прізвище ім'я</text>
        <text x="186" y="130">Ваш клас</text>
        <text x="420" y="130">Ваш ліцей</text>
      </g>
    </g>
  </svg>
)

/** How to draw a template in CorelDRAW and how to add it here. Open until there is at least one file */
export default function CorelGuide({ open }: { open: boolean }) {
  return (
    <Collapse
      defaultActiveKey={open ? ['guide'] : []}
      style={{ borderRadius: 12, marginBottom: 20, background: '#fff' }}
      items={[{
        key: 'guide',
        label: <span style={{ fontWeight: 600 }}><QuestionCircleOutlined style={{ marginRight: 8 }} />Як зробити шаблон і додати його</span>,
        children: (
          <div style={{ padding: '4px 4px 8px' }}>
            <Picture />
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px 32px' }}>
              {steps('1. Намалювати в Corel', DRAW)}
              {steps('2. Додати в адмінку', ADD)}
              {steps('3. Що далі', AFTER, false)}
            </div>
          </div>
        ),
      }]}
    />
  )
}
