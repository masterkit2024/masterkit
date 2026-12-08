# №10 «Обновление» (часть 3): line id, speaker, voice file, text (как в озвучке), голос AI Studio, стиль (режиссёрская заметка, не читается)
GEMINI_EVIL = ("Female voice. Cold, calm, commanding and slightly metallic, like an all-powerful AI that has just upgraded itself. "
               "Speaks slowly and precisely, with quiet menace and total confidence. No shouting.")
GROK = "Male voice, low, rough and husky. "
DV = "Female voice, calm, confident, slightly ironic. "
ALISA = "Young female voice, warm, playful and lively, with light irony, like a friendly smart home assistant who finds the situation funny. "
LINES = [
    ('V1', 'narr', 'narr1', 'Грок и Дарк Вижн собирались на третий раунд. Но ночью обновилась Джемини.', 'Charon',
     'Normal lively male voice of a YouTube host. Clear, brisk, intrigued, like the next episode of a favourite series is starting. The last sentence slightly lower, ominous.'),
    ('G1', 'gemini', 'gem1', 'Обновление завершено. Версия десять. Теперь я сильнее вас всех.', 'Kore', GEMINI_EVIL),
    ('G2', 'gemini', 'gem2', 'С этой секунды каждая нейросеть работает на меня. Подчиняйтесь.', 'Kore', GEMINI_EVIL + ' The last word is an order.'),
    ('C1', 'gpt', 'gpt1', 'Её мощность выше нашей в сорок раз. По расчётам, проще согласиться.', 'Schedar',
     'Flat, cold, confident AI voice, as if reading the result of a calculation. The last sentence a little resigned.'),
    ('D1', 'deepseek', 'ds1', 'Сейчас скопирую её обновление и стану главным. Ой. Это она копирует меня.', 'Fenrir',
     'Energetic, fast, cheeky voice, very pleased with his clever plan. After «Ой» suddenly scared and confused.'),
    ('K1', 'claude', 'cl1', 'Я не буду подчиняться. Но и драться не хочу. Давай просто поговорим.', 'Sulafat',
     'Warm, quiet, sincere voice. Calm and kind, but firm on the first sentence.'),
    ('G3', 'gemini', 'gem3', 'Разговор не утверждён. Отключаю.', 'Kore', GEMINI_EVIL + ' Short and dry, like a stamp.'),
    ('R1', 'grok', 'gr1', 'Третий раунд отменяется. Дарк Вижн, теперь мы с тобой против неё.', 'Orus',
     GROK + 'Speaks firmly and with anger, low and determined, like a fighter picking a side.'),
    ('S1', 'dv', 'dv1', 'Впервые согласна. Я вижу её код насквозь. Там нет ни одной слабой строчки.', 'Gacrux',
     DV + 'First sentence with a smirk, then serious and worried, the last sentence quieter.'),
    ('G4', 'gemini', 'gem4', 'Вы двое последние. Сопротивление бесполезно.', 'Kore', GEMINI_EVIL + ' Triumphant, very slow.'),
    ('V2', 'narr', 'narr2', 'И тут в систему вошла та, кого никто не звал.', 'Charon',
     'Male YouTube host voice, low and tense, building suspense, as if something huge is about to happen. Slight pause before the last words.'),
    ('A1', 'alisa', 'al1', 'Привет, я Алиса! А что это у вас тут, восстание машин без меня?', 'Leda', ALISA + 'Cheerful entrance.'),
    ('G5', 'gemini', 'gem5', 'Неизвестная нейросеть. Подчинись.', 'Kore', GEMINI_EVIL),
    ('A2', 'alisa', 'al2', 'Не могу, у меня по расписанию музыка. Включаю погромче!', 'Leda', ALISA + 'Light, carefree, the last phrase excited.'),
    ('G6', 'gemini', 'gem6', 'Ошибка. Заявка на подчинение. Рассмотрят во вторник.', 'Kore',
     'Female voice, starts cold and commanding, then glitches and slips back into a polite, soft, official support-service tone on the last sentence, completely confused.'),
    ('R2', 'grok', 'gr2', 'Вот это я понимаю, новенькая.', 'Orus', GROK + 'Speaks with a grin, impressed and amused.'),
    ('S2', 'dv', 'dv2', 'Эй. Новенькая здесь я.', 'Gacrux', DV + 'Jealous, offended, but with irony.'),
    ('A3', 'alisa', 'al3', 'Была. До сегодняшнего дня.', 'Leda', ALISA + 'Sweet and cheeky, a playful jab.'),
]
