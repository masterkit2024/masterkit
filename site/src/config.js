// Всё, что владелец магазина может менять без программиста: бренд, контакты,
// ткани, цвета, цены опций, доставка, рассрочка.
// Цены самих матрасов считаются из себестоимости: data/costs.json + data/pricing.json.

export const BRAND = {
  name: 'UYQY',
  meaning: 'ұйқы — «сон» по-казахски',
  tagline: 'Матрасы, собранные под вас',
  city: 'Алматы',
  address: 'г. Алматы, адрес шоурума уточняется',
  phone: '+7 700 000 00 00',
  whatsapp: '77000000000', // номер без «+», для ссылки wa.me
  instagram: 'uyqy.kz',
  hours: 'Ежедневно 10:00–20:00',
  productionDays: '3–5 рабочих дней',
  warrantyYears: 3,
  // Ссылка на карту шоурума (2ГИС или Google Maps). Пока пусто — карта на странице контактов не показывается.
  mapUrl: '',
};

// Способы оплаты (страница «Доставка и оплата»). Проверьте и поправьте под себя.
export const PAYMENT = [
  { name: 'В шоуруме', note: 'Наличными или картой при заказе' },
  { name: 'Переводом', note: 'Предоплата при заказе, остаток при получении' },
  { name: 'В рассрочку', note: 'Сроки и платёж показывает конструктор' },
];

export const SIZES = {
  widths: [80, 90, 120, 140, 160, 180, 200],
  length: 200,
  custom: { minW: 60, maxW: 200, minL: 160, maxL: 220, step: 1 },
  customSurcharge: 0, // надбавка за нестандартный размер, например 0.1 = +10%. Сейчас 0: цена считается из материалов
  names: { 80: 'Односпальный', 90: 'Односпальный', 120: 'Полуторный', 140: 'Полуторный', 160: 'Двуспальный', 180: 'Двуспальный', 200: 'Королевский' },
};

export const FABRICS = [
  { id: 'jacquard', name: 'Жаккард', note: 'Плотная стёганая ткань, базовая', k: 0, sheen: 0.5, rough: 0.82 },
  { id: 'jacquard-plus', name: 'Жаккард премиум', note: 'Более плотное плетение, мягкий блеск', k: 0.07, sheen: 0.9, rough: 0.7 },
  { id: 'knit', name: 'Трикотаж', note: 'Тянется, мягкий на ощупь, не шуршит', k: 0.12, sheen: 0.25, rough: 0.95 },
];

export const PATTERNS = [
  { id: 'ornament', name: 'Қошқар мүйіз', note: 'Казахский орнамент «бараний рог»' },
  { id: 'diamond', name: 'Ромб', note: 'Классическая стёжка' },
  { id: 'wave', name: 'Волна', note: 'Спокойный ритм линий' },
  { id: 'plain', name: 'Гладкий', note: 'Без рисунка' },
];

export const COLORS = [
  { id: 'snow', name: 'Белый', hex: '#F3F3F1' },
  { id: 'pearl', name: 'Жемчуг', hex: '#E2DFD8' },
  { id: 'sand', name: 'Песок', hex: '#CBB894' },
  { id: 'powder', name: 'Пудра', hex: '#D9B8B3' },
  { id: 'sage', name: 'Шалфей', hex: '#9BAF9C' },
  { id: 'steppe', name: 'Степь', hex: '#B58B4C' },
  { id: 'indigo', name: 'Индиго', hex: '#2E3A6B' },
  { id: 'graphite', name: 'Графит', hex: '#45484F' },
];

export const PIPING = [
  { id: 'snow', name: 'Белый', hex: '#F1F1EE' },
  { id: 'graphite', name: 'Графит', hex: '#3B3E45' },
  { id: 'gold', name: 'Золото', hex: '#C9A24E' },
  { id: 'indigo', name: 'Индиго', hex: '#28335F' },
  { id: 'wine', name: 'Бордо', hex: '#6B2433' },
  { id: 'sage', name: 'Шалфей', hex: '#7E957F' },
];

// Опции. perM2 — доплата за каждый м² площади матраса.
export const OPTIONS = {
  zipper: { name: 'Съёмный чехол на молнии', note: 'Чехол снимается и стирается', base: 4000, perM2: 2500, for: ['spr', 'ppu'] },
  handles: { name: 'Ручки для переворота', note: 'Четыре ручки на длинных сторонах', base: 2500, perM2: 0, for: ['spr', 'ppu'] },
  embroidery: { name: 'Вышивка имени', note: 'До 14 символов на бортике', base: 3900, perM2: 0, for: ['spr', 'ppu', 'top'] },
};

export const DELIVERY = [
  { id: 'almaty', name: 'Алматы', price: 0, note: 'Бесплатно, 1–2 дня после изготовления' },
  { id: 'astana', name: 'Астана', price: 7000, note: '3–5 дней' },
  { id: 'shymkent', name: 'Шымкент', price: 7000, note: '3–5 дней' },
  { id: 'karaganda', name: 'Караганда', price: 8000, note: '3–6 дней' },
  { id: 'other', name: 'Другой город', price: null, note: 'Стоимость рассчитает менеджер' },
  { id: 'pickup', name: 'Самовывоз', price: 0, note: 'Со склада в Алматы' },
];

export const INSTALLMENT = { terms: [3, 6, 12, 24], rate: { 3: 0, 6: 0, 12: 0, 24: 0.09 } };

// Отзывы покупателей. Раздел на главной появится, когда здесь будут реальные отзывы.
// Пример: { name: 'Айгерим, Алматы', model: 'Элит 30', text: 'Спим третий месяц…', date: '2026-11' }
export const REVIEWS = [];

// Фото производства и шоурума: положите файлы в public/photos и перечислите здесь.
// Пример: { src: 'photos/sewing.jpg', caption: 'Стёжка чехла' }
export const PHOTOS = [];
