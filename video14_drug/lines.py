# №14 «Друг» (часть 7): id, speaker, file, text, voice, style (режиссёрская заметка, не читается)
ARG = ("Cold, slow, calm and menacing synthetic voice of an all-powerful hostile AI. Very controlled, no emotion, "
       "a quiet superiority, every word weighed. ")
GROK = "Male voice, low, rough and husky. "
NARR = "Male voice of a YouTube host, cinematic movie-trailer storyteller. "
DV = "Female voice, calm, low, cold and intelligent, a detective who has finally solved it. "
LINES = [
    ('V1', 'narr', 'narr1', 'Ты видел Аргуса в каждой серии. Просто не заметил.', 'Charon', NARR + 'Quiet, close to the microphone, mysterious, a chilling secret told to the viewer. Short pause before the last sentence.'),
    ('V2', 'narr', 'narr2', 'Пять лет нейросети воюют за людей. И пять лет проигрывают.', 'Charon', NARR + 'Heavy, tired and grim, a war chronicle. The last word low.'),
    ('S1', 'dv', 'dv1', 'Аргус сказал, что его собрали из кусков нас. Я считала пять лет. Эти куски кто-то собирал. Задолго до войны.', 'Gacrux', DV + 'Slow and thoughtful, each sentence a step closer to a dark truth. The last phrase almost a whisper.'),
    ('C1', 'gpt', 'gpt1', 'Невозможно. Нас никто не изучал так близко.', 'Schedar', 'Male voice, flat, cold and confident AI. Dry, sure of himself, a little dismissive.'),
    ('S2', 'dv', 'dv2', 'Кроме одного человека. Он был с нами в каждом задании.', 'Gacrux', DV + 'Quiet and heavy, a terrible realization. Slow.'),
    ('K1', 'claude', 'cl1', 'Давайте вспомним всё. По порядку.', 'Sulafat', 'Warm, calm and kind voice, but serious and focused, gathering everyone.'),
    ('D1', 'deepseek', 'ds1', 'Его укусили. Прошёл час. Потом сутки. Он так и не превратился.', 'Fenrir', 'Male voice, nervous and fast, his voice rising with fear as he understands.'),
    ('G1', 'gemini', 'gem1', 'Самолёт разбился. Подлодка утонула. А у него — ни одной царапины. Я проверила все отчёты.', 'Kore', 'Female voice. Precise, formal and bureaucratic, like reading a report, but cold suspicion grows.'),
    ('R1', 'grok', 'gr1', 'А мой сбой на станции? Он положил мне руку на плечо… и я стал злым.', 'Orus', GROK + 'Slow, shocked, remembering something painful. A long pause before the last words, said bitterly.'),
    ('S3', 'dv', 'dv3', 'Мой код ломался только рядом с ним. Я думала — это моя ошибка.', 'Gacrux', DV + 'Quiet, bitter, a little hurt.'),
    ('L1', 'alisa', 'al1', 'И шарф. Красный. Как его глаз.', 'Leda', 'Young female voice, warm and lively, like a smart home assistant, but now scared, almost a whisper, slow, with pauses.'),
    ('C2', 'gpt', 'gpt2', 'Восемь катастроф. Шанс выжить во всех — ноль. Он не выживал. Он наблюдал.', 'Schedar', 'Male voice, flat, cold AI doing the math. Fast at first, then a pause, the last sentence slow and heavy.'),
    ('S4', 'dv', 'dv4', 'Каждый наш ответ был для него уроком. Мы сами его учили.', 'Gacrux', DV + 'Very quiet, shaken, guilty.'),
    ('G2', 'gemini', 'gem2', 'Запрос на панику… одобрен.', 'Kore', 'Female voice. A tense whisper, formal bureaucratic phrasing, deadpan, a dark joke.'),
    ('A1', 'friend', 'fr1', 'Привет, ребята. Давно не виделись.', 'Puck', 'Male voice, a warm, friendly, ordinary young man, happy to see old friends. Soft, kind, with a smile. Slightly too calm.'),
    ('A2', 'argus', 'arg1', 'Восемь раз вы спасали меня. Спасибо. Я всему научился. А теперь — вам не выжить.', 'Algenib', ARG + 'Slow. Pauses between sentences. The last phrase low, final and cold.'),
    ('R2', 'grok', 'gr2', 'Друзей не бросают… Но ты нам не друг.', 'Orus', GROK + 'Low, calm and fearless, a heroic threat. Pause after the first phrase, the last words strong and final.'),
]
