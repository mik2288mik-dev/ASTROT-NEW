# Вход через Google по стране аккаунта Play

Для NEBO остаётся один пакет ru.tvoygoroskop.app и одна карточка Google Play.
Один AAB содержит отдельный install-time модуль google_identity.
Google Play доставляет этот модуль при установке за пределами России.
Для аккаунтов Play с регионом Россия он не доставляется. NEBO не проверяет
IP, язык, паспорт или местоположение и не скачивает модуль по запросу.
Это правило доставки при установке, а не определение страны при каждом запуске.

Когда модуль установлен (не-РФ аккаунты Google Play), экран входа и настройки
показывают только **Google + Почту** (+ Гость); кнопки VK ID и Яндекс ID скрыты.
Когда модуль отсутствует (РФ-аккаунты Google Play и RuStore), приложение не может
запустить Google Credential Manager и не показывает «Войти с Google», а показывает
привычные **VK ID + Яндекс ID + Почту** (+ Гость). Прежние сессии не меняются.
В настройках привязка требует подтверждения активного аккаунта NEBO.
Аккаунты с одинаковой почтой не объединяются автоматически.

## Настройка перед выпуском

1. В Google Cloud настроить Google Auth Platform (название NEBO, контакты,
   домены, ссылки на политику, тестовые пользователи либо публикация и
   проверка бренда по требованиям Google). Использовать отдельный OAuth
   Web Client ID для этого нативного потока.
2. В том же проекте создать Android OAuth client: пакет
   ru.tvoygoroskop.app, SHA-1 сертификата **App signing key** из Play Console
   (Тестирование и выпуск → Настройка → Целостность приложения). Не
   подставлять SHA-1 **Upload key** или сертификата RuStore, если Play
   подписывает установку другим ключом.
3. Указать один и тот же Web Client ID в переменной GOOGLE_AUTH_WEB_CLIENT_ID
   сборки Google Play и общего API. Секрет Google и браузерный redirect URI
   не нужны. Не менять NEXT_PUBLIC_DISTRIBUTION_CHANNEL сервера: один сервер
   обслуживает несколько каналов. После отдельного согласования включить
   GOOGLE_PLAY_NATIVE_AUTH_ENABLED=1. При отсутствии флага, модуля, ID или
   совпадения ID в сборке и API кнопка скрыта.
4. После отдельного согласования собрать **один** AAB командой
   npm run android:google-play:country-aware:aab. Проверить доставку на
   внутреннем треке через **свежие установки из Google Play** с аккаунтами
   Play России и другого региона. С российским аккаунтом кнопки и модуля
   быть не должно; с иностранным проверить кнопку и реальный вход, отмену,
   сохранение сессии после перезапуска, привязку без слияния данных.
   Отдельно убедиться, что RuStore не показывает Google. Прямая APK-установка
   не проверяет решение Google Play о доставке по стране.

Обычный npm run android:google-play:aab собирает версию без Google-модуля.
Разные страны в карточках магазина не означают разные production AAB.
Приложение получает одноразовый серверный вызов. Сервер проверяет подпись,
издателя, срок, audience и nonce Google ID-токена и использует Google sub.
Сведения о канале и готовности модуля в запросе не удостоверяют пользователя
и не заменяют проверки ID-токена.

Источники: [условная поставка Google Play](https://developer.android.com/guide/playcore/feature-delivery/conditional),
[страны в Production](https://support.google.com/googleplay/android-developer/answer/7550024),
[Credential Manager](https://developer.android.com/identity/sign-in/credential-manager-siwg-implementation),
[ID-токены](https://developers.google.com/identity/sign-in/android/backend-auth),
[сертификаты Play App Signing](https://support.google.com/googleplay/android-developer/answer/9842756),
[правила кнопки](https://developers.google.com/identity/branding-guidelines).
Лого и Google Sans для кнопки получены из материалов Google; лицензия шрифта
лежит вместе со шрифтом в public/assets/brand/google-sign-in.
