import fs from 'node:fs';
import path from 'node:path';

const read = (name: string) => fs.readFileSync(path.resolve(__dirname, '..', name), 'utf8');

describe('Google Play country-conditional sign-in', () => {
  it('uses a same-package install-time split excluded in RU, without fusing or requesting it on demand', () => {
    const manifest = read('android/google_identity/src/main/AndroidManifest.xml');
    expect(manifest).toMatch(/<dist:install-time>[\s\S]*<dist:user-countries dist:exclude="true">\s*<dist:country dist:code="RU"\s*\/>/u);
    expect(manifest).toContain('<dist:fusing dist:include="false" />');
    expect(manifest).not.toContain('dist:on-demand');
    const base = read('android/app/build.gradle');
    const split = read('android/google_identity/build.gradle');
    expect(base).toContain("def appPackageId = 'ru.tvoygoroskop.app'");
    expect(base).toContain("if (includeGoogleIdentity) dynamicFeatures += [':google_identity']");
    expect(base).not.toContain('androidx.credentials:credentials');
    expect(split).toContain("apply plugin: 'com.android.dynamic-feature'");
    expect(split).toContain("implementation project(':app')");
    expect(split).not.toContain('applicationId');
  });

  it('only treats Google as locally available after Android reports the split and can load its handler', () => {
    const plugin = read('android/app/src/main/java/ru/tvoygoroskop/app/auth/NativeIdentityAuthPlugin.java');
    expect(plugin).toContain('.splitNames');
    expect(plugin).toContain('"google_identity".equals(name)');
    expect(plugin).toContain('|| !hasGoogleIdentitySplit()');
    expect(plugin).toContain('if (getGoogleAuthDelegate() != null)');
    expect(plugin).not.toMatch(/SplitInstallManager|startInstall\(/u);
  });

  it('builds the conditional AAB only when explicitly selected and rejects stale mobile web assets', () => {
    const release = read('scripts/android-release.mjs');
    expect(release).toContain("const conditional = target === 'google-play-conditional-aab'");
    expect(release).toContain("process.env.NEBO_PLAY_GOOGLE_IDENTITY = conditional ? '1' : '0'");
    expect(release).toContain("process.env.NEBO_PLAY_GOOGLE_IDENTITY = '0'");
    const web = read('scripts/build-mobile.mjs');
    expect(web).toContain("channel === 'google_play' && process.env.NEBO_PLAY_GOOGLE_IDENTITY === '1'");
    expect(web).toContain('googleIdentitySplit,');
    expect(read('android/app/build.gradle')).toContain('(marker.googleIdentitySplit == true) != (expectedChannel');
  });

  it('hides VK and Yandex for international Google Play accounts and hides Google for RU accounts', () => {
    const authService = read('services/accountAuthService.ts');
    expect(authService).toContain('export async function getInstalledPlayRegionMode()');
    expect(authService).toContain('vk: isPlayInternational ? false');
    expect(authService).toContain('yandex: isPlayInternational ? false');

    const logic = read('lib/canvasApp/canvasLogic.js');
    expect(logic).toContain('showRuProviders: !s.playInternationalAuth');
    expect(logic).toContain('showIntlProviders: !!s.playInternationalAuth');

    const tpl = read('lib/canvasApp/template.json');
    expect(tpl).toContain('{{ auth.showRuProviders }}');
    expect(tpl).toContain('{{ auth.showIntlProviders }}');

    const settings = read('views/Settings.tsx');
    expect(settings).toContain('!authCapabilities?.google');
    expect(settings).toContain('GoogleSignInButton');
  });
});
