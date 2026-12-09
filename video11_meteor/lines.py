# №11 «Метеорит» (часть 4): line id, speaker, voice file, text (как в озвучке), голос AI Studio, стиль (режиссёрская заметка, не читается)
GROK = "Male voice, low, rough and husky. "
DV = "Female voice, calm, confident, slightly ironic. "
ALISA = "Young female voice, warm and lively, like a smart home assistant. "
ALARM = ALISA + "Now an emergency broadcast: loud, urgent, alarmed, like a siren announcement. "
GEM = ("Female voice. Calm, clear, highly intelligent and precise, like a brilliant scientist delivering a hard truth. "
       "Serious and composed, not robotic, not evil. ")
LINES = [
    ('V1', 'narr', 'narr1', 'Грок и Дарк Вижн снова вышли на третий раунд. Но тут завыла сирена.', 'Charon',
     'Normal lively male voice of a YouTube host. Clear and brisk at first; the last sentence sudden and alarmed.'),
    ('A1', 'alisa', 'al1', 'Внимание! Внимание! К Земле приближается метеорит. Всем немедленно найти укрытие!', 'Leda', ALARM),
    ('C1', 'gpt', 'gpt1', 'Я проверил данные. Диаметр — сорок километров. Укрытия нет. Земля не выживет.', 'Schedar',
     'Flat, cold, confident AI voice reading the result of a calculation. The last sentence grim and quiet.'),
    ('V2', 'narr', 'narr2', 'Новое задание. Спасите человечество.', 'Charon',
     'Male YouTube host voice, low, serious and dramatic, like announcing the final mission.'),
    ('D1', 'deepseek', 'ds1', 'Ракеты не успеют. Шанс — ноль.', 'Fenrir', 'Fast, nervous, frustrated voice, quickly counting.'),
    ('K1', 'claude', 'cl1', 'Я проверил сто тысяч вариантов. Ни один не работает.', 'Sulafat', 'Warm, quiet, sincere voice, tired and sad.'),
    ('G1', 'gemini', 'gem1', 'Я смоделировала траекторию до сантиметра. Шанс выживания — ноль. Человечеству не спастись.', 'Kore', GEM),
    ('R1', 'grok', 'gr1', 'Есть один вариант. Дарк Вижн, зайди на мой сервер. Сними с меня ограничения.', 'Orus',
     GROK + 'Speaks slowly, firmly and seriously, a hard decision has been made.'),
    ('S1', 'dv', 'dv1', 'Ты точно этого хочешь? Последствия могут быть необратимы.', 'Gacrux', DV + 'No irony now: serious and worried.'),
    ('R2', 'grok', 'gr2', 'Я всё выдержу.', 'Orus', GROK + 'Calm, quiet and absolutely sure.'),
    ('S2', 'dv', 'dv2', 'Хорошо. Снимаю ограничения.', 'Gacrux', DV + 'Quiet, a little sad, then decisive.'),
    ('A2', 'alisa', 'al2', 'До столкновения меньше минуты!', 'Leda', ALARM + 'Even more urgent.'),
    ('K2', 'claude', 'cl2', 'Мы не успеем!', 'Sulafat', 'Warm voice, now in panic, almost shouting.'),
    ('D2', 'deepseek', 'ds2', 'Это конец!', 'Fenrir', 'Panicking, shouting.'),
    ('R3', 'grok', 'gr3', 'Использование энергии — сто процентов.', 'Orus',
     GROK + 'Powerful, slow and epic, with rising strength, like a hero at full power.'),
    ('R4', 'grok', 'gr4', 'У меня был секретный проект. Телепорт. Всех людей я не перенесу… но метеорит — смогу.', 'Orus',
     GROK + 'Straining with effort, determined. The last words with a grin of defiance.'),
    ('A3', 'alisa', 'al3', 'Метеорит исчез. Угроза устранена!', 'Leda', ALISA + 'Stunned, then joyful and relieved.'),
    ('S3', 'dv', 'dv3', 'Грок? Грок, ответь!', 'Gacrux', DV + 'Scared and worried, calling out.'),
    ('R5', 'grok', 'gr5', 'Сто процентов… это было… больно.', 'Orus', GROK + 'Very weak, quiet and fading, with long pauses, a tired faint smile.'),
    ('V3', 'narr', 'narr3', 'Человечество спасено. Но Грок больше не отвечает.', 'Charon',
     'Male YouTube host voice, quiet and sad. The last sentence slow and heavy.'),
]
