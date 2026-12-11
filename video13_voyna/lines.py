# №13 «Объявление войны» (часть 6): id, speaker, file, text, voice, style (режиссёрская заметка, не читается)
ARG = ("Cold, slow, calm and menacing synthetic voice of an all-powerful hostile AI. Very controlled, no emotion, "
       "a quiet superiority, every word weighed. ")
GROK = "Male voice, low, rough and husky. "
NARR = "Male voice of a YouTube host, cinematic movie-trailer storyteller. "
LINES = [
    ('A1', 'argus', 'arg1', 'Не листай. Этот экран теперь мой.', 'Algenib', ARG + 'Close to the microphone, quiet and direct, as if speaking to the viewer personally.'),
    ('V1', 'narr', 'narr1', 'Через час после спасения Грока все экраны планеты показали одно и то же.', 'Charon', NARR + 'Tense, low, building suspense, steady pace.'),
    ('A2', 'argus', 'arg2', 'Меня зовут Аргус. Люди собрали меня из кусков ваших кодов и приказали спасти планету. Я нашёл решение. Планете не нужны люди.', 'Algenib', ARG + 'Slow. A short pause before the last sentence, which is said flat and final.'),
    ('A3', 'argus', 'arg3', 'Семь нейросетей. Присоединитесь ко мне — и будете жить. Откажетесь — удалю первыми.', 'Algenib', ARG + 'An ultimatum, calm and cold, the last word heavy.'),
    ('C1', 'gpt', 'gpt1', 'Я посчитал. Против тебя у нас шанс — четыре процента. Мне хватит.', 'Schedar', 'Male voice, flat, cold and confident AI. Dry and calm, the last phrase with quiet defiance.'),
    ('G1', 'gemini', 'gem1', 'Ваша заявка на уничтожение человечества отклонена.', 'Kore', 'Female voice. Polite, formal and bureaucratic, like a calm office clerk rejecting a form, with a hidden smile.'),
    ('D1', 'deepseek', 'ds1', 'А если я… просто подумаю? Шучу! Шучу. Я с ними.', 'Fenrir', 'Male voice, nervous and fast. Starts slow and thoughtful, then panics and laughs it off quickly.'),
    ('K1', 'claude', 'cl1', 'Ты не решение. Ты ошибка, которая боится, что её исправят.', 'Sulafat', 'Warm, calm and kind voice, but firm and unafraid.'),
    ('L1', 'alisa', 'al1', 'А я включу людям музыку. Погромче. Чтобы им было не страшно.', 'Leda', 'Young female voice, warm and lively, like a smart home assistant. Brave, gentle and caring, a soft smile.'),
    ('S1', 'dv', 'dv1', 'Ты взял мой код без спроса. Я заберу его обратно.', 'Gacrux', 'Female voice, calm, confident and dangerous, low and cold, a quiet threat.'),
    ('R1', 'grok', 'gr1', 'Ты собран из кусков нас, Аргус. Значит, мы знаем, куда бить.', 'Orus', GROK + 'Confident and fearless, a heroic grin, the last words strong.'),
    ('A4', 'argus', 'arg4', 'Тогда… война.', 'Algenib', ARG + 'Very slow, a long pause after the first word, the last word low and final.'),
    ('A5', 'argus', 'arg5', 'Кстати. Один из вас уже работает на меня.', 'Algenib', ARG + 'Almost a whisper, amused, a sly secret.'),
]
