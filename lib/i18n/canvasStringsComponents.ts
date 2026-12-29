/**
 * Complete EN and ES translations for CanvasApp components and data builders:
 * - lib/canvasApp/realData.ts (Year Ahead monthly themes, advice, transit causes, people, oracle, mood)
 * - components/canvasApp/PersonalPeriods.tsx (weekly/monthly calendar hints and copy)
 * - components/canvasApp/TarotFreeTable.tsx (78-card interactive tarot table UI, toasts, panels)
 * Loaded lazily only when UI language is 'en' or 'es' (0 bytes for Russian users).
 */
const PAIRS: ReadonlyArray<readonly [ru: string, en: string, es: string]> = [
  // =========================================================================
  // 1. lib/canvasApp/realData.ts - People, Oracle, Mood, Month-Year patterns
  // =========================================================================
  ['Человек', 'Person', 'Persona'],
  ['Открыть с NEBO Premium', 'Unlock with NEBO Premium', 'Abrir con NEBO Premium'],
  ['Весь рассказ', 'Full story', 'Historia completa'],
  ['Что было', 'What came before', 'Lo que pasó'],
  ['Что сейчас', 'What is now', 'Qué pasa ahora'],
  ['Что дальше', 'What comes next', 'Qué viene después'],
  ['про: {0}', 'about: {0}', 'sobre: {0}'],
  ['Карта: {0}', 'Chart: {0}', 'Carta: {0}'],
  ['Рассказ: {0}', 'Story: {0}', 'Historia: {0}'],
  ['Весь день {0}, без резких перепадов', 'All day feels {0}, with no sharp swings', 'Todo el día se siente {0}, sin cambios bruscos'],
  ['Утром {0}, днём {1}, вечером {2}', 'Morning: {0}, afternoon: {1}, evening: {2}', 'Mañana: {0}, tarde: {1}, noche: {2}'],
  ['Январь {0}', 'January {0}', 'Enero {0}'],
  ['Февраль {0}', 'February {0}', 'Febrero {0}'],
  ['Март {0}', 'March {0}', 'Marzo {0}'],
  ['Апрель {0}', 'April {0}', 'Abril {0}'],
  ['Май {0}', 'May {0}', 'Mayo {0}'],
  ['Июнь {0}', 'June {0}', 'Junio {0}'],
  ['Июль {0}', 'July {0}', 'Julio {0}'],
  ['Август {0}', 'August {0}', 'Agosto {0}'],
  ['Сентябрь {0}', 'September {0}', 'Septiembre {0}'],
  ['Октябрь {0}', 'October {0}', 'Octubre {0}'],
  ['Ноябрь {0}', 'November {0}', 'Noviembre {0}'],
  ['Декабрь {0}', 'December {0}', 'Diciembre {0}'],

  // =========================================================================
  // 2. lib/canvasApp/realData.ts - Year Ahead transit points & aspects
  // =========================================================================
  ['твоего Солнца (уверенность и личные цели)', 'your Sun (confidence and personal goals)', 'tu Sol (confianza y metas personales)'],
  ['твоей Луны (настроение, дом и близкие)', 'your Moon (mood, home, and loved ones)', 'tu Luna (ánimo, hogar y seres queridos)'],
  ['твоей Венеры (любовь, вкус и деньги)', 'your Venus (love, taste, and money)', 'tu Venus (amor, gusto y dinero)'],
  ['твоего Марса (энергия, смелость и дела)', 'your Mars (energy, drive, and action)', 'tu Marte (energía, empuje y acción)'],
  ['твоего Асцендента (то, как тебя видят люди)', 'your Ascendant (how others see you)', 'tu Ascendente (cómo te ven los demás)'],
  ['твоей карты', 'your chart', 'tu carta'],
  ['входит в точное соединение, ярко включая эту сферу в жизни', 'forms an exact conjunction, lighting up this area of your life', 'forma una conjunción exacta, activando con fuerza esta área de tu vida'],
  ['входит в плотное соединение, поэтому событий и эмоций здесь заметно больше обычного', 'forms a tight conjunction, bringing noticeably more events and emotions here than usual', 'forma una conjunción estrecha, trayendo más sucesos y emociones de lo habitual'],
  ['открывает удачный коридор возможностей - достаточно сделать первый шаг, и обстоятельства сами подхватывают', 'opens a favorable window of opportunity: take the first step and events will carry you forward', 'abre una ventana favorable de oportunidades: da el primer paso y las circunstancias te impulsarán'],
  ['подталкивает к переменам, которые сначала кажутся хлопотными, но быстро окупаются', 'nudges you toward changes that feel bothersome at first but pay off quickly', 'te empuja hacia cambios que al principio parecen molestos, pero compensan pronto'],
  ['идёт в сильной поддержке, поэтому многое складывается легко и без лишней борьбы', 'offers strong support, so things fall into place easily without extra struggle', 'brinda un apoyo sólido, así que todo fluye con facilidad y sin esfuerzo extra'],
  ['усиливает текущий фон и просит не пускать важные дела на самотёк', 'amplifies the current backdrop and asks you not to leave key matters to chance', 'intensifica el ambiente actual y pide no dejar los asuntos importantes al azar'],
  ['добавляет здорового азарта и помогает сдвинуть то, что давно откладывалось', 'adds healthy drive and helps move forward what has long been postponed', 'aporta impulso sano y ayuda a destrabar lo que llevabas tiempo posponiendo'],
  ['ставит проверку на терпение - старые способы здесь буксуют, зато спокойная перестройка даёт рост', 'tests your patience: old habits stall here, while a calm adjustment brings real growth', 'pone a prueba tu paciencia: los viejos métodos se atascan, pero un ajuste sereno trae crecimiento'],
  ['подсвечивает важные решения через других людей и партнёров', 'highlights important choices through other people and partners', 'pone el foco en decisiones clave a través de otras personas y socios'],
  ['проверяет баланс между твоими желаниями и ожиданиями окружающих, так что спешить и давить не стоит', 'tests the balance between your wishes and others expectations, so rushing or pushing will not help', 'pone a prueba el equilibrio entre tus deseos y las expectativas ajenas, así que no conviene apresurarse ni presionar'],
  ['заметно влияет на фон месяца', 'noticeably shapes the tone of the month', 'influye de forma notable en el tono del mes'],
  ['дополнительно поддерживает твои планы', 'gives your plans an extra boost', 'da un apoyo adicional a tus planes'],
  ['просит чуть больше внимательности в мелочах', 'asks for a bit more care with the details', 'pide un poco más de atención a los detalles'],
  ['Что влияет и почему: В этом месяце к твоей натальной карте нет резких или напряжённых транзитов, поэтому ничего со стороны не сбивает твой собственный ритм.', 'What shapes this month: There are no sharp or tense transits to your birth chart this month, so nothing from outside throws off your natural rhythm.', 'Qué influye y por qué: Este mes no hay tránsitos bruscos ni tensos hacia tu carta natal, así que nada externo altera tu propio ritmo.'],
  ['В этом месяце к твоей натальной карте нет резких или напряжённых транзитов, поэтому ничего со стороны не сбивает твой собственный ритм.', 'There are no sharp or tense transits to your birth chart this month, so nothing from outside throws off your natural rhythm.', 'Este mes no hay tránsitos bruscos ni tensos hacia tu carta natal, así que nada externo altera tu propio ritmo.'],

  // =========================================================================
  // 3. lib/canvasApp/realData.ts - Year Ahead Monthly Templates (Sun)
  // =========================================================================
  ['Месяц ясности и сильных решений', 'A month of clarity and bold decisions', 'Un mes de claridad y decisiones firmes'],
  ['Ты чувствуешь себя на своём месте: голова ясная, уверенности хватает, а люди быстрее идут навстречу. Хорошее время заявить о себе, закрыть важный вопрос и увидеть живой результат своих усилий.', 'You feel right in your element: your head is clear, your confidence is steady, and people meet you halfway more easily. A great time to speak up, close an important matter, and see tangible results from your efforts.', 'Te sientes en tu lugar: tienes la mente clara, seguridad de sobra y la gente responde mejor. Buen momento para hacerte notar, cerrar un asunto clave y ver resultados reales de tu esfuerzo.'],
  ['Что лучше делать: выходи в люди, назначай главные встречи на первую половину месяца и не стесняйся предлагать свои условия.', 'What to do: get out among people, schedule key meetings in the first half of the month, and do not hesitate to propose your own terms.', 'Qué hacer: sal más, agenda las reuniones clave en la primera mitad del mes y propón tus condiciones sin dudarlo.'],
  ['Выходи в люди, назначай главные встречи на первую половину месяца и не стесняйся предлагать свои условия.', 'Get out among people, schedule key meetings in the first half of the month, and do not hesitate to propose your own terms.', 'Sal más, agenda las reuniones clave en la primera mitad del mes y propón tus condiciones sin dudarlo.'],

  ['Время выйти из тени и забрать своё', 'Time to step forward and claim what is yours', 'Momento de salir a la luz y reclamar lo tuyo'],
  ['То, над чем ты работал раньше, наконец замечают и оценивают по достоинству. В делах и деньгах проще договориться по-честному и в плюс, а в личной жизни меньше догадок и больше живого тепла.', 'The work you put in earlier is finally noticed and valued. In work and money, fair and profitable agreements come easier, while in your personal life there is less guessing and more real warmth.', 'Lo que trabajaste antes por fin se nota y se valora como merece. En el trabajo y el dinero es más fácil pactar en buenos términos, y en lo personal hay menos dudas y más calidez real.'],
  ['Что лучше делать: покажи результат своей работы, обнови главную цель на ближайшие месяцы и смело бери инициативу в свои руки.', 'What to do: showcase your results, refresh your main goal for the next few months, and confidently take the lead.', 'Qué hacer: muestra los resultados de tu trabajo, renueva tu meta principal para los próximos meses y toma la iniciativa con seguridad.'],
  ['Покажи результат своей работы, обнови главную цель на ближайшие месяцы и смело бери инициативу в свои руки.', 'Showcase your results, refresh your main goal for the next few months, and confidently take the lead.', 'Muestra los resultados de tu trabajo, renueva tu meta principal para los próximos meses y toma la iniciativa con seguridad.'],

  ['Светлый подъём и уверенный ход', 'A bright lift and steady momentum', 'Impulso luminoso y paso firme'],
  ['Настроение заметно бодрее обычного, появляется желание обновить планы, сменить обстановку и взяться за интересный проект. Вокруг оказывается больше союзников, чем ты ожидал.', 'Your mood is noticeably brighter than usual, sparking a wish to refresh your plans, change scenery, and take on an exciting project. You will find more allies around you than expected.', 'Tu ánimo está mucho más vivo de lo habitual y te dan ganas de renovar planes, cambiar de ambiente y empezar un proyecto interesante. Hay más aliados a tu alrededor de lo que pensabas.'],
  ['Что лучше делать: не откладывай идею, которая давно крутится в голове - сделай по ней первый понятный шаг уже в начале месяца.', 'What to do: stop postponing that idea you have been turning over in your head, and take a clear first step early in the month.', 'Qué hacer: no aplaces más esa idea que llevas tiempo pensando; da el primer paso concreto al inicio del mes.'],
  ['Не откладывай идею, которая давно крутится в голове - сделай по ней первый понятный шаг уже в начале месяца.', 'Stop postponing that idea you have been turning over in your head, and take a clear first step early in the month.', 'No aplaces más esa idea que llevas tiempo pensando; da el primer paso concreto al inicio del mes.'],

  ['Месяц, когда тебя слышат с полуслова', 'A month when people understand you right away', 'Un mes en el que te entienden a la primera'],
  ['Разговоры, переговоры и личные встречи складываются на редкость гладко. Легко объяснить свою позицию без споров и получить поддержку там, где раньше приходилось долго убеждать.', 'Conversations, negotiations, and personal meetings go remarkably smoothly. It is easy to explain your view without arguing and gain support where you once had to persuade at length.', 'Las charlas, negociaciones y encuentros personales fluyen con gran soltura. Te resulta fácil explicar tu postura sin discutir y recibir apoyo donde antes costaba convencer.'],
  ['Что лучше делать: запланируй важные разговоры, знакомства и обсуждение новых условий - сейчас твой голос звучит особенно убедительно.', 'What to do: schedule important talks, introductions, and new terms now, because your voice carries extra weight.', 'Qué hacer: planea conversaciones clave, nuevos contactos y acuerdos; ahora tu voz suena especialmente convincente.'],
  ['Запланируй важные разговоры, знакомства и обсуждение новых условий - сейчас твой голос звучит особенно убедительно.', 'Schedule important talks, introductions, and new terms now, because your voice carries extra weight.', 'Planea conversaciones clave, nuevos contactos y acuerdos; ahora tu voz suena especialmente convincente.'],

  ['Яркий поворот в личных планах', 'A vivid turn in your personal plans', 'Un giro brillante en tus planes personales'],
  ['Появляется чувство свежего старта: хочется больше движения, впечатлений и заметных перемен к лучшему. Даже привычные задачи решаются быстрее и без привычной тяжести.', 'A sense of a fresh start sets in: you want more movement, new experiences, and visible changes for the better. Even routine tasks wrap up faster and feel much lighter.', 'Aparece una sensación de nuevo comienzo: quieres más movimiento, experiencias y cambios reales a mejor. Incluso las tareas de siempre salen más rápido y con menos peso.'],
  ['Что лучше делать: используй этот подъём для смелых шагов, поездок и дел, от которых действительно загораются глаза.', 'What to do: channel this surge into bold steps, trips, and projects that genuinely excite you.', 'Qué hacer: aprovecha este impulso para dar pasos valientes, viajar y dedicarte a lo que de verdad te ilusiona.'],
  ['Используй этот подъём для смелых шагов, поездок и дел, от которых действительно загораются глаза.', 'Channel this surge into bold steps, trips, and projects that genuinely excite you.', 'Aprovecha este impulso para dar pasos valientes, viajar y dedicarte a lo que de verdad te ilusiona.'],

  ['Месяц на выдержку без лишней гонки', 'A month for poise without rushing', 'Un mes de temple sin prisas innecesarias'],
  ['Свои планы в этом месяце придётся аккуратно подстраивать под чужой график и внешние обстоятельства. Если давить силой, уйдёт много нервов, а спокойная гибкость принесёт гораздо больше пользы.', 'This month your plans will need careful adjusting around other people schedules and outside events. Forcing things only drains your nerves, whereas calm flexibility brings much better results.', 'Este mes tocará adaptar tus planes con cuidado a los horarios ajenos y a las circunstancias externas. Forzar las cosas desgasta, mientras que la flexibilidad tranquila te da mucha ventaja.'],
  ['Что лучше делать: выбери 1-2 главных дела на месяц, остальное спокойно перенеси и не втягивайся в споры ради принципа.', 'What to do: pick 1 or 2 top priorities for the month, calmly reschedule the rest, and stay out of arguments over pride.', 'Qué hacer: elige 1 o 2 prioridades para el mes, pospón el resto sin culpa y evita discusiones por orgullo.'],
  ['Выбери 1-2 главных дела на месяц, остальное спокойно перенеси и не втягивайся в споры ради принципа.', 'Pick 1 or 2 top priorities for the month, calmly reschedule the rest, and stay out of arguments over pride.', 'Elige 1 o 2 prioridades para el mes, pospón el resto sin culpa y evita discusiones por orgullo.'],

  ['Не тащи на себе чужую суету', 'Do not carry someone else chaos', 'No cargues con el apuro de los demás'],
  ['Окружающие могут чаще обычного просить помощи, срочных ответов и уступок. Месяц честно показывает, куда утекает твоё время и от каких лишних обязательств давно пора отказаться.', 'People around you may ask for favors, urgent replies, and concessions more often than usual. This month honestly reveals where your time leaks away and which extra obligations are overdue to drop.', 'Los demás pueden pedirte ayuda, respuestas urgentes y favores más seguido de lo normal. Este mes muestra con claridad por dónde se fuga tu tiempo y qué compromisos sobran ya.'],
  ['Что лучше делать: спокойно отказывай в том, что тебе не по силам, и оставляй в неделе хотя бы один свободный вечер для себя.', 'What to do: politely say no to what is beyond your capacity, and guard at least one free evening a week just for yourself.', 'Qué hacer: di que no con calma a lo que no puedes abarcar y reserva al menos una noche libre a la semana para ti.'],
  ['Спокойно отказывай в том, что тебе не по силам, и оставляй в неделе хотя бы один свободный вечер для себя.', 'Politely say no to what is beyond your capacity, and guard at least one free evening a week just for yourself.', 'Di que no con calma a lo que no puedes abarcar y reserva al menos una noche libre a la semana para ti.'],

  ['Проверка планов на прочность', 'Putting your plans to the test', 'Tus planes puestos a prueba'],
  ['Часть задумок потребует доработки: где-то сдвинутся сроки, где-то придётся перепроверить детали. Зато к концу месяца останется только то, что реально работает и приносит пользу.', 'Some ideas will need refining: deadlines may shift and details will need double-checking. By month end, however, only what genuinely works and pays off will remain.', 'Parte de tus ideas pedirá ajustes: algunos plazos se moverán y habrá que revisar detalles. A cambio, al final del mes quedará solo lo que funciona de verdad y aporta valor.'],
  ['Что лучше делать: закладывай запас по времени, проверяй договорённости письменно и не руби с плеча в усталом состоянии.', 'What to do: build in buffer time, confirm agreements in writing, and avoid drastic decisions when tired.', 'Qué hacer: deja margen de tiempo, confirma los acuerdos por escrito y no tomes decisiones tajantes cuando estés cansado.'],
  ['Закладывай запас по времени, проверяй договорённости письменно и не руби с плеча в усталом состоянии.', 'Build in buffer time, confirm agreements in writing, and avoid drastic decisions when tired.', 'Deja margen de tiempo, confirma los acuerdos por escrito y no tomes decisiones tajantes cuando estés cansado.'],

  ['Спокойный шаг вместо громких рывков', 'Steady steps over loud sprints', 'Paso sereno en lugar de arranques bruscos'],
  ['Темп вокруг чуть нервный, но тебе совсем не обязательно под него подстраиваться. Выигрывает не тот, кто бежит быстрее всех, а тот, кто держит холодную голову и вовремя отдыхает.', 'The pace around you feels a bit jittery, yet you do not have to match it. The winner is not the fastest runner, but the one who keeps a cool head and rests on time.', 'El ritmo alrededor se nota algo nervioso, pero no tienes por qué seguirlo. No gana quien corre más rápido, sino quien mantiene la cabeza fría y descansa a tiempo.'],
  ['Что лучше делать: береги режим сна, не принимай резких решений сгоряча и решай вопросы по очереди.', 'What to do: protect your sleep routine, avoid snap decisions in the heat of the moment, and tackle tasks one by one.', 'Qué hacer: cuida tus horas de sueño, evita decisiones impulsivas en caliente y resuelve cada tema por orden.'],
  ['Береги режим сна, не принимай резких решений сгоряча и решай вопросы по очереди.', 'Protect your sleep routine, avoid snap decisions in the heat of the moment, and tackle tasks one by one.', 'Cuida tus horas de sueño, evita decisiones impulsivas en caliente y resuelve cada tema por orden.'],

  // =========================================================================
  // 4. lib/canvasApp/realData.ts - Year Ahead Monthly Templates (Venus)
  // =========================================================================
  ['Удачное время для любви и тёплых встреч', 'A lovely window for romance and warm meetings', 'Buen momento para el amor y encuentros cálidos'],
  ['Вокруг становится заметно больше симпатии, лёгкости и приятных поводов для встреч. В паре проще услышать друг друга без обид, а свободным легче познакомиться с человеком по душе.', 'There is noticeably more affection, ease, and pleasant reasons to get together. Couples find it easier to hear each other without hurt feelings, and singles meet kindred spirits more naturally.', 'A tu alrededor hay más simpatía, ligereza y buenos motivos para vernos. En pareja cuesta menos escucharse sin reproches, y si estás libre es más fácil conocer a alguien afín.'],
  ['Что лучше делать: чаще выбирайся к людям, зови близких на свидания и не прячь свои чувства за сухой перепиской.', 'What to do: get out socially more often, invite loved ones on dates, and do not hide your warmth behind dry text messages.', 'Qué hacer: sal más con gente, invita a los tuyos a planes bonitos y no escondas lo que sientes detrás de mensajes fríos.'],
  ['Чаще выбирайся к людям, зови близких на свидания и не прячь свои чувства за сухой перепиской.', 'Get out socially more often, invite loved ones on dates, and do not hide your warmth behind dry text messages.', 'Sal más con gente, invita a los tuyos a planes bonitos y no escondas lo que sientes detrás de mensajes fríos.'],

  ['Месяц обаяния, вкуса и приятных денег', 'A month of charm, good taste, and welcome money', 'Un mes de encanto, buen gusto y dinero agradable'],
  ['Деньги и хорошие предложения приходят мягче обычного - через личные контакты, доверие и удачное сотрудничество. Отличное время обновить гардероб, дом или позволить себе то, о чём давно мечтал.', 'Money and strong offers arrive more smoothly than usual through personal connections, trust, and fruitful collaboration. A great moment to refresh your wardrobe or home, or treat yourself to something long wished for.', 'El dinero y las buenas propuestas llegan con más suavidad a través de contactos personales, confianza y buenas colaboraciones. Gran momento para renovar tu estilo, tu casa o darte un gusto esperado.'],
  ['Что лучше делать: смело обсуждай оплату и условия, налаживай полезные связи и радуй себя вещами, которые реально поднимают настроение.', 'What to do: discuss pay and terms with confidence, nurture helpful contacts, and treat yourself to things that truly lift your spirits.', 'Qué hacer: negocia tus ingresos y condiciones con seguridad, cuida tus contactos y date gustos que de verdad te alegren.'],
  ['Смело обсуждай оплату и условия, налаживай полезные связи и радуй себя вещами, которые реально поднимают настроение.', 'Discuss pay and terms with confidence, nurture helpful contacts, and treat yourself to things that truly lift your spirits.', 'Negocia tus ingresos y condiciones con seguridad, cuida tus contactos y date gustos que de verdad te alegren.'],

  ['Месяц согласия и живого притяжения', 'A month of harmony and natural magnetism', 'Un mes de sintonía y atracción viva'],
  ['Острые углы в общении сами сглаживаются: легче помириться, восстановить тёплую связь и собрать вокруг себя своих людей. Ты сейчас производишь особенно приятное впечатление.', 'Sharp edges in communication smooth out on their own: it is easier to make peace, rekindle a warm bond, and gather your favorite people around you. You leave an especially winning impression right now.', 'Las asperezas al hablar se suavizan solas: cuesta menos reconciliarse, retomar un vínculo cercano y rodearte de tu gente. Ahora causas una impresión especialmente agradable.'],
  ['Что лучше делать: напиши тем, по кому скучаешь, организуй душевную встречу и используй этот мягкий период для важных договорённостей.', 'What to do: message the people you miss, host a heartfelt get-together, and use this gentle stretch for important agreements.', 'Qué hacer: escribe a quienes extrañas, organiza un encuentro cercano y aprovecha esta etapa amable para acuerdos importantes.'],
  ['Напиши тем, по кому скучаешь, организуй душевную встречу и используй этот мягкий период для важных договорённостей.', 'Message the people you miss, host a heartfelt get-together, and use this gentle stretch for important agreements.', 'Escribe a quienes extrañas, organiza un encuentro cercano y aprovecha esta etapa amable para acuerdos importantes.'],

  ['Лёгкость в сердце и удачные знакомства', 'A light heart and fortunate encounters', 'Ligereza en el corazón y buenos encuentros'],
  ['Появляется вкус к жизни, желание красиво проводить вечера, путешествовать и открывать новые места. Случайный разговор или приглашение в этом месяце может обернуться очень тёплой историей.', 'Your zest for life returns, bringing a wish for lovely evenings, travel, and discovering new places. A casual chat or invitation this month could turn into a wonderfully warm story.', 'Vuelven las ganas de disfrutar, pasar tardes bonitas, viajar y conocer sitios nuevos. Una charla casual o una invitación este mes puede convertirse en una historia muy especial.'],
  ['Что лучше делать: соглашайся на интересные приглашения, пробуй новые маршруты и больше времени проводи с людьми, рядом с которыми хорошо.', 'What to do: say yes to intriguing invitations, try new routes, and spend more time with people who make you feel good.', 'Qué hacer: acepta invitaciones interesantes, prueba nuevos planes y pasa más tiempo con personas con las que te sientes bien.'],
  ['Соглашайся на интересные приглашения, пробуй новые маршруты и больше времени проводи с людьми, рядом с которыми хорошо.', 'Say yes to intriguing invitations, try new routes, and spend more time with people who make you feel good.', 'Acepta invitaciones interesantes, prueba nuevos planes y pasa más tiempo con personas con las que te sientes bien.'],

  ['Праздник в мелочах и крепкие союзы', 'Joy in small moments and strong alliances', 'Alegría en los detalles y alianzas firmes'],
  ['Хороший, щедрый на эмоции месяц: рядом оказываются надёжные и доброжелательные люди, а совместные планы с любимыми или партнёрами складываются удивительно складно.', 'A warm, emotionally generous month: dependable, kind-hearted people show up beside you, and shared plans with loved ones or partners click together effortlessly.', 'Un mes bueno y generoso en emociones: a tu lado aparecen personas fiables y amables, y los planes compartidos con tu pareja o socios encajan de maravilla.'],
  ['Что лучше делать: вкладывай время в близких, обсуждай общие мечты и закрепляй удачные партнёрские договорённости.', 'What to do: invest time in the people close to you, talk over shared dreams, and lock in promising partnership agreements.', 'Qué hacer: dedica tiempo a los tuyos, comparte sueños en común y consolida buenos acuerdos de colaboración.'],
  ['Вкладывай время в близких, обсуждай общие мечты и закрепляй удачные партнёрские договорённости.', 'Invest time in the people close to you, talk over shared dreams, and lock in promising partnership agreements.', 'Dedica tiempo a los tuyos, comparte sueños en común y consolida buenos acuerdos de colaboración.'],

  ['Без спешки в чувствах и тратах', 'No rushing in love or spending', 'Sin prisas en el amor ni en los gastos'],
  ['В этом месяце ожидания в отношениях могут обостряться на ровном месте, а покупки на эмоциях рискуют быстро разочаровать. Зато легко честно понять, что тебе правда дорого, а что навязано.', 'This month relationship expectations can flare up out of nowhere, and emotional shopping may quickly disappoint. On the bright side, it is easy to see clearly what truly matters to you and what was pushed onto you.', 'Este mes las expectativas en pareja pueden tensarse de la nada y las compras impulsivas decepcionan pronto. Lo bueno es que ves con claridad qué valoras de verdad y qué te vino impuesto.'],
  ['Что лучше делать: перед крупной покупкой или острым разговором бери паузу на сутки - наутро всё видится намного трезвее.', 'What to do: sleep on any big purchase or tough conversation for 24 hours; by morning everything looks much clearer.', 'Qué hacer: tómate un día de pausa antes de una compra grande o una charla tensa; al amanecer todo se ve más claro.'],
  ['Перед крупной покупкой или острым разговором бери паузу на сутки - наутро всё видится намного трезвее.', 'Sleep on any big purchase or tough conversation for 24 hours; by morning everything looks much clearer.', 'Tómate un día de pausa antes de una compra grande o una charla tensa; al amanecer todo se ve más claro.'],

  ['Честный разговор вместо догадок', 'An honest talk instead of guessing', 'Una charla honesta en lugar de suponer'],
  ['Если в отношениях или финансовых делах накопилась недосказанность, в этом месяце она попросится наружу. Не копи обиду внутри - спокойный разговор без упрёков снимет половину напряжения.', 'If unspoken feelings have built up in love or money matters, they will want to come out this month. Do not bottle up resentment: a calm talk without blame clears away half the tension.', 'Si se acumularon cosas sin decir en el amor o el dinero, este mes saldrán a flote. No guardes rencor: una conversación serena sin reproches quita la mitad de la tensión.'],
  ['Что лучше делать: говори прямо о том, что тебе важно, не пытайся купить чужое одобрение и перепроверяй условия всех сделок.', 'What to do: speak plainly about what matters to you, stop trying to buy approval, and double-check the terms of every deal.', 'Qué hacer: di con claridad lo que te importa, no busques comprar aprobación ajena y revisa las condiciones de cada trato.'],
  ['Говори прямо о том, что тебе важно, не пытайся купить чужое одобрение и перепроверяй условия всех сделок.', 'Speak plainly about what matters to you, stop trying to buy approval, and double-check the terms of every deal.', 'Di con claridad lo que te importa, no busques comprar aprobación ajena y revisa las condiciones de cada trato.'],

  ['Береги кошелёк и душевный покой', 'Guard your wallet and your peace of mind', 'Cuida tu bolsillo y tu paz mental'],
  ['Соблазн порадовать себя лишней тратой или поддаться минутному капризу сейчас выше обычного. В любви тоже полезно чуть притормозить и не требовать от близких идеальных реакций.', 'The urge to cheer yourself up with extra spending or a passing whim is stronger than usual right now. In love too, it helps to slow down and not expect flawless reactions from loved ones.', 'La tentación de darte un gasto de más o ceder a un capricho pasajero está más alta de lo normal. En el amor también conviene bajar el ritmo y no exigir reacciones perfectas.'],
  ['Что лучше делать: отложи необязательные расходы на следующий месяц, а в отношениях выбирай мягкий тон и простые знаки внимания.', 'What to do: postpone non-essential spending until next month, and choose a gentle tone and simple gestures of care in relationships.', 'Qué hacer: deja los gastos prescindibles para el mes siguiente, y en tus relaciones elige un tono suave y gestos sencillos.'],
  ['Отложи необязательные расходы на следующий месяц, а в отношениях выбирай мягкий тон и простые знаки внимания.', 'Postpone non-essential spending until next month, and choose a gentle tone and simple gestures of care in relationships.', 'Deja los gastos prescindibles para el mes siguiente, y en tus relaciones elige un tono suave y gestos sencillos.'],

  ['Время навести ясность в близких связях', 'Time to bring clarity to close bonds', 'Hora de aclarar tus vínculos cercanos'],
  ['Месяц проверяет, где у тебя настоящий отклик, а где ты тянешь общение по привычке. Немного прохлады в середине месяца быстро сменяется ясностью и облегчением.', 'This month tests where you feel a real spark and where you keep a connection going purely out of habit. A touch of coolness mid-month quickly gives way to clarity and relief.', 'Este mes pone a prueba dónde hay conexión real y dónde sigues el contacto solo por costumbre. Un poco de distancia a mitad de mes da paso pronto a la claridad y al alivio.'],
  ['Что лучше делать: не обещай лишнего ради вежливости и сначала позаботься о собственном комфорте и спокойствии.', 'What to do: do not overpromise out of politeness, and put your own comfort and calm first.', 'Qué hacer: no prometas de más por compromiso y cuida primero tu propio bienestar y tranquilidad.'],
  ['Не обещай лишнего ради вежливости и сначала позаботься о собственном комфорте и спокойствии.', 'Do not overpromise out of politeness, and put your own comfort and calm first.', 'No prometas de más por compromiso y cuida primero tu propio bienestar y tranquilidad.'],

  // =========================================================================
  // 5. lib/canvasApp/realData.ts - Year Ahead Monthly Templates (Mars)
  // =========================================================================
  ['Сильный разгон в делах и проектах', 'Strong momentum in work and projects', 'Fuerte impulso en trabajo y proyectos'],
  ['Бодрости и смелости заметно больше обычного: то, что месяцами стояло на месте, сдвигается с первой попытки. Отлично идут рабочие рывки, спорт, переезд, ремонт и любые задачи, где нужен характер.', 'Your drive and courage run noticeably higher than usual: what stayed stuck for months moves on the very first try. Great for work sprints, workouts, moving, renovations, and any task that calls for grit.', 'Tienes mucha más energía y empuje de lo habitual: lo que llevaba meses quieto se mueve al primer intento. Ideal para avanzar en el trabajo, hacer deporte, mudarte o asumir retos exigentes.'],
  ['Что лучше делать: бери самую сложную и важную цель на первую половину месяца, пока запал и энергия на максимуме.', 'What to do: tackle your toughest and most important goal in the first half of the month while your drive is at its peak.', 'Qué hacer: aborda tu meta más difícil e importante en la primera mitad del mes, cuando tu energía está al máximo.'],
  ['Бери самую сложную и важную цель на первую половину месяца, пока запал и энергия на максимуме.', 'Tackle your toughest and most important goal in the first half of the month while your drive is at its peak.', 'Aborda tu meta más difícil e importante en la primera mitad del mes, cuando tu energía está al máximo.'],

  ['Время действовать, а не сомневаться', 'Time to act, not second-guess', 'Hora de actuar y no dudar'],
  ['Смелость сейчас окупается быстрее долгих раздумий. На работе и в бизнесе тебя замечают за решительность, а в личной жизни появляется живой драйв и желание встряхнуть привычный уклад.', 'Bold action pays off faster than endless overthinking right now. At work and in business you stand out for decisiveness, and in your personal life a lively spark makes you want to shake up routine.', 'La valentía rinde más ahora que dar mil vueltas. En el trabajo y los negocios destacan tu decisión, y en lo personal llega una chispa viva que te anima a romper la rutina.'],
  ['Что лучше делать: запускай задуманное без лишних колебаний, выходи на прямые переговоры и чаще двигайся физически.', 'What to do: launch what you planned without over-hesitating, go straight into direct talks, and stay physically active.', 'Qué hacer: pon en marcha lo planeado sin vacilar, ve a negociaciones directas y mantén el cuerpo en movimiento.'],
  ['Запускай задуманное без лишних колебаний, выходи на прямые переговоры и чаще двигайся физически.', 'Launch what you planned without over-hesitating, go straight into direct talks, and stay physically active.', 'Pon en marcha lo planeado sin vacilar, ve a negociaciones directas y mantén el cuerpo en movimiento.'],

  ['Энергичный месяц больших побед', 'An energetic month of big wins', 'Un mes enérgico de grandes logros'],
  ['Ты легко выдерживаешь высокий темп и успеваешь больше, чем планировал. Хорошее время для конкуренции, защиты своих интересов и перехода на новый уровень в работе или доходе.', 'You handle a fast pace with ease and get more done than planned. A strong time to compete, stand up for your interests, and step up to a new level in work or income.', 'Aguantas un ritmo alto con soltura y logras más de lo previsto. Buen momento para competir, defender tus intereses y subir de nivel en el trabajo o en tus ingresos.'],
  ['Что лучше делать: направляй энергию в конкретные результаты и спорт, а на мелкие споры даже не трать время.', 'What to do: channel your energy into concrete results and exercise, and do not waste a minute on petty arguments.', 'Qué hacer: canaliza tu energía hacia resultados concretos y deporte, sin perder tiempo en discusiones menores.'],
  ['Направляй энергию в конкретные результаты и спорт, а на мелкие споры даже не трать время.', 'Channel your energy into concrete results and exercise, and do not waste a minute on petty arguments.', 'Canaliza tu energía hacia resultados concretos y deporte, sin perder tiempo en discusiones menores.'],

  ['Живой азарт и быстрый результат', 'Lively spark and quick results', 'Entusiasmo vivo y resultados rápidos'],
  ['За дела берёшься с огоньком, а первые удачи подстёгивают двигаться дальше. Прекрасный период для смены подхода, новых навыков и активных поездок.', 'You dive into tasks with real spark, and early wins keep your momentum rolling. A wonderful stretch for trying a fresh approach, learning new skills, and active trips.', 'Tomas las tareas con chispa y los primeros aciertos te impulsan a seguir. Estupenda etapa para cambiar de enfoque, aprender algo nuevo y hacer viajes activos.'],
  ['Что лучше делать: фиксируй каждую маленькую победу и не тормози себя сомнениями, когда видишь открытую дверь.', 'What to do: note every small win and do not hold yourself back with doubts when you see an open door.', 'Qué hacer: celebra cada pequeño logro y no te frenes con dudas cuando veas una puerta abierta.'],
  ['Фиксируй каждую маленькую победу и не тормози себя сомнениями, когда видишь открытую дверь.', 'Note every small win and do not hold yourself back with doubts when you see an open door.', 'Celebra cada pequeño logro y no te frenes con dudas cuando veas una puerta abierta.'],

  ['Высокий накал: береги нервы и силы', 'High heat: protect your nerves and energy', 'Alta tensión: cuida tus nervios y tu energía'],
  ['Месяц заряженный и немного вспыльчивый: легко завестись с пол-оборота, переутомиться или наломать дров в спешке. Побеждает не самый резкий, а тот, кто умеет вовремя выдохнуть.', 'This month runs hot and a bit quick-tempered: it is easy to flare up, burn out, or make hasty mistakes. The winner is not the sharpest tongue, but the one who remembers to exhale in time.', 'Es un mes intenso y algo irritable: es fácil encenderse rápido, agotarse o equivocarse por prisa. No gana el más brusco, sino quien sabe soltar aire a tiempo.'],
  ['Что лучше делать: сбрасывай пар через спорт и прогулки, не пиши резких сообщений на эмоциях и закладывай запас на дорогу.', 'What to do: blow off steam with workouts and walks, never send sharp texts in the heat of emotion, and leave extra travel time.', 'Qué hacer: descarga tensión con deporte y caminatas, no envíes mensajes bruscos en caliente y sal con tiempo de sobra.'],
  ['Сбрасывай пар через спорт и прогулки, не пиши резких сообщений на эмоциях и закладывай запас на дорогу.', 'Blow off steam with workouts and walks, never send sharp texts in the heat of emotion, and leave extra travel time.', 'Descarga tensión con deporte y caminatas, no envíes mensajes bruscos en caliente y sal con tiempo de sobra.'],

  ['Обходной путь сработает лучше напора', 'A smart detour beats brute force', 'Un rodeo inteligente funciona mejor que forzar'],
  ['Часть планов может тормозить из-за чужих задержек или технических мелочей. Если ломиться напролом, потратишь вдвое больше сил - спокойный манёвр выведет к цели быстрее.', 'Some plans may slow down due to other people delays or minor technical snags. Pushing head-on only burns twice the energy, while a calm workaround gets you there faster.', 'Algunos planes pueden frenarse por retrasos ajenos o pequeños fallos técnicos. Empujar a la fuerza te hará gastar el doble de energía; una maniobra serena te lleva antes a la meta.'],
  ['Что лучше делать: проверяй детали заранее, не перегружай себя сверхурочными и обязательно выключай работу вечером.', 'What to do: check details in advance, skip unnecessary overtime, and make sure to switch off from work in the evening.', 'Qué hacer: revisa los detalles con tiempo, evita sobrecargarte con horas extra y desconecta del trabajo al caer la tarde.'],
  ['Проверяй детали заранее, не перегружай себя сверхурочными и обязательно выключай работу вечером.', 'Check details in advance, skip unnecessary overtime, and make sure to switch off from work in the evening.', 'Revisa los detalles con tiempo, evita sobrecargarte con horas extra y desconecta del trabajo al caer la tarde.'],

  ['Спокойная сила вместо лишних споров', 'Calm strength over needless arguments', 'Fuerza serena en lugar de discusiones'],
  ['Вокруг может быть больше раздражительных людей и спешки, чем обычно. Твоя задача - не цепляться за чужое настроение и спокойно делать то, что зависит лично от тебя.', 'There may be more edgy people and rushing around you than usual. Your job is not to catch someone else mood and instead steadily handle what is in your own control.', 'Puede haber más gente irritable y prisa alrededor de lo habitual. Tu papel es no contagiarte del humor ajeno y ocuparte con calma de lo que sí depende de ti.'],
  ['Что лучше делать: держи ровный ритм, береги спину и сон и переноси острые выяснения на более спокойные дни.', 'What to do: keep a steady rhythm, take care of your back and sleep, and move tense talks to calmer days.', 'Qué hacer: mantén un ritmo parejo, cuida tu espalda y tu sueño, y deja las charlas tensas para días más tranquilos.'],
  ['Держи ровный ритм, береги спину и сон и переноси острые выяснения на более спокойные дни.', 'Keep a steady rhythm, take care of your back and sleep, and move tense talks to calmer days.', 'Mantén un ritmo parejo, cuida tu espalda y tu sueño, y deja las charlas tensas para días más tranquilos.'],

  ['Не загоняй себя в чужой темп', 'Do not push yourself to match someone else pace', 'No te fuerces a seguir el ritmo ajeno'],
  ['Хочется закрыть всё сразу, но тело быстро подскажет, если переборщишь с нагрузкой. Умеренный, расчётливый шаг принесёт в этом месяце гораздо лучший итог, чем аврал.', 'You may want to finish everything at once, yet your body will quickly let you know if you overdo it. A measured, well-paced approach brings a far better outcome this month than a frantic rush.', 'Dan ganas de resolver todo de golpe, pero tu cuerpo avisará rápido si te pasas de carga. Un paso medido y calculado dará este mes mucho mejor resultado que correr sin pausa.'],
  ['Что лучше делать: дели большие задачи на понятные этапы и оставляй выходные для полноценной перезагрузки.', 'What to do: break big tasks into clear stages and keep your weekends for a real recharge.', 'Qué hacer: divide las tareas grandes en pasos claros y reserva los fines de semana para recargar de verdad.'],
  ['Дели большие задачи на понятные этапы и оставляй выходные для полноценной перезагрузки.', 'Break big tasks into clear stages and keep your weekends for a real recharge.', 'Divide las tareas grandes en pasos claros y reserva los fines de semana para recargar de verdad.'],

  // =========================================================================
  // 6. lib/canvasApp/realData.ts - Year Ahead Monthly Templates (Jupiter)
  // =========================================================================
  ['Удачный месяц для роста и денег', 'A fortunate month for growth and money', 'Un mes afortunado para crecer y ganar'],
  ['Редкое окно больших возможностей: проще выйти на новый доход, договориться о повышении, запустить масштабный проект или удачно поучиться. Нужные люди и предложения появляются удивительно вовремя.', 'A rare window of big opportunity: it is easier to step up your income, negotiate a raise, launch an ambitious project, or take a rewarding course. The right people and offers show up right on cue.', 'Una ventana poco común de grandes oportunidades: resulta más fácil subir tus ingresos, acordar un ascenso, lanzar un proyecto ambicioso o formarte bien. Las personas y propuestas indicadas llegan justo a tiempo.'],
  ['Что лучше делать: не скромничай в запросах, смело откликайся на крупные предложения и расширяй круг полезных знакомств.', 'What to do: do not sell yourself short, respond boldly to big opportunities, and expand your circle of valuable contacts.', 'Qué hacer: no te quedes corto al pedir, responde con decisión a propuestas grandes y amplía tu red de contactos útiles.'],
  ['Не скромничай в запросах, смело откликайся на крупные предложения и расширяй круг полезных знакомств.', 'Do not sell yourself short, respond boldly to big opportunities, and expand your circle of valuable contacts.', 'No te quedes corto al pedir, responde con decisión a propuestas grandes y amplía tu red de contactos útiles.'],

  ['Попутный ветер в карьере и планах', 'A strong tailwind for career and plans', 'Viento a favor en tu carrera y planes'],
  ['Один из самых сильных месяцев года для амбициозных целей, дальних поездок и серьёзных шагов вперёд. Если давно хотел подняться на ступеньку выше - именно сейчас обстоятельства помогают тебе.', 'One of the strongest months of the year for ambitious goals, long-distance trips, and major steps forward. If you have wanted to climb to the next level, circumstances are backing you right now.', 'Uno de los meses más fuertes del año para metas ambiciosas, viajes largos y pasos grandes hacia adelante. Si querías subir un escalón, ahora las circunstancias te empujan.'],
  ['Что лучше делать: поставь одну большую понятную цель в цифрах и сделай по ней конкретный шаг уже в первую неделю месяца.', 'What to do: set one big, concrete goal in clear numbers and take a tangible step toward it in the very first week.', 'Qué hacer: fija una meta grande y clara en cifras y da un primer paso concreto ya en la primera semana del mes.'],
  ['Поставь одну большую понятную цель в цифрах и сделай по ней конкретный шаг уже в первую неделю месяца.', 'Set one big, concrete goal in clear numbers and take a tangible step toward it in the very first week.', 'Fija una meta grande y clara en cifras y da un primer paso concreto ya en la primera semana del mes.'],

  ['Широкие горизонты и счастливые шансы', 'Wide horizons and lucky openings', 'Horizontes amplios y buenas oportunidades'],
  ['В жизни становится больше простора: приходят свежие идеи, интересные приглашения, удачные поездки и выгодные знакомства. Смотреть шире привычного круга сейчас особенно выгодно.', 'Life opens up with more breathing room: fresh ideas, exciting invitations, smooth trips, and rewarding connections arrive. Looking beyond your usual circle pays off especially well now.', 'Tu vida gana espacio: llegan ideas frescas, invitaciones atractivas, viajes redondos y contactos valiosos. Mirar más allá de tu círculo habitual resulta especialmente favorable ahora.'],
  ['Что лучше делать: пробуй новые рынки, форматы и города, делись своими идеями вслух и лови удачные совпадения.', 'What to do: explore new markets, formats, and cities, share your ideas out loud, and catch lucky coincidences.', 'Qué hacer: prueba nuevos mercados, formatos y ciudades, cuenta tus ideas en voz alta y aprovecha las coincidencias favorables.'],
  ['Пробуй новые рынки, форматы и города, делись своими идеями вслух и лови удачные совпадения.', 'Explore new markets, formats, and cities, share your ideas out loud, and catch lucky coincidences.', 'Prueba nuevos mercados, formatos y ciudades, cuenta tus ideas en voz alta y aprovecha las coincidencias favorables.'],

  ['Щедрый месяц на удачу и признание', 'A generous month for luck and recognition', 'Un mes generoso en suerte y reconocimiento'],
  ['Твой опыт и репутация начинают работать на тебя в полную силу. Хороший период для крупных сделок, инвестиций в знания, путешествий и радостных семейных событий.', 'Your experience and reputation start working for you at full strength. A favorable stretch for major deals, investing in learning, travel, and joyful family milestones.', 'Tu experiencia y reputación empiezan a trabajar a tu favor a pleno rendimiento. Buena etapa para acuerdos importantes, invertir en formación, viajar y celebrar momentos felices en familia.'],
  ['Что лучше делать: закрепляй важные договорённости и не откладывай шаги, которые открывают перспективу на годы вперёд.', 'What to do: lock in key agreements and do not delay steps that open prospects for years ahead.', 'Qué hacer: asegura acuerdos clave y no aplaces pasos que abren horizonte para los próximos años.'],
  ['Закрепляй важные договорённости и не откладывай шаги, которые открывают перспективу на годы вперёд.', 'Lock in key agreements and do not delay steps that open prospects for years ahead.', 'Asegura acuerdos clave y no aplaces pasos que abren horizonte para los próximos años.'],

  ['Проверяй громкие обещания цифрами', 'Check bold promises against the numbers', 'Comprueba las grandes promesas con cifras'],
  ['Хочется охватить сразу всё, но легко переоценить свои силы или поверить слишком красивой картинке. Деньги и проекты сейчас любят трезвый расчёт вместо азарта.', 'You may want to take on everything at once, yet it is easy to overestimate your bandwidth or buy into an overly glossy pitch. Money and projects reward sober math over impulse right now.', 'Dan ganas de abarcarlo todo a la vez, pero es fácil calcular de más tus fuerzas o creer una promesa demasiado bonita. El dinero y los proyectos piden cálculo sereno en lugar de impulso.'],
  ['Что лучше делать: читай условия до последней строчки, считай реальную выгоду и не бери лишних обязательств на эмоциях.', 'What to do: read the fine print to the last line, calculate the real return, and avoid taking on extra commitments on impulse.', 'Qué hacer: lee las condiciones hasta la última línea, calcula el beneficio real y no asumas compromisos extra por emoción.'],
  ['Читай условия до последней строчки, считай реальную выгоду и не бери лишних обязательств на эмоциях.', 'Read the fine print to the last line, calculate the real return, and avoid taking on extra commitments on impulse.', 'Lee las condiciones hasta la última línea, calcula el beneficio real y no asumas compromisos extra por emoción.'],

  ['Качество важнее размаха', 'Quality matters more than scale', 'La calidad importa más que el tamaño'],
  ['Желание ускориться может привести к лишним расходам или распылению сразу на пять дел. Гораздо выгоднее укрепить то, что уже приносит доход и удовольствие.', 'The urge to speed up can lead to unnecessary spending or spreading yourself across five things at once. It pays much better to strengthen what already brings income and satisfaction.', 'Las ganas de acelerar pueden llevarte a gastos de más o a dispersarte en cinco cosas a la vez. Conviene mucho más fortalecer lo que ya te da ingresos y satisfacción.'],
  ['Что лучше делать: перед любым новым вложением проверь запас прочности и откажись от авантюрных предложений.', 'What to do: check your safety cushion before any new investment and walk away from risky pitches.', 'Qué hacer: revisa tu colchón de seguridad antes de cualquier nueva inversión y descarta propuestas arriesgadas.'],
  ['Перед любым новым вложением проверь запас прочности и откажись от авантюрных предложений.', 'Check your safety cushion before any new investment and walk away from risky pitches.', 'Revisa tu colchón de seguridad antes de cualquier nueva inversión y descarta propuestas arriesgadas.'],

  ['Трезвый взгляд сбережёт и время, и деньги', 'A clear head saves both time and money', 'La mirada fría te ahorra tiempo y dinero'],
  ['Месяц учит отличать настоящую возможность от пустого шума. Спокойная осмотрительность сейчас убережёт от невыгодных сделок и освободит место для действительно стоящего дела.', 'This month teaches you to tell a real opportunity from empty hype. Calm discernment protects you from bad deals and frees up space for something genuinely worthwhile.', 'Este mes te enseña a distinguir una oportunidad real del ruido vacío. La prudencia tranquila te evita malos tratos y deja espacio para lo que de verdad merece la pena.'],
  ['Что лучше делать: сверяй планы с реальными сроками и не подписывай серьёзные бумаги в спешке.', 'What to do: check your plans against realistic timelines and never sign serious papers in a hurry.', 'Qué hacer: contrasta tus planes con plazos reales y no firmes documentos serios con prisa.'],
  ['Сверяй планы с реальными сроками и не подписывай серьёзные бумаги в спешке.', 'Check your plans against realistic timelines and never sign serious papers in a hurry.', 'Contrasta tus planes con plazos reales y no firmes documentos serios con prisa.'],

  ['Без лишних обещаний и перегруза', 'Skip overpromising and overload', 'Sin promesas de más ni sobrecarga'],
  ['Оптимизма много, но в сутках всё те же 24 часа. Если трезво оценишь свой график и бюджет, пройдёшь месяц спокойно и даже выйдешь в хороший плюс.', 'Optimism runs high, yet every day still has only 24 hours. If you size up your schedule and budget realistically, you will glide through the month calmly and come out nicely ahead.', 'Sobra optimismo, pero el día sigue teniendo 24 horas. Si mides con realismo tu agenda y tu presupuesto, pasarás el mes con calma e incluso saldrás ganando.'],
  ['Что лучше делать: оставь в фокусе 1-2 самых прибыльных или важных направления, а остальное поставь на паузу.', 'What to do: keep 1 or 2 of your most rewarding or important priorities in focus and pause the rest.', 'Qué hacer: concéntrate en 1 o 2 frentes más rentables o importantes y pon el resto en pausa.'],
  ['Оставь в фокусе 1-2 самых прибыльных или важных направления, а остальное поставь на паузу.', 'Keep 1 or 2 of your most rewarding or important priorities in focus and pause the rest.', 'Concéntrate en 1 o 2 frentes más rentables o importantes y pon el resto en pausa.'],

  // =========================================================================
  // 7. lib/canvasApp/realData.ts - Year Ahead Monthly Templates (Saturn)
  // =========================================================================
  ['Надёжный фундамент на долгие годы', 'A solid foundation for years to come', 'Una base firme para muchos años'],
  ['Спокойный, взрослый месяц для системной работы, порядка в деньгах, документов и серьёзных договорённостей. Всё, что выстроишь сейчас без суеты, станет твоей крепкой опорой надолго.', 'A steady, grounded month for structured work, tidy finances, paperwork, and serious commitments. Everything you build calmly now will support you for a long time to come.', 'Un mes sereno y maduro para el trabajo metódico, poner orden en el dinero, papeles y acuerdos serios. Todo lo que construyas ahora sin apuro será un apoyo duradero.'],
  ['Что лучше делать: приводи в порядок финансы, договоры и рабочие процессы - чёткая система сразу даст уверенность и рост.', 'What to do: organize your finances, contracts, and workflows; a clear system immediately brings confidence and growth.', 'Qué hacer: ordena tus finanzas, contratos y procesos de trabajo; un sistema claro te dará seguridad y avance de inmediato.'],
  ['Приводи в порядок финансы, договоры и рабочие процессы - чёткая система сразу даст уверенность и рост.', 'Organize your finances, contracts, and workflows; a clear system immediately brings confidence and growth.', 'Ordena tus finanzas, contratos y procesos de trabajo; un sistema claro te dará seguridad y avance de inmediato.'],

  ['Заслуженный результат за терпение', 'Well-earned rewards for your patience', 'Resultado merecido por tu paciencia'],
  ['Твои прошлые усилия наконец приносят твёрдую, ощутимую отдачу. В работе и отношениях сейчас особенно ценят надёжность, верность слову и спокойный зрелый взгляд.', 'Your past efforts finally deliver a solid, tangible return. Both at work and in relationships, people especially value dependability, keeping your word, and a calm, mature outlook.', 'Tus esfuerzos pasados por fin dan un fruto sólido y visible. En el trabajo y en las relaciones valoran mucho tu fiabilidad, cumplir tu palabra y tu mirada serena y madura.'],
  ['Что лучше делать: закрепляй достигнутое, переводи удачные привычки в постоянный режим и договаривайся о долгосрочных условиях.', 'What to do: lock in your progress, turn winning habits into a steady routine, and agree on long-term terms.', 'Qué hacer: consolida lo logrado, convierte tus buenos hábitos en rutina fija y pacta condiciones a largo plazo.'],
  ['Закрепляй достигнутое, переводи удачные привычки в постоянный режим и договаривайся о долгосрочных условиях.', 'Lock in your progress, turn winning habits into a steady routine, and agree on long-term terms.', 'Consolida lo logrado, convierte tus buenos hábitos en rutina fija y pacta condiciones a largo plazo.'],

  ['Ясный порядок и уверенный рост', 'Clear order and steady growth', 'Orden claro y crecimiento seguro'],
  ['Лишний шум уходит, и становится отлично видно, куда двигаться дальше. Удачное время для крупных обдуманных покупок, недвижимости, обучения профессии и укрепления статуса.', 'Extra noise fades away, making it crystal clear where to head next. A strong window for well-thought-out major purchases, real estate, career training, and raising your standing.', 'El ruido sobrante se disipa y ves con claridad hacia dónde seguir. Buen momento para compras grandes bien pensadas, vivienda, formación profesional y afianzar tu posición.'],
  ['Что лучше делать: планируй на полгода-год вперёд и спокойно доводи начатые проекты до высокого качества.', 'What to do: plan 6 to 12 months ahead and calmly bring ongoing projects up to a high standard.', 'Qué hacer: planifica a seis o doce meses vista y lleva tus proyectos en marcha a un alto nivel de calidad.'],
  ['Планируй на полгода-год вперёд и спокойно доводи начатые проекты до высокого качества.', 'Plan 6 to 12 months ahead and calmly bring ongoing projects up to a high standard.', 'Planifica a seis o doce meses vista y lleva tus proyectos en marcha a un alto nivel de calidad.'],

  ['Крепкая почва в делах и деньгах', 'Firm ground in work and money', 'Terreno firme en el trabajo y el dinero'],
  ['Месяц без резких скачков, зато с очень приятным чувством контроля над своей жизнью. Легко выстроить понятный график, закрыть старые обязательства и выйти на стабильный плюс.', 'A month without sharp swings, bringing a reassuring sense of control over your life. It is easy to build a clear schedule, close old obligations, and settle into steady gains.', 'Un mes sin sobresaltos y con una grata sensación de control sobre tu vida. Te resulta fácil armar una agenda clara, cerrar pendientes antiguos y mantener un saldo estable a favor.'],
  ['Что лучше делать: держи данное слово, проверяй цифры и укрепляй связи с проверенными людьми.', 'What to do: keep your promises, verify the numbers, and strengthen ties with trusted people.', 'Qué hacer: cumple tu palabra, revisa los números y fortalece tus lazos con personas de confianza.'],
  ['Держи данное слово, проверяй цифры и укрепляй связи с проверенными людьми.', 'Keep your promises, verify the numbers, and strengthen ties with trusted people.', 'Cumple tu palabra, revisa los números y fortalece tus lazos con personas de confianza.'],

  ['Неспешный темп - время доводить до ума', 'A slower pace: time to polish what you started', 'Ritmo pausado: tiempo de rematar bien'],
  ['Часть дел может тянуться дольше обычного, а требования на работе или в семье чуть вырастут. Не воспринимай паузы как провал: сейчас важно доделать начатое качественно, без халтуры.', 'Some tasks may take longer than usual while expectations at work or home tick up. Do not treat pauses as failure: right now what matters is finishing cleanly with no shortcuts.', 'Algunas tareas pueden alargarse más de lo normal mientras suben las exigencias en el trabajo o en casa. No veas las pausas como fracaso: ahora importa terminar bien y sin atajos.'],
  ['Что лучше делать: иди шаг за шагом, спокойно закрывай обязательные задачи и не кори себя за невысокую скорость.', 'What to do: go step by step, calmly check off essential tasks, and do not beat yourself up over a slower pace.', 'Qué hacer: avanza paso a paso, cierra con calma las tareas obligatorias y no te exijas ir más rápido de lo posible.'],
  ['Иди шаг за шагом, спокойно закрывай обязательные задачи и не кори себя за невысокую скорость.', 'Go step by step, calmly check off essential tasks, and do not beat yourself up over a slower pace.', 'Avanza paso a paso, cierra con calma las tareas obligatorias y no te exijas ir más rápido de lo posible.'],

  ['Наводим порядок в слабых местах', 'Tidying up the weak spots', 'Poniendo orden en los puntos débiles'],
  ['Месяц аккуратно подсвечивает, где просел график, сон или бюджет, чтобы ты спокойно это починил. Если не сдаваться на полпути, к концу месяца почувствуешь заметное облегчение.', 'This month gently highlights where your schedule, sleep, or budget has slipped so you can calmly fix it. Keep going past the midpoint and you will feel genuine relief by month end.', 'Este mes señala con cuidado dónde flojearon tu horario, tu sueño o tu presupuesto para que puedas arreglarlo con calma. Si no abandonas a mitad, al cerrar el mes sentirás un gran alivio.'],
  ['Что лучше делать: соблюдай простой режим отдыха, не откладывай бумаги и платежи на последний день и убери лишнюю нагрузку.', 'What to do: keep a simple rest routine, stop leaving bills and paperwork to the last day, and trim unnecessary load.', 'Qué hacer: mantén una rutina sencilla de descanso, no dejes papeles ni pagos para el último día y quita carga innecesaria.'],
  ['Соблюдай простой режим отдыха, не откладывай бумаги и платежи на последний день и убери лишнюю нагрузку.', 'Keep a simple rest routine, stop leaving bills and paperwork to the last day, and trim unnecessary load.', 'Mantén una rutina sencilla de descanso, no dejes papeles ni pagos para el último día y quita carga innecesaria.'],

  ['Терпение окупится сильнее спешки', 'Patience pays off more than speed', 'La paciencia rinde más que la prisa'],
  ['Быстрых побед сейчас меньше, зато любые вдумчивые шаги работают на будущее. Спокойная выдержка поможет обойти задержки без нервов и лишних потерь.', 'Quick wins are rarer right now, yet every thoughtful move builds toward your future. Calm poise helps you navigate delays without stress or needless losses.', 'Ahora hay menos victorias rápidas, pero cada paso pensado trabaja para tu futuro. La calma firme te ayudará a sortear retrasos sin desgaste ni pérdidas innecesarias.'],
  ['Что лучше делать: не ломай старое сгоряча, опирайся на проверенные факты и давай проектам достаточно времени созреть.', 'What to do: do not tear down what works in frustration, rely on verified facts, and give projects time to mature.', 'Qué hacer: no rompas lo que ya existe por impulso, apóyate en hechos comprobados y da tiempo a tus proyectos para madurar.'],
  ['Не ломай старое сгоряча, опирайся на проверенные факты и давай проектам достаточно времени созреть.', 'Do not tear down what works in frustration, rely on verified facts, and give projects time to mature.', 'No rompas lo que ya existe por impulso, apóyate en hechos comprobados y da tiempo a tus proyectos para madurar.'],

  ['Убираем лишнее, оставляем главное', 'Trim the excess, keep what counts', 'Quitar lo que sobra y dejar lo esencial'],
  ['Внешние ограничения заставляют быть разборчивее и не тратить силы на пустое. Отличный момент разгрузить расписание и сосредоточиться только на самом важном.', 'Outside limits push you to be more selective and stop spending energy on empty busywork. A great moment to lighten your schedule and focus strictly on what matters most.', 'Los límites externos te invitan a ser más selectivo y dejar de gastar energía en lo vacío. Buen momento para despejar tu agenda y enfocarte solo en lo verdaderamente importante.'],
  ['Что лучше делать: сократи список обязательных дел, следи за здоровьем и не бери на себя чужую ответственность.', 'What to do: shorten your must-do list, watch your health, and stop picking up other people responsibilities.', 'Qué hacer: acorta tu lista de obligaciones, cuida tu salud y no cargues con responsabilidades ajenas.'],
  ['Сократи список обязательных дел, следи за здоровьем и не бери на себя чужую ответственность.', 'Shorten your must-do list, watch your health, and stop picking up other people responsibilities.', 'Acorta tu lista de obligaciones, cuida tu salud y no cargues con responsabilidades ajenas.'],

  // =========================================================================
  // 8. lib/canvasApp/realData.ts - Year Ahead Calm Month Fallbacks
  // =========================================================================
  ['Спокойный месяц для себя и близких', 'A calm month for yourself and loved ones', 'Un mes tranquilo para ti y los tuyos'],
  ['Без резких встрясок и чужого давления: можно спокойно выдохнуть, подтянуть здоровье, побыть со своими и в комфортном темпе разобрать то, на что раньше не хватало времени.', 'No sudden jolts or outside pressure: you can exhale, look after your health, spend time with loved ones, and catch up at a comfortable pace on things you had no time for before.', 'Sin sobresaltos ni presiones externas: puedes respirar hondo, cuidar tu salud, disfrutar de los tuyos y ponerte al día a buen ritmo con lo que antes no te daba tiempo.'],
  ['Что лучше делать: восстанови силы, проведи больше времени с близкими и спокойно подготовь почву для следующих активных месяцев.', 'What to do: recharge your batteries, spend more time with loved ones, and quietly lay the groundwork for busier months ahead.', 'Qué hacer: recupera fuerzas, pasa más tiempo con tu gente y prepara con calma el terreno para los próximos meses activos.'],
  ['Восстанови силы, проведи больше времени с близкими и спокойно подготовь почву для следующих активных месяцев.', 'Recharge your batteries, spend more time with loved ones, and quietly lay the groundwork for busier months ahead.', 'Recupera fuerzas, pasa más tiempo con tu gente y prepara con calma el terreno para los próximos meses activos.'],

  ['Ровный месяц, где всё в твоих руках', 'An even month where everything is in your hands', 'Un mes estable donde todo está en tus manos'],
  ['Внешний фон мягкий и предсказуемый - ничего со стороны не мешает и не торопит. Отличное время для отдыха, учёбы, приятных поездок и жизни в собственном темпе.', 'The outside backdrop is gentle and predictable, with nothing getting in your way or rushing you. A great time for rest, learning, pleasant trips, and living at your own pace.', 'El panorama externo es suave y predecible: nada interfiere ni te apura. Estupendo momento para descansar, estudiar, hacer viajes agradables y vivir a tu propio ritmo.'],
  ['Что лучше делать: не придумывай себе искусственную гонку - выбирай дела и людей, с которыми тебе действительно хорошо.', 'What to do: do not invent an unnecessary rush; choose activities and people that genuinely make you feel good.', 'Qué hacer: no te inventes prisas artificiales; elige planes y personas con las que de verdad te sientas bien.'],
  ['Не придумывай себе искусственную гонку - выбирай дела и людей, с которыми тебе действительно хорошо.', 'Do not invent an unnecessary rush; choose activities and people that genuinely make you feel good.', 'No te inventes prisas artificiales; elige planes y personas con las que de verdad te sientas bien.'],

  ['Тихая передышка и ясная голова', 'A quiet breather and a clear mind', 'Un respiro tranquilo y mente clara'],
  ['Месяц даёт редкую паузу между насыщенными этапами: легко спокойно обдумать планы, навести уют вокруг себя и набраться свежего вдохновения.', 'This month offers a welcome pause between busy stretches: it is easy to think through plans calmly, make your space cozy, and gather fresh inspiration.', 'Este mes regala una pausa valiosa entre etapas intensas: cuesta poco pensar tus planes con calma, crear bienestar a tu alrededor y llenarte de nueva inspiración.'],
  ['Что лучше делать: займись здоровьем, режимом сна и тем хобби или обучением, которое давно откладывал.', 'What to do: focus on your health, sleep routine, and that hobby or course you have been putting off.', 'Qué hacer: cuida tu salud, tu horario de sueño y retoma ese pasatiempo o aprendizaje que llevabas tiempo posponiendo.'],
  ['Займись здоровьем, режимом сна и тем хобби или обучением, которое давно откладывал.', 'Focus on your health, sleep routine, and that hobby or course you have been putting off.', 'Cuida tu salud, tu horario de sueño y retoma ese pasatiempo o aprendizaje que llevabas tiempo posponiendo.'],

  ['Свободный ритм без лишних преград', 'An open rhythm with few obstacles', 'Ritmo libre y sin trabas innecesarias'],
  ['События идут плавно и без неожиданных перекосов, поэтому настроение и результат месяца напрямую зависят от твоих собственных решений.', 'Events unfold smoothly with no sudden twists, so your mood and results this month depend directly on your own choices.', 'Los hechos avanzan con suavidad y sin giros inesperados, así que tu ánimo y los resultados del mes dependen directamente de tus decisiones.'],
  ['Что лучше делать: строй планы так, как удобно именно тебе, и используй спокойное время для вдумчивой подготовки важных шагов.', 'What to do: shape your plans to suit yourself and use this quiet window to prepare major steps thoughtfully.', 'Qué hacer: organiza tus planes a tu medida y aprovecha esta etapa serena para preparar bien tus próximos pasos clave.'],
  ['Строй планы так, как удобно именно тебе, и используй спокойное время для вдумчивой подготовки важных шагов.', 'Shape your plans to suit yourself and use this quiet window to prepare major steps thoughtfully.', 'Organiza tus planes a tu medida y aprovecha esta etapa serena para preparar bien tus próximos pasos clave.'],

  // =========================================================================
  // 9. components/canvasApp/PersonalPeriods.tsx (all 25 keys)
  // =========================================================================
  ['Запас сил', 'Energy', 'Energía'],
  ['Чем выше линия, тем теплее и легче идут дела в любви, встречах и отношениях с близкими.', 'The higher the line, the warmer and easier things go in love, dates, and close relationships.', 'Cuanto más alta la línea, más cálido y fluido va todo en el amor, las citas y las relaciones cercanas.'],
  ['Чем выше линия, тем удачнее дни для денег: проще заработать, выгодно договориться или получить приятный плюс. На спаде лучше придержать кошелёк.', 'The higher the line, the better the days for money: easier to earn, agree on good terms, or see a welcome boost. On dips, hold off on spending.', 'Cuanto más alta la línea, mejores días para el dinero: más fácil ganar, negociar bien o recibir un buen extra. En los bajones, mejor cuidar el gasto.'],
  ['Чем выше линия, тем проще сосредоточиться, сдвинуть важные дела и получить результат.', 'The higher the line, the easier it is to focus, move important tasks forward, and see results.', 'Cuanto más alta la línea, más fácil es concentrarte, avanzar con lo importante y ver resultados.'],
  ['Чем выше линия, тем больше у тебя сил и бодрости. На спаде не загоняй себя и оставляй время на отдых.', 'The higher the line, the more energy and drive you have. On dips, do not push too hard and leave time to rest.', 'Cuanto más alta la línea, más energía y vitalidad tienes. En los bajones, no te fuerces y deja espacio para descansar.'],
  ['Чем выше линия, тем легче тебя понимают, проще знакомиться, мириться и договариваться.', 'The higher the line, the easier people understand you and the smoother it is to meet, make peace, and agree.', 'Cuanto más alta la línea, mejor te entienden y más fácil resulta conocer gente, reconciliarte y llegar a acuerdos.'],
  ['Чтобы посчитать прогноз, нужна твоя натальная карта.', 'Your birth chart is needed to calculate this forecast.', 'Necesitamos tu carta natal para calcular este pronóstico.'],
  ['Не удалось проверить доступ. Войди в NEBO заново.', 'Could not verify access. Please sign in to NEBO again.', 'No pudimos comprobar tu acceso. Vuelve a entrar en NEBO.'],
  ['Пояснения пока не готовы. Цвета уже посчитаны по твоей карте.', 'Notes are not ready yet. Day colors are already calculated from your chart.', 'Las notas aún no están listas. Los colores ya están calculados con tu carta.'],
  ['Не удалось дождаться ответа. Открой раздел чуть позже.', 'No response yet. Try opening this section a little later.', 'No hubo respuesta a tiempo. Abre esta sección un poco más tarde.'],
  ['Связь прервалась. Пробуем ещё раз.', 'Connection dropped. Trying again.', 'Se cortó la conexión. Intentando de nuevo.'],
  ['Сервер не ответил. Открой раздел чуть позже.', 'The server did not respond. Please try again later.', 'El servidor no respondió. Vuelve a intentarlo más tarde.'],
  ['Готовим обзор следующей недели…', 'Preparing next week’s overview...', 'Preparando el resumen de la próxima semana...'],
  ['Смотрим, как пройдёт неделя…', 'Looking at how your week unfolds...', 'Viendo cómo irá tu semana...'],
  ['Считаем аспекты на весь месяц…', 'Calculating aspects for the whole month...', 'Calculando aspectos para todo el mes...'],
  ['Твоя следующая неделя · с', 'Your next week ·', 'Tu próxima semana · del'],
  ['сложнее', 'heavier', 'más intenso'],
  ['На этой неделе все семь дней примерно одинаковы.', 'All seven days feel fairly even this week.', 'Esta semana los siete días se sienten bastante parejos.'],
  ['. Заметнее всего', '. Strongest on', '. Más notable el'],
  ['До точного аспекта', 'Orb to exact aspect:', 'Orbe al aspecto exacto:'],
  ['Нажми на дату, чтобы узнать, почему у неё такой цвет.', 'Tap any date to see why it has that color.', 'Toca cualquier fecha para saber por qué tiene ese color.'],
  ['У смешанного дня есть и плюсы, и сложности. В спокойный день ничего особенно не выделяется.', 'A mixed day brings both upsides and friction. On a calm day nothing stands out strongly.', 'Un día mixto trae tanto ventajas como roces. En un día tranquilo nada destaca en exceso.'],
  ['Для этого месяца нет сохранённых пояснений.', 'No saved notes for this month.', 'No hay notas guardadas para este mes.'],
  ['Готовим пояснения на весь месяц…', 'Preparing notes for the whole month...', 'Preparando notas para todo el mes...'],
  ['В этот день нет достаточно точных аспектов к твоей карте.', 'There are no close aspects to your chart on this day.', 'Este día no hay aspectos exactos destacados con tu carta.'],

  // =========================================================================
  // 10. components/canvasApp/TarotFreeTable.tsx (all 88 keys + aria template)
  // =========================================================================
  ['Изумруд', 'Emerald', 'Esmeralda'],
  ['Бордо', 'Burgundy', 'Burdeos'],
  ['Лён', 'Linen', 'Lino'],
  ['Звёздная', 'Starry', 'Estrellada'],
  ['Обсидиан', 'Obsidian', 'Obsidiana'],
  ['Свободно', 'Free', 'Libre'],
  ['Колода из 78 карт перетасована', '78-card deck shuffled', 'Baraja de 78 cartas barajada'],
  ['Срезку делают до снятия первой карты', 'Cut the deck before drawing the first card', 'Corta la baraja antes de sacar la primera carta'],
  ['Все 78 карт уже на столе', 'All 78 cards are already on the table', 'Las 78 cartas ya están sobre la mesa'],
  ['Все карты уже открыты', 'All cards are already revealed', 'Todas las cartas ya están descubiertas'],
  ['Вытяни карты из веера сверху', 'Draw cards from the deck above', 'Saca cartas de la baraja de arriba'],
  ['Карта вернулась в колоду', 'Card returned to the deck', 'Carta devuelta a la baraja'],
  ['Последняя карта вернулась в колоду', 'Last card returned to the deck', 'Última carta devuelta a la baraja'],
  ['Выложи хотя бы одну карту на стол', 'Place at least one card on the table', 'Coloca al menos una carta sobre la mesa'],
  ['Расклад загружен на стол', 'Spread loaded onto the table', 'Tirada cargada en la mesa'],
  ['Сначала выложи карты на стол', 'Place cards on the table first', 'Primero coloca cartas sobre la mesa'],
  ['NEBO · СВОБОДНАЯ КОЛОДА ТАРО 78 КАРТ', 'NEBO · FREE 78-CARD TAROT TABLE', 'NEBO · MESA LIBRE DE TAROT 78 CARTAS'],
  ['Мой расклад Таро в NEBO', 'My NEBO Tarot spread', 'Mi tirada de Tarot en NEBO'],
  ['Снимок стола отправлен', 'Table snapshot shared', 'Foto de la mesa compartida'],
  ['Снимок стола сохранён в PNG', 'Table snapshot saved as PNG', 'Foto de la mesa guardada en PNG'],
  ['Не удалось сохранить снимок', 'Could not save snapshot', 'No se pudo guardar la foto'],
  ['Сначала напиши свой вопрос сверху - так Астролог-Таролог даст точный разбор', 'Write your question at the top first so the Tarot Astrologer can give a precise reading', 'Escribe primero tu pregunta arriba para que el Astrólogo-Tarotista haga una lectura precisa'],
  ['Сначала переверни хотя бы 1 карту', 'Flip at least 1 card first', 'Voltea primero al menos 1 carta'],
  ['Дно колоды (скрытый фон)', 'Bottom of the deck (hidden backdrop)', 'Fondo de la baraja (contexto oculto)'],
  ['Астролог-Таролог сейчас занят - попробуй через минуту', 'The Tarot Astrologer is busy right now. Try again in a minute.', 'El Astrólogo-Tarotista está ocupado ahora. Inténtalo en un minuto.'],
  ['Нет связи с сервером', 'No connection to the server', 'Sin conexión con el servidor'],
  ['Не удалось скопировать', 'Could not copy', 'No se pudo copiar'],
  ['Свободная колода Таро 78 карт', 'Free 78-card Tarot table', 'Mesa libre de Tarot de 78 cartas'],
  ['Настройки стола, сукна и рубашек', 'Table, cloth, and card back settings', 'Ajustes de mesa, tapete y reversos'],
  ['Снять или перетащить верхнюю карту из стопки', 'Draw or drag the top card from the stack', 'Sacar o arrastrar la carta superior del mazo'],
  ['Тап - выложить, зажми - перетащи сам', 'Tap to deal, hold to drag', 'Toca para sacar, mantén para arrastrar'],
  ['Вытянуть или перетащить карту {0} из {1}', 'Draw or drag card {0} of {1}', 'Sacar o arrastrar la carta {0} de {1}'],
  ['Снимай карты со стопки или из веера', 'Draw cards from the stack or fan', 'Saca cartas del mazo o del abanico'],
  ['Двигай карты пальцем по столу, тап - переворот. Схемы раскладов в меню сверху.', 'Drag cards freely across the table, tap to flip. Spread layouts are in the top menu.', 'Mueve las cartas por la mesa y tócalas para girarlas. Los esquemas de tirada están en el menú superior.'],
  ['перев.', 'rev.', 'inv.'],
  ['Дно колоды · скрытый фон', 'Bottom of the deck · hidden context', 'Fondo de la baraja · contexto oculto'],
  ['(перев.)', '(rev.)', '(inv.)'],
  ['Закрыть дно колоды', 'Close bottom card', 'Cerrar carta del fondo'],
  ['Карта ещё не открыта. Можешь перевернуть её сейчас или вернуть обратно в колоду.', 'This card is still face down. Flip it now or return it to the deck.', 'Esta carta aún está boca abajo. Puedes girarla ahora o devolverla a la baraja.'],
  ['Открыть карту на весь экран', 'Open card full screen', 'Abrir carta en pantalla completa'],
  ['Увеличить карту на весь экран', 'Enlarge card to full screen', 'Ampliar carta a pantalla completa'],
  ['· перевёрнутая', '· reversed', '· invertida'],
  ['Прямо', 'Upright', 'Derecha'],
  ['Перевернуть', 'Reverse', 'Invertir'],
  ['Развернуть панель ▴', 'Expand panel ▴', 'Expandir panel ▴'],
  ['Скрыть дно', 'Hide bottom', 'Ocultar fondo'],
  ['Карта со дна', 'Bottom card', 'Carta del fondo'],
  ['Ещё ▴', 'More ▴', 'Más ▴'],
  ['Ещё ▾', 'More ▾', 'Más ▾'],
  ['Выложи и переверни хотя бы 1 карту', 'Place and flip at least 1 card', 'Coloca y voltea al menos 1 carta'],
  ['Проверка честности · SHA-256 ▾', 'Fairness proof · SHA-256 ▾', 'Verificación justa · SHA-256 ▾'],
  ['На столе появятся пронумерованные слоты с подсказками по каждой позиции - карты сами магнитятся в контур.', 'Numbered slots with position tips appear on the table and cards snap right into place.', 'Aparecerán posiciones numeradas con consejos sobre la mesa y las cartas se ajustan solas.'],
  ['Учебник и справочник раскладов NEBO - как задавать вопросы, читать сочетания и работать с колодой руками.', 'NEBO practical tarot handbook: how to ask questions, read card combinations, and work with the deck by hand.', 'Guía práctica de tarot de NEBO: cómo hacer preguntas, leer combinaciones y trabajar con la baraja.'],
  ['Текущая схема:', 'Current layout:', 'Esquema actual:'],
  ['Открой NEBO Premium, чтобы получить доступ ко всем главам Книги Таро и 6 профи-схемам раскладов.', 'Unlock NEBO Premium for all chapters of the Tarot Book and 6 pro spread layouts.', 'Abre NEBO Premium para acceder a todos los capítulos del Libro de Tarot y a 6 esquemas avanzados.'],
  ['Закрыть настройки', 'Close settings', 'Cerrar ajustes'],
  ['Размер карт', 'Card size', 'Tamaño de cartas'],
  ['Масштаб на столе', 'Scale on the table', 'Escala en la mesa'],
  ['Обычно', 'Regular', 'Normal'],
  ['Крупно', 'Large', 'Grande'],
  ['Перевёрнутые карты', 'Reversed cards', 'Cartas invertidas'],
  ['Добавлять перевёрнутые при тасовке', 'Include reversed cards when shuffling', 'Incluir cartas invertidas al barajar'],
  ['Тактильный отклик', 'Haptic feedback', 'Respuesta táctil'],
  ['Мягкая вибрация при перевороте', 'Soft vibration when flipping', 'Vibración suave al voltear'],
  ['Шелест карт', 'Card sound', 'Sonido de cartas'],
  ['Тихий звук бумаги', 'Quiet paper rustle', 'Sonido suave de papel'],
  ['Чистый стол', 'Clean table', 'Mesa limpia'],
  ['Свернуть все панели в одну полоску', 'Collapse all controls into one bar', 'Ocultar los paneles en una barra'],
  ['Стол', 'Table cloth', 'Tapete'],
  ['Рубашка колоды', 'Card back', 'Reverso de la baraja'],
  ['Выложи карты из веера и переверни их тапом - здесь сразу появятся Квинтэссенция, баланс стихий и кнопка разбора от Астролога-Таролога NEBO.', 'Deal cards from the deck and tap to flip them. Quintessence, elemental balance, and the NEBO Tarot Astrologer reading button will appear here.', 'Saca cartas y tócalas para girarlas. Aquí aparecerán la Quintaesencia, el equilibrio de elementos y el botón de lectura del Astrólogo-Tarotista NEBO.'],
  ['ИИ-разбор стола входит в NEBO Premium (15 разборов в месяц)', 'AI table readings are included in NEBO Premium (15 per month)', 'La lectura con IA está incluida en NEBO Premium (15 al mes)'],
  ['Сейчас читаем только по выпавшим картам. Если составить свою натальную карту и возвращаться к раскладам, со временем Астролог-Таролог NEBO запомнит твой контекст и будет разбирать ситуации ещё точнее.', 'Reading from the drawn cards only. Add your birth chart and keep returning so the NEBO Tarot Astrologer remembers your context for deeper readings.', 'Por ahora leemos solo las cartas sacadas. Si creas tu carta natal y vuelves a tus tiradas, el Astrólogo-Tarotista NEBO recordará tu contexto.'],
  ['Астролог-Таролог читает стол...', 'The Tarot Astrologer is reading the table...', 'El Astrólogo-Tarotista está leyendo la mesa...'],
  ['Открыть 15 разборов в NEBO Premium', 'Unlock 15 readings in NEBO Premium', 'Desbloquear 15 lecturas en NEBO Premium'],
  ['Напиши вопрос сверху для ИИ-разбора', 'Write your question above for an AI reading', 'Escribe tu pregunta arriba para la lectura IA'],
  ['Разобрать стол с Астрологом-Тарологом NEBO', 'Read table with NEBO Tarot Astrologer', 'Leer mesa con el Astrólogo-Tarotista NEBO'],
  ['Толкование Астролога-Таролога NEBO', 'NEBO Tarot Astrologer Reading', 'Lectura del Astrólogo-Tarotista NEBO'],
  ['Уточнение для будущих разборов', 'Follow-up for future readings', 'Detalle para futuras lecturas'],
  ['Да', 'Yes', 'Sí'],
  ['Отчасти', 'Partly', 'En parte'],
  ['Запомнили для следующих раскладов', 'Saved for future spreads', 'Guardado para próximas tiradas'],
  ['Вся колода из 78 карт Таро Уэйта - Смит перетасовывается и запечатывается криптографическим кодом SHA-256 ещё до твоего первого касания - никаких подтасовок.', 'The full 78-card Waite-Smith deck is shuffled and sealed with a SHA-256 cryptographic hash before your very first touch, with zero tampering.', 'Toda la baraja de 78 cartas Waite-Smith se baraja y se sella con un código criptográfico SHA-256 antes de tu primer toque, sin manipulaciones.'],
  ['SHA-256 хэш скопирован', 'SHA-256 hash copied', 'Hash SHA-256 copiado'],
  ['Полная колода 78 карт скопирована', 'Full 78-card deck copied', 'Baraja completa de 78 cartas copiada'],
  ['Пока на столе 0 карт - печать уже зафиксирована заранее.', '0 cards on the table so far. The seal is already locked in advance.', 'Aún hay 0 cartas en la mesa. El sello ya quedó fijado de antemano.'],
  ['Сохраняй свои расклады и дописывай потом, как карты проигрались в жизни.', 'Save your spreads and add notes later on how the cards played out.', 'Guarda tus tiradas y anota después cómo se cumplieron las cartas en tu vida.'],
  ['Пока сохранённых раскладов нет. Нажми «Сохранить» внизу стола.', 'No saved spreads yet. Tap Save at the bottom of the table.', 'Aún no hay tiradas guardadas. Toca Guardar al pie de la mesa.'],
  ['Мой вывод / что сбылось...', 'My takeaway / what came true...', 'Mi conclusión / qué se cumplió...'],
];

export const CANVAS_COMPONENTS_EN_FROM_RU: Record<string, string> = Object.fromEntries(PAIRS.map(([ru, en]) => [ru, en]));
export const CANVAS_COMPONENTS_ES_FROM_RU: Record<string, string> = Object.fromEntries(PAIRS.map(([ru, , es]) => [ru, es]));
