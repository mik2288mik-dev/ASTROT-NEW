/**
 * Complete EN and ES translations for static Russian astro/numerology data modules:
 * - lib/chineseHoroscope.ts (CHINESE_PROFILES, CHINESE_ELEMENT_DETAIL)
 * - lib/numerologyRich.ts (PYTH_CELLS, getPythCellReading, NUM_DAY_RICH, NUM_SOUL_RICH, NUM_PERS_RICH, NUM_BDAY_RICH)
 * - lib/nameCompatibility.ts (ARCHETYPES, PAIR_TONES, headlineFor, fallback names, dynamic patterns)
 */

const PAIRS: ReadonlyArray<readonly [ru: string, en: string, es: string]> = [
  // =========================================================================
  // 1. lib/chineseHoroscope.ts - CHINESE_PROFILES (12 animals x 6 fields)
  // =========================================================================

  // 0: Rat (Крыса)
  [
    'У тебя быстрый ум и редкое чутьё на возможности: замечаешь выгоду и скрытые детали там, где другие проходят мимо. Внешне можешь казаться лёгким и общительным человеком, но внутри всегда держишь трезвый расчёт и запасной план.',
    'You have a quick mind and a rare instinct for opportunity: you spot value and hidden details where others walk right past. On the outside you may seem easygoing and sociable, yet inside you always keep a clear head and a backup plan.',
    'Tienes una mente rápida y un instinto poco común para las oportunidades: detectas el valor y los detalles ocultos donde otros pasan de largo. Por fuera puedes parecer sociable y desenfadado, pero por dentro siempre mantienes un cálculo claro y un plan de respaldo.',
  ],
  [
    'Находчивость, умение договариваться с разными людьми и собирать ресурсы даже в непростых условиях.',
    'Resourcefulness, the skill to reach agreements with all kinds of people, and the ability to gather resources even in tough conditions.',
    'Ingenio, habilidad para llegar a acuerdos con todo tipo de personas y capacidad para reunir recursos incluso en condiciones difíciles.',
  ],
  [
    'Для своих людей делаешь многое и ценишь преданность. В паре важно ощущение команды и честности: фальшь считываешь мгновенно и закрываешься, если чувствуешь игру.',
    'You do a lot for the people you love and value loyalty deeply. In a relationship, feeling like a team and having honesty matter most: you spot insincerity right away and shut down if you sense games.',
    'Haces mucho por los tuyos y valoras profundamente la lealtad. En pareja importan el sentido de equipo y la honestidad: detectas la falsedad al instante y te cierras si percibes juegos.',
  ],
  [
    'Лучше всего раскрываешься там, где нужны живой ум, переговоры, торговля, аналитика и быстрые решения. Деньги любишь держать под контролем и умеешь создавать подушку безопасности.',
    'You shine where a sharp mind, negotiation, trade, analytics, and fast decisions are needed. You like keeping money under control and know how to build a solid safety net.',
    'Brillas donde hacen falta agilidad mental, negociación, comercio, análisis y decisiones rápidas. Te gusta mantener el dinero bajo control y sabes construir un buen colchón de seguridad.',
  ],
  [
    '2026 - год Огненной Лошади, а Крыса и Лошадь стоят напротив друг друга, поэтому год принесёт резкие повороты и проверку на выдержку. Не ввязывайся в сомнительные сделки и не сжигай мосты на эмоциях. Если держать холодный ум и опираться на проверенных людей, к осени выйдешь в ощутимый плюс.',
    '2026 is the Year of the Fire Horse, and Rat and Horse sit directly opposite each other, so expect sharp turns and a test of composure. Stay out of shady deals and do not burn bridges on impulse. Keep a cool head and lean on trusted people, and by autumn you will come out clearly ahead.',
    '2026 es el Año del Caballo de Fuego, y la Rata y el Caballo están frente a frente, así que el año traerá giros bruscos y pondrá a prueba tu temple. Evita tratos dudosos y no quemes puentes por impulso. Si mantienes la cabeza fría y te apoyas en gente de confianza, para otoño saldrás claramente ganando.',
  ],
  [
    '2027 - год Огненной Козы: темп станет заметно мягче, но мелкие недоразумения с людьми могут накапливаться, если молчать о том, что не нравится. Зато в деньгах и семье год очень достойный: спокойный разговор сразу снимает острые углы, а к лету появятся выгодные знакомства и шанс укрепить достаток.',
    '2027 is the Year of the Fire Goat: the pace softens noticeably, though small misunderstandings can pile up if you stay silent about what bothers you. In money and family life, however, the year is very rewarding: a calm talk smooths out rough edges right away, and by summer useful connections and a chance to strengthen your finances will appear.',
    '2027 es el Año de la Cabra de Fuego: el ritmo se suaviza bastante, aunque pueden acumularse pequeños malentendidos si callas lo que te molesta. En dinero y familia, en cambio, será un año muy sólido: una charla tranquila lima enseguida las asperezas y hacia el verano surgirán contactos valiosos y la ocasión de reforzar tu bienestar.',
  ],

  // 1: Ox (Бык)
  [
    'На тебя можно положиться: не бросаешь слова на ветер и умеешь спокойно доводить до результата то, от чего другие устают на полпути. Не любишь суету и чужое давление - предпочитаешь двигаться в своём ритме, но основательно и надолго.',
    'People can count on you: you keep your word and calmly see through what others give up on halfway. You dislike fuss and outside pressure, preferring to move at your own pace while building something thorough and lasting.',
    'Se puede contar contigo: cumples tu palabra y llevas con calma hasta el final aquello que otros abandonan a mitad de camino. No te gustan las prisas ni la presión ajena; prefieres avanzar a tu propio ritmo, pero con solidez y para largo.',
  ],
  [
    'Терпение, внутренняя стойкость, верность слову и умение строить крепкий фундамент в делах и доме.',
    'Patience, inner resilience, keeping your word, and the ability to build a strong foundation at work and at home.',
    'Paciencia, fortaleza interior, fidelidad a tu palabra y capacidad para construir bases firmes en el trabajo y en el hogar.',
  ],
  [
    'В чувствах без громкой показухи, зато с настоящей заботой и поступками. Тебе нужен человек, рядом с которым спокойно и предсказуемо, без постоянных эмоциональных качелей.',
    'In love you skip loud displays and show real care through your actions. You need someone who brings peace and steadiness, without constant emotional roller coasters.',
    'En el amor evitas las grandes escenas y demuestras cariño real con hechos. Necesitas a alguien a tu lado con quien haya calma y estabilidad, sin constantes vaivenes emocionales.',
  ],
  [
    'Твоя сила - системность и качество. Лучше всего зарабатываешь там, где ценят надёжность, мастерство и долгую игру, а не разовую удачу.',
    'Your strength lies in structure and quality. You earn best where reliability, craftsmanship, and the long game are valued over one-off luck.',
    'Tu fuerza está en el orden y la calidad. Ganas mejor donde se valoran la fiabilidad, el buen oficio y el largo plazo por encima de la suerte pasajera.',
  ],
  [
    'Огненная Лошадь в 2026 задаёт быстрый темп, который поначалу может раздражать. Не сопротивляйся переменам в работе и графике - просто встраивай их в свой план по шагам. Хороший год, чтобы обновить подход к деньгам и закрыть давние бытовые вопросы.',
    'The Fire Horse sets a fast pace in 2026 that may feel irritating at first. Do not fight changes in your work or schedule; fold them into your plan one step at a time. It is a good year to refresh your approach to money and settle long-standing household matters.',
    'El Caballo de Fuego marca en 2026 un ritmo rápido que al principio puede incomodarte. No te resistas a los cambios en el trabajo o el horario; intégralos paso a paso en tu plan. Es un buen año para renovar tu relación con el dinero y cerrar asuntos pendientes del hogar.',
  ],
  [
    '2027 - год Огненной Козы, а Бык и Коза стоят напротив друг друга, поэтому год принесёт заметные перемены в доме, круге общения или привычном укладе. Не держись за старое из упрямства: если воспринимать перемены спокойно, к осени обновишь жизнь так, как давно хотел, и выйдешь из года сильнее.',
    '2027 is the Year of the Fire Goat, and Ox and Goat stand opposite each other, bringing noticeable shifts in home life, your social circle, or daily routines. Do not cling to old habits out of stubbornness: meet change calmly, and by autumn you will refresh your life the way you have long wanted and finish the year stronger.',
    '2027 es el Año de la Cabra de Fuego, y el Buey y la Cabra se oponen, por lo que habrá cambios claros en el hogar, tu círculo o tu rutina. No te aferres a lo viejo por terquedad: si aceptas los cambios con serenidad, para otoño renovarás tu vida como deseabas desde hace tiempo y saldrás más fuerte.',
  ],

  // 2: Tiger (Тигр)
  [
    'В тебе много смелости, прямоты и живого характера. Не терпишь, когда тобой командуют или ставят в тесные рамки, и всегда встаёшь на защиту близких. Там, где другие сомневаются, часто делаешь первый шаг и задаёшь тон.',
    'You have plenty of courage, directness, and spirited energy. You cannot stand being bossed around or boxed in, and you always step up to protect those close to you. Where others hesitate, you often take the first step and set the tone.',
    'Tienes mucha valentía, franqueza y un carácter vivo. No soportas que te den órdenes ni que te encierren en límites estrechos, y siempre sales a defender a los tuyos. Donde otros dudan, sueles dar el primer paso y marcar el ritmo.',
  ],
  [
    'Решительность, харизма, честность и способность заряжать других своей энергией.',
    'Decisiveness, charisma, honesty, and the power to energize everyone around you.',
    'Determinación, carisma, honestidad y la capacidad de contagiar tu energía a los demás.',
  ],
  [
    'Любишь ярко, щедро и всем сердцем. В отношениях важны искренность, уважение к твоей свободе и живой интерес друг к другу - скука и контроль быстро гасят чувства.',
    'You love boldly, generously, and with your whole heart. In relationships, sincerity, respect for your freedom, and genuine curiosity about each other are essential; boredom and control quickly cool your feelings.',
    'Amas con intensidad, generosidad y de todo corazón. En la pareja importan la sinceridad, el respeto por tu libertad y el interés vivo mutuo; el aburrimiento y el control apagan rápido tus sentimientos.',
  ],
  [
    'Тесно в жёсткой рутине: лучше всего проявляешься в лидерстве, своём деле, смелых запусках и там, где виден личный вклад и масштаб.',
    'Rigid routine feels cramped to you: you thrive in leadership, your own venture, bold launches, and anywhere your personal impact and scale are visible.',
    'La rutina rígida te queda pequeña: das lo mejor en el liderazgo, un proyecto propio, lanzamientos valientes y donde se note tu aporte personal y tu alcance.',
  ],
  [
    'Сильный и удачный год: Лошадь и Тигр - природные союзники. В 2026 смелые шаги в карьере, переезде и отношениях получают попутный ветер. Главное - не распыляться сразу на пять целей, а выбрать 1-2 главных направления.',
    'A strong and fortunate year: Horse and Tiger are natural allies. In 2026, bold moves in your career, a relocation, or relationships catch a strong tailwind. The key is not to scatter across five goals at once, but to pick 1-2 main directions.',
    'Un año fuerte y afortunado: el Caballo y el Tigre son aliados naturales. En 2026, los pasos valientes en tu carrera, una mudanza o el amor tendrán viento a favor. Lo principal es no dispersarte en cinco metas a la vez, sino elegir 1 o 2 rumbos clave.',
  ],
  [
    'В год Огненной Козы (2027) после бурного разгона приходит время закреплять победы и наслаждаться плодами. Станет больше тепла в личной жизни, появятся сильные покровители и творческий подъём. Главное - действовать мягче и чаще договариваться, а не идти напролом.',
    'In the Year of the Fire Goat (2027), after a fast sprint, it is time to lock in your wins and enjoy the rewards. Personal life grows warmer, strong backers appear, and creativity surges. The key is to move with a lighter touch and negotiate rather than push straight through.',
    'En el Año de la Cabra de Fuego (2027), tras el fuerte impulso, llega el momento de consolidar logros y disfrutar sus frutos. Habrá más calidez en tu vida personal, apoyos importantes y un auge creativo. La clave será actuar con más suavidad y dialogar en vez de ir de frente.',
  ],

  // 3: Rabbit (Кролик)
  [
    'У тебя тонкий вкус, дипломатичность и редкое умение сглаживать острые углы. Не любишь грубость и открытые конфликты, но за мягкостью скрывается упрямый характер: ты почти всегда мягко приходишь к тому, что задумал.',
    'You have refined taste, diplomacy, and a rare gift for smoothing out rough edges. You dislike rudeness and open conflict, yet behind your gentleness sits quiet determination: you almost always find a soft way to reach what you set out to do.',
    'Tienes buen gusto, diplomacia y un don especial para limar asperezas. No te gustan la brusquedad ni los conflictos abiertos, pero tras tu suavidad hay un carácter tenaz: casi siempre logras con tacto aquello que te propones.',
  ],
  [
    'Чувство меры, такт, умение слышать людей и создавать вокруг себя уют и порядок.',
    'A sense of proportion, tact, the ability to listen, and a talent for creating warmth and order around you.',
    'Sentido de la medida, tacto, capacidad de escucha y talento para crear calidez y orden a tu alrededor.',
  ],
  [
    'Ценишь нежность, доверие и спокойную атмосферу дома. В паре расцветаешь рядом с тем, кто бережно относится к твоим чувствам и умеет разговаривать без крика.',
    'You value tenderness, trust, and a peaceful home atmosphere. In a relationship you blossom beside someone who handles your feelings with care and knows how to talk things through without shouting.',
    'Valoras la ternura, la confianza y un ambiente tranquilo en casa. En pareja floreces junto a alguien que cuida tus sentimientos y sabe hablar sin levantar la voz.',
  ],
  [
    'Сильно проявляешься там, где важны вкус, сервис, переговоры, дизайн, работа с людьми и вдумчивая стратегия без лишнего шума.',
    'You excel where taste, service, negotiation, design, working with people, and thoughtful strategy without unnecessary noise make the difference.',
    'Destacas donde cuentan el buen gusto, el trato, la negociación, el diseño, el trabajo con personas y la estrategia serena sin ruido innecesario.',
  ],
  [
    'В 2026 вокруг будет много суеты, но для тебя год складывается ровно, если не пытаться бежать за чужой скоростью. Отличное время укрепить дом, здоровье, близкие связи и спокойно вырасти в доходе через полезные знакомства.',
    '2026 will feel busy around you, yet your own year stays steady if you avoid chasing someone else\'s pace. It is a great time to strengthen your home, health, and close bonds, and to grow your income calmly through helpful connections.',
    'En 2026 habrá mucho ajetreo alrededor, pero tu año avanzará con calma si no intentas correr al ritmo de otros. Es un momento excelente para cuidar tu hogar, tu salud y tus vínculos cercanos, y aumentar tus ingresos poco a poco gracias a buenos contactos.',
  ],
  [
    'Один из самых удачных годов цикла: Коза и Кролик - верные союзники. В 2027 всё, что ты бережно выстраивал раньше, начинает приносить радость, деньги и признание. Прекрасный год для любви, семьи, красивого обустройства дома и смелых творческих шагов.',
    'One of the luckiest years of the cycle: Goat and Rabbit are loyal allies. In 2027, everything you carefully built earlier starts bringing joy, money, and recognition. A wonderful year for love, family, making your home beautiful, and taking bold creative steps.',
    'Uno de los años más afortunados del ciclo: la Cabra y el Conejo son aliados fieles. En 2027 todo lo que construiste con cuidado empieza a dar alegría, dinero y reconocimiento. Un año magnífico para el amor, la familia, embellecer tu hogar y dar pasos creativos valientes.',
  ],

  // 4: Dragon (Дракон)
  [
    'В тебе чувствуется масштаб, яркость и внутренняя сила. Не любишь мелких игр и полумер - если берёшься за дело, то хочешь сделать его заметно и красиво. Люди быстро замечают твоё присутствие и часто ждут от тебя инициативы.',
    'People sense scale, brightness, and inner strength in you. You dislike petty games and half-measures; when you take something on, you want to do it boldly and well. Others notice your presence right away and often look to you to lead.',
    'Se perciben en ti amplitud, brillo y fuerza interior. No te gustan los juegos pequeños ni las medias tintas: cuando emprendes algo, quieres hacerlo de forma notable y cuidada. La gente nota enseguida tu presencia y suele esperar que tomes la iniciativa.',
  ],
  [
    'Уверенность, смелое видение, щедрость и умение вдохновлять окружающих.',
    'Confidence, bold vision, generosity, and the ability to inspire the people around you.',
    'Confianza, visión audaz, generosidad y capacidad para inspirar a quienes te rodean.',
  ],
  [
    'В любви важны восхищение, взаимное уважение и ощущение, что рядом сильный союзник. Готов отдавать очень много, если видишь искренность и поддержку.',
    'In love, admiration, mutual respect, and feeling a strong ally beside you matter deeply. You are willing to give a great deal when you see sincerity and genuine support.',
    'En el amor importan la admiración, el respeto mutuo y sentir a tu lado a un gran aliado. Das muchísimo cuando ves sinceridad y apoyo real.',
  ],
  [
    'Твоя стихия - заметные проекты, управление, творчество, публичность и амбициозные цели. Скучная работа без роста быстро вытягивает из тебя силы.',
    'Your element is high-visibility projects, management, creativity, public work, and ambitious goals. Dull work with no room to grow drains your energy fast.',
    'Tu terreno son los proyectos visibles, la dirección, la creatividad, la vida pública y las metas ambiciosas. Un trabajo aburrido y sin crecimiento te quita las fuerzas muy rápido.',
  ],
  [
    '2026 принесёт много энергии и поводов выйти на новый уровень, но не всё пойдёт строго по твоему сценарию. Не тяни всё в одиночку - в этом году больше всего выигрываешь через сильных партнёров и гибкость.',
    '2026 brings plenty of energy and openings to step up to a new level, though not everything will follow your exact script. Do not carry it all alone: this year you gain the most through strong partners and flexibility.',
    '2026 traerá mucha energía y motivos para subir de nivel, aunque no todo seguirá tu guion al pie de la letra. No cargues con todo en solitario: este año ganarás más con socios sólidos y flexibilidad.',
  ],
  [
    'Год Огненной Козы в 2027 открывает для Дракона яркую полосу творчества, удачных поездок и внимания людей. Деньги приходят легче через личный талант и тёплые связи, а не через жёсткую борьбу. В личной жизни станет больше романтики и искреннего восхищения.',
    'The Year of the Fire Goat in 2027 opens a bright stretch of creativity, rewarding trips, and warm attention for the Dragon. Money comes more easily through personal talent and warm connections than through tough battles. Personal life brings more romance and sincere admiration.',
    'El Año de la Cabra de Fuego en 2027 abre para el Dragón una etapa luminosa de creatividad, buenos viajes y atención positiva. El dinero llega con más facilidad mediante tu talento personal y vínculos cálidos que por lucha dura. En lo personal habrá más romance y admiración sincera.',
  ],

  // 5: Snake (Змея)
  [
    'У тебя глубокий взгляд, спокойная выдержка и сильное чутьё на людей. Сначала внимательно наблюдаешь и всё обдумываешь, и только потом делаешь точный шаг. Редко ошибаешься в намерениях окружающих и не любишь пустой болтовни.',
    'You have a deep gaze, calm composure, and a sharp instinct for people. First you watch closely and think everything through, and only then do you make a precise move. You rarely misread others\' intentions and have little patience for empty chatter.',
    'Tienes una mirada profunda, serenidad y un gran instinto para leer a las personas. Primero observas con atención y lo piensas todo bien, y solo después das un paso certero. Rara vez te equivocas con las intenciones ajenas y no disfrutas la charla vacía.',
  ],
  [
    'Мудрость, самообладание, стратегическое мышление и умение ждать идеальный момент.',
    'Wisdom, self-control, strategic thinking, and the patience to wait for the ideal moment.',
    'Sabiduría, autocontrol, pensamiento estratégico y habilidad para esperar el momento exacto.',
  ],
  [
    'Впускаешь в душу не каждого, но если выбрал человека - привязываешься глубоко. В отношениях важны доверие, личное пространство и честность без недосказанности.',
    'You do not let just anyone into your inner world, yet once you choose someone, you bond deeply. In relationships, trust, personal space, and clear honesty without hidden meanings are vital.',
    'No dejas entrar a cualquiera en tu mundo interior, pero cuando eliges a alguien te vinculas de verdad. En la pareja son esenciales la confianza, el espacio personal y la honestidad sin rodeos.',
  ],
  [
    'Отлично справляешься со сложными вопросами, финансами, аналитикой, консалтингом и любым делом, где выигрывает не громкость, а точность расчёта.',
    'You handle complex problems, finance, analytics, consulting, and any field where precision beats noise.',
    'Te desenvuelves muy bien en asuntos complejos, finanzas, análisis, consultoría y cualquier ámbito donde gana la precisión y no el ruido.',
  ],
  [
    'Огненная Лошадь в 2026 ускоряет события, а тебе важно не поддаваться чужой панике. Год особенно хорош для обучения, смены стратегии, новых полезных связей и тихого укрепления доходов - крупные решения принимай на холодную голову.',
    'The Fire Horse speeds up events in 2026, so your job is not to get swept into other people\'s panic. The year is especially good for learning, refining your strategy, making useful connections, and quietly growing your income; make big decisions with a cool head.',
    'El Caballo de Fuego acelera los hechos en 2026 y te conviene no contagiarte del apuro ajeno. Es un año muy propicio para aprender, ajustar tu estrategia, sumar contactos útiles y fortalecer ingresos en silencio; toma las decisiones grandes con cabeza fría.',
  ],
  [
    '2027 - тёплый, гармоничный и плодотворный год для Змеи: Огненная Коза приносит спокойный рост достатка, удачные вложения и душевный уют. То, что ты задумал в тишине раньше, начнёт складываться красиво и без лишнего напряжения.',
    '2027 is a warm, harmonious, and fruitful year for the Snake: the Fire Goat brings steady financial growth, smart investments, and peace of mind. What you quietly planned earlier starts falling into place smoothly and without unnecessary strain.',
    '2027 será un año cálido, armónico y fructífero para la Serpiente: la Cabra de Fuego trae crecimiento sereno del bienestar, buenas inversiones y calma interior. Lo que pensaste en silencio antes empezará a tomar forma con soltura y sin tensión extra.',
  ],

  // 6: Horse (Лошадь)
  [
    'В тебе много движения, живой энергии и тяги к свободе. Быстро загораешься свежими идеями, легко сходишься с людьми и не переносишь застоя. Когда есть цель и простор, успеваешь сделать за день то, на что у других уходит неделя.',
    'You are full of motion, lively energy, and a strong pull toward freedom. Fresh ideas light you up fast, you connect easily with people, and stagnation wears you down. With a clear goal and room to move, you can do in a day what takes others a week.',
    'Hay en ti mucho movimiento, energía viva y deseo de libertad. Te entusiasmas rápido con ideas nuevas, conectas fácil con la gente y no soportas el estancamiento. Con una meta clara y espacio para actuar, logras en un día lo que a otros les lleva una semana.',
  ],
  [
    'Скорость, открытость, оптимизм, самостоятельность и смелость начинать с нуля.',
    'Speed, openness, optimism, independence, and the courage to start from scratch.',
    'Rapidez, apertura, optimismo, independencia y valentía para empezar de cero.',
  ],
  [
    'В любви ценишь лёгкость, живые эмоции и общие приключения. Тебе важно оставаться собой даже в самой близкой паре - без ревнивого контроля и скучных правил.',
    'In love you value lightness, lively emotions, and shared adventures. Staying yourself even in your closest bond matters to you, free from jealous control and dull rules.',
    'En el amor valoras la ligereza, las emociones vivas y las aventuras compartidas. Te importa seguir siendo tú incluso en la relación más cercana, sin celos controladores ni reglas aburridas.',
  ],
  [
    'Лучше всего идут динамичные сферы, поездки, продажи, медиа, своё дело и проекты с быстрым результатом. Монотонная бумага быстро утомляет.',
    'Fast-moving fields suit you best: travel, sales, media, your own business, and projects with quick results. Endless paperwork tires you out fast.',
    'Se te dan mejor los sectores dinámicos, viajes, ventas, medios, proyectos propios y tareas con resultados rápidos. El papeleo monótono te agota enseguida.',
  ],
  [
    '2026 - год твоего знака (Огненной Лошади), поэтому внимание, события и перемены будут на максимуме. Энергии хватит на большой рывок, но легко перегореть от спешки. Выбирай главное, береги сон и не принимай резких решений на эмоциях.',
    '2026 is your own sign\'s year (Fire Horse), so attention, events, and change run at full volume. You have enough energy for a major leap, yet rushing makes burnout easy. Pick what matters most, guard your sleep, and avoid drastic choices in the heat of emotion.',
    '2026 es el año de tu propio signo (Caballo de Fuego), así que la atención, los sucesos y los cambios estarán al máximo. Tendrás fuerza para un gran impulso, pero la prisa puede agotarte. Elige lo esencial, cuida tu descanso y evita decisiones bruscas en caliente.',
  ],
  [
    'Потрясающе тёплый год: Лошадь и Коза - тайные друзья, поэтому 2027 принесёт поддержку судьбы почти на каждом шагу. После бурного 2026 появится больше радости, любви, выгодных союзов и ощущения, что рядом именно твои люди.',
    'A wonderfully warm year: Horse and Goat are secret friends, so 2027 brings timely support at nearly every turn. After an intense 2026, expect more joy, love, rewarding alliances, and the feeling that you are surrounded by your kind of people.',
    'Un año extraordinariamente cálido: el Caballo y la Cabra son amigos secretos, así que 2027 traerá apoyo oportuno casi a cada paso. Tras un 2026 intenso, llegarán más alegría, amor, buenas alianzas y la certeza de estar rodeado de tu gente.',
  ],

  // 7: Goat (Коза)
  [
    'В тебе сочетаются тонкое чувство красоты, доброта и глубокий внутренний мир. Остро чувствуешь настроение людей и обстановку вокруг. Когда рядом поддержка и спокойствие, раскрываешься удивительно ярко и творчески.',
    'You blend a refined eye for beauty, kindness, and a rich inner world. You sense people\'s moods and the atmosphere around you right away. With calm support beside you, you open up with remarkable warmth and creativity.',
    'Combinas un sentido fino de la belleza, bondad y un mundo interior profundo. Percibes con claridad el ánimo de la gente y el ambiente a tu alrededor. Cuando tienes apoyo y calma cerca, brillas con enorme fuerza creativa.',
  ],
  [
    'Эмпатия, вкус, воображение, умение объединять людей и создавать тёплую атмосферу.',
    'Empathy, taste, imagination, the gift for bringing people together, and creating a warm atmosphere.',
    'Empatía, buen gusto, imaginación, facilidad para unir a las personas y crear un ambiente cálido.',
  ],
  [
    'В отношениях ищешь душевную близость, нежность и надёжное плечо. Критика и холодность ранят сильнее, чем ты показываешь, зато на тепло отвечаешь вдвойне.',
    'In relationships you look for emotional closeness, tenderness, and a steady shoulder. Criticism and coldness hurt more than you let on, while warmth brings out twice as much devotion from you.',
    'En la pareja buscas cercanía emocional, ternura y un hombro firme. La crítica y la frialdad te duelen más de lo que muestras, pero a la calidez respondes por partida doble.',
  ],
  [
    'Сильно проявляешься в творчестве, заботе о людях, психологии, эстетике, обучении и командной работе, где ценят живой человеческий подход.',
    'You thrive in creative work, caring for people, psychology, aesthetics, teaching, and teamwork where a genuine human touch is prized.',
    'Destacas en la creatividad, el cuidado de personas, la psicología, la estética, la enseñanza y el trabajo en equipo donde se valora el trato humano.',
  ],
  [
    'Очень тёплый и поддерживающий год: Лошадь и Коза - тайные друзья. В 2026 легче складываются отношения, творческие планы, переезд или обустройство дома. Смело принимай помощь людей - в этом году рядом окажутся нужные союзники.',
    'A very warm and supportive year: Horse and Goat are secret friends. In 2026, relationships, creative plans, moving, or improving your home flow more easily. Accept help openly: the right allies show up right beside you this year.',
    'Un año muy cálido y de apoyo: el Caballo y la Cabra son amigos secretos. En 2026 fluyen mejor las relaciones, los planes creativos, una mudanza o arreglar tu hogar. Acepta la ayuda sin miedo: este año tendrás cerca a los aliados adecuados.',
  ],
  [
    '2027 - год твоего знака (Огненной Козы): время выйти из тени, поверить в свой талант и смело заявить о своих желаниях. Событий и эмоций будет много, поэтому береги свой покой и выбирай только те люди и затеи, от которых на душе по-настоящему светло.',
    '2027 is your own sign\'s year (Fire Goat): time to step out of the shadows, trust your talent, and speak up for what you want. Events and emotions will run high, so guard your peace and choose only the people and ventures that genuinely lift your spirit.',
    '2027 es el año de tu signo (Cabra de Fuego): momento de salir de la sombra, creer en tu talento y expresar con claridad lo que deseas. Habrá muchos sucesos y emociones, así que cuida tu calma y elige solo a las personas y proyectos que de verdad te iluminen por dentro.',
  ],

  // 8: Monkey (Обезьяна)
  [
    'У тебя острый, подвижный ум, отличное чувство юмора и талант находить выход из самых запутанных историй. Быстро схватываешь новое, легко подстраиваешься под перемены и умеешь очаровать почти любую компанию.',
    'You have a sharp, agile mind, a great sense of humor, and a knack for finding your way out of tangled situations. You pick up new things fast, adapt smoothly to change, and can charm almost any room.',
    'Tienes una mente ágil y despierta, gran sentido del humor y talento para encontrar salida a los líos más enredados. Aprendes rápido lo nuevo, te adaptas bien a los cambios y sabes encantar a casi cualquier grupo.',
  ],
  [
    'Изобретательность, быстрая обучаемость, обаяние и нестандартный взгляд на привычные вещи.',
    'Inventiveness, fast learning, charm, and a fresh angle on everyday things.',
    'Inventiva, aprendizaje rápido, encanto y una mirada original sobre lo cotidiano.',
  ],
  [
    'В паре тебе нужен человек, с которым интересно разговаривать, смеяться и придумывать новое. Однообразие быстро утомляет, а искренний интерес держит тебя рядом надолго.',
    'In a partner you need someone fun to talk with, laugh with, and invent new plans alongside. Sameness bores you quickly, while genuine curiosity keeps you invested for the long run.',
    'En pareja necesitas a alguien con quien dé gusto conversar, reír e imaginar planes nuevos. La monotonía te cansa rápido, mientras que el interés sincero te mantiene cerca por mucho tiempo.',
  ],
  [
    'Блестяще справляешься с переговорами, технологиями, маркетингом, антикризисными вопросами и любым делом, где нужна смекалка и гибкость.',
    'You excel at negotiation, technology, marketing, troubleshooting crises, and any work that rewards quick wits and flexibility.',
    'Te luces en negociación, tecnología, marketing, resolución de crisis y cualquier trabajo que pida ingenio y flexibilidad.',
  ],
  [
    'Активный и живой год - как раз в твоём вкусе. В 2026 пользу принесут поездки, новые знакомства, смелые идеи и обновление навыков. Единственный совет: не бросай удачные проекты на полпути ради следующей блестящей затеи.',
    'An active, lively year that suits your style well. In 2026, trips, new contacts, bold ideas, and sharpening your skills pay off. Just one tip: do not drop promising projects halfway to chase the next shiny idea.',
    'Un año activo y vibrante, justo a tu medida. En 2026 te beneficiarán los viajes, nuevos contactos, ideas atrevidas y actualizar tus habilidades. Un solo consejo: no abandones proyectos que van bien a mitad de camino por correr tras la siguiente ocurrencia brillante.',
  ],
  [
    'В 2027 год Огненной Козы принесёт тебе красивое сочетание удачи в деньгах и яркой личной жизни. Легко будут складываться знакомства, творческие задумки и поездки. Улыбка, обаяние и лёгкий нрав откроют двери, которые раньше казались закрытыми.',
    'In 2027, the Year of the Fire Goat brings a lovely blend of financial luck and a vibrant personal life. New connections, creative plans, and trips come together smoothly. Your smile, charm, and easy manner open doors that once seemed shut.',
    'En 2027, el Año de la Cabra de Fuego te trae una gran combinación de buena suerte en el dinero y una vida personal muy viva. Los contactos, las ideas creativas y los viajes saldrán con soltura. Tu sonrisa, tu encanto y tu trato ligero abrirán puertas que antes parecían cerradas.',
  ],

  // 9: Rooster (Петух)
  [
    'Ты ценишь ясность, порядок и честность. Замечаешь мелкие детали, мимо которых проходят остальные, любишь, когда всё сделано на совесть, и говоришь правду прямо, без лишних обиняков.',
    'You value clarity, order, and honesty. You catch small details everyone else misses, like work done thoroughly, and speak the truth plainly without beating around the bush.',
    'Valoras la claridad, el orden y la honestidad. Notas pequeños detalles que otros pasan por alto, te gusta que las cosas estén bien hechas y dices la verdad de frente, sin rodeos.',
  ],
  [
    'Собранность, наблюдательность, чувство стиля, пунктуальность и умение доводить дело до блеска.',
    'Focus, sharp observation, a sense of style, punctuality, and the skill to polish work until it shines.',
    'Concentración, capacidad de observación, sentido del estilo, puntualidad y talento para dejar cada trabajo impecable.',
  ],
  [
    'В любви преданность и искренность для тебя на первом месте. Иногда бываешь слишком требовательным к себе и близким - когда чуть снижаешь планку контроля, в паре сразу становится теплее.',
    'In love, loyalty and sincerity come first for you. At times you can be too demanding of yourself and those close to you; when you loosen your grip on control a little, warmth returns to the relationship right away.',
    'En el amor, la lealtad y la sinceridad están primero para ti. A veces exiges demasiado a los tuyos y a ti; en cuanto aflojas un poco el control, la calidez vuelve enseguida a la pareja.',
  ],
  [
    'Прекрасно раскрываешься в управлении процессами, финансах, аналитике, праве, стиле и везде, где нужны точность, вкус и личная ответственность.',
    'You shine in operations, finance, analytics, law, styling, and anywhere accuracy, taste, and personal accountability matter.',
    'Brillas en gestión de procesos, finanzas, análisis, derecho, estilo y en cualquier ámbito donde hagan falta precisión, buen gusto y responsabilidad personal.',
  ],
  [
    '2026 будет шумным и быстрым, а ты любишь понятный план. Год принесёт заметный рост в карьере и репутации, если не пытаться контролировать каждую мелочь и позволить событиям иногда идти своим путём.',
    '2026 will be loud and fast, while you prefer a clear plan. The year brings visible growth in your career and reputation if you resist micromanaging every detail and let events unfold naturally at times.',
    '2026 será movido y veloz, y tú prefieres un plan claro. El año traerá un crecimiento visible en tu carrera y reputación si evitas controlar cada detalle y dejas que algunas cosas sigan su curso.',
  ],
  [
    '2027 год Огненной Козы принесёт больше спокойствия, красоты и приятных наград за твои старания. Отлично идут творческие идеи, обновление стиля и уютные перемены дома. Чем мягче ты общаешься с близкими, тем больше тепла и удачи приходит в ответ.',
    'In 2027, the Year of the Fire Goat brings more calm, beauty, and pleasant rewards for your efforts. Creative projects, a style refresh, and cozy home updates go especially well. The gentler you speak with loved ones, the more warmth and good luck come back to you.',
    'En 2027, el Año de la Cabra de Fuego traerá más calma, belleza y gratas recompensas por tu esfuerzo. Irán muy bien las ideas creativas, renovar tu estilo y hacer cambios acogedores en casa. Cuanto más suave sea tu trato con los tuyos, más calidez y buena suerte recibirás de vuelta.',
  ],

  // 10: Dog (Собака)
  [
    'Для тебя главное - честность, верность и чувство справедливости. Не терпишь фальши и двойных стандартов, всегда приходишь на выручку своим и умеешь слушать по-настоящему. Рядом с тобой люди чувствуют надёжность.',
    'What matters most to you is honesty, loyalty, and fairness. You cannot stand fakery or double standards, you always show up for your people, and you truly listen. Around you, others feel safe and supported.',
    'Para ti lo esencial son la honestidad, la lealtad y el sentido de justicia. No soportas la falsedad ni la doble vara, siempre acudes en ayuda de los tuyos y sabes escuchar de verdad. A tu lado la gente siente seguridad.',
  ],
  [
    'Преданность, прямота, трезвый взгляд на вещи и умение защитить то, что действительно дорого.',
    'Devotion, directness, a clear-eyed outlook, and the strength to protect what truly matters.',
    'Lealtad, franqueza, mirada realista y fuerza para proteger lo que de verdad importa.',
  ],
  [
    'Ищешь глубокое доверие и партнёра на одной волне. Не играешь в интриги: если любишь, то по-настоящему и надолго, и ждёшь такой же прямоты в ответ.',
    'You look for deep trust and a partner on your wavelength. You do not play mind games: when you love, it is real and lasting, and you expect that same straightforwardness in return.',
    'Buscas confianza profunda y una pareja en tu misma sintonía. No juegas a intrigas: cuando amas, lo haces de verdad y para largo, y esperas la misma claridad de vuelta.',
  ],
  [
    'Тебя ценят за ответственность и порядочность. Отлично идут сферы, где важны доверие, помощь людям, право, управление, IT и крепкие командные проекты.',
    'People value you for responsibility and integrity. Fields built on trust, helping others, law, management, tech, and strong team projects fit you naturally.',
    'Te valoran por tu responsabilidad e integridad. Se te dan muy bien los campos basados en la confianza, la ayuda a otros, el derecho, la gestión, la tecnología y los buenos proyectos en equipo.',
  ],
  [
    'Один из лучших годов цикла: Лошадь и Собака - верные союзники. В 2026 смелее заявляй о себе, проси большего в работе и открывайся новым людям. То, во что вкладывался раньше, начнёт давать ощутимую отдачу.',
    'One of the best years of the cycle: Horse and Dog are loyal allies. In 2026, speak up more boldly, ask for more at work, and welcome new people in. What you invested in earlier starts paying real dividends.',
    'Uno de los mejores años del ciclo: el Caballo y el Perro son aliados fieles. En 2026 hazte notar con más confianza, pide más en el trabajo y ábrete a nuevas personas. Aquello en lo que invertiste antes empezará a dar frutos claros.',
  ],
  [
    'Год Огненной Козы (2027) научит чуть меньше переживать за весь мир и больше радовать себя. Возможны споры с упрямыми людьми - не трать на них душу, опирайся на верных друзей и семью. Во второй половине года придёт приятный достаток и заслуженное спокойствие.',
    'The Year of the Fire Goat (2027) teaches you to worry a little less about the whole world and treat yourself more kindly. Clashes with stubborn people may pop up; save your energy and lean on loyal friends and family. The second half of the year brings comfortable finances and well-earned peace.',
    'El Año de la Cabra de Fuego (2027) te enseñará a preocuparte un poco menos por todo el mundo y darte más alegrías. Pueden surgir roces con gente terca: no desgastes tu ánimo ahí y apóyate en tus amigos fieles y tu familia. En la segunda mitad llegarán mayor desahogo económico y calma merecida.',
  ],

  // 11: Pig (Свинья)
  [
    'В тебе много тепла, щедрости и умения радоваться простым хорошим вещам. Открыто относишься к людям, ценишь комфорт и искренние разговоры. По натуре миролюбивый человек, но если задеть твоих близких - умеешь стоять твёрдо.',
    'You carry plenty of warmth, generosity, and a gift for enjoying simple good things. You meet people openly and appreciate comfort and heartfelt talks. By nature you are peaceful, yet if someone hurts your loved ones, you stand firm.',
    'Tienes mucha calidez, generosidad y facilidad para disfrutar las cosas buenas y sencillas. Tratas a la gente con apertura y valoras la comodidad y las charlas sinceras. Eres pacífico por naturaleza, pero si tocan a los tuyos sabes mantenerte firme.',
  ],
  [
    'Доброжелательность, душевная широта, вкус к жизни и умение притягивать к себе хороших людей.',
    'Kindness, big-heartedness, a zest for life, and a knack for drawing good people to you.',
    'Amabilidad, generosidad de espíritu, gusto por la vida y don para atraer a buenas personas.',
  ],
  [
    'Любишь тепло, заботливо и без хитрости. Важно не растворяться в партнёре полностью и вовремя замечать, ценят ли твою отдачу взаимно.',
    'You love warmly, thoughtfully, and without games. Just be careful not to lose yourself completely in a partner, and notice early whether your effort is truly returned.',
    'Amas con calidez, cuidado y sin dobleces. Conviene no diluirte por completo en tu pareja y notar a tiempo si tu entrega es correspondida.',
  ],
  [
    'Хорошо идут дела, связанные с людьми, гостеприимством, творчеством, финансами и проектами, где важны комфорт, честность и приятная атмосфера.',
    'Work involving people, hospitality, creativity, finance, and projects built on comfort, honesty, and a welcoming atmosphere suits you well.',
    'Se te dan muy bien los trabajos vinculados con personas, hospitalidad, creatividad, finanzas y proyectos donde importan el confort, la honestidad y un buen ambiente.',
  ],
  [
    '2026 пройдёт ровно и плодотворно, если не ввязываться в чужие споры и беречь своё время. Хороший год для укрепления финансов, путешествий, удовольствия от жизни и тёплых семейных перемен.',
    '2026 unfolds smoothly and productively if you stay out of other people\'s arguments and protect your time. It is a good year for strengthening finances, traveling, enjoying life, and welcoming warm family changes.',
    '2026 avanzará de forma estable y productiva si evitas meterte en disputas ajenas y cuidas tu tiempo. Es un buen año para afianzar tus finanzas, viajar, disfrutar de la vida y vivir cambios cálidos en familia.',
  ],
  [
    'Один из самых счастливых годов 12-летнего цикла: Коза и Свинья - близкие союзники! В 2027 открываются дороги к достатку, любви, красивым поездкам и семейному счастью. Смело загадывай большие желания - год щедро отвечает взаимностью.',
    'One of the happiest years of the 12-year cycle: Goat and Pig are close allies! In 2027, paths open toward prosperity, love, memorable trips, and family happiness. Dream big: the year gives back generously.',
    'Uno de los años más felices del ciclo de 12 años: la Cabra y el Cerdo son grandes aliados. En 2027 se abren caminos hacia la prosperidad, el amor, viajes hermosos y felicidad familiar. Atrévete a desear en grande: el año te responderá con generosidad.',
  ],

  // CHINESE_ELEMENT_DETAIL (5 elements)
  [
    'Стихия Металла добавляет тебе твёрдости, собранности и верности слову: ты не любишь полумер и умеешь отстаивать своё.',
    'The Metal element adds firmness, focus, and fidelity to your word: you dislike half-measures and know how to stand up for what is yours.',
    'El elemento Metal te aporta firmeza, concentración y lealtad a tu palabra: no te gustan las medias tintas y sabes defender lo tuyo.',
  ],
  [
    'Стихия Воды добавляет гибкости, тонкого чутья и умения находить мягкий обходной путь там, где другие идут напролом.',
    'The Water element adds flexibility, keen intuition, and the knack for finding a smooth way around where others push straight ahead.',
    'El elemento Agua te da flexibilidad, intuición fina y habilidad para encontrar un camino suave allí donde otros embisten de frente.',
  ],
  [
    'Стихия Дерева добавляет тяги к росту, живости и доброты: ты легко учишься новому и помогаешь развиваться тем, кто рядом.',
    'The Wood element adds a drive to grow, vitality, and kindness: you learn new things easily and help the people around you grow too.',
    'El elemento Madera te suma afán de crecimiento, vitalidad y bondad: aprendes lo nuevo con facilidad y ayudas a crecer a quienes te rodean.',
  ],
  [
    'Стихия Огня добавляет страсти, смелости и яркости: ты быстро зажигаешься идеей и заряжаешь энергией окружающих.',
    'The Fire element adds passion, courage, and brightness: you catch fire quickly with a fresh idea and energize everyone around you.',
    'El elemento Fuego te añade pasión, valentía y brillo: te entusiasmas rápido con una idea y llenas de energía a quienes te rodean.',
  ],
  [
    'Стихия Земли добавляет устойчивости, здравого смысла и терпения: на тебя можно опереться, и ты умеешь строить надолго.',
    'The Earth element adds steadiness, common sense, and patience: people can lean on you, and you know how to build things that last.',
    'El elemento Tierra te aporta estabilidad, sentido común y paciencia: la gente puede apoyarse en ti y sabes construir para largo.',
  ],

  // =========================================================================
  // 2. lib/numerologyRich.ts - PYTH_CELLS + getPythCellReading
  // =========================================================================

  // Level badges and prefix patterns
  [
    'Точка роста (цифры нет)',
    'Growth point (no digits)',
    'Punto de crecimiento (sin dígito)',
  ],
  [
    'Спокойная база (1 цифра)',
    'Steady base (1 digit)',
    'Base serena (1 dígito)',
  ],
  [
    'Уверенный баланс (2 цифры)',
    'Confident balance (2 digits)',
    'Equilibrio firme (2 dígitos)',
  ],
  [
    'Сильный акцент ({0} цифры)',
    'Strong emphasis ({0} digits)',
    'Acento fuerte ({0} dígitos)',
  ],
  [
    'Квадрат Пифагора · {0}',
    'Pythagorean Square · {0}',
    'Cuadrado de Pitágoras · {0}',
  ],
  [
    'Квадрат Пифагора · Сильный акцент ({0} цифры)',
    'Pythagorean Square · Strong emphasis ({0} digits)',
    'Cuadrado de Pitágoras · Acento fuerte ({0} dígitos)',
  ],

  // Cell 1: Character (Характер и воля)
  ['Характер и воля', 'Character and willpower', 'Carácter y voluntad'],
  [
    'Показывает силу воли, самостоятельность и то, как ты отстаиваешь своё мнение.',
    'Shows your willpower, independence, and how you stand up for your views.',
    'Muestra tu fuerza de voluntad, independencia y cómo defiendes tu opinión.',
  ],
  [
    'Ты мягкий и гибкий человек: не любишь давить на людей и предпочитаешь договариваться миром.',
    'You are gentle and flexible: you dislike pushing people and prefer peaceful agreement.',
    'Eres una persona suave y flexible: no te gusta presionar y prefieres llegar a acuerdos en paz.',
  ],
  [
    'Умение слушать и сглаживать конфликты без упрямства.',
    'The ability to listen and ease conflicts without stubbornness.',
    'Capacidad para escuchar y suavizar conflictos sin terquedad.',
  ],
  [
    'Не соглашайся на чужие условия только ради спокойствия - тренируйся говорить «нет».',
    'Do not agree to others\' terms just to keep the peace; practice saying "no".',
    'No aceptes condiciones ajenas solo por evitar roces; practica decir "no".',
  ],
  [
    'Спокойный, ровный характер: ты умеешь идти на компромисс и не тратишь силы на бессмысленные споры.',
    'A calm, even character: you know how to compromise and do not waste energy on pointless arguments.',
    'Carácter sereno y parejo: sabes ceder cuando hace falta y no gastas fuerzas en discusiones sin sentido.',
  ],
  [
    'Дипломатичность и умение работать в команде без борьбы за власть.',
    'Diplomacy and the skill to work on a team without power struggles.',
    'Diplomacia y habilidad para trabajar en equipo sin luchas de poder.',
  ],
  [
    'Не откладывай свои желания в долгий ящик ради чужого удобства.',
    'Do not put your own wishes on the back burner just for someone else\'s convenience.',
    'No dejes tus propios deseos para después solo por comodidad ajena.',
  ],
  [
    'Золотая середина характера: ты уверен в себе, умеешь настоять на своём, но при этом слышишь собеседника.',
    'A balanced middle ground: you feel confident and can stand your ground while still listening to the other person.',
    'El punto justo del carácter: confías en ti y sabes mantener tu postura, pero sigues escuchando a quien tienes delante.',
  ],
  [
    'Устойчивая самооценка, спокойное лидерство и уважение со стороны людей.',
    'Steady self-esteem, calm leadership, and natural respect from others.',
    'Autoestima estable, liderazgo tranquilo y respeto natural de los demás.',
  ],
  [
    'Помни, что иногда проще делегировать, чем делать всё самому.',
    'Remember that sometimes it is simpler to delegate than to do everything yourself.',
    'Recuerda que a veces es más sencillo delegar que encargarte de todo por tu cuenta.',
  ],
  [
    'Сильный, яркий характер и высокая воля: ты привык сам выбирать путь и не любишь, когда тобой командуют.',
    'A strong, vivid character and high willpower: you are used to choosing your own path and dislike being bossed around.',
    'Carácter fuerte y voluntad alta: sueles elegir tu propio camino y no te gusta que te den órdenes.',
  ],
  [
    'Решительность, харизма и способность вести за собой других в сложный момент.',
    'Decisiveness, charisma, and the ability to lead others through tough moments.',
    'Determinación, carisma y capacidad para guiar a otros en momentos difíciles.',
  ],
  [
    'Давай близким право на свой темп и мнение - мягкость только усилит твой авторитет.',
    'Give loved ones room for their own pace and views; gentleness will only strengthen your authority.',
    'Deja que los tuyos tengan su propio ritmo y opinión; la suavidad solo reforzará tu autoridad.',
  ],
  // Combined summaries for Cell 1
  [
    'Показывает силу воли, самостоятельность и то, как ты отстаиваешь своё мнение. Ты мягкий и гибкий человек: не любишь давить на людей и предпочитаешь договариваться миром.',
    'Shows your willpower, independence, and how you stand up for your views. You are gentle and flexible: you dislike pushing people and prefer peaceful agreement.',
    'Muestra tu fuerza de voluntad, independencia y cómo defiendes tu opinión. Eres una persona suave y flexible: no te gusta presionar y prefieres llegar a acuerdos en paz.',
  ],
  [
    'Показывает силу воли, самостоятельность и то, как ты отстаиваешь своё мнение. Спокойный, ровный характер: ты умеешь идти на компромисс и не тратишь силы на бессмысленные споры.',
    'Shows your willpower, independence, and how you stand up for your views. A calm, even character: you know how to compromise and do not waste energy on pointless arguments.',
    'Muestra tu fuerza de voluntad, independencia y cómo defiendes tu opinión. Carácter sereno y parejo: sabes ceder cuando hace falta y no gastas fuerzas en discusiones sin sentido.',
  ],
  [
    'Показывает силу воли, самостоятельность и то, как ты отстаиваешь своё мнение. Золотая середина характера: ты уверен в себе, умеешь настоять на своём, но при этом слышишь собеседника.',
    'Shows your willpower, independence, and how you stand up for your views. A balanced middle ground: you feel confident and can stand your ground while still listening to the other person.',
    'Muestra tu fuerza de voluntad, independencia y cómo defiendes tu opinión. El punto justo del carácter: confías en ti y sabes mantener tu postura, pero sigues escuchando a quien tienes delante.',
  ],
  [
    'Показывает силу воли, самостоятельность и то, как ты отстаиваешь своё мнение. Сильный, яркий характер и высокая воля: ты привык сам выбирать путь и не любишь, когда тобой командуют.',
    'Shows your willpower, independence, and how you stand up for your views. A strong, vivid character and high willpower: you are used to choosing your own path and dislike being bossed around.',
    'Muestra tu fuerza de voluntad, independencia y cómo defiendes tu opinión. Carácter fuerte y voluntad alta: sueles elegir tu propio camino y no te gusta que te den órdenes.',
  ],

  // Cell 2: Energy (Энергия и тонус)
  ['Энергия и тонус', 'Energy and vitality', 'Energía y vitalidad'],
  [
    'Отвечает за запас жизненных сил, эмоциональный фон и скорость восстановления.',
    'Reflects your reserve of life force, emotional baseline, and recovery speed.',
    'Refleja tu reserva de vitalidad, tu tono emocional y tu ritmo de recuperación.',
  ],
  [
    'Энергия у тебя не бьёт фонтаном сама по себе - её важно беречь и пополнять через сон, движение и приятных людей.',
    'Your energy does not overflow automatically, so it helps to protect and refill it through sleep, movement, and good company.',
    'Tu energía no brota sola sin fin; conviene cuidarla y recargarla con buen descanso, movimiento y gente que te haga bien.',
  ],
  [
    'Тонкая чувствительность к атмосфере и умение замечать то, что пропускают другие.',
    'Fine sensitivity to the atmosphere and an eye for details others miss.',
    'Sensibilidad fina al ambiente y habilidad para notar lo que otros pasan por alto.',
  ],
  [
    'Не пытайся работать на износ: короткий отдых и прогулка восстанавливают тебя быстрее кофе.',
    'Do not push yourself to exhaustion: a short break and a walk recharge you faster than coffee.',
    'No trabajes hasta agotarte: una pausa breve y una caminata te recuperan más rápido que el café.',
  ],
  [
    'Ровный, экономный запас сил: на спокойный ритм энергии хватает, но шум и перегрузки быстро выматывают.',
    'A steady, measured reserve: you have plenty of energy for a calm pace, while noise and overload drain you quickly.',
    'Una reserva pareja y medida: alcanza bien para un ritmo tranquilo, pero el ruido y la sobrecarga te cansan rápido.',
  ],
  [
    'Умение распределять силы без лишней суеты и ценить качественный отдых.',
    'Knowing how to pace your energy without fuss and value real rest.',
    'Habilidad para dosificar fuerzas sin agobios y valorar el descanso de calidad.',
  ],
  [
    'Держи нормальный режим сна и избегай общения с людьми, после которых чувствуешь опустошение.',
    'Keep a steady sleep routine and limit time with people who leave you feeling drained.',
    'Mantén un buen horario de sueño y evita pasar tiempo con personas que te dejan sin energía.',
  ],
  [
    'Хороший, крепкий запас энергии: ты легко справляешься с плотным графиком и заряжаешь теплом тех, кто рядом.',
    'A solid, healthy energy reserve: you handle a full schedule easily and share warmth with everyone around you.',
    'Una buena y firme reserva de energía: llevas bien una agenda intensa y transmites calidez a quienes están cerca.',
  ],
  [
    'Выносливость, живое обаяние и быстрое восстановление после нагрузок.',
    'Stamina, lively charm, and quick recovery after hard effort.',
    'Resistencia, encanto natural y recuperación rápida tras el esfuerzo.',
  ],
  [
    'Направляй избыток сил в спорт, дела или творчество, чтобы энергия не застаивалась.',
    'Channel extra energy into exercise, projects, or creativity so it never stagnates.',
    'Canaliza el exceso de fuerza en deporte, proyectos o creatividad para que la energía no se estanque.',
  ],
  [
    'Очень мощный энергетический потенциал: рядом с тобой оживает пространство, а дела сдвигаются быстрее.',
    'Very strong energy potential: rooms come alive around you and projects move faster.',
    'Potencial energético muy alto: a tu alrededor el ambiente cobra vida y los asuntos avanzan más rápido.',
  ],
  [
    'Природный магнетизм, сильная отдача и способность вытягивать большие проекты.',
    'Natural magnetism, strong drive, and the power to carry major projects forward.',
    'Magnetismo natural, gran entrega y capacidad para sacar adelante grandes proyectos.',
  ],
  [
    'Тебе обязательно нужен физический выход для энергии - прогулки, спорт, активные хобби.',
    'You definitely need a physical outlet for your energy: walks, sports, or active hobbies.',
    'Necesitas sí o sí una salida física para tu energía: caminatas, deporte o pasatiempos activos.',
  ],
  // Combined summaries for Cell 2
  [
    'Отвечает за запас жизненных сил, эмоциональный фон и скорость восстановления. Энергия у тебя не бьёт фонтаном сама по себе - её важно беречь и пополнять через сон, движение и приятных людей.',
    'Reflects your reserve of life force, emotional baseline, and recovery speed. Your energy does not overflow automatically, so it helps to protect and refill it through sleep, movement, and good company.',
    'Refleja tu reserva de vitalidad, tu tono emocional y tu ritmo de recuperación. Tu energía no brota sola sin fin; conviene cuidarla y recargarla con buen descanso, movimiento y gente que te haga bien.',
  ],
  [
    'Отвечает за запас жизненных сил, эмоциональный фон и скорость восстановления. Ровный, экономный запас сил: на спокойный ритм энергии хватает, но шум и перегрузки быстро выматывают.',
    'Reflects your reserve of life force, emotional baseline, and recovery speed. A steady, measured reserve: you have plenty of energy for a calm pace, while noise and overload drain you quickly.',
    'Refleja tu reserva de vitalidad, tu tono emocional y tu ritmo de recuperación. Una reserva pareja y medida: alcanza bien para un ritmo tranquilo, pero el ruido y la sobrecarga te cansan rápido.',
  ],
  [
    'Отвечает за запас жизненных сил, эмоциональный фон и скорость восстановления. Хороший, крепкий запас энергии: ты легко справляешься с плотным графиком и заряжаешь теплом тех, кто рядом.',
    'Reflects your reserve of life force, emotional baseline, and recovery speed. A solid, healthy energy reserve: you handle a full schedule easily and share warmth with everyone around you.',
    'Refleja tu reserva de vitalidad, tu tono emocional y tu ritmo de recuperación. Una buena y firme reserva de energía: llevas bien una agenda intensa y transmites calidez a quienes están cerca.',
  ],
  [
    'Отвечает за запас жизненных сил, эмоциональный фон и скорость восстановления. Очень мощный энергетический потенциал: рядом с тобой оживает пространство, а дела сдвигаются быстрее.',
    'Reflects your reserve of life force, emotional baseline, and recovery speed. Very strong energy potential: rooms come alive around you and projects move faster.',
    'Refleja tu reserva de vitalidad, tu tono emocional y tu ritmo de recuperación. Potencial energético muy alto: a tu alrededor el ambiente cobra vida y los asuntos avanzan más rápido.',
  ],

  // Cell 3: Interest (Интерес и любознательность)
  ['Интерес и любознательность', 'Interest and curiosity', 'Interés y curiosidad'],
  [
    'Показывает тягу к знаниям, широту кругозора, творческий вкус и умение учиться.',
    'Shows your appetite for learning, breadth of outlook, creative taste, and ability to pick up new skills.',
    'Muestra tus ganas de aprender, amplitud de miras, gusto creativo y facilidad para incorporar conocimientos.',
  ],
  [
    'Ты практик: тебя не цепляют сухие теории без пользы, зато в деле ты быстро схватываешь то, что реально работает.',
    'You are hands-on: dry theory with no use leaves you cold, yet in practice you quickly grasp what actually works.',
    'Eres práctico: la teoría seca sin utilidad no te atrapa, pero en la acción captas enseguida lo que de verdad funciona.',
  ],
  [
    'Трезвый фокус на конкретном результате вместо бесконечного сбора информации.',
    'A clear focus on concrete results instead of endless information gathering.',
    'Enfoque claro en resultados concretos en lugar de acumular información sin fin.',
  ],
  [
    'Иногда разрешай себе учиться просто ради интереса - свежие идеи приходят именно оттуда.',
    'Every now and then let yourself learn purely out of curiosity; fresh ideas often come from there.',
    'De vez en cuando permítete aprender solo por gusto; muchas ideas frescas nacen justo ahí.',
  ],
  [
    'Избирательный интерес: если тема зацепила, погружаешься глубоко; если нет - не тратишь на неё время.',
    'Selective curiosity: when a topic hooks you, you dive deep; when it does not, you move right on.',
    'Interés selectivo: si un tema te atrapa, profundizas a fondo; si no, no pierdes tiempo en él.',
  ],
  [
    'Умение быстро отличать полезное от информационного шума.',
    'The skill to separate useful knowledge from noise quickly.',
    'Habilidad para distinguir rápido lo útil del ruido informativo.',
  ],
  [
    'Подпитывай любопытство новыми книгами, поездками или разговорами с интересными людьми.',
    'Feed your curiosity with new books, trips, or talks with interesting people.',
    'Alimenta tu curiosidad con libros nuevos, viajes o charlas con gente interesante.',
  ],
  [
    'Живой ум и широкий кругозор: легко схватываешь новое, видишь связи между разными сферами и любишь разбираться в деталях.',
    'A lively mind and broad horizons: you grasp new topics fast, see links across fields, and enjoy digging into details.',
    'Mente viva y horizonte amplio: captas rápido lo nuevo, ves conexiones entre distintas áreas y disfrutas entender los detalles.',
  ],
  [
    'Способность быстро осваивать новые навыки и находить нестандартные решения.',
    'Quick mastery of new skills and a talent for unconventional solutions.',
    'Facilidad para dominar habilidades nuevas y hallar soluciones poco comunes.',
  ],
  [
    'Выбирай 1-2 главных направления, чтобы не распыляться сразу на десяток хобби.',
    'Pick 1-2 main directions so you do not spread yourself across ten hobbies at once.',
    'Elige 1 o 2 rumbos principales para no dispersarte entre diez aficiones a la vez.',
  ],
  [
    'Яркий исследовательский склад ума: тебе важно докопаться до сути, учиться и постоянно расширять горизонты.',
    'A vivid explorer\'s mind: you want to get to the root of things, keep learning, and expand your horizons.',
    'Mente investigadora muy marcada: necesitas llegar al fondo, aprender y ampliar horizontes sin parar.',
  ],
  [
    'Глубокая эрудиция, нестандартное мышление и умение объяснять сложное простыми словами.',
    'Deep knowledge, original thinking, and the gift for explaining complex things simply.',
    'Amplia cultura, pensamiento original y talento para explicar lo complejo con palabras sencillas.',
  ],
  [
    'Переводи знания в практику почаще - не жди, пока изучишь тему на 100%.',
    'Put knowledge into practice sooner; do not wait until you know a subject 100%.',
    'Lleva lo aprendido a la práctica más seguido; no esperes a dominar un tema al 100%.',
  ],
  // Combined summaries for Cell 3
  [
    'Показывает тягу к знаниям, широту кругозора, творческий вкус и умение учиться. Ты практик: тебя не цепляют сухие теории без пользы, зато в деле ты быстро схватываешь то, что реально работает.',
    'Shows your appetite for learning, breadth of outlook, creative taste, and ability to pick up new skills. You are hands-on: dry theory with no use leaves you cold, yet in practice you quickly grasp what actually works.',
    'Muestra tus ganas de aprender, amplitud de miras, gusto creativo y facilidad para incorporar conocimientos. Eres práctico: la teoría seca sin utilidad no te atrapa, pero en la acción captas enseguida lo que de verdad funciona.',
  ],
  [
    'Показывает тягу к знаниям, широту кругозора, творческий вкус и умение учиться. Избирательный интерес: если тема зацепила, погружаешься глубоко; если нет - не тратишь на неё время.',
    'Shows your appetite for learning, breadth of outlook, creative taste, and ability to pick up new skills. Selective curiosity: when a topic hooks you, you dive deep; when it does not, you move right on.',
    'Muestra tus ganas de aprender, amplitud de miras, gusto creativo y facilidad para incorporar conocimientos. Interés selectivo: si un tema te atrapa, profundizas a fondo; si no, no pierdes tiempo en él.',
  ],
  [
    'Показывает тягу к знаниям, широту кругозора, творческий вкус и умение учиться. Живой ум и широкий кругозор: легко схватываешь новое, видишь связи между разными сферами и любишь разбираться в деталях.',
    'Shows your appetite for learning, breadth of outlook, creative taste, and ability to pick up new skills. A lively mind and broad horizons: you grasp new topics fast, see links across fields, and enjoy digging into details.',
    'Muestra tus ganas de aprender, amplitud de miras, gusto creativo y facilidad para incorporar conocimientos. Mente viva y horizonte amplio: captas rápido lo nuevo, ves conexiones entre distintas áreas y disfrutas entender los detalles.',
  ],
  [
    'Показывает тягу к знаниям, широту кругозора, творческий вкус и умение учиться. Яркий исследовательский склад ума: тебе важно докопаться до сути, учиться и постоянно расширять горизонты.',
    'Shows your appetite for learning, breadth of outlook, creative taste, and ability to pick up new skills. A vivid explorer\'s mind: you want to get to the root of things, keep learning, and expand your horizons.',
    'Muestra tus ganas de aprender, amplitud de miras, gusto creativo y facilidad para incorporar conocimientos. Mente investigadora muy marcada: necesitas llegar al fondo, aprender y ampliar horizontes sin parar.',
  ],

  // Cell 4: Health (Здоровье и тело)
  ['Здоровье и тело', 'Health and body', 'Salud y cuerpo'],
  [
    'Отражает природный запас выносливости и то, как тело реагирует на ритм жизни.',
    'Reflects your natural stamina and how your body responds to the pace of life.',
    'Refleja tu resistencia natural y cómo responde tu cuerpo al ritmo de vida.',
  ],
  [
    'Организм тонко чувствует недосып и стресс: тебе особенно важно не геройствовать и вовремя заботиться о теле.',
    'Your body reacts quickly to lost sleep and stress, so skip playing the hero and take care of yourself in time.',
    'Tu cuerpo nota enseguida la falta de sueño y el estrés; te conviene no forzar de más y cuidarte a tiempo.',
  ],
  [
    'Чуткий внутренний сигнал - ты быстро замечаешь, когда пора притормозить.',
    'A responsive inner gauge: you notice early when it is time to slow down.',
    'Una señal interna fina: percibes pronto cuándo conviene bajar el ritmo.',
  ],
  [
    'Регулярный сон, вода и умеренное движение дают тебе в разы больше, чем редкие рывки.',
    'Regular sleep, water, and moderate movement do far more for you than occasional all-out sprints.',
    'El sueño regular, el agua y el movimiento moderado te aportan mucho más que los esfuerzos bruscos aislados.',
  ],
  [
    'Нормальный природный ресурс: при спокойном образе жизни тело служит надёжно и редко подводит.',
    'A solid natural baseline: with a balanced lifestyle your body serves you reliably and rarely lets you down.',
    'Un buen recurso natural: con un estilo de vida equilibrado tu cuerpo responde con fiabilidad y rara vez falla.',
  ],
  [
    'Хорошая адаптация, если не копить хроническую усталость.',
    'Good adaptability as long as you do not let chronic fatigue build up.',
    'Buena adaptación siempre que no acumules cansancio crónico.',
  ],
  [
    'Не игнорируй профилактику и не переноси стресс «на ногах».',
    'Do not skip preventive care or try to power through stress on your feet.',
    'No descuides la prevención ni intentes sobrellevar el estrés sin parar.',
  ],
  [
    'Крепкая физическая база и хорошая выносливость: ты спокойно переносишь нагрузки и быстро приходишь в форму.',
    'A strong physical base and solid stamina: you handle demands well and bounce back into shape fast.',
    'Base física sólida y buena resistencia: toleras bien las exigencias y recuperas la forma rápido.',
  ],
  [
    'Устойчивость к стрессу и хороший телесный тонус.',
    'Resilience to stress and strong physical tone.',
    'Resistencia al estrés y buen tono corporal.',
  ],
  [
    'Даже крепкий запас любит заботу - не забывай про отдых и спину.',
    'Even a strong reserve needs care: remember to rest and look after your back.',
    'Incluso una buena reserva agradece cuidados: no olvides el descanso ni tu espalda.',
  ],
  [
    'Очень сильный запас выносливости и телесной энергии: тело буквально просит движения, спорта и активной жизни.',
    'Very high stamina and physical drive: your body practically asks for movement, sport, and an active life.',
    'Gran reserva de resistencia y energía corporal: tu cuerpo pide movimiento, deporte y una vida activa.',
  ],
  [
    'Высокая работоспособность и быстрая регенерация.',
    'High work capacity and fast recovery.',
    'Alta capacidad de trabajo y recuperación rápida.',
  ],
  [
    'Следи за тем, чтобы физическая активность была регулярной, иначе энергия уходит в раздражение.',
    'Keep physical activity regular, or pent-up energy turns into irritability.',
    'Procura mantener actividad física regular, o la energía acumulada se volverá irritación.',
  ],
  // Combined summaries for Cell 4
  [
    'Отражает природный запас выносливости и то, как тело реагирует на ритм жизни. Организм тонко чувствует недосып и стресс: тебе особенно важно не геройствовать и вовремя заботиться о теле.',
    'Reflects your natural stamina and how your body responds to the pace of life. Your body reacts quickly to lost sleep and stress, so skip playing the hero and take care of yourself in time.',
    'Refleja tu resistencia natural y cómo responde tu cuerpo al ritmo de vida. Tu cuerpo nota enseguida la falta de sueño y el estrés; te conviene no forzar de más y cuidarte a tiempo.',
  ],
  [
    'Отражает природный запас выносливости и то, как тело реагирует на ритм жизни. Нормальный природный ресурс: при спокойном образе жизни тело служит надёжно и редко подводит.',
    'Reflects your natural stamina and how your body responds to the pace of life. A solid natural baseline: with a balanced lifestyle your body serves you reliably and rarely lets you down.',
    'Refleja tu resistencia natural y cómo responde tu cuerpo al ritmo de vida. Un buen recurso natural: con un estilo de vida equilibrado tu cuerpo responde con fiabilidad y rara vez falla.',
  ],
  [
    'Отражает природный запас выносливости и то, как тело реагирует на ритм жизни. Крепкая физическая база и хорошая выносливость: ты спокойно переносишь нагрузки и быстро приходишь в форму.',
    'Reflects your natural stamina and how your body responds to the pace of life. A strong physical base and solid stamina: you handle demands well and bounce back into shape fast.',
    'Refleja tu resistencia natural y cómo responde tu cuerpo al ritmo de vida. Base física sólida y buena resistencia: toleras bien las exigencias y recuperas la forma rápido.',
  ],
  [
    'Отражает природный запас выносливости и то, как тело реагирует на ритм жизни. Очень сильный запас выносливости и телесной энергии: тело буквально просит движения, спорта и активной жизни.',
    'Reflects your natural stamina and how your body responds to the pace of life. Very high stamina and physical drive: your body practically asks for movement, sport, and an active life.',
    'Refleja tu resistencia natural y cómo responde tu cuerpo al ritmo de vida. Gran reserva de resistencia y energía corporal: tu cuerpo pide movimiento, deporte y una vida activa.',
  ],

  // Cell 5: Logic and intuition (Логика и чутьё)
  ['Логика и чутьё', 'Logic and intuition', 'Lógica e intuición'],
  [
    'Показывает баланс между холодным расчётом, планом и внутренним чутьём.',
    'Shows the balance between cool calculation, planning, and inner instinct.',
    'Muestra el equilibrio entre el cálculo sereno, la planificación y el instinto interior.',
  ],
  [
    'Ты чаще опираешься на живое впечатление, опыт и интуицию, чем на сухие таблицы и жёсткие схемы.',
    'You lean more on live impressions, experience, and intuition than on dry spreadsheets and rigid formulas.',
    'Te apoyas más en la impresión directa, la experiencia y la intuición que en tablas frías o esquemas rígidos.',
  ],
  [
    'Способность чувствовать правильный ход без долгих вычислений.',
    'The ability to sense the right move without lengthy calculations.',
    'Capacidad para intuir el paso correcto sin largos cálculos.',
  ],
  [
    'В крупных деньгах и договорах просто проверяй ключевые цифры дважды - и будешь неуязвим.',
    'With major money matters and contracts, simply double-check the key numbers and you will be well protected.',
    'En grandes sumas y contratos, revisa dos veces las cifras clave y estarás bien cubierto.',
  ],
  [
    'Здравый практичный ум: умеешь и просчитать шаги, и вовремя прислушаться к внутреннему голосу.',
    'A sound, practical mind: you can map out steps clearly and still listen to your inner voice when it counts.',
    'Mente sensata y práctica: sabes calcular tus pasos y también escuchar a tiempo tu voz interior.',
  ],
  [
    'Хороший баланс расчёта и гибкости в повседневных решениях.',
    'A healthy blend of analysis and flexibility in everyday decisions.',
    'Buen equilibrio entre análisis y flexibilidad en las decisiones diarias.',
  ],
  [
    'Доверяй фактам, но не отмахивайся от первого тихого ощущения.',
    'Trust the facts, yet do not brush off that first quiet hunch.',
    'Confía en los hechos, pero no descartes esa primera corazonada serena.',
  ],
  [
    'Сильная логика и отличное предвидение: ты заранее видишь, к чему приведёт решение через пару шагов.',
    'Strong logic and sharp foresight: you see a few moves ahead where a decision will lead.',
    'Lógica sólida y gran visión anticipada: ves con claridad adónde llevará una decisión unos pasos más adelante.',
  ],
  [
    'Ясная голова в спорных ситуациях и умение строить рабочие планы.',
    'A clear head in tense situations and a talent for building workable plans.',
    'Cabeza clara en momentos de desacuerdo y habilidad para armar planes que funcionan.',
  ],
  [
    'Иногда позволяй себе спонтанность - не всё хорошее в жизни можно просчитать заранее.',
    'Leave room for spontaneity now and then; not everything good in life can be calculated in advance.',
    'Permítete algo de espontaneidad de vez en cuando; no todo lo bueno en la vida se puede calcular de antemano.',
  ],
  [
    'Очень сильный аналитический ум и острое чутьё: быстро раскладываешь сложный хаос по полочкам.',
    'A very sharp analytical mind paired with keen instinct: you sort complex chaos into clear order quickly.',
    'Mente analítica muy potente e instinto afilado: ordenas con rapidez el caos más complejo.',
  ],
  [
    'Способность видеть скрытые закономерности и принимать точные решения.',
    'The ability to spot hidden patterns and make accurate calls.',
    'Capacidad para ver patrones ocultos y tomar decisiones precisas.',
  ],
  [
    'Не застревай в бесконечном анализе - когда 80% ясно, смело действуй.',
    'Do not get stuck in endless analysis; once 80% is clear, act with confidence.',
    'No te quedes atrapado en un análisis sin fin: cuando el 80% esté claro, actúa con seguridad.',
  ],
  // Combined summaries for Cell 5
  [
    'Показывает баланс между холодным расчётом, планом и внутренним чутьём. Ты чаще опираешься на живое впечатление, опыт и интуицию, чем на сухие таблицы и жёсткие схемы.',
    'Shows the balance between cool calculation, planning, and inner instinct. You lean more on live impressions, experience, and intuition than on dry spreadsheets and rigid formulas.',
    'Muestra el equilibrio entre el cálculo sereno, la planificación y el instinto interior. Te apoyas más en la impresión directa, la experiencia y la intuición que en tablas frías o esquemas rígidos.',
  ],
  [
    'Показывает баланс между холодным расчётом, планом и внутренним чутьём. Здравый практичный ум: умеешь и просчитать шаги, и вовремя прислушаться к внутреннему голосу.',
    'Shows the balance between cool calculation, planning, and inner instinct. A sound, practical mind: you can map out steps clearly and still listen to your inner voice when it counts.',
    'Muestra el equilibrio entre el cálculo sereno, la planificación y el instinto interior. Mente sensata y práctica: sabes calcular tus pasos y también escuchar a tiempo tu voz interior.',
  ],
  [
    'Показывает баланс между холодным расчётом, планом и внутренним чутьём. Сильная логика и отличное предвидение: ты заранее видишь, к чему приведёт решение через пару шагов.',
    'Shows the balance between cool calculation, planning, and inner instinct. Strong logic and sharp foresight: you see a few moves ahead where a decision will lead.',
    'Muestra el equilibrio entre el cálculo sereno, la planificación y el instinto interior. Lógica sólida y gran visión anticipada: ves con claridad adónde llevará una decisión unos pasos más adelante.',
  ],
  [
    'Показывает баланс между холодным расчётом, планом и внутренним чутьём. Очень сильный аналитический ум и острое чутьё: быстро раскладываешь сложный хаос по полочкам.',
    'Shows the balance between cool calculation, planning, and inner instinct. A very sharp analytical mind paired with keen instinct: you sort complex chaos into clear order quickly.',
    'Muestra el equilibrio entre el cálculo sereno, la planificación y el instinto interior. Mente analítica muy potente e instinto afilado: ordenas con rapidez el caos más complejo.',
  ],

  // Cell 6: Work and craft (Труд и мастерство)
  ['Труд и мастерство', 'Work and craft', 'Trabajo y oficio'],
  [
    'Говорит об отношении к ручному и земному делу, деньгам и практическому результату.',
    'Speaks to how you relate to hands-on work, money, and practical results.',
    'Habla de tu relación con el trabajo práctico, el dinero y los resultados tangibles.',
  ],
  [
    'Тебя больше вдохновляют идеи, общение и творчество, чем монотонная ручная рутина.',
    'Ideas, conversation, and creativity inspire you far more than repetitive manual routine.',
    'Te inspiran mucho más las ideas, la conversación y la creatividad que la rutina manual repetitiva.',
  ],
  [
    'Умение находить лёгкие способы делать дела и вдохновлять других.',
    'A knack for finding lighter ways to get things done and inspiring others.',
    'Habilidad para hallar formas más ligeras de hacer las cosas e inspirar a otros.',
  ],
  [
    'Договаривайся с собой о простых бытовых привычках, чтобы мелкие дела не копились в ком.',
    'Set up simple daily habits with yourself so small chores do not snowball.',
    'Acuerda contigo hábitos sencillos de casa para que los pendientes pequeños no se acumulen.',
  ],
  [
    'Ты спокойно берёшься за работу, когда видишь в ней смысл и понятную отдачу.',
    'You roll up your sleeves willingly once you see the purpose and clear return in a task.',
    'Te pones manos a la obra con calma cuando ves sentido y un resultado claro en la tarea.',
  ],
  [
    'Умение сочетать вдохновение с практическим результатом.',
    'The ability to blend inspiration with practical output.',
    'Capacidad para unir inspiración con resultados prácticos.',
  ],
  [
    'Выбирай дела, где твой вклад ощутим, а не теряется в пустой суете.',
    'Choose work where your contribution truly counts instead of vanishing into busywork.',
    'Elige tareas donde tu aporte se note de verdad y no se pierda en ajetreo vacío.',
  ],
  [
    'Золотые руки и крепкая хватка: умеешь превращать замысел в качественную вещь, сервис или стабильный доход.',
    'Skilled hands and a strong grip: you turn ideas into quality craft, reliable service, or steady income.',
    'Buenas manos y pulso firme: sabes convertir una idea en un trabajo de calidad, un gran servicio o ingresos estables.',
  ],
  [
    'Практичность, вкус к добротным вещам и уважение к своему труду.',
    'Practicality, appreciation for well-made things, and respect for your own work.',
    'Sentido práctico, gusto por lo bien hecho y respeto por tu propio esfuerzo.',
  ],
  [
    'Не занижай цену своей работы и не взваливай на себя чужие обязанности.',
    'Do not underprice your work or shoulder duties that belong to others.',
    'No rebajes el valor de tu trabajo ni cargues con obligaciones ajenas.',
  ],
  [
    'Мощная работоспособность и стремление к мастерству: ты способен построить серьёзное дело с нуля.',
    'Remarkable work ethic and drive for mastery: you can build a serious venture from the ground up.',
    'Enorme capacidad de trabajo y afán de maestría: eres capaz de levantar un proyecto serio desde cero.',
  ],
  [
    'Надёжность, масштаб и умение доводить работу до высокого уровня.',
    'Reliability, scale, and the skill to finish work to a high standard.',
    'Fiabilidad, alcance y habilidad para llevar cada tarea a un nivel alto.',
  ],
  [
    'Учись отдыхать без чувства вины - ты не обязан быть продуктивным 24 часа в сутки.',
    'Learn to rest without guilt; you do not have to be productive 24 hours a day.',
    'Aprende a descansar sin culpa; no tienes que ser productivo las 24 horas del día.',
  ],
  // Combined summaries for Cell 6
  [
    'Говорит об отношении к ручному и земному делу, деньгам и практическому результату. Тебя больше вдохновляют идеи, общение и творчество, чем монотонная ручная рутина.',
    'Speaks to how you relate to hands-on work, money, and practical results. Ideas, conversation, and creativity inspire you far more than repetitive manual routine.',
    'Habla de tu relación con el trabajo práctico, el dinero y los resultados tangibles. Te inspiran mucho más las ideas, la conversación y la creatividad que la rutina manual repetitiva.',
  ],
  [
    'Говорит об отношении к ручному и земному делу, деньгам и практическому результату. Ты спокойно берёшься за работу, когда видишь в ней смысл и понятную отдачу.',
    'Speaks to how you relate to hands-on work, money, and practical results. You roll up your sleeves willingly once you see the purpose and clear return in a task.',
    'Habla de tu relación con el trabajo práctico, el dinero y los resultados tangibles. Te pones manos a la obra con calma cuando ves sentido y un resultado claro en la tarea.',
  ],
  [
    'Говорит об отношении к ручному и земному делу, деньгам и практическому результату. Золотые руки и крепкая хватка: умеешь превращать замысел в качественную вещь, сервис или стабильный доход.',
    'Speaks to how you relate to hands-on work, money, and practical results. Skilled hands and a strong grip: you turn ideas into quality craft, reliable service, or steady income.',
    'Habla de tu relación con el trabajo práctico, el dinero y los resultados tangibles. Buenas manos y pulso firme: sabes convertir una idea en un trabajo de calidad, un gran servicio o ingresos estables.',
  ],
  [
    'Говорит об отношении к ручному и земному делу, деньгам и практическому результату. Мощная работоспособность и стремление к мастерству: ты способен построить серьёзное дело с нуля.',
    'Speaks to how you relate to hands-on work, money, and practical results. Remarkable work ethic and drive for mastery: you can build a serious venture from the ground up.',
    'Habla de tu relación con el trabajo práctico, el dinero y los resultados tangibles. Enorme capacidad de trabajo y afán de maestría: eres capaz de levantar un proyecto serio desde cero.',
  ],

  // Cell 7: Luck (Удача и счастливый случай)
  ['Удача и счастливый случай', 'Luck and good fortune', 'Suerte y buenos golpes de fortuna'],
  [
    'Отражает, как часто жизнь подкидывает удачные совпадения, нужных людей и знаки.',
    'Reflects how often life sends lucky coincidences, the right people, and helpful signs your way.',
    'Refleja con qué frecuencia la vida te acerca coincidencias afortunadas, las personas justas y buenas señales.',
  ],
  [
    'Ты строишь успех сам, а не ждёшь милости от случая - зато всё, чего добиваешься, по-настоящему твоё и надёжное.',
    'You build success yourself instead of waiting on chance, so everything you achieve is truly yours and built to last.',
    'Construyes tu éxito por tu cuenta sin esperar golpes de suerte, así que todo lo que logras es de verdad tuyo y duradero.',
  ],
  [
    'Самостоятельность, трезвость и независимость от чужих обещаний.',
    'Self-reliance, clarity, and independence from other people\'s promises.',
    'Autonomía, realismo e independencia frente a promesas ajenas.',
  ],
  [
    'Не бойся пробовать новое: удача чаще приходит к тебе именно в движении.',
    'Do not be afraid to try new things: luck tends to meet you while you are in motion.',
    'No temas probar cosas nuevas: la suerte suele encontrarte cuando estás en movimiento.',
  ],
  [
    'Спокойная, тихая удача: в нужный момент находится верный контакт, совет или обходной путь.',
    'Quiet, steady luck: right when you need it, the helpful contact, advice, or shortcut shows up.',
    'Suerte tranquila y discreta: en el momento preciso aparece el contacto, consejo o atajo adecuado.',
  ],
  [
    'Умение вовремя замечать маленькие шансы и пользоваться ими.',
    'Noticing small openings in time and making good use of them.',
    'Habilidad para notar a tiempo las pequeñas oportunidades y aprovecharlas.',
  ],
  [
    'Прислушивайся к совпадениям и не откладывай удачную идею на потом.',
    'Pay attention to coincidences and do not put a good idea off for later.',
    'Presta atención a las coincidencias y no dejes una buena idea para después.',
  ],
  [
    'Сильное везение и поддержка обстоятельств: сложные ситуации нередко разворачиваются в твою пользу в последний момент.',
    'Strong fortune and supportive timing: tricky situations often swing in your favor at the last moment.',
    'Buena estrella y circunstancias a favor: situaciones difíciles suelen girar a tu favor en el último momento.',
  ],
  [
    'Лёгкость в новых начинаниях и природное чутье на удачный момент.',
    'Ease with fresh starts and a natural sense for good timing.',
    'Soltura para empezar cosas nuevas e instinto natural para el momento oportuno.',
  ],
  [
    'Сочетай везение с делом - тогда результаты будут по-настоящему большими.',
    'Pair good fortune with steady action, and your results will be truly impressive.',
    'Combina la buena suerte con acción constante y los resultados serán realmente grandes.',
  ],
  [
    'Яркий знак везения и особого чутья: рядом с тобой часто случаются неожиданные счастливые совпадения.',
    'A bright mark of fortune and special intuition: unexpected lucky turns happen often around you.',
    'Señal clara de buena estrella e intuición especial: a tu alrededor ocurren a menudo coincidencias felices e inesperadas.',
  ],
  [
    'Сильная интуиция на правильных людей и верные двери.',
    'Strong instinct for the right people and the right doors.',
    'Gran intuición para reconocer a las personas correctas y las puertas adecuadas.',
  ],
  [
    'Цени то, что приходит легко, и не проверяй удачу на прочность бездумным риском.',
    'Appreciate what comes easily, and do not test your luck with reckless risks.',
    'Valora lo que llega con facilidad y no pongas a prueba tu suerte con riesgos impulsivos.',
  ],
  // Combined summaries for Cell 7
  [
    'Отражает, как часто жизнь подкидывает удачные совпадения, нужных людей и знаки. Ты строишь успех сам, а не ждёшь милости от случая - зато всё, чего добиваешься, по-настоящему твоё и надёжное.',
    'Reflects how often life sends lucky coincidences, the right people, and helpful signs your way. You build success yourself instead of waiting on chance, so everything you achieve is truly yours and built to last.',
    'Refleja con qué frecuencia la vida te acerca coincidencias afortunadas, las personas justas y buenas señales. Construyes tu éxito por tu cuenta sin esperar golpes de suerte, así que todo lo que logras es de verdad tuyo y duradero.',
  ],
  [
    'Отражает, как часто жизнь подкидывает удачные совпадения, нужных людей и знаки. Спокойная, тихая удача: в нужный момент находится верный контакт, совет или обходной путь.',
    'Reflects how often life sends lucky coincidences, the right people, and helpful signs your way. Quiet, steady luck: right when you need it, the helpful contact, advice, or shortcut shows up.',
    'Refleja con qué frecuencia la vida te acerca coincidencias afortunadas, las personas justas y buenas señales. Suerte tranquila y discreta: en el momento preciso aparece el contacto, consejo o atajo adecuado.',
  ],
  [
    'Отражает, как часто жизнь подкидывает удачные совпадения, нужных людей и знаки. Сильное везение и поддержка обстоятельств: сложные ситуации нередко разворачиваются в твою пользу в последний момент.',
    'Reflects how often life sends lucky coincidences, the right people, and helpful signs your way. Strong fortune and supportive timing: tricky situations often swing in your favor at the last moment.',
    'Refleja con qué frecuencia la vida te acerca coincidencias afortunadas, las personas justas y buenas señales. Buena estrella y circunstancias a favor: situaciones difíciles suelen girar a tu favor en el último momento.',
  ],
  [
    'Отражает, как часто жизнь подкидывает удачные совпадения, нужных людей и знаки. Яркий знак везения и особого чутья: рядом с тобой часто случаются неожиданные счастливые совпадения.',
    'Reflects how often life sends lucky coincidences, the right people, and helpful signs your way. A bright mark of fortune and special intuition: unexpected lucky turns happen often around you.',
    'Refleja con qué frecuencia la vida te acerca coincidencias afortunadas, las personas justas y buenas señales. Señal clara de buena estrella e intuición especial: a tu alrededor ocurren a menudo coincidencias felices e inesperadas.',
  ],

  // Cell 8: Duty (Долг и верность слову)
  ['Долг и верность слову', 'Duty and keeping your word', 'Deber y fidelidad a tu palabra'],
  [
    'Показывает чувство ответственности перед близкими, честность и внутреннюю опору.',
    'Shows your sense of duty to loved ones, honesty, and inner grounding.',
    'Muestra tu sentido de responsabilidad hacia los tuyos, tu honestidad y tu sostén interior.',
  ],
  [
    'Ты ценишь свободу и не любишь навязанных обязательств: помогаешь тогда, когда сам искренне этого хочешь.',
    'You prize freedom and dislike forced obligations: you help when you genuinely want to.',
    'Valoras la libertad y no te gustan las obligaciones impuestas: ayudas cuando te nace de corazón.',
  ],
  [
    'Честность перед собой и отсутствие показной жертвенности.',
    'Honesty with yourself and no performative self-sacrifice.',
    'Honestidad contigo y ausencia de sacrificios forzados.',
  ],
  [
    'Если дал обещание близкому человеку, держи его - это быстро укрепляет доверие.',
    'When you make a promise to someone close, keep it; that builds trust fast.',
    'Si haces una promesa a alguien cercano, cúmplela; eso afianza rápido la confianza.',
  ],
  [
    'Здоровое чувство ответственности: ты держишь слово перед своими, но умеешь вовремя остановиться.',
    'A healthy sense of duty: you keep your word to your people while knowing when to draw the line.',
    'Sentido sano de la responsabilidad: cumples con los tuyos, pero sabes detenerte a tiempo.',
  ],
  [
    'Надёжность без перегиба в самопожертвование.',
    'Reliability without tipping into self-sacrifice.',
    'Fiabilidad sin caer en el sacrificio excesivo.',
  ],
  [
    'Спокойно проговаривай ожидания в семье и работе, чтобы не брать лишнего.',
    'Talk through expectations calmly at home and work so you do not take on too much.',
    'Habla con calma sobre lo que se espera en casa y en el trabajo para no asumir de más.',
  ],
  [
    'Очень надёжный и верный человек: на тебя всегда можно опереться, близкие чувствуют за тобой крепкую стену.',
    'Deeply reliable and loyal: people can always count on you, and loved ones feel rock-solid protection behind you.',
    'Persona muy fiel y confiable: siempre se puede contar contigo y los tuyos sienten un respaldo firme.',
  ],
  [
    'Глубокая порядочность, забота о семье и уважение людей.',
    'Deep integrity, care for family, and lasting respect from others.',
    'Profunda integridad, cuidado por la familia y respeto de los demás.',
  ],
  [
    'Следи, чтобы забота о других не превращалась в усталость - твои нужды не менее важны.',
    'Make sure caring for others does not turn into burnout; your own needs matter just as much.',
    'Cuida que atender a los demás no se convierta en agotamiento; tus necesidades importan igual.',
  ],
  [
    'Сильнейшее чувство долга и справедливости: ты остро переживаешь за своих и готов тащить на себе слишком многое.',
    'A powerful sense of duty and fairness: you care deeply about your people and can end up carrying far too much.',
    'Fuerte sentido del deber y la justicia: te preocupas mucho por los tuyos y a veces cargas con demasiado.',
  ],
  [
    'Высочайшее доверие окружающих и природный авторитет.',
    'Deep trust from everyone around you and natural authority.',
    'Máxima confianza de quienes te rodean y autoridad natural.',
  ],
  [
    'Учись разделять ответственность - позволь близким самим справляться со своей частью пути.',
    'Learn to share responsibility; let loved ones handle their own part of the road.',
    'Aprende a repartir responsabilidades y deja que los tuyos se ocupen de su parte del camino.',
  ],
  // Combined summaries for Cell 8
  [
    'Показывает чувство ответственности перед близкими, честность и внутреннюю опору. Ты ценишь свободу и не любишь навязанных обязательств: помогаешь тогда, когда сам искренне этого хочешь.',
    'Shows your sense of duty to loved ones, honesty, and inner grounding. You prize freedom and dislike forced obligations: you help when you genuinely want to.',
    'Muestra tu sentido de responsabilidad hacia los tuyos, tu honestidad y tu sostén interior. Valoras la libertad y no te gustan las obligaciones impuestas: ayudas cuando te nace de corazón.',
  ],
  [
    'Показывает чувство ответственности перед близкими, честность и внутреннюю опору. Здоровое чувство ответственности: ты держишь слово перед своими, но умеешь вовремя остановиться.',
    'Shows your sense of duty to loved ones, honesty, and inner grounding. A healthy sense of duty: you keep your word to your people while knowing when to draw the line.',
    'Muestra tu sentido de responsabilidad hacia los tuyos, tu honestidad y tu sostén interior. Sentido sano de la responsabilidad: cumples con los tuyos, pero sabes detenerte a tiempo.',
  ],
  [
    'Показывает чувство ответственности перед близкими, честность и внутреннюю опору. Очень надёжный и верный человек: на тебя всегда можно опереться, близкие чувствуют за тобой крепкую стену.',
    'Shows your sense of duty to loved ones, honesty, and inner grounding. Deeply reliable and loyal: people can always count on you, and loved ones feel rock-solid protection behind you.',
    'Muestra tu sentido de responsabilidad hacia los tuyos, tu honestidad y tu sostén interior. Persona muy fiel y confiable: siempre se puede contar contigo y los tuyos sienten un respaldo firme.',
  ],
  [
    'Показывает чувство ответственности перед близкими, честность и внутреннюю опору. Сильнейшее чувство долга и справедливости: ты остро переживаешь за своих и готов тащить на себе слишком многое.',
    'Shows your sense of duty to loved ones, honesty, and inner grounding. A powerful sense of duty and fairness: you care deeply about your people and can end up carrying far too much.',
    'Muestra tu sentido de responsabilidad hacia los tuyos, tu honestidad y tu sostén interior. Fuerte sentido del deber y la justicia: te preocupas mucho por los tuyos y a veces cargas con demasiado.',
  ],

  // Cell 9: Memory and mind (Память и глубина ума)
  ['Память и глубина ума', 'Memory and depth of mind', 'Memoria y profundidad mental'],
  [
    'Отвечает за память, наблюдательность, умение учиться на опыте и видеть суть.',
    'Governs memory, observation, learning from experience, and seeing what truly matters.',
    'Rige la memoria, la observación, la capacidad de aprender de la experiencia y ver lo esencial.',
  ],
  [
    'Ты живёшь настоящим моментом и не тащишь за собой груз прошлых обид - это даёт лёгкость.',
    'You live in the present moment and do not drag old grudges behind you, which keeps life light.',
    'Vives en el momento presente y no arrastras rencores pasados, lo que te da ligereza.',
  ],
  [
    'Свежий взгляд на вещи и быстрая переключаемость.',
    'A fresh outlook and the ability to shift gears quickly.',
    'Mirada fresca y facilidad para cambiar de enfoque rápido.',
  ],
  [
    'Важные договорённости и даты просто фиксируй в заметках, чтобы не держать всё в голове.',
    'Jot down key agreements and dates in notes so you do not have to hold everything in your head.',
    'Anota fechas y acuerdos importantes para no tener que guardarlo todo en la cabeza.',
  ],
  [
    'Хорошая избирательная память: запоминаешь главное и не перегружаешь голову лишними мелочами.',
    'Good selective memory: you retain what matters and do not clutter your head with trivia.',
    'Buena memoria selectiva: recuerdas lo importante y no sobrecargas la mente con detalles menores.',
  ],
  [
    'Умение быстро прощать и не застревать в старых переживаниях.',
    'The ability to forgive quickly and not stay stuck in old worries.',
    'Facilidad para perdonar pronto y no quedarte atrapado en viejas penas.',
  ],
  [
    'Записывай удачные идеи сразу, пока они свежие.',
    'Write down good ideas right away while they are still fresh.',
    'Apunta las buenas ideas al instante, mientras estén frescas.',
  ],
  [
    'Отличная память, острый ум и наблюдательность: легко учишься, быстро схватываешь детали и помнишь важное о людях.',
    'Excellent memory, sharp mind, and strong observation: you learn easily, catch details fast, and remember what matters about people.',
    'Excelente memoria, mente despierta y gran observación: aprendes fácil, captas detalles rápido y recuerdas lo importante de cada persona.',
  ],
  [
    'Сильная сообразительность и умение учиться на собственном опыте.',
    'Quick wit and the skill to learn well from your own experience.',
    'Agilidad mental y habilidad para aprender de tu propia experiencia.',
  ],
  [
    'Не держи в памяти старые обиды - освобождай место для новых впечатлений.',
    'Do not hold onto old hurts; make space for new experiences.',
    'No guardes viejos rencores; deja espacio para nuevas experiencias.',
  ],
  [
    'Очень глубокая память и сильный интеллект: ты замечаешь тончайшие оттенки в словах и поступках людей.',
    'Very deep memory and strong intellect: you pick up the subtlest nuances in people\'s words and actions.',
    'Memoria muy profunda y gran intelecto: percibes los matices más sutiles en las palabras y actos de los demás.',
  ],
  [
    'Мудрость, проницательность и талант видеть картину целиком.',
    'Wisdom, insight, and a gift for seeing the whole picture.',
    'Sabiduría, perspicacia y talento para ver el panorama completo.',
  ],
  [
    'Не накручивай себя прокручиванием прошлых разговоров - переключайся на действие.',
    'Avoid winding yourself up by replaying past talks; shift into action instead.',
    'No te alteres repasando conversaciones pasadas; pasa mejor a la acción.',
  ],
  // Combined summaries for Cell 9
  [
    'Отвечает за память, наблюдательность, умение учиться на опыте и видеть суть. Ты живёшь настоящим моментом и не тащишь за собой груз прошлых обид - это даёт лёгкость.',
    'Governs memory, observation, learning from experience, and seeing what truly matters. You live in the present moment and do not drag old grudges behind you, which keeps life light.',
    'Rige la memoria, la observación, la capacidad de aprender de la experiencia y ver lo esencial. Vives en el momento presente y no arrastras rencores pasados, lo que te da ligereza.',
  ],
  [
    'Отвечает за память, наблюдательность, умение учиться на опыте и видеть суть. Хорошая избирательная память: запоминаешь главное и не перегружаешь голову лишними мелочами.',
    'Governs memory, observation, learning from experience, and seeing what truly matters. Good selective memory: you retain what matters and do not clutter your head with trivia.',
    'Rige la memoria, la observación, la capacidad de aprender de la experiencia y ver lo esencial. Buena memoria selectiva: recuerdas lo importante y no sobrecargas la mente con detalles menores.',
  ],
  [
    'Отвечает за память, наблюдательность, умение учиться на опыте и видеть суть. Отличная память, острый ум и наблюдательность: легко учишься, быстро схватываешь детали и помнишь важное о людях.',
    'Governs memory, observation, learning from experience, and seeing what truly matters. Excellent memory, sharp mind, and strong observation: you learn easily, catch details fast, and remember what matters about people.',
    'Rige la memoria, la observación, la capacidad de aprender de la experiencia y ver lo esencial. Excelente memoria, mente despierta y gran observación: aprendes fácil, captas detalles rápido y recuerdas lo importante de cada persona.',
  ],
  [
    'Отвечает за память, наблюдательность, умение учиться на опыте и видеть суть. Очень глубокая память и сильный интеллект: ты замечаешь тончайшие оттенки в словах и поступках людей.',
    'Governs memory, observation, learning from experience, and seeing what truly matters. Very deep memory and strong intellect: you pick up the subtlest nuances in people\'s words and actions.',
    'Rige la memoria, la observación, la capacidad de aprender de la experiencia y ver lo esencial. Memoria muy profunda y gran intelecto: percibes los matices más sutiles en las palabras y actos de los demás.',
  ],

  // =========================================================================
  // 2b. lib/numerologyRich.ts - NUM_DAY_RICH (9 personal days x 4 fields)
  // =========================================================================

  // Day 1
  ['День для старта', 'Day for a fresh start', 'Día para empezar'],
  [
    'Отличный день, чтобы сделать первый шаг, проявить инициативу и решить то, что давно откладывал.',
    'A great day to take the first step, show initiative, and tackle what you have put off for a long time.',
    'Un gran día para dar el primer paso, tomar la iniciativa y resolver lo que llevabas tiempo posponiendo.',
  ],
  [
    'Начинай новое дело, предлагай свои идеи первым и принимай самостоятельные решения.',
    'Start a new project, pitch your ideas first, and make independent choices.',
    'Empieza algo nuevo, propón tus ideas primero y toma decisiones por tu cuenta.',
  ],
  [
    'Не жди чужого разрешения и не трать утро на сомнения.',
    'Do not wait for someone else\'s permission or spend the morning second-guessing.',
    'No esperes permiso ajeno ni pierdas la mañana en dudas.',
  ],

  // Day 2
  ['День диалога и союза', 'Day of dialogue and alliance', 'Día de diálogo y alianza'],
  [
    'Сегодня выигрывает не напор, а умение слушать, мириться и договариваться на равных.',
    'Today is won not by pressure, but by listening, making peace, and agreeing as equals.',
    'Hoy no gana la presión, sino saber escuchar, reconciliarse y acordar de igual a igual.',
  ],
  [
    'Встречайся с близкими, ищи союзников и спокойно обсуждай тонкие темы.',
    'Meet with loved ones, look for allies, and talk through delicate topics calmly.',
    'Reúnete con los tuyos, busca aliados y habla con calma sobre temas delicados.',
  ],
  [
    'Не руби с плеча и не пытайся всё вытянуть в одиночку.',
    'Do not react rashly or try to carry everything alone.',
    'No cortes por lo sano ni intentes cargar con todo en solitario.',
  ],

  // Day 3
  ['День общения и идей', 'Day of conversation and ideas', 'Día de conversación e ideas'],
  [
    'Лёгкий и живой день: тебя хорошо слышат, проще знакомиться, шутить и делиться задумками.',
    'A light, lively day: people hear you clearly, and it is easier to meet others, joke, and share ideas.',
    'Un día ligero y animado: te escuchan bien y resulta más fácil conocer gente, bromear y compartir ideas.',
  ],
  [
    'Пиши нужным людям, проводи встречи, твори и не прячь свои мысли.',
    'Message the right people, hold meetings, create, and let your thoughts be heard.',
    'Escribe a las personas clave, ten reuniones, crea y no escondas tus ideas.',
  ],
  [
    'Не распыляйся на пустые сплетни и не давай обещаний на эмоциях.',
    'Do not scatter your energy on idle gossip or make promises in the heat of the moment.',
    'No te disperses en chismes vacíos ni hagas promesas por impulso.',
  ],

  // Day 4
  ['День порядка и опоры', 'Day of order and stability', 'Día de orden y estabilidad'],
  [
    'Собранный рабочий день: хорошо разбираться с делами, счетами, документами и доводить начатое до результата.',
    'A focused workday: great for sorting out tasks, bills, and paperwork, and seeing things through to completion.',
    'Día práctico y concentrado: ideal para ordenar tareas, cuentas y documentos, y llevar lo empezado a buen término.',
  ],
  [
    'Закрой 2-3 конкретных практических дела, проверь бюджет и наведи порядок в планах.',
    'Finish 2-3 concrete practical tasks, review your budget, and organize your plans.',
    'Cierra 2 o 3 tareas prácticas concretas, revisa tu presupuesto y pon orden en tus planes.',
  ],
  [
    'Не ищи обходных чудес и не бросай работу на полпути.',
    'Do not look for miracle shortcuts or walk away halfway through.',
    'No busques atajos milagrosos ni dejes el trabajo a medias.',
  ],

  // Day 5
  ['День перемен и движения', 'Day of change and movement', 'Día de cambios y movimiento'],
  [
    'Свежий и подвижный день: поездки, новые люди и смена привычного маршрута принесут приятный заряд.',
    'A fresh, dynamic day: trips, new faces, and changing your usual route bring a welcome boost.',
    'Un día fresco y movido: los viajes, la gente nueva y cambiar tu ruta habitual te darán un impulso agradable.',
  ],
  [
    'Пробуй новое, соглашайся на интересные приглашения и оставь место для удачного случая.',
    'Try something new, say yes to interesting invitations, and leave room for a lucky surprise.',
    'Prueba algo nuevo, acepta invitaciones interesantes y deja espacio para un golpe de suerte.',
  ],
  [
    'Не цепляйся за жёсткий график, если планы вдруг сдвинулись.',
    'Do not cling to a rigid schedule if plans unexpectedly shift.',
    'No te aferres a un horario rígido si los planes cambian de pronto.',
  ],

  // Day 6
  ['День дома и близких', 'Day for home and loved ones', 'Día para el hogar y los tuyos'],
  [
    'Тёплый день для семьи, любимых и уюта. Простая забота сегодня ценится дороже громких подвигов.',
    'A warm day for family, loved ones, and comfort. Simple care means more today than grand gestures.',
    'Un día cálido para la familia, el amor y el confort. Hoy un gesto sencillo vale más que una gran hazaña.',
  ],
  [
    'Проведи время со своими, порадуй близкого и сделай пространство вокруг приятнее.',
    'Spend time with your people, brighten a loved one\'s day, and make your space more inviting.',
    'Pasa tiempo con los tuyos, alegra a alguien cercano y haz más agradable tu entorno.',
  ],
  [
    'Не взваливай на себя чужие проблемы из чувства вины.',
    'Do not take on other people\'s problems out of guilt.',
    'No cargues con problemas ajenos por sentimiento de culpa.',
  ],

  // Day 7
  ['День тишины и смысла', 'Day of quiet and meaning', 'Día de calma y sentido'],
  [
    'Спокойный день, чтобы чуть замедлиться, выдохнуть, почитать и услышать собственные мысли.',
    'A peaceful day to slow down a bit, exhale, read, and hear your own thoughts.',
    'Un día sereno para bajar un poco el ritmo, respirar hondo, leer y escuchar tus propios pensamientos.',
  ],
  [
    'Разберись в важном вопросе без спешки, погуляй один и побереги нервы.',
    'Think through an important question without rushing, take a solo walk, and protect your peace of mind.',
    'Analiza un asunto importante sin apuro, sal a caminar a solas y cuida tus nervios.',
  ],
  [
    'Не ввязывайся в шумные споры и не принимай решений под давлением.',
    'Stay out of loud arguments and avoid making decisions under pressure.',
    'No entres en discusiones ruidosas ni tomes decisiones bajo presión.',
  ],

  // Day 8
  ['День силы и денег', 'Day of strength and money', 'Día de fuerza y dinero'],
  [
    'Сильный деловой день: хорошо для переговоров, обсуждения оплаты, покупок и уверенных шагов.',
    'A strong business day: well suited for negotiations, discussing pay, smart purchases, and confident moves.',
    'Día fuerte para los negocios: ideal para negociar, hablar de pagos, hacer compras y dar pasos firmes.',
  ],
  [
    'Решай финансовые и карьерные вопросы, держи слово и не занижай свою планку.',
    'Handle financial and career matters, keep your word, and do not lower your standards.',
    'Resuelve asuntos financieros y laborales, cumple tu palabra y no bajes tu estándar.',
  ],
  [
    'Не спорь ради упрямства и не трать деньги на эмоциях.',
    'Do not argue out of stubbornness or spend money on impulse.',
    'No discutas por terquedad ni gastes dinero por impulso.',
  ],

  // Day 9
  ['День подвести итоги', 'Day to wrap things up', 'Día para hacer balance'],
  [
    'Хороший день, чтобы спокойно довести начатое до точки, навести порядок и отпустить всё лишнее.',
    'A good day to calmly bring ongoing tasks to a close, tidy up, and let go of what you no longer need.',
    'Un buen día para cerrar con calma lo pendiente, poner orden y soltar lo que sobra.',
  ],
  [
    'Заверши дела, которые уже почти готовы, разбери завалы и поблагодари себя за пройденный этап.',
    'Wrap up tasks that are nearly done, clear the clutter, and give yourself credit for how far you have come.',
    'Termina lo que ya está casi listo, despeja pendientes y agradécete el camino recorrido.',
  ],
  [
    'Не начинай с нуля большой проект прямо сегодня - лучше стартуй завтра на свежую голову.',
    'Do not launch a huge project from scratch today; start fresh tomorrow with a clear head.',
    'No empieces hoy desde cero un proyecto enorme; mejor arranca mañana con la mente despejada.',
  ],

  // =========================================================================
  // 2c. lib/numerologyRich.ts - NUM_SOUL_RICH (11 numbers x 2 strings)
  // =========================================================================

  [
    'Тебе важно жить по своим правилам',
    'Living by your own rules matters to you',
    'Para ti es vital vivir según tus propias reglas',
  ],
  [
    'В глубине души ты хочешь сам выбирать дорогу и видеть свой результат. Когда тобой командуют или навязывают чужой сценарий, интерес сразу пропадает.',
    'Deep down you want to choose your own path and see the results of your own effort. When others boss you around or push their script on you, your interest fades right away.',
    'En el fondo quieres elegir tu propio camino y ver tus propios resultados. Cuando te dan órdenes o te imponen un guion ajeno, pierdes el interés al instante.',
  ],
  [
    'Тебе важно чувствовать рядом своих',
    'Feeling your people close matters to you',
    'Para ti es esencial sentir cerca a los tuyos',
  ],
  [
    'Больше всего на свете твоё сердце тянется к теплу, миру и ощущению «мы на одной стороне». Тебя наполняют честные разговоры без напряжения.',
    'More than anything, your heart craves warmth, peace, and the feeling of "we are on the same side." Honest, relaxed conversations refill your spirit.',
    'Más que nada, tu corazón busca calidez, paz y la sensación de "estamos del mismo lado". Las charlas sinceras y sin tensión te llenan de energía.',
  ],
  [
    'Тебе хочется жить ярко и не скучать',
    'You want a vivid life without boredom',
    'Quieres vivir con brillo y sin aburrirte',
  ],
  [
    'Внутри тебя много живой энергии: хочется шутить, придумывать, делиться впечатлениями и видеть вокруг живые эмоции. Серая рутина утомляет тебя быстрее любой работы.',
    'There is a lot of lively energy inside you: you want to joke, invent, share impressions, and feel real emotion around you. Gray routine tires you out faster than any hard work.',
    'Tienes mucha energía viva dentro: te apetece bromear, crear, compartir experiencias y ver emociones reales a tu alrededor. La rutina gris te agota más rápido que cualquier trabajo.',
  ],
  [
    'Тебе спокойнее, когда всё надёжно и ясно',
    'You feel calmer when things are solid and clear',
    'Te sientes más en paz cuando todo es firme y claro',
  ],
  [
    'В глубине души ты ценишь порядок, честные договорённости и твёрдую почву под ногами. Когда в жизни нет лишнего хаоса, у тебя сразу появляются силы.',
    'Deep down you value order, honest agreements, and firm ground under your feet. When life is free of needless chaos, your strength returns right away.',
    'En el fondo valoras el orden, los acuerdos claros y pisar suelo firme. Cuando no hay caos innecesario en tu vida, enseguida recuperas fuerzas.',
  ],
  [
    'Тебе нужен воздух, движение и перемены',
    'You need space, movement, and change',
    'Necesitas aire, movimiento y cambios',
  ],
  [
    'Внутри живёт тяга к новым дорогам, людям и впечатлениям. Как только вокруг становится слишком тесно и однообразно, тебя тянет всё встряхнуть.',
    'Inside you lives a pull toward new roads, people, and experiences. The moment life feels too tight or repetitive, you feel the urge to shake things up.',
    'Llevas dentro un impulso hacia nuevos caminos, personas y vivencias. En cuanto todo se vuelve demasiado estrecho o repetitivo, te dan ganas de sacudirlo.',
  ],
  [
    'Тебе важно, чтобы дома и у близких всё было хорошо',
    'Seeing home and loved ones well matters most to you',
    'Para ti lo esencial es que en casa y los tuyos estén bien',
  ],
  [
    'Больше всего тебя греет уют, любовь и ощущение, что рядом с тобой людям спокойно и тепло. Ты умеешь замечать красоту в простых вещах.',
    'What warms you most is comfort, love, and knowing people feel safe and warm beside you. You know how to spot beauty in simple everyday things.',
    'Lo que más te abriga es el confort, el amor y sentir que a tu lado la gente encuentra paz y calidez. Sabes ver belleza en las cosas sencillas.',
  ],
  [
    'Тебе важно докопаться до сути и побыть в тишине',
    'Getting to the heart of things and having quiet time matter to you',
    'Necesitas llegar al fondo y tener momentos de silencio',
  ],
  [
    'Ты не любишь пустую болтовню: тебе хочется понимать, как всё устроено на самом деле, и время от времени отдыхать наедине со своими мыслями.',
    'You have no taste for empty chatter: you want to understand how things truly work and recharge alone with your thoughts from time to time.',
    'No disfrutas la charla vacía: quieres entender cómo funcionan las cosas de verdad y descansar de vez en cuando a solas con tus pensamientos.',
  ],
  [
    'Тебе хочется масштаба и крепкой опоры в деньгах',
    'You want scale and a strong financial footing',
    'Buscas alcance y una base sólida en lo económico',
  ],
  [
    'В глубине души ты настроен на серьёзные результаты, независимость и уважение. Мелкие полумеры тебя не радуют - хочется делать по-крупному.',
    'Deep down you aim for serious results, independence, and respect. Small half-measures do not satisfy you; you want to build on a meaningful scale.',
    'En el fondo apuntas a resultados serios, independencia y respeto. Las medias tintas no te llenan; quieres hacer las cosas a lo grande.',
  ],
  [
    'Тебе важно делать что-то по-настоящему полезное',
    'Doing something genuinely meaningful matters to you',
    'Para ti importa hacer algo de verdad útil',
  ],
  [
    'Тебя греет чувство, что твои дела реально помогают людям и делают жизнь вокруг лучше. Жить только ради себя кажется тебе скучным.',
    'You feel fulfilled knowing your work truly helps people and makes life better around you. Living only for yourself feels hollow to you.',
    'Te llena sentir que lo que haces ayuda de verdad a otros y mejora la vida alrededor. Vivir solo para ti te parece aburrido.',
  ],
  [
    'Ты тонко чувствуешь людей и живёшь вдохновением',
    'You sense people deeply and live by inspiration',
    'Percibes a la gente con sutileza y vives con inspiración',
  ],
  [
    'Мастер-число 11: ты улавливаешь настроение людей и суть событий раньше, чем успеваешь разложить всё по полочкам.',
    'Master Number 11: you pick up people\'s moods and the heart of events even before you have time to analyze them.',
    'Número maestro 11: captas el ánimo de la gente y el fondo de lo que ocurre antes siquiera de analizarlo paso a paso.',
  ],
  [
    'Тебя тянет строить что-то большое и надолго',
    'You feel drawn to build something big that lasts',
    'Te atrae construir algo grande y duradero',
  ],
  [
    'Мастер-число 22: тебе тесно в мелких задачах - внутри есть размах человека, который хочет создать дело на годы вперёд.',
    'Master Number 22: small tasks feel cramped to you; inside you carry the vision of someone meant to build something for years to come.',
    'Número maestro 22: las tareas pequeñas te quedan cortas; llevas dentro la visión de quien quiere crear una obra para muchos años.',
  ],

  // =========================================================================
  // 2d. lib/numerologyRich.ts - NUM_PERS_RICH (11 numbers x 2 strings)
  // =========================================================================

  [
    'Люди сразу видят в тебе уверенность',
    'People notice your confidence right away',
    'La gente nota tu seguridad desde el primer momento',
  ],
  [
    'При первой встрече ты производишь впечатление самостоятельного и прямого человека. Тебя быстро начинают воспринимать всерьёз.',
    'On first meeting, you come across as independent and straightforward. People take you seriously right away.',
    'En el primer encuentro transmites independencia y franqueza. La gente te toma en serio enseguida.',
  ],
  [
    'Рядом с тобой люди быстро расслабляются',
    'People relax quickly around you',
    'A tu lado la gente se relaja rápido',
  ],
  [
    'Со стороны ты выглядишь мягким, спокойным и располагающим человеком. Тебе легко открываются даже малознакомые люди.',
    'From the outside you seem gentle, calm, and welcoming. Even people who barely know you open up easily.',
    'Desde fuera pareces alguien amable, tranquilo y cercano. Incluso quienes apenas te conocen se abren contigo con facilidad.',
  ],
  [
    'С тобой легко и интересно с первых минут',
    'You feel easy and fun to be around from minute one',
    'Contigo todo resulta fácil e interesante desde el inicio',
  ],
  [
    'Тебя запоминают по лёгкости, чувству юмора и живой речи. Даже в новой компании рядом с тобой быстро становится веселее.',
    'People remember your lightness, humor, and lively way of speaking. Even in a brand-new group, the mood lifts quickly when you are there.',
    'Te recuerdan por tu ligereza, humor y manera viva de hablar. Incluso en un grupo nuevo, el ambiente se anima pronto contigo.',
  ],
  [
    'В тебе сразу чувствуется надёжный человек',
    'People immediately sense you are someone they can rely on',
    'Enseguida se nota que se puede confiar en ti',
  ],
  [
    'Люди видят в тебе собранность и верность слову - на тебя хочется положиться. Твоё спокойствие сразу вызывает доверие.',
    'Others see your composure and fidelity to your word and naturally want to rely on you. Your calm inspires trust right away.',
    'Los demás ven tu serenidad y respeto por tu palabra, y les dan ganas de apoyarse en ti. Tu calma genera confianza al instante.',
  ],
  [
    'Сразу видно, что ты живой и лёгкий на подъём',
    'It is obvious right away that you are lively and ready to go',
    'Se nota enseguida que eres activo y siempre listo para moverte',
  ],
  [
    'Со стороны в тебе чувствуется энергия, открытость новому и современный взгляд. С тобой хочется поговорить и что-нибудь затеять.',
    'From the outside, people feel your energy, openness to new things, and fresh outlook. They want to talk with you and start something fun.',
    'Desde fuera se perciben tu energía, apertura a lo nuevo y mirada actual. Dan ganas de conversar contigo y planear algo.',
  ],
  [
    'От тебя веет теплом и человеческим участием',
    'You radiate warmth and genuine care',
    'Transmites calidez y cercanía humana',
  ],
  [
    'Люди с первого взгляда чувствуют твой вкус, уют и доброту. К тебе часто тянутся за поддержкой и спокойным советом.',
    'At first glance, people sense your taste, warmth, and kindness. They often come to you for support and calm advice.',
    'A primera vista la gente nota tu buen gusto, calidez y bondad. Suelen acercarse a ti buscando apoyo y un consejo sereno.',
  ],
  [
    'Ты производишь впечатление умного и глубокого человека',
    'You come across as thoughtful and insightful',
    'Das la impresión de ser alguien inteligente y profundo',
  ],
  [
    'Ты не открываешься первому встречному, и именно это притягивает: в тебе сразу чувствуются ум, вкус и собственное достоинство.',
    'You do not open up to the first stranger you meet, and that is exactly what draws people in: they immediately sense your mind, taste, and quiet dignity.',
    'No te abres con el primero que pasa, y justo eso atrae: enseguida se perciben tu inteligencia, buen gusto y dignidad personal.',
  ],
  [
    'Со стороны ты выглядишь сильным и деловым',
    'From the outside you look strong and capable',
    'Desde fuera proyectas fuerza y empuje práctico',
  ],
  [
    'При знакомстве люди считывают твой масштаб, хватку и уверенность. Тебе охотно доверяют серьёзные решения и ответственность.',
    'Right on meeting you, people read your scale, drive, and confidence. They gladly trust you with serious decisions and responsibility.',
    'Al conocerte, la gente percibe tu alcance, empuje y seguridad. Confían con gusto en ti para decisiones serias y responsabilidades.',
  ],
  [
    'Рядом с тобой легко быть собой',
    'It is easy to be yourself around you',
    'A tu lado es fácil ser uno mismo',
  ],
  [
    'Люди чувствуют твою широту взглядов, такт и доброжелательность. С тобой не страшно показаться неидеальным.',
    'People sense your broad perspective, tact, and goodwill. Around you, nobody feels afraid to be imperfect.',
    'La gente siente tu amplitud de miras, tacto y buena voluntad. Contigo nadie teme mostrarse imperfecto.',
  ],
  [
    'В тебе чувствуется редкая мягкая притягательность',
    'You carry a rare, gentle magnetism',
    'Se percibe en ti un magnetismo suave y poco común',
  ],
  [
    'Люди быстро замечают, что ты слышишь их внимательнее и глубже, чем большинство вокруг.',
    'People quickly notice that you listen more closely and deeply than almost anyone else around them.',
    'La gente nota pronto que los escuchas con más atención y profundidad que la mayoría.',
  ],
  [
    'От тебя сразу веет основательностью и размахом',
    'You immediately project solidity and vision',
    'Transmites solidez y gran visión desde el primer instante',
  ],
  [
    'При первой встрече в тебе чувствуется большая внутренняя сила - рядом с тобой хочется браться за серьёзные дела.',
    'On first meeting, people feel real inner strength in you; being around you makes them want to take on meaningful work.',
    'En el primer encuentro se siente en ti una gran fuerza interior; a tu lado dan ganas de emprender proyectos serios.',
  ],

  // =========================================================================
  // 2e. lib/numerologyRich.ts - NUM_BDAY_RICH (11 numbers x 2 strings)
  // =========================================================================

  [
    'Ты умеешь начинать с нуля и вести за собой',
    'You know how to start from scratch and lead the way',
    'Sabes empezar desde cero y abrir camino',
  ],
  [
    'Тебе даётся легко то, чего многие боятся: сделать первый шаг, взять ответственность и проложить свою дорогу.',
    'What scares many people comes naturally to you: taking the first step, owning the outcome, and carving your own path.',
    'Te resulta natural lo que a muchos les da miedo: dar el primer paso, asumir responsabilidad y abrir tu propio camino.',
  ],
  [
    'Ты умеешь чувствовать людей и находить общий язык',
    'You read people well and find common ground easily',
    'Sabes entender a las personas y encontrar puntos en común',
  ],
  [
    'У тебя природный дар сглаживать острые углы, мирить спорящих и собирать вокруг себя крепкие союзы.',
    'You have a natural gift for easing tension, helping people make peace, and building strong alliances around you.',
    'Tienes un don natural para limar asperezas, acercar posturas y construir alianzas firmes a tu alrededor.',
  ],
  [
    'Ты умеешь заражать людей идеями и хорошим настроением',
    'You light people up with ideas and good spirits',
    'Sabes contagiar ideas y buen ánimo a los demás',
  ],
  [
    'Тебе легко даются живое общение, юмор, творчество и умение объяснить мысль так, чтобы все загорелись.',
    'Lively conversation, humor, creativity, and explaining an idea so everyone gets excited come naturally to you.',
    'Se te dan con soltura la charla viva, el humor, la creatividad y explicar una idea hasta entusiasmar a todos.',
  ],
  [
    'Ты умеешь наводить порядок и делать на совесть',
    'You bring order and do thorough, dependable work',
    'Sabes poner orden y hacer las cosas a conciencia',
  ],
  [
    'Твоя сильная сторона - превращать путаницу в понятный план и доводить начатое до крепкого, надёжного результата.',
    'Your strength is turning confusion into a clear plan and carrying work all the way to a solid, reliable result.',
    'Tu punto fuerte es convertir el desorden en un plan claro y llevar lo empezado hasta un resultado firme y confiable.',
  ],
  [
    'Ты быстро осваиваешься в любых переменах',
    'You find your footing fast in any change',
    'Te adaptas rápido a cualquier cambio',
  ],
  [
    'У тебя гибкий ум и быстрая реакция: там, где другие теряются, ты находишь выход и новую возможность.',
    'You have a nimble mind and quick reflexes: where others freeze, you spot a way out and a fresh opportunity.',
    'Tienes mente flexible y reacción rápida: donde otros se bloquean, encuentras una salida y una nueva oportunidad.',
  ],
  [
    'У тебя получается создавать уют и мирить людей',
    'You have a gift for creating warmth and bringing peace',
    'Se te da muy bien crear calidez y reconciliar a la gente',
  ],
  [
    'Тебе легко даётся забота, хороший вкус и умение сделать так, чтобы рядом с тобой всем становилось спокойно и хорошо.',
    'Care, good taste, and making everyone around you feel calm and at ease come naturally to you.',
    'Te salen con naturalidad el cuidado, el buen gusto y hacer que todos a tu lado se sientan tranquilos y bien.',
  ],
  [
    'Ты быстро видишь суть там, где другие путаются',
    'You spot the core truth where others get tangled',
    'Ves enseguida lo esencial donde otros se enredan',
  ],
  [
    'Твой природный дар - отличать главное от шума, глубоко разбираться в вопросах и находить точные ответы.',
    'Your natural gift is separating what matters from the noise, understanding topics deeply, and finding sharp answers.',
    'Tu don natural es separar lo importante del ruido, entender a fondo cada tema y hallar respuestas precisas.',
  ],
  [
    'Ты хорошо чувствуешь деньги, масштаб и дело',
    'You have a sharp feel for money, scale, and business',
    'Tienes buen olfato para el dinero, la escala y los negocios',
  ],
  [
    'Тебе даётся хватка в работе и финансах: ты видишь, как собрать людей и ресурсы в сильный результат.',
    'You have natural drive in work and finance: you see how to bring people and resources together into a strong outcome.',
    'Tienes empuje natural en el trabajo y las finanzas: ves cómo reunir personas y recursos para lograr un gran resultado.',
  ],
  [
    'Ты умеешь вдохновлять и объединять вокруг важного',
    'You inspire and unite people around what matters',
    'Sabes inspirar y unir a la gente en torno a lo importante',
  ],
  [
    'Твоя сила - широта души, житейская мудрость и умение поддержать людей словом и делом.',
    'Your strength is generosity of spirit, real-world wisdom, and supporting people with both words and deeds.',
    'Tu fuerza es la amplitud de corazón, la sabiduría práctica y saber apoyar a otros con palabras y hechos.',
  ],
  [
    'У тебя сильное чутьё и нестандартный взгляд',
    'You have sharp intuition and an original point of view',
    'Tienes una gran intuición y una mirada original',
  ],
  [
    'Твои идеи часто приходят раньше, чем о них начинают говорить вокруг - интуиция подсказывает тебе верные ходы.',
    'Your ideas often arrive before everyone else starts talking about them; intuition points you to the right moves.',
    'Tus ideas suelen llegar antes de que el resto empiece a hablar de ellas; tu intuición te señala los pasos correctos.',
  ],
  [
    'Ты умеешь превращать большую мечту в реальный план',
    'You know how to turn a big dream into a real plan',
    'Sabes transformar un gran sueño en un plan real',
  ],
  [
    'У тебя редкий дар соединять смелый замысел с трезвым расчётом и строить вещи на долгие годы.',
    'You have a rare gift for pairing bold vision with clear calculation and building things meant to last for years.',
    'Tienes el don poco común de unir una idea audaz con cálculo realista y construir cosas pensadas para durar años.',
  ],

  // =========================================================================
  // 3. lib/nameCompatibility.ts - ARCHETYPES, PAIR_TONES, headlines, patterns
  // =========================================================================

  // Archetypes (9 labels + 9 traits)
  ['Лидер', 'Leader', 'Líder'],
  [
    'прямой характер, инициатива и желание выбирать свой путь',
    'a direct nature, initiative, and the drive to choose your own path',
    'carácter directo, iniciativa y ganas de elegir su propio camino',
  ],
  ['Миротворец', 'Peacemaker', 'Pacificador'],
  [
    'чуткость к людям, мягкость и умение договариваться',
    'sensitivity to people, gentleness, and a knack for finding agreement',
    'sensibilidad hacia los demás, suavidad y facilidad para acordar',
  ],
  ['Рассказчик', 'Storyteller', 'Narrador'],
  [
    'живое обаяние, лёгкость в общении и чувство юмора',
    'lively charm, easy conversation, and a great sense of humor',
    'encanto vivo, soltura al conversar y sentido del humor',
  ],
  ['Опора', 'Anchor', 'Pilar'],
  [
    'надёжность, верность слову и спокойный порядок',
    'reliability, keeping your word, and calm order',
    'fiabilidad, respeto por la palabra y orden sereno',
  ],
  ['Искатель', 'Seeker', 'Buscador'],
  [
    'энергия, любопытство и любовь к переменам',
    'energy, curiosity, and a love for change',
    'energía, curiosidad y gusto por los cambios',
  ],
  ['Хранитель', 'Caretaker', 'Guardián'],
  [
    'тепло, забота о близких и вкус к уюту',
    'warmth, care for loved ones, and a taste for comfort',
    'calidez, cuidado por los suyos y gusto por el confort',
  ],
  ['Мыслитель', 'Thinker', 'Pensador'],
  [
    'глубина, наблюдательность и сильная интуиция',
    'depth, sharp observation, and strong intuition',
    'profundidad, observación fina y fuerte intuición',
  ],
  ['Организатор', 'Organizer', 'Organizador'],
  [
    'твёрдость, масштаб и умение добиваться результата',
    'firmness, scale, and the drive to deliver results',
    'firmeza, visión amplia y capacidad para lograr resultados',
  ],
  ['Наставник', 'Mentor', 'Mentor'],
  [
    'широкая душа, доброта и умение видеть главное',
    'a generous heart, kindness, and the gift for seeing what matters most',
    'corazón amplio, bondad y facilidad para ver lo esencial',
  ],

  // PAIR_TONES: same
  [
    'У имён одинаковое звучание и похожий жизненный ритм - вы быстро узнаёте друг в друге «своего человека».',
    'Your names share the same resonance and a similar rhythm of life, so you quickly recognize one of your own in each other.',
    'Sus nombres comparten una vibración y un ritmo de vida parecidos, así que se reconocen rápido como personas afines.',
  ],
  [
    'С полуслова считываете настроение и ценности друг друга. Рядом легко быть собой без долгих объяснений и масок.',
    'You read each other\'s mood and values almost without words. Together it feels easy to be yourselves with no long explanations or masks.',
    'Captan el ánimo y los valores del otro casi sin hablar. Juntos es fácil ser auténticos, sin largas explicaciones ni máscaras.',
  ],
  [
    'Говорите на одном языке и часто думаете об одном и том же одновременно. Шутки и планы легко подхватываются на лету.',
    'You speak the same language and often think the same thing at the exact same moment. Jokes and plans catch on effortlessly.',
    'Hablan el mismo idioma y a menudo piensan lo mismo al mismo tiempo. Las bromas y los planes se entienden al vuelo.',
  ],
  [
    'Из-за схожести характеров вы иногда спорите за одну и ту же роль или устаёте от одних и тех же мелочей одновременно.',
    'Because your natures are so alike, you may sometimes compete for the same role or grow tired of the same small things at the same time.',
    'Por parecerse tanto, a veces compiten por el mismo rol o se cansan a la vez de los mismos pequeños detalles.',
  ],
  [
    'Не соревнуйтесь, кто правее - распределяйте роли по очереди и добавляйте в общие дни свежие впечатления.',
    'Skip competing over who is right; take turns with roles and bring fresh experiences into your days together.',
    'No compitan por quién tiene la razón; túrnense los roles y sumen experiencias nuevas a sus días juntos.',
  ],

  // PAIR_TONES: 0-0
  [
    'Оба имени несут свободу, ум и яркий характер - рядом не бывает скучно и всегда есть движение вперёд.',
    'Both names carry freedom, sharp minds, and vivid character: life together is never dull and keeps moving forward.',
    'Ambos nombres traen libertad, agilidad mental y carácter vivo: juntos nunca hay aburrimiento y siempre avanzan.',
  ],
  [
    'Вас притягивают живой ум, смелость и отсутствие скучной предсказуемости. Каждый вдохновляет другого на новый шаг.',
    'You are drawn to each other\'s lively mind, courage, and freedom from dull routine. Each inspires the other to take the next step.',
    'Los atraen la mente despierta, la valentía y el huir de lo predecible. Cada uno inspira al otro a dar un paso nuevo.',
  ],
  [
    'Общение прямое, быстрое и живое: много идей, обсуждений, планов и неожиданных поворотов.',
    'Conversation is direct, fast, and lively: lots of ideas, discussions, plans, and unexpected turns.',
    'La comunicación es directa, ágil y viva: abundan las ideas, charlas, planes y giros inesperados.',
  ],
  [
    'Оба любят идти своим темпом и не терпят давления. Если кто-то начнёт командовать, второй сразу закроется.',
    'Both of you like moving at your own pace and dislike pressure. If one starts giving orders, the other shuts down fast.',
    'A ambos les gusta ir a su propio ritmo y no soportan la presión. Si uno empieza a mandar, el otro se cierra enseguida.',
  ],
  [
    'Уважайте личную свободу друг друга и заранее договаривайтесь, кто ведёт в конкретном деле.',
    'Respect each other\'s personal freedom and agree ahead of time who takes the lead on each task.',
    'Respeten la libertad personal de cada uno y acuerden de antemano quién lleva la iniciativa en cada asunto.',
  ],

  // PAIR_TONES: 1-1
  [
    'Спокойное и крепкое сочетание: оба имени про надёжность, уважение к слову и умение строить надолго.',
    'A calm, sturdy match: both names stand for reliability, honoring your word, and building something that lasts.',
    'Una combinación serena y firme: ambos nombres hablan de fiabilidad, respeto por la palabra y construir para largo.',
  ],
  [
    'Рядом с этим человеком чувствуется опора. Нет лишних драм и игр - всё держится на доверии и реальных поступках.',
    'Beside this person you feel grounded support. There is no needless drama or game-playing; everything rests on trust and real actions.',
    'Junto a esta persona se siente un sostén firme. No hay dramas ni juegos innecesarios; todo se apoya en confianza y hechos reales.',
  ],
  [
    'Разговоры конкретные, спокойные и по делу. Вы умеете слышать аргументы и находить разумный компромисс.',
    'Talks are clear, calm, and to the point. You listen to each other\'s reasoning and find sensible compromises.',
    'Las charlas son concretas, serenas y al grano. Saben escuchar argumentos y llegar a acuerdos sensatos.',
  ],
  [
    'Со временем быт и дела могут вытеснить лёгкость, а о чувствах вы начинаете говорить реже, чем о задачах.',
    'Over time, daily chores and duties can crowd out playfulness, leaving you talking more about tasks than feelings.',
    'Con el tiempo la rutina y los pendientes pueden desplazar la ligereza, y terminan hablando más de tareas que de sentimientos.',
  ],
  [
    'Оставляйте в расписании время просто для радости вдвоём, без списков дел и рабочих обсуждений.',
    'Keep space on the calendar purely for enjoying each other, with no to-do lists or work talk.',
    'Reserven tiempo en la agenda solo para disfrutar juntos, sin listas de pendientes ni charlas de trabajo.',
  ],

  // PAIR_TONES: 2-2
  [
    'Очень тёплая, душевная связка: оба имени тянутся к близости, искренности и красивым моментам вместе.',
    'A very warm, heartfelt pairing: both names lean toward closeness, sincerity, and sharing beautiful moments together.',
    'Una unión muy cálida y cercana: ambos nombres buscan intimidad, sinceridad y momentos bonitos juntos.',
  ],
  [
    'Много тепла, внимания к деталям и желания радовать друг друга. В таком союзе быстро появляется чувство дома.',
    'There is plenty of warmth, care for small details, and desire to make each other happy. A real sense of home forms quickly here.',
    'Hay mucha calidez, atención a los detalles y ganas de alegrarse mutuamente. En un vínculo así nace pronto la sensación de hogar.',
  ],
  [
    'Вы тонко чувствуете интонацию и настроение, умеете поддержать и мягко подобрать нужные слова.',
    'You sense tone and mood with ease, know how to support one another, and gently choose the right words.',
    'Perciben con sutileza el tono y el ánimo, saben apoyarse y elegir con tacto las palabras justas.',
  ],
  [
    'Оба близко к сердцу принимают резкий тон и могут копить мелкие обиды молча, чтобы не испортить атмосферу.',
    'Both of you take a sharp tone to heart and may bottle up small hurts in silence just to keep the mood smooth.',
    'Ambos se toman muy a pecho un tono brusco y pueden guardar pequeños roces en silencio para no estropear el ambiente.',
  ],
  [
    'Говорите о том, что задело, сразу и спокойно - не ждите, пока партнёр сам догадается.',
    'Speak up calmly right away when something stings instead of waiting for your partner to guess.',
    'Hablen con calma en el momento cuando algo duela, sin esperar a que la pareja lo adivine.',
  ],

  // PAIR_TONES: 0-1
  [
    'Сильный союз идеи и опоры: один приносит свежий ветер и размах, другой превращает планы в устойчивый результат.',
    'A strong union of vision and structure: one brings fresh air and bold scope, while the other turns plans into steady results.',
    'Una gran unión de idea y sostén: uno aporta aire fresco y ambición, y el otro convierte los planes en resultados firmes.',
  ],
  [
    'Вы заметно дополняете друг друга: там, где один зажигается новой задумкой, второй спокойно подсказывает, как её воплотить.',
    'You complement each other noticeably: where one lights up with a new idea, the other calmly sees how to make it happen.',
    'Se complementan con claridad: donde uno se entusiasma con una idea nueva, el otro ve con calma cómo llevarla a cabo.',
  ],
  [
    'Один говорит образно и быстро, другой любит ясность и факты. Когда вы не торопите друг друга, получается отличный диалог.',
    'One speaks vividly and fast while the other prefers clarity and facts. When you do not rush each other, dialogue flows wonderfully.',
    'Uno habla rápido y con imágenes, mientras el otro prefiere claridad y datos. Cuando no se apuran, logran un diálogo excelente.',
  ],
  [
    'Разный темп: одному хочется перемен прямо сейчас, второму важно сначала всё взвесить и проверить.',
    'Different paces: one wants change right now, while the other needs to weigh and check everything first.',
    'Ritmos distintos: uno quiere cambios ya mismo, y el otro necesita sopesar y comprobar todo primero.',
  ],
  [
    'Не пытайтесь переделать ритм друг друга - берите сильные стороны обоих: смелость первого и порядок второго.',
    'Do not try to rewrite each other\'s pace; draw on both strengths: one person\'s courage and the other\'s order.',
    'No intenten cambiar el ritmo del otro; aprovechen lo mejor de ambos: la valentía de uno y el orden del otro.',
  ],

  // PAIR_TONES: 0-2
  [
    'Живой и притягательный контраст: яркая индивидуальность одного встречается с теплом и чуткостью другого.',
    'A lively, magnetic contrast: one person\'s bold individuality meets the other\'s warmth and sensitivity.',
    'Un contraste vivo y atractivo: la personalidad brillante de uno se encuentra con la calidez y sensibilidad del otro.',
  ],
  [
    'Между вами быстро возникает интерес: один притягивает масштабом и харизмой, другой - живым теплом и глубиной.',
    'Curiosity sparks quickly between you: one attracts through charisma and scope, the other through lively warmth and depth.',
    'El interés surge rápido entre ustedes: uno atrae por su carisma y amplitud, y el otro por su calidez y profundidad.',
  ],
  [
    'Разговоры редко бывают формальными: вы легко переходите от шуток и идей к самым личным темам.',
    'Talks rarely stay formal: you move easily from jokes and ideas straight into deeply personal topics.',
    'Las charlas rara vez son formales: pasan con naturalidad de las bromas e ideas a los temas más personales.',
  ],
  [
    'Один иногда уходит в дела и забывает про знаки внимания, а второй считывает это как охлаждение.',
    'One can get absorbed in tasks and forget small signs of care, while the other reads that silence as growing distant.',
    'Uno a veces se sumerge en pendientes y olvida pequeños gestos de atención, y el otro lo interpreta como frialdad.',
  ],
  [
    'Показывайте интерес не только в большие дни, но и простым сообщением посреди недели - это снимает почти всё напряжение.',
    'Show you care not only on big occasions, but with a simple message midweek too; it clears away nearly all tension.',
    'Muestren interés no solo en fechas especiales, sino también con un mensaje sencillo entre semana; eso disipa casi toda la tensión.',
  ],

  // PAIR_TONES: 1-2
  [
    'Одно из самых гармоничных сочетаний: надёжное плечо одного соединяется с уютом и душевным теплом другого.',
    'One of the most harmonious matches: one person\'s steady shoulder pairs with the other\'s comfort and heartfelt warmth.',
    'Una de las combinaciones más armónicas: el respaldo firme de uno se une a la calidez y el cuidado del otro.',
  ],
  [
    'В этой паре спокойно и тепло одновременно: один создаёт защиту и порядок, другой наполняет жизнь радостью и заботой.',
    'This pairing feels peaceful and warm at once: one creates safety and order, while the other fills life with joy and care.',
    'En esta pareja conviven calma y calidez: uno crea protección y orden, y el otro llena la vida de alegría y cariño.',
  ],
  [
    'Доверительный, бережный тон. Вы быстро учитесь понимать, когда нужно просто обнять, а когда помочь делом.',
    'A trusting, caring tone. You quickly learn when a simple hug is what is needed and when practical help says more.',
    'Un tono cercano y cuidadoso. Aprenden pronto cuándo basta un abrazo y cuándo ayuda más un gesto práctico.',
  ],
  [
    'Иногда один показывает любовь поступками, а второй ждёт тёплых слов вслух - из-за этого оба могут чувствовать недооценённость.',
    'Sometimes one shows love through actions while the other hopes for warm words out loud, leaving both feeling underappreciated.',
    'A veces uno demuestra amor con hechos mientras el otro espera palabras cálidas en voz alta, y ambos pueden sentirse poco valorados.',
  ],
  [
    'Чаще благодарите друг друга вслух за привычные мелочи - для вашей пары это лучшее топливо.',
    'Thank each other out loud more often for everyday little things; for your pair, that is the best fuel.',
    'Agradézcanse más seguido en voz alta los pequeños detalles diarios; para ustedes es el mejor combustible.',
  ],

  // Headlines (4)
  ['Очень тёплое созвучие имён', 'A very warm match of names', 'Una sintonía muy cálida entre nombres'],
  ['Легко найти общий язык', 'Easy to find common ground', 'Fácil encontrar un idioma en común'],
  ['Интересное сочетание с живой искрой', 'An intriguing match with a lively spark', 'Una combinación interesante con chispa viva'],
  ['Разные ритмы, но сильное притяжение', 'Different rhythms, strong attraction', 'Ritmos distintos, pero fuerte atracción'],

  // Fallback labels and dynamic patterns
  ['Имя 1', 'Name 1', 'Nombre 1'],
  ['Имя 2', 'Name 2', 'Nombre 2'],
  ['Созвучие имён · {0}%', 'Name harmony · {0}%', 'Armonía de nombres · {0}%'],
];

export const CANVAS_ASTRO1_EN_FROM_RU: Record<string, string> = Object.fromEntries(PAIRS.map(([ru, en]) => [ru, en]));
export const CANVAS_ASTRO1_ES_FROM_RU: Record<string, string> = Object.fromEntries(PAIRS.map(([ru, , es]) => [ru, es]));
