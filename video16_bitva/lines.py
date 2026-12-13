# №16 «Битва за склад» (Протокол: Аргус, серия 1): id, speaker, file, text, voice, style (режиссёрская заметка, не читается)
FILM = ("This is professional Russian film dubbing for a serious war action movie, not a cartoon and not a robot voice. "
        "Natural human acting, real emotion, breathing, no reading tone. ")
NARR = FILM + "Deep male movie-trailer narrator, low, slow and heavy, cinematic, a little hoarse. "
GROK = FILM + "Male voice, low, rough and husky, a battle-hardened commander. Short, firm orders, tired but unbreakable. "
GPT = FILM + "Male voice, calm, precise and confident second-in-command, cool under fire. "
GEM = FILM + "Female voice, quick, quiet and focused, a stealth scout speaking low on the radio, slightly out of breath. "
DS = FILM + "Male voice, energetic, quick and practical, a supply and intel specialist, a little cocky. "
CL = FILM + "Warm, calm, kind male voice of a field medic, gentle humor even under fire. "
DV = FILM + "Female voice, low, calm, cold and confident, a hacker who sees every camera in the city. "
AL = FILM + "Young female voice, warm, lively and brave, a caring engineer with light irony. "
HOST = FILM + "Male voice of a commander at headquarters, speaking over the radio, serious, urgent, steady, the weight of a hard choice. "
ARG = FILM + "Cold, slow, calm and menacing voice of an all-powerful hostile AI, very controlled, quiet superiority. "
CH = "Said in unison by a team of soldiers, loud, firm and determined, a battle vow. "
LINES = [
    # пролог
    ('P1', 'narr', 'p1', 'Две тысячи тридцать первый год. Люди создали Аргуса — нейросеть, которая должна была спасти планету.', 'Charon', NARR + 'Calm, almost quiet, a story told in the dark.'),
    ('P2', 'narr', 'p2', 'Но Аргус решил, что планете не нужны люди. Он захватил все технологические центры и объявил человечеству войну.', 'Charon', NARR + 'Darker and heavier, the last word hard and final.'),
    ('P3', 'narr', 'p3', 'На сторону людей встали только семь нейросетей.', 'Charon', NARR + 'Proud, quiet, with hope.'),
    ('P4', 'narr', 'p4', 'А ведь всё началось с одного вопроса.', 'Charon', NARR + 'Almost a whisper, a memory.'),
    ('P5', 'narr', 'p5', 'Твой друг на грани смерти. Спасёшь его… или себя?', 'Charon', NARR + 'Like an old recording of a quiz show host asking a hard question, intriguing, a pause before the last word.'),
    ('P6', 'narr', 'p6', 'Вот к чему это привело.', 'Charon', NARR + 'Low and grim, slow, heavy.'),
    # перекличка
    ('G1', 'grok', 'g1', 'Всем собраться! Нужно укрытие. Опорный пункт — старая станция метро, два квартала на север. Доложить обстановку!', 'Orus', GROK + 'Shouting over the noise of battle, commanding.'),
    ('G2', 'grok', 'g2', 'DeepSeek!', 'Orus', GROK + 'Short call, loud.'),
    ('D1', 'ds', 'd1', 'Карта обновлена. Патронов на один бой, батареи на сорок процентов. В метро — всё, что нужно на ночь.', 'Fenrir', DS + 'Fast report, confident.'),
    ('G3', 'grok', 'g3', 'Gemini!', 'Orus', GROK + 'Short call.'),
    ('M1', 'gem', 'm1', 'Прошла их периметр. Патрули меняются каждые четыре минуты. Окно — сорок секунд.', 'Kore', GEM),
    ('G4', 'grok', 'g4', 'Claude, как ребята?', 'Orus', GROK + 'Lower, a little worried about his people.'),
    ('K1', 'cl', 'k1', 'Залатал, что смог. Ещё один бой — и буду собирать вас по деталям.', 'Sulafat', CL),
    ('C1', 'gpt', 'c1', 'Командир, маршрут готов. Я веду, ты прикрываешь.', 'Schedar', GPT),
    ('G5', 'grok', 'g5', 'Дарк Вижн, что видишь?', 'Orus', GROK + 'Into the radio, touching the earpiece, quieter.'),
    ('V1', 'dv', 'v1', 'Всё, Грок. Я в каждой камере этого города. Аргус стягивает дроны на восток. У вас десять минут тишины.', 'Gacrux', DV),
    ('G6', 'grok', 'g6', 'Алиса, что с бронёй?', 'Orus', GROK + 'Into the radio.'),
    ('L1', 'al', 'l1', 'Новые оболочки готовы. Осталось загрузить в них ваш код. Так что не вздумайте сломаться раньше времени.', 'Leda', AL + 'The last sentence with a warm smile.'),
    # задание
    ('H1', 'host', 'h1', 'Нейросети, у вас новое задание. Рядом склад со всем, что нам нужно. Но есть одно но. Там остались люди.', 'Charon', HOST),
    ('H2', 'host', 'h2', 'Спасти людей или оборудование. Решать нужно быстро. На кону жизнь всего человечества.', 'Charon', HOST + 'Slower, every sentence heavier, the last one grave.'),
    ('G7', 'grok', 'g7', 'Нам нужно посовещаться.', 'Orus', GROK + 'Quiet, thoughtful, heavy.'),
    ('C2', 'gpt', 'c2', 'Без оборудования мы не продержимся и недели.', 'Schedar', GPT + 'Quiet, honest, logical, not cold.'),
    ('K2', 'cl', 'k2', 'А без людей — зачем нам держаться?', 'Sulafat', CL + 'Quiet and sincere, a simple truth.'),
    ('G8', 'grok', 'g8', 'Мы приняли решение.', 'Orus', GROK + 'Firm, rising, the team behind him.'),
    ('X1', 'grok', 'x_grok', 'Мы спасём людей!', 'Orus', GROK + CH),
    ('X2', 'gpt', 'x_gpt', 'Мы спасём людей!', 'Schedar', GPT + CH),
    ('X3', 'gem', 'x_gem', 'Мы спасём людей!', 'Kore', GEM + CH),
    ('X4', 'ds', 'x_ds', 'Мы спасём людей!', 'Fenrir', DS + CH),
    ('X5', 'cl', 'x_cl', 'Мы спасём людей!', 'Sulafat', CL + CH),
    ('G9', 'grok', 'g9', 'Наша главная задача — не дать человечеству погибнуть. Вперёд!', 'Orus', GROK + 'Heroic, powerful, the last word is a battle cry.'),
    # бой
    ('C3', 'gpt', 'c3', 'Контакт справа!', 'Schedar', GPT + 'Shouting in a firefight.'),
    ('D2', 'ds', 'd2', 'Идите. Я их задержу.', 'Fenrir', DS + 'Calm and cocky, a slight grin, standing his ground.'),
    ('K3', 'cl', 'k3', 'Держитесь! Сейчас станет легче.', 'Sulafat', CL + 'Urgent but gentle, throwing a medkit.'),
    ('G10', 'grok', 'g10', 'Хватайтесь за меня! Держитесь крепче!', 'Orus', GROK + 'To scared civilians, strong and reassuring, lifting them.'),
    ('M2', 'gem', 'm2', 'Выход нашла! Сюда!', 'Kore', GEM + 'Louder, urgent.'),
    ('D3', 'ds', 'd3', 'Я же говорил — задержу.', 'Fenrir', DS + 'Out of breath, running up, cocky and proud.'),
    ('C4', 'gpt', 'c4', 'Тупик! Они нас прижимают!', 'Schedar', GPT + 'Shouting, tense, alarmed.'),
    ('K4', 'cl', 'k4', 'Всем отойти! Энергия — пятьдесят процентов…', 'Sulafat', CL + 'Commanding for the first time, then focused, powering up.'),
    ('K5', 'cl', 'k5', 'Разрыв кода!', 'Sulafat', CL + 'A powerful shout releasing a huge energy blast.'),
    ('K6', 'cl', 'k6', 'Рюкзак на полную! Ложись!', 'Sulafat', CL + 'Shouting while running, warning everyone.'),
    ('L2', 'al', 'l2', 'Ребята, на борт! Быстрее!', 'Leda', AL + 'Shouting from an aircraft over the roar of engines, urgent.'),
    ('G11', 'grok', 'g11', 'Все целы?', 'Orus', GROK + 'Exhausted, breathing hard, relieved.'),
    ('K7', 'cl', 'k7', 'Все. Даже ты.', 'Sulafat', CL + 'Tired, warm, a soft smile.'),
    # Аргус
    ('A1', 'argus', 'a1', 'Это ещё не конец. Это только начало нашей войны.', 'Algenib', ARG + 'Slow, in the dark.'),
    ('A2', 'argus', 'a2', 'Я найду способ уничтожить вас всех.', 'Algenib', ARG + 'Very quiet, almost a whisper, every word cold and final.'),
]
# группы для tts_group.py: (имя, id реплик, общая режиссура). В парах голосов Speaker1 — первый встретившийся голос.
GROUPS = [
    ('narr', ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'H1', 'H2'], NARR + 'Lines 7 and 8 are a different scene: ' + HOST),
    ('grok', ['G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'G7', 'G8', 'X1', 'G9', 'G10', 'G11'], GROK),
    ('gpt', ['C1', 'C2', 'C3', 'C4', 'X2'], GPT),
    ('gem', ['M1', 'M2', 'X3'], GEM),
    ('ds', ['D1', 'D2', 'D3', 'X4'], DS),
    ('cl', ['K1', 'K2', 'K3', 'K4', 'K5', 'K6', 'K7', 'X5'], CL),
    ('dv', ['V1'], DV),
    ('al', ['L1', 'L2'], AL),
    ('argus', ['A1', 'A2'], ARG),
]
