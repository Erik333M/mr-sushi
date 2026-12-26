import { useSelector } from 'react-redux';

export const SITE = 'https://yerevan.sushivesla.org';
export const PHONE = '+971 58 504 2219';
export const MAP = 'https://www.google.com/maps/search/?api=1&query=40.178642,44.503901';
export const amd = (n) => `${String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0')}\u00a0֏`;

// Russian counts: 1 блюдо, 2 блюда, 5 блюд.
const plural = (n, one, few, many) => ({ one, few }[new Intl.PluralRules('ru').select(n)] ?? many);

export const LANGS = [['hy', 'Հայ', 'Հայերեն'], ['ru', 'Рус', 'Русский'], ['en', 'Eng', 'English']];

const TEXT = {
  hy: {
    menu: 'Մենյու', sets: 'Սեթեր', order: 'Պատվեր', home: 'Գլխավոր էջ', main: 'Գլխավոր', skip: 'Անցնել բովանդակությանը',
    brand: 'Sushivesla', city: 'Sushivesla, Երևան', about: 'Սուշի, ռոլլեր, սեթեր և վոկ Երևանում։ Մաշտոցի պողոտա, 5։ Առաքում ամեն օր՝ 10:00–21:30։', language: 'Լեզու',
    relax: 'Հանգստի ժամանակն է',
    heroText: 'Սուշի, ռոլլեր, սեթեր և վոկ Երևանում։ Առաքում ենք ամեն օր՝ 10:00–21:30։',
    seeMenu: 'Տեսնել մենյուն', seeSets: 'Ընտրել սեթ', seeDish: 'Տեսնել ուտեստը',
    gather: 'Հավաքիր քո համերը', gatherText: '42 ռոլլ՝ սառը և տաք։ Համադրիր ինչպես ուզում ես։', seeRolls: 'Ընտրել ռոլլեր',
    numbers: [['114', 'ուտեստ մենյուում'], ['42', 'ռոլլ՝ սառը և տաք'], ['17', 'սեթ'], ['60', 'րոպե՝ միջինը մինչև քո դուռը']],
    swipe: 'Ի՞նչ ես ուզում այսօր', big: 'Մեծ սեղանի համար', bigText: '52 հատ, 1448 գրամ։ Սեթ չորս անձի համար։',
    whole: 'Ամբողջ մենյուն', dishes: (n) => `${n} ուտեստ`,
    delivery: 'Առաքում ենք հանգիստ',
    facts: [['≈ 60 րոպե', 'առաքման միջին ժամանակը'], ['1 150 ֏', 'առաքում՝ մինչև 5 500 ֏ պատվերի համար'], ['0 ֏', 'առաքում՝ 5 500 ֏-ից բարձր պատվերի համար']],
    pickup: 'Արի և վերցրու՝ −10%',
    visit: 'Արի մեզ մոտ', address: 'Մաշտոցի պողոտա, 5, Երևան', hours: 'Ամեն օր՝ 10:00–22:00', map: 'Բացել քարտեզը',
    add: 'Ավելացնել', addOne: (d) => `Ավելացնել՝ ${d}`, removeOne: (d) => `Հանել մեկ հատ՝ ${d}`,
    pcs: 'հատ', g: 'գ', ml: 'մլ', ingredients: 'Նկարագրություն', alike: 'Նույն բաժնից', back: 'Ամբողջ մենյուն',
    onSite: 'Բացել sushivesla.org-ում',
    yourOrder: 'Քո պատվերը', empty: 'Պատվերը դեռ դատարկ է։ Ավելացրու ուտեստ մենյուից։',
    food: 'Ուտեստներ', deliveryLine: 'Առաքում', free: 'անվճար', total: 'Ընդամենը',
    finish: 'Ինչպես պատվիրել', finishText: 'Պատվերն ընդունվում է sushivesla.org կայքում կամ հեռախոսով։ Պատճենիր ցանկը և ավելացրու ուտեստներն այնտեղ։',
    copy: 'Պատճենել ցանկը', copied: 'Ցանկը պատճենված է։', noCopy: 'Չհաջողվեց պատճենել։ Նշիր ցանկը և պատճենիր ձեռքով։',
    openSite: 'Պատվիրել sushivesla.org-ում', call: 'Զանգահարել', clear: 'Մաքրել պատվերը',
    review: 'Տեսնել պատվերը', inOrder: (n) => `${n} ուտեստ պատվերում`,
    pause: 'Կանգնեցնել ձկանը', play: 'Թող ձուկը լողա',
    wheel: 'Պտտիր և շահիր', wheelText: 'Օրը մեկ պտույտ։ Կարող ես շահել զեղչ, կարտոֆիլ ֆրի կամ տեմպուրա։', spin: 'Պտտել', close: 'Փակել',
    prizes: { fries: 'Ֆրի', tempura: 'Տեմպուրա' },
    prizeNames: { off5: '5% զեղչ', off10: '10% զեղչ', fries: 'անվճար կարտոֆիլ ֆրի', tempura: 'անվճար ծովախեցգետին տեմպուրա' },
    won: (p) => `Շահեցիր՝ ${p}`, wonText: 'Նվերը գործում է այսօր և արդեն քո պատվերում է։', prize: 'Նվեր', off: 'Զեղչ',
    lost: 'Այս էջը լողալով հեռացել է', lostText: 'Հասցեն սխալ է, կամ էջն այլևս չկա։',
  },
  en: {
    menu: 'Menu', sets: 'Sets', order: 'Order', home: 'Home page', main: 'Main', skip: 'Skip to content',
    brand: 'Sushivesla', city: 'Sushivesla, Yerevan', about: 'Sushi, rolls, sets and wok in Yerevan. 5 Mashtots Avenue. Delivery every day, 10:00–21:30.', language: 'Language',
    relax: 'Time to relax',
    heroText: 'Sushi, rolls, sets and wok in Yerevan. We deliver every day, 10:00–21:30.',
    seeMenu: 'See the menu', seeSets: 'Choose a set', seeDish: 'See the dish',
    gather: 'Gather your flavours', gatherText: '42 rolls, cold and hot. Mix them any way you like.', seeRolls: 'Choose rolls',
    numbers: [['114', 'dishes on the menu'], ['42', 'rolls, cold and hot'], ['17', 'sets'], ['60', 'minutes to your door, on average']],
    swipe: 'What are you hungry for?', big: 'For a big table', bigText: '52 pieces, 1448 grams. A set for four.',
    whole: 'The whole menu', dishes: (n) => `${n} dishes`,
    delivery: 'Relax, we deliver',
    facts: [['≈ 60 min', 'average delivery time'], ['1 150 ֏', 'delivery on orders up to 5 500 ֏'], ['0 ֏', 'delivery on orders above 5 500 ֏']],
    pickup: 'Pick it up yourself: −10%',
    visit: 'Come and see us', address: '5 Mashtots Avenue, Yerevan', hours: 'Every day, 10:00–22:00', map: 'Open the map',
    add: 'Add', addOne: (d) => `Add ${d}`, removeOne: (d) => `Remove one ${d}`,
    pcs: 'pcs', g: 'g', ml: 'ml', ingredients: 'Description', alike: 'From the same section', back: 'The whole menu',
    onSite: 'Open on sushivesla.org',
    yourOrder: 'Your order', empty: 'Nothing here yet. Add a dish from the menu.',
    food: 'Dishes', deliveryLine: 'Delivery', free: 'free', total: 'Total',
    finish: 'How to order', finishText: 'Orders are taken on sushivesla.org or by phone. Copy your list and add the dishes there.',
    copy: 'Copy the list', copied: 'List copied.', noCopy: 'Copying did not work. Select the list and copy it by hand.',
    openSite: 'Order on sushivesla.org', call: 'Call', clear: 'Clear the order',
    review: 'Review order', inOrder: (n) => `${n} in your order`,
    pause: 'Pause the fish', play: 'Let the fish swim',
    wheel: 'Spin and win', wheelText: 'One spin a day. You can win a discount, french fries or tempura.', spin: 'Spin', close: 'Close',
    prizes: { fries: 'Fries', tempura: 'Tempura' },
    prizeNames: { off5: '5% off', off10: '10% off', fries: 'free french fries', tempura: 'free tempura shrimp' },
    won: (p) => `You won ${p}`, wonText: 'It is valid today and already in your order.', prize: 'Prize', off: 'Discount',
    lost: 'This page swam away', lostText: 'The address is wrong, or the page no longer exists.',
  },
  ru: {
    menu: 'Меню', sets: 'Сеты', order: 'Заказ', home: 'главная страница', main: 'Главное меню', skip: 'Перейти к содержанию',
    brand: 'Суши Вёсла', city: 'Суши Вёсла, Ереван', about: 'Суши, роллы, сеты и вок в Ереване. Проспект Маштоца, 5. Доставка каждый день, 10:00–21:30.', language: 'Язык',
    relax: 'Время отдыха',
    heroText: 'Суши, роллы, сеты и вок в Ереване. Доставляем каждый день, 10:00–21:30.',
    seeMenu: 'Смотреть меню', seeSets: 'Выбрать сет', seeDish: 'Смотреть блюдо',
    gather: 'Собери свои вкусы', gatherText: '42 ролла, холодных и горячих. Сочетай как хочешь.', seeRolls: 'Выбрать роллы',
    numbers: [['114', 'блюд в меню'], ['42', 'ролла, холодных и горячих'], ['17', 'сетов'], ['60', 'минут до твоей двери в среднем']],
    swipe: 'Чего хочется сегодня?', big: 'Для большого стола', bigText: '52 штуки, 1448 граммов. Сет на четверых.',
    whole: 'Всё меню', dishes: (n) => `${n} ${plural(n, 'блюдо', 'блюда', 'блюд')}`,
    delivery: 'Отдыхай, мы доставим',
    facts: [['≈ 60 минут', 'среднее время доставки'], ['1 150 ֏', 'доставка при заказе до 5 500 ֏'], ['0 ֏', 'доставка при заказе от 5 500 ֏']],
    pickup: 'Самовывоз: −10%',
    visit: 'Приходи к нам', address: 'Проспект Маштоца, 5, Ереван', hours: 'Каждый день, 10:00–22:00', map: 'Открыть карту',
    add: 'Добавить', addOne: (d) => `Добавить: ${d}`, removeOne: (d) => `Убрать одну порцию: ${d}`,
    pcs: 'шт.', g: 'г', ml: 'мл', ingredients: 'Описание', alike: 'Из того же раздела', back: 'Всё меню',
    onSite: 'Открыть на sushivesla.org',
    yourOrder: 'Твой заказ', empty: 'Заказ пока пуст. Добавь блюдо из меню.',
    food: 'Блюда', deliveryLine: 'Доставка', free: 'бесплатно', total: 'Итого',
    finish: 'Как заказать', finishText: 'Заказы принимаются на sushivesla.org или по телефону. Скопируй список и добавь блюда там.',
    copy: 'Скопировать список', copied: 'Список скопирован.', noCopy: 'Не удалось скопировать. Выдели список и скопируй вручную.',
    openSite: 'Заказать на sushivesla.org', call: 'Позвонить', clear: 'Очистить заказ',
    review: 'Посмотреть заказ', inOrder: (n) => `В заказе: ${n}`,
    pause: 'Остановить рыбку', play: 'Пусть рыбка плавает',
    wheel: 'Крути и выигрывай', wheelText: 'Одно вращение в день. Можно выиграть скидку, картофель фри или темпуру.', spin: 'Крутить', close: 'Закрыть',
    prizes: { fries: 'Фри', tempura: 'Темпура' },
    prizeNames: { off5: 'скидка 5%', off10: 'скидка 10%', fries: 'бесплатный картофель фри', tempura: 'бесплатные креветки в темпуре' },
    won: (p) => `Твой выигрыш: ${p}`, wonText: 'Подарок действует сегодня и уже добавлен в заказ.', prize: 'Подарок', off: 'Скидка',
    lost: 'Эта страница уплыла', lostText: 'Адрес неверный, или страницы больше нет.',
  },
};

export const HY = TEXT.hy;

export function useText() {
  const lang = useSelector((s) => s.lang);
  const t = TEXT[lang];
  return {
    lang, t,
    name: (d) => d[lang],
    size: (d) => [d.pieces && `${d.pieces} ${t.pcs}`, d.size && `${d.size} ${d.ml ? t.ml : t.g}`].filter(Boolean).join(', '),
  };
}
