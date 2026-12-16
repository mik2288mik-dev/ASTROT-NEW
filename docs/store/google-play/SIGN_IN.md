# Вход через Google в NEBO для Google Play

В Google Play используется Android Credential Manager. В RuStore, Telegram и
обычном браузере этот способ не показывается. Сборка RuStore не содержит
Google Credential Manager, обработчик NEBO для Google и ресурсы его кнопки.
VK ID, Яндекс ID, почта, гостевой вход и существующие сессии работают по
прежней схеме. Привязка Google в настройках доступна только в Google Play;
аккаунты с одинаковой почтой не объединяются автоматически.

## Настройка перед выпуском

1. В Google Cloud настроить Google Auth Platform (название NEBO, контакты,
   домены, ссылки на политику, тестовые пользователи либо публикация и
   проверка бренда по требованиям Google). Использовать отдельный OAuth
   Web Client ID для этого нативного потока.
2. В том же проекте создать Android OAuth client: пакет
   ru.tvoygoroskop.app, SHA-1 сертификата **App signing key** из Play Console
   (Тестирование и выпуск → Настройка → Целостность приложения). Не
   подставлять SHA-1 **Upload key** или сертификата RuStore, если Play
   подписывает установку другим ключом. Для отдельной локальной сборки
   проверять её реальный сертификат, не подменяя боевой Play OAuth client.
3. Указать один и тот же Web Client ID в переменной GOOGLE_AUTH_WEB_CLIENT_ID
   сборки Google Play и общего API. Секрет Google и браузерный redirect URI
   для этого потока не нужны. Не менять NEXT_PUBLIC_DISTRIBUTION_CHANNEL
   сервера ради Android: один сервер обслуживает несколько каналов. На
   разрешённом сервере включить GOOGLE_PLAY_NATIVE_AUTH_ENABLED=1. При
   отсутствии флага, ID или совпадения ID в сборке и API кнопка скрыта.
4. После отдельного согласования собрать npm run android:google-play:aab.
   Проверить вход на физическом Android с Google Play Services через
   внутренний тестовый канал; установить именно сборку, подписанную Google
   Play. Проверить отмену выбора, вход в ранее связанный аккаунт,
   сохранение сессии после перезапуска, привязку к текущему аккаунту
   без слияния данных. Сверить сборку RuStore: Google отсутствует, прежние
   способы входа работают. Проверочный APK для регистрации пакета не
   предназначен для теста входа или публикации.

Приложение получает одноразовый серверный вызов. Сервер проверяет подпись,
издателя, срок, audience и nonce Google ID-токена и использует Google sub.
Сведения о канале в запросе не удостоверяют пользователя и не заменяют эти
проверки. Подтверждение фактического источника установки не входит в эту
реализацию и потребовало бы отдельного Google Play Integrity.

Источники: [Credential Manager](https://developer.android.com/identity/sign-in/credential-manager-siwg-implementation),
[проверка ID-токенов](https://developers.google.com/identity/sign-in/android/backend-auth),
[сертификаты Play App Signing](https://support.google.com/googleplay/android-developer/answer/9842756),
[правила кнопки](https://developers.google.com/identity/branding-guidelines).
Лого и Google Sans для кнопки получены из материалов Google; лицензия шрифта
лежит вместе со шрифтом в public/assets/brand/google-sign-in.
