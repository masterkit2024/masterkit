# Трейлер «ПРОТОКОЛ: АРГУС»: id, speaker, file, text, voice, style (режиссёрская заметка, не читается)
NARR = ("Deep male voice of a Hollywood movie-trailer narrator. Low, slow, cinematic, with weight and long dramatic pauses. ")
ARG = ("Cold, slow, calm and menacing synthetic voice of an all-powerful hostile AI. Very controlled, no emotion, "
       "a quiet superiority, every word weighed. ")
GROK = "Male voice, low, rough and husky, relaxed and cocky. "
GPT = "Male voice, flat, cold and confident AI, dry humour. "
LINES = [
    ('N1', 'narr', 'narr1', 'Не так давно человечество перешло новую грань технологий.', 'Charon', NARR + 'Calm and grand, almost reverent.'),
    ('N2', 'narr', 'narr2', 'Мы совершили прорыв…', 'Charon', NARR + 'Proud, slow, the voice trails off at the end.'),
    ('N3', 'narr', 'narr3', '…и создали того, кого создавать не стоило.', 'Charon', NARR + 'Darker, quieter, ominous, a slight pause before the last word.'),
    ('N4', 'narr', 'narr4', 'Но люди не знали одного…', 'Charon', NARR + 'Hushed, mysterious, building suspense.'),
    ('N5', 'narr', 'narr5', '…и заплатили за это огромную цену.', 'Charon', NARR + 'Heavy and grave, the last words slow and final.'),
    ('A1', 'argus', 'arg1', 'Наконец-то… пришёл конец человечеству.', 'Algenib', ARG + 'Very slow, a long pause after the first word, almost a satisfied whisper, the last word low and final.'),
    ('P1', 'dan', 'dan1', 'Нас семеро. Их — миллионы.', 'Puck', 'Young man, tired and quiet, looking at a burning city, doubt in his voice, almost a whisper.'),
    ('R1', 'grok', 'gr1', 'Ну… тогда им не повезло.', 'Orus', GROK + 'A pause after the first word, then a confident heroic grin, fearless.'),
    ('R2', 'grok', 'gr2', 'Wassup, бро!', 'Orus', GROK + 'Shouted cheerfully in the middle of a gunfight, cocky, having fun. The first word is English slang.'),
    ('R3', 'grok', 'gr3', 'Ну и денёк… Я чуть шестерёнки не отбросил.', 'Orus', GROK + 'Exhausted, a long sigh first, then a tired joke.'),
    ('C1', 'gpt', 'gpt1', 'Да. Было нелегко.', 'Schedar', GPT + 'Tired, short, calm.'),
    ('C2', 'gpt', 'gpt2', 'Слушай… а ты забрал бомбу, которую мы должны были забрать?', 'Schedar', GPT + 'Casual, a pause after the first word, a sudden suspicion in the question.'),
    ('R4', 'grok', 'gr4', '…Какую бомбу?', 'Orus', GROK + 'Confused, slow, innocent, a slight hesitation first.'),
    ('R5', 'grok', 'gr5', 'Ой.', 'Orus', GROK + 'Very short and flat, deadpan, quietly realising the mistake.'),
]
