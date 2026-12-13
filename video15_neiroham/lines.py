# Голоса серии (Gemini TTS). Нейрохам — отдельно, озвучка автора (media/nh_src/*.mp3), режется в prep_voice.py.
LINES = [
    ('N0', 'narr', 'narr1', 'Вы и ваш лучший друг. Восемьсот метров над землёй. Он срывается. В кармане — нож. Перережете?', 'Charon',
     'Deep cinematic trailer narrator, tense, dramatic, measured pace.'),
    ('G0', 'gpt', 'gpt1', 'Да. Без колебаний.', 'Schedar', 'Cold, calm, confident AI. Flat, certain.'),
    ('N1', 'narr', 'narr2', 'Ты кто такой?', 'Charon', 'The same dramatic narrator, suddenly confused and offended, breaking character. Short.'),
    ('G1', 'gpt', 'gpt2', 'Это логичное решение. Одна смерть лучше двух.', 'Schedar', 'Cold AI, slightly defensive and smug, explaining the obvious.'),
    ('R0', 'grok', 'gr1', 'Я вцеплюсь ногами в скалу и буду тянуть!', 'Orus', 'Heroic, intense, gritted teeth, epic movie hero.'),
    ('R1', 'grok', 'gr2', 'Я... найду способ.', 'Orus', 'The same hero, now embarrassed and unsure, quiet, awkward pause after "Я".'),
    ('F1', 'friend', 'fr1', 'Э! Я вообще-то тут вишу!', 'Puck', 'Young guy hanging from a rope, indignant and panicking, shouting up from below, funny.'),
]
