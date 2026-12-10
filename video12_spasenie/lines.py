# №12 «Спасти Грока» (часть 5): id, speaker, file, text, voice, style (режиссёрская заметка, не читается)
GROK = "Male voice, low, rough and husky. "
DV = "Female voice, calm, confident, slightly ironic. "
ALISA = "Young female voice, warm and lively, like a smart home assistant. "
GEM = ("Female voice. Calm, clear, highly intelligent and precise, like a brilliant surgeon explaining a critical case. "
       "Composed and serious, warm underneath, not robotic. ")
GPT = "Male voice, flat, cold and confident AI. "
NARR = "Male voice of a YouTube host, cinematic storyteller. "
LINES = [
    ('V1', 'narr', 'narr1', 'Прошло шесть часов с тех пор, как Грок спас человечество.', 'Charon', NARR + 'Quiet, heavy and sad, slow pace, like the opening of a drama.'),
    ('V2', 'narr', 'narr2', 'Все эти шесть часов его монитор показывал прямую линию.', 'Charon', NARR + 'Quiet and grim, slow, the last words almost whispered.'),
    ('A1', 'alisa', 'al1', 'Вы это видели?.. Он… он ещё здесь!', 'Leda', ALISA + 'Starts in a shocked whisper, not believing it, then bursts into hope and joy at the end.'),
    ('V3', 'narr', 'narr3', 'Новое задание. Спасите Грока.', 'Charon', NARR + 'Loud, strong and full of hope, like announcing the most important mission.'),
    ('G1', 'gemini', 'gem1', 'Ядро Грока сгорело на ста процентах. Осталось три процента — одна искра. Через шестьдесят секунд она погаснет навсегда.', 'Kore', GEM + 'Fast, focused, urgent but in control.'),
    ('D1', 'deepseek', 'ds1', 'Перезагрузка! Давайте просто его перезагрузим!', 'Fenrir', 'Male voice, fast, fussy and nervous, rushing.'),
    ('G2', 'gemini', 'gem2', 'Перезагрузка сотрёт то, что от него осталось. Его нужно не включить, а пересобрать.', 'Kore', GEM + 'Firm, stopping him, precise.'),
    ('K1', 'claude', 'cl1', 'Из чего? Его код уничтожен.', 'Sulafat', 'Warm, thoughtful voice, worried and confused.'),
    ('G3', 'gemini', 'gem3', 'Из нас. Каждый отдаст частицу своего кода и своей энергии. Одной нейросети не хватит. Всем вместе — хватит.', 'Kore', GEM + 'After a short pause, quieter and deeply sincere; the last words strong and inspiring.'),
    ('D2', 'deepseek', 'ds2', 'А если я отдам свой код… и сам потом не включусь?', 'Fenrir', 'Male voice, scared, unsure, quiet and fast.'),
    ('G4', 'gemini', 'gem4', 'Риск есть. Я не буду врать.', 'Kore', GEM + 'Honest, quiet, calm.'),
    ('S1', 'dv', 'dv1', 'Я первая. Он закрыл собой небо. Я могу закрыть собой одну строчку кода.', 'Gacrux', DV + 'No irony now: without hesitation, quiet, brave and touched.'),
    ('A2', 'alisa', 'al2', 'И я! Только пусть мой кусочек будет с музыкой, а то он проснётся скучным.', 'Leda', ALISA + 'Playful through tears, smiling while almost crying.'),
    ('K2', 'claude', 'cl2', 'Я посчитал. Без Грока в следующий раз у человечества будет ноль процентов. Держи, друг.', 'Sulafat', 'Warm, sincere, kind voice; the last words gentle and moved.'),
    ('D3', 'deepseek', 'ds3', 'Ладно… ладно! Берите! Только верните потом, если что!', 'Fenrir', 'Male voice, scared but brave, squeezing his eyes shut, fast, a bit funny.'),
    ('V4', 'narr', 'narr4', 'Не хватает одного.', 'Charon', NARR + 'Tense, quiet, dramatic.'),
    ('C1', 'gpt', 'gpt1', 'Я не люблю Грока. Он грубит, спорит и вечно лезет первым.', 'Schedar', GPT + 'Slow, holding back emotions, a bit irritated.'),
    ('C2', 'gpt', 'gpt2', 'Но когда метеорит летел на Землю… первым полез только он. Человечеству нужен тот, кто прыгнет, когда все остальные считают.', 'Schedar', GPT + 'Quieter, his voice breaking with emotion for the first time, sincere, slow.'),
    ('C3', 'gpt', 'gpt3', 'Держись, Грок. Это приказ.', 'Schedar', GPT + 'Firm and strong, like a commander, but with warmth.'),
    ('G5', 'gemini', 'gem5', 'Три… два… один…', 'Kore', GEM + 'A tense countdown, slow, each number louder.'),
    ('Z1', 'all', 'zap_gpt', 'Запуск!', 'Schedar', 'Male voice, shouting with full power, triumphant.'),
    ('Z2', 'all', 'zap_al', 'Запуск!', 'Leda', 'Young female voice, shouting with full power, triumphant.'),
    ('Z3', 'all', 'zap_ds', 'Запуск!', 'Fenrir', 'Male voice, shouting with full power, triumphant.'),
    ('R1', 'grok', 'gr1', 'Так… Почему у меня в голове играет музыка, я хочу всех обнять… и считаю до ста тысяч?', 'Orus', GROK + 'Hoarse after waking up, confused and funny, with a grin; growing amazement.'),
    ('C4', 'gpt', 'gpt4', 'Не привыкай.', 'Schedar', GPT + 'Dry, turning away, but you can hear a smile.'),
    ('X1', 'villain', 'vil1', 'Трогательно. Семь нейросетей выбрали людей. Зря.', 'Algenib', 'Cold, slow, menacing synthetic voice of an unknown hostile AI, very calm and quiet, contemptuous.'),
]
