// @ts-nocheck
// Generated from the canvas source.
import { DCLogic } from './runtime';
import { buildDayCardProof, dealTarotFan, getTarotSpreadDef, resolveTarotSpread, sha256Hex, TAROT_CARDS, TAROT_DECK_DETAILS, TAROT_DECK_LABEL, TAROT_EXAMPLE, TAROT_SPREAD_DEFS, tarotCardLabel } from '../tarot';
import { buildDayRuneProof, dayRuneTrio, dealRuneBag, getRuneSpreadDef, resolveRuneSpread, RUNE_BAG_DETAILS, RUNE_BAG_LABEL, RUNE_SPREAD_DEFS } from '../runes';
import { getRuneDayTheme, getTarotDayTheme } from '../oracleThemes';
import { CHINESE_ELEMENT_DETAIL, CHINESE_PROFILES } from '../chineseHoroscope';
import { getPythCellReading, NUM_BDAY_RICH, NUM_DAY_RICH, NUM_PERS_RICH, NUM_SOUL_RICH } from '../numerologyRich';
import { computeNameCompatibility } from '../nameCompatibility';
import { shareNeboCard } from './shareCard';
const ASSETS = {"000d03a30ecd3c74c473e32bbb578331":"/canvas-assets/000d03a30ecd3c74c473e32bbb578331.webp","006c1fa652749baadb8b6e3bd2b57059":"/canvas-assets/006c1fa652749baadb8b6e3bd2b57059.webp","00e69f35809b61b378fdd1003377d47c":"/canvas-assets/00e69f35809b61b378fdd1003377d47c.webp","013b6cdec6e3f9baefe553430392c7ce":"/canvas-assets/013b6cdec6e3f9baefe553430392c7ce.webp","020590af5ebff9682ffe0d1dafb30b46":"/canvas-assets/020590af5ebff9682ffe0d1dafb30b46.webp","0222f040e80762260b3c38db3a8f1983":"/canvas-assets/0222f040e80762260b3c38db3a8f1983.jpg","034ffac0e0189d830617b9b3026c92bc":"/canvas-assets/034ffac0e0189d830617b9b3026c92bc.webp","03b233257516734f4332a6c7d274a424":"/canvas-assets/03b233257516734f4332a6c7d274a424.webp","03d9e1dfa8f2dce9e2dd8877b4be1bf6":"/canvas-assets/03d9e1dfa8f2dce9e2dd8877b4be1bf6.webp","043d5857c4eefecddeac1cf01d633d91":"/canvas-assets/043d5857c4eefecddeac1cf01d633d91.mp4","05736d3ab587c8312dec2f7797d1caa4":"/canvas-assets/05736d3ab587c8312dec2f7797d1caa4.webp","067d4640a6e0e19f4fb991055e628c4a":"/canvas-assets/067d4640a6e0e19f4fb991055e628c4a.svg","06e51b8f056ff91f77037cbffdf43766":"/canvas-assets/06e51b8f056ff91f77037cbffdf43766.svg","073389baf9369fe5f991ab71332ef905":"/canvas-assets/073389baf9369fe5f991ab71332ef905.mp4","07976a8ad814b7130e9c1c081d39d8b8":"/canvas-assets/07976a8ad814b7130e9c1c081d39d8b8.webp","0a83adb162a9e56298c78ecab8ebde07":"/canvas-assets/0a83adb162a9e56298c78ecab8ebde07.webp","0be71886db56001e819931122fb844df":"/canvas-assets/0be71886db56001e819931122fb844df.webp","0c8cfe5da7c6bb315fd1213e282d5766":"/canvas-assets/0c8cfe5da7c6bb315fd1213e282d5766.webp","0ca76138cac396d873dbf544c1784182":"/canvas-assets/0ca76138cac396d873dbf544c1784182.webp","0d3b84cfbf0772be149f3f9598e7e5d2":"/canvas-assets/0d3b84cfbf0772be149f3f9598e7e5d2.webm","0d71562432ed68219bb6a09f085ca208":"/canvas-assets/0d71562432ed68219bb6a09f085ca208.webp","0eef756e6707d830725a3fbf37709615":"/canvas-assets/0eef756e6707d830725a3fbf37709615.mp4","0f26b4de23205c8c886f990901eb23b3":"/canvas-assets/0f26b4de23205c8c886f990901eb23b3.svg","1012abfebc99ecda58089fbf914cb251":"/canvas-assets/1012abfebc99ecda58089fbf914cb251.webp","1114cb30dc7cfc7634faf70dd6655824":"/canvas-assets/1114cb30dc7cfc7634faf70dd6655824.svg","14fa124089aa29377a672764041fd97f":"/canvas-assets/14fa124089aa29377a672764041fd97f.webm","16412d190da93fcd5055471d974e2874":"/canvas-assets/16412d190da93fcd5055471d974e2874.webp","1885236fe5f9f5982fd52621ac8e89a1":"/canvas-assets/1885236fe5f9f5982fd52621ac8e89a1.webp","1a53fa5f696959a0c843e68f2953b0bc":"/canvas-assets/1a53fa5f696959a0c843e68f2953b0bc.webp","1abc3a550566a1a5a70924c47d9e53a7":"/canvas-assets/1abc3a550566a1a5a70924c47d9e53a7.webm","1ad2f73298336d8c6af2cf78c8626eb4":"/canvas-assets/1ad2f73298336d8c6af2cf78c8626eb4.svg","1e263bbb2672be7def1d812905addbe3":"/canvas-assets/1e263bbb2672be7def1d812905addbe3.webp","229d9c280033e0161583d44ee3ece1c0":"/canvas-assets/229d9c280033e0161583d44ee3ece1c0.jpg","235e69d9ab0ad8362ac7b691a64835f1":"/canvas-assets/235e69d9ab0ad8362ac7b691a64835f1.svg","2591a74241701862814aca7b9f82e69d":"/canvas-assets/2591a74241701862814aca7b9f82e69d.webp","2600cb54cd49191f113171d918f9bd75":"/canvas-assets/2600cb54cd49191f113171d918f9bd75.svg","27b25e7e2607c3d6849111fea3b08f2b":"/canvas-assets/27b25e7e2607c3d6849111fea3b08f2b.webp","27b66c178776e0bdf01c958e4c8d0bef":"/canvas-assets/27b66c178776e0bdf01c958e4c8d0bef.webp","27d6d063e2a2576a9d34d2c4a9b9ea2a":"/canvas-assets/27d6d063e2a2576a9d34d2c4a9b9ea2a.webp","2ab4af917e231cf2b3f589ec77c4740c":"/canvas-assets/2ab4af917e231cf2b3f589ec77c4740c.jpg","2bf9064d96b77abcf569df9d921aed48":"/canvas-assets/2bf9064d96b77abcf569df9d921aed48.svg","2cd0d052e9de91f7a8891684ac692800":"/canvas-assets/2cd0d052e9de91f7a8891684ac692800.svg","2d96748c541a6f622d4fea81b203a605":"/canvas-assets/2d96748c541a6f622d4fea81b203a605.webm","2e386c7f0048b76295ca5500a4ba45ce":"/canvas-assets/2e386c7f0048b76295ca5500a4ba45ce.webp","2e59fbb191fbb04bb54ab70acc6a35eb":"/canvas-assets/2e59fbb191fbb04bb54ab70acc6a35eb.svg","2e6f2a25de2f738c408dca7037e61396":"/canvas-assets/2e6f2a25de2f738c408dca7037e61396.webp","2f9b67e58f62d6f659b67a8aa7fe435d":"/canvas-assets/2f9b67e58f62d6f659b67a8aa7fe435d.webp","3130f45a7f012e01985f5fafe7c62a6a":"/canvas-assets/3130f45a7f012e01985f5fafe7c62a6a.webp","31f13866974d0f33e09d8b5a81d501a1":"/canvas-assets/31f13866974d0f33e09d8b5a81d501a1.webp","3227d2b07b94adc9d1c99374f8af7837":"/canvas-assets/3227d2b07b94adc9d1c99374f8af7837.webp","32ee03213680f7465ba455bcfded5ed5":"/canvas-assets/32ee03213680f7465ba455bcfded5ed5.webp","351eaedf30c2e77567a932fdbc1f54ae":"/canvas-assets/351eaedf30c2e77567a932fdbc1f54ae.webp","36564b2ec20bf1fa3a8658b6025ff08c":"/canvas-assets/36564b2ec20bf1fa3a8658b6025ff08c.webp","3656c6cdbb19cfbae7e2aebdc27dbf73":"/canvas-assets/3656c6cdbb19cfbae7e2aebdc27dbf73.webp","37864ac97a865df84fe641e632027eb9":"/canvas-assets/37864ac97a865df84fe641e632027eb9.webp","37da988b1c7e47ac8bdd062aad3accdd":"/canvas-assets/37da988b1c7e47ac8bdd062aad3accdd.webp","39ed7c86f9941d08fa6fbbc8866fd601":"/canvas-assets/39ed7c86f9941d08fa6fbbc8866fd601.webp","3b57d1eb07e797a5d62ba32a1018b88f":"/canvas-assets/3b57d1eb07e797a5d62ba32a1018b88f.webp","3c2be1e1d980a3360510963aaabcf3c2":"/canvas-assets/3c2be1e1d980a3360510963aaabcf3c2.webp","3e9da8d518af27ecf6f028e75c9be4bf":"/canvas-assets/3e9da8d518af27ecf6f028e75c9be4bf.webp","4155d822aa786ce91d4b07d869e33cb6":"/canvas-assets/4155d822aa786ce91d4b07d869e33cb6.webp","41592e0bdc23f8b1be365da0112dcf48":"/canvas-assets/41592e0bdc23f8b1be365da0112dcf48.webp","42c7aadff12620feea6b1394c809e4a6":"/canvas-assets/42c7aadff12620feea6b1394c809e4a6.webp","431a70e34025878d566fade2045fbba9":"/canvas-assets/431a70e34025878d566fade2045fbba9.webp","43224fe7d50baf25a50e92f4b5bc1f19":"/canvas-assets/43224fe7d50baf25a50e92f4b5bc1f19.webp","4506baab8859a284ec310c9b909f376d":"/canvas-assets/4506baab8859a284ec310c9b909f376d.webp","4685971d52979a586527b0ea653f9104":"/canvas-assets/4685971d52979a586527b0ea653f9104.webp","474139c4311bcff9cce4249a0365036a":"/canvas-assets/474139c4311bcff9cce4249a0365036a.svg","47b735bd396b8c118ef618d41733de41":"/canvas-assets/47b735bd396b8c118ef618d41733de41.webp","484e28357b9355af2ea74a37f48a8cbb":"/canvas-assets/484e28357b9355af2ea74a37f48a8cbb.webp","496db97b7ac9a840af58cb5180f86916":"/canvas-assets/496db97b7ac9a840af58cb5180f86916.svg","4bc717ba251df4e2c64a5185496cc337":"/canvas-assets/4bc717ba251df4e2c64a5185496cc337.webp","4fca229f0d139065645df52f1bb58f7f":"/canvas-assets/4fca229f0d139065645df52f1bb58f7f.webp","50c5dc27373541854ebc322619ce5873":"/canvas-assets/50c5dc27373541854ebc322619ce5873.svg","513e3060b739f6254851222578b01759":"/canvas-assets/513e3060b739f6254851222578b01759.webp","5255355c63b339b1398a9ce476d1e5f4":"/canvas-assets/5255355c63b339b1398a9ce476d1e5f4.webp","52e627b9a3076cb427c7393a219ed79e":"/canvas-assets/52e627b9a3076cb427c7393a219ed79e.webp","532384a3a9be137fce32305b91a7f0e8":"/canvas-assets/532384a3a9be137fce32305b91a7f0e8.svg","5325a67c523c7b2358c6efcf13fc7f2e":"/canvas-assets/5325a67c523c7b2358c6efcf13fc7f2e.webp","536daa49a5f48a891d51ac556ac0108e":"/canvas-assets/536daa49a5f48a891d51ac556ac0108e.webp","54e6881ce25da3a4d3833c211a5e386f":"/canvas-assets/54e6881ce25da3a4d3833c211a5e386f.webp","565cfeb16fee790360f2b4f429f23bf9":"/canvas-assets/565cfeb16fee790360f2b4f429f23bf9.webm","5667daf563988b44ecd0bf2f267031c7":"/canvas-assets/5667daf563988b44ecd0bf2f267031c7.webp","598d1b3587751c3e68832817f849a35a":"/canvas-assets/598d1b3587751c3e68832817f849a35a.webp","5a4fd7cf39c3023ddcb79938d8a3125b":"/canvas-assets/5a4fd7cf39c3023ddcb79938d8a3125b.webp","5c75ef081e7464660ef7d0cb4c0e7e3f":"/canvas-assets/5c75ef081e7464660ef7d0cb4c0e7e3f.mp4","5cbef65afcd63e368e698066ff6a4a84":"/canvas-assets/5cbef65afcd63e368e698066ff6a4a84.webp","5ce151f4f14b385075450dc39f2d75da":"/canvas-assets/5ce151f4f14b385075450dc39f2d75da.jpg","5d1d4fb9b306fb38b70aa8c98c13082c":"/canvas-assets/5d1d4fb9b306fb38b70aa8c98c13082c.webp","60e3eb9a3fd14b018c6ddb0f18804b6c":"/canvas-assets/60e3eb9a3fd14b018c6ddb0f18804b6c.webp","6262311965a463ed720052897ca2ffee":"/canvas-assets/6262311965a463ed720052897ca2ffee.webp","62c7e646f75925969162bdf5cc64369c":"/canvas-assets/62c7e646f75925969162bdf5cc64369c.svg","62e400f6121aed1390b5721f08c3b3b6":"/canvas-assets/62e400f6121aed1390b5721f08c3b3b6.webp","6330b7b19a3418e0cee1745e2f5843ac":"/canvas-assets/6330b7b19a3418e0cee1745e2f5843ac.svg","6365cb46bb510f08ab5fb6efba652077":"/canvas-assets/6365cb46bb510f08ab5fb6efba652077.svg","6536e80d8bed2903bdf38e70009b9467":"/canvas-assets/6536e80d8bed2903bdf38e70009b9467.svg","66859e3fdd2412268747579920b6cda8":"/canvas-assets/66859e3fdd2412268747579920b6cda8.webp","678a321fd8a8e64bab0ee916d019bf65":"/canvas-assets/678a321fd8a8e64bab0ee916d019bf65.webp","67aafdc71401940732e9d34329a1f3a2":"/canvas-assets/67aafdc71401940732e9d34329a1f3a2.svg","699542e8375f790449ea20edb7a814a5":"/canvas-assets/699542e8375f790449ea20edb7a814a5.webp","6a872886606f45df3a7c5e1ffa4664cd":"/canvas-assets/6a872886606f45df3a7c5e1ffa4664cd.jpg","6ac3fda433e78649a2003bf346abbf0c":"/canvas-assets/6ac3fda433e78649a2003bf346abbf0c.svg","6dfd5e178c9c7cb9664fd82476a6d119":"/canvas-assets/6dfd5e178c9c7cb9664fd82476a6d119.webp","6f674cc5d373bbc33c97840b88c27226":"/canvas-assets/6f674cc5d373bbc33c97840b88c27226.webp","707412a34dcffaec20f5bc520e54eb8c":"/canvas-assets/707412a34dcffaec20f5bc520e54eb8c.webp","71014d957bd2cf09e7a60ee35748c2ca":"/canvas-assets/71014d957bd2cf09e7a60ee35748c2ca.webp","719017d6cb06b21767285363bdfc3357":"/canvas-assets/719017d6cb06b21767285363bdfc3357.svg","71da54ea236f8980abc5b588f30975af":"/canvas-assets/71da54ea236f8980abc5b588f30975af.webp","7383a627409f5dbb4ff38b1650c92a61":"/canvas-assets/7383a627409f5dbb4ff38b1650c92a61.jpg","73858b6d5a5f5cf6bf015446876709f3":"/canvas-assets/73858b6d5a5f5cf6bf015446876709f3.webp","75215d6ffc416882d8d0ed96b1ef9753":"/canvas-assets/75215d6ffc416882d8d0ed96b1ef9753.svg","75d1ccf1aad760ffc5171e58164314df":"/canvas-assets/75d1ccf1aad760ffc5171e58164314df.webp","7645b5dbb1ba45e62382209bfcab9dc2":"/canvas-assets/7645b5dbb1ba45e62382209bfcab9dc2.webp","76cae652ac5247267d7c57dc9cf695f3":"/canvas-assets/76cae652ac5247267d7c57dc9cf695f3.webp","7770e07ef2adf2c6e6c3cd770bba1c6e":"/canvas-assets/7770e07ef2adf2c6e6c3cd770bba1c6e.jpg","7895676120e949661a0d272c9bc204f1":"/canvas-assets/7895676120e949661a0d272c9bc204f1.webp","7b039f7fe7ebc8e2610ea49c009a53e9":"/canvas-assets/7b039f7fe7ebc8e2610ea49c009a53e9.webp","7c7ffbcc0d56d1f67101ad76decb2b2a":"/canvas-assets/7c7ffbcc0d56d1f67101ad76decb2b2a.webp","7cb710e8656f249f1a681bfcfab1dc72":"/canvas-assets/7cb710e8656f249f1a681bfcfab1dc72.svg","7cf5a14b091536f150b083ee331de0a8":"/canvas-assets/7cf5a14b091536f150b083ee331de0a8.webp","7f3c4747ccb8c009472094e9ad9a571b":"/canvas-assets/7f3c4747ccb8c009472094e9ad9a571b.svg","7faccb0e36f152f8bf3378e47173a6f1":"/canvas-assets/7faccb0e36f152f8bf3378e47173a6f1.webp","7fbaf19581d7946b0bb265c27fb39416":"/canvas-assets/7fbaf19581d7946b0bb265c27fb39416.webp","81f43cfdff9b8a7c869f74a73ba82f8a":"/canvas-assets/81f43cfdff9b8a7c869f74a73ba82f8a.svg","8272710efcb8b7463e2f535828748417":"/canvas-assets/8272710efcb8b7463e2f535828748417.webp","831e7902f73e44f4de77481de07d4949":"/canvas-assets/831e7902f73e44f4de77481de07d4949.webp","853a52b8e6e5bba2a3a894a62bcef5cd":"/canvas-assets/853a52b8e6e5bba2a3a894a62bcef5cd.webp","86a7957cdd3786851727a3fbfb292883":"/canvas-assets/86a7957cdd3786851727a3fbfb292883.webp","88c3525530e8296bb757cee6d3969ed2":"/canvas-assets/88c3525530e8296bb757cee6d3969ed2.webp","89fa26144a58ba540633761345f834fb":"/canvas-assets/89fa26144a58ba540633761345f834fb.webp","8a0fb9591db42fdf3a0fa8754bf741b8":"/canvas-assets/8a0fb9591db42fdf3a0fa8754bf741b8.webp","8a48fca9a875ec15fab93b4039fa36fc":"/canvas-assets/8a48fca9a875ec15fab93b4039fa36fc.svg","8ad6541d685df7821ab83b7c9bd62aae":"/canvas-assets/8ad6541d685df7821ab83b7c9bd62aae.webp","8b0425dd57a02c7213cd070f2db12cd3":"/canvas-assets/8b0425dd57a02c7213cd070f2db12cd3.webp","8b2ccd6801d18263cb71b4563b9a06ab":"/canvas-assets/8b2ccd6801d18263cb71b4563b9a06ab.webm","8b4e4348314a03fd8110c70052b88dab":"/canvas-assets/8b4e4348314a03fd8110c70052b88dab.webp","8b85272e9ce1bb1fb7d8d372411074ba":"/canvas-assets/8b85272e9ce1bb1fb7d8d372411074ba.svg","8c978a78dd77e4f48f063c6f58b60634":"/canvas-assets/8c978a78dd77e4f48f063c6f58b60634.webp","8f40a1f81ab898e855a5fd4f5a054f8e":"/canvas-assets/8f40a1f81ab898e855a5fd4f5a054f8e.webm","8f5faecb92d5ec0f64cf326a949e37b0":"/canvas-assets/8f5faecb92d5ec0f64cf326a949e37b0.webp","8fdbb872564fce8257807e86d1574a08":"/canvas-assets/8fdbb872564fce8257807e86d1574a08.webp","90962467097c08736bab0f1b1532e0cf":"/canvas-assets/90962467097c08736bab0f1b1532e0cf.webp","910197c84be2b4bce442df4080dc5935":"/canvas-assets/910197c84be2b4bce442df4080dc5935.svg","91e33cc3c9874f04aca87006cd78d064":"/canvas-assets/91e33cc3c9874f04aca87006cd78d064.svg","930a8448d76740163698894bccf416a8":"/canvas-assets/930a8448d76740163698894bccf416a8.webp","930b48cfacef8b17d1919f491b2bd327":"/canvas-assets/930b48cfacef8b17d1919f491b2bd327.webp","98b8ba6ed93782562b86a1f5bafadf3f":"/canvas-assets/98b8ba6ed93782562b86a1f5bafadf3f.webp","997f3dcd68993bd89fa44bf3d4251de1":"/canvas-assets/997f3dcd68993bd89fa44bf3d4251de1.svg","9aa9c66878fce94e17e51efa29494829":"/canvas-assets/9aa9c66878fce94e17e51efa29494829.webp","9b42e112f6f1d33dc0b679db52692262":"/canvas-assets/9b42e112f6f1d33dc0b679db52692262.webp","9bf48f320ef44dd52f600e92442d2090":"/canvas-assets/9bf48f320ef44dd52f600e92442d2090.webp","9f70bf05d817a36264535b9472ee1a5a":"/canvas-assets/9f70bf05d817a36264535b9472ee1a5a.svg","a04ddfb12c4bd011ee5643f31b8ad6cf":"/canvas-assets/a04ddfb12c4bd011ee5643f31b8ad6cf.webp","a150dfd5a519705691d7e2ee56f1848a":"/canvas-assets/a150dfd5a519705691d7e2ee56f1848a.webp","a23798068c7aa20b031a7c7cc43d7afe":"/canvas-assets/a23798068c7aa20b031a7c7cc43d7afe.webp","a401180749243e522c4bcaebb9e1297b":"/canvas-assets/a401180749243e522c4bcaebb9e1297b.webp","a45d6056a7869a8d722a841d6c42d9ba":"/canvas-assets/a45d6056a7869a8d722a841d6c42d9ba.webp","a5550b0a9e0b2d1e2d695ca9055e93f0":"/canvas-assets/a5550b0a9e0b2d1e2d695ca9055e93f0.webp","a5906e62ada3a5b0d17af044bf57e974":"/canvas-assets/a5906e62ada3a5b0d17af044bf57e974.jpg","a5dc45b0c7493d630b95ae5b1a5fd44d":"/canvas-assets/a5dc45b0c7493d630b95ae5b1a5fd44d.svg","a6c7d2b5eebb368d263732f62972f51d":"/canvas-assets/a6c7d2b5eebb368d263732f62972f51d.webp","a767c17063ee90cda2a5f03dc93a403a":"/canvas-assets/a767c17063ee90cda2a5f03dc93a403a.webp","a9f0313afb83669cd5eb10be4b73adec":"/canvas-assets/a9f0313afb83669cd5eb10be4b73adec.jpg","abc86766d05e3fa7020e8e643074dcda":"/canvas-assets/abc86766d05e3fa7020e8e643074dcda.webp","ac612cf877536820533e584dda0ef2b2":"/canvas-assets/ac612cf877536820533e584dda0ef2b2.svg","aced59dbf23d992befc2eda5d4605d13":"/canvas-assets/aced59dbf23d992befc2eda5d4605d13.webp","ad2c621d82c8de7dcffb73c8611ee769":"/canvas-assets/ad2c621d82c8de7dcffb73c8611ee769.webp","b23049b1050622963c7d3ccc88ea674e":"/canvas-assets/b23049b1050622963c7d3ccc88ea674e.webp","b3d48f9401692f832faac6c8e4902c89":"/canvas-assets/b3d48f9401692f832faac6c8e4902c89.webp","b404526937cb78740bd6c09dcba7a28e":"/canvas-assets/b404526937cb78740bd6c09dcba7a28e.webp","b458a3e0b56f5dedb08079decf7de1f4":"/canvas-assets/b458a3e0b56f5dedb08079decf7de1f4.svg","b46c85731c45df7de61d5fce92fc6092":"/canvas-assets/b46c85731c45df7de61d5fce92fc6092.webp","b501ee38dc5b98abc0578465828d0cab":"/canvas-assets/b501ee38dc5b98abc0578465828d0cab.webp","b5c88791ba0314784801222565812536":"/canvas-assets/b5c88791ba0314784801222565812536.mp4","b6c514d29f3b291cd44f8255fe9691a4":"/canvas-assets/b6c514d29f3b291cd44f8255fe9691a4.jpg","b7eda4ac2f8bfbeabebdfb5e6c540c83":"/canvas-assets/b7eda4ac2f8bfbeabebdfb5e6c540c83.webm","bad610775d052201c812b97b98d5c009":"/canvas-assets/bad610775d052201c812b97b98d5c009.webp","bb693c0af843e1976b4d5f5dd528d28e":"/canvas-assets/bb693c0af843e1976b4d5f5dd528d28e.webp","bbf721fecb37c666ef9a145ba2bbd2db":"/canvas-assets/bbf721fecb37c666ef9a145ba2bbd2db.svg","bc1c8004ab40cc9469ac9bc38a07734d":"/canvas-assets/bc1c8004ab40cc9469ac9bc38a07734d.webp","c0060022b83f0064ebc0cba0db425bec":"/canvas-assets/c0060022b83f0064ebc0cba0db425bec.webp","c03c37853116e8de0f435eb0e1bc1179":"/canvas-assets/c03c37853116e8de0f435eb0e1bc1179.webp","c0ae35bc21513c12db00aacdd0892995":"/canvas-assets/c0ae35bc21513c12db00aacdd0892995.jpg","c0cc9837ee06e27d95ed7a52d01dff87":"/canvas-assets/c0cc9837ee06e27d95ed7a52d01dff87.webp","c124aee6ae8324363a520e85fea2ad7c":"/canvas-assets/c124aee6ae8324363a520e85fea2ad7c.webp","c20a5f6940b4a8378ccfcdb76657e374":"/canvas-assets/c20a5f6940b4a8378ccfcdb76657e374.webp","c29100a4668c759bae98ecb519670011":"/canvas-assets/c29100a4668c759bae98ecb519670011.webp","c560552eacb7bfc479da0a6dd6a28998":"/canvas-assets/c560552eacb7bfc479da0a6dd6a28998.webm","c6a65497dcad45711626ac732a5f3382":"/canvas-assets/c6a65497dcad45711626ac732a5f3382.webp","c7d8fa9135a27319ea67935952fcff58":"/canvas-assets/c7d8fa9135a27319ea67935952fcff58.webp","c85fb5928c4578fd2822832a9acaf6b7":"/canvas-assets/c85fb5928c4578fd2822832a9acaf6b7.webp","c87ec23365107e31b8f42e05582e0a71":"/canvas-assets/c87ec23365107e31b8f42e05582e0a71.webm","c8c288d78e75e4e4528bd04271a0c065":"/canvas-assets/c8c288d78e75e4e4528bd04271a0c065.webp","c8d6328c03f2f7271a2d8283516dbcdb":"/canvas-assets/c8d6328c03f2f7271a2d8283516dbcdb.svg","c9c5dd7a05e8ef9a9a1583c50fb234d1":"/canvas-assets/c9c5dd7a05e8ef9a9a1583c50fb234d1.mp4","c9ca0c5e17d973c4d7e8b5f99de07100":"/canvas-assets/c9ca0c5e17d973c4d7e8b5f99de07100.svg","ca3a274d06649dc55718749c3f7cb00a":"/canvas-assets/ca3a274d06649dc55718749c3f7cb00a.webp","caf511f8423f13cf78836beaa2406ac9":"/canvas-assets/caf511f8423f13cf78836beaa2406ac9.webp","cb36ecd5fc8e6f4c9b386ee96d38616c":"/canvas-assets/cb36ecd5fc8e6f4c9b386ee96d38616c.webp","cbbc2739937e2a1a26659f95401b87c2":"/canvas-assets/cbbc2739937e2a1a26659f95401b87c2.webp","cc98c8b342886632bb5f6cff6d128086":"/canvas-assets/cc98c8b342886632bb5f6cff6d128086.webp","cd01c90163ce6323db3b9cba353e7197":"/canvas-assets/cd01c90163ce6323db3b9cba353e7197.webp","cd1670817809c49b9f17937a8ce37d61":"/canvas-assets/cd1670817809c49b9f17937a8ce37d61.svg","cd1e2bf4b3f5ee5217b5a15ab7e9f703":"/canvas-assets/cd1e2bf4b3f5ee5217b5a15ab7e9f703.webm","cead8566fe22697541defe3f79770d01":"/canvas-assets/cead8566fe22697541defe3f79770d01.webp","d0786697dee6d73b3c9131fd48169aed":"/canvas-assets/d0786697dee6d73b3c9131fd48169aed.webp","d0bc20b641fe00e97ab88dea8c0b316b":"/canvas-assets/d0bc20b641fe00e97ab88dea8c0b316b.webp","d149bf49ff88679c89a301277bc966e0":"/canvas-assets/d149bf49ff88679c89a301277bc966e0.webp","d16fba2ef5a69c5f5d1d5f0feca1ee8e":"/canvas-assets/d16fba2ef5a69c5f5d1d5f0feca1ee8e.webp","d257277e5eb8f66d37ed1c82b1cebc5f":"/canvas-assets/d257277e5eb8f66d37ed1c82b1cebc5f.svg","d392d0b8639f7a8b2c5e6e8343833529":"/canvas-assets/d392d0b8639f7a8b2c5e6e8343833529.webp","d4073859187f3ebc22ee3d91ee06739d":"/canvas-assets/d4073859187f3ebc22ee3d91ee06739d.webp","d4f4bec45752031e2d1cf36bd7d48e37":"/canvas-assets/d4f4bec45752031e2d1cf36bd7d48e37.webp","d5adc75161387ea20fa4b2d21adab9d1":"/canvas-assets/d5adc75161387ea20fa4b2d21adab9d1.webp","d6fd636d503cb1d96145b99a9d4ea676":"/canvas-assets/d6fd636d503cb1d96145b99a9d4ea676.webp","d86d4ab1ce5b783f13460d57ab58d307":"/canvas-assets/d86d4ab1ce5b783f13460d57ab58d307.svg","d8bd4210437ba82dedb5494bd4927b55":"/canvas-assets/d8bd4210437ba82dedb5494bd4927b55.webp","d9538a53eeb9109412baf8dea218439a":"/canvas-assets/d9538a53eeb9109412baf8dea218439a.webm","da1c55c8d8de8efa9d236755f30316f0":"/canvas-assets/da1c55c8d8de8efa9d236755f30316f0.webp","db61ec823a14ef8f7682bed77c9ce7f9":"/canvas-assets/db61ec823a14ef8f7682bed77c9ce7f9.webp","dc1e69201d9c34b5c79574e12816332a":"/canvas-assets/dc1e69201d9c34b5c79574e12816332a.svg","dc480753d5ad531cf04054c087563b0c":"/canvas-assets/dc480753d5ad531cf04054c087563b0c.webp","dcdf1b58aa8a565033bdc30d8ec69499":"/canvas-assets/dcdf1b58aa8a565033bdc30d8ec69499.webp","dd04a96b41d97d4edffcec7b4f109d6b":"/canvas-assets/dd04a96b41d97d4edffcec7b4f109d6b.webp","ddc14c41ee01bfbabbd80948591e17cd":"/canvas-assets/ddc14c41ee01bfbabbd80948591e17cd.webp","e0e114970454421a0af5ad4fb2a5969c":"/canvas-assets/e0e114970454421a0af5ad4fb2a5969c.webp","e12dc4ad212a04821c4da1a7e8bf038d":"/canvas-assets/e12dc4ad212a04821c4da1a7e8bf038d.webp","e29c2be7ba5a115d2d69ae26f5b42c9a":"/canvas-assets/e29c2be7ba5a115d2d69ae26f5b42c9a.webp","e2f049cbdc8480bd318e5f2299e08241":"/canvas-assets/e2f049cbdc8480bd318e5f2299e08241.svg","e34c5791b381b00567abb2c6ea75e214":"/canvas-assets/e34c5791b381b00567abb2c6ea75e214.webp","e5b939678a7689de3d83cabe5b047cf5":"/canvas-assets/e5b939678a7689de3d83cabe5b047cf5.webp","e7c31ba42a24d19f677005af917cf98b":"/canvas-assets/e7c31ba42a24d19f677005af917cf98b.webp","ea68e9963c5c79c514ccb6fbe24591d8":"/canvas-assets/ea68e9963c5c79c514ccb6fbe24591d8.webp","eb8665509610f73cca490b2ef1f808ce":"/canvas-assets/eb8665509610f73cca490b2ef1f808ce.webp","ecc17708a9ecbfa55fdfcba7a78576d2":"/canvas-assets/ecc17708a9ecbfa55fdfcba7a78576d2.webp","eccc9c1c188cd5def73307f3db52aac4":"/canvas-assets/eccc9c1c188cd5def73307f3db52aac4.svg","eebde77e9bce8c9d6d1460177550d438":"/canvas-assets/eebde77e9bce8c9d6d1460177550d438.webp","f1ad890df9571ebb4545dd17e5c06074":"/canvas-assets/f1ad890df9571ebb4545dd17e5c06074.webp","f2e3501d88754e26597e698e669d3122":"/canvas-assets/f2e3501d88754e26597e698e669d3122.webp","f40b53e594eadee0842601f3fc3fdfcb":"/canvas-assets/f40b53e594eadee0842601f3fc3fdfcb.webp","f45e688afd14c90ba02408e53011ae7e":"/canvas-assets/f45e688afd14c90ba02408e53011ae7e.svg","f4a6ec78c33460b881140d09ced89045":"/canvas-assets/f4a6ec78c33460b881140d09ced89045.webp","f4ef54577fbaf0cae9148bb66dac9196":"/canvas-assets/f4ef54577fbaf0cae9148bb66dac9196.webp","f54ac8efd23cb39c970ff6f0b05f26d3":"/canvas-assets/f54ac8efd23cb39c970ff6f0b05f26d3.webp","f5f48c0bdb6485a73e66c1d111bd995a":"/canvas-assets/f5f48c0bdb6485a73e66c1d111bd995a.svg","f73cfc81bcd6a4f241d89278cf933487":"/canvas-assets/f73cfc81bcd6a4f241d89278cf933487.jpg","f998e55f44e6f6f0b685fdef8415efe5":"/canvas-assets/f998e55f44e6f6f0b685fdef8415efe5.webp","fa14bbc5e800bccf281229c5c0b959e3":"/canvas-assets/fa14bbc5e800bccf281229c5c0b959e3.webp","fc415fb7df5a47fa5e1ab3974db69344":"/canvas-assets/fc415fb7df5a47fa5e1ab3974db69344.webp","fccc46105b83dcfe9fd2b57a7eee2c94":"/canvas-assets/fccc46105b83dcfe9fd2b57a7eee2c94.webp","fdc504a3ed693e7e4009b7334331a3db":"/canvas-assets/fdc504a3ed693e7e4009b7334331a3db.svg","fedabd79a0400766be11bc7c45db6a15":"/canvas-assets/fedabd79a0400766be11bc7c45db6a15.webp","6551fe6a1522973e9e14a2da1fef9a47":"/canvas-assets/6551fe6a1522973e9e14a2da1fef9a47.webp","5a52f83a9aa044398acdfa265a29c598":"/canvas-assets/5a52f83a9aa044398acdfa265a29c598.webp","ce095ec7d382251209a5472e7e294276":"/canvas-assets/ce095ec7d382251209a5472e7e294276.webp","cb6e85ae24b1d072cd05a1a25e775fe3":"/canvas-assets/cb6e85ae24b1d072cd05a1a25e775fe3.webp","4b0bf9002121c3fee5abe2f85a28b810":"/canvas-assets/4b0bf9002121c3fee5abe2f85a28b810.webp","b8163a5b100b10e2c65e32c5572c094a":"/canvas-assets/b8163a5b100b10e2c65e32c5572c094a.webp","c734e19e5aca4935ac49c048f15b08ab":"/canvas-assets/c734e19e5aca4935ac49c048f15b08ab.webp","246febca377b631d3a86427ea7ed7fdc":"/canvas-assets/246febca377b631d3a86427ea7ed7fdc.webp","980659ab84be95b6e55aa1ae1fa0339a":"/canvas-assets/980659ab84be95b6e55aa1ae1fa0339a.webp"};
const __asset = (a) => ASSETS[a] || (String(a).startsWith('/') ? a : '/canvas-assets/' + a);
const __dateFmtCache = new Map();
const __fmtDate = (date, locale, opts) => {
  const key = locale + '|' + (opts ? JSON.stringify(opts) : '');
  let fmt = __dateFmtCache.get(key);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat(locale, opts);
    __dateFmtCache.set(key, fmt);
  }
  return fmt.format(date);
};
const __numFmtCache = new Map();
const __fmtNum = (num, locale, opts) => {
  const key = locale + '|' + (opts ? JSON.stringify(opts) : '');
  let fmt = __numFmtCache.get(key);
  if (!fmt) {
    fmt = new Intl.NumberFormat(locale, opts);
    __numFmtCache.set(key, fmt);
  }
  return fmt.format(num);
};
const __LQ_SIZE = { lqBar: { w: 358, h: 64, r: 32, e: 9 }, lqDrop: { w: 76, h: 56, r: 28, e: 12 }, lqRound: { w: 40, h: 40, r: 20, e: 7 }, lqChip: { w: 168, h: 40, r: 20, e: 7 }, lqWho: { w: 150, h: 36, r: 18, e: 7 }, lqBrand: { w: 108, h: 40, r: 20, e: 7 } };
const __buildLqMap = (w, h, rad, edge) => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '"><defs><linearGradient id="r" x1="100%" y1="0%" x2="0%" y2="0%"><stop offset="0%" stop-color="#000"/><stop offset="100%" stop-color="#f00"/></linearGradient><linearGradient id="b" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#000"/><stop offset="100%" stop-color="#00f"/></linearGradient><filter id="f" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="' + (edge / 2.2) + '"/></filter></defs><rect width="' + w + '" height="' + h + '" fill="#000"/><rect width="' + w + '" height="' + h + '" rx="' + rad + '" fill="url(#r)"/><rect width="' + w + '" height="' + h + '" rx="' + rad + '" fill="url(#b)" style="mix-blend-mode:difference"/><rect x="' + edge + '" y="' + edge + '" width="' + (w - 2 * edge) + '" height="' + (h - 2 * edge) + '" rx="' + Math.max(1, rad - edge) + '" fill="rgb(128,128,128)" filter="url(#f)"/></svg>';
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
};
const __LQ_MAPS = Object.fromEntries(Object.entries(__LQ_SIZE).map(([k, v]) => [k, __buildLqMap(v.w, v.h, v.r, v.e)]));
let __fallbackMoonCacheKey = '';
let __fallbackMoonCacheVal = null;
const __hasReducedMotion = () => {
  try { return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; }
};
const __starRnd = (seed) => { let v = seed; return () => (v = (v * 16807) % 2147483647) / 2147483647; };
const __starLayer = (seed, n, r0, r1, o0, o1, dur, tw) => {
  const rnd = __starRnd(seed);
  const one = Array.from({ length: n }, () => ({ x: rnd() * 390, y: rnd() * 844, r: r0 + rnd() * (r1 - r0), o: o0 + rnd() * (o1 - o0), tw: rnd() < tw }));
  return { dur, stars: one.concat(one.map((st) => Object.assign({}, st, { x: st.x + 390 }))).map((st, i) => ({ x: st.x.toFixed(1), y: st.y.toFixed(1), r: st.r.toFixed(2), o: st.o.toFixed(2), anim: st.tw ? 'nbStarTw ' + (6 + (i % 5)) + 's ' + (i % 4) + 's ease-in-out infinite' : 'none' })) };
};
const __STAR_LAYERS = [__starLayer(11, 46, 0.45, 0.8, 0.12, 0.26, '260s', 0.08), __starLayer(23, 26, 0.8, 1.15, 0.2, 0.36, '170s', 0.12), __starLayer(37, 10, 1.15, 1.6, 0.3, 0.5, '110s', 0.2)];
const __shaCache = new Map();
const __cachedSha256 = (payload) => {
  let h = __shaCache.get(payload);
  if (h === undefined) {
    if (__shaCache.size > 64) __shaCache.clear();
    h = sha256Hex(payload);
    __shaCache.set(payload, h);
  }
  return h;
};
class Component extends DCLogic {
  doodle() { return "url('data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22420%22%20height%3D%22420%22%20viewBox%3D%220%200%20420%20420%22%3E%3Cg%20fill%3D%22none%22%20stroke%3D%22%231E2A4A%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20opacity%3D%220.08%22%3E%3Cg%20transform%3D%22translate(0.04%20187.7)%20rotate(24.35)%20scale(1.06)%22%20stroke-width%3D%221.46%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cellipse%20cx%3D%2216%22%20cy%3D%2217.5%22%20rx%3D%2212.5%22%20ry%3D%224.2%22%2F%3E%3Cpath%20d%3D%22M9.2%2015.8a6.8%206.6%200%200%201%2013.6%200%22%2F%3E%3Cpath%20d%3D%22M11%2024.5l-1.6%203.5M16%2025v3.6M21%2024.5l1.6%203.5%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(420.04%20187.7)%20rotate(24.35)%20scale(1.06)%22%20stroke-width%3D%221.46%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cellipse%20cx%3D%2216%22%20cy%3D%2217.5%22%20rx%3D%2212.5%22%20ry%3D%224.2%22%2F%3E%3Cpath%20d%3D%22M9.2%2015.8a6.8%206.6%200%200%201%2013.6%200%22%2F%3E%3Cpath%20d%3D%22M11%2024.5l-1.6%203.5M16%2025v3.6M21%2024.5l1.6%203.5%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(130.9%2018.96)%20rotate(12.76)%20scale(1.16)%22%20stroke-width%3D%221.33%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cg%20transform%3D%22rotate(-8%2016%2016)%22%3E%3Crect%20x%3D%229%22%20y%3D%224.5%22%20width%3D%2214%22%20height%3D%2223%22%20rx%3D%222.2%22%2F%3E%3Crect%20x%3D%2211.4%22%20y%3D%227%22%20width%3D%229.2%22%20height%3D%2218%22%20rx%3D%221%22%2F%3E%3Cpath%20d%3D%22M16%2011.4C16.92%2015.08%2016.92%2015.08%2020.6%2016C16.92%2016.92%2016.92%2016.92%2016%2020.6C15.08%2016.92%2015.08%2016.92%2011.4%2016C15.08%2015.08%2015.08%2015.08%2016%2011.4Z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(130.9%20438.96)%20rotate(12.76)%20scale(1.16)%22%20stroke-width%3D%221.33%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cg%20transform%3D%22rotate(-8%2016%2016)%22%3E%3Crect%20x%3D%229%22%20y%3D%224.5%22%20width%3D%2214%22%20height%3D%2223%22%20rx%3D%222.2%22%2F%3E%3Crect%20x%3D%2211.4%22%20y%3D%227%22%20width%3D%229.2%22%20height%3D%2218%22%20rx%3D%221%22%2F%3E%3Cpath%20d%3D%22M16%2011.4C16.92%2015.08%2016.92%2015.08%2020.6%2016C16.92%2016.92%2016.92%2016.92%2016%2020.6C15.08%2016.92%2015.08%2016.92%2011.4%2016C15.08%2015.08%2015.08%2015.08%2016%2011.4Z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(361.38%20171.59)%20rotate(25.97)%20scale(1.02)%22%20stroke-width%3D%221.53%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cpath%20d%3D%22M16%204C18.16%2013.84%2018.16%2013.84%2028%2016C18.16%2018.16%2018.16%2018.16%2016%2028C13.84%2018.16%2013.84%2018.16%204%2016C13.84%2013.84%2013.84%2013.84%2016%204Z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(217.35%20196.35)%20rotate(6.76)%20scale(1.13)%22%20stroke-width%3D%221.38%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cpath%20d%3D%22M16%2016c-2.6-3.6-4.6-5.2-7.2-5.2a5.2%205.2%200%200%200%200%2010.4c2.6%200%204.6-1.6%207.2-5.2s4.6-5.2%207.2-5.2a5.2%205.2%200%200%201%200%2010.4c-2.6%200-4.6-1.6-7.2-5.2z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(198.35%20118.28)%20rotate(-10.79)%20scale(1.3)%22%20stroke-width%3D%221.19%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Ccircle%20cx%3D%226.5%22%20cy%3D%2216%22%20r%3D%223.6%22%2F%3E%3Cpath%20d%3D%22M16%2012.4a3.6%203.6%200%200%201%200%207.2z%22%20fill%3D%22%231E2A4A%22%2F%3E%3Ccircle%20cx%3D%2216%22%20cy%3D%2216%22%20r%3D%223.6%22%2F%3E%3Ccircle%20cx%3D%2225.5%22%20cy%3D%2216%22%20r%3D%223.6%22%20fill%3D%22%231E2A4A%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(91.78%20299.7)%20rotate(-26.98)%20scale(1.43)%22%20stroke-width%3D%221.08%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Ccircle%20cx%3D%2216%22%20cy%3D%2213.5%22%20r%3D%229%22%2F%3E%3Cpath%20d%3D%22M9.6%2021.6h12.8l2%205H7.6z%22%2F%3E%3Cpath%20d%3D%22M11.4%2010a5.8%205.8%200%200%201%203.6-3.4%22%2F%3E%3Cpath%20d%3D%22M19%2012.7C19.56%2014.94%2019.56%2014.94%2021.8%2015.5C19.56%2016.06%2019.56%2016.06%2019%2018.3C18.44%2016.06%2018.44%2016.06%2016.2%2015.5C18.44%2014.94%2018.44%2014.94%2019%2012.7Z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(59.06%20159.72)%20rotate(0.01)%20scale(1.19)%22%20stroke-width%3D%221.31%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Ccircle%20cx%3D%2216%22%20cy%3D%2216%22%20r%3D%225.5%22%2F%3E%3Cpath%20d%3D%22M24.6%2016L28%2016M22.08%2022.08L24.49%2024.49M16%2024.6L16%2028M9.92%2022.08L7.51%2024.49M7.4%2016L4%2016M9.92%209.92L7.51%207.51M16%207.4L16%204M22.08%209.92L24.49%207.51%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(246.99%20347.21)%20rotate(-14.82)%20scale(1.37)%22%20stroke-width%3D%221.13%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Ccircle%20cx%3D%2216%22%20cy%3D%2220%22%20r%3D%226.6%22%2F%3E%3Cpath%20d%3D%22M5.5%206.5c2.5%204.6%205.6%206.8%2010.5%206.8s8-2.2%2010.5-6.8%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(129.29%20334.41)%20rotate(-2.37)%20scale(1.24)%22%20stroke-width%3D%221.25%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cpath%20d%3D%22M9%209.5c3-3.5%209-4%2013-1.5s6%207.5%204%2012-7%207-12%206-8.5-5-8.5-9%201-5.5%203.5-7.5z%22%2F%3E%3Ccircle%20cx%3D%2213%22%20cy%3D%2213%22%20r%3D%222.2%22%2F%3E%3Ccircle%20cx%3D%2220%22%20cy%3D%2219%22%20r%3D%222.8%22%2F%3E%3Ccircle%20cx%3D%2219%22%20cy%3D%2211%22%20r%3D%221.2%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(4.88%2081.11)%20rotate(24.07)%20scale(1.12)%22%20stroke-width%3D%221.38%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cpath%20d%3D%22M7.6%2018.6l14.6-8.4%202.4%204.2-14.6%208.4z%22%2F%3E%3Cpath%20d%3D%22M4.6%2020.8l3-1.7%201.5%202.6-3%201.7z%22%2F%3E%3Cpath%20d%3D%22M15.4%2018.4L10.8%2028M15.4%2018.4L20%2028M15.4%2018.4V28%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(424.88%2081.11)%20rotate(24.07)%20scale(1.12)%22%20stroke-width%3D%221.38%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cpath%20d%3D%22M7.6%2018.6l14.6-8.4%202.4%204.2-14.6%208.4z%22%2F%3E%3Cpath%20d%3D%22M4.6%2020.8l3-1.7%201.5%202.6-3%201.7z%22%2F%3E%3Cpath%20d%3D%22M15.4%2018.4L10.8%2028M15.4%2018.4L20%2028M15.4%2018.4V28%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(40.7%20256.44)%20rotate(3.84)%20scale(1.32)%22%20stroke-width%3D%221.17%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cpath%20d%3D%22M17.2%2016L17.45%2016.17L17.63%2016.4L17.71%2016.67L17.68%2016.98L17.51%2017.29L17.21%2017.6L16.78%2017.88L16.21%2018.1L15.54%2018.26L14.78%2018.33L13.96%2018.3L13.13%2018.15L12.32%2017.89L11.57%2017.51L10.94%2017.02L10.44%2016.44L10.14%2015.77L10.04%2015.05L10.19%2014.3L10.58%2013.56L11.23%2012.85L12.12%2012.2L13.23%2011.66L14.54%2011.25L16%2010.99L17.56%2010.91L19.18%2011.03L20.77%2011.34L22.28%2011.85L23.65%2012.56L24.8%2013.43L25.69%2014.46L26.25%2015.6L26.47%2016.82L26.3%2018.07L25.73%2019.32L24.76%2020.5L23.43%2021.57L21.74%2022.48L19.77%2023.19%22%2F%3E%3Cpath%20d%3D%22M14.8%2016L14.55%2015.83L14.37%2015.6L14.29%2015.33L14.32%2015.02L14.49%2014.71L14.79%2014.4L15.22%2014.12L15.79%2013.9L16.46%2013.74L17.22%2013.67L18.04%2013.7L18.87%2013.85L19.68%2014.11L20.43%2014.49L21.06%2014.98L21.56%2015.56L21.86%2016.23L21.96%2016.95L21.81%2017.7L21.42%2018.44L20.77%2019.15L19.88%2019.8L18.77%2020.34L17.46%2020.75L16%2021.01L14.44%2021.09L12.82%2020.97L11.23%2020.66L9.72%2020.15L8.35%2019.44L7.2%2018.57L6.31%2017.54L5.75%2016.4L5.53%2015.18L5.7%2013.93L6.27%2012.68L7.24%2011.5L8.57%2010.43L10.26%209.52L12.23%208.81%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(-17.21%20134.62)%20rotate(-17.35)%20scale(1.35)%22%20stroke-width%3D%221.15%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Ccircle%20cx%3D%2216%22%20cy%3D%2216%22%20r%3D%2212%22%2F%3E%3Ccircle%20cx%3D%2216%22%20cy%3D%2216%22%20r%3D%227.5%22%2F%3E%3Cpath%20d%3D%22M23.5%2016L28%2016M22.5%2019.75L26.39%2022M19.75%2022.5L22%2026.39M16%2023.5L16%2028M12.25%2022.5L10%2026.39M9.5%2019.75L5.61%2022M8.5%2016L4%2016M9.5%2012.25L5.61%2010M12.25%209.5L10%205.61M16%208.5L16%204M19.75%209.5L22%205.61M22.5%2012.25L26.39%2010%22%2F%3E%3Ccircle%20cx%3D%2216%22%20cy%3D%2216%22%20r%3D%221.6%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(402.79%20134.62)%20rotate(-17.35)%20scale(1.35)%22%20stroke-width%3D%221.15%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Ccircle%20cx%3D%2216%22%20cy%3D%2216%22%20r%3D%2212%22%2F%3E%3Ccircle%20cx%3D%2216%22%20cy%3D%2216%22%20r%3D%227.5%22%2F%3E%3Cpath%20d%3D%22M23.5%2016L28%2016M22.5%2019.75L26.39%2022M19.75%2022.5L22%2026.39M16%2023.5L16%2028M12.25%2022.5L10%2026.39M9.5%2019.75L5.61%2022M8.5%2016L4%2016M9.5%2012.25L5.61%2010M12.25%209.5L10%205.61M16%208.5L16%204M19.75%209.5L22%205.61M22.5%2012.25L26.39%2010%22%2F%3E%3Ccircle%20cx%3D%2216%22%20cy%3D%2216%22%20r%3D%221.6%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(378.59%207.86)%20rotate(4.41)%20scale(1.21)%22%20stroke-width%3D%221.29%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cpath%20d%3D%22M10%206.5h12l5%206.5L16%2026.5L5%2013z%22%2F%3E%3Cpath%20d%3D%22M5%2013h22M10%206.5l3%206.5%203-6.5%203%206.5%203-6.5M13%2013l3%2013.5%203-13.5%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(378.59%20427.86)%20rotate(4.41)%20scale(1.21)%22%20stroke-width%3D%221.29%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cpath%20d%3D%22M10%206.5h12l5%206.5L16%2026.5L5%2013z%22%2F%3E%3Cpath%20d%3D%22M5%2013h22M10%206.5l3%206.5%203-6.5%203%206.5%203-6.5M13%2013l3%2013.5%203-13.5%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(301.32%20339.38)%20rotate(-6.95)%20scale(1.33)%22%20stroke-width%3D%221.17%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cpath%20d%3D%22M8.5%206.5c4.4%201.6%2010.6%201.6%2015%200M8.5%2025.5c4.4-1.6%2010.6-1.6%2015%200M12.2%207.8v16.4M19.8%207.8v16.4%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(-21.85%20307.35)%20rotate(-12.21)%20scale(1.11)%22%20stroke-width%3D%221.39%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cpath%20d%3D%22M16%205.3L18.82%2012.92L26.94%2013.25L20.57%2018.28L22.76%2026.1L16%2021.6L9.24%2026.1L11.43%2018.28L5.06%2013.25L13.18%2012.92Z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(398.15%20307.35)%20rotate(-12.21)%20scale(1.11)%22%20stroke-width%3D%221.39%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cpath%20d%3D%22M16%205.3L18.82%2012.92L26.94%2013.25L20.57%2018.28L22.76%2026.1L16%2021.6L9.24%2026.1L11.43%2018.28L5.06%2013.25L13.18%2012.92Z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(258.52%2010.07)%20rotate(17.49)%20scale(1.2)%22%20stroke-width%3D%221.3%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cpath%20d%3D%22M8.5%204.5h15M8.5%2027.5h15M10.2%204.5c0%206.4%2011.6%206.4%2011.6%2011.5s-11.6%205.1-11.6%2011.5M21.8%204.5c0%206.4-11.6%206.4-11.6%2011.5s11.6%205.1%2011.6%2011.5%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(258.52%20430.07)%20rotate(17.49)%20scale(1.2)%22%20stroke-width%3D%221.3%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cpath%20d%3D%22M8.5%204.5h15M8.5%2027.5h15M10.2%204.5c0%206.4%2011.6%206.4%2011.6%2011.5s-11.6%205.1-11.6%2011.5M21.8%204.5c0%206.4-11.6%206.4-11.6%2011.5s11.6%205.1%2011.6%2011.5%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(285.27%20213.93)%20rotate(12.7)%20scale(1.21)%22%20stroke-width%3D%221.28%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cpath%20d%3D%22M4%2012L9%2010.5L14%2012.5L18%2015.5L18.5%2021.5L26%2022.5L27.5%2016.5L18%2015.5%22%2F%3E%3Ccircle%20cx%3D%224%22%20cy%3D%2212%22%20r%3D%221.6%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3Ccircle%20cx%3D%229%22%20cy%3D%2210.5%22%20r%3D%221.6%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3Ccircle%20cx%3D%2214%22%20cy%3D%2212.5%22%20r%3D%221.6%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3Ccircle%20cx%3D%2218%22%20cy%3D%2215.5%22%20r%3D%221.6%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3Ccircle%20cx%3D%2218.5%22%20cy%3D%2221.5%22%20r%3D%221.6%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3Ccircle%20cx%3D%2226%22%20cy%3D%2222.5%22%20r%3D%221.6%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3Ccircle%20cx%3D%2227.5%22%20cy%3D%2216.5%22%20r%3D%221.6%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(20.12%2021.84)%20rotate(-24.53)%20scale(1.28)%22%20stroke-width%3D%221.21%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Ccircle%20cx%3D%2216%22%20cy%3D%2216%22%20r%3D%2212%22%2F%3E%3Cpath%20d%3D%22M16%207C17.44%2014.56%2017.44%2014.56%2025%2016C17.44%2017.44%2017.44%2017.44%2016%2025C14.56%2017.44%2014.56%2017.44%207%2016C14.56%2014.56%2014.56%2014.56%2016%207Z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(20.12%20441.84)%20rotate(-24.53)%20scale(1.28)%22%20stroke-width%3D%221.21%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Ccircle%20cx%3D%2216%22%20cy%3D%2216%22%20r%3D%2212%22%2F%3E%3Cpath%20d%3D%22M16%207C17.44%2014.56%2017.44%2014.56%2025%2016C17.44%2017.44%2017.44%2017.44%2016%2025C14.56%2017.44%2014.56%2017.44%207%2016C14.56%2014.56%2014.56%2014.56%2016%207Z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(440.12%2021.84)%20rotate(-24.53)%20scale(1.28)%22%20stroke-width%3D%221.21%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Ccircle%20cx%3D%2216%22%20cy%3D%2216%22%20r%3D%2212%22%2F%3E%3Cpath%20d%3D%22M16%207C17.44%2014.56%2017.44%2014.56%2025%2016C17.44%2017.44%2017.44%2017.44%2016%2025C14.56%2017.44%2014.56%2017.44%207%2016C14.56%2014.56%2014.56%2014.56%2016%207Z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(440.12%20441.84)%20rotate(-24.53)%20scale(1.28)%22%20stroke-width%3D%221.21%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Ccircle%20cx%3D%2216%22%20cy%3D%2216%22%20r%3D%2212%22%2F%3E%3Cpath%20d%3D%22M16%207C17.44%2014.56%2017.44%2014.56%2025%2016C17.44%2017.44%2017.44%2017.44%2016%2025C14.56%2017.44%2014.56%2017.44%207%2016C14.56%2014.56%2014.56%2014.56%2016%207Z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(147.33%20231.39)%20rotate(18.79)%20scale(1.17)%22%20stroke-width%3D%221.32%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cpath%20d%3D%22M19%206a10%2010%200%201%200%206.5%2015a8%208%200%201%201-6.5-15z%22%2F%3E%3Cpath%20d%3D%22M23.5%206.9L24.38%209.29L26.92%209.39L24.93%2010.96L25.62%2013.41L23.5%2012L21.38%2013.41L22.07%2010.96L20.08%209.39L22.62%209.29Z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(361.69%20271.32)%20rotate(-10.15)%20scale(1.41)%22%20stroke-width%3D%221.1%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Ccircle%20cx%3D%2216%22%20cy%3D%2216%22%20r%3D%2210.5%22%2F%3E%3Cellipse%20cx%3D%2216%22%20cy%3D%2216%22%20rx%3D%224.6%22%20ry%3D%2210.5%22%2F%3E%3Cpath%20d%3D%22M5.5%2016h21M7.4%2010.5h17.2M7.4%2021.5h17.2%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(-15.75%20239.12)%20rotate(3.88)%20scale(1.39)%22%20stroke-width%3D%221.11%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cpath%20d%3D%22M9%2023.5a5%205%200%200%201%20.4-10a7%207%200%200%201%2013.4%201.9a4.1%204.1%200%200%201-.4%208.1z%22%2F%3E%3Cpath%20d%3D%22M24.5%203.4L25.38%205.79L27.92%205.89L25.93%207.46L26.62%209.91L24.5%208.5L22.38%209.91L23.07%207.46L21.08%205.89L23.62%205.79Z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(404.25%20239.12)%20rotate(3.88)%20scale(1.39)%22%20stroke-width%3D%221.11%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cpath%20d%3D%22M9%2023.5a5%205%200%200%201%20.4-10a7%207%200%200%201%2013.4%201.9a4.1%204.1%200%200%201-.4%208.1z%22%2F%3E%3Cpath%20d%3D%22M24.5%203.4L25.38%205.79L27.92%205.89L25.93%207.46L26.62%209.91L24.5%208.5L22.38%209.91L23.07%207.46L21.08%205.89L23.62%205.79Z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(66.92%20-16.13)%20rotate(28.11)%20scale(1.43)%22%20stroke-width%3D%221.08%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cpath%20d%3D%22M4.5%2013l3.8-3.2%203.8%203.2%203.8-3.2%203.8%203.2%203.8-3.2%203.8%203.2M4.5%2021l3.8-3.2%203.8%203.2%203.8-3.2%203.8%203.2%203.8-3.2%203.8%203.2%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(66.92%20403.87)%20rotate(28.11)%20scale(1.43)%22%20stroke-width%3D%221.08%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cpath%20d%3D%22M4.5%2013l3.8-3.2%203.8%203.2%203.8-3.2%203.8%203.2%203.8-3.2%203.8%203.2M4.5%2021l3.8-3.2%203.8%203.2%203.8-3.2%203.8%203.2%203.8-3.2%203.8%203.2%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(290.19%20121.05)%20rotate(-15.12)%20scale(1.32)%22%20stroke-width%3D%221.18%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cpath%20d%3D%22M6.5%2025.5l19-19M15.5%206.5h10v10M9.5%2015.5l7%207%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(42.18%20335.21)%20rotate(26.76)%20scale(1.05)%22%20stroke-width%3D%221.48%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cpath%20d%3D%22M4.5%2022.5L11%2015.5L17.5%2018L23%209.5L28%2013.5%22%2F%3E%3Ccircle%20cx%3D%224.5%22%20cy%3D%2222.5%22%20r%3D%221.9%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3Ccircle%20cx%3D%2211%22%20cy%3D%2215.5%22%20r%3D%221.6%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3Ccircle%20cx%3D%2217.5%22%20cy%3D%2218%22%20r%3D%221.9%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3Ccircle%20cx%3D%2223%22%20cy%3D%229.5%22%20r%3D%222.1%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3Ccircle%20cx%3D%2228%22%20cy%3D%2213.5%22%20r%3D%221.5%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(317.9%2072.51)%20rotate(-14.08)%20scale(1.18)%22%20stroke-width%3D%221.31%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2216%22%20r%3D%227.2%22%2F%3E%3Ccircle%20cx%3D%2220%22%20cy%3D%2216%22%20r%3D%227.2%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(102.46%20111.29)%20rotate(-25.3)%20scale(1.25)%22%20stroke-width%3D%221.24%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cpath%20d%3D%22M20.5%205.5a10.5%2010.5%200%201%200%206%2016.5a8.6%208.6%200%201%201-6-16.5z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(208.8%20261.6)%20rotate(-10.92)%20scale(1.28)%22%20stroke-width%3D%221.21%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cpath%20d%3D%22M16%203.5c4.6%203.6%206.1%208.6%204.6%2015.2h-9.2C9.9%2012.1%2011.4%207.1%2016%203.5z%22%2F%3E%3Ccircle%20cx%3D%2216%22%20cy%3D%2211%22%20r%3D%222.1%22%2F%3E%3Cpath%20d%3D%22M11.6%2015.4l-3.6%204.1v3.6l4-2.6M20.4%2015.4l3.6%204.1v3.6l-4-2.6M14%2021.8c0%202.4.9%204.4%202%205.9c1.1-1.5%202-3.5%202-5.9%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(162.26%2082.88)%20rotate(-14.71)%20scale(1.21)%22%20stroke-width%3D%221.28%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cpath%20d%3D%22M6%2025.5h20M6%2020.5h6.4a5.2%205.2%200%201%201%207.2%200H26%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(214.93%20-32.78)%20rotate(-4.32)%20scale(1.21)%22%20stroke-width%3D%221.28%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Ccircle%20cx%3D%2214%22%20cy%3D%2217.5%22%20r%3D%228%22%2F%3E%3Cpath%20d%3D%22M6.6%2015.6c4.6%201.8%2010%201.6%2014.6-1.2%22%2F%3E%3Ccircle%20cx%3D%2226.5%22%20cy%3D%226.5%22%20r%3D%222.4%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(214.93%20387.22)%20rotate(-4.32)%20scale(1.21)%22%20stroke-width%3D%221.28%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Ccircle%20cx%3D%2214%22%20cy%3D%2217.5%22%20r%3D%228%22%2F%3E%3Cpath%20d%3D%22M6.6%2015.6c4.6%201.8%2010%201.6%2014.6-1.2%22%2F%3E%3Ccircle%20cx%3D%2226.5%22%20cy%3D%226.5%22%20r%3D%222.4%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(351.95%20350.2)%20rotate(23.1)%20scale(1.38)%22%20stroke-width%3D%221.12%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Ccircle%20cx%3D%2210%22%20cy%3D%2216%22%20r%3D%225.2%22%2F%3E%3Cpath%20d%3D%22M15.2%2016H28M24.2%2016v4.2M27.8%2016v3.2%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(131.09%20-34.27)%20rotate(25.25)%20scale(1.22)%22%20stroke-width%3D%221.27%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Ccircle%20cx%3D%2216%22%20cy%3D%2216%22%20r%3D%226.6%22%2F%3E%3Cpath%20d%3D%22M29.94%2012L29.98%2012.23L29.99%2012.47L29.96%2012.71L29.89%2012.97L29.78%2013.23L29.63%2013.51L29.45%2013.78L29.23%2014.07L28.97%2014.36L28.68%2014.65L28.35%2014.95L27.99%2015.25L27.6%2015.56L27.17%2015.86L26.71%2016.16L26.23%2016.47L25.71%2016.77L25.17%2017.07L24.61%2017.37L24.02%2017.66L23.41%2017.95L22.78%2018.24L22.13%2018.52L21.46%2018.79L20.78%2019.05L20.08%2019.31L19.38%2019.55L18.66%2019.79L17.94%2020.01L17.21%2020.23L16.48%2020.43L15.75%2020.62L15.02%2020.8L14.29%2020.97L13.56%2021.12L12.85%2021.26L12.14%2021.38L11.44%2021.49L10.75%2021.58L10.08%2021.66L9.43%2021.72L8.79%2021.77L8.17%2021.8L7.57%2021.82L7%2021.82L6.45%2021.8L5.93%2021.77L5.44%2021.72L4.97%2021.66L4.54%2021.58L4.13%2021.48L3.76%2021.37L3.42%2021.25L3.12%2021.11L2.85%2020.96L2.62%2020.79L2.42%2020.61L2.26%2020.42L2.14%2020.21L2.06%2020L2.02%2019.77L2.01%2019.53L2.04%2019.29L2.11%2019.03L2.22%2018.77L2.37%2018.49L2.55%2018.22L2.77%2017.93L3.03%2017.64L3.32%2017.35L3.65%2017.05L4.01%2016.75L4.4%2016.44L4.83%2016.14L5.29%2015.84L5.77%2015.53L6.29%2015.23L6.83%2014.93L7.39%2014.63L7.98%2014.34L8.59%2014.05M21.25%2010.42L21.92%2010.34L22.57%2010.28L23.21%2010.23L23.83%2010.2L24.43%2010.18L25%2010.18L25.55%2010.2L26.07%2010.23L26.56%2010.28L27.03%2010.34L27.46%2010.42L27.87%2010.52L28.24%2010.63L28.58%2010.75L28.88%2010.89L29.15%2011.04L29.38%2011.21L29.58%2011.39L29.74%2011.58L29.86%2011.79L29.94%2012%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(131.09%20385.73)%20rotate(25.25)%20scale(1.22)%22%20stroke-width%3D%221.27%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Ccircle%20cx%3D%2216%22%20cy%3D%2216%22%20r%3D%226.6%22%2F%3E%3Cpath%20d%3D%22M29.94%2012L29.98%2012.23L29.99%2012.47L29.96%2012.71L29.89%2012.97L29.78%2013.23L29.63%2013.51L29.45%2013.78L29.23%2014.07L28.97%2014.36L28.68%2014.65L28.35%2014.95L27.99%2015.25L27.6%2015.56L27.17%2015.86L26.71%2016.16L26.23%2016.47L25.71%2016.77L25.17%2017.07L24.61%2017.37L24.02%2017.66L23.41%2017.95L22.78%2018.24L22.13%2018.52L21.46%2018.79L20.78%2019.05L20.08%2019.31L19.38%2019.55L18.66%2019.79L17.94%2020.01L17.21%2020.23L16.48%2020.43L15.75%2020.62L15.02%2020.8L14.29%2020.97L13.56%2021.12L12.85%2021.26L12.14%2021.38L11.44%2021.49L10.75%2021.58L10.08%2021.66L9.43%2021.72L8.79%2021.77L8.17%2021.8L7.57%2021.82L7%2021.82L6.45%2021.8L5.93%2021.77L5.44%2021.72L4.97%2021.66L4.54%2021.58L4.13%2021.48L3.76%2021.37L3.42%2021.25L3.12%2021.11L2.85%2020.96L2.62%2020.79L2.42%2020.61L2.26%2020.42L2.14%2020.21L2.06%2020L2.02%2019.77L2.01%2019.53L2.04%2019.29L2.11%2019.03L2.22%2018.77L2.37%2018.49L2.55%2018.22L2.77%2017.93L3.03%2017.64L3.32%2017.35L3.65%2017.05L4.01%2016.75L4.4%2016.44L4.83%2016.14L5.29%2015.84L5.77%2015.53L6.29%2015.23L6.83%2014.93L7.39%2014.63L7.98%2014.34L8.59%2014.05M21.25%2010.42L21.92%2010.34L22.57%2010.28L23.21%2010.23L23.83%2010.2L24.43%2010.18L25%2010.18L25.55%2010.2L26.07%2010.23L26.56%2010.28L27.03%2010.34L27.46%2010.42L27.87%2010.52L28.24%2010.63L28.58%2010.75L28.88%2010.89L29.15%2011.04L29.38%2011.21L29.58%2011.39L29.74%2011.58L29.86%2011.79L29.94%2012%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(186.09%20311.7)%20rotate(-7.79)%20scale(1.16)%22%20stroke-width%3D%221.34%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Ccircle%20cx%3D%2222%22%20cy%3D%2210%22%20r%3D%223.8%22%2F%3E%3Cpath%20d%3D%22M19.2%2012.8L6%2026M21.6%2014.2L12.5%2025.8M17.8%2011.4L8.2%2019.6%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(328.31%207.87)%20rotate(2.41)%20scale(1.2)%22%20stroke-width%3D%221.29%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cpath%20d%3D%22M16%205L19.17%2012.63L27.41%2013.29L21.14%2018.67L23.05%2026.71L16%2022.4L8.95%2026.71L10.86%2018.67L4.59%2013.29L12.83%2012.63Z%22%2F%3E%3Cpath%20d%3D%22M16%2011.6L17.41%2015.06L21.14%2015.33L18.28%2017.74L19.17%2021.37L16%2019.4L12.83%2021.37L13.72%2017.74L10.86%2015.33L14.59%2015.06Z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(328.31%20427.87)%20rotate(2.41)%20scale(1.2)%22%20stroke-width%3D%221.29%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cpath%20d%3D%22M16%205L19.17%2012.63L27.41%2013.29L21.14%2018.67L23.05%2026.71L16%2022.4L8.95%2026.71L10.86%2018.67L4.59%2013.29L12.83%2012.63Z%22%2F%3E%3Cpath%20d%3D%22M16%2011.6L17.41%2015.06L21.14%2015.33L18.28%2017.74L19.17%2021.37L16%2019.4L12.83%2021.37L13.72%2017.74L10.86%2015.33L14.59%2015.06Z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(81.94%2034.85)%20rotate(-1.8)%20scale(1.2)%22%20stroke-width%3D%221.29%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cpath%20d%3D%22M16%2026s-9.2-5.6-9.2-12.2a5%205%200%200%201%209.2-2.8a5%205%200%200%201%209.2%202.8C25.2%2020.4%2016%2026%2016%2026z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(81.94%20454.85)%20rotate(-1.8)%20scale(1.2)%22%20stroke-width%3D%221.29%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cpath%20d%3D%22M16%2026s-9.2-5.6-9.2-12.2a5%205%200%200%201%209.2-2.8a5%205%200%200%201%209.2%202.8C25.2%2020.4%2016%2026%2016%2026z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(-19.39%20370.85)%20rotate(-20.7)%20scale(1.32)%22%20stroke-width%3D%221.18%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cpath%20d%3D%22M22%204L23.53%207.9L27.71%208.15L24.47%2010.8L25.53%2014.85L22%2012.6L18.47%2014.85L19.53%2010.8L16.29%208.15L20.47%207.9Z%22%2F%3E%3Cpath%20d%3D%22M17%2014.5L6%2025.5M19.5%2017L12%2024.5M14.5%2012L9%2017.5%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(400.61%20370.85)%20rotate(-20.7)%20scale(1.32)%22%20stroke-width%3D%221.18%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cpath%20d%3D%22M22%204L23.53%207.9L27.71%208.15L24.47%2010.8L25.53%2014.85L22%2012.6L18.47%2014.85L19.53%2010.8L16.29%208.15L20.47%207.9Z%22%2F%3E%3Cpath%20d%3D%22M17%2014.5L6%2025.5M19.5%2017L12%2024.5M14.5%2012L9%2017.5%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(148%20146.59)%20rotate(13.33)%20scale(1.29)%22%20stroke-width%3D%221.21%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cpath%20d%3D%22M16%2027V13c0-4-2.4-6.6-5.4-6.6S5%208.6%205%2011.6s2.5%204%204.6%203M16%2013c0-4%202.4-6.6%205.4-6.6S27%208.6%2027%2011.6s-2.5%204-4.6%203%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(86.98%20234.65)%20rotate(12.92)%20scale(1.03)%22%20stroke-width%3D%221.51%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cpath%20d%3D%22M8.5%205.5c4.2%204.4%204.2%2016.6%200%2021M23.5%205.5c-4.2%204.4-4.2%2016.6%200%2021M6.5%2016h19%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(352.99%20121.69)%20rotate(14.44)%20scale(1.37)%22%20stroke-width%3D%221.13%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Crect%20x%3D%2212%22%20y%3D%2213.5%22%20width%3D%228%22%20height%3D%2213.5%22%20rx%3D%221.2%22%2F%3E%3Cpath%20d%3D%22M16%2013.5v-2.2%22%2F%3E%3Cpath%20d%3D%22M16%203.5c2.6%202.6%203.1%205.2%200%207.6c-3.1-2.4-2.6-5%200-7.6z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(237.58%2060.4)%20rotate(-13.57)%20scale(1.24)%22%20stroke-width%3D%221.25%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cellipse%20cx%3D%2216%22%20cy%3D%2217.5%22%20rx%3D%2212.5%22%20ry%3D%224.2%22%2F%3E%3Cpath%20d%3D%22M9.2%2015.8a6.8%206.6%200%200%201%2013.6%200%22%2F%3E%3Cpath%20d%3D%22M11%2024.5l-1.6%203.5M16%2025v3.6M21%2024.5l1.6%203.5%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(336.65%20223.85)%20rotate(-19.08)%20scale(1.34)%22%20stroke-width%3D%221.16%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cg%20transform%3D%22rotate(-8%2016%2016)%22%3E%3Crect%20x%3D%229%22%20y%3D%224.5%22%20width%3D%2214%22%20height%3D%2223%22%20rx%3D%222.2%22%2F%3E%3Crect%20x%3D%2211.4%22%20y%3D%227%22%20width%3D%229.2%22%20height%3D%2218%22%20rx%3D%221%22%2F%3E%3Cpath%20d%3D%22M16%2011.4C16.92%2015.08%2016.92%2015.08%2020.6%2016C16.92%2016.92%2016.92%2016.92%2016%2020.6C15.08%2016.92%2015.08%2016.92%2011.4%2016C15.08%2015.08%2015.08%2015.08%2016%2011.4Z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(241.51%20148.03)%20rotate(-19.74)%20scale(1.14)%22%20stroke-width%3D%221.36%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cpath%20d%3D%22M16%204C18.16%2013.84%2018.16%2013.84%2028%2016C18.16%2018.16%2018.16%2018.16%2016%2028C13.84%2018.16%2013.84%2018.16%204%2016C13.84%2013.84%2013.84%2013.84%2016%204Z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(303.91%20268.1)%20rotate(21.19)%20scale(1.15)%22%20stroke-width%3D%221.35%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cpath%20d%3D%22M16%2016c-2.6-3.6-4.6-5.2-7.2-5.2a5.2%205.2%200%200%200%200%2010.4c2.6%200%204.6-1.6%207.2-5.2s4.6-5.2%207.2-5.2a5.2%205.2%200%200%201%200%2010.4c-2.6%200-4.6-1.6-7.2-5.2z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(200.69%2020.66)%20rotate(23.88)%20scale(1.37)%22%20stroke-width%3D%221.13%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Ccircle%20cx%3D%226.5%22%20cy%3D%2216%22%20r%3D%223.6%22%2F%3E%3Cpath%20d%3D%22M16%2012.4a3.6%203.6%200%200%201%200%207.2z%22%20fill%3D%22%231E2A4A%22%2F%3E%3Ccircle%20cx%3D%2216%22%20cy%3D%2216%22%20r%3D%223.6%22%2F%3E%3Ccircle%20cx%3D%2225.5%22%20cy%3D%2216%22%20r%3D%223.6%22%20fill%3D%22%231E2A4A%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(200.69%20440.66)%20rotate(23.88)%20scale(1.37)%22%20stroke-width%3D%221.13%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Ccircle%20cx%3D%226.5%22%20cy%3D%2216%22%20r%3D%223.6%22%2F%3E%3Cpath%20d%3D%22M16%2012.4a3.6%203.6%200%200%201%200%207.2z%22%20fill%3D%22%231E2A4A%22%2F%3E%3Ccircle%20cx%3D%2216%22%20cy%3D%2216%22%20r%3D%223.6%22%2F%3E%3Ccircle%20cx%3D%2225.5%22%20cy%3D%2216%22%20r%3D%223.6%22%20fill%3D%22%231E2A4A%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(252.94%20294.18)%20rotate(-30.26)%20scale(1.31)%22%20stroke-width%3D%221.19%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Ccircle%20cx%3D%2216%22%20cy%3D%2213.5%22%20r%3D%229%22%2F%3E%3Cpath%20d%3D%22M9.6%2021.6h12.8l2%205H7.6z%22%2F%3E%3Cpath%20d%3D%22M11.4%2010a5.8%205.8%200%200%201%203.6-3.4%22%2F%3E%3Cpath%20d%3D%22M19%2012.7C19.56%2014.94%2019.56%2014.94%2021.8%2015.5C19.56%2016.06%2019.56%2016.06%2019%2018.3C18.44%2016.06%2018.44%2016.06%2016.2%2015.5C18.44%2014.94%2018.44%2014.94%2019%2012.7Z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(57.18%2087.86)%20rotate(6.73)%20scale(1.22)%22%20stroke-width%3D%221.27%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Ccircle%20cx%3D%2216%22%20cy%3D%2216%22%20r%3D%225.5%22%2F%3E%3Cpath%20d%3D%22M24.6%2016L28%2016M22.08%2022.08L24.49%2024.49M16%2024.6L16%2028M9.92%2022.08L7.51%2024.49M7.4%2016L4%2016M9.92%209.92L7.51%207.51M16%207.4L16%204M22.08%209.92L24.49%207.51%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(374.3%2069.95)%20rotate(-8.7)%20scale(1.28)%22%20stroke-width%3D%221.21%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Ccircle%20cx%3D%2216%22%20cy%3D%2220%22%20r%3D%226.6%22%2F%3E%3Cpath%20d%3D%22M5.5%206.5c2.5%204.6%205.6%206.8%2010.5%206.8s8-2.2%2010.5-6.8%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(111.44%20185.3)%20rotate(30.49)%20scale(1.07)%22%20stroke-width%3D%221.45%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cpath%20d%3D%22M9%209.5c3-3.5%209-4%2013-1.5s6%207.5%204%2012-7%207-12%206-8.5-5-8.5-9%201-5.5%203.5-7.5z%22%2F%3E%3Ccircle%20cx%3D%2213%22%20cy%3D%2213%22%20r%3D%222.2%22%2F%3E%3Ccircle%20cx%3D%2220%22%20cy%3D%2219%22%20r%3D%222.8%22%2F%3E%3Ccircle%20cx%3D%2219%22%20cy%3D%2211%22%20r%3D%221.2%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(140.58%20281.43)%20rotate(-5.3)%20scale(1.05)%22%20stroke-width%3D%221.48%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cpath%20d%3D%22M7.6%2018.6l14.6-8.4%202.4%204.2-14.6%208.4z%22%2F%3E%3Cpath%20d%3D%22M4.6%2020.8l3-1.7%201.5%202.6-3%201.7z%22%2F%3E%3Cpath%20d%3D%22M15.4%2018.4L10.8%2028M15.4%2018.4L20%2028M15.4%2018.4V28%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(291.93%20-27.24)%20rotate(-22.76)%20scale(1.32)%22%20stroke-width%3D%221.17%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cpath%20d%3D%22M17.2%2016L17.45%2016.17L17.63%2016.4L17.71%2016.67L17.68%2016.98L17.51%2017.29L17.21%2017.6L16.78%2017.88L16.21%2018.1L15.54%2018.26L14.78%2018.33L13.96%2018.3L13.13%2018.15L12.32%2017.89L11.57%2017.51L10.94%2017.02L10.44%2016.44L10.14%2015.77L10.04%2015.05L10.19%2014.3L10.58%2013.56L11.23%2012.85L12.12%2012.2L13.23%2011.66L14.54%2011.25L16%2010.99L17.56%2010.91L19.18%2011.03L20.77%2011.34L22.28%2011.85L23.65%2012.56L24.8%2013.43L25.69%2014.46L26.25%2015.6L26.47%2016.82L26.3%2018.07L25.73%2019.32L24.76%2020.5L23.43%2021.57L21.74%2022.48L19.77%2023.19%22%2F%3E%3Cpath%20d%3D%22M14.8%2016L14.55%2015.83L14.37%2015.6L14.29%2015.33L14.32%2015.02L14.49%2014.71L14.79%2014.4L15.22%2014.12L15.79%2013.9L16.46%2013.74L17.22%2013.67L18.04%2013.7L18.87%2013.85L19.68%2014.11L20.43%2014.49L21.06%2014.98L21.56%2015.56L21.86%2016.23L21.96%2016.95L21.81%2017.7L21.42%2018.44L20.77%2019.15L19.88%2019.8L18.77%2020.34L17.46%2020.75L16%2021.01L14.44%2021.09L12.82%2020.97L11.23%2020.66L9.72%2020.15L8.35%2019.44L7.2%2018.57L6.31%2017.54L5.75%2016.4L5.53%2015.18L5.7%2013.93L6.27%2012.68L7.24%2011.5L8.57%2010.43L10.26%209.52L12.23%208.81%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(291.93%20392.76)%20rotate(-22.76)%20scale(1.32)%22%20stroke-width%3D%221.17%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Cpath%20d%3D%22M17.2%2016L17.45%2016.17L17.63%2016.4L17.71%2016.67L17.68%2016.98L17.51%2017.29L17.21%2017.6L16.78%2017.88L16.21%2018.1L15.54%2018.26L14.78%2018.33L13.96%2018.3L13.13%2018.15L12.32%2017.89L11.57%2017.51L10.94%2017.02L10.44%2016.44L10.14%2015.77L10.04%2015.05L10.19%2014.3L10.58%2013.56L11.23%2012.85L12.12%2012.2L13.23%2011.66L14.54%2011.25L16%2010.99L17.56%2010.91L19.18%2011.03L20.77%2011.34L22.28%2011.85L23.65%2012.56L24.8%2013.43L25.69%2014.46L26.25%2015.6L26.47%2016.82L26.3%2018.07L25.73%2019.32L24.76%2020.5L23.43%2021.57L21.74%2022.48L19.77%2023.19%22%2F%3E%3Cpath%20d%3D%22M14.8%2016L14.55%2015.83L14.37%2015.6L14.29%2015.33L14.32%2015.02L14.49%2014.71L14.79%2014.4L15.22%2014.12L15.79%2013.9L16.46%2013.74L17.22%2013.67L18.04%2013.7L18.87%2013.85L19.68%2014.11L20.43%2014.49L21.06%2014.98L21.56%2015.56L21.86%2016.23L21.96%2016.95L21.81%2017.7L21.42%2018.44L20.77%2019.15L19.88%2019.8L18.77%2020.34L17.46%2020.75L16%2021.01L14.44%2021.09L12.82%2020.97L11.23%2020.66L9.72%2020.15L8.35%2019.44L7.2%2018.57L6.31%2017.54L5.75%2016.4L5.53%2015.18L5.7%2013.93L6.27%2012.68L7.24%2011.5L8.57%2010.43L10.26%209.52L12.23%208.81%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(308.78%20169.48)%20rotate(-27.49)%20scale(1.08)%22%20stroke-width%3D%221.43%22%3E%3Cg%20transform%3D%22translate(-16%20-16)%22%3E%3Ccircle%20cx%3D%2216%22%20cy%3D%2216%22%20r%3D%2212%22%2F%3E%3Ccircle%20cx%3D%2216%22%20cy%3D%2216%22%20r%3D%227.5%22%2F%3E%3Cpath%20d%3D%22M23.5%2016L28%2016M22.5%2019.75L26.39%2022M19.75%2022.5L22%2026.39M16%2023.5L16%2028M12.25%2022.5L10%2026.39M9.5%2019.75L5.61%2022M8.5%2016L4%2016M9.5%2012.25L5.61%2010M12.25%209.5L10%205.61M16%208.5L16%204M19.75%209.5L22%205.61M22.5%2012.25L26.39%2010%22%2F%3E%3Ccircle%20cx%3D%2216%22%20cy%3D%2216%22%20r%3D%221.6%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(4.61%20157.3)%20rotate(86.26)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.74L1.06%20-1.06L4.89%20-1.19L1.71%200.96L3.02%204.56L0%202.2L-3.02%204.56L-1.71%200.96L-4.89%20-1.19L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(424.61%20157.3)%20rotate(86.26)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.74L1.06%20-1.06L4.89%20-1.19L1.71%200.96L3.02%204.56L0%202.2L-3.02%204.56L-1.71%200.96L-4.89%20-1.19L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(-30%20187.11)%20rotate(84.19)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M-4%200H4M0%20-4V4%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(390%20187.11)%20rotate(84.19)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M-4%200H4M0%20-4V4%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(44.53%20371.98)%20rotate(55.72)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.12L1.06%20-1.06L4.3%20-1L1.71%200.96L2.66%204.06L0%202.2L-2.66%204.06L-1.71%200.96L-4.3%20-1L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(360.91%20212.88)%20rotate(47.61)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-5.76C1.04%20-1.04%201.04%20-1.04%205.76%200C1.04%201.04%201.04%201.04%200%205.76C-1.04%201.04%20-1.04%201.04%20-5.76%200C-1.04%20-1.04%20-1.04%20-1.04%200%20-5.76Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(276.87%20162)%20rotate(28.04)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-5.55C1%20-1%201%20-1%205.55%200C1%201%201%201%200%205.55C-1%201%20-1%201%20-5.55%200C-1%20-1%20-1%20-1%200%20-5.55Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(250.73%20105.7)%20rotate(30.3)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%221.8%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(258.19%20375.78)%20rotate(84.71)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M-4.06%200H4.06M0%20-4.06V4.06%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(216.27%2091.38)%20rotate(9.31)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-5.52C0.99%20-0.99%200.99%20-0.99%205.52%200C0.99%200.99%200.99%200.99%200%205.52C-0.99%200.99%20-0.99%200.99%20-5.52%200C-0.99%20-0.99%20-0.99%20-0.99%200%20-5.52Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(164.17%20177.91)%20rotate(79.23)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%221.38%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(122.78%2069.72)%20rotate(11.68)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M-3.28%200H3.28M0%20-3.28V3.28%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(328.81%20325.82)%20rotate(25.82)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M-3.22%200H3.22M0%20-3.22V3.22%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(303.27%20312.93)%20rotate(0.18)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.15L1.06%20-1.06L4.33%20-1.01L1.71%200.96L2.67%204.08L0%202.2L-2.67%204.08L-1.71%200.96L-4.33%20-1.01L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(14.31%20296.61)%20rotate(70.05)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.48L1.06%20-1.06L4.64%20-1.11L1.71%200.96L2.87%204.35L0%202.2L-2.87%204.35L-1.71%200.96L-4.64%20-1.11L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(434.31%20296.61)%20rotate(70.05)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.48L1.06%20-1.06L4.64%20-1.11L1.71%200.96L2.87%204.35L0%202.2L-2.87%204.35L-1.71%200.96L-4.64%20-1.11L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(102.51%2015.43)%20rotate(77.83)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-3.96L1.06%20-1.06L4.14%20-0.95L1.71%200.96L2.56%203.92L0%202.2L-2.56%203.92L-1.71%200.96L-4.14%20-0.95L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(102.51%20435.43)%20rotate(77.83)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-3.96L1.06%20-1.06L4.14%20-0.95L1.71%200.96L2.56%203.92L0%202.2L-2.56%203.92L-1.71%200.96L-4.14%20-0.95L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(174.82%20345.46)%20rotate(37.4)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%223.32%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(93.75%20160.89)%20rotate(0.76)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%221.53%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(25.53%20194.52)%20rotate(70.08)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-5.25C0.94%20-0.94%200.94%20-0.94%205.25%200C0.94%200.94%200.94%200.94%200%205.25C-0.94%200.94%20-0.94%200.94%20-5.25%200C-0.94%20-0.94%20-0.94%20-0.94%200%20-5.25Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(445.53%20194.52)%20rotate(70.08)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-5.25C0.94%20-0.94%200.94%20-0.94%205.25%200C0.94%200.94%200.94%200.94%200%205.25C-0.94%200.94%20-0.94%200.94%20-5.25%200C-0.94%20-0.94%20-0.94%20-0.94%200%20-5.25Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(186.36%20222.02)%20rotate(24.21)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%221.66%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(-24.16%2033.17)%20rotate(34.22)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.06L1.06%20-1.06L4.24%20-0.98L1.71%200.96L2.62%204.01L0%202.2L-2.62%204.01L-1.71%200.96L-4.24%20-0.98L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(-24.16%20453.17)%20rotate(34.22)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.06L1.06%20-1.06L4.24%20-0.98L1.71%200.96L2.62%204.01L0%202.2L-2.62%204.01L-1.71%200.96L-4.24%20-0.98L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(395.84%2033.17)%20rotate(34.22)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.06L1.06%20-1.06L4.24%20-0.98L1.71%200.96L2.62%204.01L0%202.2L-2.62%204.01L-1.71%200.96L-4.24%20-0.98L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(395.84%20453.17)%20rotate(34.22)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.06L1.06%20-1.06L4.24%20-0.98L1.71%200.96L2.62%204.01L0%202.2L-2.62%204.01L-1.71%200.96L-4.24%20-0.98L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(205.36%20336.27)%20rotate(13.98)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M-3.26%200H3.26M0%20-3.26V3.26%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(346.78%2036.86)%20rotate(6.28)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%221.53%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(346.78%20456.86)%20rotate(6.28)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%221.53%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(-5.62%20-19.63)%20rotate(81.93)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-5.79C1.04%20-1.04%201.04%20-1.04%205.79%200C1.04%201.04%201.04%201.04%200%205.79C-1.04%201.04%20-1.04%201.04%20-5.79%200C-1.04%20-1.04%20-1.04%20-1.04%200%20-5.79Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(-5.62%20400.37)%20rotate(81.93)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-5.79C1.04%20-1.04%201.04%20-1.04%205.79%200C1.04%201.04%201.04%201.04%200%205.79C-1.04%201.04%20-1.04%201.04%20-5.79%200C-1.04%20-1.04%20-1.04%20-1.04%200%20-5.79Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(414.38%20-19.63)%20rotate(81.93)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-5.79C1.04%20-1.04%201.04%20-1.04%205.79%200C1.04%201.04%201.04%201.04%200%205.79C-1.04%201.04%20-1.04%201.04%20-5.79%200C-1.04%20-1.04%20-1.04%20-1.04%200%20-5.79Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(414.38%20400.37)%20rotate(81.93)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-5.79C1.04%20-1.04%201.04%20-1.04%205.79%200C1.04%201.04%201.04%201.04%200%205.79C-1.04%201.04%20-1.04%201.04%20-5.79%200C-1.04%20-1.04%20-1.04%20-1.04%200%20-5.79Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(68.7%20112.55)%20rotate(27.27)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-6.05C1.09%20-1.09%201.09%20-1.09%206.05%200C1.09%201.09%201.09%201.09%200%206.05C-1.09%201.09%20-1.09%201.09%20-6.05%200C-1.09%20-1.09%20-1.09%20-1.09%200%20-6.05Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(-7.11%20212.99)%20rotate(58.22)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%221.76%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(412.89%20212.99)%20rotate(58.22)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%221.76%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(167.05%20-21.12)%20rotate(38.37)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%222.65%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(167.05%20398.88)%20rotate(38.37)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%222.65%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(17.22%20-4.14)%20rotate(4.59)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%222.22%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(17.22%20415.86)%20rotate(4.59)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%222.22%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(437.22%20-4.14)%20rotate(4.59)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%222.22%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(437.22%20415.86)%20rotate(4.59)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%222.22%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(266.97%2062.63)%20rotate(52.18)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-5.91C1.06%20-1.06%201.06%20-1.06%205.91%200C1.06%201.06%201.06%201.06%200%205.91C-1.06%201.06%20-1.06%201.06%20-5.91%200C-1.06%20-1.06%20-1.06%20-1.06%200%20-5.91Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(154.66%20365.94)%20rotate(26.75)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%221.5%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(-20.61%2097.25)%20rotate(53.17)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%222.41%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(399.39%2097.25)%20rotate(53.17)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%222.41%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(304.7%2018.89)%20rotate(63.1)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.06L1.06%20-1.06L4.24%20-0.98L1.71%200.96L2.62%204.01L0%202.2L-2.62%204.01L-1.71%200.96L-4.24%20-0.98L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(304.7%20438.89)%20rotate(63.1)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.06L1.06%20-1.06L4.24%20-0.98L1.71%200.96L2.62%204.01L0%202.2L-2.62%204.01L-1.71%200.96L-4.24%20-0.98L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(10.83%20109.34)%20rotate(49.21)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.35L1.06%20-1.06L4.52%20-1.07L1.71%200.96L2.79%204.24L0%202.2L-2.79%204.24L-1.71%200.96L-4.52%20-1.07L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(430.83%20109.34)%20rotate(49.21)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.35L1.06%20-1.06L4.52%20-1.07L1.71%200.96L2.79%204.24L0%202.2L-2.79%204.24L-1.71%200.96L-4.52%20-1.07L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(250.36%20228.83)%20rotate(14.79)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%223.22%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(238.6%20-21.89)%20rotate(24.35)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M-3.08%200H3.08M0%20-3.08V3.08%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(238.6%20398.11)%20rotate(24.35)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M-3.08%200H3.08M0%20-3.08V3.08%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(102.97%20270.74)%20rotate(87.12)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%221.53%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(269.94%2034.03)%20rotate(6.67)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%222.75%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(269.94%20454.03)%20rotate(6.67)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%222.75%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(270.83%20257.72)%20rotate(1.86)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%221.53%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(40.12%20120.71)%20rotate(12.28)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-5.14C0.93%20-0.93%200.93%20-0.93%205.14%200C0.93%200.93%200.93%200.93%200%205.14C-0.93%200.93%20-0.93%200.93%20-5.14%200C-0.93%20-0.93%20-0.93%20-0.93%200%20-5.14Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(46%20291.35)%20rotate(60.66)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M-3.8%200H3.8M0%20-3.8V3.8%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(98.63%20355.31)%20rotate(35.12)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-5.6C1.01%20-1.01%201.01%20-1.01%205.6%200C1.01%201.01%201.01%201.01%200%205.6C-1.01%201.01%20-1.01%201.01%20-5.6%200C-1.01%20-1.01%20-1.01%20-1.01%200%20-5.6Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(194.99%20365.39)%20rotate(24.55)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%222.31%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(338.77%20149.97)%20rotate(59.9)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.62L1.06%20-1.06L4.77%20-1.15L1.71%200.96L2.95%204.46L0%202.2L-2.95%204.46L-1.71%200.96L-4.77%20-1.15L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(242.91%20175.9)%20rotate(75.12)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%221.36%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(56.68%2050.4)%20rotate(86.52)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%222.7%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(284.66%2092.78)%20rotate(0.33)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.78L1.06%20-1.06L4.93%20-1.2L1.71%200.96L3.05%204.59L0%202.2L-3.05%204.59L-1.71%200.96L-4.93%20-1.2L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(379.21%20340.02)%20rotate(74.08)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M-4.19%200H4.19M0%20-4.19V4.19%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(367.04%20312.4)%20rotate(28.55)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-5.74C1.03%20-1.03%201.03%20-1.03%205.74%200C1.03%201.03%201.03%201.03%200%205.74C-1.03%201.03%20-1.03%201.03%20-5.74%200C-1.03%20-1.03%20-1.03%20-1.03%200%20-5.74Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(132.51%20208.96)%20rotate(3.34)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.34L1.06%20-1.06L4.5%20-1.06L1.71%200.96L2.78%204.23L0%202.2L-2.78%204.23L-1.71%200.96L-4.5%20-1.06L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(233.55%2023.86)%20rotate(68.91)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%223.21%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(233.55%20443.86)%20rotate(68.91)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%223.21%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(149.17%2059.1)%20rotate(71.9)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-3.81L1.06%20-1.06L4.01%20-0.9L1.71%200.96L2.48%203.81L0%202.2L-2.48%203.81L-1.71%200.96L-4.01%20-0.9L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(165.95%20292.85)%20rotate(89.28)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%223.01%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(47.63%2013.16)%20rotate(17.59)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%221.76%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(47.63%20433.16)%20rotate(17.59)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%221.76%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(164.05%20251.31)%20rotate(3.67)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.08L1.06%20-1.06L4.26%20-0.99L1.71%200.96L2.64%204.03L0%202.2L-2.64%204.03L-1.71%200.96L-4.26%20-0.99L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(17.99%20364.77)%20rotate(63.01)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M-3.57%200H3.57M0%20-3.57V3.57%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(437.99%20364.77)%20rotate(63.01)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M-3.57%200H3.57M0%20-3.57V3.57%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(197.73%20287.18)%20rotate(32.5)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.66C0.84%20-0.84%200.84%20-0.84%204.66%200C0.84%200.84%200.84%200.84%200%204.66C-0.84%200.84%20-0.84%200.84%20-4.66%200C-0.84%20-0.84%20-0.84%20-0.84%200%20-4.66Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(228.1%20303.47)%20rotate(89.2)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.42L1.06%20-1.06L4.58%20-1.09L1.71%200.96L2.83%204.3L0%202.2L-2.83%204.3L-1.71%200.96L-4.58%20-1.09L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(84.94%2085.17)%20rotate(3.35)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-6.44C1.16%20-1.16%201.16%20-1.16%206.44%200C1.16%201.16%201.16%201.16%200%206.44C-1.16%201.16%20-1.16%201.16%20-6.44%200C-1.16%20-1.16%20-1.16%20-1.16%200%20-6.44Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(-11.7%20338.48)%20rotate(44.85)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%223.32%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(408.3%20338.48)%20rotate(44.85)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%223.32%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(-25.37%20268.41)%20rotate(19.54)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M-3.61%200H3.61M0%20-3.61V3.61%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(394.63%20268.41)%20rotate(19.54)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M-3.61%200H3.61M0%20-3.61V3.61%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(299.69%20239.77)%20rotate(20.6)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-5.03C0.91%20-0.91%200.91%20-0.91%205.03%200C0.91%200.91%200.91%200.91%200%205.03C-0.91%200.91%20-0.91%200.91%20-5.03%200C-0.91%20-0.91%20-0.91%20-0.91%200%20-5.03Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(319.93%20290.88)%20rotate(28.37)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%222.69%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(6.6%2046.83)%20rotate(10.96)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M-3.49%200H3.49M0%20-3.49V3.49%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(426.6%2046.83)%20rotate(10.96)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M-3.49%200H3.49M0%20-3.49V3.49%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(15.21%20247.3)%20rotate(17.23)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M-4.04%200H4.04M0%20-4.04V4.04%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(435.21%20247.3)%20rotate(17.23)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M-4.04%200H4.04M0%20-4.04V4.04%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(317.05%20121.92)%20rotate(79.66)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%221.33%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(279.2%20285.76)%20rotate(77.84)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M-3.73%200H3.73M0%20-3.73V3.73%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(111.85%20-12.02)%20rotate(32.62)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-5.32C0.96%20-0.96%200.96%20-0.96%205.32%200C0.96%200.96%200.96%200.96%200%205.32C-0.96%200.96%20-0.96%200.96%20-5.32%200C-0.96%20-0.96%20-0.96%20-0.96%200%20-5.32Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(111.85%20407.98)%20rotate(32.62)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-5.32C0.96%20-0.96%200.96%20-0.96%205.32%200C0.96%200.96%200.96%200.96%200%205.32C-0.96%200.96%20-0.96%200.96%20-5.32%200C-0.96%20-0.96%20-0.96%20-0.96%200%20-5.32Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(356.97%20379.51)%20rotate(81.45)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%223.35%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(62.49%20205.85)%20rotate(48.98)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%221.56%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(135.18%20171.32)%20rotate(35.46)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%221.96%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(157.91%2033.01)%20rotate(57.18)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M-4.1%200H4.1M0%20-4.1V4.1%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(157.91%20453.01)%20rotate(57.18)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M-4.1%200H4.1M0%20-4.1V4.1%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(138.32%20117.01)%20rotate(43.54)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M-4.03%200H4.03M0%20-4.03V4.03%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(209.16%20-6.12)%20rotate(59.18)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%223.1%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(209.16%20413.88)%20rotate(59.18)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%223.1%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(180.68%2051.77)%20rotate(36.83)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%221.55%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(121.79%20307.27)%20rotate(71.26)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%222.25%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(326.29%20378.32)%20rotate(53.82)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-6.37C1.15%20-1.15%201.15%20-1.15%206.37%200C1.15%201.15%201.15%201.15%200%206.37C-1.15%201.15%20-1.15%201.15%20-6.37%200C-1.15%20-1.15%20-1.15%20-1.15%200%20-6.37Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(237.82%20269.48)%20rotate(76.79)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.31L1.06%20-1.06L4.48%20-1.05L1.71%200.96L2.77%204.21L0%202.2L-2.77%204.21L-1.71%200.96L-4.48%20-1.05L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(176.76%20134.94)%20rotate(70.82)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.43L1.06%20-1.06L4.6%20-1.09L1.71%200.96L2.84%204.31L0%202.2L-2.84%204.31L-1.71%200.96L-4.6%20-1.09L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(73.59%20278.22)%20rotate(70.59)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.03L1.06%20-1.06L4.22%20-0.97L1.71%200.96L2.61%203.99L0%202.2L-2.61%203.99L-1.71%200.96L-4.22%20-0.97L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(212.75%20158.27)%20rotate(24.86)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%223.19%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(114.99%20142.96)%20rotate(55.68)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-5.8C1.04%20-1.04%201.04%20-1.04%205.8%200C1.04%201.04%201.04%201.04%200%205.8C-1.04%201.04%20-1.04%201.04%20-5.8%200C-1.04%20-1.04%20-1.04%20-1.04%200%20-5.8Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(69.84%20318.91)%20rotate(18.49)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%223.32%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(66.64%20251.22)%20rotate(71.1)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%222.44%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(31.75%20164.05)%20rotate(69)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%221.93%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(451.75%20164.05)%20rotate(69)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%221.93%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(31.3%20225.25)%20rotate(27.11)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.73L1.06%20-1.06L4.88%20-1.19L1.71%200.96L3.02%204.55L0%202.2L-3.02%204.55L-1.71%200.96L-4.88%20-1.19L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(451.3%20225.25)%20rotate(27.11)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.73L1.06%20-1.06L4.88%20-1.19L1.71%200.96L3.02%204.55L0%202.2L-3.02%204.55L-1.71%200.96L-4.88%20-1.19L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(377.13%20144.42)%20rotate(1.68)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%221.83%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(366.59%20244.79)%20rotate(64.37)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%222.77%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(345.19%2064.81)%20rotate(68.98)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M-3.76%200H3.76M0%20-3.76V3.76%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(28.42%2066.73)%20rotate(10.49)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.54L1.06%20-1.06L4.7%20-1.13L1.71%200.96L2.91%204.4L0%202.2L-2.91%204.4L-1.71%200.96L-4.7%20-1.13L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(448.42%2066.73)%20rotate(10.49)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.54L1.06%20-1.06L4.7%20-1.13L1.71%200.96L2.91%204.4L0%202.2L-2.91%204.4L-1.71%200.96L-4.7%20-1.13L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(309.92%2047.39)%20rotate(48.37)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-6.04C1.09%20-1.09%201.09%20-1.09%206.04%200C1.09%201.09%201.09%201.09%200%206.04C-1.09%201.09%20-1.09%201.09%20-6.04%200C-1.09%20-1.09%20-1.09%20-1.09%200%20-6.04Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(334.8%20183.21)%20rotate(7.04)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%221.34%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(336.42%20101.49)%20rotate(22.18)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%222.27%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(272.26%20324.97)%20rotate(81.45)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.85C0.87%20-0.87%200.87%20-0.87%204.85%200C0.87%200.87%200.87%200.87%200%204.85C-0.87%200.87%20-0.87%200.87%20-4.85%200C-0.87%20-0.87%20-0.87%20-0.87%200%20-4.85Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(174.5%207.63)%20rotate(53.46)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-3.88L1.06%20-1.06L4.07%20-0.92L1.71%200.96L2.51%203.86L0%202.2L-2.51%203.86L-1.71%200.96L-4.07%20-0.92L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(174.5%20427.63)%20rotate(53.46)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-3.88L1.06%20-1.06L4.07%20-0.92L1.71%200.96L2.51%203.86L0%202.2L-2.51%203.86L-1.71%200.96L-4.07%20-0.92L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(213.8%20226.77)%20rotate(13.23)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%223%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(108.13%2045.28)%20rotate(74.92)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%222.2%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(333.48%20254.35)%20rotate(15.89)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.04L1.06%20-1.06L4.22%20-0.97L1.71%200.96L2.61%203.99L0%202.2L-2.61%203.99L-1.71%200.96L-4.22%20-0.97L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(377.87%20-21.44)%20rotate(72.33)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.78L1.06%20-1.06L4.93%20-1.2L1.71%200.96L3.05%204.59L0%202.2L-3.05%204.59L-1.71%200.96L-4.93%20-1.2L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(377.87%20398.56)%20rotate(72.33)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.78L1.06%20-1.06L4.93%20-1.2L1.71%200.96L3.05%204.59L0%202.2L-3.05%204.59L-1.71%200.96L-4.93%20-1.2L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(88.44%20-34.02)%20rotate(70.5)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M-3.18%200H3.18M0%20-3.18V3.18%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(88.44%20385.98)%20rotate(70.5)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M-3.18%200H3.18M0%20-3.18V3.18%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(316.01%20203.47)%20rotate(50.94)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M-3.71%200H3.71M0%20-3.71V3.71%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(72.69%20346.69)%20rotate(30.37)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M-3.59%200H3.59M0%20-3.59V3.59%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(138.64%20-7.05)%20rotate(16.79)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%223.07%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(138.64%20412.95)%20rotate(16.79)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%223.07%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(150.96%20318.05)%20rotate(78.71)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%221.84%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(210.89%2051.89)%20rotate(76.52)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-5.73C1.03%20-1.03%201.03%20-1.03%205.73%200C1.03%201.03%201.03%201.03%200%205.73C-1.03%201.03%20-1.03%201.03%20-5.73%200C-1.03%20-1.03%20-1.03%20-1.03%200%20-5.73Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(15.01%20326.76)%20rotate(49.85)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.04L1.06%20-1.06L4.22%20-0.97L1.71%200.96L2.61%203.99L0%202.2L-2.61%203.99L-1.71%200.96L-4.22%20-0.97L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(435.01%20326.76)%20rotate(49.85)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.04L1.06%20-1.06L4.22%20-0.97L1.71%200.96L2.61%203.99L0%202.2L-2.61%203.99L-1.71%200.96L-4.22%20-0.97L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(119.81%20241.05)%20rotate(15.25)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-5.92C1.07%20-1.07%201.07%20-1.07%205.92%200C1.07%201.07%201.07%201.07%200%205.92C-1.07%201.07%20-1.07%201.07%20-5.92%200C-1.07%20-1.07%20-1.07%20-1.07%200%20-5.92Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(192.98%20178.34)%20rotate(9.43)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M-3.42%200H3.42M0%20-3.42V3.42%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(291.15%20366.41)%20rotate(50.83)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.74L1.06%20-1.06L4.89%20-1.19L1.71%200.96L3.02%204.56L0%202.2L-3.02%204.56L-1.71%200.96L-4.89%20-1.19L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(366.98%2098.77)%20rotate(33.76)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.14L1.06%20-1.06L4.32%20-1L1.71%200.96L2.67%204.07L0%202.2L-2.67%204.07L-1.71%200.96L-4.32%20-1L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(40.43%20-21.25)%20rotate(57.49)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-5.51C0.99%20-0.99%200.99%20-0.99%205.51%200C0.99%200.99%200.99%200.99%200%205.51C-0.99%200.99%20-0.99%200.99%20-5.51%200C-0.99%20-0.99%20-0.99%20-0.99%200%20-5.51Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(40.43%20398.75)%20rotate(57.49)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-5.51C0.99%20-0.99%200.99%20-0.99%205.51%200C0.99%200.99%200.99%200.99%200%205.51C-0.99%200.99%20-0.99%200.99%20-5.51%200C-0.99%20-0.99%20-0.99%20-0.99%200%20-5.51Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(264.07%20132.28)%20rotate(44.26)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-5.23C0.94%20-0.94%200.94%20-0.94%205.23%200C0.94%200.94%200.94%200.94%200%205.23C-0.94%200.94%20-0.94%200.94%20-5.23%200C-0.94%20-0.94%20-0.94%20-0.94%200%20-5.23Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(174.38%20106.07)%20rotate(81.7)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M-4.13%200H4.13M0%20-4.13V4.13%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(288.89%20187.59)%20rotate(60.46)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M-3.73%200H3.73M0%20-3.73V3.73%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(259.15%20201.7)%20rotate(3.43)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%222.69%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(347.63%20-10.44)%20rotate(52.63)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%221.96%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(347.63%20409.56)%20rotate(52.63)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%221.96%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(105.17%20213.1)%20rotate(80.08)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M-3.92%200H3.92M0%20-3.92V3.92%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(-8.5%209.78)%20rotate(89.97)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.79C0.86%20-0.86%200.86%20-0.86%204.79%200C0.86%200.86%200.86%200.86%200%204.79C-0.86%200.86%20-0.86%200.86%20-4.79%200C-0.86%20-0.86%20-0.86%20-0.86%200%20-4.79Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(-8.5%20429.78)%20rotate(89.97)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.79C0.86%20-0.86%200.86%20-0.86%204.79%200C0.86%200.86%200.86%200.86%200%204.79C-0.86%200.86%20-0.86%200.86%20-4.79%200C-0.86%20-0.86%20-0.86%20-0.86%200%20-4.79Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(411.5%209.78)%20rotate(89.97)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.79C0.86%20-0.86%200.86%20-0.86%204.79%200C0.86%200.86%200.86%200.86%200%204.79C-0.86%200.86%20-0.86%200.86%20-4.79%200C-0.86%20-0.86%20-0.86%20-0.86%200%20-4.79Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(411.5%20429.78)%20rotate(89.97)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.79C0.86%20-0.86%200.86%20-0.86%204.79%200C0.86%200.86%200.86%200.86%200%204.79C-0.86%200.86%20-0.86%200.86%20-4.79%200C-0.86%20-0.86%20-0.86%20-0.86%200%20-4.79Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(77.68%20182.69)%20rotate(20.69)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M-3.6%200H3.6M0%20-3.6V3.6%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(285.13%20-0.9)%20rotate(82.42)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%222.37%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(285.13%20419.1)%20rotate(82.42)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%222.37%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(162.99%20208.07)%20rotate(34.72)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M-3.37%200H3.37M0%20-3.37V3.37%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(226.59%20125.58)%20rotate(40.22)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.8C0.86%20-0.86%200.86%20-0.86%204.8%200C0.86%200.86%200.86%200.86%200%204.8C-0.86%200.86%20-0.86%200.86%20-4.8%200C-0.86%20-0.86%20-0.86%20-0.86%200%20-4.8Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(102.03%20327.81)%20rotate(74.95)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Ccircle%20cx%3D%220%22%20cy%3D%220%22%20r%3D%221.73%22%20fill%3D%22%231E2A4A%22%20stroke%3D%22none%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(-16.01%2063.29)%20rotate(27.68)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M-3.08%200H3.08M0%20-3.08V3.08%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(403.99%2063.29)%20rotate(27.68)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M-3.08%200H3.08M0%20-3.08V3.08%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(86.62%20133.98)%20rotate(62.04)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.39L1.06%20-1.06L4.56%20-1.08L1.71%200.96L2.82%204.28L0%202.2L-2.82%204.28L-1.71%200.96L-4.56%20-1.08L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(226.68%20363.61)%20rotate(21.43)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.29L1.06%20-1.06L4.46%20-1.05L1.71%200.96L2.75%204.19L0%202.2L-2.75%204.19L-1.71%200.96L-4.46%20-1.05L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(316.59%20-15.66)%20rotate(62.43)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.35L1.06%20-1.06L4.52%20-1.07L1.71%200.96L2.79%204.24L0%202.2L-2.79%204.24L-1.71%200.96L-4.52%20-1.07L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(316.59%20404.34)%20rotate(62.43)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-4.35L1.06%20-1.06L4.52%20-1.07L1.71%200.96L2.79%204.24L0%202.2L-2.79%204.24L-1.71%200.96L-4.52%20-1.07L-1.06%20-1.06Z%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(188.65%2080.13)%20rotate(35.58)%20scale(1)%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%20-5.2C0.94%20-0.94%200.94%20-0.94%205.2%200C0.94%200.94%200.94%200.94%200%205.2C-0.94%200.94%20-0.94%200.94%20-5.2%200C-0.94%20-0.94%20-0.94%20-0.94%200%20-5.2Z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E')"; }
  constructor(props) {
    super(props);
    const yes = (v) => v === true || v === 'true';
    const num = (v, d) => { const n = Number(v); return Number.isFinite(n) ? n : d; };
    const start = props.start || 'splash';
    const mineSeg = { natal: 'natal', matrix: 'matrix', numbers: 'numbers', ask: 'natal', tarot: 'tarot', runes: 'runes' }[start];
    const period = { week: 'week', month: 'month', dates: 'dates' }[start] || 'day';
    let screen = mineSeg ? 'mine' : (period !== 'day' ? 'today' : start);
    if (start === 'card') screen = 'today';
    const demoBoard=props.vr==='navN4' && props.homeNov==='true';
    const testPerson=demoBoard && !props.forecastCover?'dariya':'me';
    const filled = yes(props.filled);
    const acc = props.account || 'guest';
    this.state = {
      screen, testPerson, prevScreen: 'today', bgMode: props.bg || 'white', period, seg: mineSeg || 'natal', theme: props.theme || 'light', lang: props.lang || 'ru', account: acc,
      coach: num(props.coach, -1), coachRect: null, popup: props.popup && props.popup !== 'none' && props.popup !== 'pairPick' ? props.popup : null, chartOf: props.chartOf || 'me', olyaAdded: props.chartOf === 'olya', addSex: 'f', addSave: true,
      pairMode: props.pairMode === 'sign' || props.noChart ? 'sign' : 'date', pairA: props.pairPreset === 'others' ? 'nika' : 'me', pairB: props.pairPreset === 'others' ? 'mark' : (props.pairPreset === 'couple' ? 'dariya' : null), pairRel: props.pairRel || (props.pairPreset === 'others' ? 'friendship' : (props.pairPreset === 'couple' ? 'relationship' : 'general')), relOpen: yes(props.relOpen), pairPick: props.popup === 'pairPick' ? 'B' : null, pairNew: yes(props.pairNew), pairSignA: 11, pairSignB: 7, pairGA: 'f', pairGB: 'm', pairOwned: false,
      d: filled || props.prefill ? 6 : 15, m: filled || props.prefill ? 3 : 6, y: filled || (props.prefill && props.prefill !== 'vkNoYear') ? 1989 : 1995, prefill: props.prefill || '', pop: 0, more: true, consent: filled, noTime: yes(props.noTime),
      topic: props.topic || '', signIdx: testPerson==='dariya'?4:11, story: 'story', personTopic: 'who', plan: acc === 'plus' ? 'year' : 'month',
      card: start === 'card' ? num(props.cardStage, 0) : -1, cardPick: 1, runeCard: -1, runeCardPick: null, runeCardDone: false, runeCardProofOpen: false,
      owned: acc === 'plus', catRun: false, fresh: yes(props.fresh), ready: yes(props.fresh) ? 0 : 12,
      mstep: start === 'matrix' ? 0 : 6, stars: num(props.stars, 0), toast: null,
      moonCat: props.moonCat || 'garden', moonDay: props.moonDay != null ? num(props.moonDay, 0) : null, moonMon: props.moonMon != null ? num(props.moonMon, 0) : null, moonOp: '', moonAll: false, moonPick: props.moonDay != null ? num(props.moonDay, 0) : null, region: 'mo',
      tarotSpread: 'three', tarotStage: num(props.tarotStage, 0), tarotPicked: [3, 7, 10].slice(0, num(props.tarotPicked, 0)), tarotProofOpen: false, tarotAiLoading: false, tarotAiReady: false, tarotDeckOpen: false, tarotGalleryOpen: false, tarotGallerySuit: 'all', tarotViewerCard: null, tarotViewerPure: false, compatGauge: 'legacy', astroMsgs: null, astroDraft: '', astroBusy: false, astroContext: null, astroAskLeft: num(props.askLeft, acc === 'plus' ? 5 : 1), astroUnlimited: false, astroUnlimitedDailyUsed: 0, astroAvatarViewer: false, astroAvatarIdx: 0, astroUnread: 0, giftCode: '', fairPreOpen: false, winter: props.winter !== undefined ? yes(props.winter) : (new Date().getMonth() === 11 || new Date().getMonth() === 0), runeSpread: 'three', runeStage: 0, runePicked: [], runeProofOpen: false, runeAiLoading: false, runeAiReady: false, runeBagOpen: false, tarotQ: '', askStage: num(props.askStage, 1), askLeft: num(props.askLeft, acc === 'plus' ? 5 : 1), guideTab: props.guideTab || 'planets', guideItem: 'venus', yearOwned: yes(props.yearOwned), packSel: 'u7', shareFrom: props.shareFrom || 'tarot',
      sound: props.sound || 'sea', playing: props.playing === undefined ? true : yes(props.playing), sleepT: 20, storyId: props.storyId || 'quiet', storyEp: 0, moonNotif: { garden: true }, moonOpOpen: false, opNotif: {}, storyListen: false, testId: props.testId || 'love', testQ: num(props.testQ, 0), testAns: [], testDone: { rhythm: { key: 'evening', ans: [2, 2, 2, 2, 1, 2] } }, breathOn: true, popped: Array.from({ length: num(props.popped, 0) }, (x, i) => (i * 7) % 30),
      notif: { all: true, morning: true, special: true, answers: true, people: false, quiet: true }, notifTime: '7:00', chartsEmpty: yes(props.chartsEmpty), restoring: false, faqOpen: 0, giftPlan: 'q', giftHow: 'link', payKind: props.payKind || 'plus', payLabel: ({"plus":["NEBO Premium · 1 месяц","1 ₽"],"gift":["Подарок: NEBO Premium · 3 месяца","599 ₽"],"buyNatal":["Натальная карта · навсегда","99 ₽"],"poster":["Постер «Небо в день рождения»","49 ₽"],"year":["Год вперёд · навсегда","299 ₽"]}[props.payKind || 'plus'] || ['NEBO Premium · 1 месяц', '1 ₽'])[0], payPrice: ({"plus":["NEBO Premium · 1 месяц","1 ₽"],"gift":["Подарок: NEBO Premium · 3 месяца","599 ₽"],"buyNatal":["Натальная карта · навсегда","99 ₽"],"poster":["Постер «Небо в день рождения»","49 ₽"],"year":["Год вперёд · навсегда","299 ₽"]}[props.payKind || 'plus'] || ['NEBO Premium · 1 месяц', '1 ₽'])[1], payStage: num(props.payStage, 0), payMethod: 'card', payPack: 10, paidWhat: props.paidWhat || 'poster', posterTheme: props.posterTheme || 'light', btnStyle: props.ctaVariant || 'night', deleteOk: false, tipSel: 't1', authFrom: 'auth',
      lockVariant: props.lockVariant || 'morning', banner: props.banner && props.banner !== 'none' ? props.banner : null, loading: yes(props.loading), inboxEmpty: yes(props.inboxEmpty), signPeriod: props.signPeriod || 'today', retrying: false,
      horoTopic: 'day', horoOpen: yes(props.horoOpen), calPick: [23, 10], whoUi: props.whoUi || 'chip', glass: props.glass === 'blur' ? 'blur' : 'liquid', tabTint: props.tabTint === 'red' ? 'red' : 'navy', todayV: ['a', 'b', 'c'].indexOf(props.todayV) >= 0 ? props.todayV : (props.todayV === 'old' ? '' : 'b'), moodOpen: false, moonV: ['a', 'b', 'c'].indexOf(props.moonV) >= 0 ? props.moonV : (props.moonV === 'old' ? '' : 'b'), gbPage: num(props.gbPage, 0), gbDay: null, gbHow: false, numV: ['a', 'b', 'c'].indexOf(props.numV) >= 0 ? props.numV : 'a', fScr: props.fScr || 'list', fv: ['a', 'b', 'c'].indexOf(props.fv) >= 0 ? props.fv : '', qdV: ['a', 'b', 'c'].indexOf(props.qdV) >= 0 ? props.qdV : 'c', cardDone: props.cardDone === true || props.cardDone === 'true', pet: props.pet || 'fold_tabby', ava: Number(props.ava) || 0, avaBg: Number(props.avaBg) || 0, avaCustom: '', avaCat: props.avaCat || '', avaWhy: false, avaTries: 0, petAt: props.petAt || 'bed', petPose: !props.petAt || props.petAt === 'bed' ? 'sleep' : (['mine', 'profile', 'people', 'shop'].indexOf(props.petAt) >= 0 ? 'peek' : 'nap'), petAnim: '', qdAns: ['0', '1', '2'].indexOf(String(props.qdAns)) >= 0 ? Number(props.qdAns) : -1, qdAll: false, fWho: 'dariya', fGift: 'q', fInboxTab: 'msg', fDraft: '', fSent: [], whoOpen: yes(props.whoOpen), datesOpen: {}, phIdx: 0, promo: props.promo || ['gift', 'guide', 'poster', 'year'][21 % 4], tarotSample: yes(props.tarotSample), signsMode: props.signsMode === 'cn' ? 'cn' : 'zodiac', cnIdx: -1, runeQ: '', runeSample: yes(props.runeSample), numOwned: yes(props.numOwned), promoIdx: num(props.promoIdx, 0), promoAt: 0, visited: { today: true, 'signs:zodiac': true, 'mine:natal': true, 'mine:tarot': true, people: true, pair: true, rest: true, profile: true, moon: true, year: true },
      hold: yes(props.hold), codeN: num(props.codeFill, 0), codeState: props.codeState || 'idle', calcStep: num(props.calcStep, 0), tour: false, seen: {}, uname: (props.real && props.real.me && props.real.me.name) ? String(props.real.me.name) : (acc === 'guest' ? '' : 'Михаил'), provider: props.provider || 'ya',
      coachSet: props.coachSet || ({ natal: 'mine', matrix: 'mine', numbers: 'mine', ask: 'mine', pair: 'pair', pairResult: 'pair', signs: 'signs', rest: 'rest', moon: 'moon', tarot: 'tarot' }[start] || 'today'),
    };
    if (/^navN[1-4]$/.test(props.vr || '')) {
      this.state.navHub = 'hubN' + ({home:'Home',astro:'Astro',people:'People',more:'More',saved:'Saved'}[props.nextPage] || 'Home');
      const oldPairBoard = props.nextPage === 'people' && ['d','e','f','g'].includes(props.layout);
      if (props.vr === 'navN4' && yes(props.homeNov) && (props.nextPage === 'pair' || oldPairBoard)) {
        this.state.navHub = null;
        this.state.screen = 'pair';
        this.state.nOrigin = 'hubNPeople';
      }
      this.state.nExpanded = yes(props.nextOpen);
      if (['natal','matrix','numbers'].indexOf(props.nextPage)>=0) { this.state.navHub=null;this.state.screen='mine';this.state.seg=props.nextPage;this.state.nOrigin='hubNAstro';this.state.whoOpen=yes(props.nextOpen); }
      if (props.start === 'year' || props.nextPage === 'year') { this.state.navHub=null;this.state.screen='year';this.state.calendarYear=2027;this.state.nOrigin='hubNAstro'; }
      this.state.nRead = {};
      this.state.nDemoOwned = yes(props.nextOwned);
      this.state.nForecast = false; this.state.nOpenPost = null; this.state.nPicker = null; this.state.nCommentsOpen = {}; this.state.nComments = {}; this.state.nCommentDraft = {}; this.state.nReact = {}; this.state.nDay = false;
      if (props.vr === 'navN4') this.state.whoOpen = yes(props.nextOpen);
    }
    if (props.purchaseStart) Object.assign(this.state, props.purchaseStart, { navHub: null, nOrigin: 'hubNMore' });
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const savedRead = window.localStorage.getItem('nebo_feed_read_v1');
        if (savedRead) {
          const parsedRead = JSON.parse(savedRead);
          if (parsedRead && typeof parsedRead === 'object') {
            this.state.nRead = Object.assign({}, this.state.nRead || {}, parsedRead);
          }
        }
        const savedSeenId = window.localStorage.getItem('nebo_feed_last_seen_id_v1');
        if (savedSeenId) this.state.lastSeenFeedId = savedSeenId;
        const savedPickRaw = window.localStorage.getItem('nebo_day_card_pick_v2');
        if (savedPickRaw) {
          const parsedPick = JSON.parse(savedPickRaw);
          const todayMskIso = new Date(Date.now() + 3 * 3600000).toISOString().slice(0, 10);
          if (parsedPick && parsedPick.date === todayMskIso && [0, 1, 2].includes(parsedPick.pick)) {
            this.state.cardPick = parsedPick.pick;
            this.state.cardDone = true;
          }
        }
      }
    } catch {}
  }
  persistFeedRead(nextRead) {
    try {
      if (typeof window !== 'undefined' && window.localStorage && nextRead && typeof nextRead === 'object') {
        window.localStorage.setItem('nebo_feed_read_v1', JSON.stringify(nextRead));
      }
    } catch {}
    return nextRead;
  }
  setState(patch, callback) {
    if (this.props && this.props.noChart && typeof this.props.requestSetup === 'function' && patch && typeof patch === 'object') {
      const nextScr = patch.screen !== undefined ? patch.screen : this.state?.screen;
      const nextSeg = patch.seg !== undefined ? patch.seg : this.state?.seg;
      const nextPairMode = patch.pairMode !== undefined ? patch.pairMode : this.state?.pairMode;
      const chartOnlyScreens = new Set([
        'chapter', 'myCharts', 'ask', 'askAnswer', 'year',
        'purchases', 'friends', 'chat', 'saved',
      ]);
      const blockedMine = patch.screen === 'mine' && nextSeg !== 'runes' && nextSeg !== 'tarot';
      const blockedMineSeg = nextScr === 'mine' && patch.seg !== undefined && patch.seg !== 'runes' && patch.seg !== 'tarot';
      const blockedPairDate = patch.pairMode === 'date' || (patch.screen === 'pairResult' && nextPairMode === 'date');
      const blockedPersonalPeriod = (patch.period && patch.period !== 'day' && patch.period !== 'dates') || patch.h28Forecast === true;
      if (
        (patch.screen && chartOnlyScreens.has(patch.screen)) ||
        blockedMine || blockedMineSeg || blockedPairDate || blockedPersonalPeriod
      ) {
        this.props.requestSetup(String(patch.screen || patch.seg || patch.pairMode || patch.period || 'chart'));
        return;
      }
    }
    if (patch && typeof patch === 'object' && patch.popup && this.state && this.state.account !== 'plus' && !this.state.introRedeemed && !this.props?.noChart) {
      const LOCK_POPUPS = new Set(['buyNatal', 'buyMatrix', 'buyPair', 'buyOther', 'buyPerson', 'buySpread', 'buyYear', 'buySeason', 'moonLock', 'packs']);
      if (LOCK_POPUPS.has(String(patch.popup))) {
        const nowTs = Date.now();
        const DAY_MS = 24 * 60 * 60 * 1000;
        let lockCount = (this._lockPopupCount || 0) + 1;
        let lastLockOffer = this._lockOfferLastTs || 0;
        try {
          if (typeof window !== 'undefined' && window.localStorage) {
            lockCount = (Number(window.localStorage.getItem('nebo_premium_offer_lock_count_v2')) || 0) + 1;
            lastLockOffer = Number(window.localStorage.getItem('nebo_premium_offer_lock_last_v2')) || 0;
            window.localStorage.setItem('nebo_premium_offer_lock_count_v2', String(lockCount));
          }
        } catch {}
        this._lockPopupCount = lockCount;
        if (lockCount >= 2 && (!lastLockOffer || nowTs - lastLockOffer >= DAY_MS)) {
          this._lockPopupCount = 0;
          this._lockOfferLastTs = nowTs;
          try {
            if (typeof window !== 'undefined' && window.localStorage) {
              window.localStorage.setItem('nebo_premium_offer_lock_count_v2', '0');
              window.localStorage.setItem('nebo_premium_offer_lock_last_v2', String(nowTs));
              window.localStorage.setItem('nebo_premium_offer_last_shown_v2', String(nowTs));
            }
          } catch {}
          patch = Object.assign({}, patch, { popup: 'premiumOffer' });
        }
      }
    }
    if (patch && patch.screen && patch.screen !== 'year' && this.state?.calendarYear) {
      patch = { ...patch, calendarYear: null };
    }
    if (/^navN[1-4]$/.test(this.props.vr || '') && this.state && patch && typeof patch==='object' && !this.nRestoring) {
      const prev=this.state,next=Object.assign({},prev,patch);
      const key=x=>[x.navHub||'',x.screen,x.screen==='mine'?x.seg:'',x.screen==='today'?x.period:'',x.screen==='friends'?x.fScr:'',x.screen==='today'?x.topic:''].join('|');
      if(key(prev)!==key(next)) { this.nHistory=this.nHistory||[];this.nHistory.push({navHub:prev.navHub||null,screen:prev.screen,calendarYear:prev.calendarYear,seg:prev.seg,period:prev.period,chartOf:prev.chartOf,fScr:prev.fScr,fWho:prev.fWho,topic:prev.topic,nOrigin:prev.nOrigin||null}); }
    }
    return super.setState(patch,callback);
  }
  observeSocialChat(element) {
    this.socialViewportCleanup?.();
    this.socialViewportCleanup = null;
    this.socialChatElement = element;
    if (!element) return;
    const win = element.ownerDocument.defaultView;
    const viewport = win?.visualViewport;
    if (viewport) {
      const composer = element.querySelector('input');
      const fit = () => {
        if (this.socialChatElement !== element || !element.parentElement) return;
        const visibleBottom = viewport.offsetTop + viewport.height;
        const frameBottom = element.parentElement.getBoundingClientRect().bottom;
        const keyboard = composer === element.ownerDocument.activeElement && viewport.scale === 1 && viewport.height < win.innerHeight;
        const overlap = keyboard ? Math.max(0, frameBottom - visibleBottom) : 0;
        const log = element.querySelector('.nebo-chat-log');
        const nearEnd = log && log.scrollHeight - log.clientHeight - log.scrollTop < 36;
        element.style.setProperty('--nebo-keyboard-overlap', overlap + 'px');
        if (nearEnd) log.scrollTop = log.scrollHeight;
      };
      viewport.addEventListener('resize', fit);
      viewport.addEventListener('scroll', fit);
      element.addEventListener('focusin', fit);
      element.addEventListener('focusout', fit);
      this.socialViewportCleanup = () => {
        viewport.removeEventListener('resize', fit);
        viewport.removeEventListener('scroll', fit);
        element.removeEventListener('focusin', fit);
        element.removeEventListener('focusout', fit);
      };
      fit();
    }
    this.scrollSocialToEnd();
  }
  scrollSocialToEnd() {
    const chat = this.socialChatElement;
    if (!chat) return;
    chat.ownerDocument.defaultView?.requestAnimationFrame(() => {
      if (chat !== this.socialChatElement) return;
      const log = chat.querySelector('.nebo-chat-log');
      if (log) log.scrollTop = log.scrollHeight;
    });
  }
  readAstroDraft() {
    if (this._astroDraft !== undefined) return String(this._astroDraft);
    if (this._astroInputEl) return String(this._astroInputEl.value || '');
    return String((this.state && this.state.astroDraft) || '');
  }
  clearAstroDraft() {
    this._astroDraft = '';
    if (this._astroInputEl) this._astroInputEl.value = '';
  }
  readSocialDraft() {
    if (this._socialDraft !== undefined) return String(this._socialDraft);
    if (this._socialInputEl) return String(this._socialInputEl.value || '');
    return String((this.state && this.state.socialDraft) || '');
  }
  clearSocialDraft() {
    this._socialDraft = '';
    if (this._socialInputEl) this._socialInputEl.value = '';
  }
  observeAstroChat(element) {
    this.astroViewportCleanup?.();
    this.astroViewportCleanup = null;
    this.astroChatElement = element;
    if (!element) return;
    const win = element.ownerDocument.defaultView;
    const viewport = win?.visualViewport;
    if (viewport) {
      const composer = element.querySelector('.nb-astro-in');
      const fit = () => {
        if (this.astroChatElement !== element || !element.parentElement) return;
        const visibleBottom = viewport.offsetTop + viewport.height;
        const frameBottom = element.parentElement.getBoundingClientRect().bottom;
        const keyboard = composer === element.ownerDocument.activeElement && viewport.scale === 1 && viewport.height < win.innerHeight;
        const overlap = keyboard ? Math.max(0, frameBottom - visibleBottom) : 0;
        const log = element.querySelector('.nb-astro-log');
        const nearEnd = log && log.scrollHeight - log.clientHeight - log.scrollTop < 48;
        element.style.setProperty('--nebo-keyboard-overlap', overlap + 'px');
        if (nearEnd) log.scrollTop = log.scrollHeight;
      };
      viewport.addEventListener('resize', fit);
      viewport.addEventListener('scroll', fit);
      element.addEventListener('focusin', fit);
      element.addEventListener('focusout', fit);
      this.astroViewportCleanup = () => {
        viewport.removeEventListener('resize', fit);
        viewport.removeEventListener('scroll', fit);
        element.removeEventListener('focusin', fit);
        element.removeEventListener('focusout', fit);
      };
      fit();
    }
    this.scrollAstroToEnd();
  }
  scrollAstroToEnd() {
    const chat = this.astroChatElement;
    if (!chat) return;
    chat.ownerDocument.defaultView?.requestAnimationFrame(() => {
      if (chat !== this.astroChatElement) return;
      const log = chat.querySelector('.nb-astro-log');
      if (log) log.scrollTop = log.scrollHeight;
    });
  }
  nextBack() {
    if(this.state.popup) {this.setState({popup:null});return;}
    if(this.state.whoOpen && !this.state.nProfileFromPeople) {this.setState({whoOpen:false});return;}
    if(this.state.nArticle) {this.setState({nArticle:null});return;}
    const previous=(this.nHistory||[]).pop();
    this.nRestoring=true;this.navMode='back';
    const atPair = this.props.homeNov === 'true' && this.state.screen === 'pair' && !this.state.navHub;
    const fallbackHub = atPair ? 'hubNHome' : this.state.navHub==='hubNSaved' ? 'hubNMore' : (this.state.nOrigin||'hubNHome');
    this.setState(Object.assign({popup:null,nArticle:null,whoOpen:false},previous || {screen:'today',period:'day',navHub:fallbackHub}));
    this.nRestoring=false;
  }
  startSpaceWeather(){
    const doc=this.scroller?.ownerDocument || document;
    let active=true, pending=false, nextRead=0;
    const read=async()=>{
      if(!active || pending || doc.hidden || Date.now()<nextRead)return;
      pending=true;
      try{
        const urls = [this.props.kpUrl || '/api/app/kp-weather', '/canvas-assets/noaa-kp-snapshot.json'];
        let data = null;
        for (const url of urls) {
          if (!url) continue;
          try {
            const response = await fetch(url);
            if (!response.ok) continue;
            const parsed = await response.json();
            if (Array.isArray(parsed?.hourly) && parsed.hourly.length > 0 && Array.isArray(parsed?.weekly)) {
              data = parsed;
              break;
            }
          } catch {}
        }
        if(active && data){
          nextRead=Date.now()+3*60*60*1000;
          this.setState({kpWeather:data});
        } else {
          nextRead=Date.now()+15*60*1000;
        }
      }catch{nextRead=Date.now()+15*60*1000;}finally{pending=false;}
    };
    const clock=setInterval(()=>{if(!doc.hidden){read();this.setState({kpClock:Date.now()});}},15*60*1000);
    doc.addEventListener('visibilitychange',read);
    this.stopSpaceWeather=()=>{active=false;clearInterval(clock);doc.removeEventListener('visibilitychange',read);};
    read();
  }
  publishTelemetryView() {
    const { screen, seg, period, navHub, popup } = this.state;
    const submit=this.props.onTelemetryView;
    if (!submit) return;
    const key=[screen,seg,period,navHub,popup].join('|');
    if (this.lastTelemetryView===key && this.lastTelemetryTarget===submit) return;
    this.lastTelemetryView=key; this.lastTelemetryTarget=submit;
    submit({ screen, seg, period, navHub, popup });
  }
  componentDidMount() {
    this.publishTelemetryView();
    this.feedUnmounted = false;
    this.startSpaceWeather();
    const needsSpaceParallax = this.props.homeNov !== 'true' && typeof this.props.vr === 'string' && /^nav[A-Z]/.test(this.props.vr) && !/^navN/.test(this.props.vr);
    if (needsSpaceParallax && typeof window !== 'undefined' && !window.__nbPar) { window.__nbPar = true; let raf = 0; const put = (x, y) => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; const r = document.documentElement.style; r.setProperty('--nbpx', Math.max(-1, Math.min(1, x)).toFixed(3)); r.setProperty('--nbpy', Math.max(-1, Math.min(1, y)).toFixed(3)); }); }; window.addEventListener('pointermove', (ev) => put(ev.clientX / (window.innerWidth || 1) * 2 - 1, ev.clientY / (window.innerHeight || 1) * 2 - 1), { passive: true }); window.addEventListener('deviceorientation', (ev) => put((ev.gamma || 0) / 25, ((ev.beta || 0) - 45) / 25)); }
    const sc = Number(this.props.scroll);
    if (sc && this.scroller) this.scroller.scrollTop = sc;
    if (this.props.start === 'ask') { this.scrollToAsk(false); this.askMt = setTimeout(() => this.scrollToAsk(false), 450); }
    if (this.state.seg === 'matrix' && this.state.screen === 'mine') this.runMatrix();
    if (this.state.fresh) this.runWriting();
    if (this.props.vr) { clearInterval(this.mxT); if ((this.props.vr || '').indexOf('mx') === 0) this.setState({ mstep: 6 }); setTimeout(() => this.vrScroll(), 700); }
    if (this.props.autobuy === true || this.props.autobuy === 'true') this.loopBuy();
    if (this.state.screen === 'splash' && !this.state.hold) this.splT = setTimeout(() => this.setState({ screen: 'auth' }), 2800);
    if (this.state.screen === 'calc' && !this.state.hold) this.runCalc(false);
    if (this.state.loading && !this.state.hold) this.loadT = setTimeout(() => this.setState({ loading: false }), 2400);
    if (this.state.screen === 'tarotDeck' && this.state.tarotStage === 0 && !this.state.hold) this.deckT = setTimeout(() => this.setState({ tarotStage: 1 }), 2800);
    if (this.state.screen === 'askAnswer' && this.state.askStage === 0 && !this.state.hold) this.askT2 = setTimeout(() => this.setState({ askStage: 1 }), 2000);
    if ((this.state.popup === 'oauthYa' || this.state.popup === 'oauthVk') && !this.state.hold) this.oaT = setTimeout(() => this.setState({ popup: 'oauthOk' }), 2400);
    if (this.state.card === 1) this.flipT = setTimeout(() => this.setState({ card: 2 }), 900);
    this.measure();
    this.mt = setTimeout(() => this.measure(), 400);
    this.moonScroll(false);
    this.prevSt = { moonDay: this.state.moonDay, screen: this.state.screen, coach: this.state.coach, coachSet: this.state.coachSet, period: this.state.period };
    this.scrollMem = {}; this.prevNav = this.navKey();
    if (this.scroller) { this.onSc = () => { this.scrollMem[this.navKey()] = this.scroller.scrollTop; }; this.scroller.addEventListener('scroll', this.onSc, { passive: true }); }
    if (this.props.homeNov !== 'true') {
      this.prT = setInterval(() => { const st = this.state; if (st.screen !== 'today' || st.period !== 'day' || st.popup || st.hold || st.coach >= 0 || st.loading || Date.now() - (st.promoAt || 0) < 6000) return; this.setState({ promoIdx: (st.promoIdx || 0) + 1 }); }, 6500);
    }
    this.phT = setInterval(() => { const st = this.state; if (st.screen === 'today' && st.period === 'dates' && !st.topic) this.setState({ phIdx: st.phIdx + 1 }); }, 2600);
    this.proactiveT = setTimeout(() => this.maybeTriggerAstroProactive(false), 3200);
  }
  markVisit() { const st = this.state; const k = st.screen === 'mine' ? 'mine:' + st.seg : st.screen === 'signs' ? 'signs:' + (st.signsMode || 'zodiac') : st.screen; const seen = st.visited || {}; const add = [k].concat(st.popup ? ['pop:' + st.popup] : []).filter((x) => !seen[x]); if (add.length) this.setState({ visited: Object.assign({}, seen, Object.fromEntries(add.map((x) => [x, true]))) }); }
  h28ChangeForecast(open, startHeight, pulse=false) {
    const panel=this.h28Reveal;
    if (!panel) { this.setState({h28Forecast:open}); return; }
    const from=startHeight??panel.getBoundingClientRect().height;
    const target=open?panel.firstElementChild.offsetHeight:0;
    this.h28Motion?.cancel();
    panel.setAttribute('data-motion','');
    panel.style.height=target+'px';
    this.setState({h28Forecast:open});
    if(pulse){
      try {
        const feedback=window.Telegram?.WebApp?.HapticFeedback;
        if(feedback)feedback.impactOccurred('light');
        else navigator.vibrate?.(8);
      } catch {}
    }
    const finish=()=>{
      panel.style.removeProperty('height');
      panel.removeAttribute('data-motion');
      this.h28Motion=null;
    };
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches || !panel.animate || Math.abs(from-target)<1){
      requestAnimationFrame(finish);
      return;
    }
    this.h28Motion=panel.animate([{height:from+'px'},{height:target+'px'}],{duration:320,easing:'cubic-bezier(.22,.82,.27,1)'});
    this.h28Motion.onfinish=finish;
  }

  navKey() {
    const st = this.state;
    const modern = this.props.homeNov === 'true';
    return [modern ? st.navHub : '', st.screen, st.screen === 'today' ? st.period : '',
      st.screen === 'mine' ? st.seg + ':' + st.chartOf : '',
      st.screen === 'story' ? String(st.storyId || '') : '',
      st.screen === 'today' && st.period === 'dates' ? st.topic : '',
      modern && st.screen === 'friends' ? st.fScr + (st.fScr === 'socialChat' ? ':' + st.fWho : '') : ''].join('|');
  }
  navScroll() { const k = this.navKey(); if (k === this.prevNav || !this.scroller) return; const mode = this.navMode; this.navMode = null; this.prevNav = k; const keep = mode === 'back' || mode === 'tab'; this.scroller.scrollTop = keep ? (this.scrollMem[k] || 0) : 0; }
  componentDidUpdate(_props, priorState) {
    this.publishTelemetryView();
    if (this.props.onWelcomeHome && (priorState.screen !== this.state.screen || priorState.navHub !== this.state.navHub || priorState.popup !== this.state.popup || priorState.period !== this.state.period)) this.props.onWelcomeHome(this);
    this.navScroll(); this.markVisit(); this.syncSound(); this.syncPlayerTick(); const st = this.state, ps = this.prevSt || {}; this.prevSt = { moonDay: st.moonDay, screen: st.screen, coach: st.coach, coachSet: st.coachSet, period: st.period }; if (ps.moonDay !== st.moonDay || (ps.screen !== st.screen && st.screen === 'moon')) this.moonScroll(true); if (ps.coach !== st.coach || ps.coachSet !== st.coachSet || ps.screen !== st.screen || ps.period !== st.period) this.measure(); }
  mountScene(slot,node) {
        this.sceneSlots ||= {};
        const previous=this.sceneSlots[slot];
        if(previous?.node===node) return;
        previous?.cleanup();delete this.sceneSlots[slot];
        if(!node) return;
        const doc=node.ownerDocument,motion=doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)');
        let visible=false;
        const play=()=>{if(visible && !doc.hidden && !motion.matches){node.muted=true;node.play().catch(()=>{});}else node.pause();};
        const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;play();});
        const sourceObserver=new MutationObserver(()=>{node.load();play();});
        sourceObserver.observe(node,{attributes:true,attributeFilter:['src']});
        observer.observe(node);doc.addEventListener('visibilitychange',play);motion.addEventListener('change',play);node.addEventListener('canplay',play);
        this.sceneSlots[slot]={node,cleanup:()=>{sourceObserver.disconnect();observer.disconnect();node.pause();doc.removeEventListener('visibilitychange',play);motion.removeEventListener('change',play);node.removeEventListener('canplay',play);}};
      
  }
  syncAstroFilms(scope, enabled = true) {
    scope.querySelectorAll('video:not(.ast-daily-shot)').forEach(clip => {
      const visible = clip.closest('.g-animate-item')?.classList.contains('g-in-view');
      if (enabled && visible && !clip.ownerDocument.hidden && clip.isConnected && !clip.ownerDocument.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        clip.muted = true;
        clip.playsInline = true;
        if (clip.paused) clip.play().catch(() => {});
      } else {
        clip.pause();
      }
    });
  }
  observeAstroStudy(root) {
    if (root === this.astroStudyRoot) return;
    this.astroStudyObserver?.disconnect();
    clearInterval(this.astroPreviewTimer);
    const previous = this.astroStudyRoot;
    if (previous) {
      previous.ownerDocument.removeEventListener('visibilitychange', this.refreshAstroFilms);
      this.syncAstroFilms(previous, false);
    }
    this.astroStudyRoot = root;
    if (!root) return;
    if (['a','b'].includes(this.props.natalStyle)) requestAnimationFrame(()=>{
      const card=root.querySelector('.g-natal'),scroll=root.closest('.nbs');
      if(card && scroll) scroll.scrollTop+=card.getBoundingClientRect().top-scroll.getBoundingClientRect().top-145;
    });
    this.refreshAstroFilms = () => {
      root.toggleAttribute('data-document-hidden',root.ownerDocument.hidden);
      this.syncAstroFilms(root);
    };
    this.refreshAstroFilms();
    root.ownerDocument.addEventListener('visibilitychange', this.refreshAstroFilms);
    this.astroStudyObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        entry.target.classList.toggle('g-in-view', entry.isIntersecting && entry.intersectionRatio >= .2);
        this.syncAstroFilms(entry.target);
      }
    }, {root:root.closest('.nbs'), threshold:.2});
    root.querySelectorAll('.g-animate-item,.g-card').forEach(card=>this.astroStudyObserver.observe(card));
    const slides = root.querySelectorAll('[data-auto-preview]');
    if (!slides.length) return;
    const nextAt = new WeakMap();
    this.astroPreviewTimer = setInterval(()=>{
      if (root.ownerDocument.hidden || !root.isConnected) return;
      for (const card of slides) {
        if (!card.classList.contains('g-in-view') || card.matches(':hover,:focus-visible')) {
          nextAt.delete(card);
          continue;
        }
        const now = Date.now();
        const interval = card.dataset.autoPreview === 'dates' ? 5900 : card.dataset.autoPreview === 'moon' ? 6700 : 7500;
        if (!nextAt.has(card)) {
          nextAt.set(card, now+interval);
          continue;
        }
        if (now < nextAt.get(card)) continue;
        const items = Array.from(card.querySelectorAll('.ast-auto-slide'));
        if (items.length < 2) continue;
        const index = (Number(card.dataset.visibleSlide)+1)%items.length;
        card.dataset.visibleSlide=String(index);
        items.forEach((slide,i)=>{
          slide.dataset.current=String(i===index);
          slide.setAttribute('aria-hidden',String(i!==index));
        });
        nextAt.set(card, now+interval);
      }
    }, 300);
  }
  setGRestPlayback() {
    const clip = this.gRestClip;
    if (!clip) return;
    if (this.gRestVisible && !clip.ownerDocument.hidden) clip.play().catch(() => {});
    else clip.pause();
  }
  observeGRest(clip) {
    if (clip === this.gRestClip) return;
    this.gRestObserver?.disconnect();
    this.gRestClip?.ownerDocument.removeEventListener('visibilitychange', this.gRestVisibilityChange);
    this.gRestClip?.pause();
    this.gRestClip = clip;
    this.gRestVisible = false;
    if (!clip) return;
    clip.muted = true;
    clip.playsInline = true;
    this.gRestVisibilityChange = () => this.setGRestPlayback();
    clip.ownerDocument.addEventListener('visibilitychange', this.gRestVisibilityChange);
    this.gRestObserver = new IntersectionObserver(([entry]) => {
      if (entry.target !== this.gRestClip) return;
      this.gRestVisible = entry.isIntersecting && entry.intersectionRatio >= .35;
      this.setGRestPlayback();
    }, {root:clip.closest('.nbs'), threshold:.35});
    this.gRestObserver.observe(clip);
  }
  stopGPreviewTimers() {
    this.gPreviewTimers?.forEach(timer=>clearInterval(timer));
    this.gPreviewTimers = [];
  }
  observeGMorePreviews(root) {
    if (root === this.gMorePreviewRoot) return;
    this.gMorePreviewObserver?.disconnect();
    this.stopGPreviewTimers();
    this.gMorePreviewRoot = root;
    if (!root) return;
    const doc = root.ownerDocument;
    const scroller = root.closest('.nbs');
    this.gMorePreviewObserver = new IntersectionObserver(([entry]) => {
      if (entry.target !== this.gMorePreviewRoot) return;
      this.stopGPreviewTimers();
      if (!entry.isIntersecting || entry.intersectionRatio < .45) return;
      this.gPreviewTimers = [...root.querySelectorAll('[data-preview-cycle]')].map(card => setInterval(() => {
        if (!card.isConnected || doc.hidden || card.matches(':focus-visible')) return;
        const slides = [...card.querySelectorAll('.g-preview-slide')];
        if (slides.length < 2) return;
        const index = slides.findIndex(slide=>slide.dataset.active==='true');
        if (index >= 0) slides[index].dataset.active = 'false';
        slides[(index + 1) % slides.length].dataset.active = 'true';
      }, Number(card.dataset.previewCycle)));
    }, {root:scroller, threshold:.45});
    this.gMorePreviewObserver.observe(root);
  }
  observeCatalog(root) {
    if (root === this.catalogRoot) return;
    this.catalogObserver?.disconnect();
    this.catalogScroller?.removeEventListener('scroll', this.catalogOnScroll);
    clearTimeout(this.catalogScrollTimer);
    this.catalogRoot = root;
    if (!root) return;
    this.catalogObserver = new IntersectionObserver(entries => {
      for (const entry of entries) entry.target.classList.toggle('is-visible', entry.isIntersecting);
    }, { threshold: .15 });
    root.querySelectorAll('.nebo-feature').forEach(card => this.catalogObserver.observe(card));
    this.catalogScroller = root.closest('.nbs');
    let catalogScrolling = false;
    this.catalogOnScroll = () => {
      if (!catalogScrolling) {
        catalogScrolling = true;
        root.classList.add('is-scrolling');
      }
      clearTimeout(this.catalogScrollTimer);
      this.catalogScrollTimer = setTimeout(() => {
        catalogScrolling = false;
        root.classList.remove('is-scrolling');
      }, 140);
    };
    this.catalogScroller?.addEventListener('scroll', this.catalogOnScroll, { passive:true });
  }
  feedViewRef(postId) {
    if (!this.props.feedCommunity || typeof IntersectionObserver === 'undefined') return undefined;
    this.feedViewRefs ||= new Map();
    this.feedViewElements ||= new Map();
    this.feedViewTimers ||= new Map();
    this.feedSentViews ||= new Set();
    if (!this.feedViewObserver) this.feedViewObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const id = entry.target.getAttribute('data-next-post');
        if (!id) continue;
        clearTimeout(this.feedViewTimers.get(entry.target));
        this.feedViewTimers.delete(entry.target);
        if (!entry.isIntersecting || entry.intersectionRatio < .25 || this.feedSentViews.has(id)) continue;
        const timer = setTimeout(() => {
          this.feedViewTimers.delete(entry.target);
          if (this.feedUnmounted || document.visibilityState === 'hidden' || this.feedSentViews.has(id)) return;
          this.feedSentViews.add(id);
          Promise.resolve(this.props.feedCommunity.recordView(id))
            .then((ok) => { if (!ok) this.feedSentViews.delete(id); })
            .catch(() => this.feedSentViews.delete(id));
        }, 800);
        this.feedViewTimers.set(entry.target, timer);
      }
    }, { threshold: [.25] });
    if (!this.feedViewRefs.has(postId)) this.feedViewRefs.set(postId, (node) => {
      const previous = this.feedViewElements.get(postId);
      if (previous) {
        this.feedViewObserver.unobserve(previous);
        clearTimeout(this.feedViewTimers.get(previous));
        this.feedViewTimers.delete(previous);
      }
      if (!node) { this.feedViewElements.delete(postId); return; }
      this.feedViewElements.set(postId, node);
      this.feedViewObserver.observe(node);
    });
    return this.feedViewRefs.get(postId);
  }
  componentWillUnmount() { this.stopSpaceWeather?.(); this.socialViewportCleanup?.(); this.astroViewportCleanup?.(); this.feedViewObserver?.disconnect(); for (const timer of (this.feedViewTimers || new Map()).values()) clearTimeout(timer); this.feedUnmounted = true; cancelAnimationFrame(this.newsReadFrame);Object.values(this.sceneSlots || {}).forEach(slot=>slot.cleanup());this.sceneSlots={};this.observeGRest(null); this.observeGMorePreviews(null); this.observeAstroStudy(null); this.observeCatalog(null); this.h28Motion?.cancel(); if (this.scroller && this.onSc) this.scroller.removeEventListener('scroll', this.onSc); [this.mt, this.askMt, this.askScT, this.flipT, this.buyT, this.loopT, this.toastT, this.splT, this.oaT, this.codeT2, this.codeT3, this.deckT, this.askT, this.askT2, this.payT, this.restT, this.loadT, this.retryT].forEach(clearTimeout); [this.mxT, this.wrT, this.calcT, this.codeT, this.phT, this.prT, this.playerTick].forEach(clearInterval); }
  syncPlayerTick() {
    const s = this.state || {};
    const active = s.screen === 'player' && !!s.playing;
    if (active && !this.playerTick) {
      this.playerTick = setInterval(() => {
        if (!this.state || this.state.screen !== 'player' || !this.state.playing) {
          clearInterval(this.playerTick);
          this.playerTick = null;
          return;
        }
        this.setState({ playerSec: (Number(this.state.playerSec) || 0) + 1 });
      }, 1000);
    } else if (!active && this.playerTick) {
      clearInterval(this.playerTick);
      this.playerTick = null;
    }
  }
  moonScroll(smooth) { const el = this.el_moonDays; if (!el) return; const win0 = typeof this._moonStripFrom === 'number' ? this._moonStripFrom : 0; const curDay = typeof this.state.moonDay === 'number' ? this.state.moonDay : (typeof this._moonTodayIdx === 'number' ? this._moonTodayIdx : win0); const left = Math.max(0, (curDay - win0 - 2) * 52); try { el.scrollTo({ left, behavior: smooth ? 'smooth' : 'auto' }); } catch (e) { el.scrollLeft = left; } }
  syncSound() {
    const AM = this.props.ambient;
    if (!AM) return;
    const s = this.state;
    const want = s.screen === 'player' ? s.sound : null;
    if (want === (this.soundOn || null)) return;
    this.soundOn = want;
    if (!want) { AM.stop(); return; }
    AM.play(want);
    AM.timer(s.sleepT || null);
    if (!s.playing) this.setState({ playing: true });
  }
  coachKeys() { return { today: ['hero', 'why', 'seg', 'chip', 'tabs', null], signs: ['signStage', 'signPeriods', 'signShare'], mine: ['whoRow', 'mineSeg', 'wheel'], pair: ['pairSlots', 'pairModeSw', 'pairRels'], rest: ['restHero', 'restShelf'], moon: ['moonDays', 'moonCats', 'moonMonth'], tarot: ['tarotDeck', 'tarotSpreads'] }; }
  runCalc(withChart) {
    clearInterval(this.calcT);
    this.setState({ screen: 'calc', calcStep: 0 });
    this.calcT = setInterval(() => {
      const n = this.state.calcStep + 1;
      if (n <= 4) { this.setState({ calcStep: n }); return; }
      clearInterval(this.calcT);
      this.setState({ screen: 'today', period: 'day', coach: 0, coachSet: 'today', coachRect: null, fresh: withChart, ready: withChart ? 0 : 12 });
      if (withChart) this.runWriting();
    }, 900);
  }
  mskDayKeyNow() { const d = new Date(Date.now() + 3 * 3600000); return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0'); }
  mskMonthKeyNow() { return this.mskDayKeyNow().slice(0, 7); }
  premiumOracleUsed() {
    if (this.props.oracle && typeof this.props.oracle.premiumUsed === 'function') return this.props.oracle.premiumUsed();
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const stored = JSON.parse(window.localStorage.getItem('nebo.oracle.premium.month.v1') || 'null');
        if (stored && stored.month === this.mskMonthKeyNow() && Number.isFinite(stored.used)) return Number(stored.used);
      }
    } catch {}
    return Number(this.state && this.state.premOracleUsed) || 0;
  }
  consumeOracleSpread(kind) {
    const isPlus = (this.props.real ? this.props.real.account === 'plus' : this.state.account === 'plus');
    const bal = Number(this.state.spreadBalance || 0);
    if (isPlus) {
      const used = this.premiumOracleUsed();
      if (used < 15) {
        if (this.props.oracle && this.props.oracle.markUse) this.props.oracle.markUse(kind);
        else {
          try { if (typeof window !== 'undefined' && window.localStorage) window.localStorage.setItem('nebo.oracle.premium.month.v1', JSON.stringify({ month: this.mskMonthKeyNow(), used: used + 1 })); } catch {}
        }
        return { premOracleUsed: used + 1 };
      }
      if (bal > 0) return { spreadBalance: bal - 1 };
      return {};
    }
    if (this.props.oracle && this.props.oracle.markUse) this.props.oracle.markUse(kind);
    if (bal > 0) return { spreadBalance: bal - 1 };
    return { readWeekUsed: true };
  }
  isOracleDrawSelection(kind) { return this.state.screen === 'mine' && this.state.seg === kind; }
  async beginPurchasedOracle(kind) {
    if (!this.props.useOracleCredit || this._oracleCreditBusy) return;
    this._oracleCreditBusy = true;
    const origin = this.state.screen;
    const originSegment = this.state.seg;
    const selection = kind === 'tarot' ? this.state.tarotSpread : this.state.runeSpread;
    this.setState({ popup: null, payStage: 0 });
    try {
      const result = await this.props.useOracleCredit(kind, selection || 'three', this);
      if (!result || this.state.screen !== origin || this.state.seg !== originSegment) return;
      if (kind === 'tarot') this.startDeck(result.spreadId);
      else this.startRuneBag(result.spreadId);
      result.done();
    } catch {
      this.toast('Ответ о раскладе не пришёл. Нажми «Продолжить расклад»: повторно его не спишем.');
    } finally { this._oracleCreditBusy = false; }
  }
  startDeck(creditSpread = null) { clearTimeout(this.deckT); const spreadId = creditSpread || (this.state && this.state.tarotSpread) || 'three'; this.sealedTarotFan = dealTarotFan(spreadId, this.mskDayKeyNow(), 13); this.resolvedTarotSpread = null; const patchUse = creditSpread ? {} : this.consumeOracleSpread('tarot'); this.setState(Object.assign({ screen: 'tarotDeck', tarotSpread: spreadId, tarotStage: 0, tarotPicked: [], tarotProofOpen: false, tarotAiLoading: false, tarotAiReady: false, tarotQNeed: false, fairPreOpen: false, tarotSample: false, popup: null }, patchUse)); this.deckT = setTimeout(() => this.setState({ tarotStage: 1 }), 1900); }
  startRuneBag(creditSpread = null) { clearTimeout(this.runeT); const spreadId = creditSpread || (this.state && this.state.runeSpread) || 'three'; this.sealedRuneBag = dealRuneBag(this.mskDayKeyNow(), 9, undefined, spreadId); this.resolvedRuneSpread = null; const patchUse = creditSpread ? {} : this.consumeOracleSpread('runes'); this.setState(Object.assign({ screen: 'runeDeck', runeSpread: spreadId, runeStage: 0, runePicked: [], runeProofOpen: false, runeAiLoading: false, runeAiReady: false, fairPreOpen: false, runeSample: false, popup: null }, patchUse)); this.runeT = setTimeout(() => this.setState({ runeStage: 1 }), 1500); }
  fetchOracleInterpretation(kind, spreadId, spreadTitle, question, items) {
    if (typeof fetch !== 'function') return;
    const seq = (this._oracleReqSeq = (this._oracleReqSeq || 0) + 1);
    const url = this.props && typeof this.props.resolveApiUrl === 'function'
      ? this.props.resolveApiUrl('/api/content/oracle/interpret')
      : '/api/content/oracle/interpret';
    if (kind === 'tarot') this.setState({ tarotAiLoading: true, tarotAiReady: false });
    else this.setState({ runeAiLoading: true, runeAiReady: false });
    const st = this.state || {};
    const meEntry = st.realData && Array.isArray(st.realData.people)
      ? st.realData.people.find((p) => p && p.key === 'me')
      : null;
    const me = meEntry && meEntry.who ? meEntry.who : null;
    const natRows = me && Array.isArray(me.nat) ? me.nat : [];
    const hasChart = Boolean(me && !st.guestBrowse && natRows.length > 0);
    let memory = [];
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const rawMem = window.localStorage.getItem('nebo.tarot.readerMemory.v1');
        const parsed = rawMem ? JSON.parse(rawMem) : [];
        if (Array.isArray(parsed)) memory = parsed.slice(0, 5);
      }
    } catch { /* ignore */ }
    const userContext = {
      hasChart,
      name: hasChart ? String(st.uname || me.name || '') : '',
      sunSign: hasChart ? String((natRows.find((r) => r[0] === 'sun') || [])[3] || '') : '',
      moonSign: hasChart ? String((natRows.find((r) => r[0] === 'moon') || [])[3] || '') : '',
      ascSign: hasChart ? String(me.ascSign || '') : '',
      memory,
    };
    fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ kind, spreadId, spreadTitle, question, items, userContext }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (this._oracleReqSeq !== seq) return;
        if (!data || !Array.isArray(data.items) || data.items.length !== items.length) {
          this.setState(kind === 'tarot' ? { tarotAiLoading: false } : { runeAiLoading: false });
          return;
        }
        if (kind === 'tarot' && this.resolvedTarotSpread) {
          this.resolvedTarotSpread = Object.assign({}, this.resolvedTarotSpread, {
            reading: this.resolvedTarotSpread.reading.map((row, idx) => [row[0], row[1], String(data.items[idx] || row[2])]),
            meaning: String(data.meaning || this.resolvedTarotSpread.meaning),
            advice: String(data.advice || this.resolvedTarotSpread.advice),
          });
          this.setState({ tarotAiLoading: false, tarotAiReady: true });
        } else if (kind === 'runes' && this.resolvedRuneSpread) {
          this.resolvedRuneSpread = Object.assign({}, this.resolvedRuneSpread, {
            cast: this.resolvedRuneSpread.cast.map((row, idx) => [row[0], row[1], String(data.items[idx] || row[2])]),
            meaning: String(data.meaning || this.resolvedRuneSpread.meaning),
            advice: String(data.advice || this.resolvedRuneSpread.advice),
          });
          this.setState({ runeAiLoading: false, runeAiReady: true });
        }
      })
      .catch(() => {
        if (this._oracleReqSeq !== seq) return;
        this.setState(kind === 'tarot' ? { tarotAiLoading: false } : { runeAiLoading: false });
      });
  }
  wheelTap(e) {
    const W = this.wheelHit, el = this.el_wheel; if (!W || !el || !e || e.clientX === undefined) return;
    const b = el.getBoundingClientRect(); if (!b.width) return;
    const k = 350 / b.width, x = (e.clientX - b.left) * k, y = (e.clientY - b.top) * k;
    const near = (arr, d0) => { let best = null, bd = d0; arr.forEach((q) => { const d = Math.hypot(q[0] - x, q[1] - y); if (d < bd) { bd = d; best = q[2]; } }); return best; };
    const lab = near(W.labels, 14); if (lab) { this.setState({ popup: 'planet_' + lab }); return; }
    const pl = near(W.planets, 17); if (pl) { this.setState({ popup: 'planet_' + pl }); return; }
    const dx = x - 175, dy = 175 - y, rr = Math.hypot(dx, dy); if (rr > 173) return;
    const lon = ((Math.atan2(dy, dx) * 180 / Math.PI - 180 + W.asc) % 360 + 720) % 360;
    if (rr >= 140) { this.setState({ popup: 'sign_' + Math.floor(lon / 30) }); return; }
    if (rr >= 58) { const C = W.cusps; for (let i = 0; i < 12; i++) { const span = ((C[(i + 1) % 12] - C[i]) % 360 + 360) % 360; if ((((lon - C[i]) % 360) + 360) % 360 < span) { this.setState({ popup: 'house_' + (i + 1) }); return; } } return; }
    this.setState({ popup: 'aspects' });
  }
  scrollToAsk(smooth) { const el = this.el_askBox, sc = this.scroller; if (!el || !sc) return; const k = this.rootEl ? (this.rootEl.getBoundingClientRect().width / 390 || 1) : 1; const top = Math.max(0, Math.round((el.getBoundingClientRect().top - sc.getBoundingClientRect().top) / k + sc.scrollTop - 64)); if (smooth) { try { sc.scrollTo({ top, behavior: 'smooth' }); return; } catch (e) { /* old browsers jump */ } } sc.scrollTop = top; }
  toAsk() { this.setState({ popup: null, screen: 'mine', seg: 'natal' }); clearTimeout(this.askScT); this.askScT = setTimeout(() => this.scrollToAsk(true), 120); }
  openTarotViewer(cardOrSlug) {
    let found = null;
    if (cardOrSlug && typeof cardOrSlug === 'object' && cardOrSlug.slug) {
      found = TAROT_CARDS.find((c0) => c0.slug === cardOrSlug.slug) || cardOrSlug;
    } else if (typeof cardOrSlug === 'string') {
      const clean = cardOrSlug.trim();
      found = TAROT_CARDS.find((c0) => c0.slug === clean || c0.name === clean || tarotCardLabel(c0) === clean) || null;
    }
    if (!found) return;
    if (this._tvSpin && this._tvSpin.reset) this._tvSpin.reset();
    this.setState({ tarotViewerCard: found, tarotViewerPure: false });
  }
  closeTarotViewer() {
    if (this._tvSpin && this._tvSpin.reset) this._tvSpin.reset();
    this.setState({ tarotViewerCard: null, tarotViewerPure: false });
  }
  loadAstroChatHistory() {
    if (Array.isArray(this.state.astroMsgs)) return this.state.astroMsgs;
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const raw = window.localStorage.getItem('nebo.astrologer.chat.v1');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length) return parsed;
        }
      }
    } catch {}
    const langCode = (this.state && this.state.lang) || (this.props && this.props.lang) || 'ru';
    const welcomeByLang = {
      en: {
        verdictTag: 'NEBO Astrologer',
        text: 'Hi! I am your personal NEBO astrologer and tarot reader. I keep your birth chart, calendar, and recent spreads in mind.\n\nAsk me about any day, life area, or relationship, or pull a Yes / No or Tarot spread right here.',
        chips: ['Draw a Yes / No card', 'What matters most in my week?', 'Draw a card for right now'],
      },
      es: {
        verdictTag: 'Astrólogo NEBO',
        text: 'Hola! Soy tu astrólogo y tarotista personal de NEBO. Tengo presentes tu carta natal, tu calendario y tus últimas tiradas.\n\nPregúntame sobre cualquier día, tema o relación, o haz aquí mismo una tirada de Sí / No o saca una carta.',
        chips: ['Hacer tirada Sí / No', '¿Qué es lo más importante de mi semana?', 'Sacar una carta para ahora'],
      },
      ru: {
        verdictTag: 'Астролог NEBO',
        text: 'Привет! Я твой личный астролог и таролог NEBO. Я помню твою натальную карту, календарь и последние расклады.\n\nМожешь спросить про любой день, сферу или отношения - либо прямо здесь сделать расклад «Да / Нет» или вытянуть карты.',
        chips: ['Сделать расклад Да / Нет', 'Что важного у меня на этой неделе?', 'Вытянуть карту на сейчас'],
      },
    };
    const wMsg = welcomeByLang[langCode] || welcomeByLang.ru;
    return [
      {
        id: 'welcome-nebo',
        role: 'assistant',
        verdictTag: wMsg.verdictTag,
        text: wMsg.text,
        chips: wMsg.chips,
      },
    ];
  }
  saveAstroChatHistory(msgs) {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem('nebo.astrologer.chat.v1', JSON.stringify(msgs.slice(-30)));
      }
    } catch {}
  }
  astroDailyUsedToday() {
    const today = this.mskDayKeyNow();
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const raw = JSON.parse(window.localStorage.getItem('nebo.astrologer.dailyUsed.v1') || 'null');
        if (raw && raw.day === today && Number.isFinite(raw.used)) return Math.max(0, Number(raw.used));
      }
    } catch {}
    return 0;
  }
  bumpAstroDailyUsed() {
    const today = this.mskDayKeyNow();
    const next = this.astroDailyUsedToday() + 1;
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem('nebo.astrologer.dailyUsed.v1', JSON.stringify({ day: today, used: next }));
      }
    } catch {}
    return next;
  }
  maybeTriggerAstroProactive(force) {
    if (this._astroProactiveBusy) return;
    const realAstroUnlim = Boolean(this.props.real && this.props.real.astroUntil && Date.parse(this.props.real.astroUntil) > Date.now());
    const isUnlimited = Boolean((this.state && this.state.astroUnlimited) || realAstroUnlim);
    if (!isUnlimited) return;
    if (typeof fetch !== 'function') return;
    const SIX_HOURS = 6 * 3600 * 1000;
    try {
      if (!force && typeof window !== 'undefined' && window.localStorage) {
        const lastAt = Number(window.localStorage.getItem('nebo.astrologer.proactive.v1') || 0);
        if (lastAt && Date.now() - lastAt < SIX_HOURS) return;
      }
    } catch {}
    this._astroProactiveBusy = true;
    const prev = this.loadAstroChatHistory();
    const ctxSnapshot = this._lastAstroUserCtx || { name: (this.state && this.state.uname) || 'Михаил' };
    const chatUrl = this.props && typeof this.props.resolveApiUrl === 'function'
      ? this.props.resolveApiUrl('/api/content/astrologer/chat')
      : '/api/content/astrologer/chat';
    fetch(chatUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'proactive',
        history: prev.slice(-8).map((m) => ({ role: m.role, text: m.text })),
        userContext: ctxSnapshot,
      }),
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('proactive_' + r.status))))
      .then((data) => {
        this._astroProactiveBusy = false;
        if (!data || !data.reply) return;
        const botMsg = {
          id: 'p-' + Date.now(),
          role: 'assistant',
          verdictTag: String(data.verdictTag || 'Заглянула к тебе'),
          text: String(data.reply),
          chips: Array.isArray(data.followUpChips) && data.followUpChips.length ? data.followUpChips : ['Всё в точку!', 'Посмотри мой вечер', 'Сделать расклад Да / Нет'],
        };
        const updated = this.loadAstroChatHistory().concat([botMsg]);
        this.saveAstroChatHistory(updated);
        try { if (typeof window !== 'undefined' && window.localStorage) window.localStorage.setItem('nebo.astrologer.proactive.v1', String(Date.now())); } catch {}
        const inChat = this.state && this.state.screen === 'askAnswer';
        this.setState({ astroMsgs: updated, astroUnread: inChat ? 0 : ((this.state.astroUnread || 0) + 1) });
      })
      .catch(() => { this._astroProactiveBusy = false; });
  }
  openAstroChat(initialQuestion, attachedContext) {
    const patch = {
      screen: 'askAnswer',
      navHub: null,
      popup: null,
      astroUnread: 0,
      ...(attachedContext ? { astroContext: attachedContext } : {}),
    };
    this.setState(patch, () => this.scrollAstroToEnd());
    if (initialQuestion && String(initialQuestion).trim()) {
      setTimeout(() => this.sendAstroMessage(String(initialQuestion).trim(), null, attachedContext || null), 60);
    }
  }
  sendAstroMessage(rawText, spreadKind, explicitContext) {
    const text = String(rawText || '').trim();
    if (!text && !spreadKind) return;
    if (this.state.astroBusy) return;
    const plusNow = this.state.account === 'plus' || Boolean(this.props.real && this.props.real.account === 'plus');
    const realAstroUnlim = Boolean(this.props.real && this.props.real.astroUntil && Date.parse(this.props.real.astroUntil) > Date.now());
    const realQCredits = Number((this.props.real && this.props.real.questionCredits) || 0);
    const isUnlimited = Boolean(this.state.astroUnlimited || realAstroUnlim);
    const dailyBase = plusNow ? 5 : 1;
    const usedToday = this.astroDailyUsedToday();
    const dailyLeft = Math.max(0, dailyBase - usedToday);
    const left = dailyLeft + realQCredits;
    if (isUnlimited && usedToday >= 60) {
      this.toast('На сегодня достигнут лимит 60 сообщений - продолжим завтра!');
      return;
    }
    if (!isUnlimited && left <= 0) {
      this.toast('Вопросы на сегодня закончились - можно включить безлимитный чат или пакет');
      this.setState({ popup: 'packs' });
      return;
    }
    const prev = this.loadAstroChatHistory();
    let inChatSpread = null;
    let cardsForMsg = [];
    if (spreadKind) {
      const count = spreadKind === 'three' ? 3 : 1;
      const spreadTitle = spreadKind === 'yesno' ? 'Таро: Да / Нет' : spreadKind === 'three' ? 'Расклад · 3 карты' : 'Карта сейчас';
      const slots = spreadKind === 'three' ? ['Суть', 'Что мешает', 'Что делать'] : spreadKind === 'yesno' ? ['Ответ'] : ['Карта сейчас'];
      const fan = dealTarotFan(spreadKind === 'three' ? 'three' : 'one', this.mskDayKeyNow() + ':' + Date.now(), 13);
      const picked = fan.fan.slice(0, count);
      cardsForMsg = picked.map((c0, idx) => ({
        slot: slots[idx] || ('Карта ' + (idx + 1)),
        slug: c0.slug,
        name: c0.name,
        fullName: tarotCardLabel(c0),
        keyword: c0.keyword || '',
        img: '/assets/tarot/' + c0.slug + '.webp',
      }));
      inChatSpread = {
        kind: spreadKind,
        title: spreadTitle,
        cards: cardsForMsg.map((c0) => ({ slot: c0.slot, name: c0.fullName, keyword: c0.keyword })),
      };
    }
    const userMsg = {
      id: 'u-' + Date.now(),
      role: 'user',
      text: text || (inChatSpread ? inChatSpread.title : ''),
      cards: cardsForMsg,
    };
    const nextMsgs = prev.concat([userMsg]);
    this.saveAstroChatHistory(nextMsgs);
    const nextUsed = this.bumpAstroDailyUsed();
    const nextDailyLeft = Math.max(0, dailyBase - nextUsed);
    this.clearAstroDraft();
    this.setState({
      astroMsgs: nextMsgs,
      astroDraft: '',
      astroBusy: true,
      astroUnread: 0,
      astroAskLeft: nextDailyLeft,
      astroUnlimitedDailyUsed: nextUsed,
      askLeft: nextDailyLeft,
    }, () => this.scrollAstroToEnd());

    const ctxSnapshot = this._lastAstroUserCtx || { name: this.state.uname || 'Михаил' };
    const attached = explicitContext || this.state.astroContext || null;

    if (typeof fetch !== 'function') {
      this.setState({ astroBusy: false });
      return;
    }
    const chatUrl = this.props && typeof this.props.resolveApiUrl === 'function'
      ? this.props.resolveApiUrl('/api/content/astrologer/chat')
      : '/api/content/astrologer/chat';
    fetch(chatUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: text,
        history: prev.slice(-8).map((m) => ({ role: m.role, text: m.text })),
        userContext: ctxSnapshot,
        inChatSpread,
        attachedContext: attached,
      }),
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('chat_' + r.status))))
      .then((data) => {
        const botMsg = {
          id: 'a-' + Date.now(),
          role: 'assistant',
          verdictTag: String(data.verdictTag || 'По твоей карте'),
          text: String(data.reply || 'Посмотрела твою карту - давай разберём детальнее.'),
          chips: Array.isArray(data.followUpChips) && data.followUpChips.length ? data.followUpChips : ['Сделать расклад Да / Нет', 'Вытянуть карту на сейчас'],
        };
        const updated = (this.state.astroMsgs || nextMsgs).concat([botMsg]);
        this.saveAstroChatHistory(updated);
        this.setState({ astroMsgs: updated, astroBusy: false }, () => this.scrollAstroToEnd());
      })
      .catch(() => {
        const botMsg = {
          id: 'a-' + Date.now(),
          role: 'assistant',
          verdictTag: inChatSpread ? inChatSpread.title : 'По твоей карте',
          text: inChatSpread
            ? ('Выпало: ' + cardsForMsg.map((c0) => c0.slot + ' - ' + c0.fullName).join(', ') + '. Карты советуют действовать спокойно, без резкой спешки и опираться на то, что уже даёт живой отклик.')
            : 'Вижу твой вопрос и помню контекст твоей карты. Сейчас лучше сделать один понятный шаг и не перегружать себя лишними сомнениями - если хочешь, вытянем карту «Да / Нет» прямо здесь.',
          chips: ['Сделать расклад Да / Нет', 'Вытянуть 3 карты', 'Что важного на неделе?'],
        };
        const updated = (this.state.astroMsgs || nextMsgs).concat([botMsg]);
        this.saveAstroChatHistory(updated);
        this.setState({ astroMsgs: updated, astroBusy: false }, () => this.scrollAstroToEnd());
      });
  }
  askNow(q) { this.openAstroChat(q || '', null); }
  purchaseTarget(kind) {
    const s = this.state;
    const productDetails = { buyNatal: 'buyNatal', season: 'buySeason', season3: 'buySeason', year: 'buyYear', buyPair: 'buyPair', buyPerson: 'buyPair', spread: 'buySpread', spread3: 'buySpread', runes: 'buySpread', packs: 'packs', packs10: 'packs', astro7: 'packs', astro30: 'packs', poster: 'poster', tips: 'tips', tips1: 'tips', tips3: 'tips', tips5: 'tips' };
    const screen = kind === 'plus' ? 'plus' : kind === 'gift' ? 'gift' : 'shop';
    return { screen, popup: productDetails[kind] || null, plan: s.plan, packSel: s.packSel, giftPlan: s.giftPlan, giftHow: s.giftHow, posterTheme: s.posterTheme, tipSel: s.tipSel };
  }
  pay(kind, label, price, extra) {
    const target = this.purchaseTarget(kind);
    if (this.props.guestCheckout) {
      this.setState({ popup: 'signin', purchaseAfterSignIn: target, beforePurchaseSignIn: this.state.popup });
      return;
    }
    if (this.props.buy) {
      this.setState(Object.assign({ popup: null, payKind: kind, payLabel: label, payPrice: price }, extra || {}));
      this.props.buy(kind, label, this, target);
      return;
    }
    clearTimeout(this.payT);
    this.setState(Object.assign({ popup: 'rustore', payKind: kind, payLabel: label, payPrice: price, payStage: 0 }, extra || {}));
  }
  payNow() { clearTimeout(this.payT); this.setState({ payStage: 1 }); this.payT = setTimeout(() => this.paid(), 1800); }
  paid() {
    const k = this.state.payKind;
    if (this.props.payFail === true || this.props.payFail === 'true') { this.setState({ popup: 'payFail', payStage: 0 }); return; }
    if (k === 'esoteric60') { this.setState({esotericUntil:Math.max(Date.now(),this.state.esotericUntil || 0)+60*86400000,popup:null,payStage:0});this.toast('Таро, руны и нумерология открыты на 60 дней');return; }
    if (k === 'spread3') { this.setState({spreadBalance:(this.state.spreadBalance || 0)+3,popup:null,payStage:0});this.toast('Добавлено три расклада');return; }
    if (k === 'season3') {this.setState({seasonOwned:true,popup:null,payStage:0,screen:'year'});return;}
    if (k === 'buyNatal' || k === 'buyMatrix' || k === 'buyPerson') { this.setState({ payStage: 0 }); this.buy(false); return; }
    if (k === 'buyPair' && this.props.pairFull) { this.setState({ popup: null, payStage: 0 }); this.props.pairFull(this.state.pairA || 'me', this.state.pairB, this.state.pairRel || 'relationship', this); return; }
    if (k === 'buyPair') { this.setState({ popup: 'pairSuccess', ownedPairIds:[...new Set([...(this.state.ownedPairIds || []),[this.state.pairA,this.state.pairB].sort().join('/')])], payStage: 0 }); return; }
    if (k === 'buyOther') { this.setState({ popup: 'otherSuccess', payStage: 0 }); return; }
    if (k === 'plus') { this.setState({ introRedeemed:true,account: 'plus', popup: 'paidPlus', payStage: 0 }); return; }
    if (k === 'gift') { this.setState({ popup: 'giftDone', payStage: 0 }); return; }
    if (k === 'year' || k === 'season') { this.setState({ popup: 'paid', paidWhat: k, yearOwned: true, payStage: 0 }); return; }
    if (k === 'astro7') { this.setState({ popup: null, payStage: 0, astroUnlimited: true, astroUnlimitedDailyUsed: 0 }); this.toast('Безлимитный чат с Астрологом NEBO открыт на 7 дней'); setTimeout(() => this.maybeTriggerAstroProactive(true), 2200); return; }
    if (k === 'astro30') { this.setState({ popup: null, payStage: 0, astroUnlimited: true, astroUnlimitedDailyUsed: 0 }); this.toast('Безлимитный чат с Астрологом NEBO открыт на 30 дней'); setTimeout(() => this.maybeTriggerAstroProactive(true), 2200); return; }
    if (k === 'packs' || k === 'packs10') { const addN = Number(this.state.payPack || (k === 'packs10' ? 10 : 3)); this.setState({ popup: null, payStage: 0, askLeft: (this.state.askLeft || 0) + addN, astroAskLeft: (this.state.astroAskLeft || 0) + addN }); this.toast('Добавлено вопросов: ' + addN); return; }
    if (k === 'spread') { this.setState({ payStage: 0, spreadBalance: (this.state.spreadBalance || 0) + 3 }); this.startDeck(); return; }
    if (k === 'runes') { this.setState({ payStage: 0, spreadBalance: (this.state.spreadBalance || 0) + 3 }); this.startRuneBag(); return; }
    if (k === 'numbers') { this.setState({ payStage: 0, popup: null, numOwned: true }); this.toast('Всё о числах открыто'); return; }
    this.setState({ popup: 'paid', paidWhat: /^tips/.test(String(k || '')) ? 'tips' : 'poster', payStage: 0 });
  }
  oauth(kind, from) { clearTimeout(this.oaT); this.setState({ popup: kind === 'vk' ? 'oauthVk' : 'oauthYa', provider: kind, authFrom: from || 'auth' }); this.oaT = setTimeout(() => this.setState({ popup: 'oauthOk' }), 2400); }
  pasteCode() {
    clearInterval(this.codeT);
    this.setState({ codeN: 0, codeState: 'idle' });
    this.codeT = setInterval(() => {
      const n = this.state.codeN + 1;
      this.setState({ codeN: n });
      if (n >= 6) {
        clearInterval(this.codeT);
        this.codeT2 = setTimeout(() => this.setState({ codeState: 'ok' }), 400);
        this.codeT3 = setTimeout(() => this.setState({ screen: 'entry', account: 'free', uname: 'Михаил', tour: true }), 1700);
      }
    }, 160);
  }
  measure() {
    const key = (this.coachKeys()[this.state.coachSet || 'today'] || [])[this.state.coach];
    const DOM_SEL = { hero: '.h28-forecast', why: '.n29-actions, .n29-read', seg: '.n31-periods', chip: '.nebo-owner-capsule', tabs: 'nav[aria-label]' };
    const el = (key && this.rootEl && DOM_SEL[key] && this.rootEl.querySelector(DOM_SEL[key])) || (key ? this['el_' + key] : null);
    if (!el || !this.rootEl) { if (this.state.coachRect) this.setState({ coachRect: null }); return; }
    const a = el.getBoundingClientRect(), b = this.rootEl.getBoundingClientRect(); const k = b.width / 390 || 1;
    const r = { x: (a.left - b.left) / k, y: (a.top - b.top) / k, w: a.width / k, h: a.height / k };
    const o = this.state.coachRect;
    if (!o || Math.abs(o.x - r.x) > 1 || Math.abs(o.y - r.y) > 1 || Math.abs(o.w - r.w) > 1 || Math.abs(o.h - r.h) > 1) this.setState({ coachRect: r });
  }
  runMatrix() { clearInterval(this.mxT); this.setState({ mstep: 0 }); this.mxT = setInterval(() => { if (this.state.mstep >= 6) { clearInterval(this.mxT); return; } this.setState({ mstep: this.state.mstep + 1 }); }, 900); }
  runWriting() { clearInterval(this.wrT); this.wrT = setInterval(() => { if (this.state.ready >= 2) { clearInterval(this.wrT); return; } this.setState({ ready: this.state.ready + 1 }); }, 2600); }
  loopBuy() { this.setState({ owned: false, catRun: false, popup: null }); this.loopT = setTimeout(() => { this.buy(true); this.loopT = setTimeout(() => this.loopBuy(), 6400); }, 1000); }
  buy(silent) {
    this.setState({ popup: null, catRun: true, screen: 'mine', seg: 'natal' });
    clearTimeout(this.buyT);
    this.buyT = setTimeout(() => this.setState({ owned: true, catRun: false, popup: silent ? null : 'success' }), 4600);
  }
  toast(text) {
    if (this.props.toastAction && this.props.toastAction(text, this)) return;
    clearTimeout(this.toastT);
    const nextTick = (this.state.toastTick || 0) + 1;
    const isErrMsg = /не получилось|ошибк|введи|укажи|поставь галочк|соглас|пуст|заполн|не удалось|напиши|проверь|отметь|закончил|лимит|неверн|попробуй ещё|формат/i.test(String(text || ''));
    this.setState({ toast: text, toastTick: nextTick });
    this.toastT = setTimeout(() => this.setState({ toast: null }), isErrMsg ? 3800 : 2800);
  }
  signOf(d, m) { const e = [20, 19, 21, 20, 21, 21, 23, 23, 23, 23, 22, 22], o = [9, 10, 11, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9]; return o[d < e[m - 1] ? m - 1 : m]; }
  vrScroll() { if (!this.props.vr || !this.scroller) return; const el = this.scroller.querySelector('[data-vr]'); if (!el) return; const a = el.getBoundingClientRect(), b = this.scroller.getBoundingClientRect(); this.scroller.scrollTop += a.top - b.top - 70; }
  renderVals() {
    const REAL = this.props.real || null;
    const ME_NAME = (REAL && REAL.me && REAL.me.name) || 'Михаил';
    const REAL_TODAY = this.props.localCalendar ? (this.props.localToday || { loading: true, loadNote: 'На эту дату нет сохранённого прогноза.' }) : (REAL && REAL.today) || null;
    const ORACLE = this.props.oracle || null;
    const PERIOD = (REAL && REAL.period) || null;
    const REAL_MOOD = (REAL && REAL.mood) || null;
    const SIGNS_GEN_REAL = ['Овнов', 'Тельцов', 'Близнецов', 'Раков', 'Львов', 'Дев', 'Весов', 'Скорпионов', 'Стрельцов', 'Козерогов', 'Водолеев', 'Рыб'];
    const s = this.state;
    const NAVV = /^nav([A-EWTL]|Q[1-5]|F[1-3]|N[1-4])$/.test(this.props.vr || '') ? this.props.vr : '';
    const NEXT = /^navN[1-4]$/.test(NAVV); // NEXT_CANVAS_NOV16
    const N4 = NAVV === 'navN4';
    const HOME28 = N4 && this.props.homeNov === 'true';
    const testPerson=s.testPerson || 'me';
    const NAVF = /^navF[1-3]$/.test(NAVV);
    const F_NEW = ['p1', 'p2', 'p3', 'p4'];
    const activeFeed = (REAL && Array.isArray(REAL.feed) && REAL.feed.length > 0)
      ? REAL.feed
      : (Array.isArray(this.props.feed) && this.props.feed.length > 0 ? this.props.feed : []);
    const latestFeedId = (activeFeed[0] && activeFeed[0].id) ? String(activeFeed[0].id) : '';
    const onHomeNow = NEXT && (s.navHub === 'hubNHome' || (!s.navHub && s.screen === 'today'));
    let effectiveSeenId = s.lastSeenFeedId || this.lastSyncedSeenId || '';
    if (latestFeedId && (!effectiveSeenId || onHomeNow)) {
      effectiveSeenId = latestFeedId;
      if (this.lastSyncedSeenId !== latestFeedId) {
        this.lastSyncedSeenId = latestFeedId;
        try {
          if (typeof window !== 'undefined' && window.localStorage) {
            window.localStorage.setItem('nebo_feed_last_seen_id_v1', latestFeedId);
          }
        } catch {}
      }
    }
    const seenFeedIdx = effectiveSeenId ? activeFeed.findIndex((item) => item && String(item.id) === effectiveSeenId) : -1;
    const newFeedIdSet = new Set(seenFeedIdx > 0 ? activeFeed.slice(0, seenFeedIdx).map((item) => String(item.id)) : []);
    const fUnread = NEXT
      ? (HOME28 ? Array.from(newFeedIdSet).filter((x) => !(s.nRead || {})[x]).length : ['n-money','n-love','n-mercury','n-eleven'].filter(x=>!(s.nRead||{})[x]).length)
      : (NAVF ? F_NEW.filter((x) => !(s.fRead || {})[x]).length : 0);
    const NAVQ = /^navQ[1-5]$/.test(NAVV);
    const NAVNEW = /^nav[WTL]$/.test(NAVV) || NAVQ;
    const dark = s.theme === 'dark';
    const P = (a) => __asset(a);
    const c = dark ? {
      page: '#0A0B10', paper: '#16181F', label: '#F4F5F8', label2: 'rgba(235,235,245,0.64)', label3: 'rgba(235,235,245,0.38)', sep: 'rgba(255,255,255,0.08)', sep2: 'rgba(255,255,255,0.12)', fill: 'rgba(118,118,128,0.24)', segOn: 'rgba(255,255,255,0.18)',
      accent: '#5B95FF', accentSoft: 'rgba(91,149,255,0.16)', accentSoft2: 'rgba(91,149,255,0.35)', green: '#34D399', greenSoft: 'rgba(52,211,153,0.14)', red: '#FF6B6B',
      sky: 'linear-gradient(180deg,#060B2A 0%,#101C55 34%,#24307E 66%,#4A3E92 100%)', skyGlow: 'rgba(120,150,255,.22)', skyWarm: 'radial-gradient(120% 60% at 50% 110%, rgba(160,110,220,.35), rgba(160,110,220,0) 60%)', glassSky: 'rgba(255,255,255,0.10)', glassSkyBorder: 'rgba(255,255,255,0.18)',
      sheetGlass: 'rgba(22,24,32,0.82)', sheetGlassBorder: 'rgba(255,255,255,0.10)', popup: 'rgba(28,30,38,0.92)', popupSolid: '#1C1E26', popupBorder: 'rgba(255,255,255,0.10)', scrim: 'rgba(0,0,0,0.5)',
      groupShadow: '0 0 0 1px rgba(255,255,255,0.05)', matrixBg: 'linear-gradient(180deg,#14112B 0%,#0A0B10 60%)', matrixFill: 'rgba(91,108,224,0.10)', exampleFade: 'linear-gradient(180deg, rgba(40,42,52,0), rgba(40,42,52,1))', barFade: 'linear-gradient(180deg, rgba(10,11,16,.96) 0%, rgba(10,11,16,.8) 65%, rgba(10,11,16,0) 100%)', barFadeSky: 'linear-gradient(180deg, rgba(6,11,42,.9) 0%, rgba(6,11,42,.6) 60%, rgba(6,11,42,0) 100%)',
    } : {
      page: '#F4F5F8', paper: '#FFFFFF', label: '#0B0D12', label2: '#5C6170', label3: '#9AA0AE', sep: 'rgba(11,13,18,0.08)', sep2: 'rgba(11,13,18,0.10)', fill: 'rgba(118,118,128,0.12)', segOn: '#FFFFFF',
      accent: '#1F6BFF', accentSoft: 'rgba(31,107,255,0.10)', accentSoft2: 'rgba(31,107,255,0.25)', green: '#16A34A', greenSoft: 'rgba(22,163,74,0.16)', red: '#E5484D',
      sky: 'linear-gradient(180deg,#2A62E8 0%,#3A77F1 32%,#4F8BF6 62%,#6A9EF6 86%,#7EABF2 100%)', skyGlow: 'rgba(255,255,255,.30)', glassSky: 'rgba(255,255,255,0.15)', glassSkyBorder: 'rgba(255,255,255,0.30)', skyWarm: 'radial-gradient(120% 60% at 50% 110%, rgba(255,196,160,.55), rgba(255,196,160,0) 60%)',
      sheetGlass: 'rgba(255,255,255,0.82)', sheetGlassBorder: 'rgba(255,255,255,0.95)', popup: 'rgba(255,255,255,0.92)', popupSolid: '#FFFFFF', popupBorder: 'rgba(255,255,255,0.95)', scrim: 'rgba(10,14,30,0.34)',
      groupShadow: '0 1px 2px rgba(11,13,18,0.04), 0 0 0 1px rgba(11,13,18,0.04)', matrixBg: 'linear-gradient(180deg,#EEEBFF 0%,#F4F5F8 55%)', matrixFill: 'rgba(91,108,224,0.06)', exampleFade: 'linear-gradient(180deg, rgba(234,234,238,0), rgba(234,234,238,1))', barFade: 'linear-gradient(180deg, rgba(244,245,248,.97) 0%, rgba(244,245,248,.85) 65%, rgba(244,245,248,0) 100%)', barFadeSky: 'linear-gradient(180deg, rgba(42,98,232,.92) 0%, rgba(42,98,232,.65) 60%, rgba(42,98,232,0) 100%)',
    };
    if (HOME28 && !dark) { c.page='#FFFFFF'; }
    const ic = {
      sun: 'M12 8.2a3.8 3.8 0 1 1 0 7.6a3.8 3.8 0 1 1 0-7.6zM12 2.8v2M12 19.2v2M2.8 12h2M19.2 12h2M5.5 5.5l1.4 1.4M17.1 17.1l1.4 1.4M5.5 18.5l1.4-1.4M17.1 6.9l1.4-1.4',
      star: 'M12 3.5l2.5 5.2 5.7.8-4.1 4 1 5.7L12 16.5l-5.1 2.7 1-5.7-4.1-4 5.7-.8z',
      wheel: 'M12 3.5a8.5 8.5 0 1 1 0 17a8.5 8.5 0 1 1 0-17zM12 7.8a4.2 4.2 0 1 1 0 8.4a4.2 4.2 0 1 1 0-8.4zM12 3.5v4.3M12 16.2v4.3M3.5 12h4.3M16.2 12h4.3',
      people: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
      headphones: 'M4 14.5v-2.5a8 8 0 0 1 16 0v2.5M3.5 14.5h4v5.5h-4zM16.5 14.5h4v5.5h-4z',
      moon: 'M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1z', chat: 'M4.5 5.5h15v10h-9l-4.5 3.5v-3.5h-1.5z', personPlus: 'M10 11.5a3.5 3.5 0 1 1 0-7a3.5 3.5 0 1 1 0 7zM3.5 20a6.5 6.5 0 0 1 13 0M18.5 8v6M15.5 11h6', briefcase: 'M4 8h16v11H4zM9 8V5.5h6V8M4 13h16',
      heart: 'M12 19.5s-7-4.3-7-9.6A3.9 3.9 0 0 1 12 7.6a3.9 3.9 0 0 1 7 2.3c0 5.3-7 9.6-7 9.6z', cup: 'M5 9h11v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 10.5h1.5a2 2 0 0 1 0 4H16M8.5 3.5v2.5M11.5 3.5v2.5',
      check: 'M5 12.5l4.5 4.5L19 7.5', xmark: 'M6.5 6.5l11 11M17.5 6.5l-11 11', clock: 'M12 3.8a8.2 8.2 0 1 1 0 16.4a8.2 8.2 0 1 1 0-16.4zM12 7.5V12l3 2', bell: 'M6 16.5v-5a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0',
      lock: 'M6.5 11h11v8.5h-11zM8.5 11V8a3.5 3.5 0 0 1 7 0v3', chevR: 'M9.5 6l6 6-6 6', chevD: 'M6 9.5l6 6 6-6', chevL: 'M14.5 6l-6 6 6 6', plus: 'M12 5v14M5 12h14',
      retro: 'M12 7a4 4 0 1 1 0 8a4 4 0 1 1 0-8M8.4 2.6a3.6 3.6 0 0 0 7.2 0M12 15v6.4M9 18.4h6', sparkle: 'M12 3.5l2 5.5 5.5 2-5.5 2-2 5.5-2-5.5-5.5-2 5.5-2z', search: 'M10.5 4.5a6 6 0 1 1 0 12a6 6 0 1 1 0-12zM15 15l5 5',
      card: 'M7 3.5h10v17H7zM12 8.2l1.1 2.4 2.6.4-1.9 1.8.5 2.6-2.3-1.2-2.3 1.2.5-2.6-1.9-1.8 2.6-.4z', shield: 'M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6zM9 12l2 2 4-4',
      gift: 'M4.5 9.5h15v3h-15zM6 12.5v7h12v-7M12 9.5v10M12 9.5c-1.5-3-5-3.5-5-1s3.5 1 5 1zm0 0c1.5-3 5-3.5 5-1s-3.5 1-5 1z', link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
      send: 'M5 12h13M13 6l6 6-6 6', book: 'M5 4.5h6a2 2 0 0 1 2 2V20a2 2 0 0 0-2-2H5zM19 4.5h-6a2 2 0 0 0-2 2V20a2 2 0 0 1 2-2h6z', play: 'M8 5.5l11 6.5-11 6.5z',
      replay: 'M4 12a8 8 0 1 0 2.4-5.7M4 4.5v4.5h4.5', bag: 'M5.5 8h13l-1 12h-11zM9 8V6.5a3 3 0 0 1 6 0V8', rings2: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
      wave: 'M3 12c2-3 4-3 6 0s4 3 6 0 4-3 6 0', home: 'M4 11l8-6.5 8 6.5v8.5H4zM9.5 19.5v-5h5v5', wifiOff: 'M3 3l18 18M8.5 16.5a5 5 0 0 1 7 0M5 12.5a10 10 0 0 1 5-2.6M14.5 10a10 10 0 0 1 4.5 2.5M2 9a15 15 0 0 1 4.5-2.8M12 20h.01',
      warn: 'M12 4l9 16H3zM12 10v4.5M12 17.5h.01', trash: 'M5 7h14M10 7V4.5h4V7M7 7l1 12.5h8L17 7', door: 'M14 4.5H6.5v15H14M10 12h10M17 9l3 3-3 3', download: 'M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14',
      pin: 'M12 21s-6.5-5.8-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.2 12 21 12 21zM12 7.6a2.4 2.4 0 1 1 0 4.8a2.4 2.4 0 1 1 0-4.8z', inbox: 'M4 13.5l2.5-8h11l2.5 8v5H4zM4 13.5h4.5l1 2h5l1-2H20',
      theme: 'M12 3.5a8.5 8.5 0 1 1 0 17zM12 3.5a8.5 8.5 0 1 0 0 17', globe: 'M12 3.5a8.5 8.5 0 1 1 0 17a8.5 8.5 0 1 1 0-17zM3.5 12h17M12 3.5c2.5 2.6 3.5 5.5 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.5-3.5-8.5s1-5.9 3.5-8.5z',
      person: 'M12 11.5a3.5 3.5 0 1 1 0-7a3.5 3.5 0 1 1 0 7zM5 20a7 7 0 0 1 14 0', doc: 'M7 3.5h7l4 4v13H7zM14 3.5v4h4M9.5 12.5h6M9.5 16h6', starO: 'M12 3.5l2.5 5.2 5.7.8-4.1 4 1 5.7L12 16.5l-5.1 2.7 1-5.7-4.1-4 5.7-.8z',
      help: 'M12 20.5a8.5 8.5 0 1 1 0-17a8.5 8.5 0 1 1 0 17zM9.6 9.5a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2 1-1.2 1.9M12 16.5h.01',
    };
    const L = s.lang;
    const localText = (ru,en,es) => L==='en'?en:L==='es'?es:ru;

    const T = {
      ru: { hello: 'Когда у тебя день рождения?', helloSub: 'Покажем твой день сразу. Без регистрации.', moreTitle: 'Время и город твоего рождения', moreText: 'Они нужны, чтобы точно посчитать твою натальную карту.', noTimeLbl: 'Не знаю время рождения', noTimeNote: 'Посчитаем без Асцендента и домов. Время можно добавить потом.', time: 'Время', city: 'Город', cityPh: 'Например, Тула', consent: 'Даю согласие на обработку персональных данных. Читать: согласие, политика.', trust: 'Профессиональный расчёт. Можно сверить с другими сервисами.', cta: 'Показать мой день', local: 'Данные останутся на этом телефоне, пока ты не войдёшь',
        dateLine: 'Среда, 21 октября', dayTitle: 'Сегодня легко договориться', condition: 'К вечеру легче · Луна в Водолее', why: 'Почему так', hourly: 'Когда что лучше сегодня', moodTitle: 'Твоё настроение', moodHow: 'Как считаем', hours: [['Утро', 'договориться'], ['12:00', 'дела'], ['15:35', 'спокойнее'], ['18:00', 'свои люди'], ['22:00', 'тишина']],
        yes: 'Сегодня да', yesText: 'Если сегодня позовут на встречу, соглашайся смело', no: 'Не стоит', noText: 'Не спорь сегодня вечером в переписке на эмоциях', moon: 'Лунные календари', moonCalSub: 'сад, стрижка, здоровье, дела', moonPhase: 'Растущая', moonSign: 'Луна в Водолее, с 15:35 в Рыбах', moonIllum: 'Освещена на 75%', cardOfDay: 'Карта дня', tarotLbl: 'ТАРО', promoOver: 'Есть в NEBO', promoNew: 'Новое в NEBO', promoTry: 'Загляни', numOfDay: 'Число дня', runeOfDay: 'Руна дня', runeTileSub: 'Ансуз · слово', runesLbl: 'РУНЫ', ariaInbox: 'Входящие', ariaTabs: 'Разделы', cardOpen: 'Открой свою карту', tarotTileSub: 'Расклады на любой вопрос',
        soon: 'Скоро', retroTitle: 'Скоро ретроградный Меркурий', retroText: 'через 3 дня · 24 октября - 13 ноября', peopleToday: 'Близкие сегодня', natalOver: 'Натальная карта', natalTitle: 'Добавь время и город', natalText: 'Посчитаем профессионально за пару секунд', add: 'Добавить', tomorrow: 'Завтра в 7:00 откроется новый день',
        periods: ['День', 'Неделя', 'Месяц'], tabs: ['Сегодня', 'Гороскоп', 'Моя карта', 'Совместимость', 'Отдых'], guest: 'Гость', signIn: 'Войти', skip: 'Пропустить', next: 'Дальше', done: 'Понятно',
        cardPick: 'Выбери свою карту', cardName: 'XIX · Солнце', cardMeaning: 'День, когда тебя легко заметить. Говори о своих идеях вслух, сегодня их подхватят.', save: 'Сохранить', share: 'Поделиться',
        coach: [["sparkle", "Главная", "Здесь твой личный гороскоп. Открой прогноз на сегодня или загляни в «Неделю» и «Месяц»."], ["wheel", "Астрология", "Посмотри натальную карту, вытяни карту Таро или открой лунный календарь."], ["heart", "Совместимость", "Сравни две карты рождения. Если знаешь только знак, начни с него."], ["person", "Ещё", "Здесь магазин, настройки и «Отдых» со звуками для сна, рассказами и дыханием."]] },
      en: { hello: 'When is your birthday?', helloSub: 'We’ll show your day right away. No sign-up.', moreTitle: 'Your birth time and city', moreText: 'They make your birth chart accurate.', noTimeLbl: 'I don’t know my birth time', noTimeNote: 'We’ll calculate without the Ascendant and houses. You can add the time later.', time: 'Time', city: 'City', cityPh: 'e.g. London', consent: 'I agree to the processing of my personal data. Read: consent, policy.', trust: 'Professional calculation. You can check it against other services.', cta: 'Show my day', local: 'Your data stays on this phone until you sign in',
        dateLine: 'Wednesday, October 21', dayTitle: 'Easy to agree with people today', condition: 'Easier by evening · Moon in Aquarius', why: 'Why', hourly: 'Best times today', moodTitle: 'Your mood', moodHow: 'How we count', hours: [['Morning', 'settle things'], ['12:00', 'work'], ['15:35', 'calmer'], ['18:00', 'your people'], ['22:00', 'quiet']],
        yes: 'Today, yes', yesText: 'Agree on what matters', no: 'Better not', noText: 'Argue by text tonight', moon: 'Moon calendars', moonCalSub: 'garden, haircut, health, plans', moonPhase: 'Waxing', moonSign: 'Moon in Aquarius, in Pisces from 15:35', moonIllum: 'Illuminated 75%', cardOfDay: 'Card of the day', tarotLbl: 'TAROT', promoOver: 'In NEBO', promoNew: 'New in NEBO', promoTry: 'Take a look', numOfDay: 'Number of the day', runeOfDay: 'Rune of the day', runeTileSub: 'Ansuz · the word', runesLbl: 'RUNES', ariaInbox: 'Inbox', ariaTabs: 'Sections', cardOpen: 'Open your card', tarotTileSub: 'Spreads for any question',
        soon: 'Coming up', retroTitle: 'Mercury turns retrograde', retroText: 'in 3 days · Oct 24 - Nov 13', peopleToday: 'Your people today', natalOver: 'Birth chart', natalTitle: 'Add your birth time and city', natalText: 'We’ll calculate it professionally in seconds', add: 'Add', tomorrow: 'Tomorrow at 7:00 a new day opens',
        periods: ['Day', 'Week', 'Month'], tabs: ['Today', 'Signs', 'My chart', 'Compatibility', 'Unwind'], guest: 'Guest', signIn: 'Sign in', skip: 'Skip', next: 'Next', done: 'Got it',
        cardPick: 'Pick your card', cardName: 'XIX · The Sun', cardMeaning: 'A day when you are easy to notice. Share your ideas out loud, people will pick them up.', save: 'Save', share: 'Share',
        coach: [["sparkle", "Home", "Find your personal horoscope here. Read today's forecast or open Week and Month."], ["wheel", "Astrology", "Explore your birth chart, draw a tarot card or open the lunar calendar."], ["heart", "Compatibility", "Compare two birth charts, or start with zodiac signs if you don't know the birth dates."], ["person", "More", "Find the shop, settings and Rest, with sleep sounds, stories and breathing exercises."]] },
      es: { hello: '¿Cuándo es tu cumpleaños?', helloSub: 'Te mostramos tu día al momento. Sin registro.', moreTitle: 'Hora y ciudad de tu nacimiento', moreText: 'Sirven para calcular tu carta natal con precisión.', noTimeLbl: 'No sé la hora de nacimiento', noTimeNote: 'Calcularemos sin Ascendente ni casas. Puedes añadir la hora después.', time: 'Hora', city: 'Ciudad', cityPh: 'p. ej. Madrid', consent: 'Acepto el tratamiento de mis datos personales. Leer: consentimiento, política.', trust: 'Cálculo profesional. Puedes compararlo con otros servicios.', cta: 'Ver mi día', local: 'Tus datos se quedan en este teléfono hasta que inicies sesión',
        dateLine: 'Miércoles, 21 de octubre', dayTitle: 'Hoy es fácil llegar a acuerdos', condition: 'Más fácil por la tarde · Luna en Acuario', why: 'Por qué', hourly: 'Mejor momento hoy', moodTitle: 'Tu ánimo', moodHow: 'Cómo se calcula', hours: [['Mañana', 'acordar'], ['12:00', 'trabajo'], ['15:35', 'más calma'], ['18:00', 'los tuyos'], ['22:00', 'calma']],
        yes: 'Hoy sí', yesText: 'Acordar lo importante', no: 'Mejor no', noText: 'Discutir por chat esta noche', moon: 'Calendarios lunares', moonCalSub: 'huerto, pelo, salud, planes', moonPhase: 'Creciente', moonSign: 'Luna en Acuario, en Piscis desde las 15:35', moonIllum: 'Iluminada al 75%', cardOfDay: 'Carta del día', tarotLbl: 'TAROT', promoOver: 'En NEBO', promoNew: 'Nuevo en NEBO', promoTry: 'Echa un vistazo', numOfDay: 'Número del día', runeOfDay: 'Runa del día', runeTileSub: 'Ansuz · la palabra', runesLbl: 'RUNAS', ariaInbox: 'Bandeja de entrada', ariaTabs: 'Secciones', cardOpen: 'Abre tu carta', tarotTileSub: 'Tiradas para cualquier pregunta',
        soon: 'Pronto', retroTitle: 'Mercurio retrógrado', retroText: 'en 3 días · 24 oct - 13 nov', peopleToday: 'Los tuyos hoy', natalOver: 'Carta natal', natalTitle: 'Añade hora y ciudad', natalText: 'La calculamos de forma profesional en segundos', add: 'Añadir', tomorrow: 'Mañana a las 7:00 se abre un nuevo día',
        periods: ['Día', 'Semana', 'Mes'], tabs: ['Hoy', 'Signos', 'Mi carta', 'Compatibilidad', 'Relax'], guest: 'Invitado', signIn: 'Entrar', skip: 'Omitir', next: 'Siguiente', done: 'Entendido',
        cardPick: 'Elige tu carta', cardName: 'XIX · El Sol', cardMeaning: 'Un día en que es fácil que te vean. Cuenta tus ideas en voz alta, hoy las recogerán.', save: 'Guardar', share: 'Compartir',
        coach: [["sparkle", "Inicio", "Aquí está tu horóscopo personal. Lee el pronóstico de hoy o explora la semana y el mes."], ["wheel", "Astrología", "Explora tu carta natal, saca una carta del tarot o abre el calendario lunar."], ["heart", "Compatibilidad", "Compara dos cartas natales. Si solo conoces los signos, empieza por ahí."], ["person", "Más", "Encontrarás la tienda, los ajustes y Descanso, con sonidos para dormir, relatos y ejercicios de respiración."]] },
    };
    const t = T[L] || T.ru;
    const TA = {"ru":{"tagline":"Твоё небо на каждый день","authTitle":"Твоё небо\nна каждый день","authSub":"Личный день по дате рождения, натальная карта, совместимость и лунные календари.","authYa":"Войти с Яндекс ID","authVk":"Войти с VK ID","authMail":"Войти по почте","authGuest":"Продолжить без входа","authTerms":"Продолжая, ты принимаешь условия использования и политику конфиденциальности","mailTitle":"Вход по почте","mailSub":"Пришлём код из 6 цифр. Пароль придумывать не нужно.","mailLabel":"Почта","mailNote":"Почту используем только для входа и чеков.","mailCta":"Получить код","mailOther":"Войти по-другому","codeTitle":"Введи код из письма","codeTo":"Отправили на","codeChange":"Изменить","codeErr":"Код не подошёл. Проверь письмо: осталось 2 попытки.","codeOk":"Готово, входим","codePaste":"Вставить код из письма","codeIn":"Новый код можно запросить через 0:42","codeResend":"Отправить код ещё раз","codeSent2":"Новый код отправлен","calcTitle":"Считаем твоё небо","calcSteps":["Солнце и Луна","Планеты по знакам","Дома и Асцендент","Твой день на сегодня"],"calcSteps2":["Солнце и Луна","Планеты по знакам","Числа по дате рождения","Твой день на сегодня"],"oaYaTitle":"Переходим в Яндекс ID","oaVkTitle":"Переходим в VK ID","oaText":"Подтверди вход в окне сервиса. Мы получим имя, почту и дату рождения, если она есть в профиле.","oaOkTitle":"Привет, Михаил!","oaOkYa":"Ты вошёл через Яндекс ID. Дату рождения взяли из профиля, проверь её на следующем шаге.","oaOkVk":"Ты вошёл через VK ID. Дату рождения взяли из профиля, проверь её на следующем шаге.","cancel":"Отмена","sysAsk1":"Разрешить приложению ","sysAsk2":" отправлять вам уведомления?","sysAllow":"Разрешить","sysDeny":"Не разрешать","notifOn":"Уведомления включены","helloName":", когда у тебя день рождения?"},"en":{"tagline":"Your sky for every day","authTitle":"Your sky\nfor every day","authSub":"A personal day by your birth date, birth chart, compatibility and moon calendars.","authYa":"Sign in with Yandex ID","authVk":"Sign in with VK ID","authMail":"Sign in with email","authGuest":"Continue without signing in","authTerms":"By continuing you accept the terms of use and the privacy policy","mailTitle":"Sign in with email","mailSub":"We’ll send a 6-digit code. No password needed.","mailLabel":"Email","mailNote":"We use your email only for sign-in and receipts.","mailCta":"Get the code","mailOther":"Sign in another way","codeTitle":"Enter the code from the email","codeTo":"Sent to","codeChange":"Change","codeErr":"Wrong code. Check the email: 2 attempts left.","codeOk":"Done, signing you in","codePaste":"Paste the code from the email","codeIn":"You can request a new code in 0:42","codeResend":"Send the code again","codeSent2":"New code sent","calcTitle":"Calculating your sky","calcSteps":["Sun and Moon","Planets in signs","Houses and Ascendant","Your day today"],"calcSteps2":["Sun and Moon","Planets in signs","Numbers by birth date","Your day today"],"oaYaTitle":"Opening Yandex ID","oaVkTitle":"Opening VK ID","oaText":"Confirm in the service window. We only get your name and email.","oaOkTitle":"Hi, Mikhail!","oaOkYa":"You signed in with Yandex ID. Add your birth date and we’ll show your day.","oaOkVk":"You signed in with VK ID. Add your birth date and we’ll show your day.","cancel":"Cancel","sysAsk1":"Allow ","sysAsk2":" to send you notifications?","sysAllow":"Allow","sysDeny":"Don’t allow","notifOn":"Notifications on","helloName":", when is your birthday?"},"es":{"tagline":"Tu cielo para cada día","authTitle":"Tu cielo\npara cada día","authSub":"Tu día según tu fecha de nacimiento, carta natal, compatibilidad y calendarios lunares.","authYa":"Entrar con Yandex ID","authVk":"Entrar con VK ID","authMail":"Entrar con correo","authGuest":"Continuar sin cuenta","authTerms":"Al continuar aceptas los términos de uso y la política de privacidad","mailTitle":"Entrar con correo","mailSub":"Te enviaremos un código de 6 dígitos. Sin contraseña.","mailLabel":"Correo","mailNote":"Usamos el correo solo para entrar y para los recibos.","mailCta":"Recibir código","mailOther":"Entrar de otra forma","codeTitle":"Introduce el código del correo","codeTo":"Enviado a","codeChange":"Cambiar","codeErr":"Código incorrecto. Revisa el correo: quedan 2 intentos.","codeOk":"Listo, entrando","codePaste":"Pegar el código del correo","codeIn":"Podrás pedir un código nuevo en 0:42","codeResend":"Enviar el código otra vez","codeSent2":"Código nuevo enviado","calcTitle":"Calculando tu cielo","calcSteps":["Sol y Luna","Planetas en signos","Casas y Ascendente","Tu día de hoy"],"calcSteps2":["Sol y Luna","Planetas en signos","Números por fecha","Tu día de hoy"],"oaYaTitle":"Abriendo Yandex ID","oaVkTitle":"Abriendo VK ID","oaText":"Confirma en la ventana del servicio. Solo recibimos tu nombre y correo.","oaOkTitle":"¡Hola, Mijaíl!","oaOkYa":"Entraste con Yandex ID. Añade tu fecha de nacimiento y te mostramos tu día.","oaOkVk":"Entraste con VK ID. Añade tu fecha de nacimiento y te mostramos tu día.","cancel":"Cancelar","sysAsk1":"¿Permitir que ","sysAsk2":" te envíe notificaciones?","sysAllow":"Permitir","sysDeny":"No permitir","notifOn":"Notificaciones activadas","helloName":", ¿cuándo es tu cumpleaños?"}};
    Object.assign(t, TA[L] || TA.ru);
    const STK = Object.fromEntries(Object.entries({"seedling":"d86d4ab1ce5b783f13460d57ab58d307","scissors":"f5f48c0bdb6485a73e66c1d111bd995a","apple":"1ad2f73298336d8c6af2cf78c8626eb4","briefcase":"ac612cf877536820533e584dda0ef2b2","house":"81f43cfdff9b8a7c869f74a73ba82f8a","gift":"d257277e5eb8f66d37ed1c82b1cebc5f","chats":"2e59fbb191fbb04bb54ab70acc6a35eb","calendar":"235e69d9ab0ad8362ac7b691a64835f1","poster":"67aafdc71401940732e9d34329a1f3a2","coffee":"7cb710e8656f249f1a681bfcfab1dc72","bell":"719017d6cb06b21767285363bdfc3357","shield":"a5dc45b0c7493d630b95ae5b1a5fd44d","globe":"b458a3e0b56f5dedb08079decf7de1f4","theme":"1114cb30dc7cfc7634faf70dd6655824","star":"cd1670817809c49b9f17937a8ce37d61","help":"8a48fca9a875ec15fab93b4039fa36fc","door":"c9ca0c5e17d973c4d7e8b5f99de07100","person":"496db97b7ac9a840af58cb5180f86916","cards":"f45e688afd14c90ba02408e53011ae7e","bag":"c8d6328c03f2f7271a2d8283516dbcdb","plus":"62c7e646f75925969162bdf5cc64369c","trash":"8b85272e9ce1bb1fb7d8d372411074ba","lock":"eccc9c1c188cd5def73307f3db52aac4","check":"910197c84be2b4bce442df4080dc5935","cross":"6ac3fda433e78649a2003bf346abbf0c","nowifi":"2bf9064d96b77abcf569df9d921aed48","warning":"2600cb54cd49191f113171d918f9bd75","rocket":"9f70bf05d817a36264535b9472ee1a5a","envelope":"6536e80d8bed2903bdf38e70009b9467","tarot":"75215d6ffc416882d8d0ed96b1ef9753","heart":"6330b7b19a3418e0cee1745e2f5843ac","rings":"bbf721fecb37c666ef9a145ba2bbd2db","doc":"532384a3a9be137fce32305b91a7f0e8","chart":"7f3c4747ccb8c009472094e9ad9a571b","car":"fdc504a3ed693e7e4009b7334331a3db","box":"0f26b4de23205c8c886f990901eb23b3","roller":"dc1e69201d9c34b5c79574e12816332a","dumbbell":"e2f049cbdc8480bd318e5f2299e08241","cap":"067d4640a6e0e19f4fb991055e628c4a","plane":"474139c4311bcff9cce4249a0365036a","popper":"50c5dc27373541854ebc322619ce5873","leaf":"997f3dcd68993bd89fa44bf3d4251de1","dice":"6365cb46bb510f08ab5fb6efba652077","loveletter":"91e33cc3c9874f04aca87006cd78d064","moonphase":"2cd0d052e9de91f7a8891684ac692800"}).map(([k0, v0]) => [k0, __asset(v0)]));
    STK.natal = ({"a":"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2064%2064%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22g%22%20cx%3D%22.35%22%20cy%3D%22.3%22%20r%3D%22.8%22%3E%3Cstop%20offset%3D%220%22%20stop-color%3D%22%23fff%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23EEF3FF%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22h%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%22%20stop-color%3D%22%23fff%22%20stop-opacity%3D%22.85%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23fff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2232%22%20cy%3D%2234%22%20r%3D%2227%22%20fill%3D%22%233A4C8F%22%20opacity%3D%22.14%22%2F%3E%3Cpath%20d%3D%22M32.00%204.00A28%2028%200%200%201%2046.00%207.75L41.50%2015.55A19%2019%200%200%200%2032.00%2013.00Z%22%20fill%3D%22%239CC3FF%22%2F%3E%3Cpath%20d%3D%22M46.00%207.75A28%2028%200%200%201%2056.25%2018.00L48.45%2022.50A19%2019%200%200%200%2041.50%2015.55Z%22%20fill%3D%22%23A6E8D3%22%2F%3E%3Cpath%20d%3D%22M56.25%2018.00A28%2028%200%200%201%2060.00%2032.00L51.00%2032.00A19%2019%200%200%200%2048.45%2022.50Z%22%20fill%3D%22%23C2B0FF%22%2F%3E%3Cpath%20d%3D%22M60.00%2032.00A28%2028%200%200%201%2056.25%2046.00L48.45%2041.50A19%2019%200%200%200%2051.00%2032.00Z%22%20fill%3D%22%23D6E6FF%22%2F%3E%3Cpath%20d%3D%22M56.25%2046.00A28%2028%200%200%201%2046.00%2056.25L41.50%2048.45A19%2019%200%200%200%2048.45%2041.50Z%22%20fill%3D%22%2392D8EE%22%2F%3E%3Cpath%20d%3D%22M46.00%2056.25A28%2028%200%200%201%2032.00%2060.00L32.00%2051.00A19%2019%200%200%200%2041.50%2048.45Z%22%20fill%3D%22%23B3C6FF%22%2F%3E%3Cpath%20d%3D%22M32.00%2060.00A28%2028%200%200%201%2018.00%2056.25L22.50%2048.45A19%2019%200%200%200%2032.00%2051.00Z%22%20fill%3D%22%23A3E9C4%22%2F%3E%3Cpath%20d%3D%22M18.00%2056.25A28%2028%200%200%201%207.75%2046.00L15.55%2041.50A19%2019%200%200%200%2022.50%2048.45Z%22%20fill%3D%22%23C6B6FF%22%2F%3E%3Cpath%20d%3D%22M7.75%2046.00A28%2028%200%200%201%204.00%2032.00L13.00%2032.00A19%2019%200%200%200%2015.55%2041.50Z%22%20fill%3D%22%23CFE2FF%22%2F%3E%3Cpath%20d%3D%22M4.00%2032.00A28%2028%200%200%201%207.75%2018.00L15.55%2022.50A19%2019%200%200%200%2013.00%2032.00Z%22%20fill%3D%22%2394D3F2%22%2F%3E%3Cpath%20d%3D%22M7.75%2018.00A28%2028%200%200%201%2018.00%207.75L22.50%2015.55A19%2019%200%200%200%2015.55%2022.50Z%22%20fill%3D%22%23B0CBFF%22%2F%3E%3Cpath%20d%3D%22M18.00%207.75A28%2028%200%200%201%2032.00%204.00L32.00%2013.00A19%2019%200%200%200%2022.50%2015.55Z%22%20fill%3D%22%23ABEBD6%22%2F%3E%3Ccircle%20cx%3D%2232%22%20cy%3D%2232%22%20r%3D%2228%22%20fill%3D%22none%22%20stroke%3D%22%23fff%22%20stroke-width%3D%221.4%22%20opacity%3D%22.9%22%2F%3E%3Ccircle%20cx%3D%2232%22%20cy%3D%2232%22%20r%3D%2219%22%20fill%3D%22url(%23g)%22%20stroke%3D%22%23fff%22%20stroke-width%3D%221.2%22%2F%3E%3Cpath%20d%3D%22M43.97%2037.06L20.86%2038.70%22%20stroke%3D%22%238FA3D9%22%20stroke-width%3D%220.9%22%20opacity%3D%22.75%22%2F%3E%3Cpath%20d%3D%22M20.86%2038.70L30.54%2019.08%22%20stroke%3D%22%238FA3D9%22%20stroke-width%3D%220.9%22%20opacity%3D%22.75%22%2F%3E%3Cpath%20d%3D%22M30.54%2019.08L43.97%2037.06%22%20stroke%3D%22%238FA3D9%22%20stroke-width%3D%220.9%22%20opacity%3D%22.75%22%2F%3E%3Cpath%20d%3D%22M32.92%2044.97L19.83%2027.44%22%20stroke%3D%22%238FA3D9%22%20stroke-width%3D%220.9%22%20opacity%3D%22.75%22%2F%3E%3Cpath%20d%3D%22M19.83%2027.44L41.21%2022.83%22%20stroke%3D%22%238FA3D9%22%20stroke-width%3D%220.9%22%20opacity%3D%22.75%22%2F%3E%3Ccircle%20cx%3D%2243.97%22%20cy%3D%2237.06%22%20r%3D%222.3%22%20fill%3D%22%232F6BFF%22%20stroke%3D%22%23fff%22%20stroke-width%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2232.92%22%20cy%3D%2244.97%22%20r%3D%222.3%22%20fill%3D%22%2319B394%22%20stroke%3D%22%23fff%22%20stroke-width%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2220.86%22%20cy%3D%2238.70%22%20r%3D%222.3%22%20fill%3D%22%237B5CFF%22%20stroke%3D%22%23fff%22%20stroke-width%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2219.83%22%20cy%3D%2227.44%22%20r%3D%222.3%22%20fill%3D%22%232F6BFF%22%20stroke%3D%22%23fff%22%20stroke-width%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2230.54%22%20cy%3D%2219.08%22%20r%3D%222.3%22%20fill%3D%22%2319B394%22%20stroke%3D%22%23fff%22%20stroke-width%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2241.21%22%20cy%3D%2222.83%22%20r%3D%222.3%22%20fill%3D%22%23F5A524%22%20stroke%3D%22%23fff%22%20stroke-width%3D%220.9%22%2F%3E%3Cellipse%20cx%3D%2225%22%20cy%3D%2215%22%20rx%3D%2215%22%20ry%3D%226%22%20fill%3D%22url(%23h)%22%20transform%3D%22rotate(-24%2025%2015)%22%2F%3E%3C%2Fsvg%3E","b":"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2064%2064%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22r%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%221%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%22%20stop-color%3D%22%237FB2FF%22%2F%3E%3Cstop%20offset%3D%22.35%22%20stop-color%3D%22%236FE3D1%22%2F%3E%3Cstop%20offset%3D%22.7%22%20stop-color%3D%22%23A88BFF%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%235E8BFF%22%2F%3E%3C%2FlinearGradient%3E%3CradialGradient%20id%3D%22d%22%20cx%3D%22.4%22%20cy%3D%22.35%22%20r%3D%22.75%22%3E%3Cstop%20offset%3D%220%22%20stop-color%3D%22%232B3C8C%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23141C4F%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22h%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%22%20stop-color%3D%22%23fff%22%20stop-opacity%3D%22.55%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23fff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2232%22%20cy%3D%2232%22%20r%3D%2229%22%20fill%3D%22url(%23r)%22%2F%3E%3Ccircle%20cx%3D%2232%22%20cy%3D%2232%22%20r%3D%2225%22%20fill%3D%22url(%23d)%22%2F%3E%3Cpath%20d%3D%22M32.00%207.00L32.00%2013.00%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.8%22%20opacity%3D%22.45%22%2F%3E%3Cpath%20d%3D%22M44.50%2010.35L41.50%2015.55%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.8%22%20opacity%3D%22.45%22%2F%3E%3Cpath%20d%3D%22M53.65%2019.50L48.45%2022.50%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.8%22%20opacity%3D%22.45%22%2F%3E%3Cpath%20d%3D%22M57.00%2032.00L51.00%2032.00%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.8%22%20opacity%3D%22.45%22%2F%3E%3Cpath%20d%3D%22M53.65%2044.50L48.45%2041.50%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.8%22%20opacity%3D%22.45%22%2F%3E%3Cpath%20d%3D%22M44.50%2053.65L41.50%2048.45%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.8%22%20opacity%3D%22.45%22%2F%3E%3Cpath%20d%3D%22M32.00%2057.00L32.00%2051.00%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.8%22%20opacity%3D%22.45%22%2F%3E%3Cpath%20d%3D%22M19.50%2053.65L22.50%2048.45%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.8%22%20opacity%3D%22.45%22%2F%3E%3Cpath%20d%3D%22M10.35%2044.50L15.55%2041.50%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.8%22%20opacity%3D%22.45%22%2F%3E%3Cpath%20d%3D%22M7.00%2032.00L13.00%2032.00%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.8%22%20opacity%3D%22.45%22%2F%3E%3Cpath%20d%3D%22M10.35%2019.50L15.55%2022.50%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.8%22%20opacity%3D%22.45%22%2F%3E%3Cpath%20d%3D%22M19.50%2010.35L22.50%2015.55%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.8%22%20opacity%3D%22.45%22%2F%3E%3Ccircle%20cx%3D%2232%22%20cy%3D%2232%22%20r%3D%2219%22%20fill%3D%22none%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.8%22%20opacity%3D%22.5%22%2F%3E%3Cpath%20d%3D%22M43.97%2037.06L20.86%2038.70%22%20stroke%3D%22%239DB8FF%22%20stroke-width%3D%220.9%22%20opacity%3D%22.75%22%2F%3E%3Cpath%20d%3D%22M20.86%2038.70L30.54%2019.08%22%20stroke%3D%22%239DB8FF%22%20stroke-width%3D%220.9%22%20opacity%3D%22.75%22%2F%3E%3Cpath%20d%3D%22M30.54%2019.08L43.97%2037.06%22%20stroke%3D%22%239DB8FF%22%20stroke-width%3D%220.9%22%20opacity%3D%22.75%22%2F%3E%3Cpath%20d%3D%22M32.92%2044.97L19.83%2027.44%22%20stroke%3D%22%239DB8FF%22%20stroke-width%3D%220.9%22%20opacity%3D%22.75%22%2F%3E%3Cpath%20d%3D%22M19.83%2027.44L41.21%2022.83%22%20stroke%3D%22%239DB8FF%22%20stroke-width%3D%220.9%22%20opacity%3D%22.75%22%2F%3E%3Ccircle%20cx%3D%2243.97%22%20cy%3D%2237.06%22%20r%3D%222.2%22%20fill%3D%22%232F6BFF%22%20stroke%3D%22%23fff%22%20stroke-width%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2232.92%22%20cy%3D%2244.97%22%20r%3D%222.2%22%20fill%3D%22%2319B394%22%20stroke%3D%22%23fff%22%20stroke-width%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2220.86%22%20cy%3D%2238.70%22%20r%3D%222.2%22%20fill%3D%22%237B5CFF%22%20stroke%3D%22%23fff%22%20stroke-width%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2219.83%22%20cy%3D%2227.44%22%20r%3D%222.2%22%20fill%3D%22%232F6BFF%22%20stroke%3D%22%23fff%22%20stroke-width%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2230.54%22%20cy%3D%2219.08%22%20r%3D%222.2%22%20fill%3D%22%2319B394%22%20stroke%3D%22%23fff%22%20stroke-width%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2241.21%22%20cy%3D%2222.83%22%20r%3D%222.2%22%20fill%3D%22%23F5A524%22%20stroke%3D%22%23fff%22%20stroke-width%3D%220.9%22%2F%3E%3Cellipse%20cx%3D%2225%22%20cy%3D%2214%22%20rx%3D%2215%22%20ry%3D%225.5%22%20fill%3D%22url(%23h)%22%20transform%3D%22rotate(-24%2025%2014)%22%2F%3E%3C%2Fsvg%3E","c":"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2064%2064%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22h%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%22%20stop-color%3D%22%23fff%22%20stop-opacity%3D%22.7%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23fff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3CradialGradient%20id%3D%22g%22%20cx%3D%22.4%22%20cy%3D%22.35%22%20r%3D%22.8%22%3E%3Cstop%20offset%3D%220%22%20stop-color%3D%22%23fff%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23E9EEFF%22%2F%3E%3C%2FradialGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2232%22%20cy%3D%2234%22%20r%3D%2227%22%20fill%3D%22%232A3A80%22%20opacity%3D%22.16%22%2F%3E%3Cpath%20d%3D%22M32.00%204.00A28%2028%200%200%201%2046.00%207.75L41.00%2016.41A18%2018%200%200%200%2032.00%2014.00Z%22%20fill%3D%22%234F86FF%22%2F%3E%3Cpath%20d%3D%22M46.00%207.75A28%2028%200%200%201%2056.25%2018.00L47.59%2023.00A18%2018%200%200%200%2041.00%2016.41Z%22%20fill%3D%22%232EC4B6%22%2F%3E%3Cpath%20d%3D%22M56.25%2018.00A28%2028%200%200%201%2060.00%2032.00L50.00%2032.00A18%2018%200%200%200%2047.59%2023.00Z%22%20fill%3D%22%238B6CFF%22%2F%3E%3Cpath%20d%3D%22M60.00%2032.00A28%2028%200%200%201%2056.25%2046.00L47.59%2041.00A18%2018%200%200%200%2050.00%2032.00Z%22%20fill%3D%22%235AA9FF%22%2F%3E%3Cpath%20d%3D%22M56.25%2046.00A28%2028%200%200%201%2046.00%2056.25L41.00%2047.59A18%2018%200%200%200%2047.59%2041.00Z%22%20fill%3D%22%2336C98E%22%2F%3E%3Cpath%20d%3D%22M46.00%2056.25A28%2028%200%200%201%2032.00%2060.00L32.00%2050.00A18%2018%200%200%200%2041.00%2047.59Z%22%20fill%3D%22%236E7CFF%22%2F%3E%3Cpath%20d%3D%22M32.00%2060.00A28%2028%200%200%201%2018.00%2056.25L23.00%2047.59A18%2018%200%200%200%2032.00%2050.00Z%22%20fill%3D%22%2347B8E8%22%2F%3E%3Cpath%20d%3D%22M18.00%2056.25A28%2028%200%200%201%207.75%2046.00L16.41%2041.00A18%2018%200%200%200%2023.00%2047.59Z%22%20fill%3D%22%239A7BFF%22%2F%3E%3Cpath%20d%3D%22M7.75%2046.00A28%2028%200%200%201%204.00%2032.00L14.00%2032.00A18%2018%200%200%200%2016.41%2041.00Z%22%20fill%3D%22%233FA4FF%22%2F%3E%3Cpath%20d%3D%22M4.00%2032.00A28%2028%200%200%201%207.75%2018.00L16.41%2023.00A18%2018%200%200%200%2014.00%2032.00Z%22%20fill%3D%22%232FBFA3%22%2F%3E%3Cpath%20d%3D%22M7.75%2018.00A28%2028%200%200%201%2018.00%207.75L23.00%2016.41A18%2018%200%200%200%2016.41%2023.00Z%22%20fill%3D%22%237A8CFF%22%2F%3E%3Cpath%20d%3D%22M18.00%207.75A28%2028%200%200%201%2032.00%204.00L32.00%2014.00A18%2018%200%200%200%2023.00%2016.41Z%22%20fill%3D%22%2355C1F0%22%2F%3E%3Ccircle%20cx%3D%2232%22%20cy%3D%2232%22%20r%3D%2228%22%20fill%3D%22none%22%20stroke%3D%22%23fff%22%20stroke-width%3D%221.6%22%2F%3E%3Ccircle%20cx%3D%2232%22%20cy%3D%2232%22%20r%3D%2218%22%20fill%3D%22url(%23g)%22%20stroke%3D%22%23fff%22%20stroke-width%3D%221.4%22%2F%3E%3Cpath%20d%3D%22M43.05%2036.67L21.72%2038.19%22%20stroke%3D%22%237C8FCC%22%20stroke-width%3D%220.9%22%20opacity%3D%22.75%22%2F%3E%3Cpath%20d%3D%22M21.72%2038.19L30.65%2020.08%22%20stroke%3D%22%237C8FCC%22%20stroke-width%3D%220.9%22%20opacity%3D%22.75%22%2F%3E%3Cpath%20d%3D%22M30.65%2020.08L43.05%2036.67%22%20stroke%3D%22%237C8FCC%22%20stroke-width%3D%220.9%22%20opacity%3D%22.75%22%2F%3E%3Cpath%20d%3D%22M32.85%2043.97L20.76%2027.79%22%20stroke%3D%22%237C8FCC%22%20stroke-width%3D%220.9%22%20opacity%3D%22.75%22%2F%3E%3Cpath%20d%3D%22M20.76%2027.79L40.50%2023.53%22%20stroke%3D%22%237C8FCC%22%20stroke-width%3D%220.9%22%20opacity%3D%22.75%22%2F%3E%3Ccircle%20cx%3D%2243.05%22%20cy%3D%2236.67%22%20r%3D%222.2%22%20fill%3D%22%232F6BFF%22%20stroke%3D%22%23fff%22%20stroke-width%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2232.85%22%20cy%3D%2243.97%22%20r%3D%222.2%22%20fill%3D%22%2319B394%22%20stroke%3D%22%23fff%22%20stroke-width%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2221.72%22%20cy%3D%2238.19%22%20r%3D%222.2%22%20fill%3D%22%237B5CFF%22%20stroke%3D%22%23fff%22%20stroke-width%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2220.76%22%20cy%3D%2227.79%22%20r%3D%222.2%22%20fill%3D%22%232F6BFF%22%20stroke%3D%22%23fff%22%20stroke-width%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2230.65%22%20cy%3D%2220.08%22%20r%3D%222.2%22%20fill%3D%22%2319B394%22%20stroke%3D%22%23fff%22%20stroke-width%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2240.50%22%20cy%3D%2223.53%22%20r%3D%222.2%22%20fill%3D%22%23F5A524%22%20stroke%3D%22%23fff%22%20stroke-width%3D%220.9%22%2F%3E%3Cellipse%20cx%3D%2224%22%20cy%3D%2215%22%20rx%3D%2216%22%20ry%3D%226.5%22%20fill%3D%22url(%23h)%22%20transform%3D%22rotate(-24%2024%2015)%22%2F%3E%3C%2Fsvg%3E"})[this.props.natIco || 'b'] || STK.cards;
    const SIGNS = { ru: ['Овен', 'Телец', 'Близнецы', 'Рак', 'Лев', 'Дева', 'Весы', 'Скорпион', 'Стрелец', 'Козерог', 'Водолей', 'Рыбы'], en: ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'], es: ['Aries', 'Tauro', 'Géminis', 'Cáncer', 'Leo', 'Virgo', 'Libra', 'Escorpio', 'Sagitario', 'Capricornio', 'Acuario', 'Piscis'] };
    const SIGN_GEN = ['Овна', 'Тельца', 'Близнецов', 'Рака', 'Льва', 'Девы', 'Весов', 'Скорпиона', 'Стрельца', 'Козерога', 'Водолея', 'Рыб'];
    const RANGES = {
      ru: ['21 марта - 19 апреля', '20 апреля - 20 мая', '21 мая - 20 июня', '21 июня - 22 июля', '23 июля - 22 августа', '23 августа - 22 сентября', '23 сентября - 22 октября', '23 октября - 21 ноября', '22 ноября - 21 декабря', '22 декабря - 19 января', '20 января - 18 февраля', '19 февраля - 20 марта'],
      en: ['Mar 21 - Apr 19', 'Apr 20 - May 20', 'May 21 - Jun 20', 'Jun 21 - Jul 22', 'Jul 23 - Aug 22', 'Aug 23 - Sep 22', 'Sep 23 - Oct 22', 'Oct 23 - Nov 21', 'Nov 22 - Dec 21', 'Dec 22 - Jan 19', 'Jan 20 - Feb 18', 'Feb 19 - Mar 20'],
      es: ['21 mar - 19 abr', '20 abr - 20 may', '21 may - 20 jun', '21 jun - 22 jul', '23 jul - 22 ago', '23 ago - 22 sep', '23 sep - 22 oct', '23 oct - 21 nov', '22 nov - 21 dic', '22 dic - 19 ene', '20 ene - 18 feb', '19 feb - 20 mar'],
    }[L] || ['21 марта - 19 апреля', '20 апреля - 20 мая', '21 мая - 20 июня', '21 июня - 22 июля', '23 июля - 22 августа', '23 августа - 22 сентября', '23 сентября - 22 октября', '23 октября - 21 ноября', '22 ноября - 21 декабря', '22 декабря - 19 января', '20 января - 18 февраля', '19 февраля - 20 марта'];
    const RANGES_SHORT = ['21.03 - 19.04', '20.04 - 20.05', '21.05 - 20.06', '21.06 - 22.07', '23.07 - 22.08', '23.08 - 22.09', '23.09 - 22.10', '23.10 - 21.11', '22.11 - 21.12', '22.12 - 19.01', '20.01 - 18.02', '19.02 - 20.03'];
    const ELEM = { ru: ['Огонь', 'Земля', 'Воздух', 'Вода'], en: ['Fire', 'Earth', 'Air', 'Water'], es: ['Fuego', 'Tierra', 'Aire', 'Agua'] }[L] || ['Огонь', 'Земля', 'Воздух', 'Вода'];
    const ILL = ['8b4e4348314a03fd8110c70052b88dab', '8fdbb872564fce8257807e86d1574a08', '3227d2b07b94adc9d1c99374f8af7837', 'e29c2be7ba5a115d2d69ae26f5b42c9a', 'db61ec823a14ef8f7682bed77c9ce7f9', 'cead8566fe22697541defe3f79770d01', '484e28357b9355af2ea74a37f48a8cbb', '37864ac97a865df84fe641e632027eb9', 'd5adc75161387ea20fa4b2d21adab9d1', 'c8c288d78e75e4e4528bd04271a0c065', '0be71886db56001e819931122fb844df', '3130f45a7f012e01985f5fafe7c62a6a'].map(P);
    const SIGN_VID = ["c560552eacb7bfc479da0a6dd6a28998", "d9538a53eeb9109412baf8dea218439a", "0d3b84cfbf0772be149f3f9598e7e5d2", "1abc3a550566a1a5a70924c47d9e53a7", "8f40a1f81ab898e855a5fd4f5a054f8e", "cd1e2bf4b3f5ee5217b5a15ab7e9f703", "8b2ccd6801d18263cb71b4563b9a06ab", "14fa124089aa29377a672764041fd97f", "e565cec53bff68a05c8e7ccfcfa607a5", "2d96748c541a6f622d4fea81b203a605", "565cfeb16fee790360f2b4f429f23bf9", "b7eda4ac2f8bfbeabebdfb5e6c540c83"].map(P);
    const SYM = ['2e386c7f0048b76295ca5500a4ba45ce', 'f4a6ec78c33460b881140d09ced89045', 'e34c5791b381b00567abb2c6ea75e214', '8a0fb9591db42fdf3a0fa8754bf741b8', '6f674cc5d373bbc33c97840b88c27226', '71014d957bd2cf09e7a60ee35748c2ca', 'e0e114970454421a0af5ad4fb2a5969c', 'f54ac8efd23cb39c970ff6f0b05f26d3', '32ee03213680f7465ba455bcfded5ed5', 'a150dfd5a519705691d7e2ee56f1848a', 'f1ad890df9571ebb4545dd17e5c06074', '3e9da8d518af27ecf6f028e75c9be4bf'].map(P);
    const PL = { sun: P('86a7957cdd3786851727a3fbfb292883'), moon: P('88c3525530e8296bb757cee6d3969ed2'), mercury: P('8272710efcb8b7463e2f535828748417'), venus: P('b501ee38dc5b98abc0578465828d0cab'), mars: P('a04ddfb12c4bd011ee5643f31b8ad6cf'), jupiter: P('c0cc9837ee06e27d95ed7a52d01dff87'), saturn: P('fedabd79a0400766be11bc7c45db6a15'), uranus: P('d6fd636d503cb1d96145b99a9d4ea676'), neptune: P('eebde77e9bce8c9d6d1460177550d438'), pluto: P('75d1ccf1aad760ffc5171e58164314df') };
    const MONTHS = { ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'], en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'] }[L];

    if (s.bgMode !== 'sky') Object.assign(c, dark ? {
      page: '#1C1D21', paper: '#27282E', glassSky: '#27282E', glassSkyBorder: 'rgba(255,255,255,0.04)', groupShadow: 'none', sheetGlass: 'rgba(39,40,46,0.9)', sheetGlassBorder: 'rgba(255,255,255,0.06)', popup: 'rgba(39,40,46,0.94)', popupSolid: '#27282E',
      matrixBg: 'linear-gradient(180deg,#26233B 0%,#1C1D21 60%)', barFade: 'linear-gradient(180deg, rgba(28,29,33,.97) 0%, rgba(28,29,33,.85) 65%, rgba(28,29,33,0) 100%)',
    } : {
      page: '#FFFFFF', paper: '#F4F4F6', glassSky: '#F4F4F6', glassSkyBorder: 'rgba(11,13,18,0)', groupShadow: 'none', sheetGlass: 'rgba(255,255,255,0.88)', sheetGlassBorder: 'rgba(11,13,18,0.06)',
      matrixBg: 'linear-gradient(180deg,#F1EEFF 0%,#FFFFFF 55%)', barFade: 'linear-gradient(180deg, rgba(255,255,255,.97) 0%, rgba(255,255,255,.86) 65%, rgba(255,255,255,0) 100%)',
    });
    const scr = s.screen;
    const TH = {
      nebula: ['linear-gradient(110deg,#3B5BFF 0%,#4338CA 34%,#4C1D95 68%,#2E1065 100%)', 'rgba(55,48,163,.6)', '#4F46E5', '#A5B4FC'],
      deep: ['linear-gradient(110deg,#3B5BFF 0%,#4338CA 34%,#4C1D95 68%,#2E1065 100%)', 'rgba(76,29,149,.6)', '#5B2FD1', '#B39DFF'],
      plum: ['linear-gradient(110deg,#3B5BFF 0%,#4338CA 34%,#4C1D95 68%,#2E1065 100%)', 'rgba(91,49,184,.6)', '#5E31B8', '#BCA6FF'],
      indigo: ['linear-gradient(110deg,#3B5BFF 0%,#4338CA 34%,#4C1D95 68%,#2E1065 100%)', 'rgba(49,46,129,.6)', '#3F46C8', '#A5B4FC'],
      cosmic: ['linear-gradient(110deg,#3B5BFF 0%,#4338CA 34%,#4C1D95 68%,#2E1065 100%)', 'rgba(67,56,202,.6)', '#5134C8', '#B4A2FF'],
      gold: ['linear-gradient(110deg,#3B5BFF 0%,#4338CA 34%,#4C1D95 68%,#2E1065 100%)', 'rgba(76,29,149,.6)', '#5B2FD1', '#D9C08A'],
    };
    const secTheme = (['notifSettings', 'myCharts', 'purchases', 'support', 'shop', 'gift'].indexOf(scr) >= 0) ? 'cosmic' : (['entry', 'today', 'moon', 'splash', 'auth', 'email', 'code', 'calc'].indexOf(scr) >= 0) ? (s.period === 'dates' ? 'indigo' : 'nebula') : (['mine', 'chapter', 'tarot', 'tarotDeck', 'tarotRead', 'runeDeck', 'runeRead', 'askAnswer', 'guide', 'year'].indexOf(scr) >= 0) ? 'deep' : (scr === 'people' || scr === 'person' || scr === 'pair' || scr === 'pairResult') ? 'plum' : scr === 'plus' ? 'gold' : 'cosmic';
    const th = TH[secTheme];
    const hexA = (h, a) => { const v = parseInt(h.slice(1), 16); return 'rgba(' + (v >> 16) + ',' + ((v >> 8) & 255) + ',' + (v & 255) + ',' + a + ')'; };
    c.accent = dark ? th[3] : th[2]; c.accentSoft = hexA(c.accent, dark ? 0.24 : 0.15); c.accentSoft2 = hexA(c.accent, dark ? 0.42 : 0.3);
    const CTA_ALL = {
      flow: [th[0], '0 14px 28px -16px rgba(67,56,202,.6)', '#ffffff'],
      ultra: ['#2E46D8', '0 14px 28px -16px rgba(46,70,216,.55)', '#ffffff'],
      night: ['radial-gradient(1.3px 1.3px at 14% 34%, rgba(255,255,255,.8), rgba(255,255,255,0)), radial-gradient(1px 1px at 31% 72%, rgba(255,255,255,.55), rgba(255,255,255,0)), radial-gradient(1.6px 1.6px at 47% 22%, rgba(255,231,170,.9), rgba(255,231,170,0)), radial-gradient(1px 1px at 63% 64%, rgba(255,255,255,.6), rgba(255,255,255,0)), radial-gradient(1.2px 1.2px at 79% 30%, rgba(255,255,255,.7), rgba(255,255,255,0)), radial-gradient(1px 1px at 91% 70%, rgba(255,255,255,.5), rgba(255,255,255,0)), linear-gradient(180deg,#1C2662 0%,#0F1640 100%)', '0 14px 28px -16px rgba(15,22,64,.65)', '#ffffff'],
      ink: dark ? ['#F2F3F5', 'none', '#111216'] : ['#16171C', '0 14px 28px -16px rgba(10,10,20,.5)', '#ffffff'],
      violet: ['#40249A', '0 14px 28px -16px rgba(64,36,154,.55)', '#ffffff'],
      gold: ['linear-gradient(180deg,#F4CD74 0%,#E2AC43 100%)', '0 14px 28px -16px rgba(170,110,20,.55)', '#2A1C02'],
      tint: dark ? ['rgba(165,180,252,.18)', 'none', '#C7D2FE'] : ['#E7ECFF', 'none', '#2B3CC8'],
      light: dark ? ['#2A2C34', 'inset 0 0 0 1px rgba(255,255,255,.12)', '#FFFFFF'] : ['#FFFFFF', '0 10px 24px -14px rgba(10,20,60,.35), inset 0 0 0 1px rgba(11,13,18,.08)', '#16171C'],
    };
    const CTA_V = CTA_ALL[s.btnStyle] || CTA_ALL.night;
    const ctaTheme = { cta: CTA_V[0], shadow: CTA_V[1], fg: CTA_V[2] };
    const WHO = {
      me: { other: false, sex: 'm', name: 'Михаил', gen: '', acc: '', about: 'о тебе', sub: '6 марта 1989 · 23:15 · Сергиев Посад', over: 'Михаил · Рыбы', title: 'Моя натальная карта', storyTitle: 'Рассказ о тебе', buyLabel: 'Открыть все 12 глав', price: '99 ₽', note: '', asc: 217.0, ascIdx: 7, cusps: [217.0, 244.8, 282.3, 324.1, 356.8, 20.0, 37.0, 64.8, 102.3, 144.1, 176.8, 200.0], nat: [['sun', 346.2, 'Солнце', 'Рыбы', '16°12′', '4 дом'], ['moon', 333.3, 'Луна', 'Рыбы', '3°18′', '4 дом'], ['mercury', 324.1, 'Меркурий', 'Водолей', '24°06′', '3 дом'], ['venus', 338.9, 'Венера', 'Рыбы', '8°54′', '4 дом'], ['mars', 57.3, 'Марс', 'Телец', '27°18′', '7 дом'], ['jupiter', 59.4, 'Юпитер', 'Телец', '29°24′', '7 дом'], ['saturn', 282.2, 'Сатурн', 'Козерог', '12°12′', '2 дом'], ['uranus', 274.9, 'Уран', 'Козерог', '4°54′', '2 дом'], ['neptune', 282.0, 'Нептун', 'Козерог', '12°00′', '2 дом'], ['pluto', 225.1, 'Плутон', 'Скорпион', '15°06′', '1 дом']], big3: [['Рыбы', '4 дом'], ['Рыбы', '4 дом'], ['Скорпион', '7°00′']], highlights: [['Солнце, Луна и Венера в Рыбах, в доме семьи', 'Чувства, вкус и привычки у тебя заодно, а дом и близкие для тебя главное.'], ['Солнце и Плутон в трине, точность 1°', 'Самая точная связь в карте: ты сильнее, чем кажешься, и умеешь начинать заново.'], ['Марс и Юпитер вместе в доме партнёрства', 'Вдвоём и в работе с людьми ты двигаешься быстрее и смелее, чем один.']], chTitles: ['Какой ты на самом деле', 'Чувства и близость', 'Как ты общаешься', 'Деньги и что тебе ценно', 'Работа и призвание', 'Любовь и пара'], chTopics: ['Любовь', 'Деньги', 'Работа', 'Семья', 'Друзья', 'Здоровье и силы'], ch1: {"title":"Какой ты на самом деле","p1":"Ты чувствуешь людей раньше, чем они что-то скажут. Входишь в комнату и уже понимаешь, кто устал, кто обижен, а кто ждёт внимания. Это сильная сторона, но она забирает много сил.","p2":"Снаружи ты кажешься спокойным и даже закрытым. Внутри всё наоборот: решения ты принимаешь сердцем, а потом ищешь им разумное объяснение.","why":"Солнце, Луна и Венера у тебя в Рыбах, в доме семьи, а Асцендент в Скорпионе. Рыбы дают чуткость, Скорпион прячет её за спокойным лицом.","p3":"Тебе важно время одному. Без него ты начинаешь раздражаться по мелочам и сам не понимаешь почему."}, mxV: [6, 3, 9, 18, 9, 9, 12, 9, 6, 9, 9, 9, 18], steps: [['Считаем по дате 6 марта 1989', 'Начинаем с дня рождения'], ['Шаг 1 · День', 'Точка слева: 6'], ['Шаг 2 · Месяц', 'Точка сверху: 3'], ['Шаг 3 · Год', '1 + 9 + 8 + 9 = 27 → 2 + 7 = 9'], ['Шаг 4 · Сумма', '6 + 3 + 9 = 18'], ['Шаг 5 · Центр', '6 + 3 + 9 + 18 = 36 → 9'], ['Готово · классическая методика', 'Нажми на любой раздел, чтобы прочитать']], mxs: [['9', 'Характер', 'Кто ты, когда никто не смотрит', false], ['9·9·18·9', 'Предназначение', 'Четыре цели: для себя, для людей, для души и общая', false], ['3·15·12', 'Таланты', 'Что даётся легче, чем другим', true], ['9', 'Деньги', 'Через что приходят и что мешает', true], ['18', 'Любовь', 'Каким должен быть твой человек', true], ['9·9·18', 'Что тянется из прошлого', 'Привычки, которые повторяются', true], ['18·18', 'Род', 'Что передалось по роду', true], ['7 строк', 'Ресурсы', 'Тело, энергия и эмоции, без медицины', true], ['0-80', 'Годы жизни', 'Что для тебя главное сейчас, в 37 лет', true]], mxCenter: { over: 'Центр · 9 · аркан Отшельник', title: 'Ты человек глубины', text: 'Тебе нужно время наедине с собой, чтобы понять, чего ты хочешь. В тишине ты думаешь лучше всего и видишь то, что другие пропускают.' }, num: { lp: '9', lpTitle: 'Ты доводишь до смысла', calc1: '6 + 3 + 1 + 9 + 8 + 9 = 36', calc2: '3 + 6 = 9', lpText: 'Тебе мало просто сделать, хочется, чтобы это кому-то помогло. Отсюда сила и усталость: ты берёшь на себя больше других.', pyNums: '36 · 9 · 24 · 6', pySummary: 'Ярче всего три шестёрки и три девятки: ты практичный и с цепкой памятью. Пятёрок и семёрок нет, поэтому полагайся на план, а не на удачу.', year: '1', yearOver: 'Твой 2026 · личный год', yearTitle: 'Год новых начал', yearText: 'Хорошо браться за новое и решать за себя.' }, py: [['1', 'Характер', 1], ['2', 'Энергия', 1], ['33', 'Интерес к знаниям', 2], ['4', 'Выносливость', 1], ['нет', 'Логика', 0], ['666', 'Труд', 3], ['нет', 'Удача', 0], ['8', 'Ответственность', 1], ['999', 'Память', 3]], askTitle: 'Спроси о своей карте или о том, что сейчас волнует', askChips: ['Как мне лучше отдыхать?', 'Почему я так устаю?', 'Кто мне подходит?'] },
      dariya: { other: true, sex: 'f', name: 'Дария', gen: 'Дарии', acc: 'Дарию', about: 'о Дарии', sub: '12 августа 1994 · 14:30 · Москва', over: 'Дария · Лев', title: 'Натальная карта Дарии', storyTitle: 'Рассказ о Дарии', buyLabel: 'Вся карта Дарии', price: '49 ₽', note: 'Читаешь карту Дарии: всё как в твоей, только рассказ о Дарии.', asc: 223.5, ascIdx: 7, cusps: [223.5,260.3,297.1,333.9,357.1,20.3,43.5,80.3,117.1,153.9,177.1,200.3], nat: [["sun",139.5,"Солнце","Лев","19°30′","9 дом"],["moon",205.6,"Луна","Весы","25°37′","12 дом"],["mercury",138.8,"Меркурий","Лев","18°51′","9 дом"],["venus",185,"Венера","Весы","5°02′","11 дом"],["mars",87.1,"Марс","Близнецы","27°08′","8 дом"],["jupiter",217.2,"Юпитер","Скорпион","7°12′","12 дом"],["saturn",340.5,"Сатурн","Рыбы","10°30′","4 дом"],["uranus",293.4,"Уран","Козерог","23°21′","2 дом"],["neptune",291.2,"Нептун","Козерог","21°13′","2 дом"],["pluto",235.3,"Плутон","Скорпион","25°17′","1 дом"]], big3: [["Лев","9 дом"],["Весы","12 дом"],["Скорпион","13°30′"]], highlights: [["Солнце и Меркурий вместе во Льве","Она говорит так же ярко, как живёт: мысли сразу вслух и с жаром. Ей важно, чтобы её слушали и замечали."],["Луна в Весах в 12 доме","Свои чувства она прячет глубже, чем кажется. Снаружи лёгкость и улыбка, а внутри ей нужен человек, рядом с которым можно не держать лицо."],["Асцендент в Скорпионе","С первого взгляда она кажется закрытой и сильной. Доверяет не сразу, но если подпустила, то всерьёз и надолго."]], chTitles: ["Какая она на самом деле","Чувства и близость","Как она общается","Деньги и что ей ценно","Работа и призвание","Любовь и пара"], chTopics: ['Любовь', 'Деньги', 'Работа', 'Дом и быт', 'Друзья', 'Здоровье и силы'], ch1: {"title":"Какая она на самом деле","p1":"Дария живёт ярко и хочет, чтобы это было видно. Ей важно не просто сделать дело, а сделать его красиво, и чтобы это заметили. Похвала для неё как топливо: без неё она быстро гаснет.","p2":"Снаружи она кажется сильной и немного закрытой, к новым людям приглядывается долго. Зато своим она отдаёт очень много: время, внимание, заботу.","why":"Солнце и Меркурий у Дарии во Льве, а Асцендент в Скорпионе. Лев даёт яркость и желание быть замеченной, Скорпион добавляет осторожности с чужими.","p3":"С ней лучше говорить прямо и тепло. Холодный тон она запоминает надолго, а искреннее «ты молодец» помнит ещё дольше."}, mxV: [12,8,5,7,5,20,13,12,19,12,22,5,7], steps: [["Считаем по дате 12 августа 1994","Начинаем с дня рождения"],["Шаг 1 · День","Точка слева: 12"],["Шаг 2 · Месяц","Точка сверху: 8"],["Шаг 3 · Год","1 + 9 + 9 + 4 = 23 → 5"],["Шаг 4 · Сумма","12 + 8 + 5 = 25 → 7"],["Шаг 5 · Центр","12 + 8 + 5 + 7 = 32 → 5"],["Готово · классическая методика","Нажми на любой раздел, чтобы прочитать"]], mxs: [["5","Характер","Кто она, когда никто не смотрит",false],["5·10·15·7","Предназначение","Четыре цели: для себя, для людей, для души и общая",false],["8·20·13","Таланты","Что даётся ей легче, чем другим",true],["5","Деньги","Через что приходят и что мешает",true],["7","Любовь","Каким должен быть её человек",true],["12·19·7","Что тянется из прошлого","Привычки, которые повторяются",true],["5·5","Род","Что передалось по роду",true],["7 строк","Ресурсы","Тело, энергия и эмоции, без медицины",true],["0-80","Годы жизни","Какая энергия ведёт её сейчас, в 32",true]], mxCenter: {"over":"Центр · 5 · аркан Иерофант","title":"Она человек принципов","text":"Ей важно, чтобы всё было честно и по правилам, которые она сама считает верными. Она любит объяснять и учить, и к ней правда идут за советом."}, num: {"lp":"7","lpTitle":"Она ищет суть","calc1":"1 + 2 + 8 + 1 + 9 + 9 + 4 = 34","calc2":"3 + 4 = 7","lpText":"Ей мало поверхностного: она хочет понять, как всё устроено на самом деле. Поэтому ей нужно время побыть одной и подумать, прежде чем отвечать.","pyNums":"34 · 7 · 32 · 5","pySummary":"Характер, энергия, знания и память у неё ровные, всего по два. Шестёрок нет: однообразная тяжёлая работа её быстро выматывает, ей нужно разнообразие.","year":"3","yearOver":"Её 2026 · личный год","yearTitle":"Год общения и творчества","yearText":"Хорошо знакомиться, выступать и пробовать новое."}, py: [["11","Характер",2],["22","Энергия",2],["33","Интерес к знаниям",2],["44","Выносливость",2],["5","Логика",1],["нет","Труд",0],["7","Удача",1],["8","Ответственность",1],["99","Память",2]], askTitle: 'Спроси про Дарию: как с ней говорить, что ей подарить', askChips: ["Как Дарии сказать о проблеме?","Что Дарии подарить?","Почему она обижается на мелочи?"] },
      nika: { other: true, sex: 'f', name: 'Ника', gen: 'Ники', acc: 'Нику', about: 'о Нике', sub: '7 января 1996 · 09:15 · Санкт-Петербург', over: 'Ника · Козерог', title: 'Натальная карта Ники', storyTitle: 'Рассказ о Нике', buyLabel: 'Вся карта Ники', price: '49 ₽', note: 'Читаешь карту Ники: всё как в твоей, только рассказ о Нике.', asc: 271.6, ascIdx: 9, cusps: [271.6,318.6,5.6,52.6,65.6,78.6,91.6,138.6,185.6,232.6,245.6,258.6], nat: [["sun",286.2,"Солнце","Козерог","16°13′","1 дом"],["moon",121.4,"Луна","Лев","1°22′","7 дом"],["mercury",304.5,"Меркурий","Водолей","4°32′","1 дом"],["venus",320.3,"Венера","Водолей","20°19′","2 дом"],["mars",299.1,"Марс","Козерог","29°04′","1 дом"],["jupiter",270.9,"Юпитер","Козерог","0°53′","12 дом"],["saturn",349.8,"Сатурн","Рыбы","19°51′","2 дом"],["uranus",299.7,"Уран","Козерог","29°42′","1 дом"],["neptune",294.9,"Нептун","Козерог","24°55′","1 дом"],["pluto",242.2,"Плутон","Стрелец","2°09′","10 дом"]], big3: [["Козерог","1 дом"],["Лев","7 дом"],["Козерог","1°33′"]], highlights: [["Солнце, Марс и Асцендент в Козероге","Она собранная и упорная: если взялась, доведёт до конца. Со стороны кажется строгой, хотя просто серьёзно относится к словам."],["Луна во Льве в доме партнёрства","Рядом с близким человеком она теплеет и раскрывается. Ей важно чувствовать, что её ценят, и она щедро отвечает тем же."],["Меркурий и Венера в Водолее","Она думает нестандартно и любит людей со своим взглядом на мир. Скучные разговоры её утомляют, а свежая идея цепляет сразу."]], chTitles: ["Какая она на самом деле","Чувства и близость","Как она общается","Деньги и что ей ценно","Работа и призвание","Любовь и пара"], chTopics: ['Любовь', 'Деньги', 'Работа', 'Дом и быт', 'Друзья', 'Здоровье и силы'], ch1: {"title":"Какая она на самом деле","p1":"Ника серьёзная и собранная: если пообещала, сделает. Она не любит пустых разговоров и ценит людей, которые держат слово.","p2":"За строгим видом у неё много тепла. С близкими она открывается, шутит и щедро заботится, просто показывает это не каждому.","why":"Солнце, Марс и Асцендент у Ники в Козероге, а Луна во Льве в доме партнёрства. Козерог даёт выдержку, Лев согревает её в отношениях.","p3":"Чтобы с ней было легко, не опаздывай и не бросай слов на ветер. Её доверие растёт медленно, зато надолго."}, mxV: [7,1,7,15,3,8,8,22,22,18,10,20,10], steps: [["Считаем по дате 7 января 1996","Начинаем с дня рождения"],["Шаг 1 · День","Точка слева: 7"],["Шаг 2 · Месяц","Точка сверху: 1"],["Шаг 3 · Год","1 + 9 + 9 + 6 = 25 → 7"],["Шаг 4 · Сумма","7 + 1 + 7 = 15"],["Шаг 5 · Центр","7 + 1 + 7 + 15 = 30 → 3"],["Готово · классическая методика","Нажми на любой раздел, чтобы прочитать"]], mxs: [["3","Характер","Кто она, когда никто не смотрит",false],["3·6·9·15","Предназначение","Четыре цели: для себя, для людей, для души и общая",false],["1·8·8","Таланты","Что даётся ей легче, чем другим",true],["20","Деньги","Через что приходят и что мешает",true],["10","Любовь","Каким должен быть её человек",true],["18·6·15","Что тянется из прошлого","Привычки, которые повторяются",true],["3·3","Род","Что передалось по роду",true],["7 строк","Ресурсы","Тело, энергия и эмоции, без медицины",true],["0-80","Годы жизни","Какая энергия ведёт её сейчас, в 30",true]], mxCenter: {"over":"Центр · 3 · аркан Императрица","title":"Рядом с ней всё расцветает","text":"Дом, проекты, люди: там, где она, становится уютнее и живее. Ей важно видеть результат своих рук и своей заботы."}, num: {"lp":"6","lpTitle":"Она про заботу","calc1":"7 + 1 + 1 + 9 + 9 + 6 = 33","calc2":"3 + 3 = 6","lpText":"Ей важно, чтобы близким было хорошо, и она берёт на себя больше, чем просят. Ей стоит иногда разрешать заботиться о себе.","pyNums":"33 · 6 · 19 · 10","pySummary":"Четыре единицы: характер сильный, она умеет настоять на своём. Двоек нет, поэтому силы ей нужно беречь и вовремя отдыхать.","year":"9","yearOver":"Её 2026 · личный год","yearTitle":"Год завершений","yearText":"Хорошо доделывать начатое и отпускать лишнее."}, py: [["1111","Характер",3],["нет","Энергия",0],["33","Интерес к знаниям",2],["нет","Выносливость",0],["нет","Логика",0],["66","Труд",2],["7","Удача",1],["нет","Ответственность",0],["999","Память",3]], askTitle: 'Спроси про Нику: как с ней говорить, что ей подарить', askChips: ["Как с Никой помириться?","Что Нике подарить?","Почему она кажется строгой?"] },
      mark: { other: true, sex: 'm', name: 'Марк', gen: 'Марка', acc: 'Марка', about: 'о Марке', sub: '3 сентября 1992 · 22:40 · Казань', over: 'Марк · Дева', title: 'Натальная карта Марка', storyTitle: 'Рассказ о Марке', buyLabel: 'Вся карта Марка', price: '49 ₽', note: 'Читаешь карту Марка: всё как в твоей, только рассказ о Марке.', asc: 82.1, ascIdx: 2, cusps: [82.1,98,113.9,129.8,173.9,218,262.1,278,293.9,309.8,353.9,38], nat: [["sun",161.5,"Солнце","Дева","11°30′","4 дом"],["moon",249.6,"Луна","Стрелец","9°33′","6 дом"],["mercury",150.8,"Меркурий","Дева","0°50′","4 дом"],["venus",183.8,"Венера","Весы","3°49′","5 дом"],["mars",85.1,"Марс","Близнецы","25°03′","1 дом"],["jupiter",172.1,"Юпитер","Дева","22°05′","4 дом"],["saturn",313.2,"Сатурн","Водолей","13°13′","10 дом"],["uranus",284.2,"Уран","Козерог","14°12′","8 дом"],["neptune",286.3,"Нептун","Козерог","16°20′","8 дом"],["pluto",230.5,"Плутон","Скорпион","20°29′","6 дом"]], big3: [["Дева","4 дом"],["Стрелец","6 дом"],["Близнецы","22°03′"]], highlights: [["Солнце, Меркурий и Юпитер в Деве, в доме дома","Он надёжный и внимательный к деталям, особенно когда речь о близких и доме. Помочь делом ему естественнее, чем говорить красивые слова."],["Асцендент и Марс в Близнецах","С ним легко заговорить: он быстрый, любопытный и с юмором. Ему скучно сидеть на месте, нужны движение и новые люди."],["Луна в Стрельце","Ему спокойно, когда впереди цель или поездка. Если загнать его в рутину, он начнёт тосковать, поэтому ему важна свобода."]], chTitles: ["Какой он на самом деле","Чувства и близость","Как он общается","Деньги и что ему ценно","Работа и призвание","Любовь и пара"], chTopics: ['Любовь', 'Деньги', 'Работа', 'Дом и быт', 'Друзья', 'Здоровье и силы'], ch1: {"title":"Какой он на самом деле","p1":"Марк быстрый и любопытный: ему интересно всё новое, и заговорить с ним легко. Он легко шутит и быстро переключается.","p2":"При этом в делах он внимательный и надёжный. Особенно когда речь о доме и близких: тут он заметит любую мелочь и поможет делом.","why":"Асцендент и Марс у Марка в Близнецах, а Солнце, Меркурий и Юпитер в Деве в доме дома. Близнецы дают лёгкость, Дева добавляет точности.","p3":"Не загоняй его в рутину и не торопи с разговором о чувствах. Дай ему время и свободу, и он сам придёт поговорить."}, mxV: [3,9,21,6,12,12,3,9,9,18,6,12,6], steps: [["Считаем по дате 3 сентября 1992","Начинаем с дня рождения"],["Шаг 1 · День","Точка слева: 3"],["Шаг 2 · Месяц","Точка сверху: 9"],["Шаг 3 · Год","1 + 9 + 9 + 2 = 21"],["Шаг 4 · Сумма","3 + 9 + 21 = 33 → 6"],["Шаг 5 · Центр","3 + 9 + 21 + 6 = 39 → 12"],["Готово · классическая методика","Нажми на любой раздел, чтобы прочитать"]], mxs: [["12","Характер","Кто он, когда никто не смотрит",false],["21·6·9·15","Предназначение","Четыре цели: для себя, для людей, для души и общая",false],["9·12·3","Таланты","Что даётся ему легче, чем другим",true],["12","Деньги","Через что приходят и что мешает",true],["6","Любовь","Каким должен быть его человек",true],["18·6·6","Что тянется из прошлого","Привычки, которые повторяются",true],["21·12","Род","Что передалось по роду",true],["7 строк","Ресурсы","Тело, энергия и эмоции, без медицины",true],["0-80","Годы жизни","Какая энергия ведёт его сейчас, в 34",true]], mxCenter: {"over":"Центр · 12 · аркан Повешенный","title":"Он видит то, что другие пропускают","text":"Он умеет остановиться и посмотреть на ситуацию с неожиданной стороны. Иногда слишком долго ждёт и жертвует собой ради других, ему важно вовремя выбирать себя."}, num: {"lp":"6","lpTitle":"Он про надёжность","calc1":"3 + 9 + 1 + 9 + 9 + 2 = 33","calc2":"3 + 3 = 6","lpText":"Он чувствует ответственность за своих и старается, чтобы всем было хорошо. Ему важно слышать спасибо.","pyNums":"33 · 6 · 27 · 9","pySummary":"Четыре девятки: отличная память и сильный ум. Три тройки: он тянется к знаниям и любит разбираться, как всё устроено.","year":"4","yearOver":"Его 2026 · личный год","yearTitle":"Год порядка и работы","yearText":"Хорошо строить планы и закладывать основу."}, py: [["1","Характер",1],["22","Энергия",2],["333","Интерес к знаниям",3],["нет","Выносливость",0],["нет","Логика",0],["6","Труд",1],["7","Удача",1],["нет","Ответственность",0],["9999","Память",3]], askTitle: 'Спроси про Марка: как с ним говорить, что ему подарить', askChips: ["Как Марку сказать, что обидно?","Что Марку подарить?","Почему он уходит от разговора?"] },
      olya: { other: true, sex: 'f', name: 'Оля', gen: 'Оли', acc: 'Олю', about: 'об Оле', sub: '14 октября 1994 · 12:00 · Москва', over: 'Оля · Весы', title: 'Карта Оли', storyTitle: 'Рассказ об Оле', buyLabel: 'Вся карта Оли', price: '49 ₽', note: 'Читаешь карту Оли: всё как в твоей, только рассказ об Оле.', asc: 250.5, ascIdx: 8, cusps: [250.5,292.5,334.6,16.6,34.6,52.5,70.5,112.5,154.6,196.6,214.6,232.5], nat: [["sun",200.8,"Солнце","Весы","20°47′","10 дом"],["moon",322.4,"Луна","Водолей","22°21′","2 дом"],["mercury",214.8,"Меркурий","Скорпион","4°47′","11 дом"],["venus",228,"Венера","Скорпион","17°59′","11 дом"],["mars",125.4,"Марс","Лев","5°22′","8 дом"],["jupiter",227.8,"Юпитер","Скорпион","17°46′","11 дом"],["saturn",336.2,"Сатурн","Рыбы","6°15′","3 дом"],["uranus",292.5,"Уран","Козерог","22°27′","1 дом"],["neptune",290.6,"Нептун","Козерог","20°37′","1 дом"],["pluto",236.6,"Плутон","Скорпион","26°34′","12 дом"]], big3: [["Весы","10 дом"],["Водолей","2 дом"],["Стрелец","10°28′"]], highlights: [["Солнце в Весах на вершине карты","Она умеет договариваться и производить хорошее впечатление. Ей важно, чтобы её работу видели и ценили."],["Меркурий, Венера и Юпитер в Скорпионе","За лёгкостью у неё глубокий ум и сильные чувства. Она многое замечает, но говорит об этом не всем."],["Асцендент в Стрельце","С ней интересно: она открытая, любит поездки и новых людей. Ей тесно в правилах без смысла."]], chTitles: ["Какая она на самом деле","Чувства и близость","Как она общается","Деньги и что ей ценно","Работа и призвание","Любовь и пара"], chTopics: ['Любовь', 'Деньги', 'Работа', 'Дом и быт', 'Друзья', 'Здоровье и силы'], ch1: {"title":"Какая она на самом деле","p1":"Оля умеет нравиться людям и договариваться. С ней приятно работать и легко разговаривать: она чувствует, что кому сказать.","p2":"Но за лёгкостью у неё глубокий ум и сильные чувства. Она многое замечает и долго помнит, просто делится этим не со всеми.","why":"Солнце у Оли в Весах на вершине карты, а Меркурий, Венера и Юпитер в Скорпионе. Весы дают умение договориться, Скорпион глубину.","p3":"Ей важно, чтобы её старания видели. Скажи вслух, что ценишь её, и она ответит тем же."}, mxV: [14,10,5,11,4,6,15,16,7,15,6,15,21], steps: [["Считаем по дате 14 октября 1994","Начинаем с дня рождения"],["Шаг 1 · День","Точка слева: 14"],["Шаг 2 · Месяц","Точка сверху: 10"],["Шаг 3 · Год","1 + 9 + 9 + 4 = 23 → 5"],["Шаг 4 · Сумма","14 + 10 + 5 = 29 → 11"],["Шаг 5 · Центр","14 + 10 + 5 + 11 = 40 → 4"],["Готово · классическая методика","Нажми на любой раздел, чтобы прочитать"]], mxs: [["4","Характер","Кто она, когда никто не смотрит",false],["4·8·12·20","Предназначение","Четыре цели: для себя, для людей, для души и общая",false],["10·6·15","Таланты","Что даётся ей легче, чем другим",true],["15","Деньги","Через что приходят и что мешает",true],["21","Любовь","Каким должен быть её человек",true],["15·8·11","Что тянется из прошлого","Привычки, которые повторяются",true],["22·22","Род","Что передалось по роду",true],["7 строк","Ресурсы","Тело, энергия и эмоции, без медицины",true],["0-80","Годы жизни","Какая энергия ведёт её сейчас, в 32",true]], mxCenter: {"over":"Центр · 4 · аркан Император","title":"Она умеет держать порядок","text":"Ей нравится, когда всё под контролем и по плану. Рядом с ней спокойно, потому что она берёт ответственность на себя."}, num: {"lp":"2","lpTitle":"Она про людей и согласие","calc1":"1 + 4 + 1 + 1 + 9 + 9 + 4 = 29","calc2":"2 + 9 = 11 → 2","lpText":"Ей важно, чтобы рядом было гармонично. Она тонко чувствует людей и часто мирит других.","pyNums":"29 · 11 · 27 · 9","pySummary":"Пять единиц: характер очень сильный, она привыкла решать сама. Троек нет, поэтому учиться ей легко только то, что по-настоящему интересно.","year":"7","yearOver":"Её 2026 · личный год","yearTitle":"Год, чтобы разобраться в себе","yearText":"Хорошо учиться, отдыхать и думать о главном."}, py: [["11111","Характер",3],["22","Энергия",2],["нет","Интерес к знаниям",0],["44","Выносливость",2],["нет","Логика",0],["нет","Труд",0],["7","Удача",1],["нет","Ответственность",0],["9999","Память",3]], askTitle: 'Спроси про Олю: как с ней говорить, что ей подарить', askChips: ["Как с Олей договориться?","Что Оле подарить?","Почему она молчит, когда обижена?"] },
    };
    if(testPerson==='dariya') WHO.me={...WHO.me,...WHO.dariya,other:false,about:'о тебе',title:'Моя натальная карта',storyTitle:'Рассказ о тебе',note:''};
    if (REAL && REAL.me) Object.assign(WHO.me, REAL.me);
    const REAL_PEOPLE = REAL ? (REAL.people || []) : null;
    if (REAL_PEOPLE) {
      REAL_PEOPLE.forEach((p0) => {
        if (!WHO[p0.key]) WHO[p0.key] = Object.assign({}, WHO.dariya, p0.who);
        else Object.assign(WHO[p0.key], p0.who);
      });
    }
    const who = WHO[s.chartOf] || WHO.me;
    const isMe = !who.other;
    const whoKeys0 = ['me'].concat(REAL_PEOPLE ? REAL_PEOPLE.map((p0) => p0.key) : []);
    const paletteBgs = ['linear-gradient(140deg,#FF7A2F,#E2550E)', 'linear-gradient(140deg,#22B8CF,#0E7490)', 'linear-gradient(140deg,#22C55E,#15803D)', 'linear-gradient(140deg,#FBBF24,#D97706)', 'linear-gradient(140deg,#8B5CF6,#5B21B6)'];
    const whoList = whoKeys0.map((k2, idx2) => { const w = WHO[k2] || WHO.me; const on = (s.chartOf || 'me') === k2; const bgs = { me: 'linear-gradient(140deg,#5B5BF7,#4527D6)', dariya: paletteBgs[0], nika: paletteBgs[1], mark: paletteBgs[2], olya: paletteBgs[3] }; const bg = bgs[k2] || paletteBgs[Math.max(0, idx2 - 1) % paletteBgs.length]; return { name: k2 === 'me' ? 'Моя' : w.name, letter: k2 === 'me' ? 'Я' : (w.name || '?')[0], bg, ring: on ? '0 0 0 3px ' + c.page + ', 0 0 0 5.5px ' + c.accent : 'none', on, full: k2 === 'me' ? 'Моя карта' : w.name, rowBg: on ? c.accentSoft : 'transparent', chk: on ? '1' : '0', pickClose: () => { this.setState({ chartOf: k2, whoOpen: false }); if (s.seg === 'matrix') setTimeout(() => this.runMatrix(), 50); }, fg: on ? c.label : c.label2, fw: on ? '700' : '500', pick: () => { this.setState({ chartOf: k2 }); if (s.seg === 'matrix') setTimeout(() => this.runMatrix(), 50); } }; });
    whoList.forEach((w0, i0) => { const k0 = whoKeys0[i0]; const main = (s.mainChart || 'me') === k0; Object.assign(w0, { isMain: main, notMain: !main, lock: s.account !== 'plus', makeMain: (e) => { if (e && e.stopPropagation) e.stopPropagation(); if (s.account !== 'plus') { this.setState({ whoOpen: false, screen: 'plus' }); return; } this.setState({ mainChart: k0 }); this.toast('Основная карта: ' + w0.full); } }); });
    const isEntry = scr === 'entry';
    const isFull = ['entry', 'splash', 'auth', 'email', 'code', 'calc', 'lock'].indexOf(scr) >= 0;
    const sky = s.bgMode === 'sky' && (isEntry || scr === 'today');
    const ink = sky ? {
      fg: '#ffffff', fg2: 'rgba(255,255,255,.72)', fg3: 'rgba(255,255,255,.82)', fg4: 'rgba(255,255,255,.9)', faint: 'rgba(255,255,255,.62)', line: 'rgba(255,255,255,.18)', tint: 'rgba(255,255,255,.18)',
      segBg: 'rgba(255,255,255,.16)', segBorder: 'rgba(255,255,255,.3)', segShadow: 'inset 0 1px 0 rgba(255,255,255,.25)', heroGlow: 'radial-gradient(circle, rgba(255,255,255,.42), rgba(255,255,255,0) 62%)', signGlow: 'radial-gradient(circle, rgba(255,255,255,.55), rgba(255,255,255,0) 68%)', titleShadow: '0 2px 18px rgba(20,50,140,.18)',
      dot: '#8BF5BE', dotGlow: '0 0 10px rgba(139,245,190,.9)', btnBorder: 'rgba(255,255,255,.4)', btnBg: 'rgba(255,255,255,.2)', btnShadow: 'inset 0 1px 0 rgba(255,255,255,.35)', btnFg: '#ffffff', cardHi: 'inset 0 1px 0 rgba(255,255,255,.28)',
      yes: '#8BF5BE', no: '#FFC2A8', ringTrack: 'rgba(255,255,255,.22)', ringFill: '#FFD08A', chev: 'rgba(255,255,255,.7)', avHalo: 'rgba(255,255,255,.15)', wheelA: 'rgba(255,255,255,.55)', wheelB: 'rgba(255,255,255,.4)', planetA: '#FFD08A', planetB: '#B9C9FF',
      ctaBg: '#ffffff', ctaFg: '#1747B8', goodSw: 'rgba(139,245,190,.5)', badSw: 'rgba(255,148,148,.48)', inputBg: 'rgba(255,255,255,.18)', inputBorder: 'rgba(255,255,255,.3)', goodTile: 'rgba(139,245,190,.24)', warnBg: 'rgba(255,170,140,.22)', warnBorder: 'rgba(255,200,180,.35)', topicIcon: '#ffffff',
    } : {
      fg: c.label, fg2: c.label2, fg3: c.label2, fg4: c.label, faint: c.label3, line: c.sep, tint: c.fill, segBg: c.fill, segBorder: 'transparent', segShadow: 'none',
      heroGlow: dark ? 'radial-gradient(circle, rgba(150,170,255,.16), rgba(150,170,255,0) 62%)' : 'radial-gradient(circle, rgba(255,206,140,.42), rgba(255,206,140,0) 62%)', signGlow: dark ? 'radial-gradient(circle, rgba(160,180,255,.16), rgba(160,180,255,0) 68%)' : 'radial-gradient(circle, rgba(255,206,140,.34), rgba(255,206,140,0) 68%)', titleShadow: 'none',
      dot: '#22C55E', dotGlow: '0 0 8px rgba(34,197,94,.45)', btnBorder: 'transparent', btnBg: c.accentSoft, btnShadow: 'none', btnFg: c.accent, cardHi: 'none',
      yes: c.green, no: '#F06A3D', ringTrack: c.fill, ringFill: '#F5A524', chev: c.label3, avHalo: dark ? 'rgba(255,255,255,.06)' : 'rgba(11,13,18,.05)', wheelA: c.label3, wheelB: dark ? 'rgba(255,255,255,.2)' : 'rgba(11,13,18,.18)', planetA: '#F5A524', planetB: '#7C9BFF',
      ctaBg: c.accent, ctaFg: '#ffffff', goodSw: 'rgba(34,197,94,.35)', badSw: 'rgba(240,106,61,.3)', inputBg: c.fill, inputBorder: 'transparent', goodTile: c.greenSoft, warnBg: dark ? 'rgba(240,106,61,.14)' : 'rgba(240,106,61,.08)', warnBorder: 'rgba(240,106,61,.22)', topicIcon: c.accent,
    };
    const lineK = '1px solid ' + (sky ? 'rgba(255,255,255,.14)' : c.sep);
    const starLayers = __STAR_LAYERS;

    const TOPS = {
      a: { today: '#DCEBFF', signs: '#E9E4FF', natal: '#DDE3FF', numbers: '#FFE6CC', people: '#DDF3E8', rest: '#DDF0FA', moon: '#E4E8F5', shop: '#FFF0CC', profile: '#ECEEF2', friends: '#FFE5D2', guide: '#E2EEFF', year: '#E3F5DA' },
      b: { today: '#C6DCFF', signs: '#D9CFFF', natal: '#C9D3FF', numbers: '#FFD3A6', people: '#C2ECD8', rest: '#C4E6F8', moon: '#D2D9EE', shop: '#FFE39A', profile: '#DFE2E9', friends: '#FFD2B2', guide: '#CBDDFF', year: '#CDEBBB' },
      c: { today: ['#D3E6FF', '#FFF0D2'], signs: ['#E2DAFF', '#D6EEFF'], natal: ['#D0D9FF', '#E4F4FF'], numbers: ['#FFDFC0', '#FFF3D6'], people: ['#CFF0E0', '#E1EEFF'], rest: ['#D2ECFA', '#E7E2FF'], moon: ['#D9DFF1', '#F3F0E4'], shop: ['#FFEAB0', '#E3F6D8'], profile: ['#E6E9EF', '#F3F4F7'], friends: ['#FFD9C0', '#FFEFD3'], guide: ['#D6E5FF', '#ECF5E3'], year: ['#D5F0C6', '#FFF1CC'] },
    };
    const topKey = scr === 'mine' ? (s.seg === 'numbers' ? 'numbers' : s.seg === 'natal' || !s.seg ? 'natal' : '') : scr === 'chapter' ? 'natal' : '';
    const topSet = TOPS[this.props.topV || 'a'] || null;
    const topCol = topSet && topKey ? topSet[topKey] : null;
    const topA = (h, a) => 'rgba(' + parseInt(h.slice(1, 3), 16) + ',' + parseInt(h.slice(3, 5), 16) + ',' + parseInt(h.slice(5, 7), 16) + ',' + a + ')';
    const topTint = !topCol || (s.bgMode === 'sky' && scr === 'today') ? '' : Array.isArray(topCol)
      ? (dark ? 'linear-gradient(180deg,' + topA(topCol[0], .2) + ' 0%,' + topA(topCol[1], .08) + ' 30%,' + topA(topCol[1], 0) + ' 60%)' : 'linear-gradient(180deg,' + topCol[0] + ' 0%,' + topCol[1] + ' 32%,' + topA(topCol[1], 0) + ' 62%)')
      : (dark ? 'linear-gradient(180deg,' + topA(topCol, .2) + ' 0%,' + topA(topCol, 0) + ' 60%)' : 'linear-gradient(180deg,' + topCol + ' 0%,' + topA(topCol, 0) + ' 58%)');
    const segTintX = scr === 'mine' && s.seg === 'tarot' ? (dark ? 'linear-gradient(180deg,#2A2112 0%,rgba(42,33,18,0) 60%)' : 'linear-gradient(180deg,#FFEFD6 0%,rgba(255,239,214,0) 58%)') : scr === 'mine' && s.seg === 'runes' ? (dark ? 'linear-gradient(180deg,#14262A 0%,rgba(20,38,42,0) 60%)' : 'linear-gradient(180deg,#DDEEEF 0%,rgba(221,238,239,0) 58%)') : c.matrixBg;
    const WAKE_F = ["/canvas-assets/fccc46105b83dcfe9fd2b57a7eee2c94.webp","/canvas-assets/42c7aadff12620feea6b1394c809e4a6.webp","/canvas-assets/ca3a274d06649dc55718749c3f7cb00a.webp","/canvas-assets/e5b939678a7689de3d83cabe5b047cf5.webp","/canvas-assets/8f5faecb92d5ec0f64cf326a949e37b0.webp","/canvas-assets/3b57d1eb07e797a5d62ba32a1018b88f.webp","/canvas-assets/1a53fa5f696959a0c843e68f2953b0bc.webp","/canvas-assets/7c7ffbcc0d56d1f67101ad76decb2b2a.webp"];
    const TAIL_F = ["/canvas-assets/d0786697dee6d73b3c9131fd48169aed.webp","/canvas-assets/abc86766d05e3fa7020e8e643074dcda.webp","/canvas-assets/699542e8375f790449ea20edb7a814a5.webp","/canvas-assets/f2e3501d88754e26597e698e669d3122.webp"];

    const PETS = {"fold_tabby":{"name":"Шотландец","who":"кот","sit":"/canvas-assets/a5550b0a9e0b2d1e2d695ca9055e93f0.webp","sleep":"/canvas-assets/0d71562432ed68219bb6a09f085ca208.webp","peek":"/canvas-assets/a45d6056a7869a8d722a841d6c42d9ba.webp","nap":"/canvas-assets/a23798068c7aa20b031a7c7cc43d7afe.webp","watch":"/canvas-assets/03b233257516734f4332a6c7d274a424.webp"},"british_fold":{"name":"Британец","who":"кот","sit":"/canvas-assets/006c1fa652749baadb8b6e3bd2b57059.webp","sleep":"/canvas-assets/020590af5ebff9682ffe0d1dafb30b46.webp","peek":"/canvas-assets/27b25e7e2607c3d6849111fea3b08f2b.webp"},"fold_brown":{"name":"Вислоухий","who":"кот","sit":"/canvas-assets/27d6d063e2a2576a9d34d2c4a9b9ea2a.webp","sleep":"/canvas-assets/4506baab8859a284ec310c9b909f376d.webp","peek":"/canvas-assets/00e69f35809b61b378fdd1003377d47c.webp"},"tabby_m":{"name":"Полосатик","who":"кот","sit":"/canvas-assets/930a8448d76740163698894bccf416a8.webp","sleep":"/canvas-assets/ddc14c41ee01bfbabbd80948591e17cd.webp","peek":"/canvas-assets/1885236fe5f9f5982fd52621ac8e89a1.webp"},"ginger":{"name":"Рыжик","who":"кот","sit":"/canvas-assets/ea68e9963c5c79c514ccb6fbe24591d8.webp","sleep":"/canvas-assets/fa14bbc5e800bccf281229c5c0b959e3.webp","peek":"/canvas-assets/bc1c8004ab40cc9469ac9bc38a07734d.webp"},"black":{"name":"Уголёк","who":"кот","sit":"/canvas-assets/8ad6541d685df7821ab83b7c9bd62aae.webp","sleep":"/canvas-assets/cc98c8b342886632bb5f6cff6d128086.webp","peek":"/canvas-assets/cbbc2739937e2a1a26659f95401b87c2.webp"},"calico":{"name":"Пятнашка","who":"кошка","sit":"/canvas-assets/e7c31ba42a24d19f677005af917cf98b.webp","sleep":"/canvas-assets/cd01c90163ce6323db3b9cba353e7197.webp","peek":"/canvas-assets/9b42e112f6f1d33dc0b679db52692262.webp"},"raccoon":{"name":"Енот","who":"енот","sit":"/canvas-assets/b404526937cb78740bd6c09dcba7a28e.webp","sleep":"/canvas-assets/31f13866974d0f33e09d8b5a81d501a1.webp","peek":"/canvas-assets/c20a5f6940b4a8378ccfcdb76657e374.webp"}};
    const petKey = PETS[s.pet] ? s.pet : 'fold_tabby';
    const PET_T = PETS;
    const pd = PETS[petKey];
    const pt = PET_T[petKey];
    const petFrames = petKey === 'fold_tabby';
    const ROAM = [['signs', 'nap'], ['mine', 'peek'], ['people', 'peek']];
    const curKey = scr;
    const PET_ON = false; // pets are parked for later: bed, roaming and the picker are hidden
    const petHere = PET_ON && s.petAt === curKey && scr !== 'today';
    const petSleeping = s.petPose === 'sleep' || s.petPose === 'nap';
    const frameList = (list, step) => list.map((src, i) => ({ src, anim: 'nbPetF ' + step + 's ' + (i * step).toFixed(2) + 's linear' + (i === list.length - 1 ? ' forwards' : '') }));
    const petRunAway = () => {
      const pick = ROAM.filter((x) => x[0] !== s.petAt)[Math.floor(Math.random() * (ROAM.length - 1))];
      this.setState({ petAt: pick[0], petPose: pick[1], petAnim: '' });
    };
    const petTap = () => {
      if (s.petAnim) return;
      if (petSleeping) {
        this.setState({ petAnim: 'wake' });
        setTimeout(() => { this.toast(pd.name + (pd.who === 'енот' ? ' проснулся и куда-то побежал. Поищи его' : (pd.who === 'кошка' ? ' проснулась и убежала гулять. Поищи её' : ' проснулся и убежал гулять. Поищи его'))); petRunAway(); }, petFrames ? 4200 : 2200);
      } else {
        this.setState({ petAnim: 'found' });
        setTimeout(() => { this.toast('Нашёлся! ' + pd.name + (pd.who === 'кошка' ? ' пошла' : ' пошёл') + ' спать на лежанку'); this.setState({ petAt: 'bed', petPose: 'sleep', petAnim: '' }); }, 2200);
      }
    };
    const pet = {
      name: pd.name, sit: pd.sit,
      bed: '/canvas-assets/ecc17708a9ecbfa55fdfcba7a78576d2.webp', planet: '/canvas-assets/bb693c0af843e1976b4d5f5dd528d28e.webp',
      inBed: s.petAt === 'bed', bedEmpty: s.petAt !== 'bed',
      bedImg: pd.sleep,
      bedNote: s.petAt === 'bed' ? (s.petAnim === 'wake' ? 'Просыпается…' : pd.name + ' спит. Можно разбудить') : 'Лежанка пустая. ' + pd.name + ' где-то гуляет по приложению, поищи',
      on: PET_ON, here: petHere, tap: petTap, at_signs: petHere && s.petAt === 'signs', at_mine: petHere && s.petAt === 'mine', at_people: petHere && s.petAt === 'people', busy: petHere && !!s.petAnim, sitImg: pt.sit,
      still: !s.petAnim, img: s.petPose === 'peek' ? (pt.watch || pt.sit) : (s.petPose === 'nap' ? (pt.nap || pt.sleep) : pt.sleep), h: s.petPose === 'peek' ? (pt.watch ? '44px' : '50px') : (s.petPose === 'nap' && pt.nap ? '32px' : '40px'),
      isNap: petHere && s.petPose !== 'peek', isPeek: petHere && s.petPose === 'peek',
      waking: s.petAnim === 'wake', found: s.petAnim === 'found',
      wakeFrames: petFrames ? frameList(WAKE_F, 0.5) : frameList([pd.sleep, pd.sit], 1),
      foundFrames: petFrames ? frameList(TAIL_F.concat(TAIL_F), 0.45) : frameList([pd.peek, pd.sit], 1),
      list: Object.keys(PETS).map((k) => ({ img: PETS[k].sit, name: PETS[k].name, on: k === petKey, bg: k === petKey ? c.accentSoft : c.fill, border: k === petKey ? '2px solid ' + c.accent : '2px solid transparent', go: () => this.setState({ pet: k }) })),
    };
    const bg = { sky, doodle: !dark && s.bgMode === 'doodle', stars: dark || scr === 'tarotDeck' || scr === 'runeDeck', matrix: scr === 'mine' && s.seg === 'matrix', tint: c.matrixBg, segTint: segTintX, topTint: topTint || (scr === 'mine' && (s.seg === 'tarot' || s.seg === 'runes') ? segTintX : ''), hasTop: !!(topTint || (scr === 'mine' && (s.seg === 'tarot' || s.seg === 'runes'))), plus: scr === 'plus', tarot: scr === 'tarotDeck' || scr === 'runeDeck', player: scr === 'player', breath: scr === 'breath' };
    const show = { friends: scr === 'friends', notifPlan: scr === 'notifPlan', gardenBook: scr === 'gardenBook', lock: scr === 'lock', error: scr === 'error', notifSettings: scr === 'notifSettings', myCharts: scr === 'myCharts', purchases: scr === 'purchases', support: scr === 'support', shop: scr === 'shop', gift: scr === 'gift', player: scr === 'player', story: scr === 'story', test: scr === 'test', testResult: scr === 'testResult', tests: scr === 'tests', breath: scr === 'breath', bubbles: scr === 'bubbles', tarot: scr === 'tarot', tarotDeck: scr === 'tarotDeck', tarotRead: scr === 'tarotRead', runeDeck: scr === 'runeDeck', runeRead: scr === 'runeRead', askAnswer: scr === 'askAnswer', guide: scr === 'guide', year: scr === 'year', moon: scr === 'moon', splash: scr === 'splash', auth: scr === 'auth', email: scr === 'email', code: scr === 'code', calc: scr === 'calc', entry: isEntry, app: !isFull, today: scr === 'today', signs: scr === 'signs', mine: scr === 'mine', people: scr === 'people', person: scr === 'person', pair: scr === 'pair', pairResult: scr === 'pairResult', rest: scr === 'rest', profile: scr === 'profile', plus: scr === 'plus', chapter: scr === 'chapter' };
    const set = (patch) => () => this.setState(patch);

    // entry
    const signIdx = this.signOf(s.d, s.m);
    const sign = { bubbles: signIdx === 11, img: ILL[signIdx], vid: SIGN_VID[signIdx], name: SIGNS[L][signIdx], range: L === 'ru' ? RANGES[signIdx] : RANGES_SHORT[signIdx], anim: s.pop % 2 ? 'nbSignA' : 'nbSignB' };
    const wrap = (v, lo, hi) => {
      const span = hi - lo + 1;
      return lo + ((((v - lo) % span) + span) % span);
    };
    const daysInMonth = (m0, y0) => new Date(Date.UTC(y0, m0, 0)).getUTCDate();
    const applyDatePart = (key, nextVal) => {
      const st = this.state;
      const nextM = key === 'm' ? nextVal : st.m;
      const nextY = key === 'y' ? nextVal : st.y;
      const maxD = daysInMonth(nextM, nextY);
      const nextD = key === 'd' ? Math.min(nextVal, maxD) : Math.min(st.d, maxD);
      const ef = Object.assign({}, st.entryErrFields || {});
      delete ef.date;
      this.setState({ pop: st.pop + 1, d: nextD, m: nextM, y: nextY, entryErrFields: ef, entryErr: Object.keys(ef).length ? st.entryErr : '' });
    };
    const bump = (patch) => this.setState(Object.assign({ pop: s.pop + 1 }, patch));
    const maxDayCur = daysInMonth(s.m, s.y);
    const makeWheel = (key, lo, hi, fmt) => {
      const cur = Math.min(hi, Math.max(lo, s[key]));
      const stepBy = (delta) => {
        const live = this.state[key];
        const liveHi = key === 'd' ? daysInMonth(this.state.m, this.state.y) : hi;
        applyDatePart(key, wrap(live + delta, lo, liveHi));
      };
      const rows = [-2, -1, 0, 1, 2].map((o) => {
        const v = wrap(cur + o, lo, hi);
        const a = Math.abs(o);
        return {
          v: fmt(v),
          h: o === 0 ? '34px' : a === 1 ? '24px' : '20px',
          fs: o === 0 ? '19px' : a === 1 ? '15.5px' : '13.5px',
          fw: o === 0 ? '700' : '500',
          fg: c.label,
          op: String(o === 0 ? 1 : a === 1 ? 0.52 : 0.22),
          tf: 'perspective(300px) rotateX(' + (o * -16) + 'deg)',
          pick: () => {
            if (this._wheelSuppressUntil && Date.now() < this._wheelSuppressUntil) return;
            applyDatePart(key, v);
          },
        };
      });
      return {
        rows,
        ring: key === 'y' && s.prefill === 'vkNoYear' ? 'inset 0 0 0 2px ' + c.accent : 'none',
        down: (e) => {
          const y0 = typeof e.clientY === 'number' ? e.clientY : (e.touches && e.touches[0] ? e.touches[0].clientY : 0);
          this._wheelDrag = { key, startY: y0, lastY: y0, moved: false, captured: false, active: true, id: e.pointerId };
        },
        move: (e) => {
          const d0 = this._wheelDrag;
          if (!d0 || !d0.active || d0.key !== key) return;
          const y0 = typeof e.clientY === 'number' ? e.clientY : (e.touches && e.touches[0] ? e.touches[0].clientY : d0.lastY);
          if (!d0.captured && Math.abs(y0 - d0.startY) >= 6) {
            d0.captured = true;
            d0.moved = true;
            if (e.currentTarget && e.currentTarget.setPointerCapture && typeof e.pointerId === 'number') {
              try { e.currentTarget.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ }
            }
          }
          const dy = y0 - d0.lastY;
          const STEP = 22;
          if (Math.abs(dy) >= STEP) {
            const ticks = Math.trunc(dy / STEP);
            d0.lastY += ticks * STEP;
            d0.moved = true;
            stepBy(-ticks);
          }
        },
        up: (e) => {
          const d0 = this._wheelDrag;
          if (d0 && d0.active && d0.moved) {
            this._wheelSuppressUntil = Date.now() + 260;
          }
          if (d0 && d0.captured && e && e.currentTarget && e.currentTarget.releasePointerCapture && typeof e.pointerId === 'number') {
            try { e.currentTarget.releasePointerCapture(e.pointerId); } catch (er) { /* ignore */ }
          }
          this._wheelDrag = null;
        },
        wheel: (e) => {
          const dy = e ? e.deltaY : 0;
          if (!dy) return;
          stepBy(dy > 0 ? 1 : -1);
        },
      };
    };
    const picker = [
      makeWheel('d', 1, maxDayCur, (v) => String(v)),
      makeWheel('m', 1, 12, (v) => MONTHS[v - 1]),
      makeWheel('y', 1930, 2025, (v) => String(v)),
    ];
    const pfName = s.prefill === 'ya' ? 'Яндекс ID' : 'VK ID';
    const pfNoYear = s.prefill === 'vkNoYear';
    const entry = { prefilled: !!s.prefill && L === 'ru', pfNote: pfNoYear ? 'В профиле VK указаны только день и месяц' : 'Дата из ' + pfName + '. Проверь, всё ли верно', pfIcon: pfNoYear ? ic.warn : ic.check, pfFg: pfNoYear ? '#C2410C' : c.green, pfBg: pfNoYear ? 'rgba(249,115,22,.12)' : c.greenSoft, sub: s.prefill && L === 'ru' ? (pfNoYear ? 'Год скрыт в профиле, выбери его в колесе.' : 'Если что-то не так, поправь колесом.') : t.helloSub, hello: s.prefill && L === 'ru' ? (pfNoYear ? s.uname + ', в каком году ты родился?' : s.uname + ', это твой день рождения?') : (s.uname && L === 'ru' ? s.uname + t.helloName : t.hello), more: true, noTime: s.noTime, timeVal: s.consent && !s.noTime ? '23:15' : '', timePh: s.noTime ? 'не знаю' : '23:15', timeOp: s.noTime ? '.45' : '1', cityVal: s.consent ? 'Сергиев Посад' : '', chevTf: 'none', titleTop: '62px', titleSize: '26px', signTop: s.prefill && L === 'ru' ? '198px' : '154px', signSize: s.prefill && L === 'ru' ? '64px' : '74px', pickerH: '122px', showName: true };
    const langs = [['ru', 'RU'], ['en', 'EN'], ['es', 'ES']].map(([k, label]) => ({ label, bg: L === k ? (sky ? 'rgba(255,255,255,.92)' : c.segOn) : 'transparent', fg: L === k ? (sky ? '#1747B8' : c.label) : (sky ? '#ffffff' : c.label2), pick: () => { this.setState({ lang: k }); if (this.props.onPrefs) this.props.onPrefs({ lang: k }); } }));
    const isGooglePlay = s.storeChannel === 'google_play';
    const isPlayIntl = isGooglePlay && !!s.playInternationalAuth;
    const isPlayRu = isGooglePlay && !s.playInternationalAuth;
    const USD_FB = {
      'premium_month:intro': '$0.99', premium_month: '$3.99', premium_quarter: '$8.99', premium_year: '$24.99',
      natal_full: '$1.99', year_ahead: '$3.99', season_ahead: '$1.99', questions_10: '$2.99', questions_3: '$0.99',
      astro_unlimited_7d: '$2.99', astro_unlimited_30d: '$6.99', person_reading: '$0.99', poster_sky: '$0.99',
      eso_year: '$12.99', eso_month: '$0.99', spread_one: '$0.99', spread_3: '$0.99',
      tips_149: '$0.99', tips_199: '$2.99', tips_597: '$7.99', tips_995: '$12.99',
      gift_plus_1m: '$3.99', gift_plus_3m: '$8.99', gift_plus_12m: '$24.99',
    };
    const px = (sku, rubFallback) => (isPlayIntl ? ((s.storePrices && s.storePrices[sku]) || USD_FB[sku] || rubFallback) : rubFallback);
    const introPrice = px('premium_month:intro', '1 ₽');
    const monthPrice = px('premium_month', '249 ₽');
    const quarterPrice = px('premium_quarter', '599 ₽');
    const yearPrice = px('premium_year', '1 690 ₽');
    const fromPrefix = isPlayIntl ? localText('от ', 'from ', 'desde ') : 'от ';
    const fromIntroLabel = isPlayIntl ? (fromPrefix + introPrice) : 'от 1 ₽';
    const storeCopy = {
      fromIntro: fromIntroLabel,
      introPrice,
      monthPrice,
      introSub: isPlayIntl ? (localText('далее ', 'then ', 'luego ') + monthPrice + localText('/мес · отмена в любой момент', '/mo · cancel anytime', '/mes · cancela cuando quieras')) : 'далее 249 ₽/мес · отмена в любой момент',
      offerCta: isPlayIntl ? localText('Попробовать за ' + introPrice, 'Try for ' + introPrice, 'Probar por ' + introPrice) : 'Попробовать за 1 ₽',
      fromMore: isPlayIntl ? (localText('ОТ ', 'FROM ', 'DESDE ') + px('questions_3', '49 ₽')) : 'ОТ 49 ₽',
      numPrice: px('eso_month', '190 ₽'),
      onlyThisPair: isPlayIntl ? (localText('Или только эта пара за ', 'Or just this pair for ', 'O solo esta pareja por ') + px('person_reading', '49 ₽')) : 'Или только эта пара за 49 ₽',
      personPrice: px('person_reading', '290 ₽'),
      unlockYear: isPlayIntl ? (localText('Открыть весь год за ', 'Unlock full year for ', 'Abrir todo el año por ') + px('year_ahead', '690 ₽')) : 'Открыть весь год за 690 ₽',
      buyYear: isPlayIntl ? (localText('Купить за ', 'Buy for ', 'Comprar por ') + px('year_ahead', '299 ₽')) : 'Купить за 299 ₽',
      plusFoot: isPlayIntl
        ? 'Оплата через Google Play. Отменить можно в любой момент.'
        : isPlayRu
          ? 'Оплата через ЮKassa. Отменить можно в любой момент.'
          : 'Оплата через RuStore. Отменить можно в любой момент.',
      offerTerms: isPlayIntl
        ? 'Отмена в любой момент в Google Play'
        : isPlayRu
          ? 'Отмена в любой момент в профиле'
          : 'Отмена в любой момент в RuStore',
      restoreLabel: isPlayIntl
        ? 'Проверяем покупки в Google Play'
        : isPlayRu
          ? 'Проверяем покупки'
          : 'Проверяем покупки в RuStore',
      manageLabel: isPlayIntl
        ? 'Управлять подпиской в Google Play'
        : isPlayRu
          ? 'Управление подпиской'
          : 'Управлять подпиской в RuStore',
      receiptNote: isPlayIntl
        ? 'Чеки приходят на почту, привязанную к Google Play.'
        : isPlayRu
          ? 'Чеки приходят на твою почту после оплаты.'
          : 'Чеки приходят на почту, привязанную к RuStore.',
      payHeader: isPlayIntl
        ? 'Оплата через Google Play'
        : isPlayRu
          ? 'Оплата через ЮKassa'
          : 'Оплата через RuStore',
      legalRating: isGooglePlay
        ? 'Возрастной рейтинг Google Play должен совпадать с этой редакцией условий и фактическим контентом приложения.'
        : 'Возрастной рейтинг RuStore должен совпадать с этой редакцией условий и фактическим контентом приложения.',
      legalPayTitle: isPlayIntl
        ? '6. Premium и оплата в Google Play'
        : isPlayRu
          ? '6. Premium и оплата'
          : '6. Premium и RuStore Pay',
      legalPayBody1: isPlayIntl
        ? 'NEBO может предлагать платный доступ Premium. Перед оплатой приложение покажет цену, период, содержимое доступа, условия продления и способ отмены. Оплата проходит через Google Play Billing; банковские реквизиты обрабатывает Google Play, а NEBO получает только идентификаторы и статус покупки.'
        : isPlayRu
          ? 'NEBO может предлагать платный доступ Premium. Перед оплатой приложение покажет цену, период, содержимое доступа и условия оплаты. Банковские реквизиты обрабатывает платёжный провайдер, а NEBO получает только идентификаторы и статус оплаты.'
          : 'NEBO может предлагать платный доступ Premium. Перед оплатой приложение покажет цену, период, содержимое доступа, условия продления и способ отмены. Оплата проходит через RuStore Pay; банковские реквизиты обрабатывает платёжная сторона, а NEBO получает только идентификаторы и статус покупки.',
      legalPayBody2: isPlayIntl
        ? 'Автопродление применяется только к товару, который прямо обозначен в Google Play как подписка. Управление и отмена выполняются средствами Google Play. Восстановление доступа возможно после серверной проверки принадлежности покупки; локальный ответ приложения сам по себе Premium не выдаёт. Возвраты регулируются применимым законом и правилами Google Play.'
        : isPlayRu
          ? 'Восстановление доступа возможно после серверной проверки статуса оплаты; локальный ответ приложения сам по себе Premium не выдаёт. Возвраты регулируются применимым законом.'
          : 'Автопродление применяется только к товару, который прямо обозначен в RuStore как подписка. Управление и отмена выполняются средствами RuStore. Восстановление доступа возможно после серверной проверки принадлежности покупки; локальный ответ приложения сам по себе Premium не выдаёт. Возвраты регулируются применимым законом и правилами RuStore.',
      legalPrivacyBilling: isPlayIntl
        ? 'Статус Premium, идентификаторы продукта, покупки и события Google Play Billing. NEBO не получает номер банковской карты.'
        : isPlayRu
          ? 'Статус Premium, идентификаторы продукта и события оплаты. NEBO не получает номер банковской карты.'
          : 'Статус Premium, идентификаторы продукта, покупки и события RuStore Pay. NEBO не получает номер банковской карты.',
      legalPrivacyRetention: isPlayIntl
        ? 'Google Play хранит собственные платёжные записи по своим правилам независимо от NEBO.'
        : isPlayRu
          ? 'Платёжный провайдер хранит собственные платёжные записи по своим правилам независимо от NEBO.'
          : 'RuStore хранит собственные платёжные записи по своим правилам независимо от NEBO.',
    };

    // sign-in
    const authSky = !(this.props.authSky === false || this.props.authSky === 'false');
    const SKY_B = [['c0cc9837ee06e27d95ed7a52d01dff87', 66, 0.86, 1, 54, -12], ['fedabd79a0400766be11bc7c45db6a15', 88, 0, 2, 66, -40], ['b501ee38dc5b98abc0578465828d0cab', 36, 0.86, 3, 38, -7], ['a04ddfb12c4bd011ee5643f31b8ad6cf', 30, 0.86, 4, 44, -30], ['8272710efcb8b7463e2f535828748417', 22, 0.86, 5, 30, -3], ['d6fd636d503cb1d96145b99a9d4ea676', 38, 0.86, 6, 60, -22], ['eebde77e9bce8c9d6d1460177550d438', 34, 0.86, 7, 50, -18], ['88c3525530e8296bb757cee6d3969ed2', 44, 0.87, 8, 48, -35], ['75d1ccf1aad760ffc5171e58164314df', 18, 0.86, 9, 70, -50]];
    const scaleK = () => ((this.rootEl && this.rootEl.getBoundingClientRect().width / 390) || 1);
    const skyDown = (e) => { const el = e.currentTarget; if (el.setPointerCapture) { try { el.setPointerCapture(e.pointerId); } catch (er) { /* not capturable */ } } el.dataset.sx = e.clientX; el.dataset.sy = e.clientY; el.dataset.drag = '1'; el.dataset.moved = '0'; el.style.transition = 'transform .12s ease-out'; el.style.transform = 'scale(1.18)'; el.style.cursor = 'grabbing'; };
    const skyMove = (e) => { const el = e.currentTarget; if (el.dataset.drag !== '1') return; const k = scaleK(); const dx = (e.clientX - Number(el.dataset.sx)) / k, dy = (e.clientY - Number(el.dataset.sy)) / k; if (Math.abs(dx) + Math.abs(dy) > 4) el.dataset.moved = '1'; el.style.transition = 'none'; el.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(1.18)'; };
    const skyUp = (e) => { const el = e.currentTarget; if (el.dataset.drag !== '1') return; el.dataset.drag = '0'; el.style.cursor = 'grab'; if (el.dataset.moved !== '1') { el.style.transition = 'transform .22s ease-out'; el.style.transform = 'scale(1.35)'; setTimeout(() => { el.style.transition = 'transform 1.1s cubic-bezier(.34,1.8,.5,1)'; el.style.transform = 'translate(0,0) scale(1)'; }, 220); return; } el.style.transition = 'transform 1.1s cubic-bezier(.34,1.6,.5,1)'; el.style.transform = 'translate(0,0) scale(1)'; };
    const skyBodies = SKY_B.map((b0) => { const pad = b0[2] ? ((1 / b0[2] - 1) / 2) * 100 : 0; return { img: __asset(b0[0]), size: b0[1] + 'px', off: (-b0[1] / 2) + 'px', radius: b0[2] ? '50%' : '0', overflow: b0[2] ? 'hidden' : 'visible', imgL: (-pad).toFixed(2) + '%', imgW: (b0[2] ? 100 / b0[2] : 100).toFixed(2) + '%', anim: 'nbWan' + b0[3] + ' ' + b0[4] + 's ' + b0[5] + 's linear infinite', down: skyDown, move: skyMove, up: skyUp }; });
    const authV = { bodies: skyBodies, sky: authSky, plain: !authSky, skyBg: dark ? 'linear-gradient(180deg,#0B1636 0%,#16285E 40%,#2B3B7E 72%,#1C1D21 100%)' : 'linear-gradient(180deg,#2F7BEA 0%,#4D97F4 34%,#86BCF8 66%,#CFE5FD 86%,#FFFFFF 100%)', sun: dark ? 'radial-gradient(circle, rgba(170,190,255,.22), rgba(170,190,255,0) 62%)' : 'radial-gradient(circle, rgba(255,255,255,.6), rgba(255,255,255,0) 62%)', cloudA: dark ? 'rgba(150,165,205,.55)' : 'rgba(255,255,255,.97)', cloudB: dark ? 'rgba(20,28,60,.55)' : 'rgba(140,160,195,.5)', cloudC: dark ? 'rgba(175,188,225,.5)' : 'rgba(255,255,255,.92)', barFg: authSky ? '#ffffff' : c.label, fadeTo: c.page, langBg: authSky ? 'rgba(255,255,255,.22)' : c.fill, langs: langs.map((l0) => { const on = l0.label === L.toUpperCase(); return Object.assign({}, l0, authSky ? { bg: on ? '#ffffff' : 'transparent', fg: on ? '#1747B8' : '#ffffff' } : {}); }),
      ya: () => this.oauth('ya'), vk: () => this.oauth('vk'), mail: () => this.setState({ screen: 'email' }), guest: () => this.setState({ screen: 'entry', account: 'guest', uname: '', tour: true }),
      showRuProviders: !s.playInternationalAuth,
      showIntlProviders: !!s.playInternationalAuth,
      yaBg: dark ? '#FFFFFF' : '#000000', yaFg: dark ? '#000000' : '#FFFFFF', glow: dark ? 'radial-gradient(circle, rgba(124,131,255,.30), rgba(124,131,255,0) 62%)' : 'radial-gradient(circle, rgba(91,108,255,.22), rgba(91,108,255,0) 62%)',
      stars: [[44, 102, 2.2], [334, 84, 1.6], [306, 226, 2.4], [62, 268, 1.5], [196, 44, 1.8], [352, 300, 1.4], [26, 190, 1.2], [140, 300, 1.3]].map((x, i) => ({ x: x[0] + 'px', y: x[1] + 'px', sz: (x[2] * 2.2).toFixed(1) + 'px', delay: (i * 0.6).toFixed(1) + 's', bg: dark ? '#ffffff' : '#8B8FF5' })) };
    const mailV = { value: 'misha@example.com', send: () => this.setState({ screen: 'code', codeN: 0, codeState: 'idle' }), back: () => this.setState({ screen: 'auth' }) };
    const codeErr = s.codeState === 'error', codeOk = s.codeState === 'ok';
    const codeV = { to: mailV.value, err: codeErr, ok: codeOk, idle: !codeErr && !codeOk, canPaste: !codeErr && !codeOk && s.codeN === 0, shake: codeErr ? 'nbShake .6s ease both' : 'none',
      boxes: [0, 1, 2, 3, 4, 5].map((i) => { const filled = codeErr || codeOk || i < s.codeN; const active = !codeErr && !codeOk && i === s.codeN; return { d: filled ? (codeErr ? '481915' : '482915')[i] : '', fg: codeErr ? '#EA580C' : c.label, ring: codeErr ? 'inset 0 0 0 2px #F97316' : codeOk ? 'inset 0 0 0 2px ' + c.green : active ? 'inset 0 0 0 2px ' + c.accent : 'none', anim: filled ? 'nbDigit .5s ' + (i * 0.06).toFixed(2) + 's cubic-bezier(.22,1,.36,1) both' : 'none' }; }),
      paste: () => this.pasteCode(), resend: () => { this.setState({ codeState: 'idle', codeN: 0 }); this.toast(t.codeSent2); }, back: () => this.setState({ screen: 'email' }) };
    const withChartC = s.consent && !s.noTime;
    const calcPlaceParts = this.props.access
      ? [!s.noTime && s.entTime ? s.entTime : '', s.entCity ? String(s.entCity).split(',')[0].trim() : ''].filter(Boolean)
      : (withChartC ? ['23:15', 'Сергиев Посад'] : []);
    const calcV = { sub: s.d + ' ' + MONTHS[s.m - 1] + ' ' + s.y + (calcPlaceParts.length ? ', ' + calcPlaceParts.join(', ') : ''), img: ILL[this.signOf(s.d, s.m)], pct: Math.min(100, Math.round(s.calcStep / 4 * 100)) + '%',
      steps: (withChartC ? t.calcSteps : t.calcSteps2).map((label, i) => ({ label, done: i < s.calcStep, active: i === s.calcStep, wait: i > s.calcStep, fw: i === s.calcStep ? '700' : '500', fg: i <= s.calcStep ? c.label : c.label3 })),
      orbits: [[PL.venus, 196, 30, 12, 30], [PL.mars, 258, 26, 19, 200], [PL.saturn, 322, 46, 30, 115], [PL.moon, 322, 28, 30, 295]].map((o) => ({ img: o[0], size: o[1] + 'px', m: (-o[1] / 2) + 'px 0 0 ' + (-o[1] / 2) + 'px', ps: o[2] + 'px', pm: (-o[2] / 2) + 'px 0 0 ' + (-o[2] / 2) + 'px', dur: o[3] + 's', rot: o[4] + 'deg', rotN: (-o[4]) + 'deg' })) };
    const sysn = { on: s.popup === 'sysNotif', bg: dark ? '#2B2930' : '#F3EDF7', fg: dark ? '#E6E0E9' : '#1D1B20', fg2: dark ? '#CAC4D0' : '#49454F', btnBg: dark ? '#4A4458' : '#E8DEF8', btnFg: dark ? '#E8DEF8' : '#1D192B', allow: () => { this.setState({ popup: null }); this.toast(t.notifOn); }, deny: () => this.setState({ popup: null }) };

    // moon: real lunar facts (Moscow), rules as data, no AI
    const mskMoonNow = new Date(Date.now() + 3 * 3600000);
    const mskTodayD = mskMoonNow.getUTCDate();
    const mskTodayM = mskMoonNow.getUTCMonth() + 1;
    const mskTodayY = mskMoonNow.getUTCFullYear();
    const buildFallbackMoonDays = () => {
      const cacheKey = mskTodayY + '-' + mskTodayM;
      if (__fallbackMoonCacheKey === cacheKey && __fallbackMoonCacheVal) return __fallbackMoonCacheVal;
      const start = new Date(Date.UTC(mskTodayY, mskTodayM - 1, 1, 12));
      const len1 = new Date(Date.UTC(mskTodayY, mskTodayM, 0)).getUTCDate();
      const len2 = new Date(Date.UTC(mskTodayY, mskTodayM + 1, 0)).getUTCDate();
      const total = len1 + len2;
      const synodic = 29.53058867;
      const refNewMoon = Date.UTC(2026, 0, 18, 19, 52, 0);
      const refMoonEpoch = Date.UTC(2026, 0, 1, 12, 0, 0);
      const refMoonLon = 79.4; // approx ecliptic lon deg at 2026-01-01T12Z
      const out = [];
      for (let k = 0; k < total; k++) {
        const dt = new Date(start.getTime() + k * 86400000);
        const daysSinceNew = (dt.getTime() - refNewMoon) / 86400000;
        const cycle = ((daysSinceNew % synodic) + synodic) % synodic;
        const phase = Math.round((cycle / synodic) * 360);
        const illum = Math.round(((1 - Math.cos((phase * Math.PI) / 180)) / 2) * 100);
        const daysSinceEpoch = (dt.getTime() - refMoonEpoch) / 86400000;
        const moonLon = (((refMoonLon + daysSinceEpoch * 13.176358) % 360) + 360) % 360;
        const sign = Math.floor(moonLon / 30);
        const exact = (phase < 7 || phase > 353) ? 1 : (Math.abs(phase - 180) < 7 ? 2 : 0);
        const wd = (dt.getUTCDay() + 6) % 7;
        const lunarDay = Math.floor((phase / 360) * 29.53) + 1;
        out.push([dt.getUTCDate(), dt.getUTCMonth() + 1, sign, phase, illum, exact, 0, 0, 0, '', -1, sign, lunarDay, -1, '', '', wd, 0, dt.getUTCFullYear()]);
      }
      __fallbackMoonCacheKey = cacheKey;
      __fallbackMoonCacheVal = out;
      return out;
    };
    const MD_REAL = (REAL && Array.isArray(REAL.moonDays) && REAL.moonDays.length > 0) ? REAL.moonDays : null;
    const MD = MD_REAL || buildFallbackMoonDays();
    const SIGNS_IN = ['в Овне', 'в Тельце', 'в Близнецах', 'в Раке', 'во Льве', 'в Деве', 'в Весах', 'в Скорпионе', 'в Стрельце', 'в Козероге', 'в Водолее', 'в Рыбах'];
    const WDN = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];
    const WDS = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'];
    const MNOM = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
    const MGEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
    const todayIdxFound = MD.findIndex((row) => row[0] === mskTodayD && row[1] === mskTodayM);
    const todayIdx = todayIdxFound >= 0 ? todayIdxFound : 0;
    this._moonTodayIdx = todayIdx;
    const dayX = (idx) => {
      const i = Math.max(0, Math.min(MD.length - 1, idx));
      const row = MD[i];
      const yr = row[18] || (row[1] < mskTodayM && mskTodayM >= 11 ? mskTodayY + 1 : mskTodayY);
      const wd = typeof row[16] === 'number' ? row[16] : ((new Date(Date.UTC(yr, row[1] - 1, row[0])).getUTCDay() + 6) % 7);
      return { i, d: row[0], m: row[1], y: yr, sign: row[2], phase: row[3], illum: row[4], waxing: row[3] < 180, exact: row[5] ? { q: row[5] === 1 ? 0 : 2 } : null, eclipse: !!row[6], vocShare: row[7] / 100, mercRetro: !!row[8], venusRetro: !!row[17], tr: row[9], trSign: row[10], signStart: row[11], lunarDay: row[12], vocFrom: row[14], vocTo: row[15], wd };
    };
    const availMonths = [];
    for (let i = 0; i < MD.length && availMonths.length < 2; i++) {
      const mm = MD[i][1];
      if (!availMonths.some((x0) => x0.m === mm)) {
        const yr = MD[i][18] || (mm < mskTodayM && mskTodayM >= 11 ? mskTodayY + 1 : mskTodayY);
        availMonths.push({ m: mm, label: MNOM[mm - 1], year: yr });
      }
    }
    const monthSlice = (mm) => {
      const start = MD.findIndex((row) => row[1] === mm);
      const safeStart = start >= 0 ? start : 0;
      let len = 0;
      while (safeStart + len < MD.length && MD[safeStart + len][1] === MD[safeStart][1]) len += 1;
      const firstX = dayX(safeStart);
      return { start: safeStart, len: Math.max(1, len), off: firstX.wd, year: firstX.y, m: firstX.m };
    };
    const curMonNum = dayX(todayIdx).m;
    const curMoonDay = (typeof s.moonDay === 'number' && s.moonDay >= 0 && s.moonDay < MD.length) ? s.moonDay : todayIdx;
    const curMoonMon = availMonths.some((x0) => x0.m === s.moonMon) ? s.moonMon : curMonNum;
    const curMoonPick = (typeof s.moonPick === 'number' && s.moonPick >= 0 && s.moonPick < MD.length) ? s.moonPick : curMoonDay;
    const stripFrom = Math.max(0, Math.min(Math.max(0, MD.length - 15), todayIdx - 2));
    this._moonStripFrom = stripFrom;
    const phaseName = (ph) => (
      ph < 8 || ph > 352 ? localText('Новолуние', 'New Moon', 'Luna nueva')
        : ph < 85 ? localText('Растущий серп', 'Waxing Crescent', 'Creciente cóncava')
        : ph < 95 ? localText('Первая четверть', 'First Quarter', 'Cuarto creciente')
        : ph < 172 ? localText('Растущая Луна', 'Waxing Moon', 'Luna creciente')
        : ph < 188 ? localText('Полнолуние', 'Full Moon', 'Luna llena')
        : ph < 265 ? localText('Убывающая Луна', 'Waning Moon', 'Luna menguante')
        : ph < 275 ? localText('Последняя четверть', 'Last Quarter', 'Cuarto menguante')
        : localText('Убывающий серп', 'Waning Crescent', 'Menguante cóncava')
    );
    const FERT = { 3: 'f', 7: 'f', 11: 'f', 1: 'm', 6: 'm', 9: 'm', 2: 'w', 5: 'w', 8: 'w', 0: 'b', 4: 'b', 10: 'b' };
    const FERT_TX = { f: 'плодородный знак', m: 'среднеплодородный знак', w: 'малоплодородный знак', b: 'бесплодный знак, всходы слабые' };
    const WAX_NEED = 'Луна убывает: сила уходит в корни, а этой работе нужна растущая';
    const WANE_NEED = 'Луна растёт: сила уходит в вершки, а этой работе нужна убывающая';
    const GARDEN = [
      { id: 'water', n: 'Полив и влагозарядка', p: 'обильный полив сада перед морозами', mo: [4, 5, 6, 7, 8, 9], ph: null, good: [3, 7, 11], bad: [0, 4, 8], block: false, gw: 'знак воды, влага усваивается лучше', bw: 'знак огня, по этой традиции поливают меньше' },
      { id: 'store', n: 'Урожай на хранение', p: 'картофель, морковь, лук, яблоки', mo: [7, 8, 9], ph: 'wane', good: [0, 4, 8, 2, 10, 1, 9], bad: [3, 7, 11], block: false, gw: '«сухой» знак, урожай дольше лежит', bw: '«водный» знак, собранное хуже хранится, лучше съесть сразу', wrong: 'Луна растёт: по этой традиции урожай хуже хранится' },
      { id: 'ferment', n: 'Квашение и соления', p: 'капуста, огурцы, грибы', mo: [7, 8, 9, 10, 11, 0, 1], ph: 'wax', good: [0, 1, 4, 8, 9], bad: [3, 5, 11], block: false, gw: 'по народной примете капуста выйдет хрусткой', bw: 'по примете капуста выйдет мягкой', wrong: 'Луна убывает: по примете соленья выйдут мягкими' },
      { id: 'garlic', n: 'Чеснок под зиму', p: 'зубки на 5-7 см, за 3-4 недели до морозов', mo: [8, 9], ph: 'wane', good: [1, 9, 3, 7, 11], bad: [0, 4, 10] },
      { id: 'bulbs', n: 'Луковичные цветы', p: 'тюльпаны, нарциссы, крокусы', mo: [8, 9], ph: 'wane', good: [1, 6, 5, 3, 9], bad: [0, 4, 10] },
      { id: 'trees', n: 'Посадка саженцев', p: 'плодовые деревья и кусты', mo: [3, 4, 8, 9], ph: 'wax', good: [1, 3, 5, 7, 9], bad: [0, 4, 10] },
      { id: 'soil', n: 'Перекопка и органика', p: 'компост и перегной под перекопку', mo: [3, 8, 9], ph: 'wane', good: [1, 9, 3, 7, 11], bad: [], block: false },
      { id: 'prune', n: 'Обрезка деревьев и кустов', p: 'санитарная и формирующая', mo: [1, 2, 3, 9, 10, 11], ph: 'wane', good: [0, 4, 8, 2, 10, 9], bad: [3, 7, 11], gw: '«сухой» знак, срезы заживают быстрее', bw: '«водный» знак, по этой традиции срезы заживают дольше', wrong: 'Луна растёт: сокодвижение сильнее, срезы заживают хуже' },
      { id: 'wintersow', n: 'Подзимний посев', p: 'морковь, свёкла, укроп в остывшую землю', mo: [9, 10], ph: 'wane', good: [1, 9, 3, 7, 11], bad: [0, 4, 10] },
      { id: 'indoor', n: 'Комнатные растения', p: 'полив, подкормка, пересадка', mo: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], ph: 'wax', good: [1, 3, 5, 6, 7, 11], bad: [0, 4, 10], block: false },
      { id: 'seedlings', n: 'Рассада и зелень на подоконнике', p: 'микрозелень, лук, первые посевы', mo: [11, 0, 1, 2, 3], ph: 'wax', good: [1, 3, 7, 11, 6], bad: [0, 4, 10], block: false },
    ];
    const gardenV = (op, x) => {
      if (op.block !== false && x.exact) return [0, x.exact.q === 0 ? 'Новолуние: посадки и обрезку не делают' : 'Полнолуние: посадки и обрезку не делают'];
      if (op.ph === 'wax' && !x.waxing) return [0, op.wrong || WAX_NEED];
      if (op.ph === 'wane' && x.waxing) return [0, op.wrong || WANE_NEED];
      const sg = x.sign, Lm = 'Луна ' + SIGNS_IN[sg] + ': ';
      if (op.good.indexOf(sg) >= 0) return [2, Lm + (op.gw || (FERT[sg] === 'f' || FERT[sg] === 'm' ? FERT_TX[FERT[sg]] : 'подходящий знак для этой работы'))];
      if (op.bad.indexOf(sg) >= 0) return [0, Lm + (op.bw || FERT_TX[FERT[sg]])];
      return [1, Lm + (op.gw || op.bw ? 'день средний' : FERT_TX[FERT[sg]] + ', можно, если не терпит')];
    };
    const nearFull = (x) => Math.abs(x.phase - 180) < 18, nearNew = (x) => x.phase < 9 || x.phase > 351;
    const HEALTH = [
      { id: 'surgery', n: 'Плановая операция', p: 'если дату можно выбрать', f: (x) => (nearFull(x) ? [0, 'Полнолуние: плановые операции стараются не ставить'] : nearNew(x) ? [0, 'Новолуние: силы на минимуме, лучше другой день'] : x.eclipse ? [0, 'Рядом затмение: плановое лучше сдвинуть'] : x.waxing ? [1, 'Растущая Луна: можно, но на убывающей восстановление легче'] : [2, 'Убывающая Луна: восстановление проходит легче']) },
      { id: 'dentist', n: 'Стоматолог', p: 'лечение, удаление, плановый визит', f: (x) => (x.sign === 0 || x.sign === 9 ? [0, 'Луна ' + SIGNS_IN[x.sign] + ': зубы и челюсть обычно чувствительнее, лучше перенести, если не срочно'] : nearFull(x) ? [0, 'Полнолуние: чувствительность выше обычного'] : x.waxing ? [1, 'Растущая Луна: можно, но на убывающей восстановление спокойнее'] : [2, 'Убывающая Луна: хороший день для лечения']) },
      { id: 'massage', n: 'Массаж и баня', p: 'расслабление и восстановление', f: (x) => (x.waxing ? [1, 'Растущая Луна: можно, эффект мягче'] : [2, 'Убывающая Луна: тело легче отпускает напряжение']) },
      { id: 'course', n: 'Начать курс витаминов', p: 'восстановление, укрепление', f: (x) => (x.waxing ? [2, 'Растущая Луна: тело охотнее берёт полезное'] : [1, 'Убывающая Луна: лучше продолжать, чем начинать']) },
      { id: 'detox', n: 'Разгрузочный день', p: 'меньше порции, больше воды', f: (x) => (x.exact ? [2, (x.exact.q === 0 ? 'Новолуние' : 'Полнолуние') + ': классический разгрузочный день'] : x.waxing ? [1, 'Растущая Луна: тело копит, разгрузка даётся тяжелее'] : [2, 'Убывающая Луна: лучшее время худеть']) },
    ];
    const FACE = { id: 'face', n: 'Чистка лица и пилинг', p: 'косметолог и домашний уход', f: (x) => (x.sign === 0 ? [0, 'Луна в Овне: кожа лица чувствительнее, лучше щадящий уход'] : x.waxing ? [1, 'Растущая Луна: лучше питать и увлажнять, чистку на убывающую'] : [2, 'Убывающая Луна: кожа легче очищается']) };
    const DEALS = [
      { id: 'contracts', n: 'Договор и документы', p: 'подписать, подать, оформить', good: [5, 6, 9, 2], merc: true },
      { id: 'buy', n: 'Крупная покупка', p: 'техника, мебель, авто', good: [1, 6, 9, 3], merc: true, mtx: 'технику и электронику лучше брать с проверкой гарантии и чеков' },
      { id: 'project', n: 'Новая работа или проект', p: 'первый день, запуск', good: [0, 4, 9, 5] },
      { id: 'talk', n: 'Переговоры, собеседование', p: 'встречи, где важно договориться', good: [2, 6, 4, 8, 10], anyPh: true },
      { id: 'money', n: 'Разговор о деньгах', p: 'повышение, цена, долг', good: [1, 4, 9] },
      { id: 'travel', n: 'Поездка', p: 'дорога и путешествие', good: [8, 2, 10, 0], merc: true, mtx: 'проверь билеты и брони дважды' },
      { id: 'date', n: 'Свидание, личный разговор', p: 'важное для двоих', good: [6, 1, 4, 3], anyPh: true },
      { id: 'finish', n: 'Завершить и отпустить', p: 'уйти, закрыть, расстаться с ненужным', good: [7, 9, 11, 5], finish: true },
    ];
    const dealsV = (op, x) => {
      const sg = x.sign;
      if (op.finish) {
        if (x.exact || x.eclipse) return [0, 'Неспокойный день: резкие решения лучше отложить'];
        const sc0 = (x.waxing ? 0 : 1) + (op.good.indexOf(sg) >= 0 ? 1 : 0);
        return [sc0, x.waxing ? 'Луна растёт: легче начинать, чем заканчивать' : (op.good.indexOf(sg) >= 0 ? 'Убывающая Луна ' + SIGNS_IN[sg] + ': хорошо отпускать и завершать' : 'Убывающая Луна: подходящее время завершать')];
      }
      if (x.exact) return [0, x.exact.q === 0 ? 'Новолуние: время планировать, а не запускать' : 'Полнолуние: эмоции на пике, решения бывают поспешными'];
      if (x.eclipse) return [0, 'Рядом затмение: важное лучше сдвинуть на несколько дней'];
      if (x.vocShare > 0.5) return [0, 'Луна без курса почти весь день: начатое часто не доходит до результата'];
      let sc = (op.anyPh || x.waxing ? 1 : 0) + (op.good.indexOf(sg) >= 0 ? 1 : 0);
      let why = op.good.indexOf(sg) >= 0 ? 'Луна ' + SIGNS_IN[sg] + ': подходящий знак для этого' + (x.waxing || op.anyPh ? '' : ', но Луна убывает') : (op.anyPh ? 'Знак нейтральный: обычный день для этого' : x.waxing ? 'Растущая Луна, знак нейтральный' : 'Убывающая Луна и нейтральный знак: новое лучше начинать на растущей');
      if (op.merc && x.mercRetro) { sc = Math.max(0, sc - 1); why += '. Ретроградный Меркурий: ' + (op.mtx || 'перечитай договор дважды и сохрани копии'); }
      return [sc, why];
    };
    const HOME = [
      { id: 'clean', n: 'Генеральная уборка', p: 'шкафы, кладовка, балкон', ph: 'wane', good: [], bad: [], wr: 'Луна растёт: можно, но на убывающей порядок держится дольше' },
      { id: 'wash', n: 'Большая стирка', p: 'шторы, пледы, пуховики', ph: 'wane', good: [3, 7, 11, 10], bad: [], gw: 'знак воды или Водолей, отстирывается легче', wr: 'Луна растёт: можно, но сложные пятна отходят чуть хуже' },
      { id: 'windows', n: 'Окна и зеркала', p: 'мытьё стёкол без разводов', ph: 'wane', good: [2, 6, 10], bad: [3, 7, 11], gw: 'знак воздуха, стёкла высыхают чисто и без разводов', bw: 'знак воды: стёкла дольше сохнут и чаще остаются разводы', wr: 'Луна растёт: можно, но на убывающей проще' },
      { id: 'repair', n: 'Ремонт и покраска', p: 'стены, мебель, мелкий ремонт', ph: 'wane', good: [1, 5, 9], bad: [3, 11], gw: 'знак земли: краска ложится ровно и сохнет спокойно', bw: 'знак воды: краска и штукатурка сохнут дольше обычного', wr: 'Луна растёт: ремонт проще начинать на убывающей' },
      { id: 'move', n: 'Переезд и новоселье', p: 'первый день в новом доме', ph: 'wax', good: [1, 3, 4, 9], bad: [], block: true, gw: 'хороший знак для дома и уюта', wr: 'Луна убывает: переезжать спокойнее на растущей' },
      { id: 'pests', n: 'Защита дома от вредителей', p: 'обработка и профилактика', ph: 'wane', good: [], bad: [], wr: 'Луна растёт: эффект от обработки слабее, лучше на убывающей' },
    ];
    const HAIR = [
      { id: 'hair_grow', n: 'Стрижка, чтобы быстрее отросли', p: 'кончики, длина', ph: 'wax', good: [4, 5, 1], bad: [3, 11], gw: 'хороший знак для густоты и роста волос', bw: 'не самый удачный день для стрижки, волосы хуже держат объём', wr: 'Луна убывает: волосы будут отрастать медленнее' },
      { id: 'hair_keep', n: 'Стрижка, чтобы дольше держала форму', p: 'короткие стрижки, чёлка', ph: 'wane', good: [4, 5, 1, 9], bad: [3, 11], gw: 'хороший знак, чтобы форма держалась дольше', bw: 'не самый удачный день для стрижки', wr: 'Луна растёт: стрижка быстрее отрастёт и потеряет форму' },
      { id: 'color', n: 'Окрашивание', p: 'цвет ляжет ровнее и продержится дольше', ph: 'wax', good: [4, 1, 6], bad: [3, 11], gw: 'хороший знак для ровного и стойкого цвета', bw: 'цвет может лечь неровно и быстрее смыться', wr: 'Луна убывает: оттенок обычно вымывается чуть быстрее' },
      { id: 'nails', n: 'Маникюр и педикюр', p: 'покрытие, уход', ph: null, good: [9], bad: [], gw: 'Козерог: ногти крепче, покрытие держится дольше', nw: 'обычный спокойный день' },
    ];
    const homeV = (op, x) => {
      if (op.block && (x.exact || x.eclipse || x.vocShare > 0.5)) return [0, x.exact ? (x.exact.q === 0 ? 'Новолуние' : 'Полнолуние') + ': с переездом лучше подождать' : (x.eclipse ? 'Рядом затмение: переезд лучше сдвинуть' : 'Луна без курса почти весь день: переезд лучше сдвинуть')];
      const sg = x.sign, Lm = 'Луна ' + SIGNS_IN[sg] + ': ';
      const phOk = !op.ph || (op.ph === 'wax') === x.waxing;
      if (op.bad.indexOf(sg) >= 0) return [0, Lm + op.bw];
      if (!phOk) return [op.id === 'hair_grow' || op.id === 'hair_keep' || op.id === 'color' || op.id === 'move' ? 0 : 1, op.wr];
      if (op.good.length === 0) return [2, (x.waxing ? 'Растущая' : 'Убывающая') + ' Луна: подходящее время'];
      if (op.good.indexOf(sg) >= 0) return [2, Lm + op.gw];
      return [1, Lm + (op.nw || 'фаза подходит, знак средний')];
    };
    const evalOp = (op, x) => (op.f ? op.f(x) : op.kind === 'garden' ? gardenV(op, x) : op.kind === 'deals' ? dealsV(op, x) : homeV(op, x));
    GARDEN.forEach((o) => { o.kind = 'garden'; }); DEALS.forEach((o) => { o.kind = 'deals'; }); HOME.concat(HAIR).forEach((o) => { o.kind = 'home'; });
    const MCAT = [
      { k: 'garden', name: 'Сад и огород', stk: STK.seedling, free: true, ops: (m) => { const list = GARDEN.filter((o) => o.mo.indexOf(m - 1) >= 0); return list.length ? list : [GARDEN[GARDEN.length - 1]]; } },
      { k: 'beauty', name: 'Стрижка и красота', stk: STK.scissors, ops: () => HAIR.concat([FACE]) },
      { k: 'health', name: 'Здоровье и питание', stk: STK.apple, ops: () => HEALTH },
      { k: 'deals', name: 'Дела', stk: STK.briefcase, ops: () => DEALS },
      { k: 'home', name: 'Дом и быт', stk: STK.house, ops: () => HOME },
    ];
    const VL = ['Не стоит', 'Можно', 'Хорошо'];
    const VBG = [dark ? 'rgba(249,115,22,.22)' : 'rgba(249,115,22,.14)', dark ? 'rgba(245,158,11,.22)' : 'rgba(245,158,11,.16)', dark ? 'rgba(34,197,94,.24)' : 'rgba(34,197,94,.16)'];
    const VFG = [dark ? '#FDBA74' : '#C2410C', dark ? '#FCD34D' : '#B45309', dark ? '#86EFAC' : '#15803D'];
    const curCat = MCAT.filter((x0) => x0.k === s.moonCat)[0] || MCAT[0];
    const xd = dayX(curMoonDay);
    const opsToday = curCat.ops(xd.m);
    const opsMon = curCat.ops(curMoonMon);
    const selOp = opsMon.filter((o) => o.id === s.moonOp)[0] || opsMon[0];
    const litPath = (k, rr) => { const rx = Math.abs(1 - 2 * k) * rr; return 'M0,' + (-rr) + ' A' + rr + ',' + rr + ' 0 0,1 0,' + rr + ' A' + rx.toFixed(2) + ',' + rr + ' 0 0,' + (k > 0.5 ? 1 : 0) + ' 0,' + (-rr) + ' Z'; };
    const darkPath = (k, rr) => { const rx = Math.abs(1 - 2 * k) * rr; return 'M0,' + (-rr) + ' A' + rr + ',' + rr + ' 0 0,0 0,' + rr + ' A' + rx.toFixed(2) + ',' + rr + ' 0 0,' + (k < 0.5 ? 0 : 1) + ' 0,' + (-rr) + ' Z'; };
    const evals = opsToday.map((op) => ({ op, v: evalOp(op, xd) })).sort((a0, b0) => b0.v[0] - a0.v[0]);
    const plDel = (n0) => (n0 % 10 === 1 && n0 % 100 !== 11 ? 'дело' : (n0 % 10 >= 2 && n0 % 10 <= 4 && (n0 % 100 < 10 || n0 % 100 >= 20) ? 'дела' : 'дел'));
    const goodN = evals.filter((e) => e.v[0] === 2);
    const okN = evals.filter((e) => e.v[0] === 1);
    const ZONES = ['голова, лицо, глаза', 'горло, шея', 'плечи, руки, лёгкие', 'грудь, желудок', 'сердце, спина', 'кишечник, пищеварение', 'почки, поясница', 'мочевой пузырь, органы малого таза', 'печень, бёдра', 'колени, суставы, зубы', 'голени, вены', 'стопы'];
    const DIET = [['Белковый день', 'мясо, рыба, яйца, творог, бобовые'], ['Солевой день', 'сыр, соления, крупы с солью'], ['День жиров', 'масло, орехи, авокадо'], ['День углеводов', 'хлеб, крупы, фрукты, сладкое']];
    const moonLocked = !curCat.free && !(s.account === 'plus');
    const curMonInfo = monthSlice(curMoonMon);
    const monStart = curMonInfo.start, monLen = curMonInfo.len, monOff = curMonInfo.off;
    const mcells = [];
    for (let i = 0; i < monOff; i++) mcells.push({ d: '', vis: 'hidden', bg: 'transparent', fg: c.label, fw: '500', ring: 'none', anim: 'none', dot: 'transparent', dotRing: 'none', pick: () => null });
    for (let j = 0; j < monLen; j++) {
      const xi = dayX(monStart + j); const v = evalOp(selOp, xi)[0];
      const isT = monStart + j === todayIdx, isSel = monStart + j === curMoonDay;
      const dot = xi.exact ? (xi.exact.q === 2 ? '#FFFFFF' : '#2E3150') : 'transparent';
      mcells.push({ d: String(xi.d), vis: 'visible', bg: VBG[v], fg: v === 2 ? VFG[2] : v === 0 ? VFG[0] : c.label, fw: v === 2 || isT ? '700' : '500', ring: isSel ? 'inset 0 0 0 2px ' + c.accent : isT ? 'inset 0 0 0 1.5px ' + c.label3 : 'none', anim: v === 2 ? 'nbLiquid 1.2s ' + (0.15 + j * 0.03).toFixed(2) + 's cubic-bezier(.22,1,.36,1) both' : 'nbFade .6s ' + (j * 0.02).toFixed(2) + 's ease both', dot, dotRing: xi.exact ? '0 0 0 1px ' + c.label3 : 'none', pick: () => (moonLocked ? this.setState({ popup: 'moonLock' }) : this.setState({ popup: 'moonDay', moonPick: monStart + j })) });
    }



    const QD_OPTS = ['Музыка', 'Подкаст', 'Тишина'];
    const QD_SIGN = [48, 19, 33], QD_ALL = [57, 24, 19];
    const qdK = s.qdV || 'a';
    const qdAns = typeof s.qdAns === 'number' ? s.qdAns : -1;
    const qdBars = (arr) => arr.map((p0, k) => ({ label: QD_OPTS[k], pct: p0 + '%', mine: k === qdAns, fw: k === qdAns ? '700' : '500', fill: k === qdAns ? 'linear-gradient(90deg,#6C4FE6,#8B5CF6)' : (dark ? 'rgba(255,255,255,.25)' : 'rgba(11,13,18,.16)') }));
    const qd = {
      show: scr === 'today' && s.period === 'day',
      q: 'В наушниках сейчас…', total: '12 480 человек',
      asking: qdAns < 0, notB: qdK !== 'b', b: qdK === 'b',
      resA: qdAns >= 0 && qdK === 'a', resC: qdAns >= 0 && qdK === 'c',
      opts: QD_OPTS.map((label, k) => ({ label, pick: () => this.setState({ qdAns: k }), pct: QD_SIGN[k] + '%', pctVis: qdAns >= 0 ? 'visible' : 'hidden', fillH: qdAns >= 0 ? QD_SIGN[k] + '%' : '0%', fillBg: k === qdAns ? 'rgba(108,79,230,.30)' : 'rgba(108,79,230,.10)', border: k === qdAns ? c.accent : c.sep })),
      hintB: qdAns >= 0 ? 'Так ответили Рыбы. ' + (qdAns === 2 ? 'Тишину Рыбы выбирают чаще всех знаков: 33% против 19% у остальных.' : 'Среди всех знаков так ответили ' + QD_ALL[qdAns] + '%.') : 'Нажми свой ответ, и плитки покажут, что выбрали другие Рыбы.',
      resSign: qdBars(QD_SIGN),
      resShown: qdBars(s.qdAll ? QD_ALL : QD_SIGN),
      tabs: [['Рыбы', false], ['Все знаки', true]].map(([label, all]) => ({ label, bg: !!s.qdAll === all ? c.segOn : 'transparent', sh: !!s.qdAll === all ? '0 1px 4px rgba(11,13,18,.12)' : 'none', go: () => this.setState({ qdAll: all }) })),
      verdict: qdAns < 0 ? '' : qdAns === 2 ? 'Ты среди 33% Рыб, которые выбрали тишину. Рыбы выбирают её чаще всех знаков: им важно иногда побыть в своих мыслях.' : qdAns === 0 ? 'Ты с большинством: музыку выбрали 48% Рыб и 57% всех знаков.' : 'Подкаст выбрали 19% Рыб. Ты из тех, кто любит узнавать новое даже в дороге.',
      season: [['30 окт', 'Начинается твой личный новый год: хорошо начинать своё и строить планы'], ['27 нояб', 'Время навести порядок в деньгах и вещах']].map(([d0, t0]) => ({ d: d0, t: t0 })),
      openMonth: () => this.setState({ period: 'month' }),
    };
    // friends: «Мои люди», profile, chat, add, gift, inbox; fv picks the layout
    const frV = s.fv || ((s.fScr || 'list') === 'profile' ? 'c' : 'a');
    const frScr = s.fScr || 'list';
    const frFree = s.account !== 'plus';
    const EMPTY_FR = { k: '', name: 'Пока нет друзей', gen: '', dat: '', sign: '', bg: 'linear-gradient(140deg,#5B5BF7,#4527D6)', day: '', dayText: '', match: '', withYou: '', unread: 0, since: '' };
    const FR = (REAL && Array.isArray(REAL.friends) && REAL.friends.length)
      ? REAL.friends.map((f0, i0) => ({ k: f0.id, name: f0.name, gen: f0.name, dat: f0.name, sign: f0.sign || '', bg: ['linear-gradient(140deg,#FF7A2F,#E2550E)', 'linear-gradient(140deg,#10B981,#0E7490)', 'linear-gradient(140deg,#6366F1,#4338CA)', 'linear-gradient(140deg,#F59E0B,#D97706)'][i0 % 4], day: f0.last || '', dayText: '', match: f0.match || '', withYou: '', unread: f0.unread || 0, since: '' }))
      : [];
    const frCur0 = FR.filter((x0) => x0.k === (s.fWho || ''))[0] || FR[0] || EMPTY_FR;
    const frGo = (patch) => () => { this.navMode = 'tab'; this.setState(Object.assign({ screen: 'friends', popup: null }, patch)); };
    const GIFTS = [['m1', 'Premium на месяц', 'Попробовать всё', px('gift_plus_1m', '249 ₽')], ['q', 'Premium на 3 месяца', 'Самый частый подарок', px('gift_plus_3m', '599 ₽')], ['y', 'Premium на год', 'Выгоднее всего', px('gift_plus_12m', '1 690 ₽')]];
    const frGift = GIFTS.filter((g0) => g0[0] === (s.fGift || 'q'))[0] || GIFTS[1];
    const MSGS = [
      ['in', 'Привет! Видела, тебе сегодня легко договориться с людьми', '10:12'],
      ['out', 'Ага, как раз хочу поговорить с начальником', '10:14'],
      ['in', '', '10:15', ['Моя карта дня', 'Колесо Фортуны: всё сдвинется само']],
      ['in', 'Смотри, что мне выпало утром', '10:15'],
      ['out', 'Вечером созвонимся? У нас совместимость сегодня 86%', '10:20'],
    ];
    const frMsgs = MSGS.concat((s.fSent || []).map((t0) => ['out', t0, 'сейчас'])).map((m) => ({ text: m[1], time: m[2], justify: m[0] === 'out' ? 'flex-end' : 'flex-start', radius: m[0] === 'out' ? '20px 20px 6px 20px' : '20px 20px 20px 6px', bg: m[0] === 'out' ? c.accent : c.paper, fg: m[0] === 'out' ? '#ffffff' : c.label, isCard: !!m[3], cardOver: m[3] ? m[3][0] : '', cardTitle: m[3] ? m[3][1] : '', cardBg: 'linear-gradient(140deg,#1E1458,#5B3FD8)' }));
    const INBOX = [
      ['msg', 'Д', 'linear-gradient(140deg,#FF7A2F,#E2550E)', 'Дария', 'Вечером созвонимся?', '10:20', true, () => this.setState({ fScr: 'chat', fWho: 'dariya' })],
      ['msg', 'О', 'linear-gradient(140deg,#F59E0B,#D97706)', 'Оля', 'Отправила тебе свою карту дня', 'вчера', true, () => this.setState({ fScr: 'chat', fWho: 'olya' })],
      ['msg', 'Н', 'linear-gradient(140deg,#10B981,#0E7490)', 'Ника', 'Спасибо за подарок!', '20 окт', false, () => this.setState({ fScr: 'chat', fWho: 'nika' })],
      ['sky', '!', 'linear-gradient(140deg,#EF4444,#F59E0B)', 'Новости NEBO', 'Начался ретроградный Меркурий: что он значит для тебя', 'сегодня', true, () => this.setState({ popup: 'retroNow' })],
      ['nebo', 'N', 'linear-gradient(140deg,#5B5BF7,#4527D6)', 'NEBO', 'Ответ на твой вопрос о работе готов', 'сегодня', false, () => this.setState({ screen: 'askAnswer', popup: null })],
    ];
    const inboxRow = (x0, k) => ({ letter: x0[1], avBg: x0[2], title: x0[3], text: x0[4], time: x0[5], unread: x0[6], go: x0[7], border: k ? '1px solid ' + c.sep : '0', bg: 'none' });
    const frTab = s.fInboxTab || 'msg';
    const QR = (() => { let d0 = ''; let seed = 7; const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }; const fin = (x, y) => (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13); for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) { let on; if (fin(x, y)) { const lx = x > 13 ? x - 14 : x, ly = y > 13 ? y - 14 : y; on = lx === 0 || lx === 6 || ly === 0 || ly === 6 || (lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4); } else on = rnd() > 0.52; if (on) d0 += 'M' + x + ' ' + y + 'h1v1h-1z'; } return d0; })();
    const fr = {
      barTitle: { list: 'Мои люди', profile: frCur0.name, chat: frCur0.name, add: 'Добавить друга', gift: 'Подарок', inbox: 'Сообщения' }[frScr] || 'Мои люди',
      free: frFree,
      isList: frScr === 'list', isProfile: frScr === 'profile', isChat: frScr === 'chat', isAdd: frScr === 'add', isGift: frScr === 'gift', isInbox: frScr === 'inbox',
      listA: frV === 'a', listB: frV === 'b', listC: frV === 'c', profileA: frV === 'a', profileB: frV === 'b', profileC: frV === 'c', chatA: frV === 'a', chatB: frV === 'b', chatC: frV === 'c',
      addA: frV === 'a', addB: frV === 'b', addC: frV === 'c', giftA: frV === 'a', giftB: frV === 'b', giftC: frV === 'c', inboxA: frV === 'a', inboxB: frV === 'b', inboxC: frV === 'c',
      people: FR.map((p0, k) => Object.assign({}, p0, { letter: p0.name[0], blur: frFree && k > 0 ? 'blur(5px)' : 'none', day: p0.day, dayFg: '#B45309', unread: p0.unread > 0, unreadN: String(p0.unread), ring: p0.unread ? 'linear-gradient(140deg,#F59E0B,#EF4444)' : c.sep, border: k ? '1px solid ' + c.sep : '0', open: () => this.setState({ fScr: 'profile', fWho: p0.k }) })),
      cur: Object.assign({}, frCur0, { letter: frCur0.name[0], blur: frFree && frCur0.k !== 'dariya' ? 'blur(5px)' : 'none' }),
      actions: [['Написать', '{{ ic.chat }}', 'Переписка и общие карточки', () => this.setState({ fScr: 'chat' })], ['Подарить', 'gift', 'Premium на месяц, 3 месяца или год', () => this.setState({ fScr: 'gift' })], ['Совместимость', 'people', 'Полный разбор вашей пары', () => this.setState({ screen: 'pair', pairA: 'me', pairB: frCur0.k === 'dariya' ? 'dariya' : 'nika', popup: null })]].map((a0, k) => ({ label: a0[0], sub: a0[2], go: a0[3], icon: a0[1] === 'gift' ? ic.gift : a0[1] === 'people' ? ic.people : ic.chat, border: k ? '1px solid ' + c.sep : '0' })),
      openList: frGo({ fScr: 'list' }), openAdd: () => this.setState({ fScr: 'add' }), openInbox: () => this.setState({ fScr: 'inbox' }), openChat: () => this.setState({ fScr: 'chat' }), openGift: () => this.setState({ fScr: 'gift' }),
      openPair: () => this.setState({ screen: 'pair', pairA: 'me', pairB: 'dariya', popup: null }), openRetro: () => this.setState({ popup: 'retroNow' }),
      msgs: frMsgs, draft: s.fDraft || '', onDraft: (e) => this.setState({ fDraft: e.target.value }),
      send: () => { const t0 = String(this.state.fDraft || '').trim() || 'Как твой день?'; this.setState({ fSent: (this.state.fSent || []).concat([t0]), fDraft: '' }); },
      shares: [['Моя карта дня', ic.sparkle], ['Наша совместимость', ic.people], ['Мой день', ic.sun || ic.sparkle]].map(([label, icon]) => ({ label, icon, go: () => this.setState({ fSent: (this.state.fSent || []).concat(['Отправил: ' + label.toLowerCase()]) }) })),
      quick: ['Как твой день?', 'Посмотрим совместимость?', 'Созвонимся вечером?'].map((label) => ({ label, go: () => this.setState({ fSent: (this.state.fSent || []).concat([label]) }) })),
      copy: () => this.toast('Ссылка скопирована'), addByCode: () => this.setState({ popup: 'frAsk' }),
      channels: [['Telegram', '#229ED9'], ['VK', '#0077FF'], ['WhatsApp', '#25D366']].map(([label, bg]) => ({ label, bg })),
      qr: QR,
      contacts: [['Аня', 'есть в NEBO', 'Добавить', 'linear-gradient(140deg,#EC8F2D,#D9661F)', true], ['Костя', 'есть в NEBO', 'Добавить', 'linear-gradient(140deg,#0EA5E9,#0369A1)', true], ['Лена', 'пока нет в NEBO', 'Позвать', 'linear-gradient(140deg,#84CC16,#4D7C0F)', false], ['Игорь', 'пока нет в NEBO', 'Позвать', 'linear-gradient(140deg,#A855F7,#6D28D9)', false]].map((x0, k) => ({ name: x0[0], letter: x0[0][0], sub: x0[1], btn: x0[2], bg: x0[3], btnBg: x0[4] ? c.accent : c.fill, btnFg: x0[4] ? '#ffffff' : c.label, border: k ? '1px solid ' + c.sep : '0', go: () => this.toast(x0[4] ? 'Заявка отправлена: ' + x0[0] : 'Приглашение отправлено') })),
      gifts: GIFTS.map((g0) => { const on = g0[0] === frGift[0]; return { label: g0[1], sub: g0[2], price: g0[3], ring: on ? 'inset 0 0 0 2px ' + c.accent : 'none', chipBg: on ? c.accent : c.fill, chipFg: on ? '#ffffff' : c.label, pick: () => this.setState({ fGift: g0[0] }) }; }),
      giftPrice: frGift[3], giftLabel: frGift[1],
      buyGift: () => this.setState({ popup: null, screen: 'gift' }),
      inbox: INBOX.filter((x0) => (frV === 'a' ? x0[0] === frTab : frV === 'c' ? x0[0] !== 'sky' : true)).map(inboxRow),
      inboxTabs: [['msg', 'Друзья'], ['sky', 'Новости NEBO'], ['nebo', 'Уведомления']].map(([k, label]) => ({ label, bg: frTab === k ? c.segOn : 'transparent', sh: frTab === k ? '0 1px 4px rgba(11,13,18,.12)' : 'none', go: () => this.setState({ fInboxTab: k }) })),
      inboxGroups: [['Друзья', 'msg'], ['Новости неба', 'sky'], ['От NEBO', 'nebo']].map(([title, k]) => ({ title, rows: INBOX.filter((x0) => x0[0] === k).map(inboxRow) })),
    };
    const np = { open: () => { this.navMode = 'tab'; this.setState({ screen: 'notifPlan', popup: null }); }, rules: ["Не больше двух уведомлений в день, в особые дни три.","Ночью тишина: с 22:00 до 8:00 ничего не приходит.","Если сегодня приложение уже открывали, вечернее не придёт.","Знак зодиака упоминаем редко, примерно раз в пять утр.","Тексты меняются каждый день, без шаблонов и повторов."], groups: [{"title":"Каждый день","sub":"Одно утреннее, во время из настроек. Вечернее только иногда, если вечер заметно отличается от утра.","items":[{"when":"утро, 7:00","title":"Сегодня легко договориться","text":"Важное лучше сказать до обеда. Загляни, что ещё подсказывает небо."},{"when":"утро, 7:00","title":"Спокойный день","text":"Ничего не горит. Хорошо доделать то, что давно откладывалось."},{"when":"вечер, 20:30","title":"Вечер мягче, чем утро","text":"Если днём было колко, сейчас самое время помириться."}]},{"title":"События на небе","sub":"Приходят как новость: что случилось, что это значит для тебя и куда заглянуть в приложении.","items":[{"when":"за 3 дня","title":"Скоро ретроградный Меркурий","text":"С 24 октября на три недели чаще теряются вещи, путаются планы и обижаются на слова. Посмотри, как пройти это спокойно."},{"when":"в первый день","title":"Начался ретроградный Меркурий","text":"Прочитай, что он значит для тебя и для Рыб. Там же подсказки, куда заглянуть."},{"when":"в последний день","title":"Меркурий закончил ретро","text":"Можно снова строить планы, делать крупные покупки и решать важное."},{"when":"в день события","title":"Сегодня полнолуние","text":"Эмоции громче обычного. Береги силы и не решай сгоряча."},{"when":"в день события","title":"Сегодня новолуние","text":"Хороший день, чтобы задумать новое. Загляни в «Хорошие даты»."}]},{"title":"Луна и твои дела","sub":"Только если напоминания в лунных календарях включены. Не чаще одного раза в день.","items":[{"when":"утро","title":"Сегодня хорошо заквасить капусту","text":"И полить сад перед морозами. Сажать лучше 26 октября."},{"when":"накануне","title":"Завтра хороший день для стрижки","text":"Волосы будут дольше держать форму. Записаться можно уже сегодня."}]},{"title":"Если давно не заходишь","sub":"Мягко и редко. Первый день не трогаем. После месяца тишины больше не пишем, пока не вернёшься сам.","items":[{"when":"через 2 дня","title":"Тебе выпала карта Таро на сегодня","text":"Колесо Фортуны: всё сдвинется само. Открой, что это значит для тебя."},{"when":"через 3 дня","title":"Пока тебя не было, Луна перешла в Рыбы","text":"Это заметно по настроению. Посмотри, что это значит для тебя."},{"when":"через неделю","title":"Мы собрали твою неделю","text":"Два хороших дня для разговоров и один для денег."},{"when":"через 2 недели","title":"Давно не виделись","text":"Твой прогноз на ноябрь уже готов. Заглянешь?"},{"when":"через месяц","title":"Мы рядом, когда понадобимся","text":"Это последнее напоминание. Возвращайся, когда захочешь."}]},{"title":"Праздники и люди","sub":"Тёплые поводы: твой день рождения, близкие из «Моих карт» и большие праздники.","items":[{"when":"в твой день рождения","title":"С днём рождения!","text":"Твой год по карте уже открыт. Посмотри, каким он будет."},{"when":"у близкого","title":"У Дарии сегодня день рождения","text":"Хочешь подарить ей Premium или узнать, что ждёт её в новом году?"},{"when":"день из совместимости","title":"С Марком сегодня легко договориться","text":"Если разговор всё откладывается, сегодня хороший момент."},{"when":"31 декабря","title":"С Новым годом!","text":"Твой 2027 по карте готов: главное в каждом месяце."}]},{"title":"Ответы и покупки","sub":"Только по делу.","items":[{"when":"когда готово","title":"Ответ на твой вопрос готов","text":"Почему ты так устаёшь: по твоей карте."},{"when":"за 3 дня","title":"Premium закончится через 3 дня","text":"Всё сохранится. Продлить можно в профиле."}]}] };
    const mvK = s.moonV || '';
    const lc = (x0) => x0.charAt(0).toLowerCase() + x0.slice(1);
    const FERT_PLAIN = { f: 'Этот знак считается плодородным: посаженное хорошо приживается.', m: 'Знак средний по плодородию: сажать можно, но без спешки.', w: 'Знак малоплодородный: посадки лучше отложить, а ухаживать можно.', b: 'Этот знак считается бесплодным: посеянное всходит слабо, зато хорошо полоть и рыхлить.' };
    const badN = evals.filter((e) => e.v[0] === 0);
    const nextGoodFor = (op) => { for (let i = curMoonDay + 1; i < MD.length; i++) { const xi = dayX(i); if (evalOp(op, xi)[0] === 2) return xi.d + ' ' + MGEN[xi.m - 1]; } return ''; };
    const vocMin = (hm) => { const p = String(hm || '0:0').split(':'); return Number(p[0]) * 60 + Number(p[1] || 0); };
    const vocFromM = vocMin(xd.vocFrom), vocToM = xd.vocTo === '00:00' ? 1440 : vocMin(xd.vocTo);
    const firstBad = badN[0];
    const isMoonToday = curMoonDay === todayIdx;
    const moonDayLead = isMoonToday ? 'Сегодня' : (xd.d + ' ' + MGEN[xd.m - 1]);
    const mvHead = goodN.length ? 'Хороший день, чтобы ' + goodN.map((e) => lc(e.op.n)).slice(0, 2).join(' и ') : okN.length ? moonDayLead + ' можно: ' + okN.map((e) => lc(e.op.n)).slice(0, 2).join(', ') : moonDayLead + ' эти дела лучше отложить';
    const mz = {
      on: !!mvK, off: !mvK, a: mvK === 'a', b: mvK === 'b', c: mvK === 'c',
      isGarden: curCat.k === 'garden',
      head: mvHead,
      why: 'Почему так: Луна ' + SIGNS_IN[xd.sign] + ', ' + (xd.waxing ? 'растёт' : 'убывает') + '. ' + (curCat.k === 'garden' ? FERT_PLAIN[FERT[xd.sign]] : (xd.waxing ? 'Растущая Луна помогает начинать и добавлять.' : 'Убывающая Луна помогает убирать лишнее и заканчивать.')),
      yes: goodN.concat(okN).slice(0, 3).map((e) => e.op.n),
      no: badN.slice(0, 3).map((e) => e.op.n),
      sentence: (goodN.concat(okN).length ? moonDayLead + ' ' + (curCat.k === 'garden' ? 'в саду' : 'хорошо') + ': ' + goodN.concat(okN).slice(0, 2).map((e) => lc(e.op.n)).join(' и ') + '.' : moonDayLead + ' эти дела лучше отложить.') + (firstBad ? ' ' + firstBad.op.n + (nextGoodFor(firstBad.op) ? ' лучше перенести на ' + nextGoodFor(firstBad.op) + '.' : ' лучше перенести.') : ''),
      vocOld: !mvK && !!xd.vocFrom && xd.vocShare > 0.05,
      vocA: (mvK === 'a' || mvK === 'b') && !!xd.vocFrom && xd.vocShare > 0.05, vocB: false && !!xd.vocFrom && xd.vocShare > 0.05, vocC: mvK === 'c' && !!xd.vocFrom && xd.vocShare > 0.05,
      vocFrom: xd.vocFrom || '', vocTo: xd.vocTo === '00:00' ? 'полуночи' : (xd.vocTo || ''),
      vocL: (vocFromM / 14.4).toFixed(2) + '%', vocW: ((vocToM - vocFromM) / 14.4).toFixed(2) + '%', nowL: ((10 * 60 + 5) / 14.4).toFixed(2) + '%',
      okBg: dark ? 'rgba(255,255,255,.08)' : 'rgba(22,163,74,.12)',
      vocInfo: () => this.setState({ popup: 'voc' }),
      bookImg: STK.seedling,
      openBook: () => { this.navMode = 'tab'; this.setState({ screen: 'gardenBook', gbPage: 0, popup: null }); },
    };
    // lunar sowing calendar: month grid by day type, the chosen day, best days per crop
    const gbMonObj = availMonths[s.gbPage === 1 && availMonths[1] ? 1 : 0] || { m: curMonNum, label: MNOM[curMonNum - 1], year: mskTodayY };
    const gbMon = gbMonObj.m;
    const gbInfo = monthSlice(gbMon);
    const gbIdx = (_m0, d0) => gbInfo.start + d0 - 1;
    const gbSel = s.gbDay && s.gbDay[0] === gbMon ? Math.min(gbInfo.len, s.gbDay[1]) : (gbMon === curMonNum ? mskTodayD : 1);
    const FERTILE = (x) => FERT[x.sign] === 'f' || FERT[x.sign] === 'm';
    const CROPS = [
      ['Томаты, перец', (x) => x.waxing && FERTILE(x)], ['Огурцы, кабачки', (x) => x.waxing && FERTILE(x) && x.sign !== 9],
      ['Капуста', (x) => x.waxing && FERTILE(x)], ['Зелень и салат', (x) => x.waxing && (FERT[x.sign] === 'f' || x.sign === 2)],
      ['Картофель', (x) => !x.waxing && FERTILE(x)], ['Морковь, свёкла', (x) => !x.waxing && FERTILE(x)],
      ['Лук, чеснок', (x) => !x.waxing && (FERTILE(x) || x.sign === 0)], ['Цветы', (x) => x.waxing && [1, 2, 5, 6].indexOf(x.sign) >= 0],
      ['Комнатные растения', (x) => x.waxing && FERT[x.sign] === 'f'], ['Обрезка деревьев', (x) => !x.waxing && (FERT[x.sign] === 'b' || FERT[x.sign] === 'w')],
      ['Полив', (x) => [3, 7, 11].indexOf(x.sign) >= 0],
    ];
    const gbDayInfo = (x) => {
      if (x.exact) return { type: 0, yes: [], no: ['сажать', 'пересаживать', 'обрезать'], head: x.exact.q === 0 ? 'Новолуние: растения отдыхают' : 'Полнолуние: растения отдыхают' };
      const yes = CROPS.filter((cr) => cr[1](x)).map((cr) => cr[0]);
      const sowing = yes.filter((n0) => n0 !== 'Полив' && n0 !== 'Обрезка деревьев');
      const no = x.waxing ? ['сажать корнеплоды', 'обрезать'] : ['сеять зелень и цветы', 'пересаживать'];
      return { type: sowing.length ? 2 : 1, yes, no, head: sowing.length ? 'Хороший день, чтобы сажать' : 'День для ухода: полив, прополка, рыхление' };
    };
    const GB_BG = [dark ? 'rgba(239,68,68,.24)' : 'rgba(239,68,68,.14)', dark ? 'rgba(245,158,11,.22)' : 'rgba(245,158,11,.16)', dark ? 'rgba(34,197,94,.24)' : 'rgba(34,197,94,.18)'];
    const GB_FG = [dark ? '#FCA5A5' : '#B91C1C', dark ? '#FCD34D' : '#92400E', dark ? '#86EFAC' : '#15803D'];
    const gbFirst = dayX(gbIdx(gbMon, 1)); const gbLen = gbInfo.len;
    const gbCells = [];
    for (let k = 0; k < gbFirst.wd; k++) gbCells.push({ d: '', vis: 'hidden', bg: 'transparent', fg: c.label, fw: '500', ring: 'none', lit: '', tf: '', dark: 'transparent', pick: () => null });
    for (let d0 = 1; d0 <= gbLen; d0++) { const xi = dayX(gbIdx(gbMon, d0)); const inf = gbDayInfo(xi); const on = d0 === gbSel; gbCells.push({ d: String(d0), vis: 'visible', bg: GB_BG[inf.type], fg: GB_FG[inf.type], fw: on ? '800' : '600', ring: on ? 'inset 0 0 0 2px ' + c.accent : 'none', lit: litPath(xi.illum / 100, 8.6), tf: xi.waxing ? 'scale(1,1)' : 'scale(-1,1)', dark: dark ? '#3A3D52' : '#3F4466', pick: () => this.setState({ gbDay: [gbMon, d0] }) }); }
    const gbX = dayX(gbIdx(gbMon, gbSel)); const gbInf = gbDayInfo(gbX);
    const gbRestDays = []; for (let d0 = 1; d0 <= gbLen; d0++) if (dayX(gbIdx(gbMon, d0)).exact) gbRestDays.push(d0 + ' ' + MGEN[gbMon - 1]);
    const gb = {
      months: availMonths.map((mo, k) => ({ label: mo.label, bg: gbMon === mo.m ? c.segOn : 'transparent', sh: gbMon === mo.m ? '0 1px 4px rgba(11,13,18,.12)' : 'none', go: () => this.setState({ gbPage: k }) })),
      cells: gbCells,
      legend: [['Сеять и сажать', 2], ['Уход за растениями', 1], ['Растения отдыхают', 0]].map(([label, k]) => ({ label, bg: GB_BG[k] })),
      dayOver: WDN[gbX.wd] + ', ' + gbSel + ' ' + MGEN[gbMon - 1] + (gbMon === curMonNum && gbSel === mskTodayD ? ' · сегодня' : ''),
      dayHead: gbInf.head,
      hasYes: gbInf.yes.length > 0, yes: gbInf.yes.join(', '),
      hasNo: gbInf.no.length > 0, no: gbInf.no.map((x0, k) => (k ? x0 : x0.charAt(0).toUpperCase() + x0.slice(1))).join(', '),
      dayWhy: 'Луна ' + SIGNS_IN[gbX.sign] + ', ' + (gbX.waxing ? 'растёт: хорошо для всего, что тянется вверх.' : 'убывает: хорошо для корнеплодов и обрезки.'),
      tableSub: MNOM[gbMon - 1] + ' ' + gbInfo.year + ', средняя полоса. Отмечены лучшие дни для посадки и работ.',
      crops: CROPS.map((cr, k) => { const ds = []; for (let d0 = 1; d0 <= gbLen; d0++) { const xi = dayX(gbIdx(gbMon, d0)); if (!xi.exact && cr[1](xi)) ds.push({ d: String(d0), bg: GB_BG[2], fg: GB_FG[2] }); } return { n: cr[0], days: ds, none: !ds.length, border: k ? '1px solid ' + c.sep : '0' }; }),
      rest: gbRestDays.join(', ') || 'нет',
      howOpen: !!s.gbHow, howTf: s.gbHow ? 'rotate(180deg)' : 'none', howToggle: () => this.setState({ gbHow: !this.state.gbHow }),
      rules: [['Растущая Луна', 'Для всего, что тянется вверх: томаты, огурцы, капуста, зелень, цветы.'], ['Убывающая Луна', 'Для того, что растёт вниз: картофель, морковь, свёкла, лук, чеснок. И для обрезки.'], ['Новолуние и полнолуние', 'Растения отдыхают: ничего не сажают и не обрезают.'], ['Знак, в котором Луна', 'Рак, Скорпион и Рыбы самые плодородные, Телец, Весы и Козерог хорошие. В Овне, Льве и Водолее лучше полоть и рыхлить.']].map(([t0, x0]) => ({ t: t0, x: x0 })),
    };
    const moonV = {
      img: PL.moon, shadow: darkPath(xd.illum / 100, 44.5), tf: xd.waxing ? 'scale(1,1)' : 'scale(-1,1)', shadowFill: dark ? 'rgba(18,20,34,.82)' : 'rgba(196,202,220,.9)', glow: dark ? 'radial-gradient(circle, rgba(150,170,255,.22), rgba(150,170,255,0) 64%)' : 'radial-gradient(circle, rgba(255,214,150,.42), rgba(255,214,150,0) 64%)',
      date: WDN[xd.wd] + ', ' + xd.d + ' ' + MGEN[xd.m - 1], phaseName: phaseName(xd.phase), illum: xd.illum + '%',
      signLine: 'Луна ' + SIGNS_IN[xd.tr ? xd.signStart : xd.sign] + (xd.tr ? ', с ' + xd.tr + ' ' + SIGNS_IN[xd.trSign] : ''), lunarDay: xd.lunarDay + ' лунный день' + (xd.mercRetro ? ' · Меркурий идёт назад' : ''),
      hasVoc: !!xd.vocFrom && xd.vocShare > 0.05, voc: 'Луна без курса с ' + xd.vocFrom + ' до ' + (xd.vocTo === '00:00' ? 'полуночи' : xd.vocTo) + ': новое лучше начинать вне этого времени',
      days: MD.slice(stripFrom, stripFrom + 15).map((row, k) => { const i = stripFrom + k; const xi = dayX(i); const on = i === curMoonDay; const today = i === todayIdx; return { wd: today ? 'сег' : WDS[xi.wd], d: String(xi.d), lit: litPath(xi.illum / 100, 8.6), tf: xi.waxing ? 'scale(1,1)' : 'scale(-1,1)', dark: dark ? '#3A3D52' : '#3F4466', litFill: '#F6F7FB', ring: dark ? 'rgba(255,255,255,.25)' : 'rgba(11,13,18,.18)', bg: on ? c.accent : (today ? c.accentSoft : c.paper), fg: on ? '#ffffff' : c.label, pick: () => this.setState({ moonDay: i, moonMon: xi.m, moonOp: '' }) }; }),
      cats: MCAT.map((ct) => { const on = ct.k === curCat.k; return { name: ct.name, stk: ct.stk, bg: on ? c.accentSoft : c.paper, ring: on ? 'inset 0 0 0 2px ' + c.accent : 'none', spin: on ? 'nbCoinSel 5s ease-in-out infinite' : '', tf: on ? 'scale(1.08) rotate(-4deg)' : 'none', tag: ct.free ? 'весь месяц' : ((s.account === 'plus') ? 'Premium' : 'сегодня'), notifOn: !!s.moonNotif[ct.k], tagFg: ct.free ? c.green : c.label3, pick: () => this.setState({ moonCat: ct.k, moonOp: '', moonAll: false }) }; }),
      todayOver: (curMoonDay === todayIdx ? 'Сегодня, ' : '') + xd.d + ' ' + MGEN[xd.m - 1] + ' · ' + curCat.name,
      headline: goodN.length ? 'Хороший день: ' + goodN[0].op.n.toLowerCase() + (goodN.length > 1 ? ', и ещё ' + (goodN.length - 1) + ' ' + plDel(goodN.length - 1) : '') : okN.length ? 'Обычный день: ' + (okN.length === 1 ? 'одно дело' : okN.length + ' ' + plDel(okN.length)) + ' можно, остальное подождёт' : moonDayLead + ' лучше ничего не начинать',
      reason: 'Луна ' + SIGNS_IN[xd.sign] + ', ' + phaseName(xd.phase).toLowerCase() + (curCat.k === 'garden' ? ', ' + FERT_TX[FERT[xd.sign]] : '') + '.',
      isHealth: curCat.k === 'health', diet: DIET[xd.sign % 4][0], dietFood: DIET[xd.sign % 4][1], zone: ZONES[xd.sign],
      moreOps: evals.length > 4, moreLabel: s.moonAll ? 'Свернуть' : 'Ещё ' + (evals.length - 4) + ' ' + plDel(evals.length - 4), toggleOps: () => this.setState({ moonAll: !s.moonAll }),
      ops: evals.slice(0, s.moonAll ? 99 : 4).map((e, k) => ({ name: e.op.n, sub: e.op.p, why: e.v[1], pill: VL[e.v[0]], pillBg: VBG[e.v[0]], pillFg: VFG[e.v[0]], border: k ? '1px solid ' + c.sep : '0', pick: () => this.setState({ moonOp: e.op.id, moonMon: xd.m }) })),
      monthTitle: MNOM[curMoonMon - 1] + ' ' + curMonInfo.year, months: availMonths.map((mo) => ({ label: mo.label, bg: curMoonMon === mo.m ? c.segOn : 'transparent', sh: curMoonMon === mo.m ? '0 1px 4px rgba(11,13,18,.12)' : 'none', pick: () => this.setState({ moonMon: mo.m, moonOp: '' }) })),
      opChips: opsMon.map((o, k) => { const on = o.id === selOp.id; return { label: o.n, on, fw: on ? '700' : '500', border: k ? '1px solid ' + c.sep : '0', bg: on ? c.accent : c.page, fg: on ? '#ffffff' : c.label, pick: () => this.setState({ moonOp: o.id, moonOpOpen: false }) }; }),
      opName: selOp.n, opOpen: s.moonOpOpen, opTf: s.moonOpOpen ? 'rotate(180deg)' : 'none', opToggle: () => this.setState({ moonOpOpen: !s.moonOpOpen }),
      opNotifLabel: s.opNotif[selOp.id] ? 'Напомним накануне хороших дней' : 'Напоминать о хороших днях для этого', opNotifFg: s.opNotif[selOp.id] ? c.green : c.accent, opNotifToggle: () => { const on0 = !s.opNotif[selOp.id]; this.setState({ opNotif: Object.assign({}, s.opNotif, { [selOp.id]: on0 }) }); this.toast(on0 ? 'Напомним накануне: ' + selOp.n.toLowerCase() : 'Напоминание выключено'); },
      notifText: ({ garden: 'что сегодня полить, посадить или собрать', beauty: 'когда лучше стричься и краситься', health: 'питание дня и что поберечь', deals: 'хорошие дни для договоров и покупок', home: 'уборка, стирка, ремонт' })[curCat.k], notifTrack: s.moonNotif[curCat.k] ? c.accent : (dark ? 'rgba(120,120,128,.36)' : 'rgba(120,120,128,.24)'), notifKnob: s.moonNotif[curCat.k] ? '20px' : '2px', notifToggle: () => { const on0 = !s.moonNotif[curCat.k]; this.setState({ moonNotif: Object.assign({}, s.moonNotif, { [curCat.k]: on0 }) }); this.toast(on0 ? ({ garden: 'Утром: «Сегодня хороший день полить сад»', beauty: 'Утром: «Сегодня удачный день для стрижки»', health: 'Утром: «Сегодня хорошо есть полезные жиры: масло, орехи, авокадо»', deals: 'Утром: «Сегодня хорошо подписывать»', home: 'Утром: «Сегодня хорошо для уборки»' })[curCat.k] : 'Напоминания выключены'); },
      cells: mcells, locked: moonLocked, gridFilter: moonLocked ? 'blur(5px)' : 'none', unlock: () => this.setState({ popup: 'moonLock' }),
      legendGood: VBG[2], legendBad: VBG[0],
      method: curCat.k === 'garden' ? 'Посевной календарь средней полосы: четыре уровня плодородия знаков, фаза Луны, новолуние и полнолуние. Сроки работ под регион.' : curCat.k === 'deals' ? 'Фаза Луны, Луна без курса, полнолуние, затмения и обратный Меркурий. Время московское.' : 'Правила по фазе и знаку Луны из классических лунных календарей. Время московское.',
      region: s.region === 'mo' ? 'Подмосковье' : 'Северо-Запад', isGarden: curCat.k === 'garden', openRegion: () => this.setState({ popup: 'region' }),
    };

    // chrome
    const acc = s.account;
    const CHIP_TX = { en: { me: 'Mikhail', guestLong: 'Guest · not signed in', plusLong: 'Premium until November 21', freeLong: 'Free', guestAria: 'Account: guest. Sign in', plusAria: 'Account: Mikhail, Premium', freeAria: 'Account: Mikhail, free' }, es: { me: 'Mijaíl', guestLong: 'Invitado · sin cuenta', plusLong: 'Premium hasta el 21 de noviembre', freeLong: 'Gratis', guestAria: 'Cuenta: invitado. Entrar', plusAria: 'Cuenta: Mijaíl, Premium', freeAria: 'Cuenta: Mijaíl, gratis' } }[L];
    const chip = acc === 'guest'
      ? { isGuest: true, notGuest: false, letter: '', name: t.guest, fullName: t.guest, status: t.signIn, statusLong: CHIP_TX ? CHIP_TX.guestLong : 'Гость · без входа', avatarBg: sky ? 'rgba(255,255,255,.28)' : c.fill, avatarFg: sky ? '#ffffff' : c.label2, badgeBg: ctaTheme.cta, badgeFg: ctaTheme.fg, aria: CHIP_TX ? CHIP_TX.guestAria : 'Аккаунт: гость. Войти' }
      : acc === 'plus'
        ? { isGuest: false, notGuest: true, letter: CHIP_TX ? 'M' : 'М', name: CHIP_TX ? CHIP_TX.me : 'Михаил', fullName: CHIP_TX ? CHIP_TX.me : 'Михаил', status: 'Premium', statusLong: CHIP_TX ? CHIP_TX.plusLong : 'Premium до 21 ноября', avatarBg: 'linear-gradient(140deg,#5B5BF7,#4527D6)', avatarFg: '#ffffff', badgeBg: 'linear-gradient(90deg,#FFE29A,#F5B94A)', badgeFg: '#4A2C00', aria: CHIP_TX ? CHIP_TX.plusAria : 'Аккаунт: Михаил, Premium' }
        : { isGuest: false, notGuest: true, letter: CHIP_TX ? 'M' : 'М', name: CHIP_TX ? CHIP_TX.me : 'Михаил', fullName: CHIP_TX ? CHIP_TX.me : 'Михаил', status: 'Free', statusLong: CHIP_TX ? CHIP_TX.freeLong : 'Без Premium', avatarBg: 'linear-gradient(140deg,#5B5BF7,#4527D6)', avatarFg: '#ffffff', badgeBg: sky ? 'rgba(255,255,255,.28)' : c.fill, badgeFg: sky ? '#ffffff' : c.label2, aria: CHIP_TX ? CHIP_TX.freeAria : 'Аккаунт: Михаил, без Premium' };
    if (testPerson==='dariya' && !chip.isGuest) Object.assign(chip,{name:'Дария',fullName:'Дария',letter:'Д',aria:'Аккаунт: Дария, '+chip.status});
    const AVA_SETS = { cats: ["/canvas-assets/43224fe7d50baf25a50e92f4b5bc1f19.webp","/canvas-assets/c124aee6ae8324363a520e85fea2ad7c.webp","/canvas-assets/7cf5a14b091536f150b083ee331de0a8.webp","/canvas-assets/536daa49a5f48a891d51ac556ac0108e.webp","/canvas-assets/000d03a30ecd3c74c473e32bbb578331.webp","/canvas-assets/8c978a78dd77e4f48f063c6f58b60634.webp","/canvas-assets/0ca76138cac396d873dbf544c1784182.webp","/canvas-assets/37da988b1c7e47ac8bdd062aad3accdd.webp","/canvas-assets/0a83adb162a9e56298c78ecab8ebde07.webp","/canvas-assets/c0060022b83f0064ebc0cba0db425bec.webp","/canvas-assets/034ffac0e0189d830617b9b3026c92bc.webp","/canvas-assets/73858b6d5a5f5cf6bf015446876709f3.webp","/canvas-assets/4685971d52979a586527b0ea653f9104.webp","/canvas-assets/9aa9c66878fce94e17e51efa29494829.webp","/canvas-assets/c03c37853116e8de0f435eb0e1bc1179.webp","/canvas-assets/6dfd5e178c9c7cb9664fd82476a6d119.webp","/canvas-assets/dd04a96b41d97d4edffcec7b4f109d6b.webp","/canvas-assets/3c2be1e1d980a3360510963aaabcf3c2.webp","/canvas-assets/7895676120e949661a0d272c9bc204f1.webp","/canvas-assets/831e7902f73e44f4de77481de07d4949.webp","/canvas-assets/c85fb5928c4578fd2822832a9acaf6b7.webp","/canvas-assets/54e6881ce25da3a4d3833c211a5e386f.webp","/canvas-assets/ad2c621d82c8de7dcffb73c8611ee769.webp","/canvas-assets/6262311965a463ed720052897ca2ffee.webp","/canvas-assets/707412a34dcffaec20f5bc520e54eb8c.webp","/canvas-assets/f40b53e594eadee0842601f3fc3fdfcb.webp","/canvas-assets/eb8665509610f73cca490b2ef1f808ce.webp","/canvas-assets/c6a65497dcad45711626ac732a5f3382.webp","/canvas-assets/39ed7c86f9941d08fa6fbbc8866fd601.webp","/canvas-assets/47b735bd396b8c118ef618d41733de41.webp","/canvas-assets/7b039f7fe7ebc8e2610ea49c009a53e9.webp","/canvas-assets/caf511f8423f13cf78836beaa2406ac9.webp","/canvas-assets/1012abfebc99ecda58089fbf914cb251.webp","/canvas-assets/f998e55f44e6f6f0b685fdef8415efe5.webp","/canvas-assets/930b48cfacef8b17d1919f491b2bd327.webp"], zveri: ["/canvas-assets/9bf48f320ef44dd52f600e92442d2090.webp","/canvas-assets/3656c6cdbb19cfbae7e2aebdc27dbf73.webp","/canvas-assets/5255355c63b339b1398a9ce476d1e5f4.webp","/canvas-assets/a6c7d2b5eebb368d263732f62972f51d.webp","/canvas-assets/da1c55c8d8de8efa9d236755f30316f0.webp","/canvas-assets/4155d822aa786ce91d4b07d869e33cb6.webp","/canvas-assets/d16fba2ef5a69c5f5d1d5f0feca1ee8e.webp","/canvas-assets/dcdf1b58aa8a565033bdc30d8ec69499.webp","/canvas-assets/2e6f2a25de2f738c408dca7037e61396.webp","/canvas-assets/e12dc4ad212a04821c4da1a7e8bf038d.webp","/canvas-assets/4bc717ba251df4e2c64a5185496cc337.webp","/canvas-assets/c7d8fa9135a27319ea67935952fcff58.webp","/canvas-assets/431a70e34025878d566fade2045fbba9.webp","/canvas-assets/07976a8ad814b7130e9c1c081d39d8b8.webp","/canvas-assets/03d9e1dfa8f2dce9e2dd8877b4be1bf6.webp","/canvas-assets/013b6cdec6e3f9baefe553430392c7ce.webp","/canvas-assets/05736d3ab587c8312dec2f7797d1caa4.webp","/canvas-assets/b3d48f9401692f832faac6c8e4902c89.webp","/canvas-assets/fc415fb7df5a47fa5e1ab3974db69344.webp","/canvas-assets/27b66c178776e0bdf01c958e4c8d0bef.webp"] };
    const AVATARS = AVA_SETS.cats.concat(AVA_SETS.zveri);
    const AVA_FROM = { cats: 0, zveri: AVA_SETS.cats.length };
    const AVBG = ["#DCE8FF","#D7F2E4","#FFE6C4","#E4DCFF","#FFF1B3","#CBEDF7","#E8EBF1","#1F2A5C"];
    const avaIdx = acc === 'guest' ? 0 : Number(s.ava) || 0;
    const avaBg = AVBG[Number(s.avaBg) || 0] || AVBG[0];
    const avaPhoto = acc !== 'guest' && !!s.avaCustom;
    const CAT_FIT = 'width: 80%; height: 80%; object-fit: contain; object-position: 50% 60%';
    const PHOTO_FIT = 'width: 100%; height: 100%; object-fit: cover';
    Object.assign(chip, { hasAva: avaPhoto || avaIdx > 0, letterOn: chip.notGuest && !(avaPhoto || avaIdx > 0), ava: avaPhoto ? s.avaCustom : avaIdx > 0 ? AVATARS[avaIdx - 1] : '', avaFit: avaPhoto ? PHOTO_FIT : CAT_FIT });
    if (avaIdx > 0 && !avaPhoto) chip.avatarBg = avaBg;
    const avatarSign=acc==='guest'?signIdx:(testPerson==='dariya'?4:11);
    const avatarElement=['fire','earth','air','water'][avatarSign%4];
    const waterProfile=avatarElement==='water'||avatarElement==='air';
    const avatarPalette={water:[5,0,1,6],fire:[2,4,3,1],air:[0,3,6,5],earth:[1,2,6,4]}[avatarElement]||[0,1,2,3];
    const avatarPool=waterProfile?[46,55,14,44,8,43,9,41,16,50,19,35]:[37,38,47,6,49,31,36,20,53,28,18,52];
    const avatarNames=localText(
      ['тюлень','выдра','рэгдолл','кролик','белая кошка','панда','чёрно-белый кот','сова','серый кот','коала','полосатый кот','пушистый кот','шпиц','лиса','ретривер','рыжий кот','красная панда','рыжий котёнок','корги','бело-рыжий кот','медведь','песочный котёнок','черепаховая кошка','бурундук'],
      ['seal','otter','ragdoll','rabbit','white cat','panda','tuxedo cat','owl','grey cat','koala','tabby','fluffy cat','spitz','fox','retriever','ginger cat','red panda','ginger kitten','corgi','ginger and white cat','bear','sand-coloured kitten','tortoiseshell cat','chipmunk'],
      ['foca','nutria','ragdoll','conejo','gato blanco','panda','gato bicolor','lechuza','gato gris','koala','gato atigrado','gato de pelo largo','pomerania','zorro','retriever','gato naranja','panda rojo','gatito naranja','corgi','gato naranja y blanco','oso','gatito color arena','gata carey','ardilla']);
    const MATCHES=avatarPool.map((id,i)=>{
      const name=avatarNames[i+(waterProfile?0:12)];
      const caption={water:localText('водная палитра','water palette','paleta de agua'),fire:localText('солнечная палитра','sun palette','paleta solar'),air:localText('воздушная палитра','air palette','paleta de aire'),earth:localText('природная палитра','earth palette','paleta de tierra')}[avatarElement];

      return [id,avatarPalette[i%avatarPalette.length],name[0].toUpperCase()+name.slice(1)+(caption?' · '+caption:'')];
    });
    const ava = {
      open: () => (acc === 'guest' ? this.setState({ popup: 'signin' }) : this.setState({ popup: 'avaPick' })),
      img: avaPhoto ? s.avaCustom : avaIdx > 0 ? AVATARS[avaIdx - 1] : AVATARS[0], bg: avaPhoto ? c.fill : avaBg, fit: avaPhoto ? PHOTO_FIT : CAT_FIT, catFit: CAT_FIT, photoOn: avaPhoto, photoRing: avaPhoto ? '0 0 0 3px ' + c.accent : 'none',
      atHome: !AVA_SETS[s.avaCat], inCat: !!AVA_SETS[s.avaCat], catTitle: { cats: 'Коты', zveri: 'Звери' }[s.avaCat] || '',
      home: () => this.setState({ avaCat: '' }),
      match: () => {
        const n = s.avaTries || 0;
        const pk = MATCHES[n % MATCHES.length];
        this.setState({ ava: pk[0], avaBg: pk[1], avaCustom: '', avaCat: '', avaWhy: true, avaTries: n + 1 });
      },
      why: !!s.avaWhy && !avaPhoto && (s.avaTries || 0) > 0,
      whyText: (MATCHES[((s.avaTries || 1) - 1)%MATCHES.length] || MATCHES[0])[2],
      canMatch:true,matchLabel:localText('Подобрать по моей карте','Match my chart','Elegir según mi carta'),
      matchBg:CTA_ALL.gold[0],matchFg:CTA_ALL.gold[2],
      cats: [['cats', 'Коты', AVATARS[4]], ['zveri', 'Звери', AVA_SETS.zveri[0]], ['predmety', 'Предметы', ''], ['priroda', 'Природа', '']].map(([k, label, img]) => ({ label, img, hasImg: !!img, noImg: !img, bg: img ? avaBg : c.fill, op: img ? 1 : 0.55, cursor: img ? 'pointer' : 'default', go: () => (img ? this.setState({ avaCat: k }) : this.toast('Этот раздел скоро появится')) })),
      upload: (e) => { const file = e && e.target && e.target.files && e.target.files[0]; if (!file) return; const rd = new FileReader(); rd.onload = () => this.setState({ avaCustom: String(rd.result) }); rd.readAsDataURL(file); },
      list: (AVA_SETS[s.avaCat] || []).map((src, k) => { const i = AVA_FROM[s.avaCat] + k; return { src, bg: avaBg, ring: !avaPhoto && avaIdx === i + 1 ? '0 0 0 3px ' + c.accent : 'none', go: () => this.setState({ ava: i + 1, avaCustom: '' }) }; }),
      colors: AVBG.map((col, i) => ({ col, ring: (Number(s.avaBg) || 0) === i ? '0 0 0 3px ' + c.accent : 'inset 0 0 0 1px rgba(0,0,0,.08)', go: () => this.setState({ avaBg: i, ava: avaIdx || 1, avaCustom: '' }) })),
    };
    const inner = ['friends', 'notifPlan', 'gardenBook', 'person', 'profile', 'plus', 'chapter', 'pairResult', 'moon', 'tarotDeck', 'tarotRead', 'runeDeck', 'runeRead', 'askAnswer', 'guide', 'year', 'player', 'story', 'test', 'testResult', 'tests', 'breath', 'bubbles', 'notifSettings', 'myCharts', 'purchases', 'support', 'shop', 'gift'].indexOf(scr) >= 0;
    const onDark = sky || scr === 'plus' || scr === 'tarotDeck' || scr === 'runeDeck' || scr === 'player' || scr === 'breath';
    const bar = {
      brand: !inner, back: inner, chip: !inner, bell: !inner && scr === 'today', centerTitle: inner && scr !== 'plus', isAstroBar: scr === 'askAnswer', astroAvatar: '/assets/nebo-astrologer-avatar.webp', openAstroProfile: () => this.setState({ astroProfileOpen: true }), title: { person: 'Совместимость', pairResult: 'Совместимость', profile: localText('Настройки', 'Settings', 'Ajustes'), chapter: who.storyTitle, plus: '', moon: 'Лунный календарь', gardenBook: 'Посадочный календарь', notifPlan: 'Что и когда приходит', friends: 'Мои люди', tarot: 'Расклад таро', tarotDeck: 'Расклад таро', tarotRead: (s.tarotSample || !this.resolvedTarotSpread) ? 'Пример расклада' : 'Твой расклад', runeDeck: 'Мешочек рун', runeRead: (s.runeSample || !this.resolvedRuneSpread) ? 'Пример расклада' : 'Расклад рун', askAnswer: 'Астролог NEBO', guide: 'Справочник', year: 'Год вперёд', player: 'Звуки для сна', story: 'Рассказы', test: 'Тест', testResult: 'Результат теста', tests: 'Тесты', breath: 'Дыхание', bubbles: 'Пузыри', notifSettings: 'Уведомления', myCharts: 'Мои карты', purchases: 'Покупки', support: 'Поддержка', shop: 'Магазин', gift: 'Подарить Premium' }[scr] || '',
      fg: onDark ? '#ffffff' : c.label,
      glass: onDark ? 'rgba(255,255,255,0.18)' : (dark ? 'rgba(34,36,46,0.72)' : 'rgba(255,255,255,0.74)'),
      glassBorder: onDark ? 'rgba(255,255,255,0.34)' : (dark ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.92)'),
      shadow: onDark ? 'inset 0 1px 0 rgba(255,255,255,.32), 0 8px 22px rgba(6,10,28,.24)' : (dark ? '0 8px 24px rgba(0,0,0,.36), inset 0 1px 0 rgba(255,255,255,.12)' : '0 8px 22px rgba(15,20,42,.10), inset 0 1px 0 rgba(255,255,255,.95)'),
      dotRing: onDark ? 'rgba(80,130,240,.6)' : c.paper, fade: scr === 'plus' || scr === 'tarotDeck' || scr === 'runeDeck' || scr === 'player' || scr === 'breath' ? 'transparent' : (sky ? c.barFadeSky : c.barFade),
      barBg: 'transparent',
      barBorder: 'none',
      barShadow: 'none',
      barBlur: 'none',
    };

    const FR_NOTIF = [['days', 'Хорошие дни вместе', 'Например: «У Дарии сегодня тёплый день, хороший повод позвать её гулять»'], ['bday', 'День рождения', 'Напомним накануне и подскажем подарок'], ['msg', 'Новые сообщения', 'Когда она напишет тебе']];
    fr.notifs = FR_NOTIF.map((n0, k) => { const key = (s.fWho || 'dariya') + ':' + n0[0]; const on = (s.frNotif || {})[key] !== undefined ? (s.frNotif || {})[key] : k < 2; return { label: n0[1], sub: n0[2], track: on ? c.green : c.fill, knob: on ? '20px' : '2px', border: k ? '1px solid ' + c.sep : '0', toggle: () => this.setState({ frNotif: Object.assign({}, this.state.frNotif || {}, { [key]: !on }) }) }; });
    if (scr === 'friends') bar.title = fr.barTitle;
    fr.headAvatar = scr === 'friends' && (s.fScr === 'chat' || s.fScr === 'profile');
    const largeTitles = { signs: s.signsMode === 'cn' ? ['Гороскоп по году рождения', 'Китайский гороскоп'] : ['Гороскоп на сегодня', 'Зодиакальный гороскоп'], mine: s.seg === 'tarot' ? ['Расклады на любой вопрос', 'Таро'] : s.seg === 'runes' ? ['Руна дня и расклады', 'Руны'] : s.seg === 'matrix' ? [who.over, 'Матрица судьбы'] : s.seg === 'numbers' ? [who.over, 'Квадрат Пифагора'] : [who.over, 'Натальная карта'], people: ['Любые двое: пара, друзья, коллеги', 'Совместимость'], pair: ['Любые два человека', 'Совместимость'], rest: [HOME28 ? 'Звуки, рассказы и дыхание' : 'Звуки, рассказы, тесты', 'Отдых'] };
    const lt = largeTitles[scr];
    const HEAD_K = scr === 'mine' ? (s.seg === 'matrix' ? 'matrix' : s.seg === 'numbers' ? 'numbers' : s.seg === 'tarot' ? 'tarot' : s.seg === 'runes' ? 'runes' : 'natal') : 'other';
    const HEAD_STYLE = ["'Cormorant Garamond', Georgia, serif", '22px', '700', '0.1em'];
    const HEAD_GLYPH = {"natal":"M46 2.6a4.4 4.4 0 1 1 0 8.8a4.4 4.4 0 1 1 0-8.8zM46 4.6a2.4 2.4 0 1 0 0 4.8a2.4 2.4 0 1 0 0-4.8zM46 6.1a.9.9 0 1 1 0 1.8a.9.9 0 1 1 0-1.8z","matrix":"M42.4 3.4h7.2v7.2h-7.2zM46 1.9l5.1 5.1-5.1 5.1-5.1-5.1z","numbers":"M42.6 2.5h2.2v2.2h-2.2zM46 2.5h2.2v2.2h-2.2zM49.4 2.5h2.2v2.2h-2.2zM42.6 5.9h2.2v2.2h-2.2zM46 5.9h2.2v2.2h-2.2zM49.4 5.9h2.2v2.2h-2.2zM42.6 9.3h2.2v2.2h-2.2zM46 9.3h2.2v2.2h-2.2zM49.4 9.3h2.2v2.2h-2.2z","runes":"M46 12V2M46 7L42.6 3.2M46 7l3.4-3.8","tarot":"M42.6 1.5h6.8v11h-6.8zM43.8 2.7v8.6h4.4V2.7zM46 4.6l.7 1.7 1.7.7-1.7.7-.7 1.7-.7-1.7-1.7-.7 1.7-.7z","star":"M46 1.8l1.5 3.7 3.7 1.5-3.7 1.5L46 12.2l-1.5-3.7L40.8 7l3.7-1.5z"};
    const head = { sheen: 'linear-gradient(100deg, ' + c.label + ' 0%, ' + c.label + ' 38%, ' + (dark || sky ? '#FFFFFF' : '#B9BEC9') + ' 46%, ' + (dark || sky ? '#C9CEDA' : '#F4F5F8') + ' 50%, ' + (dark || sky ? '#FFFFFF' : '#9AA0AE') + ' 54%, ' + c.label + ' 62%, ' + c.label + ' 100%)', sheenAnim: 'nbSheen_' + HEAD_K + ' 2.6s cubic-bezier(.4,0,.2,1) .15s both', font: HEAD_STYLE[0], size: HEAD_STYLE[1], fw: HEAD_STYLE[2], ls: HEAD_STYLE[3], glyph: HEAD_GLYPH[HEAD_K] || HEAD_GLYPH.star, rune: false, plain: true, gfill: HEAD_K === 'runes' ? 'none' : (sky ? 'rgba(255,255,255,.8)' : c.label3), gsw: HEAD_K === 'runes' ? '1.2' : '0', large: !!lt, over: lt ? lt[0] : '', title: lt ? lt[1] : '', word: sky ? 'linear-gradient(135deg,#FFFFFF 0%,#E3EBFF 100%)' : (dark ? 'linear-gradient(135deg,#ECE6FF 0%,#A99BFF 100%)' : 'linear-gradient(135deg,#2B1C86 0%,#6C4FE6 100%)'), orn: sky ? 'rgba(255,255,255,.8)' : c.label3 };
    const back = () => (scr === 'friends' && s.fScr !== 'list') ? this.setState({ fScr: 'list' }) : (this.navMode = 'back') && this.setState({ screen: scr === 'notifPlan' ? 'notifSettings' : scr === 'gardenBook' ? 'moon' : scr === 'gift' ? 'shop' : (['notifSettings', 'myCharts', 'purchases', 'support', 'shop'].indexOf(scr) >= 0) ? 'profile' : (['player', 'story', 'test', 'testResult', 'tests', 'breath', 'bubbles'].indexOf(scr) >= 0) ? 'rest' : scr === 'person' ? 'people' : (['chapter', 'tarotDeck', 'tarotRead', 'runeDeck', 'runeRead', 'askAnswer', 'guide', 'year'].indexOf(scr) >= 0) ? 'mine' : scr === 'pairResult' ? 'pair' : 'today', seg: (scr === 'tarotDeck' || scr === 'tarotRead') ? 'tarot' : (scr === 'runeDeck' || scr === 'runeRead') ? 'runes' : (scr === 'askAnswer' || scr === 'guide') ? 'natal' : s.seg, popup: null, tarotProofOpen: false, runeProofOpen: false });
    const ICAL = 'M7 3v3M17 3v3M4 9h16M5.5 5h13A1.5 1.5 0 0 1 20 6.5v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-12A1.5 1.5 0 0 1 5.5 5zM8 13h2M14 13h2M8 16.5h2', IGRID = 'M5 4h4.5A1 1 0 0 1 10.5 5v4.5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM14.5 4H19a1 1 0 0 1 1 1v4.5a1 1 0 0 1-1 1h-4.5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM5 13.5h4.5a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-4.5a1 1 0 0 1 1-1zM14.5 13.5H19a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1h-4.5a1 1 0 0 1-1-1v-4.5a1 1 0 0 1 1-1z';
    const NAVB0 = [['today', 'Сегодня', ic.sun], ['hubAll', 'Всё', IGRID], ['pair', 'Люди', ic.people], ['hubMe', 'Я', ic.person]];
    const NAVC = NAVV ? ({ navN1: [['hubNHome', 'Главная', ic.home], ['hubNAstro', 'Астрология', ic.wheel], ['hubNPeople', HOME28 ? 'Совместимость' : 'Люди', ic.people], ['hubNMore', 'Ещё', IGRID]], navN2: [['hubNHome', 'Главная', ic.home], ['hubNAstro', 'Астрология', ic.wheel], ['hubNPeople', HOME28 ? 'Совместимость' : 'Люди', ic.people], ['hubNMore', 'Ещё', IGRID]], navN3: [['hubNHome', 'Главная', ic.home], ['hubNAstro', 'Астрология', ic.wheel], ['hubNPeople', HOME28 ? 'Совместимость' : 'Люди', ic.people], ['hubNMore', 'Ещё', IGRID]], navN4: [['hubNHome', 'Главная', ic.home], ['hubNAstro', 'Астрология', ic.wheel], ['hubNPeople', HOME28 ? 'Совместимость' : 'Люди', ic.people], ['hubNMore', 'Ещё', IGRID]], navA: [['today', 'Сегодня', ic.sun], ['hubFuture', 'Будущее', ICAL], ['mine', 'Я', ic.wheel], ['pair', 'Люди', ic.people], ['hubSoul', 'Для души', ic.headphones]], navB: NAVB0, navC: [['today', 'Сегодня', ic.sun], ['hubFuture', 'Будущее', ICAL], ['mine', 'Я', ic.wheel], ['pair', 'Люди', ic.people], ['hubGift', 'Подарки', ic.gift]], navT: [['today', 'Время', ic.clock], ['pair', 'Люди', ic.people], ['hubChat', 'Астролог', ic.chat], ['rest', 'Для души', ic.headphones], ['mine', 'Я', ic.person]], navL: [['hubDoor', 'Сегодня', ic.sun], ['pair', 'Люди', ic.people], ['mine', 'Я', ic.person]], navQ1: [['today', 'Сегодня', ic.sun], ['friends', 'Люди', ic.people], ['hubChat', 'Спросить', ic.chat], ['shop', 'Магазин', ic.bag], ['mine', 'Я', ic.person]], navQ2: [['today', 'Гороскоп', ic.sun], ['pair', 'Пары', ic.rings], ['hubChat', 'Астролог', ic.chat], ['mine:tarot', 'Гадания', ic.sparkle], ['mine', 'Я', ic.person]], navQ3: [['today', 'Гороскоп', ic.sun], ['pair', 'Пары', ic.rings], ['mine', 'Ты', ic.person], ['hubChat', 'Астролог', ic.chat]], navQ4: [['today', 'Сегодня', ic.sun], ['mine', 'Моя карта', ic.wheel], ['moon', 'Небо', ic.moon], ['friends', 'Люди', ic.people], ['rest', 'Слушать', ic.headphones]], navQ5: [['today', 'Сегодня', ic.sun], ['mine', 'Моя карта', ic.wheel], ['hubChat', 'Астролог', ic.chat], ['friends', 'Люди', ic.people], ['rest', 'Для души', ic.headphones]], navF1: [['hubFeed', 'Главная', ic.home], ['friends', 'Люди', ic.people], ['pair', 'Совместимость', ic.rings], ['hubMore', 'Ещё', IGRID]], navF2: [['hubFeed', 'Главная', ic.home], ['friends', 'Люди', ic.people], ['pair', 'Совместимость', ic.rings], ['hubMore', 'Ещё', IGRID]], navF3: [['hubFeed', 'Главная', ic.home], ['friends', 'Люди', ic.people], ['pair', 'Совместимость', ic.rings], ['hubMore', 'Ещё', IGRID]], navD: NAVB0, navE: [['today', 'Сегодня', ic.sun], ['hubAll', 'Всё', IGRID], ['hubChat', 'Астролог', ic.chat], ['pair', 'Люди', ic.people], ['hubMe', 'Я', ic.person]] })[NAVV] : null;
    const NAVH0 = NAVV ? (s.navHub === undefined ? (this.props.send ? 'hubChat' : (({ navA: 'hubFuture', navB: 'hubAll', navC: 'hubGift', navE: 'hubChat', navL: 'hubDoor' })[NAVV] || null)) : s.navHub) : null;
    const NAVH = NAVF && !NAVH0 && s.screen === 'today' && (s.period || 'day') === 'day' ? 'hubFeed' : NAVH0;
    const navHas = (x) => !!NAVC && NAVC.some((y) => y[0] === x);
    const navMap = (k) => { if (NEXT) { if (HOME28 && ['pair','pairResult'].includes(s.screen)) return 'hubNPeople'; if (s.screen==='mine' && s.whoOpen) return 'hubNPeople'; if (s.nOrigin) return s.nOrigin; if (['pair','pairResult','friends','people','person'].indexOf(s.screen) >= 0) return 'hubNPeople'; if (['mine','chapter','signs','moon','year','today'].indexOf(s.screen) >= 0) return 'hubNAstro'; return 'hubNMore'; } if (NAVF) { const sc = s.screen; if (['friends', 'person', 'people'].indexOf(sc) >= 0) return 'friends'; if (['pair', 'pairResult'].indexOf(sc) >= 0) return 'pair'; return 'hubMore'; } if (NAVQ) { const sc = s.screen, sg = s.seg; const AL = { signs: ['today'], moon: ['today'], year: ['today'], error: ['today'], person: ['friends', 'pair'], people: ['friends', 'pair'], pairResult: ['pair', 'friends'], friends: ['pair'], pair: ['friends'], tests: ['rest'], test: ['rest'], testResult: ['rest'], breath: ['rest'], bubbles: ['rest'], player: ['rest'], story: ['rest'], rest: ['today'], tarotDeck: ['mine:tarot', 'mine'], tarotRead: ['mine:tarot', 'mine'], runeRead: ['mine:tarot', 'mine'], chapter: ['mine'], guide: ['mine'], askAnswer: ['mine'], shop: ['mine'], gift: ['shop', 'mine'], plus: ['shop', 'mine'], purchases: ['mine'], profile: ['mine'], notifSettings: ['mine'], support: ['mine'], myCharts: ['mine'] }; const cand = [].concat(sc === 'mine' && (sg === 'tarot' || sg === 'runes') ? ['mine:tarot'] : [], [sc], AL[sc] || [], ['today']); return cand.find((x) => navHas(x)) || 'today'; } if (NAVNEW) { let r = k; if (k === 'year' || k === 'signs' || k === 'moon') r = 'today'; else if (['tests', 'test', 'breath', 'player', 'story'].indexOf(k) >= 0) r = 'rest'; else if (['friends', 'person', 'people'].indexOf(k) >= 0) r = 'pair'; else if (['profile', 'purchases', 'notifSettings', 'support', 'myCharts', 'gift', 'shop', 'plus'].indexOf(k) >= 0) r = 'mine'; return navHas(r) ? r : (navHas('hubDoor') ? 'hubDoor' : r); } if (NAVC && k === 'today' && s.period && s.period !== 'day') return navHas('hubFuture') ? 'hubFuture' : 'hubAll'; if (!NAVC || navHas(k) && !(k === 'mine' && (s.seg === 'tarot' || s.seg === 'runes'))) return k; if (k === 'mine') return (s.seg === 'tarot' || s.seg === 'runes') ? (navHas('hubSoul') ? 'hubSoul' : 'hubAll') : (navHas('hubMe') ? 'hubMe' : 'hubAll'); if (['signs', 'moon', 'year'].indexOf(k) >= 0) return navHas('hubFuture') ? 'hubFuture' : 'hubAll'; if (['rest', 'tests', 'test', 'breath', 'player', 'story'].indexOf(k) >= 0) return navHas('hubSoul') ? 'hubSoul' : 'hubAll'; if (['profile', 'purchases', 'notifSettings', 'support', 'myCharts'].indexOf(k) >= 0) return navHas('hubMe') ? 'hubMe' : k; if (['gift', 'shop', 'plus'].indexOf(k) >= 0) return navHas('hubGift') ? 'hubGift' : (navHas('hubMe') ? 'hubMe' : k); if (k === 'friends' || k === 'person' || k === 'people') return 'pair'; return k; };
    const tabIcons = NAVC ? NAVC.map((x) => x[2]) : [ic.sun, ic.star, ic.wheel, ic.people, ic.headphones];
    const tabKeys = NAVC ? NAVC.map((x) => x[0]) : ['today', 'signs', 'mine', 'pair', 'rest'];
    const tabTracks = HOME28 && NEXT && NAVC?.length === 4 ? [1,1.02,1.26,.72] : NAVC ? NAVC.map(()=>1) : [1,.84,1.08,1.42,.86];
    const tabCols = tabTracks.map(width=>'minmax(0,'+width+'fr)').join(' ');
    const activeTab0 = scr === 'error' ? 'today' : (['player', 'story', 'test', 'testResult', 'tests', 'breath', 'bubbles'].indexOf(scr) >= 0) ? 'rest' : scr === 'moon' ? 'today' : (['chapter', 'tarotDeck', 'tarotRead', 'runeDeck', 'runeRead', 'askAnswer', 'guide', 'year'].indexOf(scr) >= 0) ? 'mine' : (scr === 'person' || scr === 'people' || scr === 'pairResult') ? 'pair' : scr;
    const activeTab = NAVC ? (NAVH && !(NAVV === 'navD' && s.chatMode === undefined) ? NAVH : navMap(activeTab0)) : activeTab0;
    const tab = onDark && scr !== 'plus' ? { glass: dark ? 'rgba(20,24,52,0.45)' : 'rgba(18,44,130,0.22)', border: 'rgba(255,255,255,0.30)', shadow: '0 12px 30px rgba(10,30,90,.22), inset 0 1px 0 rgba(255,255,255,.3)' } : { glass: dark ? 'rgba(30,32,40,0.72)' : 'rgba(255,255,255,0.78)', border: dark ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.95)', shadow: '0 12px 32px rgba(11,13,18,.14)' };
    const tabs = tabKeys.map((k, i) => { const on = activeTab === k; return { badge: ((NAVF && k === 'hubFeed') || (NEXT && k === 'hubNHome' && !on)) && fUnread > 0, badgeN: fUnread, label: NAVC ? NAVC[i][1] : t.tabs[i], icon: HOME28?["M2.2 11.2 12 3l9.8 8.2-1.7 2.1-1.3-1.1v8.6h-5v-6.2h-3.6v6.2h-5v-8.6l-1.3 1.1z", "M12 0.7 14 8.4l5.9-4.3-4.3 5.9 7.7 2-7.7 2 4.3 5.9-5.9-4.3-2 7.7-2-7.7-5.9 4.3L8.4 14 .7 12l7.7-2-4.3-5.9L10 8.4Z", "M9 3.4a3.9 3.9 0 1 0 .01 0ZM17.5 5.1a3.1 3.1 0 1 0 .01 0ZM1.2 20v-1.6c0-3.7 3.5-6.2 7.8-6.2s7.8 2.5 7.8 6.2V21H1.2ZM15 13c4.2-.9 8 1.5 8 5v2h-4.7v-1.6c0-2.2-1.2-4.1-3.3-5.4Z", "M4.5 3h4q1.5 0 1.5 1.5v4q0 1.5-1.5 1.5h-4q-1.5 0-1.5-1.5v-4q0-1.5 1.5-1.5Z M4.5 14h4q1.5 0 1.5 1.5v4q0 1.5-1.5 1.5h-4q-1.5 0-1.5-1.5v-4q0-1.5 1.5-1.5Z M15.5 3h4q1.5 0 1.5 1.5v4q0 1.5-1.5 1.5h-4q-1.5 0-1.5-1.5v-4q0-1.5 1.5-1.5Z M15.5 14h4q1.5 0 1.5 1.5v4q0 1.5-1.5 1.5h-4q-1.5 0-1.5-1.5v-4q0-1.5 1.5-1.5Z"][i]:tabIcons[i],iconFill:HOME28?'currentColor':'none',iconStroke:HOME28?'none':'currentColor', go: () => { if (NAVQ && k.indexOf(':') > 0) { const kk = k.split(':'); this.navMode = 'tab'; this.setState({ navHub: null, screen: kk[0], seg: kk[1], popup: null }); return; } if (NAVQ && k === 'mine' && navHas('mine:tarot') && (s.seg === 'tarot' || s.seg === 'runes')) { this.navMode = 'tab'; this.setState({ navHub: null, screen: 'mine', seg: 'natal', popup: null }); return; } if (HOME28 && k === 'hubNPeople') { this.navMode = 'tab'; this.setState({navHub:null,screen:'pair',nOrigin:'hubNPeople',nArticle:null,popup:null,sheet:false,pairPick:null,pairNew:false,whoOpen:false,nProfileFromPeople:false}); return; } if (NAVC && k.indexOf('hub') === 0) { this.setState(Object.assign({ navHub: k, navQ: '', popup: null, sheet: false }, NEXT ? { screen: 'today', period: 'day', nArticle: null } : {})); return; } if (NAVC) { this.setState(Object.assign({ navHub: null }, k === 'today' ? { period: 'day' } : {})); } if (on && s.screen === k && this.scroller) { try { this.scroller.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { this.scroller.scrollTop = 0; } return; } this.navMode = 'tab'; const first = s.tour && !s.seen[k] && k !== 'today'; this.setState(Object.assign({ screen: k, popup: null }, first ? { coach: 0, coachSet: k, coachRect: null, seen: Object.assign({}, s.seen, { [k]: true }) } : {})); }, bg: on ? (onDark ? 'rgba(255,255,255,.26)' : (dark ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.7)')) : 'transparent', sh: on ? (onDark ? 'inset 0 1px 0 rgba(255,255,255,.35)' : 'inset 0 1px 1px rgba(255,255,255,.95), 0 2px 8px rgba(11,13,18,.08)') : 'none', fg: HOME28 && on?'#E84C53':(on ? (onDark || dark ? '#ffffff' : c.label) : (onDark ? 'rgba(255,255,255,.72)' : c.label2)) }; });
    const lqOn = s.glass === 'liquid';
    const LQ_SIZE = __LQ_SIZE;
    const LQ_FR = tabTracks;
    const LQ_SUM = LQ_FR.reduce((a, b) => a + b, 0);
    const lqIdx = Math.max(0, tabKeys.indexOf(activeTab));
    const lqCum = LQ_FR.slice(0, lqIdx).reduce((a, b) => a + b, 0);
    const lqTabs = tabs;
    const lq = {
      on: lqOn, off: !lqOn,
      map: lqOn ? __LQ_MAPS : {},
      size: LQ_SIZE,
      bf: lqOn ? { round: 'url(#lqRound) blur(1.5px) saturate(180%)', chip: 'url(#lqChip) blur(1.5px) saturate(180%)', who: 'url(#lqWho) blur(1.5px) saturate(180%)', brand: 'url(#lqBrand) blur(1.5px) saturate(180%)' } : { round: 'blur(20px) saturate(180%)', chip: 'blur(20px) saturate(180%)', who: 'blur(20px) saturate(180%)', brand: 'blur(20px) saturate(180%)' },
      tint: onDark ? 'rgba(255,255,255,0.12)' : (dark ? 'rgba(28,30,38,0.45)' : 'rgba(255,255,255,0.55)'),
      rim: onDark || dark ? 'inset 0 1px 1px rgba(255,255,255,.55), inset 0 -1px 1px rgba(255,255,255,.18), inset 0 0 0 .5px rgba(255,255,255,.28)' : 'inset 0 1px 1px rgba(255,255,255,.95), inset 0 -1px 1px rgba(255,255,255,.5), inset 1px 0 1px rgba(255,255,255,.35), inset -1px 0 1px rgba(255,255,255,.35), inset 0 0 0 .5px rgba(255,255,255,.6)',
      outer: '0 12px 30px rgba(11,13,18,.14), 0 1px 3px rgba(11,13,18,.06)',
      dropL: 'calc(6px + (100% - 10px) * ' + (lqCum / LQ_SUM).toFixed(4) + ')',
      dropW: 'calc((100% - 10px) * ' + (LQ_FR[lqIdx] / LQ_SUM).toFixed(4) + ' - 2px)',
      dropBg: onDark ? 'rgba(255,255,255,0.22)' : (dark ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.55)'),
      dropRim: 'inset 0 1px 1px rgba(255,255,255,.9), inset 0 -1px 2px rgba(255,255,255,.35), inset 0 0 0 .5px rgba(255,255,255,.55), 0 4px 14px rgba(11,13,18,.10)',
      down: (e) => { const nav = e.currentTarget; nav._lq = { x: e.clientX, drag: false }; },
      move: (e) => {
        const nav = e.currentTarget; const st = nav._lq; if (!st) return;
        const drop = nav.querySelector('[data-lq-drop]'); const glass = nav.querySelector('[data-lq-in]'); if (!drop || !glass) return;
        if (!st.drag) {
          if (Math.abs(e.clientX - st.x) < 6) return;
          st.drag = true; st.base = drop.offsetLeft; st.w = drop.offsetWidth; st.bg = glass.style.background; st.sh = glass.style.boxShadow;
          if (nav.setPointerCapture) { try { nav.setPointerCapture(e.pointerId); } catch (er) { /* not capturable */ } }
          glass.style.transition = 'transform .28s cubic-bezier(.3,1.4,.5,1), background .3s ease, box-shadow .3s ease'; glass.style.background = 'rgba(255,255,255,.28)'; glass.style.boxShadow = 'inset 0 1px 1px rgba(255,255,255,.95), inset 0 -1px 2px rgba(255,255,255,.5), inset 0 0 0 .5px rgba(255,255,255,.7), 0 8px 22px rgba(11,13,18,.18)';
        }
        const box = nav.getBoundingClientRect(); const zoom = box.width / nav.offsetWidth || 1;
        const cx = (e.clientX - box.left) / zoom;
        const left = Math.max(2, Math.min(nav.offsetWidth - st.w - 2, cx - st.w / 2));
        st.tx = left - st.base;
        glass.style.transform = 'translateX(' + st.tx + 'px) scale(1.16, 1.12)';
      },
      up: (e) => {
        const nav = e.currentTarget; const st = nav._lq; nav._lq = null; if (!st || !st.drag) return;
        const glass = nav.querySelector('[data-lq-in]'); const btns = Array.from(nav.querySelectorAll('button')); if (!glass || !btns.length) return;
        const mid = st.base + (st.tx || 0) + st.w / 2;
        let pick = 0; let best = 1e9;
        btns.forEach((b, i) => { const d = Math.abs(b.offsetLeft + b.offsetWidth / 2 - mid); if (d < best) { best = d; pick = i; } });
        const dx = btns[pick].offsetLeft - st.base;
        glass.style.transition = 'transform .32s cubic-bezier(.25,.8,.35,1)';
        glass.style.transform = 'translateX(' + dx + 'px) scale(1.04, 1.02)';
        glass.style.background = st.bg; glass.style.boxShadow = st.sh;
        setTimeout(() => {
          if (lqTabs[pick]) lqTabs[pick].go();
          glass.style.transition = 'transform .55s cubic-bezier(.3,1.3,.5,1)';
          glass.style.transform = 'translateX(0px) scale(1, 1)';
        }, 330);
      },

    };
    if (lqOn) { bar.glass = onDark ? 'rgba(255,255,255,0.12)' : (dark ? 'rgba(28,30,38,0.38)' : 'rgba(255,255,255,0.42)'); bar.glassBorder = 'rgba(255,255,255,0)'; bar.shadow = lq.rim + ', 0 6px 18px rgba(11,13,18,.10)'; bar.fade = onDark ? 'transparent' : c.barFade; }
    const showTabs0 = ['friends', 'askAnswer', 'notifPlan', 'gardenBook', 'plus', 'chapter', 'profile', 'tarotDeck', 'tarotRead', 'runeDeck', 'runeRead', 'year', 'player', 'story', 'test', 'testResult', 'tests', 'breath', 'bubbles', 'notifSettings', 'myCharts', 'purchases', 'support', 'shop', 'gift'].indexOf(scr) < 0;
    const showTabs = (showTabs0 || ((NAVQ || NAVF) && tabKeys.indexOf(scr) >= 0)) && NAVV !== 'navW';

    // today
    const segSky = (cur, key) => ({ bg: cur === key ? (sky ? 'rgba(255,255,255,.92)' : c.segOn) : 'transparent', fg: cur === key ? (sky ? '#1747B8' : c.label) : (sky ? '#ffffff' : c.label2), shadow: cur === key ? (sky ? '0 2px 10px rgba(10,30,90,.18)' : '0 1px 4px rgba(11,13,18,.12)') : 'none' });
    const periods = ['day', 'week', 'month'].map((k, i) => Object.assign({ label: t.periods[i],active:s.period===k,segClass:HOME28?'n30-period n30-'+k:'', pick: () => {
      if (HOME28) {
        this.navMode='tab';
        this.setState({period:k,topic:'',popup:null});
        if(this.scroller)this.scroller.scrollTop=0;
      } else this.setState({period:k,topic:''});
    } }, segSky(s.period, k)));
    const period = { dayReady: s.period === 'day' && !s.loading, dayLoading: s.period === 'day' && s.loading, day: s.period === 'day', week: s.period === 'week', month: s.period === 'month', dates: s.period === 'dates' };
    const hourIcons = [ic.chat, ic.briefcase, ic.moon, ic.heart, ic.cup];
    const hours = t.hours.map((h, i) => ({ time: h[0], label: h[1], icon: hourIcons[i], bg: i === 2 ? (sky ? 'rgba(255,255,255,.16)' : c.accentSoft) : 'transparent' }));
    const todayPeople = acc !== 'guest';
    const todayNatal = acc === 'guest';
    const AV_TX = { en: [['D', 'Daria', 'warm day'], ['K', 'Katya', 'text tonight'], ['A', 'Artyom', 'busy']], es: [['D', 'Daria', 'día cálido'], ['K', 'Katia', 'escribir esta noche'], ['A', 'Artiom', 'ocupado']] }[L];
    const todayAvatars = [['Д', 'Дария', 'тёплый день', 'linear-gradient(140deg,#FF7A2F,#E2550E)', '#8BF5BE'], ['К', 'Катя', 'написать вечером', 'linear-gradient(140deg,#22B8CF,#0E7490)', '#FFD08A'], ['А', 'Артём', 'занят делами', 'linear-gradient(140deg,#8B5CF6,#5B21B6)', sky ? 'rgba(255,255,255,.5)' : c.label3]].map((a, i) => ({ letter: AV_TX ? AV_TX[i][0] : a[0], name: AV_TX ? AV_TX[i][1] : a[1], status: AV_TX ? AV_TX[i][2] : a[2], bg: a[3], ring: a[4], open: () => this.setState({ screen: 'person' }) }));
    const plusOn = acc === 'plus';
    const introEligible=!plusOn && !s.introRedeemed;
    const esotericAccess=plusOn || (s.esotericUntil || 0)>Date.now();
    const spreadBalanceNum = Number(REAL ? REAL.spreadCredits || 0 : s.spreadBalance || 0);
    const spreadCredit = spreadBalanceNum > 0;
    const premOracleLimit = 15;
    const premOracleUsed = this.premiumOracleUsed();
    const premOracleRem = Math.max(0, premOracleLimit - premOracleUsed);
    const spreadNote = plusOn
      ? (premOracleRem > 0
        ? ('Осталось ' + premOracleRem + ' из ' + premOracleLimit + ' раскладов в этом месяце' + (spreadCredit ? ' · +' + spreadBalanceNum + ' доп.' : ''))
        : (spreadCredit ? ('Осталось дополнительных раскладов: ' + spreadBalanceNum) : (isPlayIntl ? localText('Месячный лимит 15 раскладов исчерпан · ещё 3 за ' + px('spread_3', '49 ₽'), 'Monthly limit of 15 spreads reached · 3 more for ' + px('spread_3', '49 ₽'), 'Límite mensual de 15 tiradas alcanzado · 3 más por ' + px('spread_3', '49 ₽')) : 'Месячный лимит 15 раскладов исчерпан · ещё 3 за 49 ₽')))
      : esotericAccess ? 'Таро и руны открыты до '+__fmtDate(new Date(s.esotericUntil), 'ru-RU') : spreadCredit ? 'Осталось раскладов: '+spreadBalanceNum : s.readWeekUsed ? 'Три расклада на любые вопросы стоят 49 ₽. Их можно использовать в разные дни.' : '';
    const WEEK_STK = ['/canvas-assets/d4f4bec45752031e2d1cf36bd7d48e37.webp', '/canvas-assets/41592e0bdc23f8b1be365da0112dcf48.webp', '/canvas-assets/5cbef65afcd63e368e698066ff6a4a84.webp', '/canvas-assets/5a4fd7cf39c3023ddcb79938d8a3125b.webp', '/canvas-assets/7faccb0e36f152f8bf3378e47173a6f1.webp', '/canvas-assets/4fca229f0d139065645df52f1bb58f7f.webp', '/canvas-assets/d149bf49ff88679c89a301277bc966e0.webp'];
    const wkOff = (mskMoonNow.getUTCDay() + 6) % 7;
    const wkStartDt = new Date(Date.UTC(mskTodayY, mskTodayM - 1, mskTodayD - wkOff, 12));
    const wkEndDt = new Date(wkStartDt.getTime() + 6 * 86400000);
    const liveWeekRange = wkStartDt.getUTCMonth() === wkEndDt.getUTCMonth()
      ? (wkStartDt.getUTCDate() + '–' + wkEndDt.getUTCDate() + ' ' + MGEN[wkEndDt.getUTCMonth()])
      : (wkStartDt.getUTCDate() + ' ' + MGEN[wkStartDt.getUTCMonth()] + ' – ' + wkEndDt.getUTCDate() + ' ' + MGEN[wkEndDt.getUTCMonth()]);
    const liveWeekLock = wkOff < 6 ? (WDS[wkOff + 1] + (wkOff + 1 < 6 ? ' – вс' : '') + ' в Premium') : 'Вся неделя открыта';
    const curMonthSlice0 = monthSlice(curMonNum);
    const WEEK_SIGN_THEME = [
      'День смелых шагов и инициативы',
      'Спокойный ритм для дел и уюта',
      'Много общения, новостей и идей',
      'Тёплый день для дома и близких',
      'Хорошо быть на виду и творить',
      'Время навести порядок в мелочах',
      'Легко договариваться и мириться',
      'Глубокий день для честных решений',
      'Тянет к планам, дороге и новому',
      'Собранный день для важных дел',
      'Свежие мысли и встречи с друзьями',
      'Мягкий день для отдыха и интуиции',
    ];
    const liveWeekRows = Array.from({ length: 7 }, (_, i) => {
      const dt = new Date(wkStartDt.getTime() + i * 86400000);
      const dNum = dt.getUTCDate();
      const mNum = dt.getUTCMonth() + 1;
      const mdIdx = MD.findIndex((r0) => r0[0] === dNum && r0[1] === mNum);
      let xw;
      if (mdIdx >= 0) {
        xw = dayX(mdIdx);
      } else {
        const refX = dayX(todayIdx);
        const dayDiff = i - wkOff;
        const estSign = ((refX.sign + Math.round(dayDiff / 2.3)) % 12 + 12) % 12;
        xw = { sign: estSign, exact: null };
      }
      const state0 = i < wkOff ? 'past' : (i === wkOff ? 'today' : 'future');
      const title0 = state0 === 'today' ? 'Сегодня ты в ударе' : (xw.exact ? (xw.exact.q === 2 ? 'Полнолуние' : 'Новолуние') : WEEK_SIGN_THEME[xw.sign]);
      return [WDS[i], dNum, state0 === 'today' ? ic.sun : ic.moon, title0, 'Луна ' + SIGNS_IN[xw.sign], state0];
    });
    const weekDays = liveWeekRows.map((w, i) => { const locked = w[5] === 'future' && !plusOn; return { stk: WEEK_STK[i], stkOp: locked ? '0.45' : '1', dow: w[0], num: w[1], icon: w[2], text: locked ? 'Откроется утром в 7:00' : w[3], sub: w[5] === 'today' ? 'сегодня' : (w[5] === 'past' ? w[4] + ' · можно перечитать' : (locked ? 'в Premium видно заранее' : w[4])), locked, fw: w[5] === 'today' ? '700' : '600', fg: locked ? ink.fg2 : ink.fg, bg: w[5] === 'today' ? (sky ? 'rgba(255,255,255,.16)' : c.accentSoft) : 'transparent', radius: w[5] === 'today' ? '16px' : '0', border: i && w[5] !== 'today' && liveWeekRows[i - 1][5] !== 'today' ? lineK : '0', iconBg: w[5] === 'today' ? (sky ? 'rgba(255,255,255,.28)' : c.accent) : (sky ? 'rgba(255,255,255,.14)' : c.accentSoft), iconFg: sky || w[5] === 'today' ? '#ffffff' : c.accent }; });
    const dows = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'];
    const MOOD_35 = [52, 32, 44, 86, 68, 19, 58, 83, 47, 31, 53, 73, 73, 53, 30, 32, 55, 69, 18, 60, 87, 65, 24, 31, 58, 63, 66, 68, 29, 40, 87, 72, 41, 35, 71]; // 19 October .. 22 November, mean of 8:00-22:00
    const monthMoodPreview = MOOD_35.slice(0, Math.min(MOOD_35.length, curMonthSlice0.len));
    const curMoodIdx0 = Math.min(monthMoodPreview.length - 1, Math.max(0, mskTodayD - 1));
    const mLowIdx0 = monthMoodPreview.map((v, idx) => [v, idx]).filter((p) => p[1] > curMoodIdx0).sort((a, b) => a[0] - b[0]).slice(0, 3).map((p) => p[1]);
    const mLowSet0 = new Set(mLowIdx0);
    let monthHasMercRetro = false;
    const rawMonthX = Array.from({ length: curMonthSlice0.len }, (_, i) => dayX(curMonthSlice0.start + i));
    // Keep only the single closest calendar day when New/Full Moon falls near midnight UTC
    const exactMonthDay = rawMonthX.map((xi) => xi.exact ? xi.exact.q : -1);
    for (let i = 1; i < rawMonthX.length; i++) {
      if (exactMonthDay[i] >= 0 && exactMonthDay[i] === exactMonthDay[i - 1]) {
        const q = exactMonthDay[i];
        const dPrev = q === 0 ? Math.min(rawMonthX[i - 1].phase, 360 - rawMonthX[i - 1].phase) : Math.abs(rawMonthX[i - 1].phase - 180);
        const dCurr = q === 0 ? Math.min(rawMonthX[i].phase, 360 - rawMonthX[i].phase) : Math.abs(rawMonthX[i].phase - 180);
        if (dCurr < dPrev) exactMonthDay[i - 1] = -1; else exactMonthDay[i] = -1;
      }
    }
    const monthCells = [];
    for (let i = 0; i < rawMonthX.length; i++) {
      const xi = rawMonthX[i];
      const exQ = exactMonthDay[i];
      const d = xi.d, mo = xi.m;
      const rx = xi.mercRetro;
      if (rx) monthHasMercRetro = true;
      const lowMood = mLowSet0.has(i) || (monthMoodPreview[i] !== undefined && monthMoodPreview[i] <= 32);
      const good = !rx && !lowMood && exQ < 0 && xi.waxing && [1, 3, 6, 7, 11].indexOf(xi.sign) >= 0;
      const bad = rx || (!good && lowMood);
      const ph = sky ? '#ffffff' : c.label;
      const q1 = Math.abs(xi.phase - 90) < 7;
      const q3 = Math.abs(xi.phase - 270) < 7;
      const phase = (exQ === 2) ? ph : (q1 ? 'linear-gradient(90deg,transparent 50%,' + ph + ' 50%)' : (q3 ? 'linear-gradient(90deg,' + ph + ' 50%,transparent 50%)' : 'transparent'));
      const phaseRing = ((exQ === 0) || q1 || q3) ? 'inset 0 0 0 1.5px ' + ph : 'none';
      monthCells.push({ col: i === 0 ? String(curMonthSlice0.off + 1) : 'auto', pick: () => this.setState({ popup: 'calDay', calPick: [d, mo] }), d, bg: good ? (sky ? 'rgba(139,245,190,.32)' : 'rgba(34,197,94,.26)') : bad ? (sky ? 'rgba(255,148,148,.28)' : 'rgba(240,106,61,.24)') : (sky ? 'rgba(255,255,255,.06)' : 'transparent'), fg: ink.fg, phase, phaseRing, ring: (mo === curMonNum && d === mskTodayD) ? 'inset 0 0 0 2px ' + (sky ? '#ffffff' : c.accent) : 'none' });
    }
    const monthBadLabel = monthHasMercRetro ? 'непростые дни и ретро-Меркурий' : 'непростые дни';
    const liveMonthEvents = [];
    for (let i = 0; i < rawMonthX.length; i++) {
      const xi = rawMonthX[i];
      const exQ = exactMonthDay[i];
      const mShort = MGEN[xi.m - 1].slice(0, 3);
      if (exQ === 2 && !liveMonthEvents.some((e0) => e0[2].indexOf('Полнолуние') === 0)) {
        liveMonthEvents.push([String(xi.d), mShort, 'Полнолуние ' + SIGNS_IN[xi.sign], 'Луна видна с вечера и почти до самого утра. Эмоции ярче обычного.']);
      } else if (exQ === 0 && !liveMonthEvents.some((e0) => e0[2].indexOf('Новолуние') === 0)) {
        liveMonthEvents.push([String(xi.d), mShort, 'Новолуние ' + SIGNS_IN[xi.sign], 'Начало нового лунного месяца - хорошее время наметить планы.']);
      } else if (Math.abs(xi.phase - 90) < 7 && !liveMonthEvents.some((e0) => e0[2] === 'Первая четверть')) {
        liveMonthEvents.push([String(xi.d), mShort, 'Первая четверть', 'Середина роста Луны: хорошее время проверить планы и ускорить начатые дела.']);
      }
    }
    const events = (liveMonthEvents.length ? liveMonthEvents : [[String(mskTodayD), MGEN[curMonNum - 1].slice(0, 3), 'Луна ' + SIGNS_IN[dayX(todayIdx).sign], 'Спокойный лунный ритм месяца.']]).map((e, i) => ({ d: e[0], m: e[1], title: e[2], text: e[3], border: i ? lineK : '0' }));
    const TG = [['Любовь', [['Свидание', ic.heart, '6 дней'], ['Признаться в чувствах', ic.sparkle, '4 дня'], ['Свадьба', ic.rings2, '2 дня'], ['Переезд вместе', ic.home, '3 дня'], ['Первое знакомство', ic.people, '5 дней'], ['Помолвка', ic.rings2, '3 дня'], ['Серьёзный разговор', ic.chat, '5 дней'], ['Помириться', ic.heart, '6 дней']]], ['Работа и деньги', [['Собеседование', ic.person, '5 дней'], ['Новая работа', ic.briefcase, '4 дня'], ['Подписать договор', ic.doc, '5 дней'], ['Важные переговоры', ic.chat, '6 дней'], ['Попросить повышение', ic.sparkle, '4 дня'], ['Запустить проект', ic.sparkle, '3 дня'], ['Открыть своё дело', ic.briefcase, '3 дня'], ['Уволиться', ic.door, '4 дня'], ['Вложить деньги', ic.bag, '3 дня'], ['Взять кредит', ic.doc, '2 дня']]], ['Покупки и дом', [['Крупная покупка', ic.bag, '5 дней'], ['Техника и авто', ic.bag, '3 дня'], ['Переезд', ic.home, '4 дня'], ['Ремонт', ic.home, '6 дней'], ['Купить жильё', ic.home, '2 дня'], ['Одежда и обновки', ic.bag, '7 дней'], ['Новоселье', ic.home, '4 дня']]], ['Для себя', [['Стрижка и уход', ic.sparkle, '8 дней'], ['Спорт и привычка', ic.heart, '7 дней'], ['Учёба и экзамен', ic.book, '6 дней'], ['Путешествие', ic.globe, '5 дней'], ['Праздник и гости', ic.gift, '6 дней'], ['День для себя', ic.cup, '9 дней'], ['Начать диету', ic.heart, '5 дней'], ['Визит к врачу', ic.shield, '6 дней']]], ['Удача', [['Лудомания', ic.star, '2 дня'], ['Конкурс и розыгрыш', ic.gift, '3 дня'], ['Подать заявку', ic.doc, '4 дня'], ['Публичное выступление', ic.chat, '3 дня']]]];
    let tcount = 0;
    // good dates: each activity is scored on the same lunar rules as the Moon calendars (evalOp over MD),
    // plus Venus retrograde (3 Oct - 14 Nov 2026), Mercury for word and paper matters, the weekday and the person's chart (Sun in Pisces)
    const DD = (good, o) => Object.assign({ kind: 'deals', good }, o || {});
    const DT = {
      'Свидание': [DEALS[6], { ven: 1, wd: { 4: 1 }, give: 'рядом с тобой будет легко, и разговор пойдёт сам', vtx: 'новые знакомства чаще быстро гаснут, зато возвращаются старые истории' }],
      'Признаться в чувствах': [DD([4, 6, 11, 3], { anyPh: true }), { ven: 1, mx: 0.5, wd: { 4: 1 }, give: 'слова прозвучат тепло, и их поймут правильно', mtx: 'слова легко понять не так', vtx: 'чувства путаются, и ответ может быть неясным' }],
      'Свадьба': [DD([1, 3, 6, 4], { merc: true }), { ven: 3, wd: { 4: 0.5, 5: 0.5 }, give: 'тёплый и спокойный день для праздника и начала общей жизни', mtx: 'чаще путаница с документами и планами', vtx: 'дату свадьбы на эти недели обычно не назначают' }],
      'Переезд вместе': [HOME[4], { mx: 1, give: 'общий дом начнётся спокойно, без бытовых ссор', mtx: 'переезды затягиваются, теряются вещи и документы' }],
      'Первое знакомство': [DD([2, 6, 4, 10, 8], { anyPh: true }), { ven: 1, wd: { 4: 0.5 }, give: 'разговор завяжется сам, без неловких пауз', vtx: 'новое знакомство чаще быстро гаснет' }],
      'Помолвка': [DD([1, 3, 6, 4, 11], { merc: true }), { ven: 2.5, wd: { 4: 1 }, give: 'обещание прозвучит серьёзно и запомнится', mtx: 'планы и кольцо чаще приходится переделывать', vtx: 'с такими обещаниями лучше подождать, пока не закончится ретроградная Венера' }],
      'Серьёзный разговор': [DD([6, 2, 10, 5, 9], { anyPh: true, merc: true }), { give: 'тебя выслушают и не перебьют, получится договориться', mtx: 'слова понимают не так, приходится объяснять заново' }],
      'Помириться': [DD([6, 11, 3, 1], { anyPh: true }), { ven: -0.5, wd: { 4: 0.5 }, give: 'старую обиду легче отпустить, а первый шаг примут' }],
      'Собеседование': [DEALS[3], { mx: 1, wd: { 3: 0.5, 2: 0.5 }, give: 'тебя услышат с первого раза и запомнят', mtx: 'встречи чаще переносят и путают детали. Если дату не выбрать, просто перепроверь время и адрес' }],
      'Новая работа': [DEALS[2], { mx: 1, wd: { 0: 0.5 }, give: 'начало пройдёт гладко, и с командой быстро найдёшь общий язык', mtx: 'в первые дни путаются задачи и доступы' }],
      'Подписать договор': [DEALS[0], { mx: 1, wd: { 2: 0.5, 3: 0.5 }, give: 'договорённости не придётся переделывать', mtx: 'договоры часто приходится переделывать и переподписывать' }],
      'Важные переговоры': [DEALS[3], { mx: 1, wd: { 2: 0.5 }, give: 'найдёте вариант, который устроит обе стороны', mtx: 'стороны понимают друг друга не так, и договорённости плывут' }],
      'Попросить повышение': [DEALS[4], { mx: 0.5, wd: { 3: 1 }, give: 'просьба прозвучит уверенно, и её поддержат', mtx: 'разговор легко отложат на потом' }],
      'Запустить проект': [DEALS[2], { mx: 1, wd: { 1: 0.5, 6: 0.5 }, give: 'старт получит хороший разгон', mtx: 'запуски чаще переносят и доделывают на ходу' }],
      'Открыть своё дело': [DEALS[2], { mx: 1, ven: 0.5, wd: { 3: 0.5 }, give: 'дело встанет на ноги и будет расти', mtx: 'регистрация и документы чаще затягиваются' }],
      'Уволиться': [DEALS[7], { wd: { 5: 0.5 }, give: 'уйдёшь спокойно и без лишних обид' }],
      'Вложить деньги': [DEALS[4], { mx: 1, ven: 1, wd: { 3: 0.5 }, give: 'деньги будут работать, а не утекать', mtx: 'в цифрах и условиях легче ошибиться', vtx: 'легко переоценить вложение' }],
      'Взять кредит': [DEALS[0], { mx: 1, give: 'условия будут понятными, без неприятных сюрпризов', mtx: 'в договоре легче пропустить важное условие' }],
      'Крупная покупка': [DEALS[1], { mx: 0.5, ven: 0.5, give: 'покупка прослужит долго, и о цене не пожалеешь', mtx: 'покупки чаще возвращают или о них жалеют' }],
      'Техника и авто': [DD([2, 5, 10, 9, 1], { merc: true }), { mx: 1.5, give: 'техника будет работать без сюрпризов', mtx: 'техника чаще попадается с браком и ломается' }],
      'Переезд': [HOME[4], { mx: 1, give: 'переезд пройдёт без потерь и задержек', mtx: 'переезды затягиваются, теряются вещи и документы' }],
      'Ремонт': [HOME[3], { wd: { 5: 0.5 }, give: 'работа пойдёт по плану, без переделок' }],
      'Купить жильё': [DEALS[1], { mx: 1.5, ven: 0.5, give: 'в новом доме будет спокойно и надёжно', mtx: 'в документах и сделке легче пропустить важное' }],
      'Одежда и обновки': [DD([1, 6, 4, 5]), { ven: 2, wd: { 4: 1 }, give: 'обновка будет радовать долго', vtx: 'обновки быстро разонравятся' }],
      'Новоселье': [DD([3, 4, 6, 8, 1]), { wd: { 4: 1, 5: 1 }, wdTx: { 5: 'суббота, гости соберутся легко' }, give: 'гостям будет тепло, а в доме весело' }],
      'Стрижка и уход': [HAIR[0], { ven: 0.5, give: 'стрижка ляжет аккуратно, а волосы будут выглядеть живее и ухоженнее', vtx: 'с резкой сменой образа лучше подождать' }],
      'Спорт и привычка': [DD([0, 4, 8, 9]), { wd: { 1: 1 }, give: 'хватит бодрости на старт, и новую привычку будет проще удержать' }],
      'Учёба и экзамен': [DD([2, 5, 10, 8, 9], { anyPh: true, merc: true }), { wd: { 2: 1 }, give: 'голова ясная, материал запоминается быстрее и нужное вспомнится вовремя', mtx: 'легко перепутать даты и детали, зато хорошо повторять пройденное' }],
      'Путешествие': [DEALS[5], { mx: 0.5, wd: { 3: 0.5 }, give: 'дорога сложится легко, без лишней суеты и задержек', mtx: 'чаще накладки с расписанием и билетами - проверь брони дважды' }],
      'Праздник и гости': [DD([4, 6, 8, 1, 3], { anyPh: true }), { wd: { 4: 1, 5: 1, 6: 0.5 }, wdTx: { 5: 'суббота - гости соберутся легко', 6: 'воскресенье - спокойный день отдыха' }, give: 'атмосфера будет живой и тёплой, все уйдут в хорошем настроении' }],
      'День для себя': [DD([1, 3, 6, 11, 4], { anyPh: true }), { wd: { 6: 0.5, 0: 0.5 }, wdTx: { 6: 'воскресенье - день отдыха' }, give: 'отдых правда восстановит силы и снимет накопившееся напряжение' }],
      'Начать диету': [DD([5, 9, 10, 2, 11], { finish: true }), { wd: { 0: 0.5 }, give: 'легче отказаться от лишнего и спокойно войти в новый режим питания' }],
      'Визит к врачу': [DD([5, 9, 1, 3, 6], { anyPh: true }), { give: 'приём и анализы пройдут спокойно, а врач ничего не упустит' }],
      'Лудомания': [DD([4, 8, 0]), { wd: { 3: 1.5, 6: 1 }, wdTx: { 3: 'четверг - день смелых ставок', 6: 'воскресенье - день азарта' }, give: 'шанс на везение выше обычного, но ставь только то, что не жалко потерять' }],
      'Конкурс и розыгрыш': [DD([4, 8, 6, 2]), { mx: 0.5, wd: { 3: 1 }, give: 'тебя заметят среди других участников', mtx: 'заявки чаще теряются - перепроверь форму перед отправкой' }],
      'Подать заявку': [DEALS[0], { mx: 1, wd: { 2: 1 }, give: 'документы рассмотрят внимательно и без лишних задержек', mtx: 'анкеты чаще возвращают на доработку - проверь все поля' }],
      'Публичное выступление': [DD([4, 2, 8, 6, 0], { anyPh: true, merc: true }), { wd: { 6: 0.5, 2: 0.5 }, give: 'тебя будут слушать с интересом, а речь запомнится', mtx: 'проверь микрофон, слайды и тайминг заранее' }],
    };
    Object.keys(DT).forEach((k) => { const op = DT[k][0]; if (!op.kind) op.kind = op.f ? 'health' : 'deals'; });
    const curMonthSlice = monthSlice(curMonNum);
    const D_TODAY = todayIdx, D_FROM = curMonthSlice.start, D_CELLS = curMonthSlice.len;
    const venRx = (i) => !!dayX(i).venusRetro;
    const SIGN_DAY = ['день смелых шагов', 'день спокойных и надёжных дел', 'день разговоров и свежих новостей', 'день дома и близких', 'день яркости и уверенности', 'день точности и порядка', 'день договорённостей и вкуса', 'день честных решений', 'день дороги и больших планов', 'день серьёзных дел', 'день идей и друзей', 'день мягкости и чутья'];
    const WD_DAY = ['понедельник - день дома и заботы', 'вторник - день сил и движения', 'среда - день разговоров и учёбы', 'четверг - день удачи и роста', 'пятница - день тепла и красоты', 'суббота - день завершить начатое', 'воскресенье - день отдыха и внимания'];
    const userSunSignIdx = (REAL && REAL.signIdx >= 0) ? REAL.signIdx : (s.signIdx >= 0 ? s.signIdx : 11);
    const userElem = userSunSignIdx % 4;
    const dScore = (name, i) => {
      const def = DT[name] || DT['Крупная покупка'], op = def[0], ex = def[1], x = dayX(i), ev = evalOp(op, x);
      const hasHardHazard = Boolean(
        (x.exact && op !== HEALTH[4])
        || x.eclipse
        || (x.vocShare > 0.5 && op.kind === 'deals')
        || (x.mercRetro && (op.merc || ex.mx))
        || (venRx(i) && (ex.ven || 0) >= 2)
        || (op.bad && op.bad.indexOf(x.sign) >= 0)
      );
      let sc = ev[0] + ((ex.wd && ex.wd[x.wd]) || 0) * 0.5;
      if (venRx(i) && ex.ven) sc -= ex.ven * 0.5;
      // Do not double-penalize Mercury retrograde when dealsV already subtracted 1
      if (x.mercRetro && ex.mx && !(op.kind === 'deals' && op.merc)) sc -= ex.mx * 0.75;
      if (x.sign % 4 === userElem) sc += 0.25;
      const cat = hasHardHazard ? 'x' : (sc >= 1.75 ? 'g' : 'n');
      return { i, x, sc, ev, op, ex, cat };
    };
    const dCacheKey = D_FROM + ':' + D_CELLS + ':' + D_TODAY + ':' + userElem + ':' + MD.length + ':' + (MD[0] ? MD[0][0] + ':' + MD[0][1] + ':' + MD[0][2] + ':' + MD[0][5] + ':' + MD[0][8] : '');
    if (!this._goodDatesMemo || this._goodDatesMemo.key !== dCacheKey) {
      this._goodDatesMemo = { key: dCacheKey, dCache: {}, counts: {} };
    }
    const dCache = this._goodDatesMemo.dCache;
    const dCounts = this._goodDatesMemo.counts;
    const dRun = (name) => { if (!dCache[name]) { const days = []; for (let i = D_FROM; i < D_FROM + D_CELLS; i++) days.push(dScore(name, i)); dCache[name] = days; } return dCache[name]; };
    const plDays = (n) => n + ' ' + (n % 10 === 1 && n % 100 !== 11 ? 'день' : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'дня' : 'дней'));
    const dCount = (name) => {
      if (dCounts[name] === undefined) {
        let goodN = 0;
        const list = dRun(name);
        for (let k0 = 0; k0 < list.length; k0++) if (list[k0].i >= D_TODAY && list[k0].cat === 'g') goodN++;
        dCounts[name] = plDays(goodN);
      }
      return dCounts[name];
    };
    const dPhase = (op) => (op.finish || op.f ? 'wane' : (op.ph || (op.anyPh ? null : 'wax')));
    const dWhyGood = (d0) => {
      const x = d0.x, op = d0.op, ex = d0.ex, parts = [], ph = dPhase(op);
      if (op.good && op.good.indexOf(x.sign) >= 0) parts.push(SIGN_DAY[x.sign]);
      if (ph === 'wax' && x.waxing) parts.push('Луна растёт'); else if (ph === 'wane' && !x.waxing) parts.push(op.finish ? 'Луна убывает - хорошо завершать' : 'Луна убывает');
      if ((op.merc || ex.mx) && !x.mercRetro) parts.push('Меркурий без ретрограда - легко договариваться');
      if (ex.ven > 0 && !x.venusRetro) parts.push('Венера в гармонии - хороший фон для чувств');
      if (ex.wd && ex.wd[x.wd]) parts.push((ex.wdTx && ex.wdTx[x.wd]) || WD_DAY[x.wd]);
      return parts;
    };
    const dWhyBad = (d0) => {
      const x = d0.x, op = d0.op, ex = d0.ex;
      if (x.exact) return x.exact.q === 2 ? 'Полнолуние: эмоции на пике, важные решения лучше не принимать наспех' : 'Новолуние: сил меньше обычного - лучше планировать, а не запускать';
      if (x.eclipse) return 'Рядом затмение: важные шаги лучше сдвинуть на пару дней';
      if (x.vocShare > 0.5 && op.kind === 'deals') return 'Луна без курса: важные старты лучше перенести, а привычные дела пройдут спокойно';
      if (x.mercRetro && (op.merc || ex.mx)) return 'Ретроградный Меркурий: ' + (ex.mtx || op.mtx || 'перепроверяй детали, даты и договорённости');
      if (venRx(d0.i) && ex.ven >= 1) return 'Ретроградная Венера: ' + ex.vtx;
      return d0.ev[1].replace('Луна без курса почти весь день', 'Луна без курса');
    };
    const dWhyNeutral = (d0) => {
      const x = d0.x;
      return 'Спокойный день: Луна ' + SIGNS_IN[x.sign] + ', ' + phaseName(x.phase).toLowerCase() + '. Ничто не мешает твоим планам, если дата уже выбрана';
    };
    const dTitle = (i) => { const x = dayX(i); return WDN[x.wd] + ', ' + x.d + ' ' + MGEN[x.m - 1]; };
    const capF = (t0) => t0.charAt(0).toUpperCase() + t0.slice(1);
    const TOPIC_STK = { 'Свидание': STK.heart, 'Признаться в чувствах': STK.loveletter, 'Свадьба': STK.rings, 'Переезд вместе': STK.house, 'Собеседование': STK.person, 'Новая работа': STK.briefcase, 'Подписать договор': STK.doc, 'Попросить повышение': STK.chart, 'Запустить проект': STK.rocket, 'Крупная покупка': STK.bag, 'Техника и авто': STK.car, 'Переезд': STK.box, 'Ремонт': STK.roller, 'Стрижка и уход': STK.scissors, 'Спорт и привычка': STK.dumbbell, 'Учёба и экзамен': STK.cap, 'Путешествие': STK.plane, 'Праздник и гости': STK.popper, 'День для себя': STK.leaf, 'Лудомания': STK.dice, 'Первое знакомство': STK.chats, 'Помолвка': STK.rings, 'Серьёзный разговор': STK.chats, 'Помириться': STK.heart, 'Важные переговоры': STK.chats, 'Открыть своё дело': STK.rocket, 'Уволиться': STK.door, 'Вложить деньги': STK.chart, 'Взять кредит': STK.doc, 'Купить жильё': STK.house, 'Одежда и обновки': STK.bag, 'Новоселье': STK.box, 'Начать диету': STK.apple, 'Визит к врачу': STK.shield, 'Конкурс и розыгрыш': STK.gift, 'Подать заявку': STK.doc, 'Публичное выступление': STK.star };
    const datesQ = String(s.datesQ || '');
    const datesQNorm = datesQ.toLowerCase().replace(/ё/g, 'е').trim();
    const topicGroups = TG.map((g, gi) => {
      const catMatches = datesQNorm && g[0].toLowerCase().replace(/ё/g, 'е').includes(datesQNorm);
      const rawItems = g[1].map((it) => { tcount++; const lockedT = !plusOn && tcount > 3; return { stk: TOPIC_STK[it[0]] || STK.star, name: it[0], icon: it[1], note: (lockedT ? 'Premium · ' : '') + dCount(it[0]) + ' до конца ' + MGEN[curMonNum - 1], pick: () => this.setState({ topic: it[0], dPick: null }) }; });
      const filtered = datesQNorm ? rawItems.filter((item) => catMatches || item.name.toLowerCase().replace(/ё/g, 'е').includes(datesQNorm)) : rawItems.slice(0, s.datesOpen[gi] ? 99 : 4);
      return { title: g[0], more: !datesQNorm && g[1].length > 4, moreLabel: s.datesOpen[gi] ? 'Свернуть' : 'Ещё ' + (g[1].length - 4), toggle: () => this.setState({ datesOpen: Object.assign({}, s.datesOpen, { [gi]: !s.datesOpen[gi] }) }), items: filtered };
    }).filter((g) => g.items.length > 0);
    const dates = { list: !s.topic, result: !!s.topic, q: datesQ, hasQ: !!datesQ, noQ: !datesQ, empty: !!datesQNorm && topicGroups.length === 0, onQ: (e) => this.setState({ datesQ: e.target.value }), clear: () => this.setState({ datesQ: '' }) };
    const topicName = s.topic || 'Крупная покупка';
    const dDays = dRun(topicName), dFut = dDays.filter((d0) => d0.i >= D_TODAY);
    const dGood = dFut.filter((d0) => d0.cat === 'g').sort((a, b) => b.sc - a.sc || a.i - b.i);
    const dBest = dGood[0] || dFut.slice().sort((a, b) => b.sc - a.sc || a.i - b.i)[0] || dDays[dDays.length - 1];
    const dPickI = s.dPick != null && s.dPick >= D_FROM && s.dPick < D_FROM + D_CELLS ? s.dPick : dBest.i;
    const dPickD = dDays.find((d0) => d0.i === dPickI) || dBest;
    const DCOL = { b: sky ? '#ffffff' : c.accent, g: sky ? 'rgba(139,245,190,.38)' : 'rgba(34,197,94,.28)', x: sky ? 'rgba(255,170,140,.22)' : 'rgba(249,115,22,.2)', n: sky ? 'rgba(255,255,255,.06)' : 'transparent' };
    const firstTopicCol = String(dayX(D_FROM).wd + 1);
    const topicCells = dDays.map((d0, k) => { const past = d0.i < D_TODAY, best = d0.i === dBest.i, sel = d0.i === dPickI && !best; return { col: k === 0 ? firstTopicCol : 'auto', d: d0.x.d, aria: dTitle(d0.i), pick: () => this.setState({ dPick: d0.i }), bg: DCOL[past ? 'n' : (best ? 'b' : d0.cat)], fg: best ? (sky ? '#1747B8' : '#ffffff') : (past ? ink.faint : ink.fg), ring: sel ? '0 0 0 2px ' + (sky ? '#ffffff' : c.accent) : (best ? (sky ? '0 6px 16px rgba(10,30,90,.25)' : '0 6px 14px ' + hexA(c.accent, 0.3)) : 'none'), delay: (k * 0.018).toFixed(2) + 's' }; });
    const dEx = dBest.ex, dNotes = [];
    const fullMoonInMonth = dDays.find((d0) => d0.i >= D_TODAY && d0.x.exact && d0.x.exact.q === 2);
    if (dDays.some((d0) => d0.i >= D_TODAY && d0.x.mercRetro) && (dBest.op.merc || dEx.mx)) dNotes.push('В этом месяце есть ретроградный Меркурий: ' + (dEx.mtx || dBest.op.mtx || 'всё важное перепроверяй дважды') + '.');
    if (dDays.some((d0) => d0.i >= D_TODAY && d0.x.venusRetro) && (dEx.ven || 0) >= 1) dNotes.push('Ретроградная Венера: ' + dEx.vtx + '.');
    if (dNotes.length < 2 && fullMoonInMonth && dBest.op !== HEALTH[4]) dNotes.push(fullMoonInMonth.x.d + ' ' + MGEN[fullMoonInMonth.x.m - 1] + ' полнолуние: эмоции на пике, решения бывают поспешными.');
    const pickCat = dPickD.i < D_TODAY ? 'p' : (dPickD.i === dBest.i ? 'b' : dPickD.cat);
    const PICK_L = { b: 'лучший день', g: 'хороший день', n: 'обычный день', x: 'лучше перенести', p: 'уже прошёл' };
    const topic = {
      name: topicName, stk: TOPIC_STK[topicName] || STK.star,
      bestLabel: dGood.length ? 'Лучший день' : 'Лучший из ближайших дней',
      bestTitle: dTitle(dBest.i),
      head: capF(dWhyGood(dBest).slice(0, 3).join(' · ') || 'ровный день') + '. ' + capF(dEx.give) + '.',
      best: dGood.filter((d0) => d0.i !== dBest.i).slice(0, 3).sort((a, b) => a.i - b.i).map((d0, k) => ({ d: String(d0.x.d), m: MGEN[d0.x.m - 1].slice(0, 3), title: dTitle(d0.i), why: capF(dWhyGood(d0).slice(0, 2).join(' · ') || 'подходящий день') + '.', border: k ? lineK : '0' })),
      hasBest: dGood.length > 1,
      note: dNotes.slice(0, 2).join(' '), hasNote: !HOME28 && dNotes.length > 0,
      pickTitle: dTitle(dPickD.i) + ' · ' + PICK_L[pickCat],
      pickWhy: pickCat === 'p' ? 'Этот день уже прошёл.' : (pickCat === 'x' ? dWhyBad(dPickD) : (pickCat === 'n' ? dWhyNeutral(dPickD) : (pickCat === 'b' ? ('Луна ' + SIGNS_IN[dPickD.x.sign] + ', ' + phaseName(dPickD.x.phase).toLowerCase() + '. Хорошее совпадение ритмов дня для этого дела') : capF(dWhyGood(dPickD).slice(0, 3).join(' · ') || 'подходящий день')))) + '.',
      pickDot: pickCat === 'p' ? ink.faint : (pickCat === 'n' ? ink.line : DCOL[pickCat]),
      remindLabel: 'Напомнить ' + dPickD.x.d + ' ' + MGEN[dPickD.x.m - 1],
      lgBest: DCOL.b, lgGood: DCOL.g, lgBad: DCOL.x,
    };

    // signs
    const ELEM_GLOW = ['radial-gradient(circle, rgba(255,166,107,.55), rgba(255,166,107,0) 68%)', 'radial-gradient(circle, rgba(110,200,140,.5), rgba(110,200,140,0) 68%)', 'radial-gradient(circle, rgba(120,200,255,.55), rgba(120,200,255,0) 68%)', 'radial-gradient(circle, rgba(110,130,255,.5), rgba(110,130,255,0) 68%)'];
    const SIGN_TODAY = ['День для друзей и общих планов. Тебя поддержат, если попросишь прямо.', 'Работа идёт ровно, старания замечают. Вечером дай себе отдохнуть.', 'Тянет узнать новое: курс, книга, поездка. Хороший день для учёбы.', 'Разговор о деньгах с близким пройдёт спокойно, если начать первым.', 'Партнёр ждёт внимания. Небольшой знак заботы сделает вечер.', 'Много мелких дел, но всё успеваешь. Не бери на себя лишнего.', 'День для творчества и свиданий. Делай то, что нравится.', 'Дом и семья на первом месте. Хороший вечер для своих.', 'Много переписки и звонков. Договорись о встрече на выходные.', 'Деньги любят порядок: проверь подписки и траты.', 'Луна в твоём знаке до обеда. Ты в центре внимания, пользуйся этим.', 'Первая половина дня тихая и задумчивая, хорошо разобрать мысли. После обеда Луна переходит в твой знак, и настроение поднимается. Вечером тянет к своим людям.'];
    const si = (typeof s.signIdx === 'number' && s.signIdx >= 0 && s.signIdx < 12) ? s.signIdx : 11;
    const signKey = 'aries taurus gemini cancer leo virgo libra scorpio sagittarius capricorn aquarius pisces'.split(' ');
    
    const stage = { down:e=>{if(e.isPrimary!==false)this.signStart={id:e.pointerId,x:e.clientX,y:e.clientY};},
      cancel:()=>{this.signStart=null;},up:e=>{const point=this.signStart;this.signStart=null;if(!point || point.id!==e.pointerId)return;
      const dx=e.clientX-point.x,dy=e.clientY-point.y;if(Math.abs(dx)<35 || Math.abs(dx)<Math.abs(dy)*1.4)return;
      const root=e.currentTarget;root.addEventListener('click',ev=>{ev.preventDefault();ev.stopImmediatePropagation();},{capture:true,once:true,signal:AbortSignal.timeout(300)});
      bump({signIdx:(si+(dx<0?1:11))%12});},bubbles: si === 11, img: ILL[si], vid: SIGN_VID[si], prevImg: ILL[(si + 11) % 12], nextImg: ILL[(si + 1) % 12], prevName: SIGNS.ru[(si + 11) % 12], nextName: SIGNS.ru[(si + 1) % 12], name: SIGNS.ru[si], nameGen: SIGN_GEN[si], meta: RANGES[si] + ' · ' + ELEM[si % 4], text: SIGN_TODAY[si], glow: ELEM_GLOW[si % 4], anim: s.pop % 2 ? 'nbSignA' : 'nbSignB', prev: () => bump({ signIdx: (si + 11) % 12 }), next: () => bump({ signIdx: (si + 1) % 12 }), dots: ILL.map((x, i) => ({ w: i === si ? '18px' : '6px', bg: i === si ? c.accent : c.fill })) };
    const signGrid = SIGNS.ru.map((n, i) => ({ name: n, img: SYM[i], bg: i === si ? c.accentSoft : 'transparent', pick: () => bump({ signIdx: i }) }));

    // my chart
    const segW = (cur, k) => ({ bg: cur === k ? c.segOn : 'transparent', fg: cur === k ? c.label : c.label2, shadow: cur === k ? '0 2px 8px rgba(0,0,0,.08), 0 0 0 0.5px rgba(0,0,0,.04)' : 'none' });
    const mineSegs = [['natal', 'Карта'], ['matrix', 'Матрица'], ['numbers', 'Числа'], ['tarot', 'Таро'], ['runes', 'Руны']].filter(([k]) => !NAVV || NAVNEW || NAVF || (k !== 'tarot' && k !== 'runes')).map(([k, label]) => Object.assign({ label, pick: () => { this.setState({ seg: k }); if (k === 'matrix') setTimeout(() => this.runMatrix(), 50); } }, segW(s.seg, k)));
    const seg = { natal: s.seg === 'natal', matrix: s.seg === 'matrix', numbers: s.seg === 'numbers', tarot: s.seg === 'tarot', runes: s.seg === 'runes' };
    const ASC = who.asc, CX = 175;
    const xy = (lon, r) => { const a = (180 + lon - ASC) * Math.PI / 180; return [CX + r * Math.cos(a), CX - r * Math.sin(a)]; };
    const f1 = (v) => v.toFixed(1);
    const arc = (r1, r2, l1, l2) => { const p1 = xy(l1, r2), p2 = xy(l2, r2), p3 = xy(l2, r1), p4 = xy(l1, r1); return 'M' + f1(p1[0]) + ' ' + f1(p1[1]) + ' A' + r2 + ' ' + r2 + ' 0 0 0 ' + f1(p2[0]) + ' ' + f1(p2[1]) + ' L' + f1(p3[0]) + ' ' + f1(p3[1]) + ' A' + r1 + ' ' + r1 + ' 0 0 1 ' + f1(p4[0]) + ' ' + f1(p4[1]) + ' Z'; };
    const ELT = dark ? ['rgba(255,140,90,.10)', 'rgba(90,200,130,.08)', 'rgba(100,180,255,.09)', 'rgba(110,120,255,.11)'] : ['#FFF5EF', '#F1FAF4', '#F0F7FF', '#F3F3FF'];
    const sectors = ILL.map((x, i) => { const p = xy(i * 30 + 15, 156); return { d: arc(140, 172, i * 30, i * 30 + 30), fill: ELT[i % 4], img: SYM[i], ix: f1(p[0] - 11), iy: f1(p[1] - 11) }; });
    const ticks = []; for (let dgi = 0; dgi < 360; dgi += 5) { const big = dgi % 30 === 0; const a = xy(dgi, 140), b = xy(dgi, big ? 131 : 135); ticks.push({ x1: f1(a[0]), y1: f1(a[1]), x2: f1(b[0]), y2: f1(b[1]), w: big ? '1' : '.6' }); }
    const CUSPS = Array.isArray(who.cusps) && who.cusps.length === 12 ? who.cusps : [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];
    const cusps = CUSPS.map((lon, i) => { const a = xy(lon, 58), b = xy(lon, 140); const ax = i === 0 || i === 9; return { x1: f1(a[0]), y1: f1(a[1]), x2: f1(b[0]), y2: f1(b[1]), color: ax ? c.accent : c.sep2, w: ax ? '1.6' : '1', dash: ax ? '0' : '3 3' }; });
    const NAT = Array.isArray(who.nat) ? who.nat : [];
    const order = NAT.map((p, i) => i).sort((a, b) => NAT[a][1] - NAT[b][1]);
    const rad = {}; let last = -99, lvl = 0;
    order.forEach((i) => { const l = NAT[i][1]; lvl = l - last < 8 ? lvl + 1 : 0; rad[i] = 118 - (lvl % 3) * 18; last = l; });
    const planets = NAT.map((p, i) => { const q = xy(p[1], rad[i]); const t1 = xy(p[1], 140), t2 = xy(p[1], 133); const sz = p[0] === 'saturn' ? 34 : (p[0] === 'sun' ? 26 : 20); return { img: PL[p[0]], ix: f1(q[0] - sz / 2), iy: f1(q[1] - sz / 2), s: sz, tx1: f1(t1[0]), ty1: f1(t1[1]), tx2: f1(t2[0]), ty2: f1(t2[1]) }; });
    const ASPC = [[60, 6, '#3AA8E8'], [90, 7, '#F08A3C'], [120, 7, '#22A35A'], [180, 8, '#E5484D']];
    const aspects = [];
    for (let i = 0; i < NAT.length; i++) for (let j = i + 1; j < NAT.length; j++) { let dd = Math.abs(NAT[i][1] - NAT[j][1]); if (dd > 180) dd = 360 - dd; ASPC.forEach((a) => { if (Math.abs(dd - a[0]) <= a[1]) { const p = xy(NAT[i][1], 56), q = xy(NAT[j][1], 56); aspects.push({ x1: f1(p[0]), y1: f1(p[1]), x2: f1(q[0]), y2: f1(q[1]), color: a[2] }); } }); }
    const houseNums = CUSPS.map((lon, i) => { const span = ((CUSPS[(i + 1) % 12] - lon) % 360 + 360) % 360; const q = xy(lon + span / 2, 66); return { n: String(i + 1), x: f1(q[0]) + 'px', y: f1(q[1]) + 'px' }; });
    const axisAt = (lon) => { const l0 = ((lon % 360) + 360) % 360; const mid = Math.floor(l0 / 30) * 30 + 15; const lx = Math.abs(l0 - mid) < 10 ? mid + (l0 >= mid ? 10 : -10) : l0; return xy(lx, 156); };
    const ascP = axisAt(ASC), mcP = axisAt(CUSPS[9]);
    const axes = [['ASC', ascP], ['MC', mcP]].map((x) => ({ t: x[0], x: f1(x[1][0]) + 'px', y: f1(x[1][1]) + 'px' }));
    this.wheelHit = { asc: ASC, cusps: CUSPS, planets: NAT.map((p0, i) => { const q = xy(p0[1], rad[i]); return [q[0], q[1], p0[0]]; }), labels: [[ascP[0], ascP[1], 'asc'], [mcP[0], mcP[1], 'mc']] };
    const wheelData = { sectors, ticks, cusps, planets, aspects, houseNums, axes };
    const safeBig3 = Array.isArray(who.big3) ? who.big3 : [['', ''], ['', ''], ['', '']];
    const big3 = [[PL.sun, 'Солнце', (safeBig3[0] && safeBig3[0][0]) || '', 'кто ты по сути', 'sun'], [PL.moon, 'Луна', (safeBig3[1] && safeBig3[1][0]) || '', 'что тебе нужно для спокойствия', 'moon'], [SYM[who.ascIdx] || SYM[0], 'Асцендент', (safeBig3[2] && safeBig3[2][0]) || '', 'каким тебя видят люди', 'asc']].map((b, i) => ({ img: b[0], label: b[1], sign: b[2], detail: b[3], border: i ? '1px solid ' + c.sep : '0', open: () => this.setState({ popup: 'planet_' + b[4] }) }));
    const highlights = (Array.isArray(who.highlights) ? who.highlights : []).map((h, i) => ({ n: i + 1, title: (h && h[0]) || '', text: (h && h[1]) || '', border: i ? '1px solid ' + c.sep : '0' }));
    const storyModes = [['story', 'Рассказ'], ['topics', 'По темам']].map(([k, label]) => Object.assign({ label, pick: () => this.setState({ story: k }) }, segW(s.story, k)));
    const DEMO_STORY_CHAPTERS = [
      {
        title: 'Главное о тебе',
        paras: [
          who.ch1 && who.ch1.p1 ? who.ch1.p1 : 'В тебе сочетаются спокойная наблюдательность и сильный внутренний стержень. Со стороны ты можешь казаться мягким и лёгким в общении, но внутри всегда точно чувствуешь, где твоё, а где чужое.',
          who.ch1 && who.ch1.p2 ? who.ch1.p2 : 'Ты редко суетишься по мелочам, зато когда дело действительно важно, умеешь собраться и довести его до конца без лишнего шума.',
        ],
        why: (who.ch1 && who.ch1.why) || 'Такое сочетание дают положение твоего Солнца, Луны и Асцендента: внешний образ и внутренний ритм дополняют друг друга.',
        tail: [(who.ch1 && who.ch1.p3) || 'Твоя главная опора - честность с собой: когда ты не идёшь против собственного ритма, нужные люди и решения находятся сами.'],
      },
      {
        title: 'Чувства и близость',
        paras: [
          'Ты привязываешься не быстро, зато по-настоящему. Поверхностные разговоры быстро утомляют: тебе важно чувствовать, что рядом свой человек, с которым не нужно притворяться и подбирать каждое слово.',
          'В близких отношениях ты часто замечаешь настроение партнёра раньше, чем он сам успевает его назвать. Но когда устаёшь, можешь уйти в тишину вместо того, чтобы прямо сказать, что тебе нужно.',
        ],
        why: 'За внутренний уют и эмоциональную реакцию в карте отвечают Луна и Венера - они показывают, что даёт тебе чувство тепла и безопасности.',
        tail: ['Не жди, что близкие сами догадаются о твоём состоянии: короткая честная фраза снимает половину напряжения за минуту.'],
      },
      {
        title: 'Как ты общаешься',
        paras: [
          'В разговоре ты ценишь смысл и живую интонацию, а не пустую болтовню. Тебе легко находить общий язык с самыми разными людьми, если чувствуешь с их стороны искренний интерес.',
          'При этом на резкий тон и давление ты реагируешь закрытостью: спорить криком тебе неинтересно, гораздо эффективнее спокойный разговор один на один.',
        ],
        why: 'Стиль речи, переписки и принятия решений задаёт твой Меркурий и его связи с другими планетами карты.',
        tail: ['Важные темы лучше обсуждать в спокойной обстановке и без спешки - тогда тебя слышат с первого раза.'],
      },
      {
        title: 'Сильные стороны',
        paras: [
          'Ты умеешь видеть картину целиком и чувствовать тонкие детали, мимо которых проходят остальные. Там, где другие паникуют или бросают на полпути, ты находишь неожиданно простое решение.',
          'Ещё один твой сильный козырь - вкус к качеству и живое воображение. Всё, за что ты берёшься с интересом, получается с душой и надолго запоминается людям.',
        ],
        why: 'Сильные стороны в карте видны по гармоничным связям личных планет и вершине карты - это таланты, которые включаются естественно.',
        tail: ['Не обесценивай то, что даётся тебе легко: именно это чаще всего и ценят в тебе другие.'],
      },
      {
        title: 'Работа и деньги',
        paras: [
          'Тебе важно понимать, зачем ты делаешь свою работу. Сухая рутина без живого смысла быстро вытягивает энергию, а вот там, где виден реальный результат и есть свобода манёвра, ты раскрываешься на полную.',
          'Деньги приходят к тебе лучше всего через личное мастерство, репутацию и доверие людей - жёсткие авантюры и спешка почти всегда работают хуже спокойной системы.',
        ],
        why: 'За доход, карьерный рост и профессиональный стиль отвечают второй и десятый дома карты, а также Юпитер и Сатурн.',
        tail: ['Не стесняйся прямо называть цену своего времени и регулярно пересматривать условия, когда вырос твой опыт.'],
      },
      {
        title: 'Куда ты растёшь',
        paras: [
          'С возрастом твоя главная точка роста - смелость выбирать себя без чувства вины. Чем спокойнее ты относишься к чужим ожиданиям, тем яснее становится свой собственный путь.',
          'Ты выигрываешь каждый раз, когда переходишь от долгих раздумий к простому первому шагу: в движении страхи исчезают гораздо быстрее.',
        ],
        why: 'Направление развития показывают лунные узлы и Сатурн: то, что поначалу требует усилия, со временем становится главной опорой.',
        tail: ['Не жди идеального момента - достаточно сделать один понятный шаг уже на этой неделе.'],
      },
    ];
    const DEMO_TOPIC_CHAPTERS = [
      {
        title: 'Любовь и отношения',
        paras: [
          'В любви тебе важнее живое тепло и надёжность, чем громкие обещания. Ты долго присматриваешься, но когда доверяешь человеку, становишься очень верным и внимательным партнёром.',
          'Больше всего сближают простые совместные ритуалы, честные разговоры и уважение к личному пространству друг друга.',
        ],
        why: 'Венера, Луна и седьмой дом показывают, каких партнёров ты притягиваешь и что помогает союзу оставаться крепким.',
        tail: ['Говори о своих желаниях прямо и мягко - так отношения становятся гораздо проще и теплее.'],
      },
      {
        title: 'Деньги и достаток',
        paras: [
          'Твой финансовый поток любит ясность и спокойный расчёт. Когда у тебя есть понятная цель и финансовая подушка, ты принимаешь в разы более удачные решения.',
          'Остерегайся трат на эмоциях или из желания кому-то угодить: деньги лучше всего возвращаются, когда вкладываешь их в своё развитие, здоровье и качество жизни.',
        ],
        why: 'Второй дом и Юпитер описывают твой естественный способ зарабатывать, копить и приумножать ресурсы.',
        tail: ['Держи отдельный резерв «на спокойствие» - он даёт тебе свободу не соглашаться на невыгодные варианты.'],
      },
      {
        title: 'Работа и призвание',
        paras: [
          'Ты сильнее всего в делах, где можно влиять на результат, придумывать решения и работать с людьми на равных. Слишком жёсткий микроменеджмент быстро убивает твой интерес.',
          'Твоя карьера растёт скачками через сильные проекты и правильное окружение - не держись слишком долго за место, которое давно перерос.',
        ],
        why: 'Середина неба (MC), Солнце и Марс показывают, в какой роли тебя замечают и за что готовы платить больше.',
        tail: ['Собирай вокруг себя людей, рядом с которыми хочется расти, и смелее показывай свои результаты.'],
      },
      {
        title: 'Семья и дом',
        paras: [
          'Дом для тебя - не просто стены, а место, где можно полностью выдохнуть и восстановить силы. Обстановка вокруг напрямую влияет на твоё настроение и даже на работоспособность.',
          'С родными важно беречь тёплую связь, но при этом мягко держать свои границы, чтобы чужие переживания не накрывали с головой.',
        ],
        why: 'Четвёртый дом и Луна показывают, какая атмосфера дома наполняет тебя энергией.',
        tail: ['Уделяй внимание мелочам уюта: свет, тишина и порядок в своём углу восстанавливают тебя быстрее любого отпуска.'],
      },
      {
        title: 'Друзья и окружение',
        paras: [
          'Тебе не нужны десятки случайных знакомых - гораздо ценнее два-три настоящих друга, с которыми можно и посмеяться, и помолчать. Ты чувствуешь фальшь за версту и быстро отдаляешься от людей, где много игры.',
          'При этом именно через друзей и живые рекомендации в твою жизнь чаще всего приходят неожиданные шансы и хорошие проекты.',
        ],
        why: 'Одиннадцатый дом и Меркурий отвечают за круг единомышленников и поддержку со стороны людей.',
        tail: ['Не пропадай надолго из поля зрения тех, кто тебе дорог: одно тёплое сообщение раз в пару недель творит чудеса.'],
      },
      {
        title: 'Энергия и отдых',
        paras: [
          'Твои силы расходуются не столько от самой работы, сколько от внутреннего напряжения, шума и незакрытых разговоров. Если игнорировать усталость, организм сам заставит тебя притормозить.',
          'Лучше всего тебя перезагружают смена картинки, прогулка без телефона, вода, хороший сон и время наедине с собой.',
        ],
        why: 'Шестой дом, Марс и Луна показывают твой естественный запас выносливости и способ восстановления.',
        tail: ['Ставь отдых в расписание так же серьёзно, как важные встречи - тогда и энергии хватит на всё.'],
      },
    ];
    const readMins = (paras) => {
      const words = (Array.isArray(paras) ? paras : []).join(' ').trim().split(/\s+/).filter(Boolean).length;
      return Math.max(1, Math.round(words / 135)) + ' мин';
    };
    const owned = !!(s.owned || plusOn);
    const rawRealCh = who.chReal ? (s.story === 'story' ? who.chReal.story : who.chReal.topics) : null;
    const rawChList = (Array.isArray(rawRealCh) && rawRealCh.length > 0)
      ? rawRealCh
      : (s.story === 'story' ? DEMO_STORY_CHAPTERS : DEMO_TOPIC_CHAPTERS).map((item, idx) => ({
          title: item.title,
          sub: readMins(item.paras.concat(item.tail || [])),
          locked: !(isMe ? owned : plusOn) && idx >= 2,
          paras: item.paras,
          why: item.why || '',
          tail: item.tail || [],
        }));
    const chapterVisual = (title, idx) => {
      const low = String(title || '').toLowerCase();
      if (/чувств|любов|пар|близост/.test(low)) return { icon: 'M12 20s-7.5-4.7-9.2-9.2C1.6 7.5 4 4.5 7.2 4.5c2 0 3.7 1.1 4.8 2.8 1.1-1.7 2.8-2.8 4.8-2.8 3.2 0 5.6 3 4.4 6.3C19.5 15.3 12 20 12 20z', bg: 'rgba(232,76,83,.13)', fg: '#E84C53' };
      if (/обща|реч|говор/.test(low)) return { icon: ic.chat, bg: 'rgba(59,130,246,.13)', fg: '#2563EB' };
      if (/деньг|ценн|доход|достат/.test(low)) return { icon: 'M12 3v18M16.5 7.5c0-1.9-2-3-4.5-3s-4.5 1.1-4.5 3 2 2.8 4.5 3.4 4.5 1.5 4.5 3.6-2 3-4.5 3-4.5-1.1-4.5-3', bg: 'rgba(22,163,74,.13)', fg: '#16A34A' };
      if (/работ|призван|карьер/.test(low)) return { icon: ic.briefcase, bg: 'rgba(217,119,6,.14)', fg: '#D97706' };
      if (/семь|дом|быт/.test(low)) return { icon: ic.home, bg: 'rgba(139,92,246,.14)', fg: '#7C3AED' };
      if (/друз|окруж/.test(low)) return { icon: ic.people, bg: 'rgba(14,165,233,.14)', fg: '#0284C7' };
      if (/здоров|сил|энерг|отдых/.test(low)) return { icon: 'M3 12h4l2.5-6 4 12 2.5-6H21', bg: 'rgba(16,185,129,.14)', fg: '#059669' };
      if (/главн|какой|какая|на самом деле|весь рассказ/.test(low)) return { icon: ic.sparkle, bg: 'rgba(91,108,224,.15)', fg: '#5B4FE0' };
      const fallbackIcons = [ic.sparkle, ic.heart, ic.chat, ic.sun, ic.briefcase, ic.people];
      return { icon: fallbackIcons[idx % fallbackIcons.length], bg: c.accentSoft, fg: c.accent };
    };
    const chapters = rawChList.map((item, i) => {
      const title = item.title;
      const writing = !who.chReal && s.fresh && i >= s.ready && i < 2;
      const locked = Boolean(item.locked);
      const vis = chapterVisual(title, i);
      const dur = item.sub || readMins(item.paras || []);
      const overLine = (s.story === 'story' ? ('Глава ' + (i + 1) + ' из ' + rawChList.length) : ('Тема ' + (i + 1) + ' из ' + rawChList.length)) + (dur ? ' · ' + dur : '');
      const openPayload = {
        idx: i,
        mode: s.story,
        over: overLine,
        title,
        sub: dur,
        paras: Array.isArray(item.paras) && item.paras.length ? item.paras : ['Этот раздел скоро дополнится.'],
        why: item.why || '',
        tail: Array.isArray(item.tail) ? item.tail : [],
      };
      return {
        n: i + 1, title, icon: vis.icon, writing, locked, showSub: !writing,
        sub: locked ? 'Откроется в Premium или с картой' : (s.fresh && !who.chReal && i < s.ready ? 'Готово · ' + dur : dur),
        chev: !locked && !writing,
        numBg: locked ? c.fill : vis.bg,
        numFg: locked ? c.label3 : vis.fg,
        border: i ? '1px solid ' + c.sep : '0',
        lockAnim: s.catRun ? (i === 2 ? 'nbTileOut .35s ease forwards' : 'rowLockOut 4.5s ease forwards') : 'none',
        openPayload,
        open: () => (locked ? this.setState({ popup: isMe ? 'buyNatal' : 'buyOther' }) : this.setState({ screen: 'chapter', chOpen: openPayload }, () => { if (this.scroller) this.scroller.scrollTop = 0; })),
      };
    });
    const buyRow = isMe ? (!owned && !s.catRun) : !plusOn;
    const degTxt = (lon) => { const v = ((lon % 30) + 30) % 30; let d0 = Math.floor(v), m0 = Math.round((v - d0) * 60); if (m0 === 60) { d0 += 1; m0 = 0; } return d0 + '°' + (m0 < 10 ? '0' : '') + m0 + '′'; };
    const positions = NAT.map((p, i) => ({ hasImg: true, img: PL[p[0]], hasBadge: false, badge: '', planet: p[2], sign: p[3], deg: p[4], house: String(p[5] || '').replace(' дом', ''), border: i ? '1px solid ' + c.sep : '0', open: () => this.setState({ popup: 'planet_' + p[0] }) }))
      .concat([['asc', 'AC', 'Асцендент', ASC, '1'], ['mc', 'MC', 'Середина неба', CUSPS[9], '10']].map((x) => ({ hasImg: false, img: '', hasBadge: true, badge: x[1], planet: x[2], sign: SIGNS.ru[Math.floor((((x[3] % 360) + 360) % 360) / 30)], deg: degTxt(x[3]), house: x[4], border: '1px solid ' + c.sep, open: () => this.setState({ popup: 'planet_' + x[0] }) })));

    // matrix
    const k = 350 / 350;
    const ms = s.mstep;
    const node = (x, y, v, step, kind) => { const vis = ms >= step; const big = kind === 'center'; const col = kind === 'gold' ? '#E2A93E' : kind === 'pink' ? '#8B5CF6' : '#5B6CE0'; const sz = big ? 60 : kind === 'small' ? 26 : 36; return { x: (x * k) + 'px', y: (y * k) + 'px', s: sz + 'px', m: (-sz / 2) + 'px 0 0 ' + (-sz / 2) + 'px', v, bg: big ? 'radial-gradient(circle at 40% 35%, #8FA0FF, #4A57C4)' : c.paper, bd: big ? '0' : (kind === 'small' ? '1.5px solid ' + col : '2.5px solid ' + col), sh: big ? '0 0 0 8px rgba(91,108,224,.16), 0 12px 24px -8px rgba(74,87,196,.7)' : '0 4px 10px -4px rgba(0,0,0,.18)', fg: big ? '#ffffff' : c.label, fs: big ? '24px' : (kind === 'small' ? '11px' : '15px'), o: vis ? '1' : '0', tf: vis ? 'scale(1)' : 'scale(.3)' }; };
    const mv = who.mxV;
    const mxNodes = [node(28, 175, mv[0], 1), node(175, 28, mv[1], 2), node(322, 175, mv[2], 3), node(175, 322, mv[3], 4), node(175, 175, mv[4], 5, 'center'), node(71, 71, mv[5], 6, 'gold'), node(279, 71, mv[6], 6, 'gold'), node(279, 279, mv[7], 6, 'gold'), node(71, 279, mv[8], 6, 'gold'), node(175, 268, mv[9], 6, 'small'), node(175, 228, mv[10], 6, 'small'), node(268, 228, mv[11], 6, 'pink'), node(228, 268, mv[12], 6, 'pink')];
    const STEPS = who.steps;
    const MXS = who.mxs;
    const mx = { nodes: mxNodes, o2: ms >= 2 ? '1' : '0', o3: ms >= 3 ? '1' : '0', o5: ms >= 6 ? '1' : '0', o6: ms >= 6 ? '1' : '0', stepOver: STEPS[Math.min(ms, 6)][0], stepText: STEPS[Math.min(ms, 6)][1], sections: MXS.map((m, i) => { const lockedM = isMe ? (i >= 3 && !plusOn) : (m[3] && !plusOn); return { nums: m[0], title: m[1], text: m[2], detail: m[4] || '', locked: lockedM, open2: !lockedM, isOpen: s.mxOpen === m[1] && !lockedM, chipBg: lockedM ? c.fill : 'rgba(91,108,224,.12)', chipFg: lockedM ? c.label3 : '#5B6CE0', border: i ? '1px solid ' + c.sep : '0', open: () => (lockedM ? (isMe ? this.setState({ screen: 'plus' }) : this.setState({ popup: 'buyOther' })) : this.setState({ mxOpen: s.mxOpen === m[1] ? '' : m[1] })) }; }) };

    // numbers
    const PY = who.py;
    const pyth = PY.map((p, i) => ({ digits: p[0], label: p[1], fg: p[2] >= 3 ? '#5B4FE0' : (p[2] === 0 ? c.label3 : c.label), br: i % 3 < 2 ? '1px solid ' + c.sep : '0', bb: i < 6 ? '1px solid ' + c.sep : '0', delay: (i * 0.06).toFixed(2) + 's', open: () => this.setState({ popup: 'pyth_' + i }) }));
    const askChips = who.askChips;
    const SPREADS = TAROT_SPREAD_DEFS.map((d0) => [d0.id, String(d0.count), d0.title, d0.sub, d0.price]);
    // runes, numbers of the day and of the name, chinese horoscope, promo on Today
    const RUNES = [["fehu","Феху","Достаток и удача","M7 3V27M7 11L15 4M7 18L15 11","Феху - руна достатка, уюта и приятной прибыли. Сегодня жизнь щедра на добрые знаки: удачные покупки, подарки судьбы или просто тёплое ощущение, что у тебя всего хватает.","Поблагодари жизнь за то хорошее, что уже рядом, и позволь себе маленькую приятную покупку."],["uruz","Уруз","Прилив сил","M6 27V3L14 10V27","Уруз - руна живой энергии, бодрости и крепкого здоровья. Сегодня чувствуешь больше уверенности и внутреннего огня - всё получается смелее и легче, чем вчера.","Пройдись на свежем воздухе или сделай что-то бодрое в своё удовольствие - тело скажет спасибо."],["thurisaz","Турисаз","Мудрая осторожность","M7 3V27M7 9L14 15L7 21","Турисаз - руна защиты и здравого смысла. Если на пути попадётся колючая мелочь или чьё-то резкое настроение, не отвечай тем же - спокойно обойди, и день останется светлым.","Если кто-то сегодня не в духе - просто улыбнись и не принимай это на свой счёт."],["ansuz","Ансуз","Добрая весть","M7 3V27M7 5L16 11M7 12L16 18","Ансуз - руна тёплого слова, хороших новостей и живого общения. Сегодня особенно удачны искренние разговоры, приятные сообщения и неожиданные подсказки, которые приходят прямо вовремя.","Напиши или позвони тому, о ком сегодня вспомнишь с теплом - разговор выйдет очень душевным."],["raidho","Райдо","Счастливая дорога","M6 3V27M6 5L14 10L6 15L15 27","Райдо - руна доброго пути и приятного движения. Сегодня хорошо идут прогулки, поездки и любые перемены обстановки - ты идёшь в верную сторону, и дорога открыта.","Смени обстановку хотя бы ненадолго - свежий ветер и движение сегодня приносят удачу."],["kenaz","Кеназ","Искра вдохновения","M14 5L6 15L14 25","Кеназ - руна мягкого света, озарения и творческой искры. Сегодня вдруг становится понятно то, что раньше путало, а в голове рождаются яркие и по-настоящему красивые мысли.","Удели время тому, что искренне радует душу - творчеству, любимой книге или интересному разговору."],["gebo","Гебо","Дар и взаимность","M5 5L15 25M15 5L5 25","Гебо - руна щедрого обмена, дружбы и любви. Сегодня всё хорошее работает в обе стороны: тёплое отношение, внимание и доброта, которыми ты делишься, возвращаются сторицей.","Сделай кому-то маленький добрый жест или скажи искренний комплимент - день сразу станет ярче."],["wunjo","Вуньо","Радость и лёгкость","M7 3V27M7 5L15 10L7 15","Вуньо - самая светлая руна счастья, улыбок и душевного уюта. Сегодня всё складывается удивительно легко, хочется радоваться простым мелочам и проводить время со своими людьми.","Побалуй себя тем, что давно поднимает настроение, и поделись улыбкой с тем, кто рядом."],["hagalaz","Хагалаз","Свежий ветер перемен","M6 3V27M14 3V27M6 10L14 19","Хагалаз - руна внезапного обновления, как летний ливень, после которого воздух становится чистым. Если планы чуть поменяются - не расстраивайся: освобождается место для чего-то лучшего.","Не переживай, если что-то пойдёт не по расписанию - импровизация сегодня окажется даже приятнее."],["nauthiz","Наутиз","Беречь себя","M10 3V27M5 11L15 19","Наутиз - руна бережного отношения к себе и своим силам. Сегодня не нужно никому ничего доказывать и стараться успеть за всех - выбирай только то, что действительно нужно именно тебе.","Оставь лишние заботы на потом и подари себе сегодня спокойный, бережный вечер."],["isa","Иса","Спокойная тишина","M10 3V27","Иса - руна тихого зимнего спокойствия и ясной головы. Сегодня не время для гонки: пусть события идут своим чередом, а ты спокойно выдохни и насладись тишиной.","Никуда не торопись - позволь себе сегодня тихий, уютный ритм без спешки."],["jera","Йера","Сладкий плод","M11 4L6 11L11 15M9 15L14 19L9 26","Йера - руна доброго урожая и заслуженной радости. Сегодня можно увидеть приятные плоды того, во что ты раньше вкладывал душу - время улыбнуться и порадоваться за себя.","Вспомни пару вещей, которыми ты в себе гордишься, и отметь этот день чем-то приятным."],["eihwaz","Эйваз","Внутренняя опора","M10 4V26M10 4L15 9M10 26L5 21","Эйваз - руна крепких корней и спокойной уверенности. Что бы ни происходило вокруг, внутри у тебя есть тихая, надёжная опора - ты гораздо сильнее и мудрее, чем иногда кажется.","Не сомневайся в себе - ты уже прошёл большой путь и можешь спокойно на себя опираться."],["perthro","Перт","Приятный сюрприз","M6 4V26M6 4L14 9L10 15L14 21L6 26","Перт - руна счастливой загадки и доброго случая. Сегодня мир может порадовать неожиданным совпадением, тёплой встречей или маленьким чудом, которого ты совсем не ждал.","Не загадывай всё по минутам - позволь сегодняшнему дню приятно тебя удивить."],["algiz","Альгиз","Тёплая защита","M10 4V26M10 12L4 5M10 12L16 5","Альгиз - руна оберега и доброго ангела за плечом. Сегодня ты под надёжной защитой: интуиция мягко подскажет, куда идти, а всё лишнее и недоброе пройдёт стороной.","Спокойно отказывайся от того, что тебе не по душе, и оставайся рядом с теми, с кем тепло."],["sowilo","Совило","Солнечный успех","M14 4L6 14L14 16L6 26","Совило - руна яркого солнца, тепла и чистого везения. Сегодня вокруг больше света: настроение поднимается, люди тянутся к твоей улыбке, а задуманное складывается на редкость удачно.","Выйди навстречу свету и хорошему настроению - сегодня твой оптимизм притягивает удачу."],["tiwaz","Тейваз","Смелость и победа","M10 4V26M4 11L10 4L16 11","Тейваз - руна честного сердца, достоинства и красивой победы. Сегодня правда и прямота на твоей стороне: когда поступаешь по совести, всё складывается чисто и удачно.","Поступай так, как подсказывает совесть и достоинство - это принесёт самую верную удачу."],["berkano","Беркана","Нежность и расцвет","M6 3V27M6 5L14 10L6 15L14 20L6 25","Беркана - руна весны, заботы и мягкого обновления. Сегодня особенно хорошо окружить теплом себя, близких и дом - всё, к чему ты прикасаешься с любовью, буквально расцветает.","Подари себе сегодня немного заботы и уюта - от этого сразу прибавится сил и света."],["ehwaz","Эваз","Вместе легче","M5 26V5L10 12L15 5V26","Эваз - руна доверия, согласия и тёплого партнёрства. Сегодня особенно приятно и легко быть вдвоём или в компании своих - вместе всё получается веселее, быстрее и душевнее.","Проведи время с близким человеком или позови друга на чашку чая - вместе сегодня особенно хорошо."],["mannaz","Манназ","Тёплые люди рядом","M5 26V5L15 15M15 26V5L5 15","Манназ - руна искренней дружбы и человеческого тепла. Сегодня главная радость приходит через общение: случайная улыбка, добрый разговор или поддержка своих людей согреют на весь день.","Позвони близкому человеку просто чтобы узнать, как у него дела - такой звонок порадует вас обоих."],["laguz","Лагуз","Чуткое сердце","M7 3V27M7 5L15 12","Лагуз - руна живой воды, нежности и тонкого чутья. Сегодня сердце подсказывает точнее любых расчётов: если на душе легко и спокойно - значит ты выбрал самую верную дорогу.","Доверься своему первому тёплому чувству и порадуй себя тем, что успокаивает и радует сердце."],["ingwaz","Ингуз","Светлое обновление","M10 5L16 15L10 25L4 15Z","Ингуз - руна обновления и добрых перемен. Старый период мягко остаётся позади, на душе становится легче, и в жизни открывается место для свежих радостей и новых событий.","Отпусти старые переживания с лёгким сердцем - впереди открывается приятная новая страница."],["dagaz","Дагаз","Ясный рассвет","M4 6V24L16 6V24Z","Дагаз - руна рассвета и счастливой перемены. Как после ночи всегда приходит солнечное утро, так и сегодня тревоги рассеиваются, а жизнь поворачивается к тебе самой светлой стороной.","Встречай новый день с улыбкой и открытым сердцем - в нём уже прячется приятный поворот."],["othala","Отал","Тепло родного дома","M10 3L15 10L5 24M10 3L5 10L15 24","Отал - руна дома, семьи и надёжных корней. Сегодня самые светлые силы приходят от родных стен, любимых привычек и тепла близких - там, где тебя любят просто за то, что ты есть.","Устрой себе тёплый уютный вечер дома или позвони родным, чтобы просто услышать их голос."]];
    const RUNE_IX = Object.fromEntries(RUNES.map((r0, i) => [r0[0], i]));
    const RR = {"q": "Что мне важно понять про работу?", "chips": ["Что мне важно понять про работу?", "Что ждёт в отношениях?", "Как пройдёт этот месяц?"], "cast": [["Что было", "nauthiz", "Долго приходилось терпеть то, что давно не подходит: нагрузку, условия, людей. Зато теперь понятно, что для тебя важно на самом деле."], ["Что есть", "raidho", "Всё уже сдвинулось: ты присматриваешься, ищешь, говоришь с людьми. Путь выбран верно, главное не останавливаться."], ["К чему идёт", "jera", "Результат будет, но не сразу. То, что начнётся этой осенью, принесёт плоды к весне."]], "meaning": "Руны не советуют уходить резко. Старое терпение закончилось, новый путь уже начат, и он окупится, если дать ему время.", "advice": "Запиши, чего ты хочешь от работы через полгода, и сверяйся с этим списком перед каждым решением."};
    const NUM_DAY = NUM_DAY_RICH.map((d0) => [d0.title, d0.short]), NUM_DAY_TX = {"en": ["A day to begin", "A day to agree", "A day to talk", "A day for order", "A day for change", "A day for loved ones", "A day to reflect", "A day for business", "A day to finish"], "es": ["Un día para empezar", "Un día para acordar", "Un día para hablar", "Un día de orden", "Un día de cambios", "Un día para los tuyos", "Un día para pensar", "Un día de negocios", "Un día para cerrar"]};
    const NUM_MONTH = [["Месяц начал", "Время запускать то, что давно ждёт своей очереди."], ["Месяц терпения и договорённостей", "Дела идут медленнее, зато легче договариваться и находить союзников."], ["Месяц общения", "Больше встреч, разговоров и идей. Хорошо учиться и показывать себя."], ["Месяц работы", "Время для порядка, планов и рутины, которая потом окупится."], ["Месяц перемен", "Планы могут меняться на ходу. Хорошо для поездок и нового опыта."], ["Месяц семьи", "В центре дом и близкие. Хорошо решать бытовые вопросы и мириться."], ["Месяц тишины", "Меньше суеты, больше мыслей. Хорошо учиться и отдыхать."], ["Месяц результатов", "Хорошо для денег, карьеры и серьёзных решений."], ["Месяц итогов", "Время завершать и отпускать то, что отжило своё."]], NUM_MONTH_SHORT = ["начала", "терпение", "общение", "работа", "перемены", "семья", "тишина", "результаты", "итоги"];
    const NUM_NAME = [["Лидер", "Имя звучит решительно: от тебя ждут первого шага и прямого слова."], ["Миротворец", "Имя звучит мягко: рядом с тобой спокойно, тебе легко доверяют."], ["Рассказчик", "Имя звучит ярко: тебя запоминают по словам, шуткам и идеям."], ["Опора", "Имя звучит надёжно: на тебя полагаются, потому что ты доводишь дела до конца."], ["Искатель", "Имя звучит живо: тебе быстро становится скучно, зато новое даётся легко."], ["Хранитель", "Имя звучит тепло: к тебе идут за советом и заботой."], ["Мыслитель", "Имя звучит загадочно: ты не всё говоришь вслух и видишь глубже других."], ["Организатор", "Имя звучит весомо: тебе доверяют деньги, людей и важные решения."], ["Наставник", "Имя звучит широко: ты думаешь о других и умеешь видеть главное."]], NUM_NAME_OTHER = [["Лидер", "Имя звучит решительно: от {pn} ждут первого шага и прямого слова."], ["Миротворец", "Имя звучит мягко: рядом с {ins} спокойно, {dat} легко доверяют."], ["Рассказчик", "Имя звучит ярко: {acc} запоминают по словам, шуткам и идеям."], ["Опора", "Имя звучит надёжно: на {pn} полагаются, потому что {nom} доводит дела до конца."], ["Искатель", "Имя звучит живо: {dat} быстро становится скучно, зато новое даётся легко."], ["Хранитель", "Имя звучит тепло: к {datn} идут за советом и заботой."], ["Мыслитель", "Имя звучит загадочно: {nom} не всё говорит вслух и видит глубже других."], ["Организатор", "Имя звучит весомо: {dat} доверяют деньги, людей и важные решения."], ["Наставник", "Имя звучит широко: {nom} думает о других и умеет видеть главное."]], NUM_NAME_GROW = [["Решительность и умение вести за собой", "Слушать других и не решать за них"], ["Чуткость и умение мирить", "Говорить о своих желаниях, а не только подстраиваться"], ["Лёгкость, юмор и умение вдохновлять", "Доводить начатое до конца"], ["Надёжность и порядок", "Разрешать себе перемены и отдых"], ["Смелость и любопытство", "Не бросать дела на середине"], ["Забота и ответственность", "Не брать на себя чужие задачи"], ["Глубина и наблюдательность", "Делиться мыслями и чаще просить о помощи"], ["Хватка и умение довести дело до результата", "Не держать всё под контролем"], ["Широта взглядов и доброта", "Беречь силы и говорить «нет»"]];
    const NUM_PAIR = {"same": ["Одно число", "Похожие ценности и общий ритм. Легко понимать друг друга, но и спорить о том же самом."], "g0": ["Легко вместе", "Оба ценят свободу и своё мнение. Интересно вместе, если не давить друг на друга."], "g1": ["Легко вместе", "Оба надёжные и практичные. Вместе хорошо строить планы, дом и общее дело."], "g2": ["Легко вместе", "Оба живут чувствами и заботой. Тепло вместе, важно только не утонуть в эмоциях вдвоём."], "g0-g1": ["Дополняют друг друга", "Один ищет свободу, другой порядок. Получается, если договориться о правилах."], "g0-g2": ["Дополняют друг друга", "Один думает, другой чувствует. Интересно вместе, но сказанное не всегда понимается одинаково."], "g1-g2": ["Дополняют друг друга", "Один строит, другой согревает. Хорошо для дома и семьи, если ценить вклад друг друга."]}, NUM_FULL = ["Год по месяцам: все 12 месяцев 2026", "Пары по числам с близкими", "Число имени: сильные стороны и над чем работать", "Простые слова, без мистики и страшилок"];
    const CN = [["Крыса", "f", "鼠", "Находчивая и быстрая: видит выгоду там, где другие проходят мимо. Ценит своих и умеет копить.", "Лошадь стоит напротив Крысы, поэтому год с напряжением. Лучше не рисковать деньгами и держаться проверенных людей."], ["Бык", "m", "牛", "Терпеливый и надёжный: делает медленно, но на века. Не любит, когда торопят.", "Год быстрый, а Бык любит без спешки. Получится, если не спорить с переменами, а встроить их в свой план."], ["Тигр", "m", "虎", "Смелый и прямой: бросается в бой за своих. Не терпит, когда им командуют.", "Хороший год: Лошадь и Тигр союзники. Смелые шаги в работе и любви получатся."], ["Кролик", "m", "兔", "Мягкий и дипломатичный: умеет сгладить любой спор. Ценит уют и спокойствие.", "Спокойный год без резких поворотов. Хорошо заняться домом и тем, что радует."], ["Дракон", "m", "龍", "Яркий и уверенный: любит большие цели и внимание. Заражает других своей энергией.", "Энергии много, но не всё пойдёт по плану. Помогут союзники: не тяни всё в одиночку."], ["Змея", "f", "蛇", "Мудрая и спокойная: сначала думает, потом делает. Хорошо чувствует людей и редко в них ошибается.", "Год требует скорости, а Змея любит подумать. Хорошо для учёбы и новых связей, а большие решения лучше принимать без спешки."], ["Лошадь", "f", "馬", "Свободная и быстрая: любит движение, новых людей и перемены. Скучает в рутине.", "Год своего знака: энергии много, но легко перегореть. Выбирай главное и береги силы."], ["Коза", "f", "羊", "Творческая и добрая: тонко чувствует красоту. Лучше раскрывается, когда рядом поддержка.", "Лошадь и Коза дружат, поэтому год мягкий. Хорошо для творчества, отношений и дома."], ["Обезьяна", "f", "猴", "Умная и весёлая: найдёт выход из любой ситуации. Быстро учится и так же быстро скучает.", "Год активный, и Обезьяне это нравится. Новые знакомства и поездки принесут пользу."], ["Петух", "m", "雞", "Честный и собранный: любит порядок и говорит правду в лицо. Замечает любую мелочь.", "Год шумный, а Петух любит порядок. Получится, если не пытаться всё контролировать."], ["Собака", "f", "狗", "Верная и справедливая: защищает своих и не терпит фальши. На неё можно положиться.", "Хороший год: Лошадь и Собака союзники. Время для смелых решений и новых друзей."], ["Свинья", "f", "豬", "Щедрая и открытая: умеет радоваться жизни и делиться. Верит людям, иногда слишком.", "Ровный год. Хорошо для денег и отдыха, а в спорах лучше уступать."]], CN_GEN = ["Крысы", "Быка", "Тигра", "Кролика", "Дракона", "Змеи", "Лошади", "Козы", "Обезьяны", "Петуха", "Собаки", "Свиньи"], CN_EL = [["Металл", "Металлический", "Металлическая", "#8A94A6", "Металл даёт твёрдость и честность: держишь слово и не любишь полумер."], ["Вода", "Водяной", "Водяная", "#3A7BD5", "Вода даёт гибкость и чутьё: легко подстраиваешься и понимаешь людей."], ["Дерево", "Деревянный", "Деревянная", "#2FA36B", "Дерево даёт рост и доброту: тянешься к новому и помогаешь расти другим."], ["Огонь", "Огненный", "Огненная", "#F08A3C", "Огонь даёт страсть и смелость: зажигаешь других и действуешь быстро."], ["Земля", "Земляной", "Земляная", "#C9973B", "Земля даёт опору и терпение: на тебя можно положиться, ты строишь надолго."]], CN_REL = {"trine": ["Союзники", "Одна команда: похожие цели и общий ритм. Легко понимать друг друга без долгих объяснений."], "friend": ["Тайные друзья", "Разные, но тянутся друг к другу. Каждый даёт другому то, чего ему не хватает."], "same": ["Похожие", "Одно животное: много общего, но и одинаковые слабые места. Важно не соревноваться."], "neutral": ["Ровно", "Без особой тяги и без острых углов. Всё решает умение договариваться."], "harm": ["Трения", "Мелкие обиды копятся незаметно. Помогает говорить о них сразу, пока они маленькие."], "clash": ["Противоположности", "Разный взгляд на жизнь, поэтому искрит. Это притягивает, если уважать разницу."]};
    const CNY = [131,219,208,129,216,204,125,213,202,122,210,130,218,206,126,214,203,123,211,201,220,208,128,216,205,124,213,202,123,210,130,217,206,126,214,204,124,211,131,219,208,127,215,205,125,213,202,122,210,129,217,206,127,214,203,124,212,131,218,208,128,215,205,125,213,202,121,209,130,217,206,127,215,203,123,211,131,218,207,128,216,205,125,213,202,220,209,129,217,206,127,215,204,123,210,131,219,207,128,216,205,124,212,201,122,209,129,218,207,126,214,203,123,210,131,219,208,128,216,205,125,212,201,122,210,129,217,206,126,213,203,123,211,131,219,208,128,215,204,124,212,201,122,210,130,217,206,126,214,202,123,211,201,219,208,128,215,204,124,212,202,121,209,129,217,205,126,214,203,123,211,131,219,207,127,215,205,124,212,202,122,209,129,217,206,126,214,203,124,210,130,218,207,127,215,205,125,212,201,121,209,129];
    const digSum = (n) => String(n).split('').reduce((a, b) => a + Number(b), 0);
    const redNum = (n) => { let v = n; while (v > 9) v = digSum(v); return v; };
    const BD = { me: (REAL && REAL.birthParts) || (testPerson==='dariya'?[12,8,1994]:[6,3,1989]), dariya: [12, 8, 1994], nika: [7, 1, 1996], mark: [3, 9, 1992], olya: [14, 10, 1994], artem: [4, 6, 1991], sasha: [2, 4, 1993] };
    if (REAL_PEOPLE) REAL_PEOPLE.forEach((p0) => { if (p0.birth) BD[p0.key] = p0.birth; });
    const mskHomeNow = new Date(Date.now() + 3 * 3600000);
    const M_GEN_HOME = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
    const M_NOM_LOW = ['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'];
    const WD_CAP_HOME = ['Воскресенье','Понедельник','Вторник','Среда','Четверг','Пятница','Суббота'];
    const homeDate = {
      year: mskHomeNow.getUTCFullYear(),
      day: mskHomeNow.getUTCDate(),
      month: mskHomeNow.getUTCMonth() + 1,
      label: mskHomeNow.getUTCDate() + ' ' + M_GEN_HOME[mskHomeNow.getUTCMonth()],
      fullLabel: WD_CAP_HOME[mskHomeNow.getUTCDay()] + ', ' + mskHomeNow.getUTCDate() + ' ' + M_GEN_HOME[mskHomeNow.getUTCMonth()],
      monthName: M_NOM_LOW[mskHomeNow.getUTCMonth()],
    };
    const bdOf = (k) => BD[k] || BD.me;
    const lpOf = (k) => { const b = bdOf(k); return redNum(digSum(b[0]) + digSum(b[1]) + digSum(b[2])); };
    const pyOf = (k) => { const b = bdOf(k); return redNum(digSum(b[0]) + digSum(b[1]) + digSum(homeDate.year)); };
    const pmOf = (k, m) => redNum(pyOf(k) + digSum(m));
    const pdOf = (k) => redNum(pmOf(k, homeDate.month) + digSum(homeDate.day));
    const LETTERS = 'абвгдеёжзийклмнопрстуфхцчшщъыьэюя';
    const letterNum = (ch) => { const lc = ch.toLowerCase(); const i = LETTERS.indexOf(lc); if (i >= 0) return (i % 9) + 1; const j = 'abcdefghijklmnopqrstuvwxyz'.indexOf(lc); return j >= 0 ? (j % 9) + 1 : 0; };
    const nameNum = (nm) => { const ls = nm.split('').filter((ch) => letterNum(ch) > 0).map((ch) => ({ ch: ch.toUpperCase(), n: String(letterNum(ch)) })); const sum = ls.reduce((a, x) => a + Number(x.n), 0); return { ls, sum, n: Math.max(1, redNum(sum)) }; };
    const cnOf = (b) => { const ny = CNY[b[2] - 1900] || 204; const y = b[1] * 100 + b[0] < ny ? b[2] - 1 : b[2]; return { y, a: ((y - 4) % 12 + 12) % 12, e: Math.floor((y % 10) / 2) }; };
    const cnK = (k) => cnOf(bdOf(k));
    const cnAdj = (x) => CN_EL[x.e][CN[x.a][1] === 'm' ? 1 : 2] + ' ' + CN[x.a][0];
    const CN_HARM = [[0, 7], [1, 6], [2, 5], [3, 4], [8, 11], [9, 10]], CN_FRIEND = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]];
    const inPairs = (list, a, b) => list.some((q) => (q[0] === a && q[1] === b) || (q[0] === b && q[1] === a));
    const cnRel = (a, b) => (a === b ? 'same' : a % 4 === b % 4 ? 'trine' : inPairs(CN_FRIEND, a, b) ? 'friend' : (a + 6) % 12 === b ? 'clash' : inPairs(CN_HARM, a, b) ? 'harm' : 'neutral');
    const numGroup = (n) => ([1, 5, 7].indexOf(n) >= 0 ? 0 : [2, 4, 8].indexOf(n) >= 0 ? 1 : 2);
    const numPairKey = (x, y) => { const gx = numGroup(x), gy = numGroup(y); return x === y ? 'same' : gx === gy ? 'g' + gx : 'g' + Math.min(gx, gy) + '-g' + Math.max(gx, gy); };
    const stoneOf = (k) => { const r0 = RUNES[RUNE_IX[k]]; return { key: k, d: r0[3], name: r0[1], kw: r0[2], text: r0[4], advice: r0[5] }; };
    const bigStone = (d) => ({ d, w: '78px', h: '94px', gw: '34px', gh: '51px', rot: '-4deg', delay: '0s' });
    const numGrad = sky ? 'linear-gradient(160deg,#FFFFFF 0%,#D9E4FF 100%)' : (dark ? 'linear-gradient(160deg,#9DB7FF 0%,#C9B2FF 100%)' : 'linear-gradient(160deg,#2C5BEA 0%,#8B5CF6 100%)');
    const popNumGrad = dark ? 'linear-gradient(160deg,#9DB7FF 0%,#C9B2FF 100%)' : 'linear-gradient(160deg,#2C5BEA 0%,#8B5CF6 100%)';
    // Today: number and rune of the day, always for the account owner
    const myPY = pyOf('me'), myPM = pmOf('me', homeDate.month), myPD = pdOf('me');
    const myCalc = (() => { const b = BD.me; const ds = String(b[0]).split('').concat(String(b[1]).split(''), String(homeDate.year).split('')); const sm = ds.reduce((a, x) => a + Number(x), 0); return b[0] + ' ' + M_GEN_HOME[Math.max(0, (b[1] || 1) - 1)] + ' + ' + homeDate.year + ': ' + ds.join(' + ') + ' = ' + sm + (sm > 9 ? ' -> ' + redNum(sm) : ''); })();
    const mskHomeKey = mskHomeNow.getUTCFullYear() + '-' + String(mskHomeNow.getUTCMonth() + 1).padStart(2, '0') + '-' + String(mskHomeNow.getUTCDate()).padStart(2, '0');
    const copyFairStr = (val, okMsg) => {
      try {
        if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(val).then(() => this.toast(okMsg)).catch(() => this.toast(okMsg));
          return;
        }
      } catch {}
      this.toast(okMsg);
    };
    const runeTrioChoices = (REAL && REAL.dayRune && Array.isArray(REAL.dayRune.choices) && REAL.dayRune.choices.length === 3)
      ? REAL.dayRune.choices
      : dayRuneTrio('preview:' + testPerson, mskHomeKey).map((r0) => ({ slug: r0.slug, name: r0.name, keyword: r0.keyword, text: r0.day, advice: r0.advice }));
    let savedRunePick = null;
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const rawRp = JSON.parse(window.localStorage.getItem('nebo_day_rune_pick_v1') || 'null');
        if (rawRp && rawRp.date === mskHomeKey && (rawRp.pick === 0 || rawRp.pick === 1 || rawRp.pick === 2)) savedRunePick = rawRp.pick;
      }
    } catch {}
    const runePickedToday = savedRunePick !== null || s.runeCardDone || s.runeCardPick === 0 || s.runeCardPick === 1 || s.runeCardPick === 2;
    const runePickedIdx = (savedRunePick !== null) ? savedRunePick : ((s.runeCardPick === 0 || s.runeCardPick === 1 || s.runeCardPick === 2) ? s.runeCardPick : 1);
    const chosenRuneItem = runeTrioChoices[runePickedIdx] || runeTrioChoices[1];
    const dayRuneSlug = chosenRuneItem && RUNE_IX[chosenRuneItem.slug] !== undefined ? chosenRuneItem.slug : (REAL && RUNE_IX[REAL.runeSlug] !== undefined ? REAL.runeSlug : 'ansuz');
    const dayRuneS = stoneOf(dayRuneSlug);
    const dayRuneTheme = getRuneDayTheme(dayRuneSlug, L);
    const dayRuneProofRaw = (REAL && REAL.dayRune && REAL.dayRune.proof)
      ? REAL.dayRune.proof
      : buildDayRuneProof(runeTrioChoices, mskHomeKey, 'preview:' + testPerson);
    const openDayRune = () => this.setState({ runeCard: runePickedToday ? 2 : 0, runeCardProofOpen: false, fairPreOpen: false, popup: null });
    const runeCard = {
      on: s.runeCard >= 0,
      fan: s.runeCard === 0,
      face: s.runeCard >= 1,
      layout: s.runeCard === 0 ? 'fan' : 'face',
      proofOpen: s.runeCard >= 1 && !!s.runeCardProofOpen,
      openProof: () => this.setState({ runeCardProofOpen: true }),
      closeProof: () => this.setState({ runeCardProofOpen: false }),
      close: () => this.setState({ runeCard: -1, runeCardProofOpen: false, runeCardDone: s.runeCardDone || s.runeCard >= 1 }),
      title: s.runeCard === 0 ? 'Выбери свой камень' : dayRuneS.name,
      kw: dayRuneS.kw,
      themeLabel: dayRuneTheme.label,
      themeBg: dayRuneTheme.bg,
      themeBorder: dayRuneTheme.border,
      themeFg: dayRuneTheme.fg,
      themeDot: dayRuneTheme.dot,
      themeCardBg: dayRuneTheme.cardBg,
      themeCardBorder: dayRuneTheme.cardBorder,
      adviceLabel: localText('Совет дня', 'Daily advice', 'Consejo del día'),
      d: dayRuneS.d,
      text: dayRuneS.text,
      advice: dayRuneS.advice,
      goSpread: () => this.setState({ runeCard: -1, runeCardProofOpen: false, screen: 'mine', seg: 'runes', ...(HOME28 ? { navHub: null, nOrigin: 'hubNHome' } : {}) }),
      save: () => this.toast('Руна дня сохранена в дневник'),
      share: () => this.setState({ runeCard: -1, runeCardProofOpen: false, popup: 'share', shareFrom: 'runes' }),
      backs: [0, 1, 2].map((i) => ({
        rot: i === 0 ? '-7deg' : i === 2 ? '7deg' : '0deg',
        delay: (i * 0.45).toFixed(2) + 's',
        pick: () => {
          try { if (typeof window !== 'undefined' && window.localStorage) window.localStorage.setItem('nebo_day_rune_pick_v1', JSON.stringify({ date: mskHomeKey, pick: i })); } catch {}
          this.setState({ runeCard: 2, runeCardPick: i, runeCardDone: true, runeCardProofOpen: false });
        },
      })),
      proof: {
        hash: dayRuneProofRaw.hash,
        shortHash: dayRuneProofRaw.shortHash,
        payload: dayRuneProofRaw.payload,
        verified: sha256Hex(dayRuneProofRaw.payload) === dayRuneProofRaw.hash,
        dateLabel: homeDate.label,
        stones: runeTrioChoices.map((rc0, idx) => {
          const st0 = stoneOf(RUNE_IX[rc0.slug] !== undefined ? rc0.slug : 'ansuz');
          return {
            pos: 'Камень ' + (idx + 1),
            name: st0.name,
            kw: st0.kw,
            d: st0.d,
            chosen: idx === runePickedIdx,
            op: idx === runePickedIdx ? '1' : '0.62',
          };
        }),
        copyHash: () => copyFairStr(dayRuneProofRaw.hash, 'Код SHA-256 скопирован - сверь после открытия'),
        copyPayload: () => copyFairStr(dayRuneProofRaw.payload, 'Строка раздачи скопирована - можно проверить в любом SHA-256 калькуляторе'),
      },
    };
    const dayNum = { n: String(myPD), title: NUM_DAY_TX[L] ? NUM_DAY_TX[L][myPD - 1] : NUM_DAY[myPD - 1][0], grad: numGrad, open: () => this.setState({ popup: 'dayNumber' }) };
    const dayRune = { d: dayRuneS.d, open: openDayRune };
    // runes tab and reading
    const runeSpDef = getRuneSpreadDef(s.runeSpread);
    const runeSpN = runeSpDef.count;
    const activeRuneBag = this.sealedRuneBag || null;
    const activeRuneRes = (!s.runeSample && this.resolvedRuneSpread) ? this.resolvedRuneSpread : null;
    const runePickArr = Array.isArray(s.runePicked) ? s.runePicked : [];
    const runeRem = Math.max(0, runeSpN - runePickArr.length);
    const runeSlotLabels = runeSpDef.slots;
    const runeBagProofObj = activeRuneBag ? {
      hash: activeRuneBag.hash,
      shortHash: activeRuneBag.shortHash,
      payload: activeRuneBag.payload,
      verified: sha256Hex(activeRuneBag.payload) === activeRuneBag.hash,
      spreadName: activeRuneBag.spreadName || runeSpDef.title,
      dateLabel: homeDate.label,
      stones: activeRuneBag.stones.map((r0, idx) => {
        const st0 = stoneOf(RUNE_IX[r0.slug] !== undefined ? r0.slug : 'ansuz');
        const chosenPos = activeRuneRes ? activeRuneRes.pickedIndices.indexOf(idx) : runePickArr.indexOf(idx);
        const chosen = chosenPos >= 0;
        return {
          pos: '#' + (idx + 1),
          name: st0.name,
          d: st0.d,
          chosen,
          slotLabel: chosen ? (runeSlotLabels[chosenPos] || ('Руна ' + (chosenPos + 1))) : '',
          op: chosen ? '1' : '0.52',
        };
      }),
      copyHash: () => copyFairStr(activeRuneBag.hash, 'Код SHA-256 скопирован - сверь после открытия'),
      copyPayload: () => copyFairStr(activeRuneBag.payload, 'Строка раздачи скопирована - можно проверить в любом SHA-256 калькуляторе'),
    } : null;
    const runesCastSrc = activeRuneRes ? activeRuneRes.cast : RR.cast;
    const runesV = {
      day: dayRuneS, dayTitle: runePickedToday ? ('Руна дня · ' + dayRuneS.name) : 'Руна дня', daySub: runePickedToday ? (dayRuneS.kw + ' · нажми, чтобы открыть') : 'Выбери 1 из 3 камней', openDay: openDayRune,
      bagLabel: RUNE_BAG_LABEL, bagDetails: RUNE_BAG_DETAILS, bagOpen: !!s.runeBagOpen, toggleBag: () => this.setState({ runeBagOpen: !s.runeBagOpen }),
      q: scr === 'runeRead' && !activeRuneRes ? RR.q : s.runeQ,
      hasQ: Boolean((scr === 'runeRead' && !activeRuneRes) || String(s.runeQ || '').trim()),
      onQ: (e) => this.setState({ runeQ: e && e.target ? String(e.target.value) : '' }),
      chips: ['Что мне важно понять про работу?', 'Как вырасти в деньгах?', 'Что ждёт в отношениях?', 'Стоит ли сейчас действовать?'].map((q) => ({ label: q, pick: () => this.setState({ runeQ: q }) })),
      spreadName: activeRuneRes ? activeRuneRes.spreadName : (scr === 'runeRead' ? getRuneSpreadDef('three').title : runeSpDef.title),
      spreads: RUNE_SPREAD_DEFS.map((d0) => {
        const on = d0.id === runeSpDef.id;
        return {
          n: String(d0.count),
          title: d0.title,
          sub: d0.sub,
          price: plusOn ? '' : d0.price,
          ring: on ? 'inset 0 0 0 2px ' + c.accent : 'none',
          radio: on ? '7px solid ' + c.accent : '2px solid ' + c.label3,
          pick: () => this.setState({ runeSpread: d0.id }),
        };
      }),
      price: plusOn ? '' : ((ORACLE ? ORACLE.needsPayment('runes') : s.readWeekUsed) && !spreadCredit ? '49 ₽' : ''),
      note: spreadNote,
      cta: REAL?.pendingSpreadKind === 'runes' ? 'Продолжить расклад' : ((plusOn ? (premOracleRem <= 0 && !spreadCredit) : ((ORACLE ? ORACLE.needsPayment('runes') : s.readWeekUsed) && !spreadCredit)) ? (isPlayIntl ? localText('3 расклада за ' + px('spread_3', '49 ₽'), '3 spreads for ' + px('spread_3', '49 ₽'), '3 tiradas por ' + px('spread_3', '49 ₽')) : '3 расклада за 49 ₽') : 'Вытянуть руны'),
      go: () => {
        const needsCredit = plusOn ? premOracleRem <= 0 : (ORACLE ? ORACLE.needsPayment('runes') : (!esotericAccess && !!s.readWeekUsed));
        if (REAL && this.props.useOracleCredit && (REAL.pendingSpreadKind === 'runes' || (needsCredit && spreadCredit))) {
          void this.beginPurchasedOracle('runes'); return;
        }
        if (needsCredit && !spreadCredit) { this.setState({ popup: 'buyRunes' }); return; }
        this.startRuneBag();
      },
      example: () => this.setState({ screen: 'runeRead', runeSample: true, runeProofOpen: false }),
      hero: [['raidho', '86px', '30px', '-12deg', '0s'], ['ansuz', '28px', '22px', '9deg', '1.6s'], ['jera', '56px', '96px', '-3deg', '3.2s']].map((x) => ({ d: stoneOf(x[0]).d, right: x[1], top: x[2], rot: x[3], delay: x[4] })),
      grid: RUNES.map((r0, i) => ({ d: r0[3], name: r0[1], open: () => this.setState({ popup: 'rune_' + i }) })),
      shuffling: s.runeStage === 0, picking: s.runeStage === 1, ready: s.runeStage === 1 && runePickArr.length >= runeSpN, notReady: s.runeStage === 1 && runePickArr.length < runeSpN,
      deckTitle: s.runeStage === 0 ? 'Перемешиваем мешочек' : (runeRem === 0 ? (runeSpN === 1 ? 'Камень выбран' : 'Камни выбраны') : 'Выбери ' + runeRem + ' ' + (runeRem === 1 ? 'камень' : 'камня')),
      hint: runePickArr.length ? ('Ещё ' + runeRem + ' ' + (runeRem === 1 ? 'камень' : 'камня')) : ('Нажми на ' + (runeSpN === 1 ? '1 камень' : runeSpN + ' камня') + ', которые притягивают взгляд'),
      bagStones: Array.from({ length: 9 }, (_, i) => {
        const pickedPos = runePickArr.indexOf(i);
        const picked = pickedPos >= 0;
        const rots = ['-5deg', '3deg', '-2deg', '4deg', '-3deg', '5deg', '-4deg', '2deg', '-5deg'];
        return {
          num: String(i + 1),
          picked,
          order: picked ? String(pickedPos + 1) : '',
          rot: rots[i],
          lift: picked ? '-8px' : '0px',
          op: picked ? '0.42' : '1',
          glow: picked ? '0 0 0 2px #FFE29A, 0 14px 26px -10px rgba(255,214,120,.65)' : '0 14px 24px -12px rgba(0,0,20,.75)',
          pick: () => {
            if (picked) { this.setState({ runePicked: runePickArr.filter((x) => x !== i) }); return; }
            if (runePickArr.length >= runeSpN) return;
            const nextPicked = runePickArr.concat([i]);
            this.setState({ runePicked: nextPicked, fairPreOpen: nextPicked.length >= runeSpN ? false : s.fairPreOpen });
          },
        };
      }),
      slots: runeSlotLabels.map((label, i) => ({ label, filled: i < runePickArr.length })),
      open: () => {
        if (!this.sealedRuneBag) this.sealedRuneBag = dealRuneBag(mskHomeKey, 9, undefined, runeSpDef.id);
        this.resolvedRuneSpread = resolveRuneSpread(this.sealedRuneBag, runePickArr);
        this.setState({ screen: 'runeRead', runeSample: false, runeProofOpen: false });
        const aiItems = this.resolvedRuneSpread.cast.map((row) => {
          const st = stoneOf(RUNE_IX[row[1]] !== undefined ? row[1] : 'ansuz');
          return { slot: row[0], name: st.name, keyword: st.kw };
        });
        this.fetchOracleInterpretation('runes', runeSpDef.id, this.resolvedRuneSpread.spreadName, s.runeQ || RR.q, aiItems);
      },
      aiLoading: !!activeRuneRes && !!s.runeAiLoading,
      aiReady: !!activeRuneRes && !!s.runeAiReady,
      castCols: runesCastSrc.length === 1 ? 'minmax(0, 140px)' : 'repeat(3, minmax(0, 1fr))',
      preProof: runeBagProofObj || { shortHash: '', hash: '', copyHash: () => {} },
      hasProof: !!activeRuneRes && !!runeBagProofObj,
      proofOpen: !!activeRuneRes && !!runeBagProofObj && !!s.runeProofOpen,
      openProof: () => this.setState({ runeProofOpen: true }),
      closeProof: () => this.setState({ runeProofOpen: false }),
      proof: runeBagProofObj || { hash: '', shortHash: '', payload: '', verified: false, spreadName: runeSpDef.title, dateLabel: homeDate.label, stones: [], copyHash: () => {}, copyPayload: () => {} },
      sample: !activeRuneRes, notSample: !!activeRuneRes, own: () => this.setState({ screen: 'mine', seg: 'runes', runeSample: false, runeProofOpen: false }), ownLabel: 'Сделать расклад',
      cast: runesCastSrc.map((x, i) => Object.assign(stoneOf(RUNE_IX[x[1]] !== undefined ? x[1] : 'ansuz'), { label: x[0], reading: x[2], delay: (0.2 + i * 0.5).toFixed(2) + 's', rot: ['-6deg', '4deg', '-3deg'][i % 3], border: i ? '1px solid ' + c.sep : '0' })),
      meaning: activeRuneRes ? activeRuneRes.meaning : RR.meaning, advice: activeRuneRes ? activeRuneRes.advice : RR.advice,
      save: () => this.toast('Расклад сохранён в дневник'), share: () => this.setState({ popup: 'share', shareFrom: 'runes' }), again: () => this.setState({ screen: 'mine', seg: 'runes', runeSample: false, runeProofOpen: false }),
    };
    // numbers: month, day and name of the person whose chart is open
    const nk = s.chartOf || 'me';
    const nPY = pyOf(nk), nPM = pmOf(nk, homeDate.month), nPD = pdOf(nk);
    const nName = nk === 'me' ? ((REAL && REAL.me && REAL.me.name) ? String(REAL.me.name) : (s.uname || 'Михаил')) : who.name;
    const nn = nameNum(nName);
    const PRN = who.sex === 'f' ? { pn: 'неё', ins: 'ней', dat: 'ей', datn: 'ней', acc: 'её', nom: 'она', pos: 'Её' } : { pn: 'него', ins: 'ним', dat: 'ему', datn: 'нему', acc: 'его', nom: 'он', pos: 'Его' };
    const prn = (str) => str.replace(/\{(\w+)\}/g, (m0, k0) => PRN[k0] || m0);
    const numOwned = true;
    const NUM_MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
    const safeMRec = NUM_MONTH[nPM - 1] || NUM_MONTH[0];
    const safeDRec = NUM_DAY[nPD - 1] || NUM_DAY[0];
    const safeNRec = NUM_NAME[nn.n - 1] || NUM_NAME[0];
    const safeNORec = NUM_NAME_OTHER[nn.n - 1] || NUM_NAME_OTHER[0];
    const numV = {
      monthOver: (isMe ? 'Твой' : PRN.pos) + ' ' + homeDate.monthName + ' · личный месяц', monthN: String(nPM), monthTitle: safeMRec[0], monthText: safeMRec[1],
      dayN: String(nPD), dayTitle: safeDRec[0], dayText: safeDRec[1],
      name: nName, letters: nn.ls, sum: nn.sum > 9 ? '= ' + nn.sum + ' -> ' + nn.n : '= ' + nn.n, nameN: String(nn.n), nameTitle: safeNRec[0], nameText: isMe ? safeNRec[1] : prn(safeNORec[1]),
      openYear: () => this.setState({ popup: 'numFull_year' }),
      openMonth: () => this.setState({ popup: 'numFull_month' }),
      openDay: () => this.setState({ popup: 'dayNumber' }),
      openName: () => this.setState({ popup: 'numFull_name' }),
      more: [['year', 'Год по месяцам', 'Все 12 месяцев ' + homeDate.year + ' по числам'], ['pairs', 'Пары по числам', 'С кем из близких легко и почему'], ['name', 'Имя подробно', 'Сильные стороны и над чем работать']].map((x, i) => ({ title: x[1], sub: x[2], locked: !numOwned, open2: numOwned, open: () => this.setState({ popup: numOwned ? 'numFull_' + x[0] : 'buyNumbers' }), border: i ? '1px solid ' + c.sep : '0' })),
      locked: !numOwned, go: () => this.setState({ popup: 'buyNumbers' }),
    };
    const NUM_VOW_ALL = 'аеёиоуыэюяaeiouy';
    const numRedMaster = (v) => { let x0 = Math.max(1, v || 1); while (x0 > 9 && x0 !== 11 && x0 !== 22) x0 = String(x0).split('').reduce((a0, b0) => a0 + Number(b0), 0); return x0; };
    const nmChars = String(nName || who.name || 'Михаил').toLowerCase().split('').filter((ch) => letterNum(ch) > 0);
    const nmSoulSum = nmChars.filter((ch) => NUM_VOW_ALL.indexOf(ch) >= 0).reduce((a0, ch) => a0 + letterNum(ch), 0);
    const nmPersSum = nmChars.filter((ch) => NUM_VOW_ALL.indexOf(ch) < 0).reduce((a0, ch) => a0 + letterNum(ch), 0);
    const nmSoul = numRedMaster(nmSoulSum || nn.n);
    const nmPers = numRedMaster(nmPersSum || nn.n);
    const nmBirthParts = bdOf(nk);
    const nmDayRaw = nmBirthParts[0] || 6;
    const nmDay = numRedMaster(nmDayRaw);
    const nmDateDigits = String(nmBirthParts[0]).padStart(2, '0') + String(nmBirthParts[1]).padStart(2, '0') + String(nmBirthParts[2]);
    const nmMissing = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d0) => nmDateDigits.indexOf(String(d0)) < 0);
    const nmrK = s.numV || 'a';
    const NUM_LESSON = {
      1: ['Учиться опираться на себя и свои решения', 'Тебе важно доверять собственному выбору и действовать смело, не дожидаясь чужого одобрения.'],
      2: ['Не забывать о себе, когда помогаешь другим', 'Тебе важно слышать близких и быть рядом, но не растворяться в чужих желаниях и спокойно говорить «нет».'],
      3: ['Не прятать свои мысли, идеи и чувства', 'Тебе важно смелее говорить о себе, делиться задумками и не стесняться быть заметным.'],
      4: ['Держать спокойный ритм и не выгорать', 'Тебе важно выстраивать понятный порядок в делах и доводить начатое до конца без лишней гонки.'],
      5: ['Не бояться перемен и нового опыта', 'Тебе важно разрешать себе менять планы, пробовать новое и не держаться за привычное из страха.'],
      6: ['Помогать близким от души, а не из чувства долга', 'Тебе важно заботиться о своих без гиперопеки и обязательно оставлять время и силы на себя.'],
      7: ['Давать себе тишину и доверять внутреннему чутью', 'Тебе важно не торопить важные решения, а спокойно брать паузу, чтобы увидеть суть.'],
      8: ['Спокойно относиться к деньгам и цене своего труда', 'Тебе важно ценить свою работу, уверенно называть стоимость и не бояться больших целей.'],
      9: ['Вовремя отпускать старые истории без обид', 'Тебе важно спокойно закрывать пройденные этапы и делиться накопленным опытом с людьми.'],
    };
    const nmLessonN = nmMissing[0] || 4;
    const nmLesson = NUM_LESSON[nmLessonN] || NUM_LESSON[4];
    const soulRec = NUM_SOUL_RICH[nmSoul] || NUM_SOUL_RICH[1];
    const persRec = NUM_PERS_RICH[nmPers] || NUM_PERS_RICH[1];
    const bdayRec = NUM_BDAY_RICH[nmDay] || NUM_BDAY_RICH[1];
    const nmrItems = [
      { k: 'soul', n: String(nmSoul), over: 'Число души', title: soulRec[0], q: 'Чего ты хочешь на самом деле, в глубине.', text: soulRec[1], how: 'Сложили гласные имени «' + nName + '» и свели к числу ' + nmSoul + '.', bg: 'linear-gradient(150deg,#F59E0B,#EA580C)', open: () => this.setState({ popup: 'nmr_soul' }) },
      { k: 'pers', n: String(nmPers), over: 'Число личности', title: persRec[0], q: 'Каким тебя видят люди при первой встрече.', text: persRec[1], how: 'Сложили согласные имени «' + nName + '» и свели к числу ' + nmPers + '.', bg: 'linear-gradient(150deg,#10B981,#0E7490)', open: () => this.setState({ popup: 'nmr_pers' }) },
      { k: 'bday', n: String(nmDay), over: 'Число дня рождения', title: bdayRec[0], q: 'Твой природный талант, который даётся легко.', text: bdayRec[1], how: 'Взяли день рождения: ' + nmDayRaw + (nmDayRaw > 9 && nmDayRaw !== 11 && nmDayRaw !== 22 ? ' и сложили цифры до ' + nmDay + '.' : '.'), bg: 'linear-gradient(150deg,#6366F1,#7C3AED)', open: () => this.setState({ popup: 'nmr_bday' }) },
      { k: 'lesson', n: String(nmLessonN), over: 'Кармический урок', title: nmLesson[0], q: 'Чему тебе важно научиться.', text: nmLesson[1], how: 'Цифры, которых нет в дате рождения: ' + (nmMissing.join(', ') || 'все цифры на месте') + '.', bg: 'linear-gradient(150deg,#EF4444,#F59E0B)', open: () => this.setState({ popup: 'nmr_lesson' }) },
    ].map((it, k) => Object.assign(it, { border: k ? '1px solid ' + c.sep : '0' }));
    const nmr = { a: nmrK === 'a', b: nmrK === 'b', c: nmrK === 'c', items: nmrItems, openBundle: () => this.setState({ popup: 'bundleYear' }) };
    // chinese horoscope on «Знаки»
    const myCn = cnOf(acc === 'guest' && s.d && s.y ? [s.d, s.m, s.y] : BD.me);
    const cycleYear = y => ({y, a:((y-4)%12+12)%12, e:Math.floor((y%10)/2)});
    const elementArt = y => '/canvas-assets/nebo-nov-'+['metal','water','wood','fire','earth'][cycleYear(y).e]+'.webp';
    const yearForAnimal = (i,y) => {
      let next=y+((i-cycleYear(y).a+18)%12-6);
      return next<1900?next+12:next>2100?next-12:next;
    };
    const curCnYear = homeDate.year || 2026;
    const nextCnYear = curCnYear + 1;
    const selectedYear = s.cnBrowseYear ?? (s.cnIdx >= 0 ? yearForAnimal(s.cnIdx, curCnYear) : curCnYear);
    const selectedCycle = cycleYear(selectedYear);
    const cnI = selectedCycle.a;
    const changeYear = year => {if(Number.isInteger(year) && year>=1900 && year<=2100)bump({cnBrowseYear:year, cnIdx:cycleYear(year).a});};
    const newYearDate = year => {
      const md=CNY[year-1900];
      return md ? new Date(Date.UTC(year,Math.floor(md/100)-1,md%100,12)) : null;
    };
    const formatBoundary = date => __fmtDate(date, localText('ru-RU','en-GB','es-ES'), {day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).replace(/ г\.$/,'');
    const boundaryText = () => {
      const start=newYearDate(selectedYear),end=newYearDate(selectedYear+1);
      if(!start || !end) return 'Год начинается в китайский Новый год.';
      end.setUTCDate(end.getUTCDate()-1);
      return formatBoundary(start)+' - '+formatBoundary(end);
    };
    const cnPick = i => changeYear(yearForAnimal(i,selectedYear));
    const cnRels = CN.map((x, i) => [i, cnRel(cnI, i)]).filter((x) => x[0] !== cnI);
    const cnChip = (x) => ({ ch: CN[x[0]][2], name: animalLabel(x[0]), pick: () => cnPick(x[0]) });
    const CN_IMG = ["/canvas-assets/7fbaf19581d7946b0bb265c27fb39416.webp","/canvas-assets/d8bd4210437ba82dedb5494bd4927b55.webp","/canvas-assets/b46c85731c45df7de61d5fce92fc6092.webp","/canvas-assets/d0bc20b641fe00e97ab88dea8c0b316b.webp","/canvas-assets/a767c17063ee90cda2a5f03dc93a403a.webp","/canvas-assets/1e263bbb2672be7def1d812905addbe3.webp","/canvas-assets/c29100a4668c759bae98ecb519670011.webp","/canvas-assets/8b0425dd57a02c7213cd070f2db12cd3.webp","/canvas-assets/f4ef54577fbaf0cae9148bb66dac9196.webp","/canvas-assets/598d1b3587751c3e68832817f849a35a.webp","/canvas-assets/76cae652ac5247267d7c57dc9cf695f3.webp","/canvas-assets/62e400f6121aed1390b5721f08c3b3b6.webp"];
    const animalLabel=i=>localText(CN[i][0],['Rat','Ox','Tiger','Rabbit','Dragon','Snake','Horse','Goat','Monkey','Rooster','Dog','Pig'][i],['Rata','Buey','Tigre','Conejo','Dragón','Serpiente','Caballo','Cabra','Mono','Gallo','Perro','Cerdo'][i]);
    const elementLabel=e=>localText(CN_EL[e][0],['Metal','Water','Wood','Fire','Earth'][e],['Metal','Agua','Madera','Fuego','Tierra'][e]);
    const yearOptions=s.screen==='signs' && s.signsMode==='cn'?Array.from({length:201},(_,i)=>{
      const year=1900+i,cycle=cycleYear(year);
      return {year,element:elementLabel(cycle.e),selected:year===selectedYear,pick:()=>changeYear(year)};
    }):[];
    const cnV = {autoMotion:!__hasReducedMotion(),examples:yearOptions,
      chooseYear:localText('Выбрать год','Choose a year','Elegir el año'),
      elementCaption:localText('Стихия года','Element of the year','Elemento del año'),
      elementExplanation:localText('Животное меняется каждый год. Стихия остаётся на два года, а та же пара повторяется через 60 лет.','The animal changes every year. Each element lasts two years. The same pairing returns after 60 years.','El animal cambia cada año. Cada elemento dura dos años y la misma pareja se repite cada 60 años.'),
      dateHint:localText('Если ты родился в январе или феврале, сверь день рождения с датами под названием знака.','If your birthday is in January or February, check the dates under the sign.','Si naciste en enero o febrero, comprueba las fechas bajo el signo.'),
      selectYear:e=>changeYear(Number(e.target.value)),
      yearRail:node=>{
        if(!node || (node===this.yearRailNode && selectedYear===this.yearRailSelection))return;
        this.yearRailNode=node;this.yearRailSelection=selectedYear;
        requestAnimationFrame(()=>{const item=node.querySelector('[aria-pressed=true]');if(item && node.isConnected)node.scrollLeft+=item.getBoundingClientRect().left-node.getBoundingClientRect().left+(item.offsetWidth-node.clientWidth)/2;});
      },mountElement:this.cnElementRef ||= node=>this.mountScene('element',node),atFirst:selectedYear<=1900,atLast:selectedYear>=2100,browseYear:selectedYear, prevYear:()=>changeYear(selectedYear-1), nextYear:()=>changeYear(selectedYear+1),
      elementKey:['metal','water','wood','fire','earth'][selectedCycle.e],elementFilm:elementArt(selectedYear).replace(".webp",".webm"), elementArt:elementArt(selectedYear), yearName:L==='ru'?cnAdj(selectedCycle):animalLabel(cnI)+' · '+elementLabel(selectedCycle.e), element:elementLabel(selectedCycle.e), dates:s.signsMode==='cn'?boundaryText():'',
      img: CN_IMG[cnI], prevImg: CN_IMG[(cnI + 11) % 12], nextImg: CN_IMG[(cnI + 1) % 12],
      on: s.signsMode === 'cn', off: s.signsMode !== 'cn',
      modes: [['zodiac', localText('Гороскоп по зодиаку', 'Zodiac horoscope', 'Horóscopo del zodiaco')], ['cn', localText('Китайский гороскоп', 'Chinese horoscope', 'Horóscopo chino')]].map(([k0, l0]) => ({ label: l0, bg: s.signsMode === k0 ? c.segOn : 'transparent', sh: s.signsMode === k0 ? '0 1px 4px rgba(11,13,18,.12)' : 'none', fg: s.signsMode === k0 ? c.label : c.label2, pick: () => this.setState({ signsMode: k0 }) })),
      down: (e) => { if (e.isPrimary !== false) this.cnStart = { id: e.pointerId, x: e.clientX, y: e.clientY }; },
      cancel: () => { this.cnStart = null; },
      up: (e) => {
        const point = this.cnStart; this.cnStart = null;
        if (!point || point.id !== e.pointerId) return;
        const dx = e.clientX - point.x, dy = e.clientY - point.y;
        if (Math.abs(dx) < 35 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
        const root = e.currentTarget;
        root.addEventListener('click', (ev) => { ev.preventDefault(); ev.stopImmediatePropagation(); }, { capture: true, once: true, signal: AbortSignal.timeout(300) });
        cnPick((cnI + (dx < 0 ? 1 : 11)) % 12);
      },
      ch: CN[cnI][2], name: animalLabel(cnI), gen: CN_GEN[cnI],
      prevCh: CN[(cnI + 11) % 12][2], nextCh: CN[(cnI + 1) % 12][2], prevName: animalLabel((cnI+11)%12), nextName: animalLabel((cnI+1)%12),
      prev: () => cnPick((cnI + 11) % 12), next: () => cnPick((cnI + 1) % 12), anim: s.pop % 2 ? 'nbSignA' : 'nbSignB',
      glow: dark ? 'radial-gradient(circle, rgba(170,185,255,.18), rgba(170,185,255,0) 66%)' : 'radial-gradient(circle, rgba(255,214,150,.40), rgba(255,214,150,0) 66%)',
      mine: cnI === myCn.a && selectedYear === myCn.y,
      notMine: !(cnI === myCn.a && selectedYear === myCn.y),
      mineLabel: localText('Твой знак · ' + cnAdj(myCn) + ', ' + myCn.y, 'Your sign · ' + elementLabel(myCn.e) + ' ' + animalLabel(myCn.a) + ', ' + myCn.y, 'Tu signo · ' + animalLabel(myCn.a) + ' de ' + elementLabel(myCn.e) + ', ' + myCn.y),
      jumpMineLabel: localText('Мой год · ' + myCn.y + ' (' + CN[myCn.a][0] + ')', 'My year · ' + myCn.y + ' (' + animalLabel(myCn.a) + ')', 'Mi año · ' + myCn.y + ' (' + animalLabel(myCn.a) + ')'),
      jumpMine: () => changeYear(myCn.y),
      elText: CHINESE_ELEMENT_DETAIL[selectedCycle.e] || CN_EL[selectedCycle.e][4],
      elColor: CN_EL[selectedCycle.e][3],
      elTitle: localText('Стихия года · ', 'Element of the year · ', 'Elemento del año · ') + elementLabel(selectedCycle.e),
      character: (CHINESE_PROFILES[cnI] && CHINESE_PROFILES[cnI].character) || CN[cnI][3],
      strengths: (CHINESE_PROFILES[cnI] && CHINESE_PROFILES[cnI].strengths) || '',
      love: (CHINESE_PROFILES[cnI] && CHINESE_PROFILES[cnI].love) || '',
      work: (CHINESE_PROFILES[cnI] && CHINESE_PROFILES[cnI].work) || '',
      yearTitle: localText('Прогноз на ' + curCnYear + ' · год Огненной Лошади', curCnYear + ' Forecast · Year of the Fire Horse', 'Pronóstico ' + curCnYear + ' · Año del Caballo de Fuego'),
      year: (CHINESE_PROFILES[cnI] && CHINESE_PROFILES[cnI].year2026) || CN[cnI][4],
      nextYearTitle: localText('Прогноз на ' + nextCnYear + ' · год Огненной Козы', nextCnYear + ' Forecast · Year of the Fire Goat', 'Pronóstico ' + nextCnYear + ' · Año de la Cabra de Fuego'),
      nextYearText: (CHINESE_PROFILES[cnI] && CHINESE_PROFILES[cnI].year2027) || '',
      nextYearOpen: plusOn,
      nextYearLocked: !plusOn,
      nextYearPreview: localText('Что принесёт год Огненной Козы (' + nextCnYear + ') именно знаку ' + CN_GEN[cnI] + ': главные шансы, любовь, деньги и тёплые подсказки.', 'What the Year of the Fire Goat (' + nextCnYear + ') brings for ' + animalLabel(cnI) + ': key openings, love, money, and practical guidance.', 'Qué trae el Año de la Cabra de Fuego (' + nextCnYear + ') para ' + animalLabel(cnI) + ': oportunidades, amor, dinero y consejos claros.'),
      nextYearUnlock: () => this.setState({ screen: 'plus', navHub: null, popup: null }),
      good: cnRels.filter((x) => x[1] === 'trine' || x[1] === 'friend').map(cnChip), hard: cnRels.filter((x) => x[1] === 'clash' || x[1] === 'harm').map(cnChip),
      grid: CN.map((x, i) => ({ ch: x[2], name: animalLabel(i), bg: i === cnI ? c.accentSoft : 'transparent', pick: () => cnPick(i) })),
      dots: CN.map((x, i) => ({ w: i === cnI ? '18px' : '6px', bg: i === cnI ? c.accent : c.fill })),
      toPair: () => this.setState({ screen: 'pair', pairMode: 'date', popup: null }),
    };
    // promo on Today: new sections first, then the ones not opened yet, then the rest
    const PROMO_X = [["runes", "mine:runes", true, "Руны", "Руна дня и расклад из трёх рун на твой вопрос"], ["cn", "signs:cn", true, "Китайский гороскоп", "Ты {cnName} по году рождения: что это значит и чего ждать от 2026"], ["tests", "test", true, "Тест недели: язык любви", "8 вопросов, 2 минуты и разбор, как тебе привычнее чувствовать любовь"], ["nameNum", "mine:numbers", true, "Число твоего имени", "Посчитали по буквам: что имя говорит о тебе"], ["pairMore", "pairResult", true, "Пара по числам и году", "В совместимости ещё два взгляда: числа судьбы и китайский гороскоп"], ["matrix", "mine:matrix", false, "Матрица судьбы", "Таланты, деньги и любовь по дате рождения"], ["guide", "guide", false, "Справочник неба", "Что значат планеты, дома и аспекты, простыми словами"], ["moon", "moon", false, "Лунные календари", "Когда сажать, стричься и начинать дела"], ["poster", "pop:poster", false, "Постер «Небо в день рождения»", "Звёзды над твоим городом в минуту рождения: для печати и обоев"], ["year", "year", false, "Год вперёд", "Твой год по карте, месяц за месяцем"], ["gift", "gift", false, "Подари Premium другу", "Открытка придёт в день, который выберешь, и откроет ему всё в NEBO"], ["breath", "breath", false, "Дыхание на 2 минуты", "Спокойно выдохнуть перед сном или важным разговором"]];
    const PROMO_XT = {"en": {"runes": ["Runes", "A rune of the day and a three-rune reading for your question"], "cn": ["Chinese horoscope", "You're a {cnName} by birth year: what it means for 2026"], "tests": ["Test of the week: your love language", "8 questions, 2 minutes and an insight into how you feel loved"], "nameNum": ["The number of your name", "Counted letter by letter: what your name says about you"], "pairMore": ["Pairs by numbers and year", "Compatibility now has two more views: life path numbers and the Chinese horoscope"], "matrix": ["Destiny matrix", "Talents, money and love by your date of birth"], "guide": ["Sky guide", "What planets, houses and aspects mean, in plain words"], "moon": ["Moon calendars", "When to plant, cut your hair and start things"], "poster": ["Poster: your birthday sky", "The stars over your city at the minute you were born, to print and as a wallpaper"], "year": ["Year ahead", "Your year by your chart, month by month"], "gift": ["Gift Premium to a friend", "A card arrives on the day you pick and opens all of NEBO for them"], "breath": ["Two-minute breathing", "Calm down before sleep or a big conversation"]}, "es": {"runes": ["Runas", "La runa del día y una tirada de tres runas para tu pregunta"], "cn": ["Horóscopo chino", "Eres {cnName} por tu año de nacimiento: qué significa para 2026"], "tests": ["Test de la semana: tu lenguaje del amor", "8 preguntas, 2 minutos y un análisis de cómo sientes el amor"], "nameNum": ["El número de tu nombre", "Calculado letra a letra: lo que tu nombre dice de ti"], "pairMore": ["La pareja por números y año", "La compatibilidad tiene dos miradas más: números del destino y horóscopo chino"], "matrix": ["Matriz del destino", "Talentos, dinero y amor según tu fecha de nacimiento"], "guide": ["Guía del cielo", "Qué significan planetas, casas y aspectos, en palabras sencillas"], "moon": ["Calendarios lunares", "Cuándo plantar, cortarte el pelo y empezar cosas"], "poster": ["Póster: el cielo de tu cumpleaños", "Las estrellas sobre tu ciudad en el minuto en que naciste, para imprimir y de fondo"], "year": ["El año por delante", "Tu año según tu carta, mes a mes"], "gift": ["Regala Premium a un amigo", "La tarjeta llega el día que elijas y le abre todo NEBO"], "breath": ["Respirar 2 minutos", "Calmarte antes de dormir o de una conversación importante"]}}[L];
    const CN_NAME_TX = {"en": ["Rat", "Ox", "Tiger", "Rabbit", "Dragon", "Snake", "Horse", "Goat", "Monkey", "Rooster", "Dog", "Pig"], "es": ["Rata", "Buey", "Tigre", "Conejo", "Dragón", "Serpiente", "Caballo", "Cabra", "Mono", "Gallo", "Perro", "Cerdo"]};
    const myNN = nameNum((REAL && REAL.me && REAL.me.name) ? String(REAL.me.name) : (acc === 'guest' ? (s.uname || 'Михаил') : 'Михаил'));
    const cnMyName = CN_NAME_TX[L] ? CN_NAME_TX[L][myCn.a] : CN[myCn.a][0];
    const PROMO_GO = {
      runes: () => this.setState({ screen: 'mine', seg: 'runes' }), cn: () => this.setState({ screen: 'signs', signsMode: 'cn', cnIdx: -1 }),
      tests: () => this.setState({ screen: 'test', testId: 'love', testQ: -1, testAns: [] }), nameNum: () => this.setState({ screen: 'mine', seg: 'numbers', chartOf: 'me' }),
      pairMore: () => this.setState({ screen: 'pairResult', pairMode: 'date', pairA: 'me', pairB: 'dariya', pairRel: 'relationship' }),
      matrix: () => { this.setState({ screen: 'mine', seg: 'matrix', chartOf: 'me' }); setTimeout(() => this.runMatrix(), 50); },
      guide: () => this.setState({ screen: 'guide' }), moon: () => this.setState({ screen: 'moon' }), poster: () => this.setState({ popup: 'poster' }),
      year: () => this.setState({ screen: 'year' }), gift: () => this.setState({ screen: 'gift' }), breath: () => this.setState({ screen: 'breath' }),
    };
    const PROMO_ART = { runes: ['rune', dayRuneS.d], cn: ['han', CN[myCn.a][2]], tests: ['img', STK.loveletter], nameNum: ['num', String(myNN.n)], pairMore: ['img', STK.rings], matrix: ['img', STK.star], guide: ['img', P('cb36ecd5fc8e6f4c9b386ee96d38616c')], moon: ['img', STK.moonphase], poster: ['img', STK.poster], year: ['img', STK.calendar], gift: ['img', STK.gift], breath: ['img', STK.leaf] };
    const seenV = s.visited || {};
    const pxAll = PROMO_X.map((x) => ({ key: x[0], vk: x[1], isNew: x[2], title: x[3], text: x[4] }));
    const pxNew = pxAll.filter((x) => x.isNew && !seenV[x.vk]), pxTry = pxAll.filter((x) => !x.isNew && !seenV[x.vk]), pxSeen = pxAll.filter((x) => seenV[x.vk]);
    let pxList = [];
    for (let i = 0; i < 6; i++) { if (pxNew[i]) pxList.push([pxNew[i], 'new']); if (pxTry[i]) pxList.push([pxTry[i], 'try']); }
    pxList = pxList.slice(0, 7).concat(pxSeen.slice(0, 2).map((x) => [x, 'all']));
    const pxPin = { gift: 'gift', guide: 'guide', poster: 'poster', year: 'year' }[this.props.promo];
    if (pxPin) { const one = pxAll.filter((x) => x.key === pxPin)[0]; pxList = [[one, 'all']].concat(pxList.filter((x) => x[0].key !== pxPin)); }
    const pxI = (s.promoIdx || 0) % pxList.length;
    const pxFill = (str) => str.replace('{cnName}', cnMyName);
    const promos = pxList.map(([x, why], i) => { const on = i === pxI; const tx = PROMO_XT && PROMO_XT[x.key]; const art = PROMO_ART[x.key] || ['img', STK.star]; return { over: why === 'new' ? t.promoNew : why === 'try' ? t.promoTry : t.promoOver, title: pxFill(tx ? tx[0] : x.title), rw: x.key === 'runes' && L === 'ru', noRw: !(x.key === 'runes' && L === 'ru'), text: pxFill(tx ? tx[1] : x.text), hasImg: art[0] === 'img' && !(x.key === 'matrix' && this.props.vr), isMx: x.key === 'matrix' && !!this.props.vr, th: ({ runes: 'linear-gradient(135deg,#23262C,#4A4E58)', cn: 'linear-gradient(135deg,#8E1B1B,#C8392E)', tests: 'linear-gradient(135deg,#FF9A5A,#F2603E)', nameNum: 'linear-gradient(135deg,#0E6E66,#1FA893)', pairMore: 'linear-gradient(135deg,#6E3A1B,#BE7734)', matrix: 'linear-gradient(135deg,#F7E7C4,#E9C98A)', guide: 'linear-gradient(135deg,#EDF2F7,#CCD9E6)', moon: 'linear-gradient(135deg,#20242C,#3D4552)', poster: 'linear-gradient(135deg,#F3EFE6,#DCD3C2)', year: 'linear-gradient(135deg,#1F5C45,#3C9A72)', gift: 'linear-gradient(135deg,#E8A33D,#F4C860)', breath: 'linear-gradient(135deg,#7FD1C7,#BFEAE0)' })[x.key] || 'linear-gradient(135deg,#23262C,#4A4E58)', fg: ({ runes: '#F6E8C3', cn: '#FFEFD3', matrix: '#3A2A08', guide: '#13202E', poster: '#2A241A', gift: '#3A2508', breath: '#0E3A36' })[x.key] || '#FFFFFF', img: art[0] === 'img' ? art[1] : '', hasRune: art[0] === 'rune', d: art[0] === 'rune' ? art[1] : '', hasHan: art[0] === 'han', ch: art[0] === 'han' ? art[1] : '', hasNum: art[0] === 'num', n: art[0] === 'num' ? art[1] : '', grad: numGrad, op: on ? '1' : '0', vis: on ? 'visible' : 'hidden', tf: on ? 'none' : 'translateY(10px)', hid: on ? 'false' : 'true', tab: on ? '0' : '-1', go: PROMO_GO[x.key] }; });
    const promoDots = pxList.map((x, i) => ({ w: i === pxI ? '16px' : '6px', bg: i === pxI ? (sky ? '#ffffff' : c.accent) : (sky ? 'rgba(255,255,255,.4)' : c.sep2), aria: 'Подсказка ' + (i + 1) + ' из ' + pxList.length, pick: () => this.setState({ promoIdx: i, promoAt: Date.now() }) }));

    // people
    // compatibility: any two people, as in the live app
    const PP = {
      me: { name: acc === 'guest' ? 'Я' : 'Михаил', letter: acc === 'guest' ? 'Я' : 'М', sign: acc === 'guest' ? this.signOf(s.d, s.m) : 11, bg: 'linear-gradient(140deg,#5B5BF7,#4527D6)' },
      dariya: { name: 'Дария', letter: 'Д', sign: 4, bg: 'linear-gradient(140deg,#FF7A2F,#E2550E)' },
      nika: { name: 'Ника', letter: 'Н', sign: 9, bg: 'linear-gradient(140deg,#22B8CF,#0E7490)' },
      mark: { name: 'Марк', letter: 'М', sign: 5, bg: 'linear-gradient(140deg,#22C55E,#15803D)' },
      artem: { name: 'Артём', letter: 'А', sign: 2, bg: 'linear-gradient(140deg,#8B5CF6,#5B21B6)' },
      olya: { name: 'Оля', letter: 'О', sign: 6, bg: 'linear-gradient(140deg,#FBBF24,#D97706)' },
      sasha: { name: 'Саша', letter: 'С', sign: 0, bg: 'linear-gradient(140deg,#6366F1,#3730A3)' },
    };
    const signMode = s.pairMode === 'sign';
    const namesMode = s.pairMode === 'names';
    const hasMe = !signMode && !namesMode && (s.pairA === 'me' || s.pairB === 'me');
    const vy = (a, b) => (hasMe ? a : b);
    const nameOf = (k) => (k === 'me' ? 'Я' : PP[k].name);
    const pairModes = [['date', 'По дате'], ['sign', 'По знакам'], ['names', 'По именам']].map(([k, label]) => ({ label, bg: s.pairMode === k ? c.segOn : 'transparent', sh: s.pairMode === k ? '0 1px 4px rgba(11,13,18,.12)' : 'none', fg: s.pairMode === k ? c.label : c.label2, pick: () => this.setState({ pairMode: k }) }));
    const slotOf = (side) => {
      const pick = () => this.setState({ pairPick: side, pairNew: false });
      const base0 = { pick, bg: 'transparent', border: '0', shadow: 'none', fg: c.label, hasImg: false, img: '', hasLetter: false, letter: '', empty: false, hasBadge: false, badge: '', metaFg: c.label2, showGender: false, genders: [] };
      if (signMode) {
        const si = side === 'A' ? s.pairSignA : s.pairSignB; const g = side === 'A' ? s.pairGA : s.pairGB;
        return Object.assign(base0, { aria: (side === 'A' ? 'Первый знак: ' : 'Второй знак: ') + SIGNS.ru[si], hasImg: true, img: ILL[si], name: SIGNS[L][si] || SIGNS.ru[si], meta: ELEM[si % 4], showGender: true, genders: [['f', localText('Она', 'She', 'Ella')], ['m', localText('Он', 'He', 'Él')]].map(([gk, gl]) => ({ label: gl, bg: g === gk ? c.segOn : 'transparent', sh: g === gk ? '0 1px 3px rgba(11,13,18,.12)' : 'none', fg: g === gk ? c.label : c.label2, pick: () => this.setState(side === 'A' ? { pairGA: gk } : { pairGB: gk }) })) });
      }
      const k = side === 'A' ? s.pairA : s.pairB; const p = k ? PP[k] : null;
      if (!p) return Object.assign(base0, { aria: side === 'A' ? 'Выбрать первого человека' : 'Выбрать второго человека', border: '2px dashed ' + c.label3, fg: c.label3, empty: true, name: 'Выбрать', meta: 'кого сравнить', metaFg: c.label3 });
      return Object.assign(base0, { aria: (side === 'A' ? 'Первый человек: ' : 'Второй человек: ') + p.name, bg: p.bg, shadow: '0 12px 22px -12px rgba(30,40,90,.55)', fg: '#ffffff', hasLetter: true, letter: p.letter, hasBadge: true, badge: SYM[p.sign], name: p.name, meta: SIGNS.ru[p.sign] });
    };
    const pairSlotA = slotOf('A'), pairSlotB = slotOf('B');
    const REL = [['general', 'Общая совместимость'], ['relationship', 'Отношения'], ['romance', 'Нравится человек'], ['ex', 'Бывшие'], ['friendship', 'Дружба'], ['family', 'Родня'], ['work', 'Коллега'], ['boss', 'Руководитель'], ['business', 'Бизнес-партнёр']];
    const REL_G = [['Без темы', ['general']], ['Любовь', ['romance', 'relationship', 'ex']], ['Близкие', ['friendship', 'family']], ['Работа', ['work', 'boss', 'business']]];
    const REL_H = { general: 'Что вас сближает и в чём вы разные', romance: 'симпатия, начало отношений', relationship: 'пара и жизнь вместе', ex: 'общение после расставания', friendship: 'друг или подруга', family: 'брат, сестра, родные', work: 'одна команда на работе', boss: 'начальник и подчинённый', business: 'общее дело и деньги' };
    const REL_S = { general: STK.plus, romance: STK.loveletter, relationship: STK.heart, ex: STK.door, friendship: STK.popper, family: STK.house, work: STK.briefcase, boss: STK.chart, business: STK.rocket };
    const pairRels = REL.map(([k, label]) => ({ label, bg: s.pairRel === k ? c.accent : c.fill, fg: s.pairRel === k ? '#ffffff' : c.label, pick: () => this.setState({ pairRel: k }) }));
    const relLabel = (REL.find((x) => x[0] === s.pairRel) || REL[0])[1];
    const relOpen = !!s.relOpen;
    const relPick = { label: relLabel, hint: REL_H[s.pairRel] || '', stk: REL_S[s.pairRel] || STK.heart, open: relOpen, exp: relOpen ? 'true' : 'false', tf: relOpen ? 'rotate(180deg)' : 'none', action: relOpen ? 'Свернуть' : 'Выбрать тему', toggle: () => this.setState({ relOpen: !relOpen }), groups: REL_G.map(([gt, keys]) => ({ title: gt, items: keys.map((k) => ({ label: REL.find((x) => x[0] === k)[1], hint: REL_H[k],general:k==='general',specific:k!=='general',stk: REL_S[k], bg: s.pairRel === k ? c.accentSoft : 'transparent', chk: s.pairRel === k ? '1' : '0', pick: () => this.setState({ pairRel: k, relOpen: false }) })) })) };
    const pairNameAVal = s.pairNameA !== undefined ? String(s.pairNameA) : ((REAL && REAL.me && REAL.me.name) ? String(REAL.me.name) : (s.uname || ''));
    const pairNameBVal = s.pairNameB !== undefined ? String(s.pairNameB) : '';
    const pairNameAClean = pairNameAVal.trim();
    const pairNameBClean = pairNameBVal.trim();
    const ready = namesMode ? (Boolean(pairNameAClean) && Boolean(pairNameBClean)) : (signMode || (s.pairA && s.pairB));
    const pairInfo = {
      isNames: namesMode,
      notNames: !namesMode,
      showRel: !namesMode,
      nameA: pairNameAVal,
      nameB: pairNameBVal,
      onNameA: (e) => this.setState({ pairNameA: e && e.target ? String(e.target.value) : '' }),
      onNameB: (e) => this.setState({ pairNameB: e && e.target ? String(e.target.value) : '' }),
      hint: namesMode ? 'Напиши два любых имени - покажем их созвучие, сильные стороны и главный совет паре.' : (signMode ? 'Быстро: по двум знакам. По датам рождения точнее.' : 'Можно сравнить любых двоих: себя, друзей, пару, коллег. Добавлять их к себе не нужно.'),
      relTitle: 'Что сравним',
      cta: namesMode ? (ready ? 'Сравнить по именам' : 'Напиши оба имени') : (ready ? (signMode ? 'Сравнить знаки' : 'Сравнить') : 'Выбери второго человека'),
      ctaBg: ready ? ctaTheme.cta : c.fill, ctaFg: ready ? '#ffffff' : c.label3, ctaShadow: ready ? ctaTheme.shadow : 'none', ctaClass: ready ? 'nbCta' : '',
      go: () => {
        if (namesMode) {
          if (ready) this.setState({ screen: 'pairResult' });
          else this.toast('Напиши оба имени, чтобы сравнить');
          return;
        }
        if (ready) this.setState({ screen: 'pairResult' });
        else this.setState({ pairPick: s.pairA ? 'B' : 'A', pairNew: false });
      },
      showRecent: false,
    };
    const pairShows = [[STK.chats, 'Ответы на 6 главных вопросов', vy('Про вашу пару: от разговоров до ссор и будущего.', 'Про их пару: от разговоров до ссор и будущего.')], [STK.chart, 'Где легко и где трудно', 'Общая оценка, ваша самая сильная и самая трудная сторона.'], [STK.calendar, 'Когда лучше поговорить', 'Хорошие и трудные дни на неделю вперёд.']].map((x, i) => ({ icon: x[0], title: x[1], text: x[2], border: i ? '1px solid ' + c.sep : '0' }));
    const pairRecent = [];
    const pickSide = s.pairPick;
    const otherKey = pickSide === 'A' ? s.pairB : s.pairA;
    const pairPeople = ['me'].concat(REAL_PEOPLE ? REAL_PEOPLE.map((p0) => p0.key) : []);
    const setSide = (patch) => this.setState(Object.assign({ pairPick: null, pairNew: false }, patch));
    const pPick = {
      on: !!pickSide, people: !signMode, signs: signMode, newOpen: !!s.pairNew,
      title: signMode ? (pickSide === 'A' ? 'Первый знак' : 'Второй знак') : (pickSide === 'A' ? 'Первый человек' : 'Второй человек'),
      sub: signMode ? 'Выбери знак' : 'Ты сам, кто-то из сохранённых или новый человек',
      close: () => this.setState({ pairPick: null, pairNew: false }),
      toggleNew: () => this.setState({ pairNew: !s.pairNew }),
      useNew: () => setSide(pickSide === 'A' ? { pairA: 'olya' } : { pairB: 'olya' }),
      rows: pairPeople.filter((k) => k !== otherKey).map((k, i) => { const p = PP[k]; return { letter: p.letter, bg: p.bg, sym: SYM[p.sign], name: k === 'me' ? (acc === 'guest' ? 'Я' : 'Я · Михаил') : p.name, meta: SIGNS.ru[p.sign] + (k === 'me' ? ' · твоя карта' : ' · сохранён'), on: (pickSide === 'A' ? s.pairA : s.pairB) === k, border: i ? '1px solid ' + c.sep : '0', pick: () => setSide(pickSide === 'A' ? { pairA: k } : { pairB: k }) }; }),
      signRows: SIGNS.ru.map((nm, i) => ({ name: nm, img: SYM[i], bg: (pickSide === 'A' ? s.pairSignA : s.pairSignB) === i ? c.accentSoft : c.paper, pick: () => setSide(pickSide === 'A' ? { pairSignA: i } : { pairSignB: i }) })),
    };
    const EL = ['fire', 'earth', 'air', 'water'];
    const PAIR_TX = {
      'fire-fire': ['Два огня: ярко, быстро и честно', 'С {вами|ними} не бывает скучно: оба загораются идеями и не тянут с решениями.', 'Оба хотят быть первыми, поэтому споры вспыхивают быстро и громко.', 'Помогает заранее решить, кто ведёт в этот раз. После ссоры лучше остыть порознь и мириться делом.'],
      'earth-earth': ['Двое земных: держатся на делах и надёжности', 'Оба верят делам больше, чем словам: если договорились, так и будет.', 'Могут застрять в привычном: всё по плану, но без сюрпризов и радости.', 'Помогают общие планы и бюджет на виду. И маленькие праздники без повода, чтобы жизнь не стала списком дел.'],
      'air-air': ['Два воздуха: разговоры без конца', 'С {вами|ними} не бывает тишины: идеи, шутки, общие знакомые.', 'Много обсуждают и мало доводят до конца, о чувствах говорят реже, чем о делах.', 'Помогает записывать договорённости и иногда говорить прямо: что чувствуешь, а не только что думаешь.'],
      'water-water': ['Две воды: понимают без слов', 'Чувствуют настроение друг друга с полуслова и умеют поддержать.', 'Легко тонут в обидах вдвоём и долго молчат вместо того, чтобы сказать.', 'Помогает проговаривать обиды в тот же день и спокойно, пока они не выросли.'],
      'earth-fire': ['Огонь и земля: идея и тот, кто её сделает', 'Один зажигает, другой доводит до результата: вместе получается смело и надёжно.', 'Огню скучно ждать, земле тревожно спешить.', 'Помогает договориться о сроках: решение быстрое, но с планом и запасом.'],
      'air-fire': ['Огонь и воздух: легко и весело', 'Подзадоривают друг друга: идеи одного раздувают пыл другого.', 'Оба быстро загораются и так же быстро остывают к начатому.', 'Помогает выбрать одно общее дело и довести его до конца, прежде чем браться за новое.'],
      'fire-water': ['Огонь и вода: сильно, но горячо', 'Притягивает разница: напор одного и глубина другого.', 'Огонь говорит резко и быстро забывает, вода запоминает и обижается.', 'Помогает мягкий тон в споре и пауза, прежде чем отвечать.'],
      'air-earth': ['Земля и воздух: голова и руки', 'Один придумывает, другой делает: хорошо работают вместе над общим делом.', 'Земле нужны факты и порядок, воздуху свобода и перемены.', 'Помогает оставлять друг другу пространство и проверять планы фактами.'],
      'earth-water': ['Земля и вода: спокойно и надёжно', 'Земля даёт опору, вода тепло: рядом друг с другом спокойно.', 'Земля решает практично, вода сердцем, и иногда это ранит.', 'Помогает сначала выслушать чувства, а потом искать решение.'],
      'air-water': ['Воздух и вода: ум и чувство', 'Интересно друг с другом: один объясняет, другой чувствует.', 'Воздух уходит в разговоры, вода ждёт тепла и обижается на холодный тон.', 'Помогает говорить не только о делах, но и о том, как каждому сейчас.'],
    };
    const pairPA = PP[s.pairA] || PP.me, pairPB = PP[s.pairB] || PP.dariya;
    const pairSA = signMode ? s.pairSignA : pairPA.sign, pairSB = signMode ? s.pairSignB : pairPB.sign;
    const pairT = PAIR_TX[[EL[pairSA % 4], EL[pairSB % 4]].sort().join('-')];
    const vv = (str) => str.replace(/\{([^|}]*)\|([^}]*)\}/g, (m0, a, b) => (hasMe ? a : b));
    const pmA = s.pairA || 'me', pmB = s.pairB || 'dariya';
    const lpA = lpOf(pmA), lpB = lpOf(pmB), npk = numPairKey(lpA, lpB);
    const cxA = cnK(pmA), cxB = cnK(pmB), cxr = cnRel(cxA.a, cxB.a);
    const cxGood = cxr === 'trine' || cxr === 'friend' || cxr === 'same', cxBad = cxr === 'clash' || cxr === 'harm';
    const pairMore = {
      on: !signMode && !namesMode, nameA: nameOf(pmA), nameB: nameOf(pmB), numA: String(lpA), numB: String(lpB), numTitle: NUM_PAIR[npk][0], numText: NUM_PAIR[npk][1], grad: popNumGrad,
      chA: CN[cxA.a][2], chB: CN[cxB.a][2], cnA: cnAdj(cxA), cnB: cnAdj(cxB), cnTitle: CN_REL[cxr][0], cnText: CN_REL[cxr][1],
      cnBg: cxGood ? c.greenSoft : cxBad ? (dark ? 'rgba(240,138,60,.16)' : 'rgba(240,138,60,.12)') : c.fill, cnFg: cxGood ? c.green : cxBad ? '#D9701E' : c.label2,
      goCn: () => this.setState({ screen: 'signs', signsMode: 'cn', cnIdx: cxA.a, popup: null }),
    };
    const nameComp = computeNameCompatibility(pairNameAClean || 'Михаил', pairNameBClean || 'Дария');
    const pairNames = namesMode ? (nameComp.nameA + ' и ' + nameComp.nameB) : (signMode ? SIGNS.ru[pairSA] + ' и ' + SIGNS.ru[pairSB] : nameOf(s.pairA || 'me') + ' и ' + pairPB.name);
    const CQ = {
      relationship: [['Насколько вам хорошо вместе?', 'близость'], ['Слышите ли вы друг друга?', 'разговоры'], ['Из-за чего вы ссоритесь?', 'ссоры'], ['Как вы уживаетесь в быту?', 'быт'], ['Хватает ли каждому свободы?', 'свобода'], ['Надолго ли это?', 'надёжность']],
      romance: [['Есть ли взаимное притяжение?', 'притяжение'], ['Будет ли вам спокойно вместе?', 'спокойствие рядом'], ['Легко ли вам общаться?', 'общение'], ['Из-за чего можете поссориться?', 'ссоры'], ['Можно ли друг другу доверять?', 'доверие'], ['Есть ли у этого будущее?', 'будущее']],
      friendship: [['Можно ли рядом быть собой?', 'быть собой'], ['Есть ли у вас общие интересы?', 'общие интересы'], ['Поддержите ли друг друга в трудный момент?', 'поддержка'], ['Можно ли доверить друг другу личное?', 'доверие'], ['Легко ли вам общаться?', 'общение'], ['Из-за чего можете поссориться?', 'ссоры']],
      work: [['Как вы принимаете решения вместе?', 'решения'], ['Понимаете ли вы друг друга в работе?', 'понимание'], ['Совпадает ли ваш темп?', 'темп'], ['Как поделить роли?', 'роли'], ['Можно ли друг на друга положиться?', 'надёжность'], ['Что будет, когда горят сроки?', 'сроки']],
      general: [['Легко ли вам вместе?', 'лёгкость'], ['Понимаете ли вы друг друга?', 'понимание'], ['Из-за чего можете спорить?', 'споры'], ['Что вас сближает?', 'общее'], ['Чем вы друг друга дополняете?', 'дополнение'], ['Надолго ли эта связь?', 'надёжность']],
      family: [['Легко ли вам вместе?', 'близость'], ['Понимаете ли вы друг друга?', 'понимание'], ['Из-за чего спорите?', 'споры'], ['Как вы показываете заботу?', 'забота'], ['Хватает ли каждому своего места?', 'своё место'], ['Можно ли друг на друга положиться?', 'поддержка']],
      boss: [['Одинаково ли вы понимаете задачи?', 'задачи'], ['Видит ли руководитель результат?', 'оценка'], ['Как говорить о деньгах и росте?', 'деньги и рост'], ['Из-за чего бывают споры?', 'споры'], ['Хватает ли свободы в работе?', 'свобода'], ['Будет ли расти доверие?', 'доверие']],
      business: [['Совпадают ли ваши цели?', 'цели'], ['Как вы решаете вопросы денег?', 'деньги'], ['Кто за что отвечает?', 'роли'], ['Как вы рискуете?', 'риск'], ['Что будет при разногласиях?', 'споры'], ['Надолго ли это партнёрство?', 'надёжность']],
      ex: [['Можно ли спокойно общаться?', 'общение'], ['Остались ли обиды?', 'обиды'], ['Из-за чего можете снова поссориться?', 'споры'], ['Получится ли дружить?', 'дружба'], ['Как вести общие дела?', 'общие дела'], ['Как сохранить хорошие отношения?', 'спокойствие']],
    };
    const CT = {
      relationship: ['Рядом друг с другом вам тепло: один приносит в дом праздник, второй покой. Хорошо становится, когда вы оба замечаете это вслух, а не только про себя.', 'Чаще да, но говорите вы на разных скоростях. Один решает сразу и вслух, второму нужно время подумать. Помогает договориться: важное обсуждаете, когда у обоих есть полчаса, а не на ходу.', 'Чаще всего из-за внимания: одному важно, чтобы его замечали, второй уходит в себя и молчит. Молчание читается как холод. Короткое «я рядом, просто устал» снимает половину ссор.', 'Быт держится на энергии одного и гибкости другого. Сложности начинаются, когда дел много, а никто их не распределил. Список на холодильнике работает лучше, чем ожидание, что второй догадается.', 'Одному нужно больше людей и событий, другому больше тишины. Это не угроза отношениям, если у каждого есть свой вечер в неделю и никто на это не обижается.', 'У вас есть то, на чём держатся долгие пары: вы умеете мириться и возвращаться к хорошему. Главное не копить обиды до большого разговора.'],
      romance: ['Притяжение заметное: вам интересно друг с другом с первых встреч. Важно не торопить события, пока интерес не стал привычкой.', 'Спокойно станет не сразу: сначала много эмоций и догадок. Когда появятся простые ритуалы, вроде сообщения перед сном, тревоги станет меньше.', 'Переписка идёт легче живых разговоров. Встречайтесь чаще, чем пишете: так меньше поводов додумывать.', 'Из-за ожиданий: один ждёт шагов навстречу, второй не уверен, что это нужно. Скажите прямо, чего хотите, и споров станет меньше.', 'Доверие есть, но его надо подтверждать делами. Обещания лучше давать маленькие и выполнять их.', 'Шанс хороший, если вы оба готовы к спокойному темпу. Яркое начало у вас уже есть, теперь важна надёжность.'],
      friendship: ['Вам не нужно друг перед другом стараться: оба говорят как есть и не обижаются на прямоту. Это редкость, её стоит беречь.', 'Общего много в делах: планы, поездки, полезные покупки. Меньше общего в отдыхе: одному нужна компания, второму тишина. Помогает по очереди выбирать, как проведёте выходные.', 'Да, и очень по-деловому: поможете решить проблему, найдёте нужного человека, приедете. Словами поддерживаете хуже, поэтому иногда стоит просто спросить, как дела.', 'Делами делитесь легко, чувствами осторожно. Доверие растёт медленно, но если появилось, то надолго.', 'Легко, когда разговор про дело, и сложнее, когда про чувства. Шутки и общие планы сближают вас быстрее долгих разговоров.', 'Из-за мелочей и критики. Оба замечают ошибки и любят их поправить, а второму это слышится как упрёк. Помогает правило: сначала спросить, нужен ли совет.'],
      work: ['Решения получаются, когда один предлагает, а второй проверяет. Хуже, когда оба ждут, кто начнёт первым.', 'Понимаете друг друга с полуслова в задачах и хуже в сроках. Записывайте договорённости, тогда вопросов почти не будет.', 'Темп разный: один любит быстро и сразу, второй тщательно и по шагам. Делите задачи именно по этому признаку.', 'Одному лучше вести переговоры и идеи, второму цифры и порядок. Тогда вы не мешаете друг другу.', 'Да. Оба держат слово, и это главная сила вашей пары в работе.', 'Под давлением появляется резкость. Короткая пауза и общий список дел помогают пройти аврал без ссор.'],
      general: ['Рядом вам в целом спокойно: не нужно тратить силы, чтобы понравиться. Лучше всего вы ладите, когда заняты общим делом.', 'Чаще да, хотя говорите вы на разных скоростях: один решает сразу, второму нужно время. Не торопите друг друга с ответом.', 'Из-за темпа и мелочей: один хочет всё сразу, второй по шагам. Споры короткие, если не копить их.', 'Похожее отношение к людям и чувство юмора. Вам интересно обсуждать одно и то же, и это держит лучше обещаний.', 'Один приносит энергию и идеи, второй спокойствие и порядок. Вместе получается и смело, и надёжно.', 'Связь крепкая, если не исчезать надолго. Её держат не громкие слова, а то, что вы рядом в обычные дни.'],
      family: ['Рядом вам спокойно, если не нужно ничего доказывать. Лучше всего вы ладите в делах: что-то починить, приготовить, съездить вместе.', 'В главном да, в мелочах не всегда. Один говорит прямо, второй намёками, и намёки часто не доходят. Помогает спрашивать, а не угадывать.', 'Из-за советов, о которых не просили. Каждый уверен, что знает, как лучше для другого. Короткое «спасибо, я сам решу» снимает половину споров.', 'По-разному: один делом, второй словами и звонками. Если это заметить, обиды «ты обо мне не думаешь» уходят.', 'Иногда тесно: родным кажется, что им можно всё. Договоритесь о простых вещах: когда звонить, когда приходить, о чём не спрашивать.', 'Да. В трудный момент вы приедете друг к другу без лишних вопросов, и это главное, что вас держит.'],
      boss: ['Цель видите одинаково, а путь по-разному: руководителю важен срок, второму важно сделать хорошо. Договоритесь в начале, что считается «готово».', 'Видит, если результат показывать, а не ждать, что заметят. Короткий отчёт в конце недели работает лучше долгих разговоров.', 'Цифрами и сделанным: что получилось и что это дало. Просьба без фактов звучит как жалоба, с фактами как предложение.', 'Из-за контроля: руководитель проверяет, второй читает это как недоверие. Помогает заранее договориться, когда и как сверяться.', 'Свободы больше там, где уже есть доверие. Начните с малого: одна задача целиком под ответственность второго.', 'Да, если держать слово в мелочах. Здесь доверие растёт от выполненных обещаний, а не от разговоров.'],
      business: ['В главном да: оба хотите дело, которое растёт, а не просто приносит деньги. Разница в сроках: один готов ждать, второй хочет результат быстрее.', 'Один считает каждую трату, второй готов вкладываться ради роста. Это работает, если заранее записать, сколько и на что вы готовы тратить.', 'Одному лучше идут люди и переговоры, второму цифры и порядок. Поделите дела именно так и не заходите в зону друг друга без спроса.', 'Риск вы видите по-разному: для одного это шанс, для другого угроза. Правило «пробуем на малом бюджете» снимает большинство споров.', 'Споры быстрые и жёсткие, но и отходите вы быстро. Ночь на раздумье перед большим решением сбережёт и деньги, и отношения.', 'Шанс хороший, если договорённости на бумаге: доли, роли и что делать, если кто-то захочет выйти. Это не недоверие, а забота о деле.'],
      ex: ['Да, если говорить о делах и коротко. Долгие разговоры о прошлом быстро возвращают старые споры.', 'Немного осталось у обоих, и всплывает оно в мелочах: тон, опоздание, старая шутка. Не обязательно всё выяснять, можно просто не задевать.', 'Из-за старых ролей: один снова начинает поучать, второй снова обижается. Помогает держать разговор в настоящем, а не в том, как было.', 'Дружба возможна, но не сразу. Сначала нужно время, когда вы почти не общаетесь, потом станет проще.', 'По-деловому и письменно: сроки, суммы, кто что делает. Так меньше поводов для обид.', 'Уважать новую жизнь друг друга и не обсуждать её. Хорошие отношения после расставания держатся на вежливости, а не на откровенности.'],
    };
    const BASE = { relationship: [71, 64, 47, 59, 52, 76], romance: [80, 63, 69, 50, 58, 66], friendship: [82, 66, 74, 58, 69, 44], work: [61, 72, 49, 67, 78, 55], ex: [55, 48, 41, 52, 64, 45], general: [68, 62, 49, 71, 66, 63], family: [70, 58, 46, 64, 52, 80], boss: [63, 58, 50, 47, 55, 68], business: [66, 52, 70, 48, 51, 62] };
    const ctxKey = REL.some((x) => x[0] === s.pairRel) ? s.pairRel : 'relationship';
    const qKey = ctxKey;
    // what each answer is built from: the same synastry dimensions as the app's compatibility engine
    const DIM_BASIS = { closeness: 'Солнце и Луна, Луна и Венера', talk: 'Меркурий с Солнцем, Луной и Меркурием', conflict: 'Марс с Венерой, Марсом и Меркурием', home: 'Луна с Луной, Венера с Венерой', freedom: 'Сатурн с Солнцем, Луной и Венерой', stability: 'Сатурн с Солнцем и Луной, Солнце и Луна', attraction: 'Венера и Марс, Луна и Венера', trust: 'Луна и Венера, Сатурн', interest: 'Солнце с Солнцем, Венера с Венерой, Юпитер', support: 'Юпитер с Солнцем и Луной, Солнце и Луна', self: 'Солнце с Солнцем и Меркурием', decide: 'Меркурий с Меркурием и Солнцем', pace: 'Марс с Марсом', roles: 'Сатурн, Солнце с Солнцем', duty: 'Сатурн с Солнцем, Луной и Марсом', pressure: 'Марс с Марсом и Меркурием' };
    const CQD = { general: ['closeness', 'talk', 'conflict', 'interest', 'support', 'stability'], relationship: ['closeness', 'talk', 'conflict', 'home', 'freedom', 'stability'], romance: ['attraction', 'closeness', 'talk', 'conflict', 'trust', 'stability'], friendship: ['self', 'interest', 'support', 'trust', 'talk', 'conflict'], work: ['decide', 'talk', 'pace', 'roles', 'duty', 'pressure'], ex: ['talk', 'trust', 'conflict', 'closeness', 'duty', 'stability'], family: ['closeness', 'talk', 'conflict', 'support', 'freedom', 'stability'], boss: ['decide', 'self', 'roles', 'pressure', 'freedom', 'trust'], business: ['interest', 'duty', 'roles', 'decide', 'conflict', 'stability'] };
    const pairKey = signMode ? 's' + pairSA + '-' + pairSB : (s.pairA || 'me') + '-' + (s.pairB || 'dariya');
    const seedN = [...pairKey].reduce((acc0, ch) => acc0 + ch.charCodeAt(0), 0);
    const special = pairKey === 'me-dariya' || pairKey === 'nika-mark';
    const crScores = BASE[ctxKey].map((v, i) => (special ? v : Math.max(30, Math.min(92, v + ((Math.floor(seedN / (i + 1)) % 7) - 3) * (i % 2 ? 1 : -1)))));
    const ansOf = (v) => (v >= 78 ? ['да', '#ffffff', '#16A34A', '#22C55E'] : v >= 62 ? ['скорее да', '#ffffff', '#0D9488', '#14B8A6'] : v >= 48 ? ['по-разному', '#ffffff', '#D97706', '#F59E0B'] : ['непросто', '#ffffff', '#EA580C', '#F97316']);
    const fullOpen = acc === 'plus' || s.pairOwned || (s.ownedPairIds || []).includes([s.pairA,s.pairB].sort().join('/'));
    const elIdx = (() => { const a = EL[pairSA % 4], b = EL[pairSB % 4]; if (a === b) return 72; const k = [a, b].sort().join('-'); return k === 'air-fire' || k === 'earth-water' ? 68 : k === 'fire-water' || k === 'air-earth' ? 47 : 54; })();
    const crIdx = namesMode ? nameComp.score : (signMode ? elIdx : Math.round(crScores.reduce((x, y) => x + y, 0) / crScores.length));
    const gHead = (v) => (v >= 62 ? 'Вам легко друг с другом' : v >= 55 ? 'Чаще легко, чем трудно' : v >= 48 ? 'Поровну лёгкого и трудного' : v >= 35 ? 'Чаще трудно, чем легко' : 'Вместе будет непросто');
    const gPos = (v) => (v < 48 ? (v / 48) / 3 : v < 62 ? 1 / 3 + ((v - 48) / 14) / 3 : 2 / 3 + ((Math.min(v, 100) - 62) / 38) / 3);
    const gPt = (fr, rad) => [100 + rad * Math.cos(Math.PI * (1 - fr)), 100 - rad * Math.sin(Math.PI * (1 - fr))];
    const gArc = (a, b) => { const p1 = gPt(a, 80), p2 = gPt(b, 80); return 'M' + p1[0].toFixed(2) + ' ' + p1[1].toFixed(2) + ' A80 80 0 0 1 ' + p2[0].toFixed(2) + ' ' + p2[1].toFixed(2); };
    const needle = gPt(gPos(crIdx), 68);
    const qs = CQ[qKey];
    const crOrder = crScores.map((v, i) => [v, i]).sort((x, y) => y[0] - x[0]);
    const NAMES = { me: [acc === 'guest' ? 'Ты' : 'Михаил', 'тебя', 'Михаила'], dariya: ['Дария', 'Дарию', 'Дарии'], nika: ['Ника', 'Нику', 'Ники'], mark: ['Марк', 'Марка', 'Марка'], artem: ['Артём', 'Артёма', 'Артёма'], olya: ['Оля', 'Олю', 'Оли'], sasha: ['Саша', 'Сашу', 'Саши'] };
    const kA = s.pairA || 'me', kB = s.pairB || 'dariya';
    const infTitle = (x, y) => (x === 'me' ? 'Как ты влияешь на ' + NAMES[y][1] : 'Как ' + NAMES[x][0] + ' влияет на ' + NAMES[y][1]);
    const INF = { 'me-dariya': ['Рядом с тобой она спокойнее: ты умеешь выслушать и не перебиваешь, когда она горячится.', 'С ней ты смелее: она вытаскивает тебя туда, куда ты сам бы не пошёл, и потом ты этому рад.'], 'nika-mark': ['С Никой Марк быстрее доводит дела до конца и меньше откладывает.', 'Марк помогает Нике замечать мелочи, которые она пропускает в спешке.'] };
    const infTx = INF[kA + '-' + kB] || ['Добавляет спокойствия и уверенности, когда всё идёт не по плану.', 'Помогает смотреть на вещи проще и не застревать в сомнениях.'];
    const WHY = { 'me-dariya': ['Луна Михаила в трине к Солнцу Дарии: мягкая связь, рядом друг с другом спокойно', 'Венера Дарии в оппозиции к Марсу Михаила: сильное притяжение, но и споры', 'Меркурий Михаила в квадрате к Меркурию Дарии: острая связь, вы по-разному говорите'], 'nika-mark': ['Солнца Ники и Марка в земных знаках, в трине: это мягкая связь, вам легко вместе', 'Луна Ники рядом с Венерой Марка', 'Марс Марка в квадрате к Меркурию Ники: острая связь, вы по-разному говорите'] };
    const crWhy = WHY[kA + '-' + kB] || ['Солнца: ' + SIGNS.ru[pairSA] + ' и ' + SIGNS.ru[pairSB], 'Луна ' + NAMES[kA][2] + ' в аспекте к Венере ' + NAMES[kB][2], 'Меркурий ' + NAMES[kB][2] + ' в аспекте к Марсу ' + NAMES[kA][2]];
    const avOf2 = (p, si, side) => {
      if (namesMode) {
        const nm0 = side === 'A' ? nameComp.nameA : nameComp.nameB;
        return { bg: side === 'A' ? 'linear-gradient(140deg,#5B5BF7,#4527D6)' : 'linear-gradient(140deg,#FF7A2F,#E2550E)', hasImg: false, img: '', hasLetter: true, letter: (nm0[0] || '?').toUpperCase() };
      }
      return signMode ? { bg: c.paper, hasImg: true, img: ILL[si], hasLetter: false, letter: '' } : { bg: p.bg, hasImg: false, img: '', hasLetter: true, letter: p.letter };
    };
    const cres = {
      person: !signMode && !namesMode, sign: signMode, namesMode, free: !signMode && !namesMode && !fullOpen, full: !signMode && !namesMode && fullOpen,
      kicker: namesMode ? 'По именам' : (signMode ? 'По знакам' : (REL.find((x) => x[0] === ctxKey) || REL[0])[1] + ' · ' + (fullOpen ? 'полный разбор' : 'основные ответы')),
      a: avOf2(pairPA, pairSA, 'A'), b: avOf2(pairPB, pairSB, 'B'), names: pairNames,
      signs: namesMode ? ('Созвучие имён · ' + nameComp.score + '%') : (signMode ? (s.pairGA === 'f' ? 'Она' : 'Он') + ' и ' + (s.pairGB === 'f' ? 'она' : 'он') : SIGNS.ru[pairSA] + ' · ' + SIGNS.ru[pairSB]),
      change: () => this.setState({ screen: 'pair' }), changeLabel: namesMode ? 'Ввести другие имена' : (signMode ? 'Изменить знаки' : 'Изменить людей или тип отношений'),
      g: { hard: gArc(0, 0.325), mixed: gArc(0.342, 0.658), easy: gArc(0.675, 1), nx: needle[0].toFixed(2), ny: needle[1].toFixed(2) },
      gauge: (() => {
        const gMode = s.compatGauge || 'orbit';
        const score = Math.max(15, Math.min(99, Number(crIdx) || 72));
        const tNorm = Math.max(0, Math.min(1, (score - 25) / 70));
        const ax = (44 + tNorm * 40).toFixed(1);
        const bx = (196 - tNorm * 40).toFixed(1);
        const haloR = (28 + tNorm * 22).toFixed(1);
        const accent = score >= 75 ? '#16A34A' : score >= 55 ? '#D97706' : '#EA580C';
        const ringCirc = 2 * Math.PI * 52;
        const ringArc = ringCirc * 0.75;
        const ringFill = (ringArc * (score / 100)).toFixed(1);
        const ringRem = (ringCirc - Number(ringFill)).toFixed(1);
        const shift = (1 - tNorm) * 24;
        const wavePts = (phase) => {
          const pts = [];
          for (let x = 8; x <= 232; x += 14) {
            const rad = ((x - 8) / 224) * Math.PI * 3 + phase;
            const y = 44 + Math.sin(rad) * 20;
            pts.push((x === 8 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1));
          }
          return pts.join(' ');
        };
        const subWarmth = Math.min(98, Math.max(38, Math.round(score + 3)));
        const subTalk = Math.min(96, Math.max(34, Math.round(score - 5)));
        const subTrust = Math.min(99, Math.max(40, Math.round(score + 1)));
        const labelA = namesMode ? (nameComp.nameA[0] || 'А').toUpperCase() : (avOf2(pairPA, pairSA, 'A').letter || 'А');
        const labelB = namesMode ? (nameComp.nameB[0] || 'Б').toUpperCase() : (avOf2(pairPB, pairSB, 'B').letter || 'Б');
        return {
          mode: gMode,
          isOrbit: gMode === 'orbit',
          isRing: gMode === 'ring',
          isWave: gMode === 'wave',
          isLegacy: gMode === 'legacy',
          pct: score + '%',
          accent,
          ax, bx, haloR, labelA, labelB,
          ringDash: ringFill + ' ' + ringRem,
          ringTrackDash: ringArc.toFixed(1) + ' ' + (ringCirc - ringArc).toFixed(1),
          waveA: wavePts(0),
          waveB: wavePts(shift * 0.085),
          subBars: [
            { label: 'Тепло', val: subWarmth + '%', w: subWarmth + '%', col: '#16A34A' },
            { label: 'Диалог', val: subTalk + '%', w: subTalk + '%', col: '#5B4FE0' },
            { label: 'Опора', val: subTrust + '%', w: subTrust + '%', col: '#D97706' },
          ],
          setOrbit: () => this.setState({ compatGauge: 'orbit' }),
          setRing: () => this.setState({ compatGauge: 'ring' }),
          setWave: () => this.setState({ compatGauge: 'wave' }),
          setLegacy: () => this.setState({ compatGauge: 'legacy' }),
        };
      })(),
      headline: namesMode ? nameComp.headline : gHead(crIdx),
      strongLine: namesMode ? nameComp.summary : (signMode ? pairT[0] : 'Сильнее всего: ' + qs[crOrder[0][1]][1] + '. Труднее всего: ' + qs[crOrder[crOrder.length - 1][1]][1] + '.'),
      topics: REL.map(([k, label]) => ({ label, bg: ctxKey === k ? c.accent : c.fill, fg: ctxKey === k ? '#ffffff' : c.label, pick: () => this.setState({ pairRel: k }) })),
      rows: qs.map((q, i) => { const a = ansOf(crScores[i]); const open = fullOpen || i < 2; return { q: q[0], tag: a[0], tagFg: a[1], tagBg: a[2], bar: a[3], w: crScores[i] + '%', hasText: open, text: open ? CT[qKey][i] : '', locked: !open, border: i ? '1px solid ' + c.sep : '0' }; }),
      extras: ['Почему так и что делать: ответы на все 6 вопросов', 'Кто на кого как влияет', 'Когда лучше поговорить', 'Почему так: связи двух карт'].map((x, i) => ({ t: x, border: i ? '1px solid ' + c.sep : '0' })),
      influence: [[infTitle(kA, kB), infTx[0]], [infTitle(kB, kA), infTx[1]]].map((x, i) => ({ t: x[0], f: x[1], border: i ? '1px solid ' + c.sep : '0' })),
      talk: [['ср', '21', 'good'], ['чт', '22', 'good'], ['пт', '23', 'even'], ['сб', '24', 'hard'], ['вс', '25', 'hard'], ['пн', '26', 'hard'], ['вт', '27', 'even']].map((x) => ({ dow: x[0], d: x[1], bg: x[2] === 'good' ? c.greenSoft : x[2] === 'hard' ? 'rgba(234,88,12,.16)' : c.paper, fg: x[2] === 'good' ? c.green : x[2] === 'hard' ? '#C2410C' : c.label, dot: x[2] === 'good' ? c.green : x[2] === 'hard' ? '#EA580C' : 'transparent' })),
      why: crWhy,
      index: String(crIdx), calc: qs.map((q, i) => ({ basis: 'Считаем по: ' + DIM_BASIS[(CQD[qKey] || CQD.general)[i]], w: crScores[i] + '%', bar: crScores[i] >= 70 ? '#22C55E' : crScores[i] >= 50 ? '#F59E0B' : '#F97316', word: crScores[i] >= 70 ? 'легко' : crScores[i] >= 50 ? 'по-разному' : 'договариваться', q: q[0], v: String(crScores[i]) })),
      signStrong: vv(pairT[1]), signDiff: vv(pairT[2]), signAdvice: vv(pairT[3]), toDate: () => this.setState({ pairMode: 'date', screen: 'pair' }),
      nameRes: {
        nameA: nameComp.nameA, numA: String(nameComp.archetypeA.number), roleA: nameComp.archetypeA.label, traitA: nameComp.archetypeA.trait,
        nameB: nameComp.nameB, numB: String(nameComp.archetypeB.number), roleB: nameComp.archetypeB.label, traitB: nameComp.archetypeB.trait,
        attract: nameComp.attract, talk: nameComp.talk, friction: nameComp.friction, advice: nameComp.advice,
      },
      note: namesMode ? 'Посчитано по звучанию и числам имён. По датам рождения разбор ещё глубже.' : (signMode ? 'Это сравнение по двум знакам. По датам рождения ответы точнее.' : fullOpen ? 'Посчитано по двум датам рождения. С точным временем рождения обоих связей станет больше.' : 'Посчитано по датам рождения. Если добавить точное время рождения обоих, ответы станут точнее.'),
    };
    const peopleRows = [['Дария', 'Д', 'partner', 'linear-gradient(140deg,#FF7A2F,#E2550E)', SYM[4], 'партнёр', 'Лёгкий день, позови гулять', c.green], ['Катя', 'К', 'friend2', 'linear-gradient(140deg,#22B8CF,#0E7490)', SYM[9], 'подруга', 'Скорее всего устала, лучше напиши вечером', '#F08A3C'], ['Артём', 'А', 'friend', 'linear-gradient(140deg,#8B5CF6,#5B21B6)', SYM[2], 'друг', 'Занят делами до выходных', c.label3]].map((p, i) => ({ name: p[0], letter: p[1], bg: p[3], sym: p[4], rel: p[5], today: p[6], dot: p[7], border: i ? '1px solid ' + c.sep : '0', open: () => this.setState({ screen: 'person' }) }));
    const PT = { who: ['Какая она', 'Дария из тех, кто заряжает компанию. Ей важно, чтобы её замечали и хвалили, и она искренне радуется чужим успехам. Вспыхивает быстро, но так же быстро отходит. Решает сразу и не любит долгих раздумий.', false], joy: ['Что её радует', 'Внимание при людях, а не наедине. Сюрприз, о котором можно рассказать подругам. Когда её мнение спрашивают первой.', false], peace: ['Как с ней мириться', 'Дай ей выговориться до конца и не перебивай. Потом одно тёплое слово и предложение сделать что-то вместе. Долго дуться она не умеет.', false], love: ['Как она любит', 'Ярко и щедро. Ждёт того же в ответ: если ты холоднее, она решит, что дело в ней.', true], anger: ['Что её злит', 'Когда её не замечают или обесценивают старания. Шутки над ней при людях лучше не пробовать.', true], work: ['Работа и деньги', 'Хорошо там, где можно быть на виду. Тратит легко, особенно на красоту.', true], talk: ['Как с ней говорить', 'Начинай с хорошего, потом о сложном. Длинные переписки утомляют, лучше голосом.', true], gift: ['Что подарить', 'Что-то красивое и заметное, а лучше впечатление: концерт, ужин, поездка.', true] };
    const personTopics = Object.keys(PT).map((key) => { const on = s.personTopic === key; return { label: PT[key][0], bg: on ? c.label : c.paper, fg: on ? c.page : c.label, sh: on ? 'none' : c.groupShadow, pick: () => this.setState({ personTopic: key }) }; });
    const ptk = PT[s.personTopic];
    const personTopic = { title: ptk[0], text: ptk[1], locked: ptk[2] && !plusOn };
    const traits = [['спокойная', 'вспыльчивая', '70%'], ['закрытая', 'общительная', '85%'], ['долго думает', 'решает сразу', '78%'], ['любит тишину', 'любит компанию', '80%']].map((x) => ({ a: x[0], b: x[1], pos: x[2] }));

    // rest
    const I = { headphones: P('06e51b8f056ff91f77037cbffdf43766'), book: P('cb36ecd5fc8e6f4c9b386ee96d38616c'), tests: P('90962467097c08736bab0f1b1532e0cf'), cloud: P('aced59dbf23d992befc2eda5d4605d13'), moon: P('71da54ea236f8980abc5b588f30975af'), puzzle: P('66859e3fdd2412268747579920b6cda8') };
    const poster = (img, title, sub, w, h, go) => ({ badge: false, badgeText: '', go, bg: '#DCE3EE', img, title, sub, w: w + 'px', h: h + 'px', imgL: '0', imgW: '100%', imgH: '100%', imgM: '0', fit: 'cover', filter: 'none' });
    const cover = (bgx, img, title, sub, w, h, imgS, go) => ({ badge: false, badgeText: '', imgL: '50%', imgW: imgS + 'px', imgH: imgS + 'px', fit: 'contain', filter: 'none', go: go || (() => null), bg: bgx, img, title, sub, w: w + 'px', h: h + 'px', imgS: imgS + 'px', imgM: (-imgS / 2) + 'px 0 0 ' + (-imgS / 2) + 'px' });
    // tests
    const TESTS = {"love":{"theme":"Отношения","title":"Твой язык любви","short":"Как тебе привычнее чувствовать любовь","about":"Люди по-разному показывают и замечают любовь: одним важны слова, другим время вместе, третьим помощь делом. Узнаешь свой главный язык и подскажешь близким, как тебя радовать.","basis":"Основа: модель пяти языков любви семейного консультанта Гэри Чепмена.","gets":["Твой главный язык любви и запасной","Как это проявляется в отношениях","3 совета для тебя и близких"],"mins":2,"cover":["linear-gradient(160deg,#FCE7E7,#F4B4B4)","/canvas-assets/b23049b1050622963c7d3ccc88ea674e.webp"],"kind":"types","order":["time","words","touch","service","gifts"],"q":[["Что больше порадует после трудного дня?",[["Услышать: «ты молодец, я тобой горжусь»","words"],["Вечер вдвоём без телефонов","time"],["Долгие крепкие объятия","touch"],["Дома уже приготовили ужин","service"]]],["Когда тебе грустно, что помогает лучше всего?",[["Человек рядом, просто слушает","time"],["Приносит что-то маленькое, что ты любишь","gifts"],["Берёт на себя твои дела","service"],["Говорит тёплые слова","words"]]],["Что ранит сильнее?",[["Про твой праздник забыли и пришли без подарка","gifts"],["Твои старания никто не заметил","words"],["Весь вечер человек рядом, но в телефоне","time"],["При встрече даже не обняли","touch"]]],["Как ты чаще всего показываешь любовь?",[["Помогаю делом","service"],["Дарю подарки, даже мелочи","gifts"],["Обнимаю, держу за руку","touch"],["Говорю и пишу тёплые слова","words"]]],["Идеальный выходной с близким человеком",[["Весь день вместе, без планов","time"],["Близкий берёт на себя скучные дела, а ты отдыхаешь","service"],["Сюрприз, который готовили заранее","gifts"],["Валяться в обнимку под кино","touch"]]],["Что ты бережёшь как память?",[["Записки и сообщения с тёплыми словами","words"],["Подарки, даже самые простые","gifts"],["Фото из поездок вдвоём","time"],["Случаи, когда тебя выручили","service"]]],["Что тебе приятнее услышать?",[["«Я горжусь тобой»","words"],["«Давай я это сделаю за тебя»","service"],["«У меня для тебя свободен весь вечер»","time"],["«Иди сюда, обниму»","touch"]]],["Какой подарок тронул бы сильнее всего?",[["Вещь, о которой была речь месяц назад","gifts"],["Письмо от руки","words"],["Поездка вдвоём","time"],["Массаж после тяжёлой недели","touch"]]]],"res":{"words":{"name":"Слова","title":"Твой язык любви: слова","summary":"Тебе важно слышать, что тебя ценят. Тёплое «спасибо» и «я горжусь тобой» заряжают сильнее любого подарка.","how":"Хорошие слова ты помнишь годами, а резкое слово ранит надолго. Если близкий молчит, легко решить, что он охладел.","strength":"Ты умеешь поддержать словом в нужный момент, и людям рядом с тобой тепло.","watch":"Не все умеют говорить о чувствах. Кто-то любит делами, и это тоже любовь, просто на другом языке.","tips":["Скажи близким прямо: «мне важно слышать, что ты меня ценишь»","Сохраняй тёплые сообщения и перечитывай их в трудный день","Говори другим тёплые слова первым: они возвращаются"]},"time":{"name":"Время вместе","title":"Твой язык любви: время вместе","summary":"Для тебя любовь это внимание без спешки. Час разговора без телефонов значит больше, чем дорогой подарок.","how":"Тебя задевает, когда близкий рядом, но мыслями далеко. Ты помнишь не подарки, а вечера и поездки.","strength":"Ты умеешь быть рядом по-настоящему: слушать и не отвлекаться. Это редкий дар.","watch":"Когда у близкого завал на работе, это не значит, что он любит меньше. Договоритесь о своём времени заранее.","tips":["Заведите своё время: например, ужин без телефонов по средам","Говори, что тебе нужно внимание, а не жди, что догадаются","Короткие 15 минут разговора каждый день работают лучше редких больших свиданий"]},"gifts":{"name":"Подарки","title":"Твой язык любви: подарки","summary":"Подарок для тебя знак, что о тебе думали. Важна не цена, а то, что выбрали именно для тебя.","how":"Ты хранишь даже мелочи и помнишь, кто что подарил. Забытый праздник ранит тебя сильнее, чем других.","strength":"Ты умеешь угадывать подарки, потому что внимательно слушаешь людей.","watch":"Не путай любовь с ценой подарка: самые дорогие сердцу вещи часто стоят копейки.","tips":["Подскажи близким, что тебя радуют мелочи «просто так»","Веди заметку с идеями подарков для близких, это твоя сильная сторона","Замечай и другие знаки любви: помощь, время, слова"]},"service":{"name":"Помощь делом","title":"Твой язык любви: помощь делом","summary":"Для тебя любовь видна в делах. Когда близкий берёт на себя твою заботу, ты чувствуешь, что тебя любят.","how":"Красивые слова без дел тебя не убеждают. Трогает, когда без просьбы починили, привезли, приготовили.","strength":"На тебя можно положиться: ты помогаешь делом, без лишних слов.","watch":"Не все замечают дела. Иногда скажи словами, что делаешь это из любви, и проси о помощи прямо.","tips":["Проси конкретно: «сможешь забрать посылку?» работает лучше намёков","Замечай, что делают для тебя, и благодари вслух","Не бери на себя всё: так копятся усталость и обида"]},"touch":{"name":"Прикосновения","title":"Твой язык любви: прикосновения","summary":"Тебе важно чувствовать близость: объятия, рука в руке, плечо рядом. Так ты понимаешь, что всё хорошо.","how":"После ссоры тебе проще помириться объятием, чем долгим разговором. Без прикосновений становится холодно, даже если всё в порядке.","strength":"Ты умеешь утешить без слов: одно твоё объятие стоит длинного разговора.","watch":"Не все любят прикосновения так же. Спроси, как удобно близкому, и не принимай отказ на свой счёт.","tips":["Обнимай близких при встрече и прощании, это работает каждый день","Скажи прямо: «мне спокойнее, когда ты рядом и держишь за руку»","Плед, тёплый душ и массаж тоже помогают, когда никого нет рядом"]}},"chart":"В карте любовь показывает Венера. У тебя она в Рыбах: тебе важна душевная близость. Сравни с результатом теста: совпадает?","demo":[1,0,2,2,0,0,2,1]},"conflict":{"theme":"Отношения","title":"Как ты ведёшь себя в споре","short":"Твой стиль в ссорах и спорах","about":"В споре каждый ведёт себя по-своему: кто-то давит, кто-то уходит, кто-то ищет решение для всех. Узнаешь свой привычный стиль, когда он помогает, а когда мешает.","basis":"Основа: модель стилей поведения в конфликте Томаса и Килманна.","gets":["Твой стиль в споре из пяти","Когда он помогает, а когда мешает","3 совета, как спорить без обид"],"mins":2,"cover":["linear-gradient(160deg,#DCE7FF,#A9C1F5)","/canvas-assets/d4073859187f3ebc22ee3d91ee06739d.webp"],"kind":"types","order":["collab","compromise","compete","avoid","accommodate"],"q":[["Коллега выдал твою идею за свою. Что ты сделаешь?",[["Сразу скажу при всех, чья это идея","compete"],["Поговорю с ним наедине и договоримся","collab"],["Промолчу, не хочу скандала","avoid"],["Предложу считать идею общей","compromise"]]],["Вы с другом спорите, куда пойти вечером",[["Настаиваю на своём, я знаю место лучше","compete"],["Ищем место, где будет хорошо обоим","collab"],["Пусть выбирает он, мне не так важно","accommodate"],["Сегодня его вариант, в следующий раз мой","compromise"]]],["Близкий человек обиделся, но молчит",[["Подожду, само пройдёт","avoid"],["Спрошу прямо и выслушаю","collab"],["Извинюсь, даже если не понимаю за что","accommodate"],["Скажу, что дуться бесполезно","compete"]]],["В споре тебе важнее...",[["Чтобы победила правда, то есть моя позиция","compete"],["Чтобы не пострадали отношения","accommodate"],["Поскорее закончить спор","avoid"],["Найти решение, где никто не проиграл","collab"]]],["Соседи шумят по ночам",[["Стучу в стену или пишу в общий чат","compete"],["Терплю, неудобно связываться","avoid"],["Захожу днём и спокойно договариваемся","collab"],["Прошу тишины хотя бы в будни","compromise"]]],["Руководитель предлагает невыгодное тебе решение",[["Соглашусь, ему виднее","accommodate"],["Предложу свой вариант с расчётами","collab"],["Поторгуюсь и соглашусь на часть","compromise"],["Промолчу, а потом сделаю по-своему","avoid"]]],["После ссоры ты обычно...",[["Первым иду мириться, даже если прав","accommodate"],["Жду, когда придут мириться ко мне","compete"],["Делаю вид, что ничего не было","avoid"],["Предлагаю обсудить, что пошло не так","collab"]]],["Что про тебя скажут друзья?",[["«С тобой не поспоришь»","compete"],["«С тобой всегда можно договориться»","compromise"],["«Ты скорее уступишь, чем поссоришься»","accommodate"],["«Ты умеешь найти решение для всех»","collab"]]]],"res":{"compete":{"name":"Боец","title":"В споре ты боец","summary":"В споре ты идёшь до конца и отстаиваешь свою позицию. Это помогает, когда нужно быстро решить или защитить важное.","how":"Отступить трудно, даже если спор о мелочи. Бывает, что спор выигран, а в отношениях остался осадок.","strength":"Ты не даёшь себя в обиду и умеешь защитить своих.","watch":"Не каждый спор стоит победы. Спроси себя: через неделю это будет важно?","tips":["Перед ответом сделай паузу на три вдоха","Спрашивай «как ты это видишь?», прежде чем доказывать","Выбирай, где стоять до конца, а где можно уступить"]},"collab":{"name":"Дипломат","title":"В споре ты дипломат","summary":"Ты ищешь решение, где выигрывают все. Это самый сильный стиль, но он требует времени и сил.","how":"Ты разбираешься, что на самом деле важно каждому, а не просто споришь о позициях.","strength":"С тобой можно договориться даже в сложной ситуации, поэтому тебе доверяют.","watch":"Не всё стоит долгих переговоров. В мелочах иногда проще уступить или быстро решить.","tips":["Начинай с вопроса: «что для тебя здесь главное?»","Записывайте договорённости, чтобы не спорить второй раз","Мелкие вопросы решай быстро, силы береги для важных"]},"compromise":{"name":"Переговорщик","title":"В споре ты переговорщик","summary":"Ты быстро находишь середину: немного уступить, немного получить. Споры заканчиваются быстро и без обид.","how":"Ты предлагаешь «давай поровну» и «сегодня по-твоему, завтра по-моему». Это честно и удобно.","strength":"Ты снимаешь напряжение и не даёшь спору затянуться.","watch":"Половина не всегда лучшее решение: иногда стоит поискать вариант, где довольны оба полностью.","tips":["Перед компромиссом спроси себя, что для тебя важно на самом деле","Не уступай главное ради быстрого мира","Иногда предлагай подумать вместе, а не делить пополам"]},"avoid":{"name":"Наблюдатель","title":"В споре ты наблюдатель","summary":"Ты стараешься не вступать в спор и ждёшь, пока всё уляжется. Иногда это мудро, но важное так может остаться нерешённым.","how":"Ты промолчишь, сменишь тему или уйдёшь. Обида при этом не исчезает, а копится внутри.","strength":"Ты не раздуваешь ссоры из мелочей и умеешь сохранять спокойствие.","watch":"Если молчать о важном, оно вернётся в самый неудобный момент.","tips":["Говори о важном, когда эмоции улеглись, но не откладывай надолго","Начинай с «мне неприятно, когда...» вместо обвинений","Выбери одну тему, которую давно откладываешь, и обсуди её на этой неделе"]},"accommodate":{"name":"Хранитель мира","title":"В споре ты хранитель мира","summary":"Ради хороших отношений ты легко уступаешь. Близким с тобой спокойно, но твои желания часто остаются в тени.","how":"Ты первым идёшь мириться и соглашаешься, даже если думаешь иначе. Потом бывает обидно, что твоё мнение никто не спросил.","strength":"Ты умеешь сохранять мир и ценишь отношения больше, чем правоту.","watch":"Если всё время уступать, накопится усталость и тихая обида.","tips":["Перед тем как уступить, спроси себя: а чего хочу я?","Тренируйся говорить «давай подумаем» вместо мгновенного «ладно»","Говори о своих желаниях хотя бы в мелочах: какой фильм, куда пойти"]}},"chart":"В карте спор показывает Марс. У тебя он в Тельце: давление тебе не нравится, и ты упираешься, если на тебя давят. Сравни с результатом.","demo":[1,3,1,3,2,1,0,3]},"attach":{"theme":"Отношения","title":"Как ты привязываешься к людям","short":"Твой стиль в близких отношениях","about":"У каждого складывается свой способ быть близким с людьми. Он влияет на то, как мы переживаем ссоры, ожидание и расставания. Узнаешь свой стиль и что с ним делать.","basis":"Основа: теория привязанности Джона Боулби и Мэри Эйнсворт, в упрощённом виде.","gets":["Твой стиль привязанности из трёх","Что тебе нужно, чтобы было спокойно","3 совета для отношений"],"mins":2,"cover":["linear-gradient(160deg,#BAE6FD,#38BDF8)","heart"],"kind":"types","order":["secure","anxious","avoidant"],"q":[["Близкий человек пару часов не отвечает на сообщение",[["Ничего страшного, занят","secure"],["Начинаю переживать, не случилось ли что-то между нами","anxious"],["Даже хорошо, есть время на себя","avoidant"]]],["Когда отношения становятся очень близкими...",[["Мне хорошо и спокойно","secure"],["Боюсь, что это закончится","anxious"],["Хочется немного отдалиться","avoidant"]]],["Как ты просишь о поддержке?",[["Говорю прямо, что мне нужно","secure"],["Намекаю и жду, что догадаются","anxious"],["Стараюсь справиться без помощи","avoidant"]]],["После ссоры с близким",[["Успокаиваюсь и иду говорить","secure"],["Не нахожу себе места, пока не помиримся","anxious"],["Ухожу в себя на пару дней","avoidant"]]],["Что пугает в отношениях сильнее?",[["Ничего особенного, я справлюсь","secure"],["Что меня оставят","anxious"],["Что потеряю свободу","avoidant"]]],["Делиться чувствами для тебя...",[["Легко, если человеку доверяю","secure"],["Делюсь много и сразу, а потом переживаю","anxious"],["Сложно, предпочитаю держать при себе","avoidant"]]],["Близкий хочет провести вечер с друзьями без тебя",[["Отлично, хорошего вечера","secure"],["Тревожно, жду, когда вернётся","anxious"],["Даже легче: побуду в тишине","avoidant"]]],["О прошлых отношениях ты думаешь...",[["Спокойно, это опыт","secure"],["Часто вспоминаю и переживаю","anxious"],["Стараюсь не вспоминать вообще","avoidant"]]]],"res":{"secure":{"name":"Надёжный","title":"Твой стиль: надёжный","summary":"Тебе спокойно и в близости, и в одиночестве. Ты доверяешь людям, но не теряешь себя в отношениях.","how":"Ты прямо говоришь о чувствах, не устраиваешь проверок и спокойно ждёшь ответа на сообщение.","strength":"Рядом с тобой людям безопасно, поэтому отношения с тобой крепкие.","watch":"Не все такие. Близкому с тревожным или независимым стилем может понадобиться больше терпения.","tips":["Объясняй близким, что тебе нужно, так же прямо, как сейчас","Тревожным людям помогают слова: «я рядом, всё в порядке»","Береги этот стиль: он держится на честности и времени для себя"]},"anxious":{"name":"Тревожный","title":"Твой стиль: тревожный","summary":"Близость для тебя очень важна, поэтому страшно её потерять. Ты тонко чувствуешь людей, но часто тревожишься без причины.","how":"Долгая тишина в переписке выбивает из колеи: ты перечитываешь сообщения и ищешь в них скрытый смысл.","strength":"Ты очень чуткий человек: замечаешь малейшие перемены в близких и умеешь заботиться.","watch":"Тревога подсказывает худшее, а на деле чаще всё в порядке. Проверки и упрёки отталкивают тех, кого страшно потерять.","tips":["Когда тревожно, сначала займи руки и тело: прогулка, душ, дыхание, и только потом пиши","Говори о потребности прямо: «мне спокойнее, когда ты пишешь, что задерживаешься»","Наполняй жизнь не только отношениями: свои дела и друзья снижают тревогу"]},"avoidant":{"name":"Независимый","title":"Твой стиль: независимый","summary":"Свобода и личное пространство для тебя важнее всего. Тебе привычнее справляться без помощи, а слишком тесная близость кажется тяжёлой.","how":"Когда отношения становятся очень близкими, хочется отдалиться. О чувствах говорить сложно, проще держать их при себе.","strength":"Ты самостоятельный человек, не цепляешься за людей и умеешь быть в ладу с собой.","watch":"Близкие могут принимать твою дистанцию за холод. Иногда им важно услышать, что ты рядом.","tips":["Предупреждай, когда нужна тишина: «мне нужно два часа, потом поговорим»","Раз в день говори близкому одну тёплую фразу, даже короткую","Замечай момент, когда хочется сбежать, и спроси себя, чего ты боишься"]}},"chart":"Как ты привязываешься, в карте видно по Луне. У тебя она в Рыбах: ты глубоко чувствуешь близких и тяжело переносишь холод. Сравни с результатом.","demo":[0,0,2,0,1,0,0,0]},"battery":{"theme":"Силы","title":"Батарейка: сколько у тебя сил","short":"Сколько сил осталось и что с этим делать","about":"Усталость копится незаметно: сначала просто нет настроения, потом не радует даже отдых. Тест поможет понять, на каком ты уровне заряда, и подскажет, как восстановиться.","basis":"Основа: вопросы об усталости и выгорании из популярных опросников психологов.","gets":["Уровень твоего заряда в процентах","Что отнимает силы","3 простых шага на эту неделю"],"mins":2,"cover":["linear-gradient(160deg,#DDF7E6,#9EE3B8)","/canvas-assets/513e3060b739f6254851222578b01759.webp"],"kind":"scale","qSub":"Как часто так было за последние две недели?","opts":[["Почти никогда",0],["Иногда",1],["Часто",2],["Почти всегда",3]],"q":[["К вечеру нет сил даже на приятное"],["Утром уже чувствуешь усталость"],["Раздражаешься по мелочам"],["Дела, которые раньше давались легко, приходится откладывать"],["Хочется, чтобы все оставили в покое"],["Отдых и выходные не восстанавливают"],["Радуешься меньше, чем обычно"],["Сложно сосредоточиться на одном деле"]],"bands":[[17,"low"],[9,"eco"],[0,"full"]],"meter":["Заряд",0,24,true],"res":{"full":{"name":"Полный заряд","title":"Полный заряд","summary":"Сил у тебя достаточно, и отдых работает: после выходных снова хочется делать. Так держать.","how":"Ты устаёшь, как все, но быстро восстанавливаешься и замечаешь, когда пора остановиться.","strength":"Ты чувствуешь свои границы и вовремя отдыхаешь.","watch":"Заряд легко потратить за пару напряжённых недель. Следи за сном.","tips":["Сохрани то, что помогает: сон, прогулки, своё время","Раз в неделю делай что-то только для радости","Повтори тест через месяц и сравни"]},"eco":{"name":"Режим экономии","title":"Режим экономии","summary":"Силы есть, но на исходе. Тело и голова уже просят отдыха, пока негромко.","how":"К вечеру сил почти нет, раздражают мелочи, а выходных не хватает, чтобы прийти в себя.","strength":"Ты обращаешь на это внимание вовремя, а значит, вернуть силы будет легко.","watch":"Если ничего не менять, через пару месяцев станет тяжелее. Лучше заняться этим сейчас.","tips":["Найди одно дело, от которого можно отказаться на этой неделе","Ложись на час раньше хотя бы три ночи подряд","Каждый вечер 10 минут без телефона: дыхание, душ, прогулка"]},"low":{"name":"Пора на зарядку","title":"Пора на зарядку","summary":"Сил сейчас очень мало. Это не лень и не слабость: так бывает, когда долго живёшь на пределе.","how":"Не радует даже то, что раньше радовало, отдых не помогает, всё раздражает.","strength":"Честно признать усталость уже первый шаг, и он сделан.","watch":"Не жди, что пройдёт само. Если так держится несколько недель, поговори с близким или психологом: вместе проще найти, куда уходят силы.","tips":["На этой неделе убери всё, что можно отложить","Попроси о помощи: дома, на работе, у друзей","Каждый день минимум: сон, еда, 20 минут на улице"]}},"chart":"Силы в карте показывает Солнце. У тебя оно в Рыбах: ты быстро устаёшь от шума и чужих эмоций, поэтому тишина для тебя не роскошь, а зарядка.","demo":[2,1,2,1,2,1,1,2]},"energy":{"theme":"Ты сам","title":"Интроверт или экстраверт","short":"Откуда ты берёшь силы","about":"Одни заряжаются от людей, другие от тишины. Это не про застенчивость, а про то, где ты восстанавливаешься. Узнаешь своё место на шкале и как беречь силы.","basis":"Основа: шкала интроверсии и экстраверсии из психологии личности.","gets":["Твоё место на шкале","Как ты восстанавливаешься","3 совета, как беречь силы"],"mins":2,"cover":["linear-gradient(160deg,#FFD58A,#F5A84A)","puzzle"],"kind":"scale","q":[["После шумной вечеринки...",[["Сил стало больше, хочется ещё",2],["Было хорошо, но завтра нужна тишина",0],["Сил не осталось, нужен день в тишине",-2]]],["Как тебе лучше думается?",[["Вслух, в разговоре",2],["По-разному",0],["В тишине, наедине с собой",-2]]],["Идеальный выходной",[["Встречи и новые места",2],["Немного людей, немного тишины",0],["Дома с книгой или сериалом",-2]]],["Нужно что-то обсудить. Что выберешь?",[["Позвоню, так быстрее",2],["Смотря с кем",0],["Напишу, так спокойнее",-2]]],["Первый день на новой работе",[["Сразу знакомлюсь со всеми",2],["Знакомлюсь постепенно",0],["Сначала присматриваюсь",-2]]],["Когда тебе плохо, нужен...",[["Круг друзей",2],["Один близкий человек",0],["Плед, тишина и никого",-2]]],["Что утомляет сильнее?",[["Долго без людей",2],["И то и другое, если много",0],["Долго среди людей",-2]]]],"bands":[[5,"extra"],[-4,"ambi"],[-99,"intro"]],"meter":["Экстраверсия",-14,14,false],"res":{"intro":{"name":"Интроверт","title":"Ты интроверт","summary":"Ты заряжаешься в тишине и наедине с собой. Люди тебе нужны, но после встреч нужно время на восстановление.","how":"Тебе комфортнее в узком кругу, ты лучше думаешь в тишине и чаще пишешь, чем звонишь.","strength":"Ты глубоко думаешь, умеешь слушать и замечаешь то, что другие пропускают.","watch":"Не путай интроверсию с одиночеством: близкие люди нужны и тебе, просто в своём темпе.","tips":["После шумных дней планируй вечер тишины","Предупреждай близких: «мне нужен час тишины, это не про тебя»","Выбирай встречи один на один вместо больших компаний"]},"ambi":{"name":"Амбиверт","title":"Ты амбиверт","summary":"Тебе нужно и общение, и тишина, в разных пропорциях. Ты легко подстраиваешься под ситуацию.","how":"Иногда тянет к людям, иногда хочется закрыться дома. Важно замечать, что нужно именно сейчас.","strength":"Ты легко находишь общий язык и с тихими, и с шумными людьми.","watch":"Легко перестараться в одну сторону и не заметить, что устаёшь.","tips":["Каждое утро спрашивай себя: сегодня мне нужны люди или тишина?","Чередуй шумные и тихие выходные","Замечай, после чего ты оживаешь, и делай этого больше"]},"extra":{"name":"Экстраверт","title":"Ты экстраверт","summary":"Ты заряжаешься от людей и движения. Чем больше общения и новых мест, тем больше сил.","how":"Ты думаешь вслух, быстро знакомишься и скучаешь, если долго сидишь дома.","strength":"Ты легко зажигаешь людей и умеешь собрать компанию.","watch":"Не все заряжаются так же: тихим людям рядом с тобой нужно время на отдых.","tips":["Планируй встречи, когда нужна энергия","Для важных решений бери паузу в тишине","Давай близким-интровертам время побыть в тишине без обид"]}},"chart":"Солнце и Луна у тебя в Рыбах, Асцендент в Скорпионе. Обычно таким людям нужна тишина для восстановления. Сравни с результатом.","demo":[2,2,1,2,1,1,2]},"rhythm":{"theme":"Ты сам","title":"Жаворонок, голубь или сова","short":"Когда у тебя пик сил","about":"У каждого свой внутренний ритм: одним легче рано утром, другим поздно вечером. Если жить в своём ритме, сил хватает надолго. Узнаешь своё время для важных дел, спорта и сна.","basis":"Основа: опросник хронотипа Хорна и Остберга, в упрощённом виде.","gets":["Твой хронотип","Лучшее время для дел, спорта и сна","3 совета по режиму"],"mins":1,"cover":["linear-gradient(160deg,#E1F5EE,#A8DCC8)","/canvas-assets/bad610775d052201c812b97b98d5c009.webp"],"kind":"types","order":["evening","day","morning"],"q":[["Когда тебе легче всего думать?",[["Рано утром","morning"],["Днём, после кофе","day"],["Вечером","evening"],["Ночью, когда тихо","evening"]]],["Выходной, будильника нет. Когда ты проснёшься?",[["До 7 утра","morning"],["В 8-9","day"],["После 10","evening"]]],["Когда тебе хочется спать?",[["До 22:30","morning"],["Около полуночи","day"],["После часа ночи","evening"]]],["Важная встреча в 8 утра. Как ты?",[["Отлично, утром я в форме","morning"],["Нормально, если выпить кофе","day"],["Тяжело, голова включится к обеду","evening"]]],["Когда приятнее заниматься спортом?",[["Утром до работы","morning"],["В обед или сразу после работы","day"],["Поздно вечером","evening"]]],["Твоё идеальное утро",[["Встать с рассветом и многое успеть","morning"],["Спокойный завтрак и план на день","day"],["Подольше поспать","evening"]]]],"res":{"morning":{"name":"Жаворонок","title":"Ты жаворонок","summary":"Твой пик сил утром. Голова лучше всего работает до обеда, а вечером силы быстро заканчиваются.","how":"Ты легко встаёшь, любишь тихое утро и не понимаешь, как можно работать в полночь.","strength":"Ты успеваешь сделать главное, пока другие только просыпаются.","watch":"Поздние встречи и вечеринки выматывают тебя сильнее, чем других. Не соглашайся на всё.","tips":["Ставь самые сложные задачи на 8-12 часов","Ложись в одно время даже в выходные","Вечер оставляй для простых дел и отдыха"]},"day":{"name":"Голубь","title":"Ты голубь","summary":"Твой ритм гибкий: можно и встать пораньше, и посидеть допоздна. Пик сил днём, с 10 до 18.","how":"Тебе легко подстроиться под обычный рабочий день. Но если долго нарушать режим, силы быстро уходят.","strength":"Ты легко подстраиваешься под людей и обстоятельства.","watch":"Гибкость обманчива: без режима сон сбивается незаметно.","tips":["Сложные дела ставь на середину дня","Держи примерно одно время отбоя","Около 15:00 выйди на короткую прогулку: это время спада"]},"evening":{"name":"Сова","title":"Ты сова","summary":"Твой пик сил вечером: тогда приходят идеи и хочется делать. Утро для тебя время разгона.","how":"Ранний подъём даётся тяжело, первые часы как в тумане. Зато вечером голова ясная, и работа идёт сама.","strength":"Вечером ты делаешь за пару часов то, на что утром ушёл бы день.","watch":"Ночные часы легко съедают сон, а утром за это приходится платить.","tips":["Важные дела ставь на вторую половину дня","Утром прогулка и свет вместо новостей","Убирай телефон за час до сна, так легче засыпать"]}},"chart":"Ритм дня в карте связан с Луной. У тебя она в Рыбах, а водным знакам часто легче вечером, в тишине. Сравни с результатом.","demo":[2,2,2,2,1,2]},"bounds":{"theme":"Ты сам","title":"Умеешь ли ты говорить «нет»","short":"Насколько крепкие у тебя границы","about":"Личные границы это то, на что ты соглашаешься, а на что нет. Когда они крепкие, остаются силы на себя. Узнаешь, где ты уступаешь слишком часто.","basis":"Основа: подходы психологов к личным границам и уверенному поведению.","gets":["Насколько крепкие твои границы","Где ты уступаешь слишком часто","3 фразы, которые помогут отказать"],"mins":2,"cover":["linear-gradient(160deg,#E9D5FF,#A78BFA)","shield"],"kind":"scale","q":[["Друг просит в долг, а тебе неудобно",[["Спокойно отказываю",2],["Даю меньше, чем просит",1],["Даю, хотя потом переживаю",0]]],["Коллега снова просит доделать его часть",[["Говорю, что у меня свои задачи",2],["Помогаю, но говорю, что в последний раз",1],["Молча доделываю",0]]],["Поздно вечером звонят по работе",[["Не беру, отвечу утром",2],["Беру, если очень срочно",1],["Всегда беру",0]]],["Близкий критикует твой выбор при всех",[["Спокойно говорю, что мне это неприятно",2],["Отшучиваюсь",1],["Терплю и потом долго думаю об этом",0]]],["Зовут в гости, а сил нет",[["Честно говорю, что сегодня не приду",2],["Придумываю причину",1],["Иду, чтобы не обидеть",0]]],["Когда ты отказываешь...",[["Чувствую себя нормально",2],["Немного неловко, но проходит",1],["Долго чувствую вину",0]]],["Твоё время и планы для других",[["Важны, я их защищаю",2],["Подвинусь, если очень надо",1],["Чаще отдаю их другим",0]]]],"bands":[[11,"strong"],[6,"flex"],[0,"thin"]],"meter":["Крепость границ",0,14,false],"res":{"strong":{"name":"Крепкие границы","title":"Крепкие границы","summary":"Ты умеешь говорить «нет» спокойно и без чувства вины. Твоё время и силы под защитой.","how":"Ты отказываешь вежливо и коротко, не придумывая причин. Люди знают, чего от тебя ждать.","strength":"Рядом с тобой понятно и честно, а сил хватает и на себя, и на близких.","watch":"Следи, чтобы крепкие границы не стали стеной: иногда стоит помочь, даже если неудобно.","tips":["Продолжай отказывать коротко: «нет, не смогу»","Иногда проверяй, не стали ли правила строже, чем нужно","Помогай тем, кто учится говорить «нет»: ты хороший пример"]},"flex":{"name":"Гибкие границы","title":"Гибкие границы","summary":"Ты умеешь отказывать, но часто уступаешь, чтобы не обидеть. Иногда это доброта, а иногда усталость.","how":"Ты соглашаешься «в последний раз», придумываешь причины для отказа и потом прокручиваешь разговор в голове.","strength":"Ты чуткий человек и умеешь находить компромисс.","watch":"Каждое «да» вместо «нет» забирает силы. Если уступать постоянно, накопится обида.","tips":["Перед ответом бери паузу: «я подумаю и напишу»","Отказывай без длинных объяснений, их никто не требует","Выбери одну просьбу на этой неделе, на которую скажешь «нет»"]},"thin":{"name":"Тонкие границы","title":"Тонкие границы","summary":"Тебе трудно отказывать: кажется, что тогда тебя перестанут любить. Поэтому чужие дела часто важнее твоих.","how":"Ты соглашаешься, а потом жалеешь, устаёшь и злишься на себя. Свои планы легко отдаёшь другим.","strength":"У тебя большое сердце, и люди знают, что на тебя можно положиться.","watch":"Без границ доброта превращается в усталость. Те, кто тебя любит, примут и твоё «нет».","tips":["Начни с малого: откажи в мелочи и посмотри, что будет","Выучи короткую фразу: «нет, сейчас не могу»","Замечай, после каких «да» тебе плохо, и меняй их первыми"]}},"chart":"Границы в карте показывает Сатурн. У тебя он в Козероге: умение говорить «нет» приходит с опытом и с годами даётся всё легче.","demo":[1,1,2,1,0,1,1]},"decide":{"theme":"Работа и деньги","title":"Как ты принимаешь решения","short":"Голова или сердце, быстро или взвешенно","about":"Одни решают по фактам, другие по чувствам, одни быстро, другие долго взвешивают. Ни один способ не лучше другого, но, зная свой, проще не ошибаться в важном.","basis":"Основа: две шкалы из психологии решений: разум или чувства, быстро или осторожно.","gets":["Твой стиль решений из четырёх","Где он помогает, а где подводит","3 приёма для важных решений"],"mins":2,"cover":["linear-gradient(160deg,#FEF3C7,#F59E0B)","dice"],"kind":"axes","q":[["Выбираешь новую работу",[["Сравниваю зарплату и условия в таблице","hs"],["Иду туда, где сразу понравились люди","fq"],["Решаю за день по главным цифрам","hq"],["Советуюсь с близкими, как им будет","fs"]]],["Покупаешь телефон",[["Беру тот, что понравился в руке","fq"],["Неделю читаю обзоры","hs"],["Смотрю три главных параметра и беру","hq"],["Спрашиваю друзей, чем они довольны","fs"]]],["Друг зовёт в поездку через три дня",[["Соглашаюсь сразу, если тянет","fq"],["Считаю бюджет и смотрю планы","hs"],["Проверяю деньги и даты и решаю за час","hq"],["Думаю, как это отразится на близких","fs"]]],["Когда решение оказалось ошибкой...",[["Быстро исправляю и иду дальше","hq"],["Разбираю, где была ошибка","hs"],["Огорчаюсь, но и дальше доверяю чутью","fq"],["Переживаю, кого это задело","fs"]]],["Что мешает решить?",[["Мало фактов","hs"],["Чужие ожидания","fs"],["Ничего, решаю сразу","hq"],["Сердце молчит, и выбрать не могу","fq"]]],["В меню ресторана ты...",[["Беру первое, что зацепило","fq"],["Читаю всё меню и сравниваю","hs"],["Беру проверенное блюдо","hq"],["Спрашиваю, что посоветуют","fs"]]],["Важный разговор с руководителем",[["Готовлю аргументы и цифры","hs"],["Иду и говорю как есть, по ситуации","fq"],["Коротко: главное и сразу к делу","hq"],["Думаю, как сказать, чтобы никого не задеть","fs"]]],["Твой девиз",[["«Факты решают»","hs"],["«Сердце не обманет»","fq"],["«Лучше быстро, чем идеально»","hq"],["«Главное, чтобы всем было хорошо»","fs"]]]],"res":{"hq":{"name":"Решатель","title":"Ты решатель","summary":"Ты решаешь быстро и по фактам: видишь главное и действуешь. В срочных делах тебе нет равных.","how":"Пока другие сомневаются, у тебя уже есть план. Долгие обсуждения утомляют.","strength":"Ты двигаешь дела вперёд и не боишься ответственности.","watch":"Скорость иногда стоит точности: в больших решениях дай себе сутки.","tips":["Для больших покупок и договоров правило: подумать до утра","Спрашивай мнение тех, кого решение касается","Записывай причины решения: так легче учиться на опыте"]},"hs":{"name":"Аналитик","title":"Ты аналитик","summary":"Ты собираешь факты, сравниваешь и только потом решаешь. Ошибаешься редко, но иногда тратишь на выбор слишком много сил.","how":"Ты читаешь обзоры, делаешь таблицы и задаёшь много вопросов. Спонтанные решения не по душе.","strength":"Твоим решениям можно доверять: они продуманы.","watch":"Идеального варианта не бывает. Бесконечный поиск лучшего крадёт время и радость.","tips":["Ставь себе срок на решение и не продлевай его","Для мелочей правило: первый подходящий вариант","Доверяй и чувствам: они тоже информация"]},"fq":{"name":"Интуит","title":"Ты интуит","summary":"Ты решаешь по ощущению, и быстро. Часто чутьё не подводит, хотя объяснить выбор словами сложно.","how":"Ты выбираешь «потому что тянет» и легко меняешь планы. Скучные расчёты утомляют.","strength":"Ты быстро чувствуешь людей и ситуации и ловишь возможности, которые другие упускают.","watch":"Чутьё подводит, когда много эмоций. В важном проверяй выбор фактами.","tips":["Важные решения проверяй вопросом: «что я буду думать через год?»","Деньги и договоры считай на бумаге","Записывай удачные предчувствия, чтобы знать, когда им верить"]},"fs":{"name":"Дипломат","title":"Ты дипломат","summary":"Ты принимаешь решения, думая о людях: кому будет хорошо, кого это заденет. Поэтому решаешь не спеша.","how":"Ты советуешься с близкими и долго взвешиваешь, как сделать, чтобы всем было хорошо.","strength":"Твои решения бережные: после них отношения становятся крепче.","watch":"Нельзя угодить всем. Иногда главное, чтобы хорошо было тебе.","tips":["Спрашивай себя первым: «а что хочу я?»","Советуйся с двумя людьми, а не со всеми","Ставь срок на решение, чтобы не застревать в сомнениях"]}},"chart":"Как ты думаешь и решаешь, в карте показывает Меркурий. У тебя он в Водолее: решения часто приходят неожиданно, как озарение. Сравни с результатом.","demo":[0,1,1,0,0,1,1,0]}};
    const T_ORDER = ["love", "conflict", "attach", "battery", "energy", "rhythm", "bounds", "decide"], T_WEEK = "love", T_THEMES = ["Отношения", "Ты сам", "Силы", "Работа и деньги"], T_NOTE = "Это не диагноз и не оценка, а способ лучше понять себя. Люди меняются, и результат тоже может поменяться.";
    const tCover = (tt) => { const cv = tt.cover, ph = cv[0].indexOf('photo:') === 0; return { bg: ph ? '#2B2F6B' : cv[0], photo: ph ? cv[0].slice(6) : '', hasPhoto: ph, stk: ph ? '' : (String(cv[1]).indexOf('/canvas-assets/') === 0 ? cv[1] : (STK[cv[1]] || I[cv[1]] || STK.star)), hasStk: !ph }; };
    const tScore = (tt, ans) => {
      const n = tt.q.length, pick = (i) => { const op = tt.q[i][1] || tt.opts; return op[Math.min(ans[i] == null ? 0 : ans[i], op.length - 1)]; };
      if (tt.kind === 'types') {
        const cnt = {};
        tt.order.forEach((k) => { cnt[k] = 0; });
        for (let i = 0; i < n; i++) cnt[pick(i)[1]] += 1;
        let best = tt.order[0];
        tt.order.forEach((k) => { if (cnt[k] > cnt[best]) best = k; });
        const sorted = tt.order.slice().sort((a, b) => cnt[b] - cnt[a]);
        const exacts = sorted.map((k) => (100 * cnt[k]) / Math.max(1, n));
        const floors = exacts.map((v) => Math.floor(v));
        let rem = 100 - floors.reduce((a, b) => a + b, 0);
        const orderByFrac = exacts.map((v, idx) => ({ idx, frac: v - floors[idx] })).sort((a, b) => b.frac - a.frac);
        for (let r0 = 0; r0 < rem && r0 < orderByFrac.length; r0++) floors[orderByFrac[r0].idx] += 1;
        return { key: best, bars: sorted.map((k, idx) => { const pc = floors[idx]; return { label: tt.res[k].name, v: pc + '%', w: pc + '%', fw: k === best ? '700' : '500', bg: k === best ? c.accent : c.accentSoft2 }; }) };
      }
      if (tt.kind === 'scale') { let tot = 0; for (let i = 0; i < n; i++) tot += pick(i)[1]; const band = tt.bands.filter((b) => tot >= b[0])[0] || tt.bands[tt.bands.length - 1]; const m = tt.meter; let pc = Math.round(100 * (tot - m[1]) / (m[2] - m[1])); if (m[3]) pc = 100 - pc; const col = m[3] ? (pc >= 66 ? c.green : pc >= 33 ? '#F59E0B' : '#F97316') : c.accent; return { key: band[1], bars: [{ label: m[0], v: pc + '%', w: pc + '%', fw: '700', bg: col }] }; }
      let H = 0, Q = 0; for (let i = 0; i < n; i++) { const k = pick(i)[1]; if (k[0] === 'h') H += 1; if (k[1] === 'q') Q += 1; }
      const hp = Math.round(100 * H / n), qp = Math.round(100 * Q / n);
      return { key: (H * 2 >= n ? 'h' : 'f') + (Q * 2 > n ? 'q' : 's'), bars: [{ label: 'Голова ' + hp + '% · сердце ' + (100 - hp) + '%', v: '', w: hp + '%', fw: '600', bg: c.accent }, { label: 'Быстро ' + qp + '% · взвешенно ' + (100 - qp) + '%', v: '', w: qp + '%', fw: '600', bg: c.accent }] };
    };
    const tDone = s.testDone || {};
    const tGo = (k) => () => this.setState({ screen: 'test', testId: k, testQ: -1, testAns: [] });
    const shelves0 = [
      { title: 'Звуки', items: [poster('/canvas-assets/c0ae35bc21513c12db00aacdd0892995.jpg', 'Волны на пляже', 'Море', 150, 200, () => this.setState({ screen: 'player', sound: 'sea', playing: true })), poster('/canvas-assets/f73cfc81bcd6a4f241d89278cf933487.jpg', 'Дождь по стеклу', 'Дождь', 150, 200, () => this.setState({ screen: 'player', sound: 'rain', playing: true })), poster('/canvas-assets/a9f0313afb83669cd5eb10be4b73adec.jpg', 'Птицы на рассвете', 'Лес', 150, 200, () => this.setState({ screen: 'player', sound: 'forest', playing: true })), poster('/canvas-assets/229d9c280033e0161583d44ee3ece1c0.jpg', 'Лесной ручей', 'Ручей', 150, 200, () => this.setState({ screen: 'player', sound: 'stream', playing: true }))] },
      { title: 'Рассказы', items: [poster('/canvas-assets/a5906e62ada3a5b0d17af044bf57e974.jpg', 'Тихий переулок', 'Детектив · 3 серии', 168, 224, () => this.setState({ screen: 'story', storyId: 'quiet', storyEp: 0, storyListen: false })), poster('/canvas-assets/2ab4af917e231cf2b3f589ec77c4740c.jpg', 'Соседи по лестнице', 'Романтика · 3 серии', 168, 224, () => this.setState({ screen: 'story', storyId: 'stair', storyEp: 0, storyListen: false })), poster('/canvas-assets/5ce151f4f14b385075450dc39f2d75da.jpg', 'Станция «Полынь»', 'Фантастика · 3 серии', 168, 224, () => this.setState({ screen: 'story', storyId: 'polyn', storyEp: 0, storyListen: false }))] },
      { title: 'Тесты', link: 'Все тесты', goLink: () => this.setState({ screen: 'tests' }), items: T_ORDER.map((k) => { const x0 = TESTS[k], cv = tCover(x0), sub = x0.q.length + ' вопросов · ' + x0.mins + ' мин'; const it = cv.hasPhoto ? poster(cv.photo, x0.title, sub, 168, 112, tGo(k)) : cover(cv.bg, cv.stk, x0.title, sub, 168, 112, 76, tGo(k)); return k === T_WEEK ? Object.assign(it, { badge: true, badgeText: 'Тест недели' }) : it; }) },
      { title: 'Антистресс и дыхание', items: [poster('/canvas-assets/0222f040e80762260b3c38db3a8f1983.jpg', 'Дыхание 3 минуты', 'вдох 4, выдох 6', 140, 140, () => this.setState({ screen: 'breath', breathOn: true })), cover('linear-gradient(160deg,#E0F2FE,#A5D8F5)', '/canvas-assets/16412d190da93fcd5055471d974e2874.webp', 'Пузыри', 'лопать и выдыхать', 140, 140, 96, () => this.setState({ screen: 'bubbles', popped: [] }))] },
    ];
    const shelfFilms={
      'Волны на пляже':'/canvas-assets/0eef756e6707d830725a3fbf37709615.mp4','Дождь по стеклу':'/video/library/sounds-rain.mp4','Птицы на рассвете':'/video/library/sounds-forest.mp4','Лесной ручей':'/video/library/sounds-stream.mp4',
      'Тихий переулок':'/video/library/story-quiet-lane.mp4','Соседи по лестнице':'/video/library/story-stair-neighbours.mp4','Станция «Полынь»':'/video/library/story-polyn-station.mp4','Дыхание 3 минуты':'/video/library/breathing.mp4','Пузыри':'/canvas-assets/rest-bubbles.webm'};
    this.shelfRefs ||= {};
    for(const shelf of shelves0)for(const item of shelf.items){
      const film=shelfFilms[item.title];if(!film)continue;
      item.film=film;item.mount=this.shelfRefs[film] ||= node=>this.mountScene(film,node);
    }
    const vrT = this.props.vr || ''; const shelves = shelves0.filter(sh => !HOME28 || sh.title !== 'Тесты').map((sh) => Object.assign({ hasLink: false, link: '', goLink: () => null, hasSub: false, sub: '' }, sh, { hasLink: !!sh.link }, sh.title === 'Тесты' && vrT === 'testA' ? { hasSub: true, sub: 'Несколько вопросов о тебе и понятный ответ сразу. Занимает пару минут.', items: sh.items.map((it0, i0) => Object.assign({}, it0, { sub: TESTS[T_ORDER[i0]].short + ' · ' + TESTS[T_ORDER[i0]].mins + ' мин' })) } : {}, sh.title === 'Тесты' && vrT === 'testC' ? { title: 'Тесты', hasSub: true, sub: 'Пройди быстрый тест и узнай о себе что-нибудь интересное. Это всего пара минут.', items: sh.items.map((it0, i0) => Object.assign({}, it0, { title: ['Как ты показываешь любовь?', 'Что ты делаешь в споре?', 'К кому ты привязываешься?', 'На сколько заряжена твоя батарейка?', 'Откуда у тебя силы?', 'Ты жаворонок или сова?', 'Умеешь говорить нет?', 'Как ты решаешься?'][i0] || it0.title, sub: TESTS[T_ORDER[i0]].mins + ' минуты, и ответ сразу' })) } : {})).filter((sh) => !(sh.title === 'Тесты' && (vrT === 'testB' || vrT === 'testC')));

    // profile
    const themeSeg = [['light', 'Светлая'], ['dark', 'Тёмная'], ['system', 'Авто']].map(([key, label]) => ({
      label,
      bg: (s.theme === key) ? c.segOn : 'transparent',
      sh: s.theme === key ? '0 1px 4px rgba(0,0,0,.12)' : 'none',
      pick: () => {
        const resolved = key === 'system'
          ? (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
          : key;
        this.setState({ theme: resolved });
        if (this.props.onPrefs) this.props.onPrefs({ theme: resolved });
      },
    }));
    const winterSeg = [[true, 'Вкл'], [false, 'Выкл']].map(([val, label]) => ({ label, bg: (!!s.winter === val) ? c.segOn : 'transparent', sh: (!!s.winter === val) ? '0 1px 4px rgba(0,0,0,.12)' : 'none', pick: () => { this.setState({ winter: val }); if (this.props.onPrefs) this.props.onPrefs({ winter: val }); } }));
    const langSeg = [['ru', 'RU'], ['en', 'EN'], ['es', 'ES']].map(([key, label]) => ({ label, bg: L === key ? c.segOn : 'transparent', sh: L === key ? '0 1px 4px rgba(0,0,0,.12)' : 'none', pick: () => { this.setState({ lang: key }); if (this.props.onPrefs) this.props.onPrefs({ lang: key }); } }));
    const row = (stk, label, value, go, extra) => Object.assign({ stk, label, value: value || '', hasValue: !(extra && extra.seg), hasSeg: !!(extra && extra.seg), seg: (extra && extra.seg) || [], fg: (extra && extra.fg) || c.label, go: go || (() => null) }, {});
    const groups = [
      ['Подписка и покупки', [row(STK.plus, plusOn ? 'NEBO Premium' : 'Оформить Premium', plusOn ? (REAL ? (REAL.plusUntil ? 'до ' + REAL.plusUntil : '') : 'до 21 ноября') : fromIntroLabel, () => this.setState({ screen: 'plus' })), row(STK.gift, 'Магазин и подарки', '', () => this.setState({ screen: 'shop' })), row(STK.bag, 'Покупки', plusOn ? '3' : '', () => this.setState({ screen: 'purchases' })), row(STK.envelope, 'Ввести код', 'подарок или промокод', () => this.setState({ popup: 'redeem' }))]],
      ['Внешний вид', [row(STK.theme, 'Тема', '', null, { seg: themeSeg }), row(STK.star, 'Зимнее настроение', '', null, { seg: winterSeg }), row(STK.roller, 'Кнопки', { night: 'Ночное небо', ink: 'Чёрные', gold: 'Золото', light: 'Светлые' }[s.btnStyle] || 'Ночное небо', () => this.setState({ popup: 'btnStyle' })), row(STK.person, 'Аватарка', avaPhoto ? 'своё фото' : avaIdx > 0 ? 'котик' : 'буква', ava.open), row(STK.globe, 'Язык', '', null, { seg: langSeg })]],
      ['Мои данные', [row(STK.bell, 'Уведомления', s.notif.all ? s.notifTime : 'выкл', () => this.setState({ screen: 'notifSettings' })), row(STK.person, 'Дата, время, город', this.props.noChart ? 'Не указано' : (REAL?.birthShort || '6.03.1989'), () => (this.props.noChart && this.props.requestSetup ? this.props.requestSetup('entry') : this.setState({ popup: 'natalData' }))), row(STK.natal, 'Мои карты', this.props.noChart ? '0' : (REAL_PEOPLE ? String(1 + REAL_PEOPLE.length) : (s.chartsEmpty ? '' : '4')), () => this.setState({ screen: 'myCharts' })), row(STK.shield, 'Как посчитана карта', '', () => (this.props.noChart && this.props.requestSetup ? this.props.requestSetup('entry') : this.setState({ popup: 'proof' })))]],
      ['NEBO', [row(STK.doc,'О приложении','',()=>this.setState({popup:'aboutNebo'})),row(STK.star, 'Оценить приложение', '', () => this.setState({ popup: 'review' })), row(STK.help, 'Поддержка и вопросы', '', () => this.setState({ screen: 'support' }))].concat(acc === 'guest' ? [] : [row(STK.door, 'Выйти', '', () => this.setState({ popup: 'logout' }), { fg: c.red }), row(STK.trash, 'Удалить аккаунт', '', () => this.setState({ popup: 'deleteAccount', deleteOk: false }), { fg: c.red })])],
    ];
    const settingsGroups = groups.map((g) => ({ title: g[0], rows: g[1].map((r, i) => Object.assign(r, { border: i ? '1px solid ' + c.sep : '0' })) }));

    // plus
    const plusIncl = [[STK.natal, 'Натальная карта целиком, 12 глав'], [STK.plus, 'Матрица судьбы и «Год вперёд»'], [STK.tarot, '15 раскладов Таро и рун в месяц'], [STK.heart, 'Разборы близких и «Сегодня у вас»'], [STK.calendar, 'Неделя, даты и все лунные календари'], [STK.chats, 'Астролог NEBO: 5 личных вопросов каждый день']].map((x) => ({ stk: x[0], text: x[1] }));
    const plusCtaLabel = introEligible && s.plan === 'month' ? (isPlayIntl ? localText('Попробовать за ' + introPrice, 'Try for ' + introPrice, 'Probar por ' + introPrice) : 'Попробовать за 1 ₽') : 'Оформить Premium';
    const plans = [['month', '1 месяц', introEligible ? introPrice : monthPrice, introEligible ? (isPlayIntl ? (localText('далее ', 'then ', 'luego ') + monthPrice) : 'далее 249 ₽/мес') : 'в месяц', '5 вопросов в день'], ['quarter', '3 месяца', quarterPrice, isPlayIntl ? '3 месяца' : '200 ₽ в мес.', '5 вопросов в день'], ['year', '1 год', yearPrice, isPlayIntl ? '12 месяцев' : '141 ₽ в мес.', '5 вопросов в день']].map((p) => { const on = s.plan === p[0]; const badge = p[0] === 'month' && introEligible ? (isPlayIntl ? 'старт' : 'старт 1 ₽') : p[0] === 'year' ? 'выгоднее' : ''; return { period: p[1], price: p[2], note: p[3], q: p[4], best: !!badge, badge, border: on ? '#ffffff' : 'rgba(255,255,255,.25)', bg: on ? 'rgba(255,255,255,.22)' : 'rgba(255,255,255,.08)', pick: () => this.setState({ plan: p[0] }) }; });

    if (!this._dcSpin) {
      const st = { el: null, sheen: null, down: false, pid: null, lastX: 0, lastY: 0, rotY: 0, rotX: 0, velY: 0, raf: 0 };
      const apply = () => {
        if (st.el) st.el.style.transform = 'rotateY(' + st.rotY.toFixed(2) + 'deg) rotateX(' + st.rotX.toFixed(2) + 'deg)';
        if (st.sheen) {
          const rad = (st.rotY * Math.PI) / 180;
          const pos = Math.sin(rad) * 145;
          const op = Math.min(0.58, Math.abs(Math.sin(rad)) * 0.65);
          st.sheen.style.transform = 'translateX(' + pos.toFixed(1) + '%) skewX(-18deg)';
          st.sheen.style.opacity = op.toFixed(3);
        }
      };
      const step = () => {
        if (st.down) { st.raf = 0; return; }
        st.rotX *= 0.88;
        if (Math.abs(st.velY) > 0.75) {
          st.rotY += st.velY;
          st.velY *= 0.955;
          apply();
          st.raf = requestAnimationFrame(step);
          return;
        }
        st.velY = 0;
        const target = Math.round(st.rotY / 360) * 360;
        const diff = target - st.rotY;
        if (Math.abs(diff) > 0.18 || Math.abs(st.rotX) > 0.15) {
          st.rotY += diff * 0.085;
          apply();
          st.raf = requestAnimationFrame(step);
        } else {
          st.rotY = target;
          st.rotX = 0;
          apply();
          st.raf = 0;
        }
      };
      this._dcSpin = {
        ref: (el) => { st.el = el; if (!el && st.raf) { cancelAnimationFrame(st.raf); st.raf = 0; st.rotY = 0; st.rotX = 0; st.velY = 0; } },
        sheenRef: (el) => { st.sheen = el; },
        down: (e) => {
          if (!e) return;
          try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
          if (st.raf) { cancelAnimationFrame(st.raf); st.raf = 0; }
          st.down = true; st.pid = e.pointerId; st.lastX = e.clientX; st.lastY = e.clientY; st.velY = 0;
        },
        move: (e) => {
          if (!st.down || !e || e.pointerId !== st.pid) return;
          const dx = e.clientX - st.lastX; const dy = e.clientY - st.lastY;
          st.lastX = e.clientX; st.lastY = e.clientY;
          st.rotY += dx * 0.68;
          st.rotX = Math.max(-13, Math.min(13, st.rotX - dy * 0.2));
          st.velY = Math.max(-11.5, Math.min(11.5, st.velY * 0.58 + dx * 0.36));
          apply();
        },
        up: (e) => {
          if (!st.down) return;
          if (e && e.pointerId !== undefined && e.pointerId !== st.pid) return;
          st.down = false; st.pid = null;
          if (typeof requestAnimationFrame === 'function') st.raf = requestAnimationFrame(step);
        },
      };
    }
    const dayCardSpin = this._dcSpin;
    // Fullscreen 3D Tarot Card Viewer spin physics: stops cleanly on BOTH front (0deg) and back (180deg) + spring pinch-zoom
    if (!this._tvSpin) {
      const st = { el: null, sheen: null, wrap: null, down: false, pid: null, lastX: 0, lastY: 0, rotY: 0, rotX: 0, velY: 0, raf: 0, pinchDist: 0 };
      const apply = () => {
        if (st.el) st.el.style.transform = 'rotateY(' + st.rotY.toFixed(2) + 'deg) rotateX(' + st.rotX.toFixed(2) + 'deg)';
        if (st.sheen) {
          const rad = (st.rotY * Math.PI) / 180;
          const pos = Math.sin(rad) * 145;
          const op = Math.min(0.6, Math.abs(Math.sin(rad)) * 0.66);
          st.sheen.style.transform = 'translateX(' + pos.toFixed(1) + '%) skewX(-18deg)';
          st.sheen.style.opacity = op.toFixed(3);
        }
      };
      const step = () => {
        if (st.down) { st.raf = 0; return; }
        st.rotX *= 0.88;
        if (Math.abs(st.velY) > 0.75) {
          st.rotY += st.velY;
          st.velY *= 0.952;
          apply();
          st.raf = requestAnimationFrame(step);
          return;
        }
        st.velY = 0;
        const target = Math.round(st.rotY / 180) * 180;
        const diff = target - st.rotY;
        if (Math.abs(diff) > 0.18 || Math.abs(st.rotX) > 0.15) {
          st.rotY += diff * 0.095;
          apply();
          st.raf = requestAnimationFrame(step);
        } else {
          st.rotY = target;
          st.rotX = 0;
          apply();
          st.raf = 0;
        }
      };
      this._tvSpin = {
        ref: (el) => { st.el = el; if (!el && st.raf) { cancelAnimationFrame(st.raf); st.raf = 0; } if (el) apply(); },
        wrapRef: (el) => { st.wrap = el; },
        sheenRef: (el) => { st.sheen = el; },
        reset: () => { if (st.raf) cancelAnimationFrame(st.raf); st.raf = 0; st.rotY = 0; st.rotX = 0; st.velY = 0; st.down = false; st.pid = null; if (st.wrap) st.wrap.style.transform = 'scale(1)'; apply(); },
        flip: () => {
          if (st.raf) cancelAnimationFrame(st.raf);
          const curSnap = Math.round(st.rotY / 180) * 180;
          st.velY = 14.5;
          st.rotY = curSnap + 2;
          if (typeof requestAnimationFrame === 'function') st.raf = requestAnimationFrame(step);
        },
        down: (e) => {
          if (!e) return;
          try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
          if (st.raf) { cancelAnimationFrame(st.raf); st.raf = 0; }
          st.down = true; st.pid = e.pointerId; st.lastX = e.clientX; st.lastY = e.clientY; st.velY = 0;
        },
        move: (e) => {
          if (!st.down || !e || e.pointerId !== st.pid) return;
          const dx = e.clientX - st.lastX; const dy = e.clientY - st.lastY;
          st.lastX = e.clientX; st.lastY = e.clientY;
          st.rotY += dx * 0.72;
          st.rotX = Math.max(-14, Math.min(14, st.rotX - dy * 0.22));
          st.velY = Math.max(-12.5, Math.min(12.5, st.velY * 0.58 + dx * 0.38));
          apply();
        },
        up: (e) => {
          if (!st.down) return;
          if (e && e.pointerId !== undefined && e.pointerId !== st.pid) return;
          st.down = false; st.pid = null;
          if (typeof requestAnimationFrame === 'function') st.raf = requestAnimationFrame(step);
        },
        touchStart: (e) => {
          if (e && e.touches && e.touches.length === 2) {
            st.pinchDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY) || 1;
            if (st.wrap) st.wrap.style.transition = 'none';
          }
        },
        touchMove: (e) => {
          if (e && e.touches && e.touches.length === 2 && st.pinchDist > 0 && st.wrap) {
            const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
            const sc = Math.max(1, Math.min(1.65, d / st.pinchDist));
            st.wrap.style.transform = 'scale(' + sc.toFixed(3) + ')';
          }
        },
        touchEnd: () => {
          st.pinchDist = 0;
          if (st.wrap) {
            st.wrap.style.transition = 'transform .34s cubic-bezier(.22,1.25,.36,1)';
            st.wrap.style.transform = 'scale(1)';
          }
        },
      };
    }
    const tarotViewerSpin = this._tvSpin;
    // Spring swipe/pinch-to-zoom handler for drawn spread cards: drag/pinch scales card smoothly up and springs back on release; short tap opens 3D viewer
    const makeSpreadCardGesture = (cardLookup) => {
      let startX = 0, startY = 0, moved = false, dragging = false, pinchDist = 0;
      return {
        down: (e) => {
          if (!e) return;
          startX = e.clientX; startY = e.clientY; moved = false; dragging = true;
          try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
        },
        move: (e) => {
          if (!dragging || !e) return;
          const dist = Math.hypot(e.clientX - startX, e.clientY - startY);
          if (dist > 12) {
            moved = true;
            const sc = Math.min(2.08, 1 + (dist - 10) / 95);
            const el = e.currentTarget;
            el.style.transition = 'none';
            el.style.zIndex = '45';
            el.style.transform = 'scale(' + sc.toFixed(3) + ')';
          }
        },
        up: (e) => {
          if (!dragging) return;
          dragging = false;
          const el = e && e.currentTarget;
          if (el) {
            el.style.transition = 'transform .36s cubic-bezier(.22,1.25,.36,1)';
            el.style.transform = 'scale(1)';
            setTimeout(() => { if (el) el.style.zIndex = ''; }, 360);
          }
          if (!moved) this.openTarotViewer(cardLookup);
        },
        touchStart: (e) => {
          if (e && e.touches && e.touches.length === 2) {
            pinchDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY) || 1;
            moved = true;
            const el = e.currentTarget;
            if (el) { el.style.transition = 'none'; el.style.zIndex = '45'; }
          }
        },
        touchMove: (e) => {
          if (e && e.touches && e.touches.length === 2 && pinchDist > 0) {
            const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
            const sc = Math.max(1, Math.min(2.15, d / pinchDist));
            const el = e.currentTarget;
            if (el) el.style.transform = 'scale(' + sc.toFixed(3) + ')';
          }
        },
        touchEnd: (e) => {
          if (pinchDist > 0) {
            pinchDist = 0;
            const el = e && e.currentTarget;
            if (el) {
              el.style.transition = 'transform .36s cubic-bezier(.22,1.25,.36,1)';
              el.style.transform = 'scale(1)';
              setTimeout(() => { if (el) el.style.zIndex = ''; }, 360);
            }
          }
        },
      };
    };
    // card of day
    const cs = s.card;
    const dailyDeck = TAROT_CARDS;
    const boardDate = mskHomeNow.toISOString().slice(0, 10);
    const hashDeck = (key0) => {
      let h0 = 2166136261;
      for (const ch0 of key0) h0 = Math.imul(h0 ^ ch0.charCodeAt(0), 16777619);
      return h0 >>> 0;
    };
    const dLen = dailyDeck.length;
    const di0 = hashDeck('tarot:' + testPerson + ':' + boardDate + ':0') % dLen;
    let di1 = hashDeck('tarot:' + testPerson + ':' + boardDate + ':1') % dLen;
    while (di1 === di0) di1 = (di1 + 1) % dLen;
    let di2 = hashDeck('tarot:' + testPerson + ':' + boardDate + ':2') % dLen;
    while (di2 === di0 || di2 === di1) di2 = (di2 + 1) % dLen;
    const deckTrio = [dailyDeck[di0], dailyDeck[di1], dailyDeck[di2]];
    const pickedIdx = [0, 1, 2].includes(s.cardPick) ? s.cardPick : 1;
    const pickedCard = deckTrio[pickedIdx];
    const cardLabel = pickedCard.name;
    const caption = pickedCard.keyword;
    const reading = pickedCard.day;
    const cardAdviceText = pickedCard.advice;
    const dayFace = '/assets/tarot/' + pickedCard.slug + '.webp';
    t.cardName = tarotCardLabel(pickedCard);
    t.cardKeyword = caption;
    t.cardMeaning = reading;
    t.cardAdvice = cardAdviceText;

    const previewChoices = deckTrio.map((item) => ({
      name: tarotCardLabel(item),
      short: item.name,
      keyword: item.keyword,
      meaning: item.day,
      advice: item.advice,
      img: '/assets/tarot/' + item.slug + '.webp',
    }));
    const realChoices = (REAL && REAL.dayCard && Array.isArray(REAL.dayCard.choices) && REAL.dayCard.choices.length === 3)
      ? REAL.dayCard.choices
      : null;
    const trioCards = realChoices || previewChoices;
    const trioProofRaw = (REAL && REAL.dayCard && REAL.dayCard.proof)
      ? REAL.dayCard.proof
      : buildDayCardProof(trioCards, boardDate, 'preview:' + testPerson);
    const trioVerified = __cachedSha256(trioProofRaw.payload) === trioProofRaw.hash;
    const copyStr = (val, okMsg) => {
      try {
        if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(val).then(() => this.toast(okMsg)).catch(() => this.toast(okMsg));
          return;
        }
      } catch {}
      this.toast(okMsg);
    };
    const proofObj = {
      hash: trioProofRaw.hash,
      shortHash: trioProofRaw.shortHash,
      payload: trioProofRaw.payload,
      verified: trioVerified,
      dateLabel: homeDate.label,
      cards: trioCards.map((c0, idx) => ({
        pos: 'Карта ' + (idx + 1),
        name: c0.short || c0.name,
        fullName: c0.name,
        img: c0.img || dayFace,
        chosen: idx === pickedIdx,
        op: idx === pickedIdx ? '1' : '0.68',
      })),
      copyHash: () => copyStr(trioProofRaw.hash, 'Код SHA-256 скопирован - сверь после открытия'),
      copyPayload: () => copyStr(trioProofRaw.payload, 'Строка раздачи скопирована - можно проверить в любом SHA-256 калькуляторе'),
    };
    const dayCardTheme = getTarotDayTheme(pickedCard.slug, L);
    const card = {
      on: cs >= 0,
      layout: cs === 0 ? 'fan' : 'face',
      readingLabel: localText('Толкование карты', 'Card meaning', 'Significado de la carta'),
      themeLabel: dayCardTheme.label,
      themeBg: dayCardTheme.bg,
      themeBorder: dayCardTheme.border,
      themeFg: dayCardTheme.fg,
      themeDot: dayCardTheme.dot,
      themeCardBg: dayCardTheme.cardBg,
      themeCardBorder: dayCardTheme.cardBorder,
      adviceLabel: localText('Совет дня', 'Daily advice', 'Consejo del día'),
      fan: cs === 0,
      face: cs >= 1,
      proofOpen: cs >= 1 && !!s.cardProofOpen,
      openProof: () => this.setState({ cardProofOpen: true }),
      closeProof: () => this.setState({ cardProofOpen: false }),
      proof: proofObj,
      title: cs === 0 ? t.cardPick : t.cardName,
      backs: [0, 1, 2].map((i) => ({ anim: i === 0 ? 'nbFanL .6s .1s cubic-bezier(.22,1,.36,1) both' : (i === 2 ? 'nbFanR .6s .1s cubic-bezier(.22,1,.36,1) both' : 'none'), tf: 'none', pick: () => {
        try { if (typeof window !== 'undefined' && window.localStorage) window.localStorage.setItem('nebo_day_card_pick_v2', JSON.stringify({ date: boardDate, pick: i })); } catch {}
        this.setState({ card: 1, cardPick: i, cardProofOpen: false });
        clearTimeout(this.flipT);
        this.flipT = setTimeout(() => this.setState({ card: 2, cardDone: true }), 950);
      } })),
    };

    // tarot
    const spDef = getTarotSpreadDef(s.tarotSpread);
    const spK = SPREADS.filter((x) => x[0] === spDef.id)[0] || SPREADS[0];
    const spN = spDef.count;
    const tarotNeedsCredit = plusOn ? premOracleRem <= 0 : (ORACLE ? ORACLE.needsPayment('tarot') : (!esotericAccess && !!s.readWeekUsed));
    const tarotCreditPending = REAL?.pendingSpreadKind === 'tarot';
    const spPaid = tarotNeedsCredit && !spreadCredit && !tarotCreditPending;
    const tarotRem = Math.max(0, spN - s.tarotPicked.length);
    const tarotRemWord = tarotRem === 1 ? 'карту' : (tarotRem >= 2 && tarotRem <= 4 ? 'карты' : 'карт');
    const activeTarotFan = this.sealedTarotFan || null;
    const activeTarotRes = (!s.tarotSample && this.resolvedTarotSpread) ? this.resolvedTarotSpread : null;
    const SAMPLE_DECK_POOL = [
      { name: 'Сила', fullName: 'VIII · Сила', img: '/canvas-assets/52e627b9a3076cb427c7393a219ed79e.webp', text: 'Ты долго держался на терпении и старался всё вытянуть сам, не показывая усталости. Это помогло не сдаться, но сил забрало прилично.' },
      { name: 'Звезда', fullName: 'XVII · Звезда', img: '/canvas-assets/351eaedf30c2e77567a932fdbc1f54ae.webp', text: 'В голове наконец становится яснее. Сейчас важно не гнать себя дальше, а выдохнуть и честно понять, что тебе правда по душе.' },
      { name: 'Колесо Фортуны', fullName: 'X · Колесо Фортуны', img: '/canvas-assets/5d1d4fb9b306fb38b70aa8c98c13082c.webp', text: 'Ситуация скоро сдвинется сама: появится новый шанс или поменяются условия. Главное - не отмахнуться от него по привычке.' },
      { name: 'Солнце', fullName: 'XIX · Солнце', img: '/canvas-assets/2591a74241701862814aca7b9f82e69d.webp', text: 'Хорошая ясность и тёплый отклик от людей рядом. То, что раньше казалось сложным, начнёт складываться проще и живее.' },
      { name: 'Мир', fullName: 'XXI · Мир', img: '/assets/tarot/world.webp', text: 'Логичное завершение важного этапа и чувство, что пазл наконец собрался. Можно спокойно закрыть старый вопрос и двигаться дальше.' },
      { name: 'Маг', fullName: 'I · Маг', img: '/assets/tarot/magician.webp', text: 'Всё нужное уже у тебя в руках: не жди чужого разрешения, просто сделай первый понятный шаг.' },
      { name: 'Умеренность', fullName: 'XIV · Умеренность', img: '/assets/tarot/temperance.webp', text: 'Не торопи события и не бросайся из крайности в крайность - ровный ритм сейчас даст лучший результат.' },
    ];
    const sampleTarotCards = spDef.slots.map((slotLbl, idx) => {
      const card0 = SAMPLE_DECK_POOL[idx % SAMPLE_DECK_POOL.length];
      return { label: slotLbl, name: card0.name, fullName: card0.fullName, img: card0.img, delay: (0.12 + idx * 0.22).toFixed(2) + 's' };
    });
    const tarotCardsList = (activeTarotRes
      ? activeTarotRes.cards.map((c0, i0) => {
          const fanCard = activeTarotFan && activeTarotFan.fan[c0.fanIndex];
          const slug = fanCard ? fanCard.slug : c0.name;
          const g = makeSpreadCardGesture(slug);
          return { label: c0.label, name: c0.name, fullName: c0.fullName, slug, img: c0.img, delay: (0.12 + i0 * 0.28).toFixed(2) + 's', open3d: () => this.openTarotViewer(slug), down: g.down, move: g.move, up: g.up, touchStart: g.touchStart, touchMove: g.touchMove, touchEnd: g.touchEnd };
        })
      : sampleTarotCards.map((c0) => {
          const g = makeSpreadCardGesture(c0.name);
          return Object.assign({}, c0, { open3d: () => this.openTarotViewer(c0.name), down: g.down, move: g.move, up: g.up, touchStart: g.touchStart, touchMove: g.touchMove, touchEnd: g.touchEnd });
        }));
    const tarotCardsCols = tarotCardsList.length === 1 ? 'minmax(0, 168px)' : (tarotCardsList.length === 2 || tarotCardsList.length === 4) ? 'repeat(2, minmax(0, 152px))' : 'repeat(3, minmax(0, 1fr))';
    const tarotFanProofObj = activeTarotFan ? {
      hash: activeTarotFan.hash,
      shortHash: activeTarotFan.shortHash,
      payload: activeTarotFan.payload,
      verified: sha256Hex(activeTarotFan.payload) === activeTarotFan.hash,
      spreadName: activeTarotFan.spreadName,
      dateLabel: homeDate.label,
      cards: activeTarotFan.fan.map((c0, idx) => {
        const pickedSlotIdx = activeTarotRes
          ? activeTarotRes.cards.findIndex((pc0) => pc0.fanIndex === idx)
          : s.tarotPicked.indexOf(idx);
        const chosen = pickedSlotIdx >= 0;
        const slotLbl = chosen ? (spDef.slots[pickedSlotIdx] || ('Карта ' + (pickedSlotIdx + 1))) : '';
        return {
          pos: '#' + (idx + 1),
          name: c0.name,
          fullName: c0.roman ? (c0.roman + ' · ' + c0.name) : c0.name,
          img: '/assets/tarot/' + c0.slug + '.webp',
          chosen,
          slotLabel: slotLbl,
          op: chosen ? '1' : '0.46',
        };
      }),
      copyHash: () => copyFairStr(activeTarotFan.hash, 'Код SHA-256 скопирован - сверь после открытия'),
      copyPayload: () => copyFairStr(activeTarotFan.payload, 'Строка раздачи скопирована - можно проверить в любом SHA-256 калькуляторе'),
    } : null;
    const tarotReadingSrc = activeTarotRes
      ? activeTarotRes.reading
      : spDef.slots.map((slotLbl, idx) => {
          const card0 = SAMPLE_DECK_POOL[idx % SAMPLE_DECK_POOL.length];
          return [slotLbl, card0.fullName, card0.text];
        });
    const tarotV = {
      q: scr === 'tarotRead' && !activeTarotRes ? 'Что сейчас главное для моего пути и спокойствия?' : s.tarotQ,
      hasQ: Boolean((scr === 'tarotRead' && !activeTarotRes) || String(s.tarotQ || '').trim()),
      qNeed: !!s.tarotQNeed,
      qBorder: s.tarotQNeed ? '1.5px solid #FF9A8B' : '1px solid rgba(255,255,255,.24)',
      qBg: s.tarotQNeed ? 'rgba(255,112,96,.18)' : 'rgba(255,255,255,.11)',
      onQ: (e) => this.setState({ tarotQ: e && e.target ? String(e.target.value) : '', tarotQNeed: false }),
      spreadName: activeTarotRes ? activeTarotRes.spreadName : spDef.title,
      deckTitle: s.tarotStage === 0 ? 'Перемешиваем колоду' : (s.tarotPicked.length >= spN ? (spN === 1 ? 'Карта выбрана' : 'Карты выбраны') : 'Выбери ' + tarotRem + ' ' + tarotRemWord),
      chips: ['Что ждёт в отношениях?', 'Как вырасти в деньгах?', 'Что он/она ко мне чувствует?', 'Как пройдёт неделя?'].map((q) => ({ label: q, pick: () => this.setState({ tarotQ: q, tarotQNeed: false }) })),
      spreads: SPREADS.map((x) => { const on = x[0] === spK[0]; const nNum = Number(x[1]); const unit = localText(nNum === 1 ? 'карта' : (nNum >= 2 && nNum <= 4 ? 'карты' : 'карт'), nNum === 1 ? 'card' : 'cards', nNum === 1 ? 'carta' : 'cartas'); return { n: x[1], unit, title: x[2], sub: x[3], price: plusOn ? '' : x[4], ring: on ? 'inset 0 0 0 2px ' + c.accent : 'none', radio: on ? '7px solid ' + c.accent : '2px solid ' + c.label3, pick: () => this.setState({ tarotSpread: x[0] }) }; }),
      cta: tarotCreditPending ? 'Продолжить расклад' : spPaid ? (isPlayIntl ? localText('3 расклада за ' + px('spread_3', '49 ₽'), '3 spreads for ' + px('spread_3', '49 ₽'), '3 tiradas por ' + px('spread_3', '49 ₽')) : '3 расклада за 49 ₽') : 'Разложить карты', deckLabel: TAROT_DECK_LABEL, deckDetails: TAROT_DECK_DETAILS, go: () => {
        if (REAL && this.props.useOracleCredit && (tarotCreditPending || (tarotNeedsCredit && spreadCredit))) {
          void this.beginPurchasedOracle('tarot'); return;
        }
        if (spPaid) this.setState({ popup: 'buySpread' });
        else this.startDeck();
      },
      shuffling: s.tarotStage === 0, picking: s.tarotStage === 1, ready: s.tarotStage === 1 && s.tarotPicked.length >= spN, notReady: s.tarotStage === 1 && s.tarotPicked.length < spN,
      riffle: [0, 1, 2, 3, 4].map((i) => ({ delay: (i * 0.12).toFixed(2) + 's', dir: i % 2 ? 'reverse' : 'normal', y: (-i * 2) + 'px' })),
      fan: Array.from({ length: 13 }, (x0, i) => {
        const picked = s.tarotPicked.indexOf(i) >= 0;
        return {
          rot: (-14 + i * 2.33).toFixed(2) + 'deg', lift: picked ? '-26px' : '0px', op: picked ? '0.35' : '1',
          glow: picked ? '0 0 0 2px #FFE29A, 0 18px 30px -12px rgba(255,214,120,.6)' : '0 16px 26px -14px rgba(0,0,30,.85)',
          delay: (i * 0.04).toFixed(2) + 's',
          pick: () => {
            if (picked) { this.setState({ tarotPicked: s.tarotPicked.filter((x) => x !== i) }); return; }
            if (s.tarotPicked.length >= spN) return;
            const nextPicked = s.tarotPicked.concat([i]);
            this.setState({ tarotPicked: nextPicked, fairPreOpen: nextPicked.length >= spN ? false : s.fairPreOpen });
          },
        };
      }),
      slotsNormal: spN <= 3,
      slotsCompact: spN > 3,
      slots: spDef.slots.map((label, i) => ({ label, filled: i < s.tarotPicked.length })),
      hint: s.tarotPicked.length ? ('Ещё ' + tarotRem + ' ' + tarotRemWord) : 'Нажми на карты, которые тянут взгляд',
      open: () => {
        const cleanQ = String(s.tarotQ || '').trim();
        if (!this.sealedTarotFan) this.sealedTarotFan = dealTarotFan(spDef.id, mskHomeKey, 13);
        this.resolvedTarotSpread = resolveTarotSpread(this.sealedTarotFan, s.tarotPicked, cleanQ || 'Что мне сейчас важнее всего понять?');
        this.setState({ screen: 'tarotRead', tarotSample: false, tarotProofOpen: false, tarotQNeed: false });
        const aiItems = this.resolvedTarotSpread.cards.map((c0) => {
          const fanCard = this.sealedTarotFan && this.sealedTarotFan.fan[c0.fanIndex];
          return { slot: c0.label, name: c0.fullName, keyword: fanCard ? fanCard.keyword : '' };
        });
        this.fetchOracleInterpretation('tarot', spDef.id, this.resolvedTarotSpread.spreadName, cleanQ || 'Общий расклад без конкретного вопроса: что сейчас главное', aiItems);
      },
      openGallery: () => this.setState({ tarotGalleryOpen: true }),
      askAstro: () => {
        const cardsSummary = tarotCardsList.map((c0) => c0.label + ': ' + c0.fullName).join(', ');
        const qPart = String(s.tarotQ || '').trim();
        this.openAstroChat(
          'Разбери подробнее мой расклад «' + (activeTarotRes ? activeTarotRes.spreadName : spDef.title) + '»: ' + cardsSummary,
          { kind: 'tarot', title: activeTarotRes ? activeTarotRes.spreadName : spDef.title, details: (qPart ? ('Вопрос: ' + qPart + '. ') : '') + 'Карты: ' + cardsSummary },
        );
      },
      aiLoading: !!activeTarotRes && !!s.tarotAiLoading,
      aiReady: !!activeTarotRes && !!s.tarotAiReady,
      preProof: tarotFanProofObj || { shortHash: '', hash: '', copyHash: () => {} },
      hasProof: !!activeTarotRes && !!tarotFanProofObj,
      proofOpen: !!activeTarotRes && !!tarotFanProofObj && !!s.tarotProofOpen,
      openProof: () => this.setState({ tarotProofOpen: true }),
      closeProof: () => this.setState({ tarotProofOpen: false }),
      proof: tarotFanProofObj || { hash: '', shortHash: '', payload: '', verified: false, spreadName: spK[2], dateLabel: homeDate.label, cards: [], copyHash: () => {}, copyPayload: () => {} },
      cards: tarotCardsList,
      cardsCols: tarotCardsCols,
      reading: tarotReadingSrc.map((x, i) => ({
        label: x[0], name: x[1], text: x[2], border: i ? '1px solid ' + c.sep : '0',
        open3d: () => { const cRef = tarotCardsList[i]; this.openTarotViewer(cRef ? (cRef.slug || cRef.name) : x[1]); },
      })),
      meaning: activeTarotRes ? activeTarotRes.meaning : 'Карты не призывают резко всё бросать. Они показывают, что старый режим «терпеть до последнего» уже не работает, а впереди намечается хороший поворот, если ты спокойно к нему подготовишься.',
      advice: activeTarotRes ? activeTarotRes.advice : 'Выпиши для себя две-три вещи, от которых тебе правда становится легче и интереснее жить, и начни с самой простой уже на этой неделе.',
      save: () => this.toast('Расклад сохранён в дневник'), share: () => this.setState({ popup: 'share', shareFrom: 'tarot' }), again: () => this.setState({ screen: 'mine', seg: 'tarot', tarotSample: false, tarotProofOpen: false }),
    };
    // 78-card Tarot deck browser & Fullscreen 3D Interactive Card Viewer
    const suitKey = s.tarotGallerySuit || 'all';
    const TAROT_SUIT_FILTERS = [
      ['all', 'Все 78'],
      ['major', 'Старшие'],
      ['cups', 'Кубки'],
      ['wands', 'Жезлы'],
      ['swords', 'Мечи'],
      ['pentacles', 'Пентакли'],
    ];
    const galleryCards = TAROT_CARDS.filter((c0) => {
      if (suitKey === 'all') return true;
      if (suitKey === 'major') return c0.n < 22;
      return c0.slug.startsWith(suitKey + '-');
    }).map((c0) => ({
      slug: c0.slug,
      name: c0.name,
      roman: c0.roman,
      label: c0.roman ? (c0.roman + ' · ' + c0.name) : c0.name,
      img: '/assets/tarot/' + c0.slug + '.webp',
      open: () => this.openTarotViewer(c0),
    }));
    const tarotGallery = {
      on: !!s.tarotGalleryOpen,
      close: () => this.setState({ tarotGalleryOpen: false }),
      filters: TAROT_SUIT_FILTERS.map(([k0, lbl]) => ({
        label: lbl,
        cls: suitKey === k0 ? 'nb-deck-chip on' : 'nb-deck-chip',
        pick: () => this.setState({ tarotGallerySuit: k0 }),
      })),
      cards: galleryCards,
    };
    const tvCard = s.tarotViewerCard || null;
    const tvPure = !!s.tarotViewerPure;
    const tarotViewer = {
      on: !!tvCard,
      pure: tvPure,
      showDesc: !tvPure,
      viewerCls: tvPure ? 'nb-tarot-viewer pure' : 'nb-tarot-viewer',
      stageCls: tvPure ? 'nb-tv-stage pure' : 'nb-tv-stage',
      wrapCls: tvPure ? 'nb-tv-card-wrap pure' : 'nb-tv-card-wrap',
      pureLabel: tvPure ? 'Описание' : 'На весь экран',
      togglePure: () => this.setState({ tarotViewerPure: !tvPure }),
      title: tvCard ? tarotCardLabel(tvCard) : '',
      img: tvCard ? ('/assets/tarot/' + tvCard.slug + '.webp') : '',
      keyword: tvCard ? (tvCard.keyword || '') : '',
      day: tvCard ? (tvCard.day || '') : '',
      past: tvCard ? (tvCard.past || '') : '',
      now: tvCard ? (tvCard.now || '') : '',
      next: tvCard ? (tvCard.next || '') : '',
      advice: tvCard ? (tvCard.advice || '') : '',
      close: () => this.closeTarotViewer(),
      flip: () => tarotViewerSpin.flip(),
      spin: tarotViewerSpin,
      askAstro: () => {
        if (!tvCard) return;
        const lbl = tarotCardLabel(tvCard);
        this.closeTarotViewer();
        this.setState({ tarotGalleryOpen: false });
        this.openAstroChat('Расскажи, как карта Таро «' + lbl + '» откликается для меня и моей карты?', { kind: 'tarot', title: lbl, details: tvCard.day || '' });
      },
    };

    // Snapshot user context for live NEBO Astrologer Chat
    this._lastAstroUserCtx = {
      name: REAL ? ME_NAME : (who.name || 'Михаил'),
      birthSummary: who.over || (REAL ? (REAL.birthFull || REAL.birthShort || '') : '6 марта 1989 · 23:15 · Сергиев Посад'),
      sunSign: (who.nat[0] || [])[3] || 'Рыбы',
      moonSign: (who.nat[1] || [])[3] || 'Рыбы',
      ascSign: SIGNS.ru[Math.floor((((who.asc || 217) % 360) + 360) % 360 / 30)],
      planetsSummary: (who.nat || []).slice(0, 7).map((r) => r[2] + ' в ' + r[3] + ' (' + r[5] + ')').join(', '),
      todayForecast: { date: mskHomeKey, title: (todayNatal && todayNatal.title) || '', text: (todayNatal && todayNatal.body) || '' },
      monthSummary: 'Календарь месяца: зелёные, красные, жёлтые и белые дни рассчитаны по натальной карте.',
      weekSummary: 'Пять сфер недели: Любовь, Деньги, Работа, Энергия, Общение.',
      recentSpreads: activeTarotRes ? [{ title: activeTarotRes.spreadName, question: s.tarotQ || '', cards: activeTarotRes.cards.map((c0) => c0.fullName), summary: activeTarotRes.meaning || '' }] : [],
    };
    const astroHistory = this.loadAstroChatHistory();
    const astroMsgsView = astroHistory.map((m) => {
      const tag = String(m.verdictTag || '').trim();
      const hasTag = Boolean(tag && tag !== 'Астролог NEBO' && tag !== 'Астролог · Таролог');
      return {
        id: m.id,
        isUser: m.role === 'user',
        isBot: m.role !== 'user',
        roleLabel: 'Астролог · Таролог',
        hasTag,
        verdictTag: hasTag ? tag : '',
        text: m.text || '',
        hasCards: Array.isArray(m.cards) && m.cards.length > 0,
        cards: (m.cards || []).map((c0) => ({
          slot: c0.slot,
          name: c0.name,
          img: c0.img,
          open3d: () => this.openTarotViewer(c0.slug || c0.name),
        })),
        hasChips: Array.isArray(m.chips) && m.chips.length > 0,
        chips: (m.chips || []).map((ch) => ({
          label: ch,
          pick: () => {
            if (/да\s*\/\s*нет/i.test(ch)) { this.sendAstroMessage(ch, 'yesno'); return; }
            if (/3\s*карт/i.test(ch)) { this.sendAstroMessage(ch, 'three'); return; }
            if (/вытянуть карту|карта на сейчас/i.test(ch)) { this.sendAstroMessage(ch, 'card'); return; }
            this.sendAstroMessage(ch, null);
          },
        })),
      };
    });
    // question answers + full-context live NEBO Astrologer chat
    const INST = { dariya: 'Дарией', nika: 'Никой', mark: 'Марком', olya: 'Олей' };
    const moonSignName = (who.nat[1] || [])[3] || 'Рыбы';
    const moonIdx = Math.max(0, SIGNS.ru.indexOf(moonSignName));
    const her = who.sex === 'f' ? 'ей' : 'ему', she = who.sex === 'f' ? 'она' : 'он';
    const MOON_ELT = [
      'обида вспыхивает быстро и так же быстро проходит. Не тяни: подойди первым в тот же день, без долгих разборов. Хорошо работают шутка и общее дело.',
      'обиду переживает молча и долго. Нужны поступки, а не слова: сделай что-то полезное и не торопи с разговором.',
      'важно проговорить. Предложи спокойный разговор, выслушай до конца и только потом скажи, как видишь ты.',
      'чувствует глубже, чем показывает. Сначала тепло и забота, разговор потом. Не дави логикой.',
    ];
    const askV = who.other
      ? { q: 'Как с ' + (INST[s.chartOf] || who.name) + ' мириться после ссоры?', parts: [['Что в карте', 'Луна у ' + who.gen + ' ' + SIGNS_IN[moonIdx] + '. Луна показывает, как человек переживает чувства.'], ['Что это значит', (who.sex === 'f' ? 'Ей' : 'Ему') + ' ' + MOON_ELT[moonIdx % 4]], ['Что делать', 'Начни с простого «мне жаль, что так вышло». Потом спроси, что ' + her + ' сейчас нужно. ' + (she === 'она' ? 'Она' : 'Он') + ' оценит, что ты не споришь о том, кто прав.']], basis: 'По карте ' + who.gen + ': Луна ' + SIGNS_IN[moonIdx], chips: ['Что ' + her + ' подарить?', 'Как ' + her + ' сказать о проблеме?'] }
      : { q: s.askQ || 'Почему я так устаю?', parts: [['Что в карте', 'Солнце, Луна и Венера у тебя в Рыбах, в четвёртом доме. Это знак, который впитывает настроение людей вокруг.'], ['Что это значит', 'Ты устаёшь не от дел, а от людей и шума: весь день подстраиваешься под чужие эмоции и не замечаешь этого.'], ['Что делать', 'После встреч и звонков давай себе 20 минут тишины. Дом для тебя зарядка: наведи там уют, и сил станет больше.']], basis: 'По твоей карте: Солнце, Луна и Венера в Рыбах', chips: ['А как отдыхать правильно?', 'Как мне лучше отдыхать?'] };
    const splitBolt = (str) => {
      const s0 = String(str || '');
      if (L !== 'ru') return { hasBolt: false, pre: s0, bolt: '', post: '' };
      const m = s0.match(/безлимит[а-яё]*/iu);
      if (!m || m.index == null) return { hasBolt: false, pre: s0, bolt: '', post: '' };
      return { hasBolt: true, pre: s0.slice(0, m.index), bolt: m[0], post: s0.slice(m.index + m[0].length) };
    };
    const ASTRO_AVATARS = [
      '/assets/nebo-astrologer-avatar.webp',
      '/assets/astro-avatar-2.webp',
      '/assets/astro-avatar-3.webp',
      '/assets/astro-avatar-4.webp',
      '/assets/astro-avatar-5.webp',
    ];
    const realAstroUnlim = Boolean(REAL && REAL.astroUntil && Date.parse(REAL.astroUntil) > Date.now());
    const isAstroUnlimited = Boolean(s.astroUnlimited || realAstroUnlim);
    const realQCredits = Number((REAL && REAL.questionCredits) || 0);
    const astroDailyBase = plusOn ? 5 : 1;
    const astroRem = Math.max(0, astroDailyBase - this.astroDailyUsedToday()) + realQCredits;
    const astroLeftStr = isAstroUnlimited ? 'Безлимитный чат активен' : (plusOn ? ('Premium: осталось ' + astroRem + ' вопр. сегодня') : ('Доступно вопросов: ' + astroRem));
    const astroLeftBolt = splitBolt(astroLeftStr);
    Object.assign(askV, {
      chatMount: (el) => this.observeAstroChat(el),
      typing: !!s.astroBusy,
      done: !s.astroBusy,
      avatar: ASTRO_AVATARS[0],
      openProfile: () => this.setState({ astroProfileOpen: true }),
      parts: askV.parts.map((x) => ({ label: x[0], text: x[1] })),
      chips: askV.chips.map((q) => ({ label: q, pick: () => this.sendAstroMessage(q, null) })),
      left: astroLeftStr,
      leftHasBolt: astroLeftBolt.hasBolt,
      leftPre: astroLeftBolt.pre,
      leftBolt: astroLeftBolt.bolt,
      leftPost: astroLeftBolt.post,
      out: !isAstroUnlimited && astroRem <= 0,
      more: () => this.setState({ popup: 'packs' }),
      packs: () => this.setState({ popup: 'packs' }),
      msgs: astroMsgsView,
      ctxLine: 'Помнит твою карту (' + ((who.nat[0] || [])[3] || 'Рыбы') + '), календарь и расклады',
      hasAttached: !!s.astroContext,
      attachedTitle: s.astroContext ? ('В контексте: ' + s.astroContext.title) : '',
      clearAttached: () => this.setState({ astroContext: null }),
      draft: this.readAstroDraft(),
      inputRef: this._astroInputRef || (this._astroInputRef = (el) => {
        this._astroInputEl = el;
        if (el) {
          const desired = this.readAstroDraft();
          if (el.value !== desired) el.value = desired;
        }
      }),
      onDraft: (e) => { this._astroDraft = e && e.target ? String(e.target.value) : ''; },
      send: () => { const txt = this.readAstroDraft().trim(); if (txt) this.sendAstroMessage(txt, null); },
      onKey: (e) => { if (e && e.key === 'Enter') { const txt = this.readAstroDraft().trim(); if (txt) this.sendAstroMessage(txt, null); } },
      dealYesNo: () => this.sendAstroMessage(this.readAstroDraft().trim() || 'Расклад Да / Нет на мой вопрос', 'yesno'),
      dealCard: () => this.sendAstroMessage(this.readAstroDraft().trim() || 'Вытяни карту на сейчас', 'card'),
      dealThree: () => this.sendAstroMessage(this.readAstroDraft().trim() || 'Сделай расклад на 3 карты', 'three'),
      resetChat: () => {
        try { if (typeof window !== 'undefined' && window.localStorage) window.localStorage.removeItem('nebo.astrologer.chat.v1'); } catch {}
        this.clearAstroDraft();
        this.setState({ astroMsgs: null, astroContext: null, astroDraft: '' });
        this.toast('Начали новый диалог с Астрологом NEBO');
      },
    });
    const sunSignIdx = Math.max(0, SIGNS.ru.indexOf((who.nat[0] || [])[3] || 'Рыбы'));
    const ascSignName = SIGNS.ru[Math.floor((((who.asc || 217) % 360) + 360) % 360 / 30)];
    const curAvaIdx = Math.max(0, Math.min(ASTRO_AVATARS.length - 1, Number(s.astroAvatarIdx || 0)));
    const astroProfile = {
      on: !!s.astroProfileOpen,
      close: () => this.setState({ astroProfileOpen: false, astroAvatarViewer: false }),
      avatar: ASTRO_AVATARS[0],
      avatars: ASTRO_AVATARS.map((src, i) => ({
        src,
        idx: i,
        on: i === curAvaIdx,
        barCls: 'nb-av-bar' + (i === curAvaIdx ? ' on' : (i < curAvaIdx ? ' seen' : '')),
        thumbCls: 'nb-av-thumb' + (i === curAvaIdx ? ' on' : ''),
        pick: () => this.setState({ astroAvatarIdx: i }),
      })),
      viewerOn: !!s.astroAvatarViewer,
      viewerImg: ASTRO_AVATARS[curAvaIdx] || ASTRO_AVATARS[0],
      viewerCounter: (curAvaIdx + 1) + ' из ' + ASTRO_AVATARS.length,
      openViewer: () => this.setState({ astroAvatarViewer: true, astroAvatarIdx: 0 }),
      closeViewer: () => this.setState({ astroAvatarViewer: false }),
      prevPhoto: () => this.setState({ astroAvatarIdx: (curAvaIdx - 1 + ASTRO_AVATARS.length) % ASTRO_AVATARS.length }),
      nextPhoto: () => this.setState({ astroAvatarIdx: (curAvaIdx + 1) % ASTRO_AVATARS.length }),
      viewerTouchStart: (e) => { const t0 = e && e.touches && e.touches[0]; if (t0) this._avSwipeX = t0.clientX; },
      viewerTouchEnd: (e) => {
        const t0 = e && e.changedTouches && e.changedTouches[0];
        if (!t0 || this._avSwipeX == null) return;
        const dx = t0.clientX - this._avSwipeX;
        this._avSwipeX = null;
        if (Math.abs(dx) > 42) {
          if (dx < 0) this.setState({ astroAvatarIdx: (curAvaIdx + 1) % ASTRO_AVATARS.length });
          else this.setState({ astroAvatarIdx: (curAvaIdx - 1 + ASTRO_AVATARS.length) % ASTRO_AVATARS.length });
        }
      },
      name: 'Астролог NEBO',
      sub: 'Астролог · Таролог · онлайн 24/7',
      statusLine: astroLeftStr,
      statusHasBolt: astroLeftBolt.hasBolt,
      statusPre: astroLeftBolt.pre,
      statusBolt: astroLeftBolt.bolt,
      statusPost: astroLeftBolt.post,
      write: () => this.setState({ astroProfileOpen: false, astroAvatarViewer: false, screen: 'askAnswer', astroUnread: 0 }),
      openPacks: () => this.setState({ astroProfileOpen: false, astroAvatarViewer: false, popup: 'packs' }),
      about: 'Я твой личный астролог и таролог внутри NEBO. Работаю на точных расчётах по твоей натальной карте и отвечаю простым, живым языком. В безлимитном чате сама пишу первой - спрашиваю, как прошёл день, что сбылось и подсказываю в нужный момент.',
      userLine: (who.name || 'Ты') + ' · Солнце ' + SIGNS_IN[sunSignIdx] + ' · Луна ' + SIGNS_IN[moonIdx] + ' · Асц. ' + ascSignName,
      memoryLine: 'В памяти сообщений: ' + astroHistory.length + ' · карта, календарь и расклады подключены',
      skills: [
        { tag: 'Карта и память', title: 'Помню твою карту и всю историю', text: 'Знаю твои планеты, дома, прошлые вопросы и расклады - не нужно объяснять всё с нуля.', pick: () => { this.setState({ astroProfileOpen: false, screen: 'askAnswer' }); this.sendAstroMessage('Расскажи главное про мою натальную карту простыми словами', null); } },
        { tag: 'Живой диалог', title: 'В безлимите сама пишу первой', text: 'Спрошу как дела, уточню, сбылся ли прогноз, и поделюсь интересной деталью по твоей карте.', pick: () => { this.setState({ astroProfileOpen: false, popup: 'packs', packSel: 'u7' }); } },
        { tag: 'Календарь', title: 'Разбираю любой день и месяц', text: 'Объясню, почему дата зелёная или красная и на что лучше сделать ставку.', pick: () => { this.setState({ astroProfileOpen: false, screen: 'askAnswer' }); this.sendAstroMessage('Разбери мой сегодняшний день и подскажи, на что лучше сделать ставку', null); } },
        { tag: 'Таро в чате', title: 'Делаю расклады Таро прямо здесь', text: 'Да / Нет, 1 карта на ситуацию и 3 карты из честной колоды 78 карт.', pick: () => { this.setState({ astroProfileOpen: false, screen: 'askAnswer' }); this.sendAstroMessage('Расклад Да / Нет на мой вопрос', 'yesno'); } },
        { tag: 'Люди и выбор', title: 'Помогаю с отношениями и решениями', text: 'Разберу переписку, совместимость, работу, переезд или важный разговор.', pick: () => { this.setState({ astroProfileOpen: false, screen: 'askAnswer' }); this.sendAstroMessage('Помоги разобраться с важным выбором, который у меня сейчас на уме', null); } },
      ],
    };

    // chart cards: planets, points, houses, signs and aspects (wheel, «Карта в цифрах», guide)
    const SIGN_ADV = ['смело и быстро', 'спокойно и основательно', 'легко и с любопытством', 'бережно и по-домашнему', 'ярко и от души', 'точно и по делу', 'мягко и красиво', 'глубоко и всерьёз', 'широко и с верой в лучшее', 'терпеливо и с планом', 'по-своему и свободно', 'чутко и с воображением'];
    const SIGN_ABOUT = ['Знак огня, им управляет Марс. Это смелость, прямота и желание начинать первым.', 'Знак земли, им управляет Венера. Это надёжность, вкус и любовь к простым радостям.', 'Знак воздуха, им управляет Меркурий. Это общение, любопытство и лёгкость.', 'Знак воды, им управляет Луна. Это забота, дом и память о своих.', 'Знак огня, им управляет Солнце. Это щедрость, яркость и творчество.', 'Знак земли, им управляет Меркурий. Это точность, польза и порядок.', 'Знак воздуха, им управляет Венера. Это гармония, партнёрство и чувство справедливости.', 'Знак воды, им управляют Марс и Плутон. Это глубина, страсть и сила перемен.', 'Знак огня, им управляет Юпитер. Это свобода, поиск смысла и путешествия.', 'Знак земли, им управляет Сатурн. Это цели, дисциплина и ответственность.', 'Знак воздуха, им управляют Сатурн и Уран. Это свобода, идеи и дружба.', 'Знак воды, им управляют Юпитер и Нептун. Это чуткость, мечты и сострадание.'];
    const SIGN_TIP = ['Где в карте Овен, побеждает тот, кто начинает первым. Действуй, не жди идеального момента.', 'Где в карте Телец, всё растёт медленно, но надёжно. Не торопи результат.', 'Где в карте Близнецы, помогают разговоры и новые люди. Спрашивай и знакомься.', 'Где в карте Рак, важны забота и свои люди. Береги эту тему от чужих глаз.', 'Где в карте Лев, нужно быть на виду. Не прячь то, чем гордишься.', 'Где в карте Дева, решают мелочи и порядок. Доводи дела до конца.', 'Где в карте Весы, всё решают договорённости. Ищи решение, которое устроит обоих.', 'Где в карте Скорпион, нужны глубина и доверие. Не бойся перемен, они делают сильнее.', 'Где в карте Стрелец, помогают простор и смысл. Учись, путешествуй, смотри шире.', 'Где в карте Козерог, награда приходит с годами. Ставь цели и иди к ним шаг за шагом.', 'Где в карте Водолей, нужна свобода. Делай по-своему и ищи единомышленников.', 'Где в карте Рыбы, ведёт интуиция. Доверяй ей, но проверяй факты.'];
    const ASC_LOOK = ['прямым и энергичным', 'спокойным и надёжным', 'лёгким и разговорчивым', 'мягким и заботливым', 'ярким и уверенным', 'собранным и внимательным', 'приятным и дипломатичным', 'серьёзным и закрытым', 'открытым и весёлым', 'строгим и сдержанным', 'необычным и независимым', 'мечтательным и тонким'];
    const MC_WORK = ['дело, где нужно быстро решать и начинать первым', 'стабильное дело с понятным результатом: деньги, еда, красота, недвижимость', 'работа со словом и людьми: общение, медиа, продажи, обучение', 'забота о людях: дом, семья, помощь, гостеприимство', 'работа на виду: творчество, руководство, выступления', 'дело, где важны точность и польза: анализ, медицина, сервис', 'работа с людьми и красотой: дизайн, переговоры, право', 'глубокая работа: исследования, психология, финансы', 'простор и смысл: обучение, путешествия, проекты с другими странами', 'долгая карьера и ответственность: управление, своё дело', 'необычные задачи: технологии, наука, сообщества', 'творчество и помощь: искусство, кино, психология'];
    const DSC_PEOPLE = ['к смелым и решительным людям', 'к спокойным и надёжным людям', 'к лёгким и интересным собеседникам', 'к заботливым и домашним людям', 'к ярким и щедрым людям', 'к собранным и внимательным людям', 'к мягким и красивым людям', 'к глубоким и сильным людям', 'к свободным и весёлым людям', 'к серьёзным и надёжным людям', 'к необычным и независимым людям', 'к чутким и мечтательным людям'];
    const IC_HOME = ['много движения и можно решать самому', 'надёжно, вкусно и красиво', 'много разговоров, книг и гостей', 'тепло, по-семейному и помнят традиции', 'есть чем гордиться и можно принимать гостей', 'порядок и всё на своём месте', 'красиво и никто не ссорится', 'можно закрыться от мира и быть собой', 'простор, свет и вещи из поездок', 'всё крепко и сделано своими руками', 'каждый свободен и нет лишних правил', 'тихо, есть музыка и можно мечтать'];
    const PL_WHAT = { sun: 'Солнце показывает суть: характер, волю и то, ради чего хочется жить.', moon: 'Луна показывает чувства: что нужно для покоя и как восстанавливаются силы.', mercury: 'Меркурий отвечает за мысли и речь: как думать, учиться, договариваться и писать.', venus: 'Венера отвечает за любовь и вкус: что нравится, кого выбирают и на что приятно тратить.', mars: 'Марс это энергия и смелость: как действовать, спорить и добиваться своего.', jupiter: 'Юпитер отвечает за рост и удачу: где легче всего расширяться и получать подарки судьбы.', saturn: 'Сатурн отвечает за опыт и границы: где нужна дисциплина и где с годами приходит мастерство.', uranus: 'Уран отвечает за перемены и свободу: где жизнь любит сюрпризы и где важно быть собой.', neptune: 'Нептун отвечает за мечты и интуицию: где вдохновение, а где легко обмануться.', pluto: 'Плутон отвечает за глубину и перерождение: где случаются сильные перемены и откуда приходит внутренняя сила.' };
    const PL_TITLE = { sun: 'суть характера', moon: 'чувства и покой', mercury: 'мысли и речь', venus: 'любовь и вкус', mars: 'энергия и смелость', jupiter: 'рост и удача', saturn: 'опыт и границы', uranus: 'перемены и свобода', neptune: 'мечты и интуиция', pluto: 'глубина и сила' };
    const PT_NAME = { asc: 'Асцендент', mc: 'Середина неба', dsc: 'Десцендент', ic: 'Глубина неба', node: 'Северный узел', snode: 'Южный узел' };
    const PT_TITLE = { asc: 'первое впечатление', mc: 'призвание', dsc: 'кого тянет выбрать', ic: 'корни и дом', node: 'куда расти', snode: 'что уже даётся' };
    const PT_SUB = { asc: 'каким тебя видят', mc: 'призвание и карьера', dsc: 'кого ты выбираешь', ic: 'корни и дом', node: 'куда расти', snode: 'что уже умеешь' };
    const PT_WHAT = { asc: 'Асцендент это знак, который поднимался на востоке в минуту рождения. Знаки по очереди поднимаются над горизонтом, каждый примерно за два часа, поэтому для карты важно точное время.', mc: 'Середина неба это самая высокая точка карты и начало 10 дома. Она показывает карьеру, цели и то, каким человека видят в обществе.', dsc: 'Десцендент это точка напротив Асцендента и начало 7 дома. Она показывает, какие люди притягивают и какой партнёр дополняет.', ic: 'Глубина неба это самая нижняя точка карты и начало 4 дома. Она про дом, семью, корни и место, где восстанавливаются силы.', node: 'Лунные узлы это точки, где путь Луны пересекает путь Солнца. Северный узел показывает, что стоит развивать: это непривычно, но именно туда ведёт жизнь.', snode: 'Южный узел стоит напротив Северного. Он показывает то, что даётся легко с рождения: это опора, но если в ней застрять, развитие останавливается.' };
    const PT_GLYPH = { asc: 'M3 16h18M12 16V6M8 10l4-4 4 4', mc: 'M12 20V4M7 9l5-5 5 5M5 20h14', dsc: 'M3 8h18M12 8v10M8 14l4 4 4-4', ic: 'M12 4v16M7 15l5 5 5-5M5 4h14', node: 'M4 17a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M14 17a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M7 14v-2a5 5 0 0 1 10 0v2', snode: 'M4 7a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M14 7a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M7 10v2a5 5 0 0 0 10 0v-2' };
    const NODE_LON = { me: 334.35, dariya: 229.26, nika: 202.1, mark: 266.73, olya: 225.93 };
    const ME_CARD = {
      sun: ['Солнце: твоя суть', 'Солнце в Рыбах, на 16°, в 4 доме. Ты живёшь чувствами и легко ставишь себя на место другого. Тебе важно, чтобы дома было тепло.', 'Выбирай дела, где нужна чуткость: люди, творчество, помощь. Там ты не выгораешь.'],
      moon: ['Луна: что нужно для покоя', 'Луна в Рыбах, рядом с твоим Солнцем. Покой для тебя это тишина, дом и один близкий человек рядом. Шум выматывает тебя быстрее, чем других.', 'Устрой дома место, где можно побыть одному. Это не каприз, а зарядка.'],
      mercury: ['Меркурий: как ты думаешь', 'Меркурий в Водолее, в 3 доме общения. Ты думаешь нестандартно и быстро схватываешь новое. Лучше всего тебе даются идеи, которые другим ещё не пришли в голову.', 'Записывай идеи сразу: лучшие приходят внезапно. Важное обсуждай текстом, так тебя поймут точнее.'],
      venus: ['Венера: как ты любишь', 'Венера в Рыбах, в 4 доме. Ты любишь тихо и преданно, душевная близость тебе важнее красивых жестов. Радость приносят уютный дом и музыка.', 'Говори о чувствах простыми словами, не жди повода. Красивые вещи дома правда поднимают тебе настроение.'],
      mars: ['Марс: твоя энергия', 'Марс в Тельце, в 7 доме партнёрства. Ты действуешь не спеша, но упорно, и сил прибавляется, когда рядом надёжный человек. Если на тебя давить, ты упираешься.', 'Ставь цели вдвоём: с партнёром или командой ты двигаешься быстрее. Спорт лучше спокойный и регулярный: плавание, ходьба, зал.'],
      jupiter: ['Юпитер: где твоя удача', 'Юпитер в Тельце, в 7 доме, рядом с Марсом. Удача приходит к тебе через людей: партнёров, договоры, брак. Вдвоём у тебя получается больше и выгоднее.', 'Не бойся предлагать сотрудничество и просить о помощи. Самые выгодные шансы приходят через договоры и знакомства.'],
      saturn: ['Сатурн: где нужна выдержка', 'Сатурн в Козероге, во 2 доме денег. Деньги приходят через терпение и труд, без лёгких подарков. Зато заработанное ты умеешь сохранить.', 'Откладывай понемногу, но постоянно. Сатурн награждает за долгий путь, а не за рывок.'],
      uranus: ['Уран: где ждать перемен', 'Уран в Козероге у всего поколения конца 80-х, а лично у тебя он во 2 доме, доме денег. Доход может меняться резко, и выигрывают новые, необычные способы заработка.', 'Держи запасной источник дохода и пробуй новое в работе: перемены легче, когда ты выбираешь их сам.'],
      neptune: ['Нептун: где твои мечты', 'Нептун в Козероге, тоже планета поколения. У тебя он во 2 доме вместе с Сатурном: деньги и мечты связаны. Хорошо зарабатывать на творчестве и помощи людям.', 'Денежные договоры подписывай только после проверки. Мечту о своём деле воплощай маленькими шагами.'],
      pluto: ['Плутон: твоя скрытая сила', 'Плутон в Скорпионе, в 1 доме, рядом с Асцендентом. В тебе больше силы, чем видно снаружи. Ты умеешь начинать заново после трудных периодов, и люди это чувствуют.', 'Не держись за то, что отжило: после отпускания у тебя всегда приходит сила.'],
      asc: ['Асцендент: каким тебя видят', 'Когда ты родился, в 23:15, над горизонтом поднимался Скорпион. Часом раньше там был бы уже другой знак. Со Скорпионом ты кажешься серьёзным и закрытым, а люди не сразу понимают, какой ты тёплый.', 'Хочешь, чтобы к тебе тянулись быстрее: улыбайся первым и говори о себе чуть больше.'],
      mc: ['Середина неба: твоё призвание', 'У тебя она во Льве, на 24°. Тебе подходит работа, где тебя видно: вести людей, выступать, создавать своё. Признание для тебя не тщеславие, а топливо.', 'Не прячься за чужими спинами. Проекты, где ты на виду, приносят тебе больше всего.'],
      dsc: ['Десцендент: кого ты выбираешь', 'У тебя он в Тельце. Тебя тянет к спокойным и надёжным людям, рядом с которыми можно расслабиться. Такой человек уравновешивает твою скорпионью глубину.', 'Ищи не яркость, а надёжность. С человеком, который держит слово, тебе спокойно и легко.'],
      ic: ['Глубина неба: твои корни', 'У тебя она в Водолее. Дом для тебя место свободы: важно, чтобы там тебя принимали любым и не контролировали.', 'Делай дом своим, а не правильным. Необычный уютный дом подходит тебе больше классического.'],
      node: ['Северный узел: куда расти', 'У тебя он в Рыбах, в 4 доме. Твой рост в доверии чувствам, дому и близким. Чем больше ты позволяешь себе мягкости, тем легче всё складывается.', 'Когда сомневаешься, выбирай то, что ближе сердцу и семье, а не то, что правильнее по плану.'],
      snode: ['Южный узел: что ты уже умеешь', 'У тебя он в Деве, в 10 доме. Ты уже умеешь работать точно и отвечать за результат. Это сила, но не цель: не уходи с головой в контроль и работу.', 'Используй точность как инструмент, а не как смысл. Оставляй время на чувства и отдых.'],
    };
    const HOUSE_T = ['Ты и как тебя видят', 'Деньги и ценности', 'Общение и учёба', 'Дом и семья', 'Любовь и радость', 'Работа и здоровье', 'Партнёрство и брак', 'Общие деньги и перемены', 'Смысл и дальние дороги', 'Карьера и репутация', 'Друзья и планы', 'Отдых и тайное'];
    const HOUSE_WHAT = ['Первый дом начинается с Асцендента. Он про внешность, первое впечатление и то, как человек начинает новое.', 'Про деньги, вещи и самооценку: на что человек опирается и как зарабатывает.', 'Про разговоры, учёбу, переписку, поездки по городу, братьев и сестёр.', 'Начинается с Глубины неба. Про дом, семью, корни и место, где спокойно.', 'Про любовь, свидания, детей, творчество и хобби: всё, что делается для удовольствия.', 'Про будни: работу, режим, здоровье, привычки и домашних животных.', 'Начинается с Десцендента. Про брак, близкого партнёра, договоры и открытых соперников.', 'Про общие деньги, кредиты, наследство, близость и сильные перемены.', 'Про путешествия, учёбу, веру, всё иностранное и взгляд на мир.', 'Начинается с Середины неба. Про карьеру, статус, репутацию и цели в жизни.', 'Про друзей, сообщества, единомышленников и мечты о будущем.', 'Про отдых, одиночество, интуицию, сны и то, что скрыто даже от себя.'];
    const HOUSE_TIP = ['Обращай внимание, какое впечатление производишь: его можно менять осознанно.', 'Деньги приходят легче, когда работа совпадает с тем, что ты правда ценишь.', 'Пиши и говори: этот дом раскрывается в общении, на курсах и в коротких поездках.', 'Вкладывайся в дом: уют и свои люди дают силы на всё остальное.', 'Оставляй в неделе время просто для радости: без него гаснет вдохновение.', 'Маленькие привычки здесь решают больше, чем рывки: сон, еда, порядок.', 'Выбирай партнёров, с которыми вы дополняете друг друга, а не похожи во всём.', 'Договаривайся о деньгах с близкими заранее и письменно, так спокойнее.', 'Когда тесно в рутине, поезжай или учись новому: этот дом так и работает.', 'Ставь долгие цели: этот дом раскрывается с годами.', 'Ищи своих людей: в команде планы сбываются быстрее.', 'Давай себе время побыть одному: так этот дом восстанавливает силы.'];
    const ASP_WHAT = ['Планеты стоят рядом, в одном месте неба. Их силы сливаются: работают вместе и усиливают друг друга.', 'Угол 60°. Лёгкая связь: возможность, которая сработает, если ею воспользоваться.', 'Угол 90°. Напряжение между двумя частями характера. Оно мешает, пока его не направишь в дело.', 'Угол 120°. Самая гармоничная связь: природный талант, который даётся легко.', 'Угол 180°. Планеты смотрят друг на друга с разных сторон неба. Нужно искать баланс, а не выбирать одно.'];
    const ASP_TIP = ['Смотри, какие планеты слились: эти темы у тебя всегда идут вместе.', 'Секстили (лёгкая связь, 60°) сами не включаются. Сделай первый шаг, и возможность сработает.', 'Квадраты (напряжённая связь, 90°) дают энергию. Когда злишься или споришь, направь это в дело, а не в ссору.', 'Трины (гармоничная связь, 120°) легко не замечать, потому что всё получается само. Развивай эти таланты осознанно.', 'В оппозициях (планеты напротив друг друга, 180°) помогает договариваться с собой: немного одного, немного другого.'];
    const PL_INS = { sun: 'Солнцем', moon: 'Луной', mercury: 'Меркурием', venus: 'Венерой', mars: 'Марсом', jupiter: 'Юпитером', saturn: 'Сатурном', uranus: 'Ураном', neptune: 'Нептуном', pluto: 'Плутоном' };
    const ASP_DEG = [0, 60, 90, 120, 180], ASP_ORB = [8, 6, 7, 7, 8], ASP_NAME = ['соединение', 'секстиль', 'квадрат', 'трин', 'оппозиция'];
    const signOf = (lon) => Math.floor((((lon % 360) + 360) % 360) / 30);
    const houseOf = (pw, lon) => { const C = pw.cusps; for (let i = 0; i < 12; i++) { const span = ((C[(i + 1) % 12] - C[i]) % 360 + 360) % 360; if ((((lon - C[i]) % 360) + 360) % 360 < span) return i + 1; } return 1; };
    const listRu = (arr) => (arr.length < 2 ? (arr[0] || '') : arr.slice(0, -1).join(', ') + ' и ' + arr[arr.length - 1]);
    const aspList = (pw) => { const N0 = pw.nat, out = []; for (let i = 0; i < N0.length; i++) for (let j = i + 1; j < N0.length; j++) { let d = Math.abs(N0[i][1] - N0[j][1]); if (d > 180) d = 360 - d; ASP_DEG.forEach((a, ai) => { const o = Math.abs(d - a); if (o <= ASP_ORB[ai]) out.push({ o, ai, pair: N0[i][2] + ' с ' + (PL_INS[N0[j][0]] || N0[j][2]) }); }); } return out.sort((a, b) => a.o - b.o); };
    const chartCard = (kind, key, pwKey) => {
      const pw = WHO[pwKey] || WHO.me, me0 = !pw.other, guide = s.screen === 'guide';
      const P0 = pw.sex === 'f' ? { she: 'она', She: 'Она', acc: 'её', gen: 'её', ngen: 'неё', dat: 'ей', Dat: 'Ей', kdat: 'к ней', ins: 'ней', pre: 'ней', a: 'а', sya: 'ась' } : { she: 'он', She: 'Он', acc: 'его', gen: 'его', ngen: 'него', dat: 'ему', Dat: 'Ему', kdat: 'к нему', ins: 'ним', pre: 'нём', a: '', sya: 'ся' };
      const whoL = me0 ? 'У тебя' : 'У ' + pw.gen, tipL = me0 ? 'Что делать' : 'Как это учитывать', whose = me0 ? 'у тебя' : 'у ' + pw.gen;
      if (kind === 'planet' && PL_WHAT[key]) {
        const row = pw.nat.filter((x) => x[0] === key)[0]; if (!row) return null;
        const si0 = Math.max(0, SIGNS.ru.indexOf(row[3])), h0 = parseInt(row[5], 10) || 1, adv = SIGN_ADV[si0], hs = '«' + HOUSES[h0 - 1] + '»';
        const gener = key === 'uranus' || key === 'neptune' || key === 'pluto';
        const lines3 = { sun: P0.She + ' проявляет себя ' + adv + '. Это главная черта, по ней ' + P0.acc + ' и узнают.', moon: 'Чувствует ' + P0.she + ' ' + adv + '. Так же ' + P0.she + ' и успокаивается.', mercury: 'Думает и говорит ' + P0.she + ' ' + adv + '.', venus: 'Любит ' + P0.she + ' ' + adv + '.', mars: 'Действует ' + P0.she + ' ' + adv + ', так же и спорит.', jupiter: 'Удача приходит ' + P0.kdat + ', когда ' + P0.she + ' живёт ' + adv + '.', saturn: 'Сатурн учит ' + P0.acc + ' делать важное ' + adv + ', даже если сначала не получается.' };
        const tips3 = { sun: 'Замечай и хвали в ' + P0.pre + ' именно это: так ' + P0.she + ' чувствует, что ' + P0.acc + ' видят.', moon: 'Когда ' + P0.she + ' расстроен' + P0.a + ', сначала покажи, что ты рядом, и только потом решай вопрос.', mercury: 'Говори с ' + P0.ins + ' в ' + P0.gen + ' темпе: так вы быстрее поймёте друг друга.', venus: 'Подарки и знаки внимания выбирай под ' + P0.gen + ' вкус: ' + P0.dat + ' важно попадание, а не цена.', mars: 'Не дави, если ' + P0.she + ' уже решил' + P0.a + ': договориться проще, когда ' + P0.she + ' сам' + P0.a + ' выбирает темп.', jupiter: 'Поддерживай ' + P0.acc + ' в том, что расширяет горизонты: учёба, поездки, новые люди.', saturn: 'Не торопи ' + P0.acc + ' там, где ' + P0.she + ' осторожничает: в этой теме ' + P0.dat + ' нужно время.', uranus: 'В теме ' + hs + ' ' + P0.dat + ' нужна свобода. Не загоняй ' + P0.acc + ' там в рамки.', neptune: 'В теме ' + hs + ' ' + P0.she + ' легко идеализирует. Помогай ' + P0.dat + ' смотреть на факты, но мягко.', pluto: 'В теме ' + hs + ' ' + P0.acc + ' ждут сильные перемены. Поддерживай, а не удерживай.' };
        const realPoint = this.props.explainPoint ? this.props.explainPoint(s.chartOf || 'me', key) : null;
        const mine = realPoint || ((me0 && !REAL) ? ME_CARD[key][1] : row[2] + ' ' + SIGNS_IN[si0] + ', в ' + h0 + ' доме: ' + HOUSES[h0 - 1] + '. ' + (gener ? 'Это планета поколения: у всех, кто родился в те годы, этот знак тот же. Лично для ' + P0.ngen + ' важнее дом, он показывает, где это проявляется.' : lines3[key]));
        return { sticker: PL[key], over: guide ? 'Справочник · планета' : row[2] + ' ' + SIGNS_IN[si0] + ' · ' + row[5], title: me0 ? ME_CARD[key][0] : row[2] + ': ' + PL_TITLE[key], steps: [['Что это', PL_WHAT[key]], [whoL, mine], [tipL, me0 ? ME_CARD[key][2] : tips3[key]]] };
      }
      if (kind === 'planet' && PT_NAME[key]) {
        const base0 = { asc: pw.asc, mc: pw.cusps[9], dsc: pw.asc + 180, ic: pw.cusps[9] + 180, node: NODE_LON[pwKey] || NODE_LON.me, snode: (NODE_LON[pwKey] || NODE_LON.me) + 180 }[key];
        const sg = signOf(base0), dg = Math.floor((((base0 % 30) + 30) % 30)), h0 = key === 'asc' ? 1 : key === 'mc' ? 10 : key === 'dsc' ? 7 : key === 'ic' ? 4 : houseOf(pw, base0);
        const nodeKey = key === 'node' || key === 'snode';
        const other = { asc: ['Когда ' + P0.she + ' родил' + P0.sya + ', над горизонтом поднимался ' + SIGNS.ru[sg] + '. С первого взгляда ' + P0.she + ' кажется человеком ' + ASC_LOOK[sg] + '.', 'Первое впечатление о ' + P0.pre + ' бывает обманчивым: узнай ' + P0.acc + ' ближе, прежде чем делать выводы.'], mc: ['Середина неба у ' + pw.gen + ' ' + SIGNS_IN[sg] + '. Лучше всего ' + P0.she + ' раскрывается, когда работа это ' + MC_WORK[sg] + '.', 'Поддерживай ' + P0.gen + ' планы в работе, даже если они кажутся смелыми.'], dsc: ['Десцендент у ' + pw.gen + ' ' + SIGNS_IN[sg] + '. ' + P0.She + ' тянется ' + DSC_PEOPLE[sg] + '.', 'Хочешь быть ' + P0.dat + ' ближе: покажи в себе эти черты.'], ic: ['Глубина неба у ' + pw.gen + ' ' + SIGNS_IN[sg] + '. ' + P0.Dat + ' спокойно, когда дома ' + IC_HOME[sg] + '.', 'Хочешь порадовать ' + P0.acc + ': помоги, чтобы дома было именно так.'], node: ['Северный узел у ' + pw.gen + ' ' + SIGNS_IN[sg] + ', в ' + h0 + ' доме. Расти ' + P0.dat + ' стоит через тему «' + HOUSES[h0 - 1] + '».', 'Поддерживай ' + P0.acc + ' в этой теме, даже если ' + P0.dat + ' там пока непривычно.'], snode: ['Южный узел у ' + pw.gen + ' ' + SIGNS_IN[sg] + ', в ' + h0 + ' доме. Тема «' + HOUSES[h0 - 1] + '» даётся ' + P0.dat + ' легко с рождения.', 'Не держи ' + P0.acc + ' только там, где ' + P0.dat + ' привычно: новое ' + P0.dat + ' полезнее.'] }[key];
        const icon0 = key === 'asc' || key === 'mc' || key === 'dsc' || key === 'ic' ? null : PT_GLYPH[key];
        return { sticker: icon0 ? '' : SYM[sg], icon: !!icon0, iconPath: icon0 || '', over: guide ? 'Справочник · точка' : PT_NAME[key] + ' ' + SIGNS_IN[sg] + ' · ' + dg + '°' + (nodeKey ? ' · ' + h0 + ' дом' : ''), title: me0 ? ME_CARD[key][0] : PT_NAME[key] + ': ' + PT_TITLE[key], steps: [['Что это', PT_WHAT[key]], [whoL, me0 ? ME_CARD[key][1] : other[0]], [tipL, me0 ? ME_CARD[key][2] : other[1]]] };
      }
      if (kind === 'house') {
        const n = key, cs = signOf(pw.cusps[n - 1]);
        const inH = pw.nat.filter((x) => parseInt(x[5], 10) === n).map((x) => x[2]);
        const plTxt = inH.length ? 'Здесь ' + listRu(inH) + '. ' + (inH.length >= 3 ? (me0 ? 'Это одна из главных тем твоей жизни.' : 'Это одна из главных тем ' + P0.gen + ' жизни.') : 'Планеты делают эту тему заметной.') : 'Планет здесь нет: тема идёт ровнее, а её стиль задаёт знак.';
        const mine = n + ' дом ' + whose + ' начинается ' + SIGNS_IN[cs] + '. ' + plTxt + ' ' + (me0 ? 'В этой сфере ты действуешь ' : 'В этой сфере ' + P0.she + ' действует ') + SIGN_ADV[cs] + '.';
        return { bigD: String(n), bigM: 'дом', over: guide ? 'Справочник · дом' : 'Дом · начинается ' + SIGNS_IN[cs], title: HOUSE_T[n - 1], steps: me0 ? [['Что это', HOUSE_WHAT[n - 1]], [whoL, mine], ['Что делать', HOUSE_TIP[n - 1]]] : [['Что это', HOUSE_WHAT[n - 1]], [whoL, mine]] };
      }
      if (kind === 'sign') {
        const i0 = key, inS = pw.nat.filter((x) => x[3] === SIGNS.ru[i0]).map((x) => x[2]), h0 = houseOf(pw, i0 * 30 + 15);
        const extra = (signOf(pw.asc) === i0 ? (me0 ? ' Это твой Асцендент.' : ' Это ' + P0.gen + ' Асцендент.') : '') + (signOf(pw.cusps[9]) === i0 ? ' Здесь же Середина неба.' : '');
        const mine = (inS.length ? SIGNS.ru[i0] + ' ' + whose + ([2, 6, 11].indexOf(i0) >= 0 ? ' приходятся на ' : ' приходится на ') + h0 + ' дом. В этом знаке ' + listRu(inS) + '.' : 'Планет ' + SIGNS_IN[i0] + ' ' + whose + ' нет. Знак окрашивает ' + h0 + ' дом: ' + HOUSES[h0 - 1] + '.') + extra;
        return { sticker: SYM[i0], over: guide ? 'Справочник · знак' : 'Знак · ' + RANGES[i0], title: SIGNS.ru[i0], steps: me0 ? [['Что это', SIGN_ABOUT[i0]], [whoL, mine], ['Что делать', SIGN_TIP[i0]]] : [['Что это', SIGN_ABOUT[i0]], [whoL, mine]] };
      }
      if (kind === 'asp') {
        const mineA = aspList(pw).filter((x) => x.ai === key).map((x) => x.pair + ' (' + Math.round(x.o) + '°)');
        return { icon: true, iconPath: ASP[key][2], over: 'Справочник · аспект', title: ASP[key][0], steps: [['Что это', ASP_WHAT[key]], [whoL, mineA.length ? mineA.join(', ') + '.' : 'Таких аспектов в карте нет, и это нормально.'], ['Что делать', ASP_TIP[key]]] };
      }
      if (kind === 'aspects') {
        return { icon: true, iconPath: ic.wheel, over: me0 ? 'Твоя карта · центр круга' : 'Карта ' + pw.gen + ' · центр круга', title: 'Аспекты: как планеты ладят', text: 'Линии в центре это углы между планетами. Синие и зелёные помогают, оранжевые и красные дают напряжение, которое толкает вперёд. Самые точные в карте:', rows: aspList(pw).slice(0, 6).map((x, i) => ({ k: x.pair, v: ASP_NAME[x.ai] + ' · ' + Math.round(x.o) + '°', vc: c.label, border: i ? '1px solid ' + c.sep : '0' })), more: ['Что значат аспекты', () => this.setState({ popup: null, screen: 'guide', guideTab: 'aspects' })] };
      }
      return null;
    };
    // reference guide
    const HOUSES = ['ты и как тебя видят', 'деньги и ценности', 'общение и учёба', 'дом и семья', 'любовь, дети, творчество', 'работа и здоровье', 'партнёрство и брак', 'общие деньги и перемены', 'путешествия и смысл', 'карьера и репутация', 'друзья и планы', 'отдых и тайное'];
    const PLG = [['sun', 'Солнце', 'суть, воля, ради чего ты живёшь', 'Делай то, что даёт чувство «это моё»: там силы не кончаются.'], ['moon', 'Луна', 'чувства, покой, что нужно для уюта', 'Береги свой ритм: сон, еда и тишина важнее, чем кажется.'], ['mercury', 'Меркурий', 'мысли, речь, переписки', 'Важное обсуждай так, как тебе удобнее: голосом или текстом.'], ['venus', 'Венера', 'любовь, вкус, деньги на радости', 'Окружай себя красивым: это прямо влияет на настроение.'], ['mars', 'Марс', 'энергия, смелость, как ты споришь', 'Давай энергии выход: спорт или дело, где видно результат.'], ['jupiter', 'Юпитер', 'рост, удача, щедрость', 'Учись и путешествуй: так Юпитер приносит возможности.'], ['saturn', 'Сатурн', 'опыт, границы, ответственность', 'Медленно и честно: Сатурн награждает за постоянство.'], ['uranus', 'Уран', 'перемены, свобода, неожиданности', 'Оставляй в жизни место для нового, иначе перемены придут сами.'], ['neptune', 'Нептун', 'мечты, интуиция, вдохновение', 'Записывай идеи и сны: в них бывают подсказки.'], ['pluto', 'Плутон', 'глубина, кризисы, перерождение', 'Не держись за то, что отжило: после отпускания приходит сила.']];
    const ASP = [['Соединение', '0°: две силы работают вместе', 'M5 14a5 5 0 1 0 10 0a5 5 0 1 0 -10 0M13.5 10.5L19 5'], ['Секстиль', '60°: лёгкая возможность, если её взять', 'M12 4v16M5 8l14 8M5 16l14-8'], ['Квадрат', '90°: напряжение, которое толкает вперёд', 'M6 6h12v12H6z'], ['Трин', '120°: природный талант, даётся легко', 'M12 5l8 14H4z'], ['Оппозиция', '180°: баланс двух сторон жизни', 'M3.5 18a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M14.5 6a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M8.5 15.5l7-7']];
    const ELN = ['огонь', 'земля', 'воздух', 'вода'];
    const gRow = (o) => Object.assign({ hasImg: false, img: '', hasNum: false, num: '', hasGlyph: false, glyph: '', chev: false, open: () => null, border: '0' }, o);
    const guideRows = s.guideTab === 'signs' ? SIGNS.ru.map((n0, i) => gRow({ hasImg: true, img: SYM[i], title: n0, sub: RANGES[i] + ' · ' + ELN[i % 4], chev: true, open: () => this.setState({ popup: 'sign_' + i }) })) : s.guideTab === 'houses' ? HOUSES.map((h, i) => gRow({ hasNum: true, num: String(i + 1), title: (i + 1) + ' дом', sub: h, chev: true, open: () => this.setState({ popup: 'house_' + (i + 1) }) })) : s.guideTab === 'aspects' ? ASP.map((a, i) => gRow({ hasGlyph: true, glyph: a[2], title: a[0], sub: a[1], chev: true, open: () => this.setState({ popup: 'asp_' + i }) })) : s.guideTab === 'points' ? ['asc', 'mc', 'dsc', 'ic', 'node', 'snode'].map((k0) => { const lon0 = { asc: WHO.me.asc, mc: WHO.me.cusps[9], dsc: WHO.me.asc + 180, ic: WHO.me.cusps[9] + 180, node: NODE_LON.me, snode: NODE_LON.me + 180 }[k0]; return gRow({ hasGlyph: true, glyph: PT_GLYPH[k0], title: PT_NAME[k0], sub: PT_SUB[k0] + ' · у тебя ' + SIGNS.ru[signOf(lon0)], chev: true, open: () => this.setState({ popup: 'planet_' + k0 }) }); }) : PLG.map((p0) => gRow({ hasImg: true, img: PL[p0[0]], title: p0[1], sub: p0[2], chev: true, open: () => this.setState({ popup: 'guideItem', guideItem: p0[0] }) }));
    const guideV = { tabs: [['planets', 'Планеты'], ['signs', 'Знаки'], ['houses', 'Дома'], ['aspects', 'Аспекты'], ['points', 'Точки']].map(([k0, l0]) => ({ label: l0, bg: s.guideTab === k0 ? c.accent : c.paper, fg: s.guideTab === k0 ? '#ffffff' : c.label, pick: () => this.setState({ guideTab: k0 }) })), rows: guideRows.map((x, i) => Object.assign(x, { border: i ? '1px solid ' + c.sep : '0' })) };
    // year ahead
    const YEAR = [['Декабрь 2026', 'Время подвести тёплые итоги года', '13 декабря Юпитер на вершине твоей карты притормаживает темп: самое время спокойно выдохнуть, подвести итоги и оставить большие старты на весну.', 'calm'], ['Январь 2027', 'Спокойно завершать начатое', 'С 10 января ретроградный Марс: шумные споры и ремонт лучше отложить, зато всё, что ты начал раньше, доводится до ума удивительно легко.', 'hard'], ['Февраль 2027', 'Решения про дом и семью', '6 февраля затмение в твоём четвёртом доме, он про дом и семью. С 9-го снова ретроградный Меркурий в твоём знаке: не торопись с важными решениями.', 'hard'], ['Март 2027', 'Тебя легко любить', 'С 26 марта Венера в Рыбах, в твоём знаке. Время для свиданий, красоты и приятных покупок для себя.', 'good'], ['Апрель 2027', 'Попутный ветер и рост', '13 апреля Юпитер на вершине карты выходит из ретрограда и набирает силу: планы сдвигаются с места, отличное время заявить о себе.', 'good'], ['Май 2027', 'Лучший период для пары', 'С 15 мая Венера в твоём седьмом доме, он про пару и близких: прекрасное время для любви, договорённостей и общих планов.', 'good'], ['Июнь 2027', 'Дорогу планируй с запасом', 'С 10 июня ретроградный Меркурий: билеты, документы и переписки проверяй дважды.', 'mix'], ['Июль 2027', 'Время похвалить себя за год', '26 июля Юпитер завершает долгий путь по вершине твоей карты: оглянись назад и по-настоящему порадуйся всему, чего ты добился.', 'calm'], ['Август 2027', 'Яркий поворот в судьбе', '2 августа полное солнечное затмение на вершине твоей карты: может открыться совершенно новая и очень интересная роль.', 'good'], ['Сентябрь 2027', 'Тихий месяц для души', 'Без резких встрясок: время для отдыха, заботы о здоровье и душевного покоя.', 'calm'], ['Октябрь 2027', 'Перечитывай важное', 'С 7 октября ретроградный Меркурий: перепроверяй планы, даты и важные сообщения.', 'mix'], ['Ноябрь 2027', 'Тёплый финал года', 'Хороший месяц для близких, спокойных покупок и подведения итогов года без спешки.', 'good']];
    const YT = dark ? {
      good: ['Удачный месяц', 'rgba(31, 168, 102, 0.18)', '#5EE2A0'],
      hard: ['Потише и бережнее', 'rgba(242, 125, 59, 0.18)', '#FFA877'],
      mix: ['Контрастный месяц', 'rgba(229, 154, 26, 0.18)', '#FCD34D'],
      calm: ['Спокойный месяц', 'rgba(139, 130, 255, 0.18)', '#C5BCFF'],
    } : {
      good: ['Удачный месяц', '#E2F6EC', '#147E4B'],
      hard: ['Потише и бережнее', '#FDECE3', '#C2531C'],
      mix: ['Контрастный месяц', 'rgba(229, 154, 26, 0.15)', '#A16207'],
      calm: ['Спокойный месяц', '#EEECFE', '#4D40C9'],
    };
    const yearOpen = REAL ? (acc === 'plus' || !!REAL.yearAhead) : (s.yearOwned || plusOn);
    const yearSource = REAL ? REAL.year : this.props.localYear;
    const yearData = scr === 'year' && s.calendarYear && yearSource?.forCalendarYear
      ? yearSource.forCalendarYear(s.calendarYear) : yearSource;
    const yearPending = (REAL || this.props.localCalendar) && !yearData;
    const yearRawRows = yearData ? yearData.rows : yearPending ? [] : YEAR;
    const yearFirstM = String((yearRawRows[0] && yearRawRows[0][0]) || 'Январь 2027');
    const yearLastM = String((yearRawRows[yearRawRows.length - 1] && yearRawRows[yearRawRows.length - 1][0]) || 'декабрь 2027');
    const yearRangeLabel = yearFirstM + ' - ' + yearLastM.charAt(0).toLowerCase() + yearLastM.slice(1);
    const yearNumMatch = (yearFirstM.match(/\b(20\d{2})\b/) || yearLastM.match(/\b(20\d{2})\b/));
    const yearHeadlineNum = s.calendarYear || (yearNumMatch ? Number(yearNumMatch[1]) : 2027);
    const capFirst = (str) => {
      const s0 = String(str || '').trim();
      return s0 ? s0.charAt(0).toUpperCase() + s0.slice(1) : '';
    };
    const parseYearText = (rawText, monthLabel) => {
      const text = String(rawText || '').trim();
      const paras = text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
      let summary = '';
      let why = '';
      let action = '';
      let datesRaw = '';
      paras.forEach((p) => {
        if (/^Что влияет/i.test(p)) why = capFirst(p.replace(/^Что влияет[^:]*:\s*/i, ''));
        else if (/^Что лучше делать/i.test(p)) action = capFirst(p.replace(/^Что лучше делать[^:]*:\s*/i, ''));
        else if (/^(?:Опорные даты|Важные дни)/i.test(p)) datesRaw = p.replace(/^(?:Опорные даты|Важные дни)[^:]*:\s*/i, '').trim();
        else summary = summary ? (summary + '\n\n' + p) : p;
      });
      if (!summary) summary = text;
      const mShort = String(monthLabel || '').slice(0, 3);
      const dates = datesRaw
        ? datesRaw.replace(/\.$/, '').split(/[,;]+/).map((d) => d.trim()).filter(Boolean).slice(0, 6)
        : [];
      return { summary: capFirst(summary), why, action, dates, hasWhy: !!why, hasAction: !!action, hasDates: dates.length > 0, mShort };
    };
    const YEAR_DIAL_TONE = {
      good: { hex: '#1FA866', rgb: '31, 168, 102' },
      hard: { hex: '#F27D3B', rgb: '242, 125, 59' },
      caution: { hex: '#F27D3B', rgb: '242, 125, 59' },
      mix: { hex: '#E59A1A', rgb: '229, 154, 26' },
      calm: { hex: '#635BFF', rgb: '99, 91, 255' },
    };
    const YEAR_DOT = { good: '#1FA866', hard: '#F27D3B', mix: '#E59A1A', calm: '#635BFF' };
    const YEAR_BAR = { good: '#22C55E', hard: '#F97316', mix: '#EAB308', calm: '#6366F1' };
    const MONTH_CAL_NUM = [
      ['янв', '01'], ['фев', '02'], ['мар', '03'], ['апр', '04'],
      ['май', '05'], ['мая', '05'], ['июн', '06'], ['июл', '07'],
      ['авг', '08'], ['сен', '09'], ['окт', '10'], ['ноя', '11'], ['дек', '12'],
    ];
    const monthNumOf = (label, idx) => {
      const low = String(label || '').toLowerCase();
      const hit = MONTH_CAL_NUM.find(([pre]) => low.startsWith(pre));
      return hit ? hit[1] : String(idx + 1).padStart(2, '0');
    };
    const parsedYearRows = yearRawRows.map((y, i) => {
      const rawTone = String(y[3] || '');
      const toneKey = YT[rawTone] ? rawTone : (rawTone === 'caution' ? 'hard' : 'calm');
      const toneDef = YEAR_DIAL_TONE[toneKey] || YEAR_DIAL_TONE.calm;
      const p = parseYearText(y[2], y[0]);
      const monthOnly = String(y[0] || '').replace(/\s+\d{4}$/, '');
      return {
        idx: i,
        num: monthNumOf(monthOnly, i),
        month: y[0],
        monthOnly,
        monthShort: monthOnly.slice(0, 3),
        monthLetter: monthOnly.slice(0, 1).toUpperCase(),
        tone: toneKey,
        hex: toneDef.hex,
        rgb: toneDef.rgb,
        title: y[1],
        text: y[2],
        summary: p.summary,
        why: p.why,
        action: p.action,
        dates: p.dates,
        hasWhy: p.hasWhy,
        hasAction: p.hasAction,
        hasDates: p.hasDates,
        hasAstroDetails: p.hasWhy || p.hasDates,
        tag: YT[toneKey][0],
        tagBg: YT[toneKey][1],
        tagFg: YT[toneKey][2],
        dot: YEAR_DOT[toneKey] || '#635BFF',
        barColor: YEAR_BAR[toneKey] || '#6366F1',
        border: i ? '1px solid ' + c.sep : '0',
        pickMonth: () => this.setState({ yearMonthIdx: i, yearWhyOpen: false }),
        askAstro: () => this.openAstroChat(
          'Расскажи подробнее про ' + y[0] + ' («' + y[1] + '»): как лучше провести этот месяц и на что обратить внимание?',
          { kind: 'year', title: y[0] + ' · ' + y[1], details: y[2] }
        ),
      };
    });
    const visibleYearRows = yearOpen ? parsedYearRows : parsedYearRows.slice(0, s.seasonOwned ? 3 : 2);
    const activeMonthIdx = Math.max(0, Math.min(Math.max(0, visibleYearRows.length - 1), Number(s.yearMonthIdx) || 0));
    const activeMonth = visibleYearRows[activeMonthIdx] || parsedYearRows[0] || {
      idx: 0, num: '01', month: '', monthOnly: '', monthShort: '', tone: 'calm', hex: '#635BFF', rgb: '99, 91, 255', title: '', summary: '', why: '', action: '', dates: [],
      hasWhy: false, hasAction: false, hasDates: false, hasAstroDetails: false, tag: '', tagBg: c.fill, tagFg: c.label2, dot: '#635BFF', barColor: '#6366F1', askAstro: () => {},
    };
    const YEAR_DIAL_ITEM_W = 88;
    if (!this._yearDial) {
      const st = {
        shell: null,
        rail: null,
        down: false,
        dragging: false,
        moved: false,
        pid: null,
        startX: 0,
        startY: 0,
        startIdx: 0,
        liveIdx: 0,
        count: 12,
        dragCenter: null,
        lockedAxis: '',
        suppressClickUntil: 0,
      };
      this._yearDial = st;
      const applyDrag = (clientX, clientY, pointerId) => {
        const rawDx = clientX - st.startX;
        const rawDy = clientY - st.startY;
        if (!st.lockedAxis) {
          if (Math.abs(rawDx) < 6 && Math.abs(rawDy) < 6) return;
          if (Math.abs(rawDy) > Math.abs(rawDx) * 1.15) {
            st.lockedAxis = 'y';
            st.down = false;
            return;
          }
          st.lockedAxis = 'x';
          st.dragging = true;
          st.moved = true;
          if (pointerId != null) {
            try { if (st.shell && st.shell.setPointerCapture) st.shell.setPointerCapture(pointerId); } catch {}
          }
          if (st.rail && st.rail.classList) st.rail.classList.add('dragging');
        }
        if (st.lockedAxis !== 'x') return;
        const cw = st.shell ? (st.shell.clientWidth || 0) : 0;
        const rw = (st.shell && st.shell.getBoundingClientRect) ? (st.shell.getBoundingClientRect().width || 0) : 0;
        const scale = (cw > 0 && rw > 0) ? (rw / cw) : 1;
        const dx = rawDx / scale;
        const count = Math.max(1, st.count || 1);
        const baseCenter = st.startIdx * YEAR_DIAL_ITEM_W + YEAR_DIAL_ITEM_W / 2;
        const minCenter = YEAR_DIAL_ITEM_W / 2 - 24;
        const maxCenter = (count - 1) * YEAR_DIAL_ITEM_W + YEAR_DIAL_ITEM_W / 2 + 24;
        const clampedCenter = Math.max(minCenter, Math.min(maxCenter, baseCenter - dx));
        st.dragCenter = clampedCenter;
        if (st.rail && st.rail.style) {
          st.rail.style.transform = 'translate3d(calc(50% - ' + clampedCenter.toFixed(1) + 'px), 0, 0)';
        }
        const approx = Math.max(0, Math.min(count - 1, Math.round(st.startIdx - dx / YEAR_DIAL_ITEM_W)));
        if (approx !== st.liveIdx) {
          st.liveIdx = approx;
          this.setState({ yearMonthIdx: approx, yearWhyOpen: false });
        }
      };
      const finishDrag = (pointerId) => {
        if (!st.down && !st.dragging) return;
        if (pointerId !== undefined && st.pid !== null && pointerId !== st.pid) return;
        const wasDragging = st.dragging;
        const finalIdx = Math.max(0, Math.min(Math.max(0, (st.count || 1) - 1), st.liveIdx));
        if (st.pid !== null) {
          try { if (st.shell && st.shell.releasePointerCapture) st.shell.releasePointerCapture(st.pid); } catch {}
        }
        st.down = false;
        st.dragging = false;
        st.pid = null;
        st.dragCenter = null;
        st.lockedAxis = '';
        if (wasDragging) {
          st.suppressClickUntil = Date.now() + 260;
          if (st.rail) {
            if (st.rail.classList) st.rail.classList.remove('dragging');
            if (st.rail.setAttribute) st.rail.setAttribute('data-dragging', 'false');
            if (st.rail.offsetWidth !== undefined) void st.rail.offsetWidth;
            if (st.rail.style) {
              st.rail.style.transform = 'translate3d(calc(50% - ' + (finalIdx * YEAR_DIAL_ITEM_W + YEAR_DIAL_ITEM_W / 2) + 'px), 0, 0)';
            }
          }
          this.setState({ yearMonthIdx: finalIdx, yearWhyOpen: false });
        }
      };
      this._yearDialCtrl = {
        shellRef: (el) => { st.shell = el; },
        railRef: (el) => { st.rail = el; },
        down: (e) => {
          if (!e) return;
          if (e.pointerType === 'mouse' && e.button !== 0) return;
          if (e.currentTarget) st.shell = e.currentTarget;
          st.down = true;
          st.pid = e.pointerId != null ? e.pointerId : null;
          st.startX = e.clientX;
          st.startY = e.clientY;
          st.startIdx = st.liveIdx;
          st.dragging = false;
          st.moved = false;
          st.lockedAxis = '';
          st.dragCenter = null;
        },
        move: (e) => {
          if (!st.down || !e) return;
          if (st.pid !== null && e.pointerId !== undefined && e.pointerId !== st.pid) return;
          applyDrag(e.clientX, e.clientY, e.pointerId);
        },
        up: (e) => {
          finishDrag(e ? e.pointerId : undefined);
        },
      };
    }
    this._yearDial.count = Math.max(1, visibleYearRows.length);
    if (!this._yearDial.dragging) this._yearDial.liveIdx = activeMonthIdx;
    const dialTone = YEAR_DIAL_TONE[activeMonth.tone] || YEAR_DIAL_TONE.calm;
    const dialRgb = dialTone.rgb;
    const dialHex = dialTone.hex;
    const dialGlow = {
      tone: activeMonth.tone || 'calm',
      hex: dialHex,
      rgb: dialRgb,
      shellBg: dark
        ? 'linear-gradient(180deg, rgba(' + dialRgb + ', 0.15) 0%, rgba(19, 22, 34, 0.96) 100%)'
        : 'linear-gradient(180deg, rgba(' + dialRgb + ', 0.12) 0%, rgba(' + dialRgb + ', 0.054) 100%), #F7F8FC',
      shellBorder: '1px solid rgba(' + dialRgb + ', 0.42)',
      shellShadow: dark
        ? '0 14px 36px -14px rgba(' + dialRgb + ', 0.34), inset 0 1px 0 rgba(' + dialRgb + ', 0.25)'
        : '0 12px 30px -12px rgba(' + dialRgb + ', 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.85)',
      auraBg: dark
        ? 'radial-gradient(ellipse 76% 115% at 50% 50%, rgba(' + dialRgb + ', 0.38) 0%, rgba(' + dialRgb + ', 0.15) 52%, transparent 88%)'
        : 'radial-gradient(ellipse 76% 115% at 50% 50%, rgba(' + dialRgb + ', 0.28) 0%, rgba(' + dialRgb + ', 0.12) 52%, transparent 88%)',
      lensBg: dark
        ? 'linear-gradient(180deg, rgba(' + dialRgb + ', 0.18) 0%, rgba(24, 28, 44, 0.84) 100%)'
        : 'linear-gradient(180deg, rgba(255, 255, 255, 0.94) 0%, rgba(' + dialRgb + ', 0.117) 100%)',
      lensBorder: '1.5px solid rgba(' + dialRgb + ', 0.56)',
      lensShadow: dark
        ? '0 10px 28px -6px rgba(' + dialRgb + ', 0.38), inset 0 0 22px rgba(' + dialRgb + ', 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.18)'
        : '0 10px 26px -8px rgba(' + dialRgb + ', 0.38), inset 0 0 18px rgba(' + dialRgb + ', 0.099), inset 0 1px 0 rgba(255, 255, 255, 0.95)',
      ptrBg: dialHex,
      ptrShadow: '0 0 10px rgba(' + dialRgb + ', 0.9), 0 0 18px rgba(' + dialRgb + ', 0.55)',
    };
    const dialTick = dark ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.17)';
    const dialTickMajor = dark ? 'rgba(255,255,255,0.42)' : 'rgba(15,23,42,0.40)';
    const dialOffsetPx = activeMonthIdx * YEAR_DIAL_ITEM_W + YEAR_DIAL_ITEM_W / 2;
    const dialRailCenter = (this._yearDial.dragging && this._yearDial.dragCenter != null)
      ? this._yearDial.dragCenter.toFixed(1)
      : String(dialOffsetPx);
    const dialItems = visibleYearRows.map((r, i) => {
      const dist = Math.abs(i - activeMonthIdx);
      const itemTone = YEAR_DIAL_TONE[r.tone] || YEAR_DIAL_TONE.calm;
      const isActive = dist === 0;
      return {
        idx: i,
        num: r.num,
        month: r.month,
        monthOnly: r.monthOnly,
        short: r.monthShort,
        label: isActive ? (r.monthOnly.length > 7 ? r.monthShort : r.monthOnly) : r.monthShort,
        tone: r.tone,
        hex: itemTone.hex,
        rgb: itemTone.rgb,
        dot: r.dot,
        active: isActive,
        dist,
        tf: isActive ? 'scale(1.06)' : (dist === 1 ? 'scale(0.88)' : 'scale(0.78)'),
        op: isActive ? '1' : (dist === 1 ? '0.58' : '0.30'),
        numFg: isActive ? itemTone.hex : c.label2,
        tickH: isActive ? '11px' : (dist === 1 ? '8px' : '6px'),
        tickBg: isActive ? itemTone.hex : (dist === 1 ? dialTickMajor : dialTick),
        tickShadow: isActive ? ('0 0 10px rgba(' + itemTone.rgb + ', 0.85)') : 'none',
        ariaLabel: r.month || r.monthOnly,
        ariaPressed: isActive ? 'true' : 'false',
        pick: () => {
          if (this._yearDial && Date.now() < this._yearDial.suppressClickUntil) return;
          this.setState({ yearMonthIdx: i, yearWhyOpen: false });
        },
      };
    });
    const bestRaw = yearData ? yearData.best : yearPending ? [] : [['Любовь и встречи', 'март и май'], ['Работа и дела', 'апрель и август'], ['Деньги и удача', 'апрель и май'], ['Лучше не спешить', 'февраль и июнь']];
    const BEST_COLORS = ['#EC4899', '#3B82F6', '#1FA866', '#F27D3B'];
    const BEST_LABEL_MAP = {
      'Любовь': 'Любовь и встречи',
      'Дела': 'Работа и дела',
      'Карьера': 'Работа и дела',
      'Деньги': 'Деньги и удача',
      'Осторожно': 'Лучше не спешить',
    };
    const jumpToBest = (valStr) => {
      const parts = String(valStr || '')
        .toLowerCase()
        .replace(/\b(?:конец|начало)\s+/g, '')
        .split(/(?:\s+и\s+|[,;]+)/)
        .map((p) => p.trim().slice(0, 3))
        .filter(Boolean);
      const matches = parts
        .map((prefix) => visibleYearRows.findIndex((r) => r.month.toLowerCase().startsWith(prefix)))
        .filter((idx) => idx >= 0);
      if (!matches.length) return;
      const nextTarget = matches.length > 1 && matches[0] === activeMonthIdx ? matches[1] : matches[0];
      this.setState({ yearMonthIdx: nextTarget, yearWhyOpen: false });
    };
    const yearOwnerRaw = isMe ? (s.uname || (REAL && REAL.me && REAL.me.name) || 'Михаил') : who.name;
    const yearOwnerGen = (n0 => {
      const nm = String(n0 || '').trim();
      if (!nm || nm === 'Гость') return 'тебя';
      const exact = { 'Павел': 'Павла', 'Лев': 'Льва', 'Любовь': 'Любови', 'Пётр': 'Петра', 'Петр': 'Петра', 'Илья': 'Ильи', 'Никита': 'Никиты', 'Данила': 'Данилы', 'Даниил': 'Даниила', 'Михаил': 'Михаила', 'Игорь': 'Игоря' };
      if (exact[nm]) return exact[nm];
      if (/[ая]$/i.test(nm)) { if (/ия$/i.test(nm)) return nm.slice(0, -1) + 'и'; if (/[гкхжчшщ]а$/i.test(nm)) return nm.slice(0, -1) + 'и'; if (/а$/i.test(nm)) return nm.slice(0, -1) + 'ы'; return nm.slice(0, -1) + 'и'; }
      if (/[йь]$/i.test(nm)) return nm.slice(0, -1) + 'я';
      if (/[бвгджзклмнпрстфхцчшщ]$/i.test(nm)) return nm + 'а';
      return nm;
    })(yearOwnerRaw);
    const yearV = {
      owned: yearOpen,
      locked: !yearOpen && !yearPending,
      title: yearPending ? (this.props.yearError ? 'Не удалось загрузить год' : 'Готовим твой год…') : ('Твой ' + yearHeadlineNum + ' год'),
      range: yearPending ? '' : yearRangeLabel,
      ownerLine: 'ДЛЯ ' + yearOwnerGen.toUpperCase() + ' · ПО НАТАЛЬНОЙ КАРТЕ',
      rows: parsedYearRows,
      visibleRows: visibleYearRows,
      showMonthCard: visibleYearRows.length > 0,
      whyOpen: !!s.yearWhyOpen,
      whyTf: s.yearWhyOpen ? 'rotate(180deg)' : 'none',
      toggleWhy: () => this.setState({ yearWhyOpen: !this.state.yearWhyOpen }),
      adviceBg: dark ? 'rgba(139,130,255,.11)' : 'rgba(91,79,224,.06)',
      adviceBorder: dark ? 'rgba(169,155,255,.20)' : 'rgba(91,79,224,.14)',
      cardShadow: dark ? 'none' : '0 10px 28px -16px rgba(15,23,42,.18)',
      tileShadow: dark ? 'none' : '0 3px 12px -6px rgba(15,23,42,.10)',
      dialGlow,
      dial: {
        glow: dialGlow,
        activeIdx: activeMonthIdx,
        count: visibleYearRows.length,
        itemWidth: YEAR_DIAL_ITEM_W,
        offsetPx: dialOffsetPx,
        railTf: 'translate3d(calc(50% - ' + dialRailCenter + 'px), 0, 0)',
        railCls: this._yearDial.dragging ? 'nb-year-dial-rail dragging' : 'nb-year-dial-rail',
        draggingAttr: this._yearDial.dragging ? 'true' : 'false',
        tickColor: dialTick,
        hint: 'Крути шкалу или тапай по бокам',
        status: (activeMonth.monthOnly || activeMonth.month) + ' · ' + (activeMonthIdx + 1) + '/' + Math.max(1, visibleYearRows.length),
        shellRef: this._yearDialCtrl.shellRef,
        railRef: this._yearDialCtrl.railRef,
        down: this._yearDialCtrl.down,
        move: this._yearDialCtrl.move,
        up: this._yearDialCtrl.up,
      },
      dialItems,
      active: activeMonth,
      hasActive: visibleYearRows.length > 0,
      hasPrev: activeMonthIdx > 0,
      hasNext: activeMonthIdx < visibleYearRows.length - 1,
      prevOp: activeMonthIdx > 0 ? '1' : '0.35',
      nextOp: activeMonthIdx < visibleYearRows.length - 1 ? '1' : '0.35',
      prevMonth: () => {
        const nextIdx = Math.max(0, activeMonthIdx - 1);
        this.setState({ yearMonthIdx: nextIdx, yearWhyOpen: false });
      },
      nextMonth: () => {
        const nextIdx = Math.min(visibleYearRows.length - 1, activeMonthIdx + 1);
        this.setState({ yearMonthIdx: nextIdx, yearWhyOpen: false });
      },
      best: bestRaw.map((x, bi) => ({ k: BEST_LABEL_MAP[x[0]] || x[0], v: x[1], accent: BEST_COLORS[bi % 4], jump: () => jumpToBest(x[1]) })),
      buy: () => this.setState(REAL ? { popup: 'buyYear' } : { screen: 'plus' }),
      price: '299 ₽',
      remaining: s.seasonOwned ? 9 : 10,
    };
    const yearCard = { show: isMe, open: () => this.setState({ screen: 'year' }), price: yearOpen ? 'открыт' : '299 ₽' };

    // rest
    const SOUNDS = { sea: ['Волны на пляже', 'Море · 20 минут', '/canvas-assets/0eef756e6707d830725a3fbf37709615.mp4', '/canvas-assets/c0ae35bc21513c12db00aacdd0892995.jpg', 1200], rain: ['Дождь по стеклу', 'Дождь · 30 минут', '/canvas-assets/5c75ef081e7464660ef7d0cb4c0e7e3f.mp4', '/canvas-assets/f73cfc81bcd6a4f241d89278cf933487.jpg', 1800], forest: ['Птицы на рассвете', 'Лес · 25 минут', '', '/canvas-assets/a9f0313afb83669cd5eb10be4b73adec.jpg', 1500], stream: ['Лесной ручей', 'Ручей · 30 минут', '', '/canvas-assets/229d9c280033e0161583d44ee3ece1c0.jpg', 1800] };
    const snd = SOUNDS[s.sound] || SOUNDS.sea;
    const fmtClock = (sec0) => { const v0 = Math.max(0, Math.floor(sec0)); return Math.floor(v0 / 60) + ':' + String(v0 % 60).padStart(2, '0'); };
    const totalSec = s.sleepT ? s.sleepT * 60 : snd[4];
    const elapsedSec = Math.min(totalSec, Math.max(0, Number(s.playerSec) || 0));
    const playerPct = Math.min(100, Math.max(0, Math.round((elapsedSec / Math.max(1, totalSec)) * 100)));
    const playerV = { title: snd[0], sub: snd[1], art: '#0E1A3D', video: snd[2], poster: snd[3], hasVideo: !!snd[2], noVideo: !snd[2], cur: fmtClock(elapsedSec), total: s.sleepT ? fmtClock(totalSec) : fmtClock(snd[4]), pct: playerPct + '%', playing: s.playing, paused: !s.playing, toggle: () => this.setState({ playing: !s.playing }), bars: Array.from({ length: 28 }, (x0, i) => ({ h: (18 + ((i * 37) % 46)) + 'px', dur: (1.4 + ((i * 13) % 9) / 10).toFixed(1) + 's', delay: ((i % 7) * 0.12).toFixed(2) + 's', state: s.playing ? 'running' : 'paused' })), timers: [[10, '10 мин'], [20, '20 мин'], [30, '30 мин'], [0, 'До утра']].map(([v0, l0]) => ({ label: l0, bg: s.sleepT === v0 ? 'rgba(255,255,255,.92)' : 'rgba(255,255,255,.12)', fg: s.sleepT === v0 ? '#1E2F6E' : '#ffffff', pick: () => this.setState({ sleepT: v0 }) })), back15: () => this.setState({ playerSec: Math.max(0, elapsedSec - 15) }), fwd15: () => this.setState({ playerSec: Math.min(totalSec, elapsedSec + 15) }) };
    const STORIES = {
      quiet: {
        title: 'Тихий переулок', genre: 'Детектив', nextKey: 'stair',
        video: '/canvas-assets/b5c88791ba0314784801222565812536.mp4', poster: '/canvas-assets/a5906e62ada3a5b0d17af044bf57e974.jpg',
        episodes: [
          ['Серия 1. Конверт без подписи', 'Утром в «Тихом переулке» пахло кофе и старой бумагой. Вера разбирала новую поставку, а кот Пиксель спал на кассе, свесив рыжий хвост прямо на кнопку «итог».|Среди писем лежал конверт без марки и без подписи. Внутри была фотография: этот самый переулок лет тридцать назад и витрина, в которой тогда продавали часы.|Тимофей заглянул через плечо: «Это же наш магазин. А кто этот человек у двери?» Лица было не разобрать, но в руке у мужчины блестели карманные часы.|Вера перевернула снимок. На обороте карандашом было выведено одно слово: «Помнишь?» Она не помнила. И именно это понравилось ей меньше всего.'],
          ['Серия 2. Мастер с третьего этажа', 'После обеда дождь постучал по витрине, и в книжный зашла пожилая женщина в зелёном берете. Она долго стояла у полки с путеводителями, а потом положила на прилавок маленькую латунную шестерёнку.|«Вы нашли снимок?» - спросила она так тихо, что Пиксель даже не открыл глаз. Вера достала конверт из кармана фартука. Женщина улыбнулась: «Это мой брат. Он держал здесь часовую мастерскую, пока не уехал к морю».|«А зачем он прислал это нам?» - удивился Тимофей. Гостья показала на старую дубовую лестницу в глубине зала: «Под третьей ступенькой он оставил шкатулку. Сказал, откроет тот, кто первым заметит часы на фото».|Вечером, закрыв дверь на засов, Вера осторожно поддела край старой доски. Внизу блеснула тёмная крышка с тонкой гравировкой.'],
          ['Серия 3. Ключ в переплёте', 'Шкатулка оказалась не заперта, но внутри вместо драгоценностей лежала толстая тетрадь в полотняном переплёте и билет на паром 1996 года.|На первой странице аккуратным почерком было записано: «Если когда-нибудь здесь снова будет пахнуть книгами, значит, переулок выбрал правильных хозяев». Дальше шли короткие истории обо всех жителях улицы - смешные, тёплые и удивительно живые.|Тимофей заварил чай с чабрецом, и они читали до самой темноты, узнавая в старых записях и пекаря с угла, и дворника дядю Колю, и даже бабушку хозяйки кофейни напротив.|На последней странице оставалось чистое место. Вера взяла карандаш и аккуратно дописала: «Книги на месте. Кот Пиксель следит за порядком. Ждём в гости».'],
        ],
      },
      stair: {
        title: 'Соседи по лестнице', genre: 'Романтика', nextKey: 'polyn',
        video: '/canvas-assets/c9c5dd7a05e8ef9a9a1583c50fb234d1.mp4', poster: '/canvas-assets/2ab4af917e231cf2b3f589ec77c4740c.jpg',
        episodes: [
          ['Серия 1. Пёс на двоих', 'На пятом этаже лампочка снова мигала, и Аня поднималась почти на ощупь, прижимая к себе папку с рисунками. На площадке кто-то тихо скулил.|Под подоконником сидел лохматый пёс, мокрый и очень серьёзный. Дверь напротив открылась, и сосед, которого Аня видела только мельком, присел рядом с ним.|«Лапа поранена, но несильно», сказал он. «Я ветеринар. Марк». Пёс тут же лизнул ему руку, будто давно его знал.|К полуночи у пса было имя, Бублик, и расписание прогулок на двоих. Аня вернулась к себе и поняла, что улыбается, хотя причин вроде бы не было.'],
          ['Серия 2. Утренний кофе у лифта', 'В семь утра Бублик скребся сразу в две двери - сначала к Марку, потом к Ане, громко требуя справедливости и прогулки по парку.|Марк вышел в смешном свитере с оленями и двумя бумажными стаканчиками: «Угадал с корицей?» Аня рассмеялась - она никогда не говорила ему, что любит кофе именно с корицей.|В парке Бублик носился за снежинками, а они шли рядом так легко, будто знакомы лет пять. Оказалось, Марк переехал сюда два месяца назад и всё не решался заговорить первым.|Возвращаясь домой, Аня заметила, что лампочка на пятом этаже больше не мигает. «Поменял вчера вечером», - смущённо признался Марк. «Чтобы ты больше не спотыкалась с папкой».'],
          ['Серия 3. Ужин на пятом этаже', 'В пятницу на площадке вдруг появился маленький столик с двумя стульями и клетчатой скатертью - Марк устроил «нейтральную территорию», пока Бублик торжественно охранял тарелку с сыром.|Соседка с четвёртого этажа выглянула из лифта, улыбнулась и через пять минут вынесла им горячий яблочный пирог: «Наконец-то в нашем подъезде жизнь закипела!»|Они проговорили до полуночи - о книгах, море и планах на весну. Когда Бублик уснул на коврике между их дверями, Марк тихо взял Аню за руку.|«Знаешь, - сказал он, - кажется, этот пёс знал, зачем пришёл именно на наш этаж». Аня кивнула: в тот вечер ей совсем не хотелось расходиться по разным квартирам.'],
        ],
      },
      polyn: {
        title: 'Станция «Полынь»', genre: 'Фантастика', nextKey: 'quiet',
        video: '/canvas-assets/073389baf9369fe5f991ab71332ef905.mp4', poster: '/canvas-assets/5ce151f4f14b385075450dc39f2d75da.jpg',
        episodes: [
          ['Серия 1. Сигнал из-подо льда', 'На станции «Полынь» была ночь, хотя на орбите Титана ночь бывает только по расписанию. Мира дописывала дневник, когда бортовой ИИ Ёж вежливо кашлянул в динамике.|«Простите, что отвлекаю. Датчики подо льдом ловят сигнал. Он повторяется каждые сорок секунд, и это не похоже на лёд». Савва проснулся первым и сразу пошутил про соседей снизу.|Нико уже стоял у экрана, не мигая. Ровные всплески, пауза, снова всплески. Командир Вольская смотрела на запись дольше всех.|«Никто не спускается к модулю без моего приказа», сказала она. Нико кивнул. Но все видели, как он тихо проверил свой скафандр.'],
          ['Серия 2. Эхо старого маяка', 'Утром Ёж разложил сигнал по частотам и неожиданно смутился - если программа вообще умеет смущаться. «Это не чужой язык, - сказал он. - Это старая колыбельная. В азбуке Морзе».|Вольская побледнела и открыла архив двадцатилетней давности. В 2048 году на Титане пропал первый автономный зонд «Стриж», который запускал её отец.|«Батарея давно должна была умереть», - прошептал Савва. Но Мира показала на график температуры: подо льдом проснулся тёплый источник, и зонд согрелся, снова включив маячок.|«Ладно, - выдохнула командир и улыбнулась краем губ. - Готовьте вездеход. Поедем забирать старого друга».'],
          ['Серия 3. Послание домой', 'Вездеход остановился у края ледяного разлома, где мягко светилась оранжевая лампочка, занесённая инеем. Нико бережно поднял капсулу, словно редкую скрипку.|Внутри сохранился крошечный титановый цилиндр с записью первого экипажа - живые голоса, смех и короткое пожелание тем, кто однажды долетит сюда после них.|Вечером на станции «Полынь» никто не спешил спать. Они пили горячий какао в кают-компании и слушали, как двадцать лет назад кто-то верил, что космос станет общим домом.|Ёж тихо добавил в бортовой журнал новую строчку: «На орбите Титана сегодня удивительно тепло».'],
        ],
      },
    };
    const st0 = STORIES[s.storyId] || STORIES.quiet;
    const epIdx = Math.max(0, Math.min(st0.episodes.length - 1, Number(s.storyEp) || 0));
    const curEp = st0.episodes[epIdx] || st0.episodes[0];
    const hasNextEp = epIdx + 1 < st0.episodes.length;
    const nextStoryObj = STORIES[st0.nextKey] || STORIES.quiet;
    const storyV = {
      title: st0.title,
      paras: curEp[1].split('|').map((t0) => ({ t: t0 })),
      video: st0.video,
      poster: st0.poster,
      art: '#1E2A55',
      over: st0.genre + ' · новая серия раз в 4 дня',
      episode: curEp[0],
      meta: '4 минуты чтения · ' + st0.episodes.length + ' серии',
      listen: false,
      read: true,
      modes: [],
      episodes: st0.episodes.map((ep0, ei0) => ({
        label: 'Серия ' + (ei0 + 1),
        active: ei0 === epIdx,
        bg: ei0 === epIdx ? c.accent : c.fill,
        fg: ei0 === epIdx ? '#ffffff' : c.label2,
        pick: () => {
          this.setState({ storyEp: ei0 });
          if (this.scroller) this.scroller.scrollTop = 0;
        },
      })),
      nextOver: hasNextEp ? 'Следующая серия' : 'Другой рассказ',
      next: hasNextEp ? st0.episodes[epIdx + 1][0] : nextStoryObj.title,
      goNext: () => {
        if (hasNextEp) {
          this.setState({ storyEp: epIdx + 1 });
        } else {
          this.setState({ storyId: st0.nextKey, storyEp: 0 });
        }
        if (this.scroller) this.scroller.scrollTop = 0;
      },
    };
    const tId = TESTS[s.testId] ? s.testId : T_WEEK, tt = TESTS[tId], tN = tt.q.length, tIntro = s.testQ < 0, tQi = Math.max(0, Math.min(s.testQ, tN - 1));
    const tq = tt.q[tQi], tOpts = tq[1] || tt.opts, tAns = tt.q.map((x0, i) => (s.testAns[i] != null ? s.testAns[i] : tt.demo[i]));
    const tRes = tScore(tt, tAns), tR = tt.res[tRes.key], tCv = tCover(tt), tPrev = tDone[tId];
    const testV = {
      intro: tIntro, quiz: !tIntro, theme: tt.theme, meta: tN + ' вопросов · ' + tt.mins + ' мин', about: tt.about, basis: tt.basis, gets: tt.gets.map((g) => ({ t: g })), week: tId === T_WEEK,
      coverBg: tCv.bg, hasPhoto: tCv.hasPhoto, photo: tCv.photo, hasStk: tCv.hasStk, stk: tCv.stk, resBg: tCv.hasPhoto ? '#2B2F6B' : tCv.bg,
      hasPrev: !!tPrev, prevName: tPrev ? tt.res[tPrev.key].name : '', openPrev: () => this.setState({ screen: 'testResult', testAns: tPrev ? tPrev.ans : [] }),
      start: () => this.setState({ testQ: 0, testAns: [] }),
      title: tt.title, n: 'вопрос ' + (tQi + 1) + ' из ' + tN, q: tq[0], hasSub: !!tt.qSub, qSub: tt.qSub || '', img: tCv.hasStk ? tCv.stk : I.tests,
      segs: tt.q.map((x0, i) => ({ bg: i <= tQi ? c.accent : c.fill })),
      opts: tOpts.map((o, i) => ({ label: o[0], letter: 'АБВГ'[i], pick: () => { const ans = s.testAns.slice(0, tQi).concat([i]); if (tQi + 1 >= tN) { const full = tt.q.map((x0, k) => (ans[k] != null ? ans[k] : tt.demo[k])); this.setState({ screen: 'testResult', testAns: ans, testDone: Object.assign({}, tDone, { [tId]: { key: tScore(tt, full).key, ans } }) }); } else this.setState({ testQ: tQi + 1, testAns: ans }); } })),
      resTitle: tR.title, resText: tR.summary, bars: tRes.bars,
      sections: [['Как это проявляется', tR.how], ['Твоя сильная сторона', tR.strength], ['Где бывает трудно', tR.watch]].map((x0, i) => ({ label: x0[0], text: x0[1], border: i ? '1px solid ' + c.sep : '0' })),
      tips: tR.tips.map((t0) => ({ t: t0 })), resChart: tt.chart, hasChart: acc !== 'guest', note: T_NOTE,
      share: () => this.setState({ popup: 'share', shareFrom: 'test' }), again: () => this.setState({ screen: 'test', testQ: 0, testAns: [] }), all: () => this.setState({ screen: 'tests' }),
    };
    const testsCat = {
      week: (() => { const w0 = TESTS[T_WEEK], cv = tCover(w0); return { title: w0.title, short: w0.short, meta: w0.q.length + ' вопросов · ' + w0.mins + ' мин', bg: cv.bg, stk: cv.stk, go: tGo(T_WEEK) }; })(),
      groups: T_THEMES.map((th0) => ({ title: th0, rows: T_ORDER.filter((k) => TESTS[k].theme === th0).map((k, i) => { const x0 = TESTS[k], cv = tCover(x0), d0 = tDone[k]; return { title: x0.title, sub: x0.short + ' · ' + x0.q.length + ' вопросов', bg: cv.bg, stk: cv.stk, hasStk: cv.hasStk, hasPhoto: cv.hasPhoto, photo: cv.photo, done: !!d0, doneLabel: d0 ? 'Пройден: ' + x0.res[d0.key].name : '', border: i ? '1px solid ' + c.sep : '0', go: tGo(k) }; }) })).filter((g) => g.rows.length),
    };
    const BREATH_MODES = [['calm', 'Успокоиться', 'Вдох 4 сек · пауза 2 · выдох 6', '10s'], ['box', 'Баланс', 'Вдох 4 сек · пауза 4 · выдох 4', '12s'], ['sleep', 'Перед сном', 'Вдох 4 сек · пауза 7 · выдох 8', '19s']]; const bCur = BREATH_MODES.find((m) => m[0] === (s.breathMode || 'calm')) || BREATH_MODES[0]; const breathV = { title: bCur[1], sub: bCur[2], dur: bCur[3], hint: s.breathOn ? 'Дыши вместе с кругом в своём темпе' : 'На паузе - нажми «Продолжить»', modes: BREATH_MODES.map((m) => ({ label: m[1], bg: m[0] === bCur[0] ? '#ffffff' : 'rgba(255,255,255,.12)', fg: m[0] === bCur[0] ? '#1D2A6B' : '#ffffff', pick: () => this.setState({ breathMode: m[0], breathOn: true }) })), state: s.breathOn ? 'running' : 'paused', on: s.breathOn, off: !s.breathOn, toggle: () => this.setState({ breathOn: !s.breathOn }), end: () => { this.setState({ screen: 'rest' }); this.toast('Хорошо подышали'); }, rings: [0, 1, 2].map((i) => ({ sz: (224 + i * 42) + 'px', m: (-(224 + i * 42) / 2) + 'px 0 0 ' + (-(224 + i * 42) / 2) + 'px', delay: (i * 0.35).toFixed(2) + 's' })) };
    const BUB = ['radial-gradient(circle at 32% 28%, #FFFFFF 0%, #BFDBFE 22%, #60A5FA 70%, #3B82F6 100%)', 'radial-gradient(circle at 32% 28%, #FFFFFF 0%, #DDD6FE 22%, #A78BFA 70%, #7C3AED 100%)', 'radial-gradient(circle at 32% 28%, #FFFFFF 0%, #CCFBF1 22%, #5EEAD4 70%, #14B8A6 100%)', 'radial-gradient(circle at 32% 28%, #FFFFFF 0%, #FEF3C7 22%, #FCD34D 70%, #F59E0B 100%)', 'radial-gradient(circle at 32% 28%, #FFFFFF 0%, #E0F2FE 22%, #7DD3FC 70%, #0EA5E9 100%)'];
    const bubblesV = { count: 'Лопнуто ' + s.popped.length + ' из 30', done: s.popped.length >= 30, notDone: s.popped.length < 30, again: () => this.setState({ popped: [] }), items: Array.from({ length: 30 }, (x0, i) => { const p0 = s.popped.indexOf(i) >= 0; return { bg: BUB[(i * 3) % 5], anim: p0 ? 'nbPopOut .55s cubic-bezier(.22,1,.36,1) both' : 'nbUp .6s ' + ((i % 10) * 0.04).toFixed(2) + 's ease both', burst: p0, pick: () => { if (!p0) this.setState({ popped: s.popped.concat([i]) }); } }; }) };

    // profile sub-screens, shop, gift, payment
    const swOf = (on) => ({ track: on ? c.accent : (dark ? 'rgba(120,120,128,.36)' : 'rgba(120,120,128,.24)'), knob: on ? '22px' : '2px' });
    const NOTIF_T = [['all', 'Все уведомления NEBO', ''], ['morning', 'Личный прогноз', 'Когда готов твой гороскоп'], ['special', 'Особые дни', 'ретроградные планеты, полнолуние, дни рождения близких'], ['answers', 'Ответы на вопросы', 'когда ответ по карте готов'], ['people', 'Близкие сегодня', 'Premium · как у них день'], ['quiet', 'Тихие часы', 'Без уведомлений ночью']];
    const NOTIF_REAL = REAL && REAL.notif;
    const notifyEnabled = REAL ? !!(NOTIF_REAL && NOTIF_REAL.enabled && NOTIF_REAL.permission === 'granted') : !!(s.notif && s.notif.all);
    const notifV = { rows: (REAL ? [['all', 'Уведомления NEBO', NOTIF_REAL && NOTIF_REAL.permission === 'denied' ? 'Выключены в настройках Android' : 'Утром о твоём дне и важные события']] : NOTIF_T).map((x, i) => Object.assign({ label: x[1], sub: x[2], hasSub: !!x[2], border: i && i !== 1 && i !== 5 ? '1px solid ' + c.sep : '0', dim: x[0] !== 'all' && !notifyEnabled ? '.45' : '1', toggle: () => (REAL && this.props.saveNotif ? this.props.saveNotif('all', !notifyEnabled, this) : this.setState({ notif: Object.assign({}, s.notif, { [x[0]]: !s.notif[x[0]] }) })) }, swOf(REAL ? notifyEnabled : !!s.notif[x[0]]))), times: ['6:30', '7:00', '8:00', '9:00'].map((tm) => ({ label: tm, bg: s.notifTime === tm ? c.accent : c.fill, fg: s.notifTime === tm ? '#ffffff' : c.label, pick: () => this.setState({ notifTime: tm }) })), time: s.notifTime };
    notifV.top = notifV.rows.slice(0, 1); notifV.mid = notifV.rows.slice(1, 5); notifV.bot = notifV.rows.slice(5);
    if (REAL && this.props.testPush) {
      const actionRow = (label, sub, run, i) => ({ label, sub, hasSub: true, border: i ? '1px solid ' + c.sep : '0', dim: '1', track: 'transparent', knob: '-80px', toggle: run });
      notifV.bot = [actionRow('Отправить тестовый пуш', 'Проверим, что телефон показывает уведомления NEBO', () => this.props.testPush(this), 0), actionRow('Пуши не приходят?', 'Откроем настройки автозапуска и батареи. Разреши NEBO работать в фоне', () => this.props.openBackground && this.props.openBackground(this), 1)];
    }
    const MYCH = [['me', (REAL && REAL.me && REAL.me.name ? REAL.me.name[0] : 'М'), 'Моя карта', (REAL && REAL.birthFull) || WHO.me.sub, 'linear-gradient(140deg,#5B5BF7,#4527D6)']].concat((REAL_PEOPLE || []).map((p0, i0) => [p0.key, p0.who.name[0], p0.who.name, p0.who.sub, ['linear-gradient(140deg,#FF7A2F,#E2550E)', 'linear-gradient(140deg,#22B8CF,#0E7490)', 'linear-gradient(140deg,#22C55E,#15803D)', 'linear-gradient(140deg,#8B5CF6,#5B21B6)'][i0 % 4]]));
    const chartsV = { empty: s.chartsEmpty, has: !s.chartsEmpty, rows: MYCH.map((x, i) => ({ letter: x[1], name: x[2], sub: x[3], bg: x[4], border: i ? '1px solid ' + c.sep : '0', open: () => this.setState({ screen: 'mine', seg: 'natal', chartOf: x[0], olyaAdded: s.olyaAdded || x[0] === 'olya' }) })), add: () => this.setState({ screen: 'mine', popup: 'addChart' }) };
    const PURCH = plusOn ? [[STK.plus, 'NEBO Premium · 1 месяц', '21 октября · 1 ₽', 'до 21 ноября'], [STK.natal, 'Натальная карта', '12 октября · 99 ₽', 'навсегда'], [STK.tarot, 'Расклад «Прошлое, сейчас, дальше»', '9 октября · 49 ₽', 'в дневнике']] : [[STK.natal, 'Натальная карта', '12 октября · 99 ₽', 'навсегда'], [STK.tarot, 'Расклад «Прошлое, сейчас, дальше»', '9 октября · 49 ₽', 'в дневнике']];
    const PURCH_ROWS = REAL ? (REAL.purchases || []).map((x0) => [STK[x0[0]] || STK.plus, x0[1], x0[2], x0[3]]) : PURCH;
    const purV = { empty: REAL ? PURCH_ROWS.length === 0 : acc === 'guest', has: REAL ? PURCH_ROWS.length > 0 : acc !== 'guest', rows: PURCH_ROWS.map((x, i) => ({ stk: x[0], title: x[1], sub: x[2], tag: x[3], border: i ? '1px solid ' + c.sep : '0' })), restoring: s.restoring, idle: !s.restoring, restore: () => { if (this.props.restorePurchases) { this.setState({ restoring: true }); this.props.restorePurchases(this); return; } clearTimeout(this.restT); this.setState({ restoring: true }); this.restT = setTimeout(() => { this.setState({ restoring: false }); this.toast('Покупки восстановлены'); }, 1600); }, manage: () => this.setState({popup:'manageSubscription'}) };
    const FAQ_L = [['Откуда вы знаете мой день?', 'Считаем, где планеты сегодня, и сравниваем с твоей картой рождения. Чем точнее время рождения, тем точнее день.'], ['Зачем время и город рождения?', 'По ним считаются Асцендент и дома. Без времени карта тоже будет, но без этих деталей.'], ['Как отменить Premium?', isPlayIntl ? 'Профиль, затем «Покупки» и «Управлять подпиской в Google Play». Доступ останется до конца оплаченного срока.' : isPlayRu ? 'Статус подписки и дата окончания всегда видны в Профиле в разделе «Покупки».' : 'Профиль, затем «Покупки» и «Управлять подпиской в RuStore». Доступ останется до конца оплаченного срока.'], ['Где хранятся мои данные?', 'На серверах в России, третьим лицам не передаём. Удалить аккаунт и данные можно в профиле.'], ['Не приходят уведомления', 'Проверь, что уведомления NEBO включены в настройках телефона и в профиле. Иногда их режет экономия батареи.']];
    const faqV = { items: FAQ_L.map((x, i) => ({ q: x[0], a: x[1], open: s.faqOpen === i, tf: s.faqOpen === i ? 'rotate(180deg)' : 'none', border: i ? '1px solid ' + c.sep : '0', toggle: () => this.setState({ faqOpen: s.faqOpen === i ? -1 : i }) })), write: () => this.toast('Откроем чат поддержки') };
    const shopV = { items: [[STK.gift, 'Есть код?', 'введи код подарка или промокод', 'Ввести', () => this.setState({ popup: 'redeem' })], ['h', 'Подписка'], ['/canvas-assets/853a52b8e6e5bba2a3a894a62bcef5cd.webp', 'NEBO Premium', plusOn ? 'подписка активна: 5 вопросов в день и 15 раскладов в месяц' : (isPlayIntl ? 'всё в NEBO открыто, 5 вопросов в день и 15 раскладов в месяц' : 'всё в NEBO открыто, 5 вопросов в день и 15 раскладов: первый месяц 1 ₽'), plusOn ? 'Активна' : fromIntroLabel, () => this.setState({ screen: 'plus' })], ['h', 'Астролог NEBO'], ['/canvas-assets/89fa26144a58ba540633761345f834fb.webp', 'Безлимитный чат · 7 дней', 'сама пишет первой, спрашивает как дела и проверяет прогноз', px('astro_unlimited_7d', '199 ₽'), () => this.setState({ popup: 'packs', packSel: 'u7' })], ['/canvas-assets/89fa26144a58ba540633761345f834fb.webp', 'Безлимитный чат · 30 дней', 'личный живой астролог на месяц · сама выходит на связь', px('astro_unlimited_30d', '490 ₽'), () => this.setState({ popup: 'packs', packSel: 'u30' })], ['/canvas-assets/89fa26144a58ba540633761345f834fb.webp', 'Пакеты вопросов', isPlayIntl ? '3 или 10 личных вопросов по карте, не сгорают' : '3 вопроса за 49 ₽ или 10 вопросов за 149 ₽, не сгорают', fromPrefix + px('questions_3', '49 ₽'), () => this.setState({ popup: 'packs', packSel: 'p10' })], ['h', 'Расклады'], ['/canvas-assets/678a321fd8a8e64bab0ee916d019bf65.webp', '3 расклада таро или рун', 'на любые вопросы, не сгорают', px('spread_3', '49 ₽'), () => this.setState({ popup: 'buySpread' })], ['h', 'Твоя карта'], ['/canvas-assets/2f9b67e58f62d6f659b67a8aa7fe435d.webp', 'Натальная карта целиком', 'все главы о тебе, навсегда', px('natal_full', '99 ₽'), () => this.setState({ popup: 'buyNatal' })], ['/canvas-assets/36564b2ec20bf1fa3a8658b6025ff08c.webp', 'Сезон вперёд', 'прогноз по твоей карте на 3 месяца', px('season_ahead', '99 ₽'), () => this.setState({ popup: 'buySeason' })], ['/canvas-assets/36564b2ec20bf1fa3a8658b6025ff08c.webp', 'Год вперёд', 'прогноз по твоей карте на 12 месяцев, навсегда', px('year_ahead', '299 ₽'), () => this.setState({ popup: 'buyYear' })], ['/canvas-assets/98b8ba6ed93782562b86a1f5bafadf3f.webp', 'Разбор человека или пары', 'карта близкого или полная совместимость', px('person_reading', '49 ₽'), () => this.setState({ popup: 'buyPair' })], ['h', 'Подарки'], ['/canvas-assets/a401180749243e522c4bcaebb9e1297b.webp', 'Подарить Premium', 'другу на 1, 3 или 12 месяцев', fromPrefix + px('gift_plus_1m', '249 ₽'), () => this.setState({ screen: 'gift' })], ['/canvas-assets/60e3eb9a3fd14b018c6ddb0f18804b6c.webp', 'Постер «Небо в день рождения»', 'файл для печати и обои на телефон', px('poster_sky', '49 ₽'), () => this.setState({ popup: 'poster' })], ['h', 'Поддержать'], ['/canvas-assets/d392d0b8639f7a8b2c5e6e8343833529.webp', 'Поддержать NEBO', 'угостить команду кофе: 1, 3 или 5 чашек', fromPrefix + px('tips_199', '199 ₽'), () => this.setState({ popup: 'tips' })]].map((x) => { if (x[0] === 'h') return { isHead: true, isItem: false, title: x[1], hasBolt: false, pre: x[1], bolt: '', post: '', stk: '', sub: '', price: '', go: () => null }; const ttl = x[1] === 'NEBO Premium' ? 'NEBO' : x[1]; const sb = splitBolt(ttl); return { isHead: false, isItem: true, premium: x[1] === 'NEBO Premium', stk: x[1] === 'NEBO Premium' ? '/canvas-assets/7645b5dbb1ba45e62382209bfcab9dc2.webp' : x[0], title: ttl, hasBolt: sb.hasBolt, pre: sb.pre, bolt: sb.bolt, post: sb.post, sub: x[2], price: x[3], go: x[4] }; }) };
    const GIFT_P = [['m', '1 месяц', px('gift_plus_1m', '249 ₽')], ['q', '3 месяца', px('gift_plus_3m', '599 ₽')], ['y', '1 год', px('gift_plus_12m', '1 690 ₽')]];
    const gpSel = GIFT_P.filter((x) => x[0] === s.giftPlan)[0] || GIFT_P[1];
    const giftV = { plan: gpSel[1], price: gpSel[2], plans: GIFT_P.map((x) => { const on = x[0] === gpSel[0]; return { label: x[1], price: x[2], best: x[0] === 'q', bg: on ? c.accentSoft : c.paper, ring: on ? 'inset 0 0 0 2px ' + c.accent : 'none', pick: () => this.setState({ giftPlan: x[0] }) }; }), hows: [['link', 'Отправить ссылку'], ['code', 'Отправить код подарка']].map(([k0, l0]) => ({ label: l0, radio: s.giftHow === k0 ? '7px solid ' + c.accent : '2px solid ' + c.label3, pick: () => this.setState({ giftHow: k0 }) })), pay: () => this.pay('gift', 'Подарок: NEBO Premium · ' + gpSel[1], gpSel[2]) };
    const payMethods = [['card', 'Карта •••• 4417', 'Мир'], ['sbp', 'СБП', 'через приложение банка']].map(([k0, l0, d0]) => ({ label: l0, sub: d0, radio: s.payMethod === k0 ? '7px solid ' + c.accent : '2px solid ' + c.label3, pick: () => this.setState({ payMethod: k0 }) }));
    const PAYSTK = { plus: STK.plus, gift: STK.gift, poster: STK.poster, tips: STK.coffee, tips1: STK.coffee, tips3: STK.coffee, tips5: STK.coffee, year: STK.calendar, packs: STK.chats, packs10: STK.chats, astro7: STK.chats, astro30: STK.chats, spread: STK.tarot, runes: STK.star, numbers: STK.star, buyNatal: STK.natal, buyMatrix: STK.plus, buyOther: STK.person, buyPerson: STK.person, buyPair: STK.rings };
    const paySheet = { on: s.popup === 'rustore', label: s.payLabel, price: s.payPrice, stk: PAYSTK[s.payKind] || STK.bag, methods: payMethods, paying: s.payStage === 1, idle: s.payStage === 0, sub: s.payKind === 'plus' ? storeCopy.plusFoot : 'Пробная покупка в макете. Деньги не спишутся.', go: () => this.payNow(), cancel: () => { clearTimeout(this.payT); this.setState({ popup: null, payStage: 0 }); } };
    const plansSel = { month: ['NEBO Premium · 1 месяц', introEligible ? introPrice : monthPrice], quarter: ['NEBO Premium · 3 месяца', quarterPrice], year: ['NEBO Premium · 1 год', yearPrice] }[s.plan] || ['NEBO Premium · 1 год', yearPrice];
    const CONFETTI = Array.from({ length: 22 }, (x0, i) => { const a = (i / 22) * Math.PI * 2; const dist = 120 + (i % 4) * 34; return { dx: Math.round(Math.cos(a) * dist) + 'px', dy: Math.round(Math.sin(a) * dist * 0.8 - 30) + 'px', rot: ((i * 47) % 360) + 'deg', bg: ['#FFD86B', '#8B5CF6', '#3B82F6', '#22C55E', '#F59E0B', '#06B6D4'][i % 6], w: (i % 3 ? 8 : 6) + 'px', h: (i % 3 ? 8 : 12) + 'px', r: i % 2 ? '50%' : '2px', delay: ((i % 5) * 0.05).toFixed(2) + 's' }; });

    // lock screen, banner, error, skeleton, sign periods
    const LOCKS = {
      morning: ['Среда, 21 октября', '7:00', [['сейчас', 'Сегодня легко договориться', 'Если нужно написать кому-то важное сообщение, лучше сделай это до обеда.', false], ['2 ч назад', 'Ответ на твой вопрос готов', 'Почему ты так устаёшь: по твоей карте.', false], ['вчера', 'Через 3 дня начнётся ретроградный Меркурий: что это значит', 'Если нужно подписать важный документ, сделай это до пятницы.', false]]],
      garden: ['Вторник, 27 октября', '8:30', [['сейчас', 'Хороший день для чеснока под зиму', 'Луна убывает в Тельце, а земля в Подмосковье ещё тёплая.', true], ['вчера', 'Полнолуние: эмоции на пике', 'Резкие решения лучше отложить на пару дней.', false], ['вчера', 'У Дарии сегодня тёплый день', 'Хороший повод позвать её гулять.', false]]],
    };
    const lk0 = LOCKS[s.lockVariant] || LOCKS.morning;
    const lockV = { date: lk0[0], time: lk0[1], items: lk0[2].map((x, i) => ({ when: x[0], title: x[1], text: x[2], actions: x[3], delay: (0.25 + i * 0.18).toFixed(2) + 's', open: () => this.setState({ screen: x[3] ? 'moon' : (i === 1 && s.lockVariant === 'morning' ? 'askAnswer' : 'today'), askStage: 1 }) })), later: () => this.toast('Напомним завтра в 8:30'), unlock: () => this.setState({ screen: 'today' }) };
    const BANNERS = { vpn: [STK.shield, 'Включён VPN', 'Если NEBO долго грузится, попробуй выключить его', () => null, 'Подсказка'], answer: [STK.chats, 'Ответ на твой вопрос готов', 'Почему ты так устаёшь: открыть ответ', () => this.askNow('')], people: [STK.heart, 'У Дарии сегодня тёплый день', 'Хороший повод позвать её гулять', () => this.setState({ screen: 'person', banner: null })], moon: [STK.seedling, 'Хороший день для чеснока', 'Луна убывает в Тельце. Открыть календарь', () => this.setState({ screen: 'moon', banner: null })] };
    const bn0 = s.banner ? BANNERS[s.banner] : null;
    const bannerV = { head: bn0 && bn0[4] ? bn0[4] : 'NEBO · сейчас', on: !!bn0 && !isFull, stk: bn0 ? bn0[0] : '', title: bn0 ? bn0[1] : '', text: bn0 ? bn0[2] : '', go: () => { this.setState({ banner: null }); if (bn0) bn0[3](); } };
    const errorV = { report: () => this.toast('Спасибо! Отчёт ушёл разработчикам'), retrying: s.retrying, idle: !s.retrying, retry: () => { clearTimeout(this.retryT); this.setState({ retrying: true }); this.retryT = setTimeout(() => this.setState({ retrying: false, screen: 'today' }), 1600); }, saved: () => this.setState({ screen: 'today', popup: 'offline' }) };
    const LOAD_MSGS = { ru: ['Рассчитываем точно', 'Смотрим внимательно', 'Ничего не упускаем', 'Важна каждая мелочь', 'Сверяем с твоей картой', 'Проверяем каждую планету'], en: ['Calculating precisely', 'Looking closely', 'Missing nothing', 'Every detail matters', 'Checking against your chart', 'Checking every planet'], es: ['Calculamos con precisión', 'Miramos con atención', 'No se nos escapa nada', 'Cada detalle importa', 'Comparando con tu carta', 'Revisando cada planeta'] };
    const LOAD_SUB = { ru: 'Считаем по твоей дате, времени и месту рождения', en: 'Based on your birth date, time and place', es: 'Según tu fecha, hora y lugar de nacimiento' };
    const lfP = (deg, rr) => [150 + rr * Math.sin(deg * Math.PI / 180), 150 - rr * Math.cos(deg * Math.PI / 180)];
    const LF_PL = [['sun', 18, 30], ['moon', 72, 24], ['mercury', 128, 20], ['venus', 166, 22], ['mars', 214, 22], ['jupiter', 262, 30], ['saturn', 318, 34]];
    const LF_LINES = [[0, 1, '#3AA8E8'], [5, 0, '#22A35A'], [1, 3, '#F08A3C'], [4, 6, '#22A35A'], [2, 4, '#F08A3C'], [6, 1, '#3AA8E8']];
    const loadFull = {
      on: scr === 'today' && s.period === 'day' && !!s.loading,
      bg: c.page, glow: dark ? 'radial-gradient(circle, rgba(124,140,255,.20), rgba(124,140,255,0) 62%)' : 'radial-gradient(circle, rgba(91,120,255,.16), rgba(91,120,255,0) 62%)',
      beam: dark ? 'conic-gradient(from 0deg, rgba(165,180,252,0) 0deg, rgba(165,180,252,0) 250deg, rgba(165,180,252,.08) 300deg, rgba(165,180,252,.30) 359deg, rgba(165,180,252,0) 360deg)' : 'conic-gradient(from 0deg, rgba(79,70,229,0) 0deg, rgba(79,70,229,0) 250deg, rgba(79,70,229,.05) 300deg, rgba(79,70,229,.20) 359deg, rgba(79,70,229,0) 360deg)',
      date: t.dateLine,
      ticks: Array.from({ length: 12 }, (x0, i) => { const a = lfP(i * 30, 108), b = lfP(i * 30, 146); return { x1: a[0].toFixed(1), y1: a[1].toFixed(1), x2: b[0].toFixed(1), y2: b[1].toFixed(1) }; }),
      signs: SYM.map((img, i) => { const q = lfP(i * 30 + 15, 127); return { img, x: q[0].toFixed(1) + 'px', y: q[1].toFixed(1) + 'px', delay: ((i * 30 + 15) / 60 - 6).toFixed(2) + 's' }; }),
      planets: LF_PL.map((x0, i) => { const q = lfP(x0[1], 86); return { img: PL[x0[0]], x: q[0].toFixed(1) + 'px', y: q[1].toFixed(1) + 'px', s: x0[2] + 'px', m: (-x0[2] / 2) + 'px 0 0 ' + (-x0[2] / 2) + 'px', delay: (-i * 0.8).toFixed(1) + 's' }; }),
      lines: LF_LINES.map((x0, i) => { const a = lfP(LF_PL[x0[0]][1], 58), b = lfP(LF_PL[x0[1]][1], 58); return { x1: a[0].toFixed(1), y1: a[1].toFixed(1), x2: b[0].toFixed(1), y2: b[1].toFixed(1), color: x0[2], len: Math.hypot(a[0] - b[0], a[1] - b[1]).toFixed(1) + 'px', delay: (i * 1.2).toFixed(1) + 's' }; }),
      msgs: (LOAD_MSGS[L] || LOAD_MSGS.ru).map((t0, i) => ({ t: t0, delay: (i * 2.4).toFixed(1) + 's' })),
      sub: LOAD_SUB[L] || LOAD_SUB.ru,
    };
    const skel = { bg: dark ? 'linear-gradient(90deg, rgba(255,255,255,.06) 0%, rgba(255,255,255,.14) 50%, rgba(255,255,255,.06) 100%)' : 'linear-gradient(90deg, #EEEFF3 0%, #F8F8FA 50%, #EEEFF3 100%)' };
    const SIGN_TOM = ['Тихий день: лучше закончить старое, чем начинать новое. Вечером выспись.', 'Друзья позовут куда-то или попросят совета. Соглашайся, будет тепло.', 'На работе заметят твою идею. Скажи её вслух, не жди удобного момента.', 'Хочется уехать хотя бы на день. Даже прогулка по новому маршруту поможет.', 'Разговор о деньгах или долгах пройдёт мягче, чем ты думаешь.', 'Партнёр или коллега предложит помощь. Не отказывайся из гордости.', 'Много мелких дел, но всё по силам. Начни с самого неприятного.', 'Хороший день для свидания и хобби. Делай то, что приносит радость.', 'Тянет домой, к своим. Вечер с близкими зарядит лучше любой вечеринки.', 'Будет много звонков и сообщений. На важные лучше ответить до обеда.', 'Хороший день для покупки, которую давно откладывал. Сначала проверь отзывы.', 'Луна в твоём знаке весь день. Ты чувствуешь людей тоньше обычного, береги силы.'];
    const SIGN_WEEK = ['До пятницы удобно договариваться о совместных делах. В выходные лучше перепроверять планы и не спешить.', 'Неделя для работы и порядка. Резкие решения лучше не принимать на эмоциях.', 'Учёба и новые знакомства. В важных переписках лучше перечитывать сообщения перед отправкой.', 'Деньги и общие дела обсуди до пятницы. Выходные - для отдыха дома.', 'Партнёр и близкие на первом плане. Важный разговор лучше провести в середине недели.', 'Много работы, но она идёт ровно. Береги сон, к выходным накопится усталость.', 'Неделя для творчества и тепла. К выходным о себе могут напомнить старые знакомые.', 'Хорошая неделя, чтобы заявить о себе и сдвинуть дело, которое давно откладывал.', 'Неделя для дома и семьи. Хорошее время навести порядок и позвать близких.', 'Переписки, встречи, звонки. Договорись обо всём важном до пятницы.', 'Деньги и покупки: проверь траты и не торопись с крупными решениями в спешке.', 'До пятницы легко договариваться с людьми. К выходным оставь запас времени на дорогу и дела.'];
    const sgi = s.signIdx;
    const tomMsk = new Date(mskHomeNow.getTime() + 86400000);
    const fmtDayMonthLoc = (dayNum, monthIdx0) => L === 'ru'
      ? (dayNum + ' ' + M_GEN_HOME[monthIdx0])
      : L === 'es'
        ? (dayNum + ' de ' + MONTHS[monthIdx0])
        : (dayNum + ' ' + MONTHS[monthIdx0]);
    const todayDateLoc = fmtDayMonthLoc(mskHomeNow.getUTCDate(), mskHomeNow.getUTCMonth());
    const tomLabel = fmtDayMonthLoc(tomMsk.getUTCDate(), tomMsk.getUTCMonth());
    const weekStartOff = (mskHomeNow.getUTCDay() + 6) % 7;
    const wkMon = new Date(mskHomeNow.getTime() - weekStartOff * 86400000);
    const wkSun = new Date(wkMon.getTime() + 6 * 86400000);
    const weekSpanLabel = wkMon.getUTCMonth() === wkSun.getUTCMonth()
      ? (wkMon.getUTCDate() + '–' + fmtDayMonthLoc(wkSun.getUTCDate(), wkSun.getUTCMonth()))
      : (fmtDayMonthLoc(wkMon.getUTCDate(), wkMon.getUTCMonth()) + ' – ' + fmtDayMonthLoc(wkSun.getUTCDate(), wkSun.getUTCMonth()));
    const signPer = { label: ({ today: localText('Сегодня, ', 'Today, ', 'Hoy, ') + todayDateLoc, tomorrow: localText('Завтра, ', 'Tomorrow, ', 'Mañana, ') + tomLabel, week: weekSpanLabel }[s.signPeriod]), text: (this.props.signText ? this.props.signText(sgi, s.signPeriod) : null) ?? (REAL ? localText('Гороскоп ещё готовится. Загляни чуть позже.', 'The horoscope is still being prepared. Check back a little later.', 'El horóscopo se está preparando. Vuelve en un momento.') : (s.signPeriod === 'tomorrow' ? SIGN_TOM[sgi] : (s.signPeriod === 'week' ? SIGN_WEEK[sgi] : SIGN_TODAY[sgi]))), chips: [['today', localText('Сегодня', 'Today', 'Hoy')], ['tomorrow', localText('Завтра', 'Tomorrow', 'Mañana')], ['week', localText('Неделя', 'Week', 'Semana')]].map(([k0, l0]) => ({ label: l0, bg: s.signPeriod === k0 ? c.segOn : 'transparent', sh: s.signPeriod === k0 ? '0 1px 4px rgba(11,13,18,.12)' : 'none', pick: () => this.setState({ signPeriod: k0 }) })), share: () => this.setState({ popup: 'share', shareFrom: 'sign' }) };

    // personal horoscope for today (Михаил: Солнце, Луна и Венера в Рыбах; Луна сегодня проходит его Меркурий)
    const HORO = { all: 'Слова сегодня находятся сразу, а терпения мало. Если кто-то тянет с ответом, это бесит сильнее обычного, так что важное сообщение сначала перечитай, потом отправляй. Разговор о деньгах или планах не начинай на бегу: дай себе выдохнуть, и договоритесь без нажима. Новых обещаний не раздавай, сегодня легко пообещать больше, чем захочется делать. Зато со своими людьми будет тепло и спокойно.', closing: 'Сначала выдохни, потом договаривайся.', day: 'Утро для разговоров: мысли ясные, слова подбираются легко. Договорись о том, что давно висит, и отправь важные сообщения до обеда. После 15:35 настроение станет мягче, вечером захочется тишины и своих людей.', love: 'Сегодня легко объяснить, что тебе нужно, без обид и намёков. Если что-то копилось, скажи это днём. Вечером лучше просто побыть рядом: прогулка или ужин дома сблизят больше слов.', work: 'Хороший день для переговоров и писем: тебя слушают, а идеи звучат убедительно. Новые задачи после обеда лучше не брать, внимание начнёт рассеиваться.', money: 'Можно обсудить оплату или цену, сегодня тебя услышат. Крупные покупки лучше сделать до 24 октября, пока не начался ретроградный Меркурий.', goals: 'Запиши три дела на неделю и выбери одно, которое сдвинет остальные. Сегодня легко договориться о помощи, попроси её.' };
    const horo = { open: s.horoOpen, btn: s.horoOpen ? (L === 'ru' ? 'Свернуть прогноз' : (L === 'en' ? 'Hide forecast' : 'Ocultar')) : (L === 'ru' ? 'Прочитай свой личный прогноз ' : (L === 'en' ? 'Read your personal forecast ' : 'Lee tu pronóstico personal ')), tut: !s.horoOpen, tutWord: L === 'ru' ? 'тут' : (L === 'en' ? 'here' : 'aquí'), tf: s.horoOpen ? 'rotate(180deg)' : 'none', toggle: () => this.setState({ horoOpen: !s.horoOpen }), closing: HORO.closing, over: L === 'ru' ? 'Прогноз на сегодня · для тебя' : (L === 'en' ? 'Your forecast today' : 'Tu pronóstico de hoy'), text: HORO.all, basis: 'По твоей карте: утром Луна задевает твой Меркурий, планету разговоров', topics: [['day', 'День'], ['love', 'Любовь'], ['work', 'Работа'], ['money', 'Деньги'], ['goals', 'Цели']].map(([k0, l0]) => ({ label: l0, bg: s.horoTopic === k0 ? c.segOn : 'transparent', sh: s.horoTopic === k0 ? '0 1px 4px rgba(11,13,18,.12)' : 'none', pick: () => this.setState({ horoTopic: k0 }) })) };

    // compatibility hub variants
    const PEOPLE_V = this.props.peopleV || 'b';
    const pvw = { old: PEOPLE_V === 'old', a: PEOPLE_V === 'a', b: PEOPLE_V === 'b' };
    const AVG = { me: 'linear-gradient(140deg,#5B5BF7,#4527D6)', dariya: 'linear-gradient(140deg,#FF7A2F,#E2550E)', nika: 'linear-gradient(140deg,#22B8CF,#0E7490)', mark: 'linear-gradient(140deg,#22C55E,#15803D)', katya: 'linear-gradient(140deg,#0EA5E9,#0369A1)', artem: 'linear-gradient(140deg,#8B5CF6,#5B21B6)' };
    const openPair = (a0, b0, rel) => () => this.setState({ screen: 'pairResult', pairA: a0, pairB: b0, pairRel: rel, pairMode: 'date' });
    const pvd = {
      rels: [['relationship', 'Пара', STK.heart], ['romance', 'Влюблённость', STK.loveletter], ['friendship', 'Друзья', STK.popper], ['work', 'Коллеги и партнёры', STK.briefcase], ['family', 'Семья', STK.house], ['ex', 'Бывшие', STK.door]].map(([k0, l0, st]) => ({ label: l0, stk: st, go: () => this.setState({ screen: 'pair', pairRel: k0, pairA: 'me', pairB: null }) })),
      recent: [],
      quick: [],
      today: [],
      couple: openPair('me', 'dariya', 'relationship'), newPair: () => this.setState({ screen: 'pair', pairA: 'me', pairB: null }), bySign: () => this.setState({ screen: 'pair', pairMode: 'sign' }), signA: SYM[11], signB: SYM[4],
    };

    const YN = { ru: [['Договориться без спешки', 'Перечитать сообщение перед отправкой', 'Доделать начатое', 'Вечер со своими'], ['Отвечать сгоряча', 'Торопить тех, кто тянет', 'Раздавать обещания', 'Брать новые задачи']], en: [['Agree on things calmly', 'Reread before you hit send', 'Finish what you started', 'An evening with your people'], ['Replying in the heat of the moment', 'Rushing people who stall', 'Making new promises', 'Taking on new tasks']], es: [['Acordar sin prisa', 'Releer antes de enviar', 'Terminar lo empezado', 'Una tarde con los tuyos'], ['Responder en caliente', 'Apurar a quien se demora', 'Hacer promesas nuevas', 'Aceptar tareas nuevas']] };
    const yn = HOME28 ? {yes:['Показать, что уже получилось','Позвать ещё одного попробовать'],no:['Браться за всё на спор','Обещать вернуться через пять минут']} : { yes: (YN[L] || YN.ru)[0], no: (YN[L] || YN.ru)[1] };
    const DPH = ['Например: собеседование', 'Например: важный разговор', 'Например: подписать договор', 'Например: первое свидание', 'Например: стрижка', 'Например: конкурс или розыгрыш'];
    const phK = s.phIdx % DPH.length;
    const datesPh = DPH.map((tx, i) => ({ t: tx, op: i === phK ? '1' : '0', tf: i === phK ? 'translateY(0)' : (i === (phK + DPH.length - 1) % DPH.length ? 'translateY(-16px)' : 'translateY(16px)') }));
    const tarotWord = sky ? 'linear-gradient(135deg,#FFFFFF 0%,#E3EBFF 100%)' : (dark ? 'linear-gradient(135deg,#ECE6FF 0%,#A99BFF 100%)' : 'linear-gradient(135deg,#2B1C86 0%,#6C4FE6 100%)');
    const tarotOrn = sky ? 'rgba(255,255,255,.8)' : (dark ? '#B8A9FF' : '#7C62E8');
    // mood by the chart: the transiting Moon against the natal planets, hour by hour (moon/mood.cjs in the scratchpad)
    const MOOD_DAY = [31, 25, 22, 19, 21, 24, 29, 31, 37, 46, 56, 63, 69, 74, 78, 80, 82, 83]; // 7:00 .. 24:00 on 21 October
    const mfx = (v) => v.toFixed(1);
    const moodGeo = (vals, w, h, pad) => { const n = vals.length; const pts = vals.map((v, i) => [pad + i * (w - 2 * pad) / (n - 1), 8 + (1 - v / 100) * (h - 16)]); const segs = []; for (let i = 0; i < n - 1; i++) { const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2; segs.push('C' + mfx(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + mfx(p1[1] + (p2[1] - p0[1]) / 6) + ' ' + mfx(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + mfx(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + mfx(p2[0]) + ' ' + mfx(p2[1])); } const path = (a, b) => 'M' + mfx(pts[a][0]) + ' ' + mfx(pts[a][1]) + ' ' + segs.slice(a, b).join(' '); return { pts, path, area: (a, b) => path(a, b) + ' L' + mfx(pts[b][0]) + ' ' + h + ' L' + mfx(pts[a][0]) + ' ' + h + ' Z' }; };
    const moodFill = sky ? 'rgba(255,255,255,.5)' : (dark ? 'rgba(124,140,255,.34)' : 'rgba(91,140,255,.26)');
    const moodStroke = (k) => 'url(#nbMoodLine' + k + ')';
    const mgD = moodGeo(MOOD_DAY, 326, 112, 6);
    const moodAt = (g, fi) => { const k = Math.min(Math.floor(fi), g.pts.length - 2), q = fi - k; return [g.pts[k][0] + (g.pts[k + 1][0] - g.pts[k][0]) * q, g.pts[k][1] + (g.pts[k + 1][1] - g.pts[k][1]) * q]; };
    const MOOD_NOTES = { ru: ['легко вспылить', 'мягче', 'тепло, к своим'], en: ['quick to snap', 'softer', 'warm, with your people'], es: ['fácil enfadarse', 'más suave', 'cálido, con los tuyos'] };
    const MOOD_SUM = { ru: 'Утром легко вспылить, после 15:35 отпускает, вечер тёплый.', en: 'Easy to snap in the morning, it eases after 15:35, the evening is warm.', es: 'Por la mañana es fácil enfadarse, después de las 15:35 se suaviza y la tarde es cálida.' };
    const moodNote = (fi, label, below) => { const p = moodAt(mgD, fi); return { t: label, x: mfx(p[0]) + 'px', y: mfx(below ? p[1] + 12 : p[1] - 31) + 'px', bg: sky ? 'rgba(255,255,255,.92)' : c.page, fg: sky ? '#1747B8' : ink.fg }; };
    const nowP = moodAt(mgD, 2.68);
    const mNotes = MOOD_NOTES[L] || MOOD_NOTES.ru;
    const mood = { line: mgD.path(0, 17), area: mgD.area(0, 17), stroke: moodStroke('D'), fillTop: moodFill, nowL: mfx(nowP[0]) + 'px', nowT: mfx(nowP[1]) + 'px', nowLabelT: mfx(nowP[1] + 10) + 'px', now: L === 'ru' ? 'сейчас' : (L === 'en' ? 'now' : 'ahora'), hi: L === 'ru' ? 'легче' : (L === 'en' ? 'easier' : 'más fácil'), lo: L === 'ru' ? 'напряжённее' : (L === 'en' ? 'tenser' : 'más tenso'), notes: [moodNote(4, mNotes[0], false), moodNote(8.58, mNotes[1], false), moodNote(14, mNotes[2], true)], ticks: [8, 11, 14, 17, 20, 23].map((h0) => ({ t: h0 + ':00', x: mfx(6 + (h0 - 7) * 314 / 17) + 'px' })), sum: MOOD_SUM[L] || MOOD_SUM.ru };


    const tdc = { img:dayFace,
      done: !!s.cardDone, closed: !s.cardDone,
      name:cardLabel,
      sub: s.cardDone ? caption : 'Открой карту дня сейчас!',
      subFg: s.cardDone ? ink.fg : c.accent, subW: s.cardDone ? '96px' : '110px',
      go: () => this.setState({ card: s.cardDone ? 2 : 0, cardFromChat:false, popup: null }),
    };
    const tvK = s.todayV || '';
    const MF = { low: { col: '#E5533D', bg: 'rgba(229,83,61,.10)', mouth: 'M8.6 18.3q4.4-3.6 8.8 0' }, mid: { col: '#D99A1E', bg: 'rgba(217,154,30,.12)', mouth: 'M9 16.8h8' }, hi: { col: '#16A34A', bg: 'rgba(22,163,74,.10)', mouth: 'M8.4 15.2q4.6 4.4 9.2 0' } };
    const tvFaces = [['Утро', 'легко вспылить', 'low'], ['День', HOME28 ? 'легче договориться' : 'отпускает после 15:35', 'mid'], ['Вечер', 'тепло, к своим', 'hi'], ['Ночь', 'спокойно', 'hi']].map(([t0, w, l]) => Object.assign({ t: t0, w }, MF[l]));
    const tv = {
      on: !!tvK, off: !tvK, a: tvK === 'a', b: tvK === 'b', c: tvK === 'c',
      whyM: tvK === 'c' ? '16px auto 0' : '16px 20px 0',
      titleLower: t.dayTitle || '',
      titleGrad: 'linear-gradient(' + ink.fg + ',' + ink.fg + ')',
      faces: tvFaces, now: tvFaces[0],
      moodOpen: !!s.moodOpen, moodChart: !tvK || (tvK === 'a' && !!s.moodOpen),
      moodBtn: s.moodOpen ? 'Свернуть' : 'По часам', moodTf: s.moodOpen ? 'rotate(180deg)' : 'none',
      moodToggle: () => this.setState({ moodOpen: !this.state.moodOpen }),
      numGrad: tvK === 'b' ? 'linear-gradient(160deg,#34D399 0%,#0E7490 100%)' : (tvK === 'c' ? 'linear-gradient(' + ink.fg + ',' + ink.fg + ')' : 'linear-gradient(160deg,#FBBF24 0%,#EA580C 100%)'),
      numFont: tvK === 'c' ? "'Cormorant Garamond', Georgia, serif" : 'inherit', numSize: tvK === 'c' ? '66px' : '60px', numW: tvK === 'c' ? '700' : '300',
      rBorder: tvK === 'b' ? 'rgba(239,68,68,.35)' : (tvK === 'c' ? 'rgba(239,68,68,.25)' : 'rgba(239,68,68,.4)'),
      rAnim: tvK === 'a' ? 'nbRetroGlow 4s ease-in-out infinite' : 'none',
      rFill: tvK === 'b' ? 'nbRetroFill 5s ease-in-out infinite' : 'none', rFillOp: tvK === 'b' ? '0' : '0',
      retroOpen: () => this.setState({ popup: 'retroNow' }),
      btnH: tvK === 'b' ? '50px' : '42px', btnBg: tvK === 'b' ? ctaTheme.cta : ink.btnBg, btnFg: tvK === 'b' ? ctaTheme.fg : ink.btnFg, btnSh: tvK === 'b' ? ctaTheme.shadow : ink.btnShadow, btnBorder: tvK === 'b' ? 'transparent' : ink.btnBorder,
    };
    const weekMood=HOME28?MOOD_35.slice(28):MOOD_35.slice(0,7);
    const mgW = moodGeo(weekMood, 326, 92, 14), wLock = !plusOn;
    const moodDot = (p, kind) => ({ x: mfx(p[0]) + 'px', y: mfx(p[1]) + 'px', sz: kind === 'now' ? '12px' : '8px', m: kind === 'now' ? '-6px 0 0 -6px' : '-4px 0 0 -4px', bg: kind === 'now' ? c.page : (kind === 'off' ? ink.faint : (kind === 'good' ? '#16A34A' : (kind === 'bad' ? '#EF4444' : '#3B82F6'))), ring: kind === 'now' ? '0 0 0 3px #5B8CFF' : 'none' });
    const moodW = { lock: wLock, solid: mgW.path(0, wLock ? wkOff : 6), dashed: '', dashOp: '0', area: mgW.area(0, wLock ? wkOff : 6), stroke: moodStroke('W'), fillTop: moodFill, dots: mgW.pts.map((p, i) => moodDot(p, i === wkOff ? 'now' : (weekMood[i] >= 65 ? 'good' : (weekMood[i] <= 35 ? 'bad' : 'on')))).filter((d0, i) => !(wLock && i > wkOff)), ticks: WDS.map((w0, i) => ({ t: w0, x: mfx(mgW.pts[i][0]) + 'px', tf: 'translateX(-50%)', fw: i === wkOff ? '700' : '500', fg: i === wkOff ? ink.fg : ink.fg4 })), sum: liveWeekRange };
    const monthMood = MOOD_35.slice(0, Math.min(MOOD_35.length, curMonthSlice0.len));
    const currentMoodIndex = Math.min(monthMood.length - 1, Math.max(0, mskTodayD - 1));
    const mgM = moodGeo(monthMood, 326, 92, 8), mLock = !plusOn;
    const mFut = monthMood.map((v, i) => [v, i]).filter((p) => p[1] > currentMoodIndex);
    const mTop = mFut.slice().sort((a, b) => b[0] - a[0]).slice(0, 4).map((p) => p[1]), mLow = mFut.slice().sort((a, b) => a[0] - b[0]).slice(0, 3).map((p) => p[1]);
    const fmtDays = (idx) => { const a = idx.slice().sort((x0, y0) => x0 - y0).map((i) => i + 1); return (a.length > 1 ? a.slice(0, -1).join(', ') + ' и ' + a[a.length - 1] : (a[0] || mskTodayD)) + ' ' + MGEN[curMonNum - 1]; };
    const mShortLabel = MGEN[curMonNum - 1].slice(0, 3);
    const moodM = { lock: mLock, solid: mgM.path(0, mLock ? currentMoodIndex : monthMood.length - 1), dashed: '', dashOp: '0', area: mgM.area(0, mLock ? currentMoodIndex : monthMood.length - 1), stroke: moodStroke('M'), fillTop: moodFill, dots: (mLock ? [] : mTop.map((i) => moodDot(mgM.pts[i], 'good')).concat(mLow.map((i) => moodDot(mgM.pts[i], 'bad')))).concat([moodDot(mgM.pts[currentMoodIndex], 'now')]), ticks: [[0, '1 ' + mShortLabel], [6, '7'], [13, '14'], [20, '21'], [Math.min(monthMood.length - 1, 27), '28']].filter((tk) => tk[0] < mgM.pts.length).map((tk, k) => ({ t: tk[1], x: mfx(mgM.pts[tk[0]][0]) + 'px', tf: k ? 'translateX(-50%)' : 'none', fw: '500', fg: ink.fg4 })), sum: 'На графике дни с 1 по ' + curMonthSlice0.len + ' ' + MGEN[curMonNum - 1] + '.' };
    const moodOf = (cd) => { const idx = Math.max(0, (Number(cd[0] || 1) - 1) % MOOD_35.length); const v = MOOD_35[idx]; return v >= 70 ? 'тёплая и лёгкая' : v >= 50 ? 'спокойная и добрая' : v >= 35 ? 'чуть переменчивая' : 'чуткая - береги нервы'; };
    const PROMO = { gift: [STK.gift, 'Подари Premium другу', 'Открытка придёт в день, который выберешь, и откроет ему всё в NEBO', () => this.setState({ screen: 'gift' })], guide: [P('cb36ecd5fc8e6f4c9b386ee96d38616c'), 'Справочник неба', 'Что значат планеты, дома и аспекты, простыми словами', () => this.setState({ screen: 'guide' })], poster: [STK.poster, 'Постер «Небо в день рождения»', 'Звёзды над твоим городом в минуту рождения: для печати и обоев', () => this.setState({ popup: 'poster' })], year: [STK.calendar, 'Год вперёд', 'Твой год по карте, месяц за месяцем', () => this.setState({ screen: 'year' })] };
    const pr0 = PROMO[s.promo] || PROMO.guide;
    const PROMO_TX = { en: { gift: ['Gift Premium to a friend', 'A card arrives on the day you pick and opens all of NEBO for them'], guide: ['Sky guide', 'What planets, houses and aspects mean, in plain words'], poster: ['Poster: your birthday sky', 'The stars over your city at the minute you were born, to print and as a wallpaper'], year: ['Year ahead', 'Your year by your chart, month by month'] }, es: { gift: ['Regala Premium a un amigo', 'La tarjeta llega el día que elijas y le abre todo NEBO'], guide: ['Guía del cielo', 'Qué significan planetas, casas y aspectos, en palabras sencillas'], poster: ['Póster: el cielo de tu cumpleaños', 'Las estrellas sobre tu ciudad en el minuto en que naciste, para imprimir y de fondo'], year: ['El año por delante', 'Tu año según tu carta, mes a mes'] } }[L];
    const prTx = PROMO_TX ? PROMO_TX[PROMO[s.promo] ? s.promo : 'guide'] : null;
    const promo = { stk: pr0[0], title: prTx ? prTx[0] : pr0[1], text: prTx ? prTx[1] : pr0[2], go: pr0[3] };
    // popups
    const stepCols = ['#5468CF', '#16A34A', '#E8743F'];
    const steps3 = (arr) => arr.map((p, i) => ({ n: i + 1, label: p[0], text: p[1], bg: stepCols[i] }));
    const btn = (label, go, kind, price) => { const sb = splitBolt(label); return { label, hasBolt: sb.hasBolt, pre: sb.pre, bolt: sb.bolt, post: sb.post, go, cls: kind === 'primary' ? 'nbCta' : '', shadow: kind === 'primary' ? ctaTheme.shadow : 'none', h: kind === 'link' ? '40px' : '54px', bg: kind === 'primary' ? ctaTheme.cta : kind === 'danger' ? c.red : kind === 'secondary' ? c.fill : 'transparent', fg: kind === 'primary' ? ctaTheme.fg : kind === 'danger' ? '#ffffff' : kind === 'secondary' ? c.label : c.accent, fw: kind === 'link' ? '600' : '600', justify: price ? 'space-between' : 'center', hasPrice: !!price, price: price || '' }; };
    const close = () => this.setState({ popup: null });
    const now=Date.now(),hourMs=3600000,dayMs=24*hourMs;
    const moscowDate=at=>new Date(at+3*hourMs).toISOString().slice(0,10);
    const todayKp=moscowDate(now);
    const locale=localText('ru-RU','en-GB','es-ES');
    const shortDate=iso=>__fmtDate(new Date(iso+'T12:00:00Z'), locale, {day:'numeric',month:'long',timeZone:'UTC'});
    const kpLevel=k=>k>=7?'strong':k>=5?'storm':k>=4?'active':'quiet';
    const kpNumber=n=>__fmtNum(n, locale, {maximumFractionDigits:1});
    const weather=s.kpWeather || {hourly:[],weekly:[]};
    const kpRows=date=>weather.hourly.filter(row=>moscowDate(Date.parse(row[0]+'Z'))===date);
    const dayKp=kpRows(todayKp);
    const currentPoint=dayKp.filter(row=>row[2]!=='predicted' && Date.parse(row[0]+'Z')<=now).at(-1)
      || dayKp.filter(row=>Date.parse(row[0]+'Z')<=now).at(-1)
      || dayKp[0]
      || (weather.weekly.find(([iso])=>iso===todayKp) ? [todayKp+'T09:00:00', weather.weekly.find(([iso])=>iso===todayKp)[1], 'predicted'] : null);
    const observationLabel=currentPoint?.[2]==='estimated'?localText('оценка','estimate','estimación'):currentPoint?.[2]==='predicted'?localText('прогноз','forecast','pronóstico'):localText('измерение','measured','medición');
    const kpStorm=!!currentPoint && currentPoint[1]>=5;
    const kpHomeText=!currentPoint?localText('Ждём данные за сегодня','Waiting for today’s data','Esperando datos de hoy'):
      currentPoint[1]>=7?localText('Сильная магнитная буря','Strong magnetic storm','Tormenta magnética fuerte'):
      kpStorm?localText('Магнитная буря','Magnetic storm','Tormenta magnética'):
      currentPoint[1]>=4?localText('Повышенная активность','Elevated activity','Actividad elevada'):localText('Спокойно','Quiet','En calma');
    const kpHomeNumber=currentPoint?kpNumber(currentPoint[1]):'';
    const kpValueLabel=currentPoint?'Kp '+kpHomeNumber+' '+localText('из 9','of 9','de 9'):'';
    const kpHomeDate=shortDate(todayKp)+(currentPoint?.[2]==='estimated'?' · '+localText('данные NOAA','NOAA est.','NOAA est.'):'');
    const kpTime=row=>String((Number(row[0].slice(11,13))+3)%24).padStart(2,'0');
    const currentSummary=currentPoint?kpHomeText+'. Kp '+kpNumber(currentPoint[1])+' '+localText('из 9','of 9','de 9')+' · '+observationLabel+' '+kpTime(currentPoint)+':00 МСК.':kpHomeText+'.';
    const p = s.popup;
    let pop = null;
    const base = { on: true, hasBigNum: false, bigNum: '', bigNumGrad: '', hasStones: false, stones: [], hasTip: false, tipOver: '', tipText: '', hasBtnStyles: false, btnStyles: [], hasWall: false, wallImg: '', posterImg: '', posterFilter: 'none', posterMark: false, posterWallOn: false, posterPosterOn: true, posterViews: [], posterFrameBg: 'linear-gradient(135deg,#2A2A30,#141417)', posterMatBg: '#FBFAF7', posterThemes: [], posterSecure: '', hasPlusCard: false, hasBigDate: false, bigD: '', bigM: '', hasConfetti: false, hasVocAnim: false, hasPets: false, hasAvas: false, hasCode: false, shareSpread: false, shareSingle: true, spreadCards: [], textFs: '15px', textFg: c.label2, shareConst: '', shareCStars: [], shareStars: [], conf: [], hasConsent: false, consentOn: false, consentText: '', consentToggle: () => null, hasPoster: false, hasLink: false, link: '', copyLink: () => null, hasOptions: false, options: [], hasShare: false, shareImg: '', shareOver: '', shareTitle: '', shareText: '', hasBrand: false, brandBg: '', brandText: '', brandR: '50%', brandFs: '28px', hasSpin: false, hasAvatar: false, hasSticker: false, sticker: '', icon: false, iconBg: c.accentSoft, iconFg: c.accent, iconPath: ic.sparkle, why: false, hasTitle: true, hasOver: false, over: '', title: '', hasText: false, text: '', align: 'left', hasSteps: false, steps: [], hasBullets: false, bullets: [], hasExample: false, example: '', exampleOver: '', hasBonus: false, hasRows: false, rows: [], hasStars: false, stars: [], hasTextarea: false, hasFields: false, hasSuggest: false, suggest: [], hasNotif: false, buttons: [] };
    if (p === 'why') pop = Object.assign({}, base, { why: true, hasOver: true, over: t.why, title: 'Луна прошла твой Меркурий', hasSteps: true, steps: steps3([['На небе', 'Утром Луна прошла место, где при твоём рождении стоял Меркурий, планета мыслей и разговоров.'], ['Для тебя', 'Ты ясно понимаешь, чего хочешь, и легко это объясняешь. Тебя слушают.'], ['Что делать', 'Договорись о том, что давно висит, только без спешки: до обеда Луна задевает твой Марс, и терпения мало. После 15:35 она уйдёт в Рыбы, станет мягче.']]), buttons: [btn('Понятно', close, 'primary')] });
    if (p && p.indexOf('nmr_') === 0) { const it = nmr.items.filter((x0) => x0.k === p.slice(4))[0] || nmr.items[0]; pop = Object.assign({}, base, { hasBigNum: true, bigNum: it.n, bigNumGrad: 'linear-gradient(160deg,#F59E0B,#EA580C)', hasOver: true, over: it.over, title: it.title, hasText: true, text: it.text, textFs: '16px', textFg: c.label, hasTip: true, tipOver: 'Как посчитали', tipText: it.how, buttons: [btn('Понятно', close, 'primary')] }); }
    else if (p === 'bundleYear') pop = Object.assign({}, base, { hasSticker: true, sticker: STK.tarot, hasOver: true, over: 'Расклады Таро и рун', title: plusOn ? 'Дополнительные расклады' : 'NEBO Premium или пакет раскладов', hasBullets: true, bullets: plusOn ? ['Три дополнительных расклада Таро или рун', 'Не сгорают и действуют в любой день', 'Честная раздача с проверкой SHA-256'] : ['В NEBO Premium входит 15 раскладов Таро и рун каждый месяц', 'Или возьми пакет из 3 раскладов - они не сгорают', 'Честная раздача с проверкой SHA-256'], buttons: plusOn ? [btn('Купить 3 расклада', () => this.pay('spread', '3 расклада таро или рун', px('spread_3', '49 ₽')), 'primary', px('spread_3', '49 ₽')), btn('Позже', close, 'link')] : [btn('Открыть NEBO Premium', () => this.setState({ popup: null, screen: 'plus' }), 'primary', fromIntroLabel), btn('Купить 3 расклада · ' + px('spread_3', '49 ₽'), () => this.pay('spread', '3 расклада таро или рун', px('spread_3', '49 ₽')), 'link')] });
    else if (p === 'frAsk') pop = Object.assign({}, base, { icon: true, iconPath: ic.bell, iconBg: c.accentSoft, iconFg: c.accent, hasOver: true, over: 'Дария теперь в твоих людях', title: 'Присылать уведомления про Дарию?', hasText: true, text: 'Только тёплые поводы, не чаще раза в неделю. Можно поменять в её профиле.', hasBullets: true, bullets: ['Хорошие дни вместе: когда легко договориться или встретиться', 'Её день рождения: напомним накануне', 'Её новые сообщения'], buttons: [btn('Присылать', () => { close(); this.toast('Будем напоминать про Дарию'); }, 'primary'), btn('Не надо', close, 'link')] });
    else if (p === 'voc') pop = Object.assign({}, base, { hasVocAnim: true, hasOver: true, over: 'сегодня с ' + mz.vocFrom + ' до ' + mz.vocTo, title: 'Что такое «Луна без курса»', hasSteps: true, steps: steps3([['Простыми словами', 'Луна за два-три дня проходит один знак зодиака и по пути «встречается» с планетами. После последней встречи она какое-то время идёт в пустоту, пока не перейдёт в следующий знак. Это и есть Луна без курса.'], ['Сегодня', 'С ' + mz.vocFrom + ' до ' + mz.vocTo + '. Потом Луна переходит в Рыбы.'], ['Что делать', 'Обычные дела делай спокойно. А новое лучше начать после ' + mz.vocTo + ': покупки, договоры, посадки, первое свидание. По примете начатое в эти часы часто буксует.']]), buttons: [btn('Понятно', close, 'primary')] });
    else if (p === 'retroNow') pop = Object.assign({}, base, { icon: true, iconPath: ic.retro, iconBg: 'rgba(239,68,68,.14)', iconFg: '#DC2626', hasOver: true, over: 'идёт сейчас · до 13 ноября', title: 'Ретроградный Меркурий', hasSteps: true, steps: steps3([['Что происходит', 'С 24 октября по 13 ноября с Земли кажется, что Меркурий развернулся и ползёт по небу в обратную сторону. Это обман зрения, как с соседним поездом. Меркурий отвечает за разговоры, переписку, договоры и поездки, поэтому в эти недели люди чаще путаются в словах, сроках и билетах.'], ['Для тебя', 'Он идёт по твоему первому дому, это ты сам и то, как тебя видят: тебя чаще поймут не так. Говори проще, перечитывай сообщения перед отправкой и оставляй запас времени на дорогу.'], ['Для Рыб', 'Хорошее время вернуться к старым делам и людям, доделать начатое. Крупные покупки и важные решения лучше отложить до 13 ноября.']]), hasTip: true, tipOver: 'Куда заглянуть', tipText: 'Если впереди важный разговор, проверь совместимость с этим человеком. Если мучает решение, задай вопрос Таро.', buttons: [btn('Проверить совместимость', () => this.setState({ popup: null, screen: 'pair', pairMode: 'date' }), 'primary'), btn('Спросить Таро', () => this.setState({ popup: null, screen: 'mine', seg: 'tarot', tarotSample: false })), btn('Закрыть', close, 'link')] });
    else if (p === 'info') pop = Object.assign({}, base, { icon: true, iconPath: ic.retro, iconBg: 'rgba(240,138,60,.14)', iconFg: '#E8743F', hasOver: true, over: 'через 3 дня', title: 'Скоро ретроградный Меркурий', hasSteps: true, steps: steps3([['На небе', 'С 24 октября по 13 ноября с Земли будет казаться, что Меркурий развернулся и ползёт по небу в обратную сторону. Это обман зрения, как с соседним поездом. Меркурий отвечает за разговоры, договоры и поездки, поэтому в эти недели чаще путаются в словах и сроках.'], ['Для тебя', 'Он пройдёт твой первый дом: тебя чаще поймут не так, а планы придётся переносить.'], ['Что делать', 'Если нужно подписать важный документ, сделай это до пятницы. Во время ретро перечитывай сообщения перед отправкой.']]), buttons: [btn('Понятно', close, 'primary')] });
    if (p === 'btnStyle') pop = Object.assign({}, base, { title: 'Цвет кнопок', hasText: true, text: 'Так будут выглядеть главные кнопки во всём приложении. Поменять можно в любой момент.', hasBtnStyles: true, btnStyles: [['night', 'Ночное небо', 'Тёмно-синие со звёздами, по умолчанию'], ['ink', 'Чёрные', 'Строго и спокойно. В тёмной теме светлые'], ['gold', 'Золото', 'Тёплые, с тёмным текстом'], ['light', 'Светлые', 'Белые с тёмным текстом, легко и воздушно']].map((x) => { const v = CTA_ALL[x[0]], on = s.btnStyle === x[0]; return { label: x[1], sub: x[2], bg: v[0], sh: v[1], fg: v[2], on, ring: on ? 'inset 0 0 0 2px ' + c.accent : 'none', radio: on ? '6px solid ' + c.accent : '2px solid ' + c.label3, pick: () => this.setState({ btnStyle: x[0] }) }; }), buttons: [btn('Готово', close, 'primary')] });
    const rowsOf = (list, hi) => list.map((x, i) => ({ k: x[0], v: String(x[1]), vc: i === hi ? c.accent : c.label, border: i ? '1px solid ' + c.sep : '0' }));
    const PYTH_M = /^pyth_(\d+)$/.exec(p || '');
    if (PYTH_M && PY[Number(PYTH_M[1])]) {
      const pIdx = Number(PYTH_M[1]);
      const pCell = PY[pIdx];
      const rd = getPythCellReading(pIdx, pCell[2]);
      pop = Object.assign({}, base, {
        hasBigNum: true,
        bigNum: pCell[2] > 0 ? pCell[0] : '0',
        bigNumGrad: pCell[2] >= 3 ? 'linear-gradient(160deg,#5B4FE0,#8B5CF6)' : (pCell[2] === 0 ? 'linear-gradient(160deg,#94A3B8,#64748B)' : popNumGrad),
        hasOver: true,
        over: 'Квадрат Пифагора · ' + rd.level,
        title: rd.title,
        hasText: true,
        text: rd.summary,
        textFs: '15.5px',
        textFg: c.label,
        hasSteps: true,
        steps: [
          { n: '1', label: 'На что опереться', text: rd.strength, bg: c.green },
          { n: '2', label: 'На что обратить внимание', text: rd.watch, bg: c.accent },
        ],
        hasTip: true,
        tipOver: 'Как посчитали',
        tipText: 'Посчитали, сколько раз цифра ' + (pIdx + 1) + ' встречается в дате рождения и рабочих числах квадрата' + (who.num && who.num.pyNums ? ' (' + who.num.pyNums + ')' : '') + '.',
        buttons: [btn('Понятно', close, 'primary')],
      });
    }
    if (p === 'dayNumber') {
      const dnRich = NUM_DAY_RICH[myPD - 1] || NUM_DAY_RICH[0];
      pop = Object.assign({}, base, {
        icon: false, hasBigNum: true, bigNum: String(myPD), bigNumGrad: popNumGrad,
        hasOver: true, over: 'Твоё число дня · ' + homeDate.label,
        title: dnRich.title,
        hasText: true, text: dnRich.short,
        hasSteps: true,
        steps: [
          { n: '1', label: 'Что делать сегодня', text: dnRich.doText, bg: c.green },
          { n: '2', label: 'Чего лучше избегать', text: dnRich.avoidText, bg: '#E57C23' },
        ],
        hasRows: true, rows: rowsOf([['Личный год ' + homeDate.year, myPY], ['Личный месяц, ' + homeDate.monthName, myPM], ['Число дня, ' + homeDate.day + '-е', myPD]], 2),
        hasTip: true, tipOver: 'Как считаем', tipText: 'Складываем день и месяц рождения с годом: ' + myCalc + '. Это личный год. К нему прибавляем месяц и число, поэтому число дня у каждого своё.',
        buttons: [btn('Все мои числа', () => this.setState({ popup: null, screen: 'mine', seg: 'numbers', chartOf: 'me' }), 'primary'), btn('Понятно', close, 'link')],
      });
    }
    if (p === 'numFull_month') {
      const mRec = NUM_MONTH[nPM - 1] || NUM_MONTH[0];
      pop = Object.assign({}, base, {
        icon: false, hasBigNum: true, bigNum: String(nPM), bigNumGrad: 'linear-gradient(160deg,#F59E0B,#EA580C)',
        hasOver: true, over: numV.monthOver,
        title: mRec[0],
        hasText: true, text: mRec[1],
        hasRows: true, rows: rowsOf([['Личный год ' + homeDate.year, nPY], ['Личный месяц, ' + homeDate.monthName, nPM], ['Число дня сегодня', nPD]], 1),
        buttons: [btn('Все 12 месяцев ' + homeDate.year, () => this.setState({ popup: 'numFull_year' }), 'primary'), btn('Понятно', close, 'link')],
      });
    }
    if (p === 'dayRune') pop = Object.assign({}, base, { icon: false, hasStones: true, stones: [bigStone(dayRuneS.d)], hasOver: true, over: 'Руна дня · '+homeDate.label, title: dayRuneS.name + ' · ' + dayRuneS.kw, textFs: '17.5px', textFg: c.label, hasText: true, text: dayRuneS.text, hasTip: true, tipOver: 'Совет на сегодня', tipText: dayRuneS.advice, buttons: [btn('Понятно', close, 'primary')] });
    const RUM = /^rune_(\d+)$/.exec(p || '');
    if (RUM && RUNES[Number(RUM[1])]) { const r0 = RUNES[Number(RUM[1])]; pop = Object.assign({}, base, { icon: false, hasStones: true, stones: [bigStone(r0[3])], hasOver: true, over: 'Руна ' + (Number(RUM[1]) + 1) + ' из 24', title: r0[1] + ' · ' + r0[2], hasText: true, text: r0[4], hasTip: true, tipOver: 'Совет, если выпала', tipText: r0[5], buttons: [btn('Понятно', close, 'primary')] }); }
    if (p === 'buyRunes') pop = Object.assign({}, base, { icon: false, hasStones: true, stones: RR.cast.map((x, i) => ({ d: stoneOf(x[1]).d, w: '52px', h: '62px', gw: '22px', gh: '33px', rot: ['-8deg', '3deg', '9deg'][i], delay: (i * 0.8) + 's' })), hasOver: true, over: '3 расклада таро или рун', title: plusOn ? 'Дополнительные расклады' : 'Три руны: что было, что есть, к чему идёт', hasBullets: true, bullets: ['Три дополнительных расклада Таро или рун', 'Не сгорают и действуют в любой день', 'Честная раздача с проверкой SHA-256', 'Толкование Астролога-Таролога NEBO под твой вопрос'], hasExample: !plusOn, exampleOver: 'Пример: «Что есть · Райдо»', example: RR.cast[1][2], buttons: [btn('Купить 3 расклада', () => this.pay('runes', '3 расклада таро или рун', px('spread_3', '49 ₽')), 'primary', px('spread_3', '49 ₽')), plusOn ? btn('Не сейчас', close, 'link') : btn('Или всё в Premium · ' + fromIntroLabel, () => this.setState({ popup: null, screen: 'plus' }), 'link')] });
    if (p === 'buyNumbers') { pop = Object.assign({}, base, { icon: true, iconPath: 'M9.5 4L7.5 20M16.5 4l-2 16M4.5 9h15M3.5 15h15', hasOver: true, over: 'NEBO Premium', title: 'Все числа и прогнозы в Premium', hasBullets: true, bullets: NUM_FULL, buttons: [btn('Открыть всё в Premium', () => this.setState({ popup: null, screen: 'plus' }), 'primary', fromIntroLabel), btn('Позже', close, 'link')] }); }
    if (p === 'numFull_year') pop = Object.assign({}, base, { icon: false, hasBigNum: true, bigNum: String(nPY), bigNumGrad: popNumGrad, hasOver: true, over: (isMe ? 'Твой' : PRN.pos) + ' ' + homeDate.year + ' по месяцам', title: who.num.yearTitle, hasText: true, text: who.num.yearText + ' Внутри года у каждого месяца своё число (выделен текущий месяц):', hasRows: true, rows: rowsOf(NUM_MONTHS.map((mn, i) => { const n = pmOf(nk, i + 1); return [mn, n + ' · ' + NUM_MONTH_SHORT[n - 1]]; }), homeDate.month - 1), buttons: [btn('Понятно', close, 'primary')] });
    if (p === 'numFull_pairs') {
      const pairKeys = REAL
        ? ['me'].concat((REAL_PEOPLE || []).map((p0) => p0.key)).filter((k) => k !== nk && BD[k])
        : ['me', 'dariya', 'nika', 'mark', 'artem'].filter((k) => k !== nk);
      const pairRows = pairKeys.map((k) => {
        const labelName = k === 'me' ? (s.uname || (REAL && REAL.me && REAL.me.name) || 'Михаил') : ((WHO[k] && WHO[k].name) || (PP[k] && PP[k].name) || 'Близкий');
        return [labelName + ' · ' + lpOf(k), NUM_PAIR[numPairKey(lpOf(nk), lpOf(k))][0]];
      });
      const hasSavedPairs = pairRows.length > 0;
      pop = Object.assign({}, base, {
        icon: true, iconPath: ic.people, hasOver: true, over: 'Пары по числам',
        title: (isMe ? 'Твоё' : PRN.pos) + ' число судьбы ' + lpOf(nk),
        hasText: true,
        text: hasSavedPairs
          ? 'Числа делятся на три семьи: 1, 5, 7 про свободу и ум, 2, 4, 8 про дело и порядок, 3, 6, 9 про чувства и заботу. Внутри семьи легко, а между семьями люди дополняют друг друга.'
          : 'Числа делятся на три семьи: 1, 5, 7 про свободу и ум, 2, 4, 8 про дело и порядок, 3, 6, 9 про чувства и заботу. Добавь близкого в «Мои карты» или проверь пару в «Совместимости», и здесь появится сравнение ваших чисел.',
        hasRows: hasSavedPairs,
        rows: hasSavedPairs ? rowsOf(pairRows, -1) : [],
        buttons: hasSavedPairs
          ? [btn('Сравнить пару целиком', () => this.setState({ popup: null, screen: 'pair', pairMode: 'date' }), 'primary'), btn('Понятно', close, 'link')]
          : [btn('Добавить близкого', () => this.setState({ popup: 'addChart' }), 'primary'), btn('Сравнить пару в «Совместимости»', () => this.setState({ popup: null, screen: 'pair', pairMode: 'date' }), 'link')],
      });
    }
    if (p === 'numFull_name') pop = Object.assign({}, base, { icon: false, hasBigNum: true, bigNum: String(nn.n), bigNumGrad: popNumGrad, hasOver: true, over: 'Число имени · ' + nName, title: NUM_NAME[nn.n - 1][0], hasText: true, text: numV.nameText, hasSteps: true, steps: [{ n: '1', label: 'Сильная сторона', text: NUM_NAME_GROW[nn.n - 1][0], bg: c.green }, { n: '2', label: 'Над чем работать', text: NUM_NAME_GROW[nn.n - 1][1], bg: c.accent }], buttons: [btn('Понятно', close, 'primary')] });
    const CHK = /^(planet|house|sign|asp)_(.+)$/.exec(p || '');
    if (CHK || p === 'guideItem' || p === 'aspects') {
      const pwKey = (s.screen === 'guide' || p === 'guideItem') ? 'me' : (WHO[s.chartOf] ? s.chartOf : 'me');
      const kind = p === 'guideItem' ? 'planet' : p === 'aspects' ? 'aspects' : CHK[1];
      const key = p === 'guideItem' ? s.guideItem : p === 'aspects' ? '' : (kind === 'planet' ? CHK[2] : Number(CHK[2]));
      const it = chartCard(kind, key, pwKey);
      if (it) pop = Object.assign({}, base, { hasSticker: !!it.sticker, sticker: it.sticker || '', icon: !!it.icon, iconPath: it.iconPath || ic.sparkle, hasBigDate: !!it.bigD, bigD: it.bigD || '', bigM: it.bigM || '', hasOver: true, over: it.over, title: it.title, hasText: !!it.text, text: it.text || '', hasSteps: !!it.steps, steps: it.steps ? steps3(it.steps) : [], hasRows: !!it.rows, rows: it.rows || [], buttons: [btn('Понятно', close, 'primary')].concat(it.more ? [btn(it.more[0], it.more[1], 'link')] : []) });
    }
    if (p === 'buyNatal' || p === 'buyMatrix' || p === 'buyPerson' || p === 'buyPair' || p === 'buyOther') {
      const B = { buyNatal: ['Натальная карта · навсегда', 'Открой все 12 глав о себе', ['Характер, чувства и как ты общаешься', 'Деньги, работа и призвание', 'Любовь, семья и куда расти', '«Почему так» к каждому выводу'], 'Пример из главы «Деньги»', 'Деньги к тебе приходят через людей, а не через жёсткий расчёт. Лучше всего ты зарабатываешь там, где можешь помогать и', px('natal_full', '99 ₽'), ic.wheel], buyMatrix: ['Матрица судьбы · навсегда', 'Открой всю матрицу', ['Таланты, деньги и любовь', 'Что тянется из прошлого и линии рода', 'Ресурсы и годы жизни', 'Классическая методика, простые слова'], 'Пример: раздел «Деньги»', 'Твоя денежная точка 9: деньги приходят, когда ты делаешь что-то со смыслом, а не ради', px('natal_full', '390 ₽'), ic.sparkle], buyOther: ['Карта человека · навсегда', 'Всё ' + who.about, ['Все 12 глав: характер, чувства, деньги, работа', 'Как с ' + (who.sex === 'f' ? 'ней' : 'ним') + ' говорить и мириться', 'Матрица и числа по ' + (who.sex === 'f' ? 'её' : 'его') + ' дате', 'Пересчитаем, если добавишь точное время'], 'Пример из главы «Как ' + (who.sex === 'f' ? 'она' : 'он') + ' общается»', who.ch1.p3, px('person_reading', who.price), ic.wheel], buyPair: ['Разбор пары · навсегда', pairNames, ['Ответы на все вопросы про вас двоих', 'Кто на кого как влияет', 'Когда лучше поговорить', 'Почему так: связи двух карт'], 'Пример: «Из-за чего вы ссоритесь?»', 'Чаще всего из-за внимания: одному важно, чтобы его замечали, второй уходит в себя и молчит. Короткое «я рядом, просто устал» снимает половину ссор', px('person_reading', '49 ₽'), ic.rings2], buyPerson: ['Разбор человека · навсегда', 'Всё о Дарии', ['Как она любит и что её злит', 'Работа, деньги и как с ней говорить', 'Что ей подарить', 'Обновляется, если она добавит время'], 'Пример: «Как она любит»', 'Ярко и щедро. Ждёт того же в ответ: если ты холоднее, она решит, что', px('person_reading', '49 ₽'), ic.people] }[p];
      pop = Object.assign({}, base, { icon: true, iconPath: B[6], hasOver: true, over: B[0], title: B[1], hasBullets: true, bullets: B[2], hasExample: true, exampleOver: B[3], example: B[4], hasBonus: p === 'buyNatal', buttons: [btn('Открыть всё в Premium', () => this.setState({ popup: null, screen: 'plus', plan: 'month' }), 'primary', fromIntroLabel), btn('Только этот разбор · ' + B[5], () => this.pay(p, B[0], B[5]), 'link')] });
    }
    if (p === 'otherSuccess') pop = Object.assign({}, base, { icon: true, iconPath: ic.check, iconBg: c.greenSoft, iconFg: c.green, title: who.title + ' открыта', hasText: true, text: 'Все 12 глав ' + who.about + ' теперь твои навсегда.', align: 'center', buttons: [btn('Читать', close, 'primary')] });
    if (p === 'pairSuccess') pop = Object.assign({}, base, { icon: true, iconPath: ic.check, iconBg: c.greenSoft, iconFg: c.green, title: 'Разбор пары открыт', hasText: true, text: pairNames + ': все темы теперь твои навсегда.', align: 'center', buttons: [btn('Читать', close, 'primary')] });
    if (p === 'signin') {
      const purchase = s.purchaseAfterSignIn;
      const dismiss = () => this.setState({ popup: purchase ? s.beforePurchaseSignIn || null : null, purchaseAfterSignIn: null, beforePurchaseSignIn: null });
      pop = Object.assign({}, base, {
        icon: true, iconPath: ic.person, hasText: true, align: 'center', close: dismiss,
        title: purchase ? 'Войди, чтобы продолжить покупку' : 'Войти в NEBO',
        text: purchase ? 'После входа вернёшься к выбранному товару. Оплата сама не начнётся.' : 'В аккаунте можно сохранить карты и покупки.',
        buttons: s.playInternationalAuth
          ? [
              ...(s.googleSignInAvailable ? [btn(localText('Войти с Google', 'Sign in with Google', 'Acceder con Google'), () => (this.props.signIn ? this.props.signIn('google', this, purchase) : null), 'primary')] : []),
              btn(localText('Войти по почте', 'Sign in with email', 'Entrar con correo'), () => (this.props.signIn ? this.props.signIn('email', this, purchase) : this.setState({ popup: null, screen: 'email' })), s.googleSignInAvailable ? 'secondary' : 'primary'),
              btn(localText('Не сейчас', 'Not now', 'Ahora no'), dismiss, 'link'),
            ]
          : [
              btn('Войти с Яндекс ID', () => (this.props.signIn ? this.props.signIn('yandex', this, purchase) : this.oauth('ya', 'buy')), 'primary'),
              btn('Войти с VK ID', () => (this.props.signIn ? this.props.signIn('vk', this, purchase) : this.oauth('vk', 'buy')), 'secondary'),
              btn('Войти по почте', () => (this.props.signIn ? this.props.signIn('email', this, purchase) : this.setState({ popup: null, screen: 'email' })), 'secondary'),
              btn('Не сейчас', dismiss, 'link'),
            ],
      });
    }
    if (p === 'payPending') pop = Object.assign({}, base, { icon: true, iconPath: ic.check, iconBg: c.greenSoft, iconFg: c.green, title: 'Оплата получена', hasText: true, text: isPlayIntl ? 'Google Play подтверждает платёж. Всё откроется автоматически в течение пары секунд.' : isPlayRu ? 'Платёж подтверждается. Всё откроется автоматически, как только оплата завершится.' : 'RuStore подтверждает платёж. Всё откроется автоматически в течение пары секунд.', align: 'center', buttons: [btn('Понятно', close, 'primary')] });
    if (p === 'payFail') pop = Object.assign({}, base, { icon: true, iconPath: ic.xmark, iconBg: 'rgba(229,72,77,.12)', iconFg: c.red, title: 'Оплата не прошла', hasText: true, text: isPlayIntl ? 'Google Play не подтвердил платёж, деньги не списаны. Проверь способ оплаты или попробуй ещё раз.' : isPlayRu ? 'Платёж не подтвердился, деньги не списаны. Проверь карту или попробуй ещё раз.' : 'RuStore не подтвердил платёж, деньги не списаны. Проверь карту или попробуй ещё раз.', align: 'center', buttons: [btn('Попробовать снова', () => this.setState({ popup: 'rustore', payStage: 0 }), 'primary'), btn('Отмена', close, 'link')] });
    if (p === 'success') pop = Object.assign({}, base, { icon: true, iconPath: ic.check, iconBg: c.greenSoft, iconFg: c.green, title: 'Карта открыта', hasText: true, text: 'Все 12 глав теперь твои навсегда. И 3 вопроса о карте уже ждут.', align: 'center', buttons: [btn('Читать', () => this.setState({ popup: null, screen: 'chapter' }), 'primary'), btn('Задать вопрос', () => this.toAsk(), 'link')] });
    if(p==='manageSubscription')pop=Object.assign({},base,{title:'Управление подпиской',hasText:true,text:isPlayIntl?'В приложении Google Play открой свой профиль и выбери «Платежи и подписки». Там можно посмотреть дату продления, изменить способ оплаты или отменить подписку.':isPlayRu?'Подписка оформляется на выбранный период без скрытых списаний. Статус доступа всегда виден в этом разделе.':'В приложении RuStore открой свой профиль и выбери «Подписки». Там можно посмотреть дату продления, изменить способ оплаты или отменить подписку.',buttons:isPlayIntl?[btn('Открыть подписки в Google Play',()=>this.toast('Откроем подписки в Google Play'),'primary'),btn('Закрыть',close,'link')]:isPlayRu?[btn('Закрыть',close,'primary')]:[btn('Открыть подписки в RuStore',()=>window.open('rustore://profile/subscriptions','_blank','noopener'),'primary'),btn('Закрыть',close,'link')]});
    if(p==='aboutNebo')pop=Object.assign({},base,{title:localText('О приложении','About NEBO','Acerca de NEBO'),hasText:true,text:localText('NEBO · версия 1.0.36','NEBO · version 1.0.36','NEBO · versión 1.0.36'),buttons:[btn(localText('Условия использования','Terms of use','Condiciones de uso'),()=>this.setState({popup:'about-terms'}),'link'),btn(localText('Политика конфиденциальности','Privacy policy','Política de privacidad'),()=>this.setState({popup:'about-privacy'}),'link'),btn(localText('Закрыть','Close','Cerrar'),close,'secondary')]});
    if(p==='about-terms'||p==='about-privacy'){
      const terms=p==='about-terms';
      pop={...base,termsDoc:terms,privacyDoc:!terms,hasOver:true,over:localText('NEBO · предпросмотр документа','NEBO · document preview','NEBO · vista previa'),title:terms?localText('Пользовательское соглашение','Terms of use','Condiciones de uso'):localText('Политика конфиденциальности','Privacy policy','Política de privacidad'),buttons:[btn(localText('Назад к «О приложении»','Back to About NEBO','Volver a Acerca de NEBO'),()=>this.setState({popup:'aboutNebo'}),'secondary')]};
    }

    if (p === 'review') { const st = s.stars; const good = st >= 4, low = st > 0 && st <= 3; pop = Object.assign({}, base, { title: good ? (isGooglePlay ? 'Спасибо! Поставишь так же в Google Play?' : 'Спасибо! Поставишь так же в RuStore?') : low ? 'Что нам улучшить?' : 'Нравится NEBO?', hasText: true, text: good ? 'Оценка в магазине помогает другим найти NEBO.' : low ? 'Напиши пару слов, мы читаем каждое сообщение.' : 'Поставь оценку, это займёт секунду.', align: 'center', hasStars: true, stars: [1, 2, 3, 4, 5].map((n) => ({ aria: n + ' из 5', fill: n <= st ? '#FFB020' : 'transparent', stroke: n <= st ? '#FFB020' : c.label3, tf: n <= st ? 'scale(1.08)' : 'none', pick: () => this.setState({ stars: n }) })), hasTextarea: low, buttons: good ? [btn(isGooglePlay ? 'Оценить в Google Play' : 'Оценить в RuStore', () => { if (this.props.requestReview) this.props.requestReview(); else window.open(isGooglePlay ? 'https://play.google.com/store/apps/details?id=ru.tvoygoroskop.app' : 'https://www.rustore.ru/catalog/app/ru.tvoygoroskop.app','_blank','noopener'); close(); }, 'primary'), btn('Позже', close, 'link')] : low ? [btn('Отправить', () => { close(); this.toast('Спасибо, прочитаем'); }, 'primary'), btn('Позже', close, 'link')] : [btn('Позже', close, 'link')] }); }
    if (p === 'notify') pop = Object.assign({}, base, { icon: true, iconPath: ic.bell, title: 'Присылать утром, какой у тебя будет день?', hasText: true, text: 'Одно живое уведомление утром о твоём дне. Без спама, можно выключить в любой момент.', align: 'center', hasNotif: true, buttons: [btn('Да, присылать', () => this.setState({ popup: 'sysNotif' }), 'primary'), btn('Не сейчас', close, 'link')] });
    if (p === 'offline') pop = Object.assign({}, base, { icon: true, iconPath: ic.wifiOff, iconBg: c.fill, iconFg: c.label2, title: 'Нет соединения', hasText: true, text: 'Показываем сохранённый день. Новый подтянется сам, когда появится сеть. Если включён VPN, попробуй выключить его: с ним NEBO иногда не загружается.', align: 'center', buttons: [btn('Понятно', close, 'primary')] });
    if (p === 'cityError') pop = Object.assign({}, base, { icon: true, iconPath: ic.pin, iconBg: 'rgba(240,138,60,.14)', iconFg: '#E8743F', title: 'Не нашли «Сергиев»', hasText: true, text: 'Выбери город из списка. Если его нет, напиши ближайший крупный: на карту это почти не влияет.', align: 'center', hasSuggest: true, suggest: [['Сергиев Посад', 'Московская область, Россия'], ['Сергиевск', 'Самарская область, Россия'], ['Сергиевка', 'Одесская область']].map((x, i) => ({ a: x[0], b: x[1], border: i ? '1px solid ' + c.sep : '0' })), buttons: [btn('Выбрать Сергиев Посад', close, 'primary'), btn('Написать по-другому', close, 'link')] });
    if (p === 'noTime') pop = Object.assign({}, base, { icon: true, iconPath: ic.clock, title: 'Посчитать без времени?', hasText: true, text: 'Карта будет без Асцендента и домов, остальное останется. Время можно добавить позже, и карта пересчитается.', align: 'center', buttons: [btn('Указать время', close, 'primary'), btn('Продолжить без времени', close, 'link')] });
    if (p === 'deletePerson') pop = Object.assign({}, base, { icon: true, iconPath: ic.trash, iconBg: 'rgba(229,72,77,.12)', iconFg: c.red, title: 'Удалить Дарию из близких?', hasText: true, text: 'У тебя пропадут её карта и ваш общий разбор. У Дарии её карта останется.', align: 'center', buttons: [btn('Удалить', close, 'danger'), btn('Отмена', close, 'link')] });
    if (p === 'logout') pop = Object.assign({}, base, { icon: true, iconPath: ic.door, iconBg: 'rgba(229,72,77,.12)', iconFg: c.red, title: 'Выйти из аккаунта?', hasText: true, text: 'Карта и покупки сохранятся в аккаунте. На этом телефоне останется гостевой режим.', align: 'center', buttons: [btn('Выйти', () => { if (this.props.handoff) this.props.handoff('logout'); else close(); }, 'danger'), btn('Отмена', close, 'link')] });
    if (p === 'update') pop = Object.assign({}, base, { icon: true, iconPath: ic.download, title: 'Вышла новая версия', hasText: true, text: 'Карта считается быстрее, а в «Датах» появились новые дела.', align: 'center', buttons: [btn('Обновить', close, 'primary'), btn('Позже', close, 'link')] });
    if (p === 'proof') pop = Object.assign({}, base, { icon: true, iconPath: ic.shield, iconBg: c.greenSoft, iconFg: c.green, title: 'Как посчитана карта', hasText: true, text: 'Считаем по тем же формулам, что и astro.com, самый известный астрологический сайт. Скопируй данные, открой astro.com и построй там карту: она совпадёт.', hasRows: true, rows: [['Дата', '6 марта 1989'], ['Время', '23:15 (UTC+3)'], ['Место', 'Сергиев Посад'], ['Координаты', '56,30° с. ш. 38,13° в. д.'], ['Зодиак и дома', 'тропический, Плацидус']].map((r, i) => ({ k: r[0], v: r[1], border: i ? '1px solid ' + c.sep : '0' })), buttons: [btn('Скопировать данные', () => this.toast('Данные скопированы'), 'primary'), btn('Открыть astro.com', () => { close(); this.toast('Откроется astro.com'); }, 'secondary'), btn('Закрыть', close, 'link')] });
    if (p === 'natalData') pop = Object.assign({}, base, { icon: true, iconPath: ic.wheel, title: 'Посчитаем твою натальную карту', hasText: true, text: 'Дату мы знаем. Добавь время и город: колесо карты покажем за пару секунд, а разбор допишем, пока пользуешься приложением.', hasFields: true, buttons: [btn('Показать мою карту', () => { if (!s.consent) return; this.setState({ popup: null, fresh: true, ready: 0, screen: 'mine', seg: 'natal' }); this.runWriting(); }, 'primary'), btn('Не знаю время', () => this.setState({ popup: 'noTime' }), 'link')] });
    if (p === 'inbox' && s.inboxEmpty) pop = Object.assign({}, base, { hasSticker: true, sticker: STK.envelope, title: 'Пока тихо', hasText: true, text: 'Здесь появятся ответы на вопросы, важные даты и новости NEBO.', align: 'center', buttons: [btn('Понятно', close, 'primary')] });
    if (p === 'inbox' && !s.inboxEmpty) pop = Object.assign({}, base, { icon: true, iconPath: ic.inbox, title: 'Входящие', hasText: true, text: 'Здесь сообщения от NEBO: важные даты, ответы на вопросы и новости.', hasRows: true, inboxMore: true, rows: [['Новость неба', 'Начался ретроградный Меркурий. Прочитай, что он значит для тебя и куда заглянуть'], ['Сегодня', 'Ответ на твой вопрос о работе готов'], ['Вчера', 'Через 3 дня начнётся ретроградный Меркурий: что это значит'], ['20 окт', 'Дария приняла приглашение']].map((r, i) => ({ k: r[0], v: r[1], border: i ? '1px solid ' + c.sep : '0' })), buttons: [btn('Все сообщения', () => { this.navMode = 'tab'; this.setState({ popup: null, screen: 'friends', fScr: 'inbox' }); }, 'primary'), btn('Закрыть', close, 'link')] });

    if (p === 'oauthYa' || p === 'oauthVk') { const yaP = p === 'oauthYa'; pop = Object.assign({}, base, { hasBrand: true, brandBg: yaP ? '#FC3F1D' : '#0077FF', brandText: yaP ? 'Я' : 'VK', brandR: yaP ? '50%' : '20px', brandFs: yaP ? '32px' : '22px', title: yaP ? t.oaYaTitle : t.oaVkTitle, hasText: true, text: t.oaText, align: 'center', hasSpin: true, buttons: [btn(t.cancel, () => { clearTimeout(this.oaT); close(); }, 'link')] }); }
    if (p === 'oauthOk') pop = Object.assign({}, base, { hasAvatar: true, title: t.oaOkTitle, hasText: true, text: s.authFrom === 'auth' ? (s.provider === 'vk' ? t.oaOkVk : t.oaOkYa) : 'Готово: карта, покупки и настройки теперь сохранены в аккаунте.', align: 'center', buttons: [btn(t.next, () => (s.authFrom === 'auth' ? this.setState({ popup: null, screen: 'entry', account: 'free', uname: 'Михаил', tour: true, prefill: s.provider, d: 6, m: 3, y: 1989, pop: s.pop + 1 }) : this.setState({ popup: null, account: 'free', uname: 'Михаил' })), 'primary')] });
    if (p === 'moonDay') { const xp = dayX(curMoonPick); const opsP = curCat.ops(xp.m); const vSel = evalOp(opsP.filter((o) => o.id === selOp.id)[0] || opsP[0], xp); pop = Object.assign({}, base, { hasSticker: true, sticker: curCat.stk, hasOver: true, over: WDN[xp.wd] + ', ' + xp.d + ' ' + MGEN[xp.m - 1], title: 'Луна ' + SIGNS_IN[xp.sign] + ', ' + phaseName(xp.phase).toLowerCase() + ' ' + xp.illum + '%', textFs: '15.5px', textFg: c.label, hasText: true, text: vSel[1] + '.', hasRows: true, rows: opsP.map((o, k) => { const v = evalOp(o, xp)[0]; return { k: o.n, v: VL[v], vc: VFG[v], border: k ? '1px solid ' + c.sep : '0' }; }), buttons: [btn('Понятно', close, 'primary')] }); }
    if (p === 'moonLock') pop = Object.assign({}, base, { hasSticker: true, sticker: STK.lock, hasOver: true, over: 'NEBO Premium', title: 'Месяц вперёд во всех календарях', hasBullets: true, bullets: ['Стрижка и красота на весь месяц', 'Здоровье: лучшие дни для врача и курса', 'Дела: договоры, покупки, переговоры', 'Дом и быт: уборка, ремонт, переезд'], hasText: true, text: 'Бесплатно: сегодняшний день во всех календарях и весь календарь сада и огорода.', buttons: [btn('Оформить Premium', () => this.setState({ popup: null, screen: 'plus' }), 'primary', fromIntroLabel), btn('Не сейчас', close, 'link')] });
    if (p === 'region') pop = Object.assign({}, base, { hasSticker: true, sticker: STK.seedling, title: 'Где твой сад?', hasText: true, text: 'От региона зависят сроки работ: когда сажать чеснок и когда укрывать розы. Фаза и знак Луны везде одинаковые.', hasSuggest: true, suggest: [['Подмосковье и центр', 'выбрано'], ['Северо-Запад', 'Ленинградская, Новгородская'], ['Юг', 'Краснодарский край, Ростовская'], ['Урал и Сибирь', 'Свердловская, Новосибирская']].map((x0, k) => ({ a: x0[0], b: x0[1], border: k ? '1px solid ' + c.sep : '0' })), buttons: [btn('Готово', close, 'primary')] });
    if (p === 'buySpread') pop = Object.assign({}, base, { hasSticker: true, sticker: STK.tarot, hasOver: true, over: '3 расклада таро или рун', title: plusOn ? 'Дополнительные расклады' : spK[2], hasBullets: true, bullets: [TAROT_DECK_LABEL, 'Три расклада Таро или рун, не сгорают', 'Честная раздача с проверкой SHA-256', 'Толкование Астролога-Таролога NEBO под твой вопрос'], hasExample: !plusOn, exampleOver: 'Пример: «Сейчас · Звезда»', example: TAROT_EXAMPLE.texts[1], buttons: [btn('Купить 3 расклада', () => this.pay('spread', '3 расклада таро или рун', px('spread_3', '49 ₽')), 'primary', px('spread_3', '49 ₽')), plusOn ? btn('Не сейчас', close, 'link') : btn('Или все расклады в Premium · ' + fromIntroLabel, () => this.setState({ popup: null, screen: 'plus' }), 'link')] });
    if (p === 'packs') {
      const PK = [
        ['u7', 'astro7', 'Безлимит на 7 дней', 'Сама пишет первой · до 60 сообщений/день и расклады', px('astro_unlimited_7d', '199 ₽'), true, 0, 'Безлимит · 7 дней'],
        ['u30', 'astro30', 'Безлимит на 30 дней', 'Личный живой астролог на месяц · сама выходит на связь', px('astro_unlimited_30d', '490 ₽'), false, 0, 'Безлимит · 30 дней'],
        ['p10', 'packs10', '10 вопросов', 'Не сгорают, можно задать в любой день', px('questions_10', '149 ₽'), false, 10, 'Купить 10 вопросов'],
        ['p3', 'packs', '3 вопроса', 'Не сгорают, для разового разбора', px('questions_3', '49 ₽'), false, 3, 'Купить 3 вопроса'],
      ];
      const selP = PK.find((x) => x[0] === s.packSel) || PK[0];
      pop = Object.assign({}, base, {
        hasSticker: true, sticker: STK.chats, hasOver: true, over: 'Астролог · Таролог NEBO',
        title: 'Чат с Астрологом NEBO',
        hasText: true, text: plusOn ? 'В твоём Premium уже есть 5 вопросов в сутки. В безлимите астролог сама пишет первой, спрашивает как дела и проверяет, что сбылось:' : 'Бесплатно доступен 1 пробный вопрос. В безлимите астролог сама пишет первой и общается без дневных рамок:',
        hasOptions: true,
        options: PK.map((x) => {
          const on = selP[0] === x[0];
          const sb = splitBolt(x[2]);
          return { label: x[2], hasBolt: sb.hasBolt, pre: sb.pre, bolt: sb.bolt, post: sb.post, sub: x[3], price: x[4], badge: x[5], ring: on ? 'inset 0 0 0 2px ' + c.accent : 'none', radio: on ? '7px solid ' + c.accent : '2px solid ' + c.label3, pick: () => this.setState({ packSel: x[0] }) };
        }),
        buttons: [
          btn(selP[7], () => this.pay(selP[1], 'Астролог NEBO · ' + selP[2], selP[4], { payPack: selP[6] }), 'primary', selP[4]),
          plusOn ? btn('Не сейчас', close, 'link') : btn('Или 5 вопросов в день в Premium · ' + fromIntroLabel, () => this.setState({ popup: null, screen: 'plus' }), 'link'),
        ],
      });
    }
    if (p === 'buySeason') pop = Object.assign({}, base, { hasSticker: true, sticker: STK.calendar, hasOver: true, over: 'Сезон вперёд · 3 месяца', title: 'Ближайшие 3 месяца по карте', hasBullets: true, bullets: ['Три месяца: главное событие каждого', 'Лучшие периоды для любви, денег и самореализации', 'Затмения и ретроградные планеты, которые касаются тебя', 'Понятные подсказки без астрологической воды'], hasExample: true, exampleOver: 'Пример: ближайший сезон', example: 'Юпитер выходит из ретрограда и набирает силу: планы сдвигаются с места, отличное время для смелых решений и новых начинаний.', buttons: [btn('Купить на 3 месяца', () => this.pay('season', 'Сезон вперёд (3 месяца)', px('season_ahead', '99 ₽')), 'primary', px('season_ahead', '99 ₽')), btn('Или всё в Premium · ' + fromIntroLabel, () => this.setState({ popup: null, screen: 'plus' }), 'link')] });
    if (p === 'buyYear') pop = Object.assign({}, base, { hasSticker: true, sticker: STK.calendar, hasOver: true, over: 'Год вперёд · навсегда', title: 'Твой год по карте', hasBullets: true, bullets: ['12 месяцев: главное событие каждого', 'Лучшие периоды для любви, денег и важных шагов', 'Затмения и ретроградные планеты, которые касаются тебя', 'Живой разбор каждого месяца простым языком'], hasExample: true, exampleOver: 'Пример: апрель 2027', example: '13 апреля Юпитер на вершине твоей карты выходит из ретрограда и набирает силу: удачное время для роста и смелых перемен.', buttons: [btn('Купить навсегда', () => this.pay('year', 'Год вперёд', px('year_ahead', '299 ₽')), 'primary', px('year_ahead', '299 ₽')), btn('Подробнее о Premium · ' + fromIntroLabel, () => this.setState({ popup: null, screen: 'plus', plan: 'year' }), 'link')] });
    const CONST12 = [[[[10,30],[50,20],[80,24],[92,32]]],[[[10,10],[50,30],[70,34],[82,26],[130,8]],[[70,34],[80,46],[120,50]]],[[[20,10],[30,50]],[[60,8],[70,48]],[[30,20],[60,18]]],[[[70,8],[70,30],[40,50]],[[70,30],[110,48]]],[[[20,40],[40,20],[60,14],[80,22],[70,34],[110,40],[130,30]]],[[[10,20],[40,28],[60,22],[80,30],[110,26],[130,40]],[[60,22],[70,50]]],[[[30,40],[60,10],[100,20],[110,48]]],[[[10,10],[20,26],[40,30],[60,36],[80,44],[100,50],[120,44],[126,30]]],[[[20,40],[40,30],[60,34],[80,20],[100,28],[110,48]],[[60,34],[70,50]]],[[[10,14],[60,50],[120,40],[130,10],[10,14]]],[[[10,30],[30,20],[50,28],[70,18],[90,30],[110,22],[130,34]]],[[[22,6],[30,12],[36,24],[40,38],[44,52],[66,48],[90,44],[112,40],[122,34],[130,40],[124,48],[114,48],[112,40]]]]; const constPath = (k) => (k < 0 ? '' : CONST12[k].map((ln) => 'M' + ln.map((p) => p.join(' ')).join('L')).join('')); const constStars = (k) => (k < 0 ? [] : [].concat(...CONST12[k]).map((p) => ({ x: p[0], y: p[1] })));
    if (p === 'share') {
      const realDayCard0 = (REAL && REAL.dayCard)
        ? ((Array.isArray(REAL.dayCard.choices) && REAL.dayCard.choices[pickedIdx]) || REAL.dayCard)
        : null;
      const shCardImg = (realDayCard0 && realDayCard0.img) || dayFace;
      const shCardTitle = (realDayCard0 && realDayCard0.name) || cardLabel || t.cardName || 'Карта дня';
      const shCardText = (realDayCard0 && realDayCard0.meaning) || t.cardMeaning || 'Открой свою карту дня в NEBO';
      const shCardAdvice = (realDayCard0 && realDayCard0.advice) || t.cardAdvice || '';
      const SH = {
        card: [shCardImg, 'Карта дня · ' + shCardTitle, shCardText, shCardAdvice, 'Карта дня · ' + homeDate.label, ''],
        tarot: [STK.tarot, 'Мой расклад Таро', (this.resolvedTarotSpread && this.resolvedTarotSpread.meaning) || 'Колесо Фортуны: ситуация сдвинется сама', (this.resolvedTarotSpread && this.resolvedTarotSpread.advice) || '', 'Расклад Таро · ' + homeDate.label, ''],
        sign: [ILL[s.signIdx], 'Гороскоп · ' + SIGNS.ru[s.signIdx], (signPer && signPer.text) || 'Сегодня день, чтобы сказать вслух то, что давно хотелось', '', 'Гороскоп · ' + homeDate.label, ''],
        day: [PL.moon, (REAL_TODAY && REAL_TODAY.dayTitle) || (todayNatal && todayNatal.title) || ('Мой день · ' + homeDate.label), (REAL_TODAY && (REAL_TODAY.dayBody || REAL_TODAY.horoText)) || (todayNatal && todayNatal.body) || 'Открой свой личный гороскоп в NEBO', '', 'Прогноз дня · ' + homeDate.label, ''],
        test: [tCv.hasStk ? tCv.stk : STK.star, 'Тест · ' + tt.title, tR.name + '. ' + tR.summary, '', 'Тест NEBO', ''],
        runes: [STK.star, 'Руна дня · ' + dayRuneS.name, dayRuneS.text, dayRuneS.advice, 'Руна дня · ' + homeDate.label, dayRuneS.d],
      }[s.shareFrom] || [shCardImg, 'Карта дня · ' + shCardTitle, shCardText, shCardAdvice, 'NEBO · ' + homeDate.label, ''];
      const shK = s.shareFrom === 'sign' ? s.signIdx : -1;
      const spreadOn = s.shareFrom === 'tarot';
      const sharePayload = {
        over: SH[4] || ('NEBO · ' + homeDate.label),
        title: SH[1],
        text: SH[2],
        advice: SH[3] || '',
        img: s.shareFrom === 'runes' ? '' : SH[0],
        runePath: SH[5] || '',
        filename: 'nebo-' + (s.shareFrom || 'card') + '.png',
      };
      const runShare = (mode) => {
        shareNeboCard(sharePayload, mode).then((res) => {
          close();
          if (res === 'shared') this.toast('Открытка отправлена');
          else if (res === 'downloaded') this.toast(mode === 'download' ? 'Картинка сохранена' : 'Картинка сохранена и ссылка скопирована');
          else if (res === 'copied') this.toast('Текст и ссылка скопированы');
        }).catch(() => {
          close();
          this.toast('Не получилось подготовить картинку');
        });
      };
      const shortPreview = (str) => {
        const s0 = String(str || '').trim();
        const first = s0.split(/(?<=[.!?])\s+/)[0] || s0;
        return first.length > 68 ? first.slice(0, 65).trim() + '...' : first;
      };
      pop = Object.assign({}, base, {
        hasShare: true, shareSpread: spreadOn, shareSingle: !spreadOn,
        spreadCards: spreadOn ? [['/canvas-assets/52e627b9a3076cb427c7393a219ed79e.webp', '20px', '14px', '-10deg'], ['/canvas-assets/351eaedf30c2e77567a932fdbc1f54ae.webp', '56px', '4px', '0deg'], ['/canvas-assets/5d1d4fb9b306fb38b70aa8c98c13082c.webp', '92px', '14px', '10deg']].map((x) => ({ img: x[0], left: x[1], top: x[2], rot: x[3] })) : [],
        shareConst: constPath(shK), shareCStars: constStars(shK),
        shareStars: [[14,22,1.1,0],[40,12,.8,1.2],[70,30,1,2.1],[128,18,1.2,.6],[150,40,.8,1.8],[22,70,.9,2.6],[146,86,1.1,.3],[12,120,.8,1.5],[156,128,1,2.9],[30,160,.7,.9],[138,170,.9,2.2],[86,14,.7,3.1],[108,58,.8,1.1],[60,96,.6,2.4],[18,196,.8,.4],[152,206,.7,1.9],[96,180,.6,2.7],[50,140,.6,3.3]].map((a) => ({ x: a[0] + 'px', y: a[1] + 'px', r: (a[2] * 2) + 'px', d: a[3] + 's' })),
        shareImg: SH[0], shareOver: 'NEBO', shareTitle: SH[1], shareText: shortPreview(SH[2]),
        title: 'Поделиться', hasText: true,
        text: 'Готовая картинка со ссылкой на NEBO - можно отправить в чат, сторис или сохранить на телефон.',
        align: 'center',
        buttons: [
          btn('Отправить картинку', () => runShare('share'), 'primary'),
          btn('Сохранить картинку', () => runShare('download'), 'secondary'),
          btn('Закрыть', close, 'link'),
        ],
      });
    }
    if (p === 'paidPlus') pop = Object.assign({}, base, { hasConfetti: true, conf: CONFETTI, hasPlusCard: true, title: 'Добро пожаловать в Premium', hasText: true, text: 'Всё в NEBO открыто. Подписка в профиле, отменить можно в любой момент.', align: 'center', hasBullets: true, bullets: ['Карта, матрица и числа целиком', 'Все расклады и лунные календари', 'Вопросы о карте каждый день'], buttons: [btn('Начать', () => this.setState({ popup: null, screen: 'today' }), 'primary')] });
    if (p === 'paid') { const PD = { poster: [STK.poster, 'Постер готов', REAL ? 'Файл создан. Сохрани его или отправь на печать.' : 'Файл для печати A3 и обои на телефон уже на почте misha@example.com.', 'Понятно', () => close()], tips: [STK.coffee, 'Спасибо!', 'Это правда помогает делать NEBO лучше. Все функции и так остаются с тобой.', 'Пожалуйста', () => close()], season: [STK.calendar, 'Сезон вперёд открыт', 'Три месяца по твоей карте.', 'Смотреть', () => this.setState({ popup: null, screen: 'year' })], year: [STK.calendar, 'Год вперёд открыт', 'Двенадцать месяцев по твоей карте.', 'Смотреть', () => this.setState({ popup: null, screen: 'year' })] }[s.paidWhat] || [STK.check, 'Готово', '', 'Понятно', () => close()]; pop = Object.assign({}, base, { hasConfetti: true, conf: CONFETTI, hasSticker: true, sticker: PD[0], title: PD[1], hasText: true, text: PD[2], align: 'center', buttons: [btn(PD[3], PD[4], 'primary')] }); }
    if (p === 'avaPick') pop = Object.assign({}, base, { title: 'Твоя аватарка', hasText: true, text: 'Аватарку видят друзья в переписке.', hasAvas: true, buttons: [btn('Готово', close, 'primary')] });
    if (p === 'petPick') pop = Object.assign({}, base, { title: 'Твой питомец', hasText: true, text: 'Живёт в приложении: спит на лежанке внизу экрана «Сегодня», а когда проснётся, гуляет по разделам. Найди его и нажми.', hasPets: true, buttons: [btn('Готово', close, 'primary')] });
    if (p === 'redeem') pop = Object.assign({}, base, { icon: true, iconPath: ic.gift, iconBg: c.accentSoft, iconFg: c.accent, title: 'Ввести код', hasText: true, text: 'Код подарка или промокод. Premium или покупка включатся сразу после ввода.', hasCode: true, codeInput: (e) => { this.redeemValue = e.target.value; }, buttons: [btn('Активировать', () => { if (this.props.redeem) { this.props.redeem(this.redeemValue || '', this); return; } close(); this.toast('Готово: Premium на 3 месяца включён'); }, 'primary'), btn('Отмена', close, 'link')] });
    if (p === 'giftDone') {
      const realGiftCode = String(s.giftCode || (REAL && Array.isArray(REAL.giftCodes) && REAL.giftCodes[0] && REAL.giftCodes[0].code) || 'NEBO-7KX2-Q9M4');
      const giftShareVal = s.giftHow === 'code' ? realGiftCode : ('https://tvoi-goroskop.ru/?gift=' + encodeURIComponent(realGiftCode));
      const doCopyGift = () => {
        if (this.props.copyText) { this.props.copyText(giftShareVal, this); return; }
        if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(giftShareVal).then(() => this.toast(s.giftHow === 'code' ? 'Код скопирован' : 'Ссылка скопирована')).catch(() => this.toast(giftShareVal));
        } else this.toast(giftShareVal);
      };
      const doShareGift = () => {
        const txt = 'Дарю тебе NEBO Premium на ' + gpSel[1].replace('1 ', '') + '! Код активации: ' + realGiftCode + ' (введи в NEBO -> Магазин -> «Ввести код»). https://tvoi-goroskop.ru';
        if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
          navigator.share({ title: 'Подарок NEBO Premium', text: txt }).then(() => close()).catch(() => { doCopyGift(); close(); });
        } else { doCopyGift(); close(); }
      };
      pop = Object.assign({}, base, { hasConfetti: true, conf: CONFETTI, hasSticker: true, sticker: STK.gift, title: 'Подарок готов', hasText: true, text: s.giftHow === 'code' ? 'Отправь код другу. Он вводит его в NEBO: Магазин -> «Ввести код», и Premium на ' + gpSel[1].replace('1 ', '') + ' включится сразу.' : 'Отправь ссылку другу. Кто активирует код первым, получит Premium на ' + gpSel[1].replace('1 ', '') + '.', align: 'center', hasLink: true, link: giftShareVal, copyLink: doCopyGift, buttons: [btn(s.giftHow === 'code' ? 'Отправить код' : 'Отправить другу', doShareGift, 'primary'), btn('Готово', close, 'link')] });
    }
    if (p === 'deleteAccount') pop = Object.assign({}, base, { hasSticker: true, sticker: STK.trash, title: 'Удалить аккаунт навсегда?', hasText: true, text: isPlayIntl ? 'Удалим карту, вопросы, покупки и близких. Подписку отмени в Google Play отдельно, иначе она продолжит списываться.' : isPlayRu ? 'Удалим карту, вопросы, покупки и близких. Вернуть данные после удаления будет нельзя.' : 'Удалим карту, вопросы, покупки и близких. Подписку отмени в RuStore отдельно, иначе она продолжит списываться.', align: 'center', hasConsent: true, consentOn: s.deleteOk, consentText: 'Понимаю, что вернуть данные будет нельзя', consentToggle: () => this.setState({ deleteOk: !s.deleteOk }), buttons: [s.deleteOk ? btn('Удалить аккаунт', () => { if (this.props.handoff) { this.props.handoff('delete'); return; } this.setState({ popup: null, account: 'guest', uname: '', screen: 'auth' }); this.toast('Аккаунт удалён'); }, 'danger') : btn('Удалить аккаунт', () => null, 'secondary'), btn('Отмена', close, 'link')] });
    const posterTh = (s.posterTheme === 'night' || s.posterTheme === 'gold' || s.posterTheme === 'graphite') ? s.posterTheme : (s.posterTheme === 'dark' ? 'night' : 'light');
    const posterWallOn = !!s.posterWallMode;
    const posterRealPreviews = REAL && REAL.posterPreviews;
    const posterRealSrc = (posterRealPreviews && posterRealPreviews[posterTh]) || (REAL && REAL.posterPreview) || '';
    const posterDemoSrc = posterTh === 'light' ? '/canvas-assets/7770e07ef2adf2c6e6c3cd770bba1c6e.jpg' : '/canvas-assets/7383a627409f5dbb4ff38b1650c92a61.jpg';
    const posterFilter = posterRealSrc ? 'none' : (posterTh === 'gold' ? 'sepia(.48) saturate(1.45) contrast(1.06) brightness(.96)' : posterTh === 'graphite' ? 'grayscale(.85) contrast(1.08) brightness(.92)' : 'none');
    const posterFrameBg = posterTh === 'gold' ? 'linear-gradient(135deg,#6E5428,#2E2212)' : posterTh === 'light' ? 'linear-gradient(135deg,#33353D,#16181F)' : 'linear-gradient(135deg,#1F2330,#0D0F16)';
    const posterMatBg = posterTh === 'light' ? '#FBFAF7' : (posterTh === 'gold' ? '#F3EBDD' : '#F4F6FA');
    const posterBirthText = (REAL && (REAL.birthFull || REAL.birthShort)) ? ('Твоя натальная карта (' + (REAL.birthFull || REAL.birthShort) + ') на красивом листе A3: звёзды, знаки и планеты на своих местах. Файл для печати A3 и обои на телефон.') : 'Настоящее небо в день рождения: звёзды, знаки и планеты на своих местах. Файл для печати A3 и обои на телефон.';
    const hasPosterCredit = Boolean(REAL && REAL.posterCredits > 0);
    if (p === 'poster' || p === 'posterWall') pop = Object.assign({}, base, {
      hasPoster: true,
      posterImg: posterRealSrc || posterDemoSrc,
      posterFilter,
      posterMark: !posterRealSrc && !hasPosterCredit,
      posterWallOn,
      posterPosterOn: !posterWallOn,
      posterFrameBg,
      posterMatBg,
      posterViews: [[false, 'Постер'], [true, 'На стене']].map((v0) => ({ label: v0[1], bg: posterWallOn === v0[0] ? c.page : 'transparent', sh: posterWallOn === v0[0] ? '0 1px 4px rgba(11,13,18,.14)' : 'none', pick: () => this.setState({ posterWallMode: v0[0] }) })),
      posterThemes: [['light', 'Светлый'], ['night', 'Ночь'], ['gold', 'Золото'], ['graphite', 'Графит']].map((x) => ({ label: x[1], bg: posterTh === x[0] ? c.page : 'transparent', sh: posterTh === x[0] ? '0 1px 4px rgba(11,13,18,.14)' : 'none', pick: () => this.setState({ posterTheme: x[0] }) })),
      posterSecure: hasPosterCredit ? 'У тебя уже есть оплаченный постер - выбери стиль и сохрани чистый файл A3 (300 DPI) без водяного знака.' : 'Образец с водяным знаком. Чистый файл A3 (300 DPI) и обои на телефон придут сразу после покупки.',
      hasOver: true, over: posterWallOn ? 'Постер · A3 в рамке' : 'Постер · A3 · 4 стиля',
      title: 'Небо в день рождения',
      hasText: true, text: posterBirthText,
      buttons: [
        hasPosterCredit && this.props.downloadPoster
          ? btn('Скачать постер (A3 · PNG)', () => this.props.downloadPoster(posterTh, this), 'primary')
          : btn('Купить постер', () => this.pay('poster', 'Постер «Небо в день рождения»', px('poster_sky', '49 ₽')), 'primary', px('poster_sky', '49 ₽')),
        btn('Закрыть', close, 'link'),
      ],
    });
    if (p === 'tips') {
      const TIPS_OPTS = [
        ['t1', 'tips1', '1 чашка кофе', 'Угостить разработчика за утренний прогноз', px('tips_199', '199 ₽'), 'Подарить 1 чашку кофе', false],
        ['t3', 'tips3', '3 чашки кофе', 'Угостить всю команду NEBO', px('tips_597', '597 ₽'), 'Подарить 3 чашки кофе', false],
        ['t5', 'tips5', '5 чашек кофе', 'Большой заряд на новые разделы и обновления', px('tips_995', '995 ₽'), 'Подарить 5 чашек кофе', false],
      ];
      const selTip = TIPS_OPTS.find((x) => x[0] === s.tipSel) || TIPS_OPTS[0];
      pop = Object.assign({}, base, {
        hasSticker: true, sticker: STK.coffee,
        hasOver: true, over: 'Поддержать команду',
        title: 'Угостить NEBO кофе',
        hasText: true,
        text: 'Мы делаем NEBO небольшой командой без рекламы и баннеров. Если приложение радует тебя каждый день, выбери сколько чашек подарить - все функции и так останутся с тобой.',
        align: 'center',
        hasOptions: true,
        options: TIPS_OPTS.map((x) => {
          const on = selTip[0] === x[0];
          return {
            label: x[2], sub: x[3], price: x[4], badge: x[6],
            ring: on ? 'inset 0 0 0 2px ' + c.accent : 'none',
            radio: on ? '7px solid ' + c.accent : '2px solid ' + c.label3,
            pick: () => this.setState({ tipSel: x[0] }),
          };
        }),
        buttons: [
          btn(selTip[5], () => this.pay(selTip[1], 'Поддержать NEBO · ' + selTip[2], selTip[4]), 'primary', selTip[4]),
          btn('Не сейчас', close, 'link'),
        ],
      });
    }
    if (p === 'n35Kp') {
      const weekly=!!s.kpWeekly,index=s.kpIndex||0;
      const dates=Array.from({length:3},(_,i)=>moscowDate(now+i*dayMs));
      const selected=dates[index]||todayKp;
      const weekStart=new Date(now).toISOString().slice(0,10);
      const weekEnd=new Date(now+6*dayMs).toISOString().slice(0,10);
      const week=weather.weekly.filter(row=>row[0]>=weekStart && row[0]<=weekEnd);
      const data=weekly?week.map(([iso,k])=>[shortDate(iso),k,'predicted',shortDate(iso)]):kpRows(selected).map(row=>[kpTime(row),row[1],row[2],kpTime(row)+':00 МСК']);
      const statuses={observed:localText('измерено','measured','medido'),estimated:localText('данные NOAA','NOAA estimate','estimación NOAA'),predicted:localText('прогноз','forecast','pronóstico')};
      const peak=data.reduce((top,row)=>!top||row[1]>top[1]?row:top,null);
      const points=data.map(([label,k,kind,when])=>({hour:label,kind,num:kpNumber(k),level:kpLevel(k),height:(k/9*100)+'%',detail:when+' · Kp '+kpNumber(k)+' · '+statuses[kind]}));
      const dayLabel=selected===todayKp?localText('Сегодня','Today','Hoy'):selected===dates[1]?localText('Завтра','Tomorrow','Mañana'):localText('Послезавтра','Day after tomorrow','Pasado mañana');
      const peakLabel=weekly?localText('Прогноз на неделю: максимум','Forecast peak this week','Máximo previsto esta semana'):peak?.[2]==='predicted'?localText('Ожидаемый максимум','Forecast peak','Máximo previsto'):peak?.[2]==='estimated'?localText('Максимум по оценке NOAA','Estimated peak','Máximo estimado'):localText('Максимум по измерениям','Highest measurement','Máximo medido');
      const quote=peak?peakLabel+' · Kp '+kpNumber(peak[1])+' · '+peak[3]+' ('+statuses[peak[2]]+').':localText('Для этого периода данных пока нет.','No data for this period yet.','Todavía no hay datos para este periodo.');
      const selectedSummary=(!weekly&&index===0?currentSummary+' ':'')+quote;
      pop={...base,hasOver:true,over:'NOAA · '+(weekly?'UTC':'МСК'),title:localText('Магнитные бури','Geomagnetic storms','Tormentas geomagnéticas'),kpChart:true,kpBars:points,
        kpTitle:weekly&&week.length?shortDate(week[0][0])+' - '+shortDate(week.at(-1)[0]):weekly?localText('Неделя','Week','Semana'):dayLabel+', '+shortDate(selected),
        kpPeak:selectedSummary,kpAxis:weekly?localText('Показан самый сильный пик за каждые сутки (время UTC).','Highest daily peak (UTC).','Pico máximo diario (UTC).'):localText('Время московское. Один столбик - три часа.','Moscow time. Each bar covers three hours.','Hora de Moscú. Cada barra representa tres horas.'),
        kpColumns:points.length||1,kpDaily:!weekly,
        kpModes:[localText('По дням','By day','Por día'),localText('Неделя','Week','Semana')].map((label,i)=>({label,active:weekly===!!i,pick:()=>this.setState({kpWeekly:!!i})})),
        kpTabs:dates.map((date,i)=>({label:shortDate(date),active:i===index,pick:()=>this.setState({kpIndex:i})})),
        buttons:[btn(localText('Понятно','Done','Entendido'),close,'primary')]};
    }
    if(p==='h30Why') pop=Object.assign({},base,{hasOver:true,over:'По твоей карте рождения',title:'Откуда взялся этот прогноз?',hasSteps:true,steps:steps3(testPerson==='dariya'?[['Твоя карта','12 августа 1994 года в 14:30 в Москве Солнце было во Льве.'],['На этот день','На 18 ноября в полдень по Москве угол между сегодняшним Марсом и Марсом при твоём рождении - '+Math.abs(146.82-((WHO.me.nat && WHO.me.nat.find(row=>row[0]==='mars') || [0,0])[1])).toFixed(1).replace('.',',')+'°. В астрологии такую связь читают как готовность действовать. Поэтому сегодняшний прогноз о том, что тебе легче собраться и куда-нибудь выбраться.']]:[
      ['Откуда столько энергии','Дневной Марс образует квадрат к Марсу в карте рождения. В астрологии так описывают желание двигаться и пробовать. Отсюда в сегодняшнем прогнозе азарт и желание попробовать ещё раз.'],
      ['К вечеру','Около шести вечера по Москве Луна проходит рядом с Венерой твоей карты. Поэтому вторая часть прогноза про удовольствие от хорошей компании.']
    ]),buttons:[btn('Понятно',close,'primary')]});
    const liveTodayMoon = dayX(todayIdx);
    if (p === 'h28Moon') pop = Object.assign({},base,{hasSticker:true,sticker:PL.moon,hasOver:true,over:liveTodayMoon.d + ' ' + MGEN[liveTodayMoon.m - 1] + ' · ' + phaseName(liveTodayMoon.phase).toLowerCase(),title:'Луна ' + SIGNS_IN[liveTodayMoon.sign],hasSteps:true,steps:steps3([
      ['Что видно на небе','Освещено ' + liveTodayMoon.illum + '% лунного диска. ' + liveTodayMoon.lunarDay + ' лунный день, ' + phaseName(liveTodayMoon.phase).toLowerCase() + '.'],
      ['Как это читают в астрологии','В астрологии Луну связывают с настроением и ритмом дня. Когда Луна идёт ' + SIGNS_IN[liveTodayMoon.sign] + ', лучше всего удаются дела в её естественном темпе.'],
      ['Что полезно сделать сегодня','Загляни в лунный календарь: там собраны хорошие дни для стрижек, дома, дел, здоровья и ухода за растениями.']
    ]),buttons:[btn('Открыть лунный календарь',()=>{close();this.setState({navHub:null,nOrigin:'hubNHome',screen:'moon',moonDay:todayIdx,moonMon:curMonNum});},'primary')]});
    const skyEventObj = (() => {
      const m = mskHomeNow.getUTCMonth() + 1;
      const d = mskHomeNow.getUTCDate();
      if (m === 12 && d < 4) return {
        date: '4 декабря · скоро', title: 'Полнолуние в Близнецах', sub: 'Яркие новости, живые разговоры и прилив эмоций', art: PL.moon,
        steps: [
          ['Что происходит на небе', '4 декабря Луна станет полной в знаке Близнецов. Этот знак связан со словами, новостями и живым общением.'],
          ['Как это ощущается', 'Настроение становится оживлённее: хочется делиться новостями, чаще переписываться и обсуждать всё, что накопилось за неделю.'],
          ['Что лучше сделать', 'Позвони близким, пообщайся с друзьями в своё удовольствие и просто не принимай чужую спешку близко к сердцу.'],
        ],
      };
      if (m === 12 && d === 4) return {
        date: '4 декабря · сегодня', title: 'Полнолуние в Близнецах', sub: 'Сегодня ярче звучат разговоры и новости', art: PL.moon,
        steps: [
          ['Что происходит на небе', 'Сегодня на небе полная Луна в знаке Близнецов - день живых разговоров, встреч и неожиданных новостей.'],
          ['Как это ощущается', 'Чувства и мысли звучат громче обычного: легко загореться интересным разговором, но и устать от шума можно быстрее.'],
          ['Что лучше сделать', 'Проведи время с людьми, с которыми тебе тепло и легко, а вечером порадуй себя тихим уютным отдыхом.'],
        ],
      };
      if (m === 12 && d <= 21) return {
        date: d === 21 ? '21 декабря · сегодня' : '21 декабря · скоро', title: 'Зимнее солнцестояние', sub: 'Самая длинная ночь - и поворот года к свету', art: PL.sun,
        steps: [
          ['Что происходит на небе', '21 декабря Солнце входит в Козерог, наступает самая длинная ночь в году. Уже со следующего утра световой день начинает понемногу прибавляться.'],
          ['Как это ощущается', 'На душе появляется тихое, уютное предчувствие перемен - хочется тепла, красивого света дома и приятных мыслей о том, каким будет новый год.'],
          ['Что лучше сделать', 'Загадай пару добрых желаний на новый год, зажги дома тёплый свет и проведи вечер с любимыми людьми или за чем-то по-настоящему приятным.'],
        ],
      };
      const nextExact = MD.slice(todayIdx).find((r0) => r0[5] === 1 || r0[5] === 2);
      if (nextExact) {
        const isFull = nextExact[5] === 2;
        const isTodayEvent = nextExact[0] === d && nextExact[1] === m;
        const when = isTodayEvent ? localText('сегодня', 'today', 'hoy') : localText('скоро', 'soon', 'pronto');
        const evSignRu = SIGNS_IN[nextExact[2]];
        const evSignLoc = SIGNS[L][nextExact[2]] || SIGNS.ru[nextExact[2]];
        const nm = L === 'ru'
          ? ((isFull ? 'Полнолуние ' : 'Новолуние ') + evSignRu)
          : L === 'es'
            ? ((isFull ? 'Luna llena en ' : 'Luna nueva en ') + evSignLoc)
            : ((isFull ? 'Full Moon in ' : 'New Moon in ') + evSignLoc);
        const evDateLoc = fmtDayMonthLoc(nextExact[0], nextExact[1] - 1);
        return {
          date: evDateLoc + ' · ' + when,
          title: nm,
          sub: isFull
            ? localText('Яркие эмоции и красивые встречи', 'Vivid emotions and memorable meetings', 'Emociones intensas y buenos encuentros')
            : localText('Свежее начало и время добрых желаний', 'A fresh start and time for good intentions', 'Un nuevo comienzo y momento para buenos deseos'),
          art: PL.moon,
          steps: [
            [localText('Что происходит на небе', 'What is happening in the sky', 'Qué ocurre en el cielo'), localText(evDateLoc + ' наступает ' + nm.toLowerCase() + '.', 'On ' + evDateLoc + ', the ' + nm + ' arrives.', 'El ' + evDateLoc + ' llega la ' + nm.toLowerCase() + '.')],
            [localText('Как это ощущается', 'How it feels', 'Cómo se siente'), isFull
              ? localText('Эмоции ощущаются глубже и ярче, настроение живее обычного, а сны часто бывают особенно запоминающимися.', 'Emotions feel deeper and brighter, energy runs higher, and dreams can be especially vivid.', 'Las emociones se sienten más intensas, el ánimo es más vivo y los sueños suelen recordarse mejor.')
              : localText('На душе становится тише и свежее - появляется приятное ощущение чистого листа и надежды на хорошее.', 'The mood feels calmer and fresher, bringing a clean-slate feeling and quiet optimism.', 'El ánimo se vuelve más sereno y fresco, con una agradable sensación de empezar desde cero.')],
            [localText('Что лучше сделать', 'What works best', 'Qué conviene hacer'), isFull
              ? localText('Окружи себя теми, с кем тепло и спокойно, и позволь себе приятный вечер без лишних споров.', 'Spend time with people who make you feel warm and at ease, and skip unnecessary debates.', 'Rodéate de personas con las que te sientas en calma y evita discusiones innecesarias.')
              : localText('Подумай о том, чего тебе по-настоящему хочется в ближайший месяц, и загадай доброе желание.', 'Reflect on what you truly want in the coming month and set one clear intention.', 'Piensa en lo que de verdad deseas para el próximo mes y formula un propósito claro.')],
          ],
        };
      }
      return {
        date: homeDate.label, title: 'Луна ' + SIGNS_IN[liveTodayMoon.sign], sub: 'Атмосфера и настроение сегодняшнего дня', art: PL.moon,
        steps: [
          ['Что происходит на небе', 'Сегодня Луна идёт ' + SIGNS_IN[liveTodayMoon.sign] + ', ' + phaseName(liveTodayMoon.phase).toLowerCase() + '.'],
          ['Как это ощущается', 'Настроение течёт мягко и ровно - приятный день, когда проще слышать себя и радоваться простым мелочам.'],
          ['Что лучше сделать', 'Загляни в лунный календарь, чтобы выбрать самые удачные дни для стрижки, красоты, дома и любимых планов.'],
        ],
      };
    })();
    if (p === 'h28Mercury') pop = Object.assign({},base,{hasSticker:true,sticker:skyEventObj.art,hasOver:true,over:skyEventObj.date,title:skyEventObj.title,hasSteps:true,steps:steps3(skyEventObj.steps),buttons:[btn('Понятно',close,'primary')]});
    if (p === 'hours') pop = Object.assign({}, base, {hasSticker:true,sticker:PL.moon,hasOver:true,over:'Твоё настроение сегодня',title:'При чём здесь Луна?',hasSteps:true,steps:steps3([
      ['Как мы смотрим','Мы берём твою карту рождения и отмечаем на ней путь сегодняшней Луны. За день она успевает приблизиться к разным планетам. Поэтому у утра и вечера могут быть разные подписи.'],
      ['Как читать значки','Каждый значок относится к своему времени суток. Утренний показывает, каким астрологи видят начало дня по твоей карте. Вечерний можно посмотреть заранее, а потом сравнить со своим ощущением.']
    ]),buttons:[btn('Понятно',close,'primary')]});
    if (p === 'calDay') {
      const cd = Array.isArray(s.calPick) ? s.calPick : [mskTodayD, curMonNum];
      const foundIdx = MD.findIndex((r0) => r0[0] === cd[0] && r0[1] === cd[1]);
      const xc = dayX(foundIdx >= 0 ? foundIdx : todayIdx);
      const rxC = !!xc.mercRetro;
      const goodC = !rxC && !xc.exact && xc.waxing && [1, 3, 6, 7, 11].indexOf(xc.sign) >= 0;
      const CAL_SIGN_TITLE = [
        'День живой энергии и смелых шагов',
        'День уюта, вкуса и простых радостей',
        'День лёгкого общения и хороших новостей',
        'Тёплый день для дома и близких',
        'Яркий день, когда хочется улыбаться',
        'Ясный день без лишней суеты',
        'День красоты, согласия и тёплых встреч',
        'Глубокий день для честных чувств',
        'День вдохновения и широких планов',
        'Уверенный день с крепкой опорой',
        'День свежих идей и приятных сюрпризов',
        'Нежный день интуиции и душевного тепла',
      ];
      const CAL_SIGN_TEXT = [
        'Луна в Овне добавляет бодрости и смелости: хочется действовать сразу и не откладывать то, что давно просится наружу. Главное - не вспыхнуть из-за пустяка в споре.',
        'Луна в Тельце настраивает на спокойное удовольствие от жизни. Вкусная еда, уют дома, красивые покупки и неторопливое общение сегодня радуют вдвое сильнее обычного.',
        'Луна в Близнецах делает день лёгким на подъём: разговоры текут свободно, новости приходят вовремя, а короткие встречи и прогулки поднимают настроение.',
        'Луна в Раке усиливает душевность и тягу к своим людям. Сегодня особенно важно беречь тёплую обстановку дома и не принимать чужую резкость близко к сердцу.',
        'Луна во Льве приносит щедрость, тепло и желание порадовать себя. Тебя охотно замечают и слушают - отличный день для встреч, праздников и искренних комплиментов.',
        'Луна в Деве помогает смотреть на всё трезво и спокойно: без лишних эмоций легко заметить полезные мелочи, позаботиться о здоровье и навести приятный уют.',
        'Луна в Весах сглаживает острые углы и настраивает на гармонию. В этот день легче мириться, находить общий язык и окружать себя красивыми вещами.',
        'Луна в Скорпионе делает чувства глубже и острее: ты тонко считываешь настроение людей и сразу чувствуешь фальшь. Хороший день для искренности без масок.',
        'Луна в Стрельце расширяет горизонты и дарит светлый оптимизм. Хочется впечатлений, прогулок, новых планов и разговоров о чём-то большем, чем будни.',
        'Луна в Козероге даёт собранность и ощущение твёрдой почвы под ногами. Решения принимаются спокойно и по уму, а данное слово держится крепко.',
        'Луна в Водолее приносит свежий ветер, дружелюбие и неожиданные повороты. День любит импровизацию, общение с единомышленниками и нестандартные идеи.',
        'Луна в Рыбах делает день мягким, тонким и вдохновляющим. Интуиция подсказывает вернее логики, а душевное тепло, музыка и тишина возвращают силы.',
      ];
      const CAL_SIGN_TIP = [
        'Направь бодрость в движение, прогулку или смелый шаг, на который давно не хватало решимости.',
        'Побалуй себя чем-то вкусным и приятным - не спеши, сегодня удовольствие в простых вещах.',
        'Напиши тому, с кем давно хотелось поболтать, или выберись на лёгкую прогулку за новыми впечатлениями.',
        'Позвони родным, приготовь что-то тёплое и проведи вечер в спокойной домашней обстановке.',
        'Не прячься в тени: надень то, в чём нравишься себе, и раздели хорошее настроение с близкими.',
        'Побереги самочувствие и окружи себя порядком, в котором приятно дышать и отдыхать.',
        'Запланируй приятную встречу, поход в красивое место или спокойный разговор по душам.',
        'Доверяй внутреннему чутью и не вступай в пустые споры - честность с собой сегодня сильнее всего.',
        'Помечтай шире обычного, смени привычный маршрут или узнай что-то новое для души.',
        'Опирайся на здравый смысл и не суетись - спокойный, надёжный шаг принесёт лучший результат.',
        'Скажи «да» неожиданной идее или дружеской встрече - среди случайностей найдётся приятный подарок.',
        'Прислушайся к первому внутреннему ощущению и подари себе спокойный, красивый вечер для души.',
      ];
      const kind = xc.exact ? (xc.exact.q === 2 ? 'Полнолуние' : 'Новолуние') : (goodC ? 'Удачный день' : rxC ? 'День внимания' : 'Прогноз на день');
      const title = xc.exact ? (xc.exact.q === 2 ? 'Полнолуние · пик эмоций' : 'Новолуние · чистый лист') : (CAL_SIGN_TITLE[xc.sign] || phaseName(xc.phase));
      const baseTx = CAL_SIGN_TEXT[xc.sign] || '';
      const tx = xc.exact
        ? (xc.exact.q === 2
          ? 'В полнолуние чувства звучат громче обычного, а скрытое быстро выходит наружу. Не принимай резких решений на эмоциях - к вечеру всё станет яснее. ' + baseTx
          : 'В новолуние начинается новый лунный месяц: сил чуть меньше, зато легко почувствовать, чего хочется на самом деле. Хороший день для тихих желаний и планов. ' + baseTx)
        : (rxC
          ? 'Сейчас ретроградный Меркурий, поэтому лучше не спешить с важными бумагами, билетами и обещаниями - перепроверяй детали. ' + baseTx
          : baseTx);
      const tipTx = xc.exact
        ? (xc.exact.q === 2 ? 'Выбирай мягкий тон в разговорах и не руби с плеча - спокойствие сегодня бережёт отношения.' : 'Подумай о том, что хочется впустить в жизнь в ближайший месяц, и не перегружай себя.')
        : (rxC ? 'Перечитывай важные сообщения перед отправкой и оставляй небольшой запас времени на дорогу.' : (CAL_SIGN_TIP[xc.sign] || 'Проведи день в своём комфортном ритме.'));
      const calRows = [
        ['Луна', SIGNS_IN[xc.sign] + ' · ' + phaseName(xc.phase).toLowerCase() + ' (' + xc.illum + '%)'],
        ['Лунный день', String(xc.lunarDay) + '-й'],
        ['Атмосфера дня', moodOf(cd)],
      ];
      if (rxC) calRows.push(['Меркурий', 'ретроградный · проверяй детали']);
      pop = Object.assign({}, base, {
        hasBigDate: true,
        bigD: String(cd[0]),
        bigM: MGEN[Math.max(0, (cd[1] || curMonNum) - 1)] + ', ' + WDN[xc.wd].toLowerCase(),
        hasOver: true,
        over: kind,
        title: title,
        textFs: '15.5px',
        textFg: c.label,
        hasText: true,
        text: tx,
        hasTip: true,
        tipOver: 'Что сегодня особенно хорошо',
        tipText: tipTx,
        hasRows: true,
        rows: calRows.map((r0, k) => ({ k: r0[0], v: r0[1], border: k ? '1px solid ' + c.sep : '0' })),
        buttons: [btn('Понятно', close, 'primary')],
      });
    }
    if (p === 'retroNow' && this.props.vr === 'mercA') pop = Object.assign({}, base, { hasOver: true, over: 'Сейчас и до 13 ноября', title: 'Ретроградный Меркурий', hasSteps: true, steps: steps3([['Что это такое', 'Ты наверняка слышал: «Меркурий ретроградный, вот всё и идёт наперекосяк». На самом деле никуда назад он не летит. Просто Меркурий и Земля несутся вокруг Солнца с разной скоростью, и когда он нас обгоняет, с Земли кажется, будто он попятился. Как соседний поезд на станции: сидишь и не понимаешь, кто из вас поехал. Такое бывает три-четыре раза в год, каждый раз недели на три.'], ['Почему о нём все говорят', 'Меркурий в астрологии отвечает за всё, что про общение и мелкие дела: разговоры, переписки, договорённости, дорогу, технику. Поэтому считается, что в эти недели всё это чаще идёт с накладками.'], ['Как это отразится на тебе', 'Сейчас он проходит по той части твоей карты, которая отвечает за тебя самого и за впечатление, которое ты производишь. По-простому: скажешь одно, а услышат другое. Пошутишь, а человек обидится. Ответишь коротко, а подумают, что ты злишься. С тобой всё в порядке, просто эти недели тебя чаще будут понимать криво.']]).concat(steps3([['Что с этим делать', 'Если что-то важно, объясни чуть подробнее, чем кажется нужным. Если кто-то вдруг надулся, сначала спроси, что он понял, а уже потом обижайся в ответ. И это отличное время вернуться к старому: написать тому, кому давно собирался, доделать брошенное, разобрать завалы. Всё, что начинается на «пере»: переделать, перечитать, перезвонить, сейчас идёт особенно легко.'], ['Что лучше отложить', 'Новое и большое. Если можешь подождать до 14 ноября, подожди с дорогой покупкой, особенно с техникой, с важным договором и с разговором из серии «нам надо поговорить». А если ждать никак нельзя, ничего страшного: просто прочитай всё дважды. Мир от этого не рухнет.']]).map((x0) => Object.assign(x0, { bg: x0.n === 1 ? '#16A34A' : '#E8743F' }))), buttons: [btn('Понятно, спасибо', () => this.setState({ popup: null }), 'primary')] });
    const POP_STK = { info: PL.mercury, notify: STK.bell, offline: STK.nowifi, cityError: STK.globe, noTime: STK.calendar, deletePerson: STK.trash, logout: STK.door, update: STK.rocket, proof: STK.shield, natalData: STK.natal, inbox: STK.envelope, signin: STK.person, payFail: STK.cross, success: STK.check, otherSuccess: STK.check, pairSuccess: STK.check, buyNatal: STK.natal, buyMatrix: STK.plus, buyOther: STK.person, buyPerson: STK.person, buyPair: STK.rings, buySpread: STK.tarot };
    if (pop && pop.icon && POP_STK[p]) Object.assign(pop, { icon: false, hasSticker: true, sticker: POP_STK[p] });
    if (!pop) pop = Object.assign({}, base, { on: false });
    if (pop.rows) pop.rows = pop.rows.map((rw) => Object.assign({ vc: c.label }, rw));
    // coach
    const ci = s.coach;
    const CS = s.coachSet || 'today';
    const COACH_SETS = {
      today: t.coach.map(x => [x[0], x[1], x[2], null, '24px']),
      signs: [['star', 'Листай знаки', 'Свайпай влево и вправо или нажми знак внизу. Гороскоп по знакам открыт для всех.', [24, 60, 342, 300], '32px'], ['clock', 'Сегодня, завтра, неделя', 'Переключи период, и текст обновится сразу.', [16, 432, 358, 40], '999px'], ['send', 'Поделись с тем, кого это касается', 'Красивая карточка для сторис или чата.', [20, 760, 350, 54], '27px']],
      mine: [['people', 'Своя карта или чужая', 'Читай свою карту или карту любого человека, как будто о нём рассказывает друг.', [10, 58, 370, 78], '24px'], ['wheel', 'Карта, матрица, числа, таро', 'Карта, матрица и числа считаются по дате рождения. Таро ответит на любой вопрос.', [16, 140, 358, 38], '999px'], ['sparkle', 'Нажми на любую планету', 'Каждая точка на колесе открывается: что это и что значит для тебя.', [20, 190, 350, 350], '50%']],
      pair: [['people', 'Любые два человека', 'Ты и кто-то, или двое других. Сохранять никого не обязательно.', [16, 112, 358, 214], '28px'], ['retro', 'По дате рождения или по знаку', 'Знаешь дату: будет точнее. Не знаешь: хватит знака.', [16, 58, 358, 38], '999px'], ['heart', 'Кто вы друг другу', 'Нажми и выбери тему: пара, друзья, родня, коллега или бизнес. От неё зависят вопросы в разборе.', [16, 362, 358, 64], '22px']],
      rest: [['headphones', 'Звуки для сна', 'Подбираем под твой день: после дня, полного разговоров, тише, после тяжёлого мягче.', [16, 60, 358, 230], '30px'], ['book', 'Рассказы, тесты и дыхание', 'Без рекламы.', [0, 300, 390, 300], '24px']],
      moon: [['moon', 'Луна по дням', 'Листай дни: фаза и знак Луны меняются прямо на глазах.', [0, 300, 390, 84], '24px'], ['sparkle', 'Пять календарей', 'Сад и огород, стрижка, здоровье, дела и дом. Правила как в бумажных календарях.', [0, 396, 390, 104], '24px'], ['clock', 'Месяц вперёд', 'Хорошие дни подсвечены. Нажми на любой, чтобы увидеть подробности.', [16, 520, 358, 300], '26px']],
      tarot: [['card', 'Задай вопрос картам', 'Напиши, что тебя волнует, или выбери готовый вопрос.', [16, 70, 358, 150], '26px'], ['sparkle', 'Выбери расклад', 'Одна карта для быстрого ответа, три для ситуации, пять про отношения.', [16, 300, 358, 360], '22px']],
    };
    const stepsC = COACH_SETS[CS] || COACH_SETS.today;
    let coach = { stk: STK.star, on: false, spot: false, dim: false, x: '0', y: '0', w: '0', h: '0', r: '0', boxTop: 'auto', boxBottom: 'auto', boxJustify: 'flex-start', arrowUp: false, arrowDown: false, ax: '50%', icon: ic.sparkle, title: '', text: '', dots: [], nextLabel: '' };
    if (ci >= 0 && ci < stepsC.length) {
      const st0 = stepsC[ci];
      const cr = s.coachRect;
      const fallback = st0[3];
      const r = fallback ? (cr || { x: fallback[0], y: fallback[1], w: fallback[2], h: fallback[3] }) : null;
      const pad = 6;
      const below = r && r.y + r.h < 520;
      const radius = st0[4];
      coach = { on: true, spot: !!r, dim: !r, x: r ? (r.x - pad) + 'px' : '0', y: r ? (r.y - pad) + 'px' : '0', w: r ? (r.w + pad * 2) + 'px' : '0', h: r ? (r.h + pad * 2) + 'px' : '0', r: radius,
        boxTop: r ? (below ? (r.y + r.h + pad + 16) + 'px' : 'auto') : '0', boxBottom: r ? (below ? 'auto' : (844 - r.y + pad + 16) + 'px') : '0', boxJustify: r ? (below ? 'flex-start' : 'flex-end') : 'center',
        arrowUp: !!r && below, arrowDown: !!r && !below, ax: r ? Math.max(28, Math.min(330, r.x + r.w / 2 - 16)) + 'px' : '50%',
        icon: ic[st0[0]], stk: ({ sparkle: STK.plus, help: STK.chats, clock: STK.calendar, person: STK.person, wheel: STK.natal, shield: STK.shield, star: STK.star, send: STK.rocket, people: STK.heart, retro: PL.mercury, heart: STK.heart, headphones: '/canvas-assets/06e51b8f056ff91f77037cbffdf43766.svg', book: '/canvas-assets/cb36ecd5fc8e6f4c9b386ee96d38616c.webp', moon: STK.moonphase, card: STK.tarot })[st0[0]] || STK.star, title: st0[1], text: st0[2], dots: stepsC.map((x, i) => ({ w: i === ci ? '16px' : '6px', bg: i === ci ? c.accent : c.fill })), nextLabel: ci === stepsC.length - 1 ? t.done : t.next };
    }

    const mkRef = (k0) => (el) => { this['el_' + k0] = el; };
    const refs = { vid: (el) => { if (el) { el.muted = true; el.loop = true; el.playsInline = true; const p0 = el.play && el.play(); if (p0 && p0.catch) p0.catch(() => null); } }, signStage: mkRef('signStage'), signPeriods: mkRef('signPeriods'), signShare: mkRef('signShare'), whoRow: mkRef('whoRow'), mineSeg: mkRef('mineSeg'), wheel: mkRef('wheel'), pairSlots: mkRef('pairSlots'), pairModeSw: mkRef('pairModeSw'), pairRels: mkRef('pairRels'), restHero: mkRef('restHero'), restShelf: mkRef('restShelf'), moonDays: mkRef('moonDays'), moonCats: mkRef('moonCats'), moonMonth: mkRef('moonMonth'), askBox: mkRef('askBox'), tarotDeck: mkRef('tarotDeck'), tarotSpreads: mkRef('tarotSpreads'), root: (el) => { this.rootEl = el; }, scroller: (el) => { this.scroller = el; }, hero: (el) => { this.el_hero = el; }, why: (el) => { this.el_why = el; }, seg: (el) => { this.el_seg = el; }, chip: (el) => { this.el_chip = el; }, tabs: (el) => { this.el_tabs = el; }, card: (el) => { this.el_card = el; }, chapters: (el) => { this.el_chapters = el; }, catVideo: (el) => { this.catVid = el; if (el) { el.muted = true; el.playsInline = true; try { el.currentTime = 0; } catch (e) { /* not ready yet */ } const p = el.play && el.play(); if (p && p.catch) p.catch(() => null); } } };


    const nHub = NEXT && /^hubN/.test(NAVH || '') ? NAVH : '';
    const nGoHub = (page) => () => { this.navMode = 'tab'; this.setState({navHub:'hubN'+page, screen:'today', period:'day', popup:null, nArticle:null}); if(this.scroller) this.scroller.scrollTop=0; };
    const nGo = (patch) => () => { this.navMode = patch.screen === 'year' ? 'forward' : 'tab'; this.setState(Object.assign({navHub:null, nOrigin:nHub || s.nOrigin || 'hubNAstro', nProfileFromPeople:false, whoOpen:false, popup:null},patch)); if(patch.seg==='matrix'){clearInterval(this.mxT);if(HOME28)this.setState({mstep:6,mxOpen:''});else setTimeout(()=>this.runMatrix(),60);} };
    const nVariant = Number(NAVV.slice(-1)) || 1;
    const nCompact = nVariant === 2;
    const nWho = WHO[s.chartOf] || WHO.me;
    const nWhoKeys = ['me'].concat(REAL_PEOPLE ? REAL_PEOPLE.map((p0) => p0.key) : []);
    const nSection = (title, rows) => ({title, rows:rows.map((r,k)=>({title:r[0],sub:r[1],icon:r[2],tag:r[4]||'',hasTag:!!r[4],border:k?'1px solid '+c.sep:'0',go:nGo(r[3])}))});
    const nGroups = [
      nSection('Гороскопы',[
        ['Личный прогноз','По дате, времени и месту рождения',ic.sun,{screen:'today',period:'day',horoOpen:true},nWho.other ? 'Для '+nWho.gen : 'Для тебя'],
        ['По знаку зодиака','Выбери любой из двенадцати знаков',ic.star,{screen:'signs'},'Бесплатно'],
        ['Неделя и месяц','Личный прогноз на выбранный период',ic.clock,{screen:'today',period:'week'}]
      ]),
      nSection('Карта и числа',[
        ['Натальная карта','Карта рождения и основной рассказ',ic.wheel,{screen:'mine',seg:'natal'},'Бесплатно'],
        ['Матрица судьбы','Расчёт по дате рождения',ic.sparkle,{screen:'mine',seg:'matrix'}],
        ['Нумерология','Числа имени и даты рождения',ic.star,{screen:'mine',seg:'numbers'}]
      ]),
      nSection('Луна и расклады',[
        ['Лунный календарь','Стрижки, красота, сад и другие календари',ic.moon,{screen:'moon'}],
        ['Таро','Карты на твой вопрос',ic.sparkle,{screen:'mine',seg:'tarot'}],
        ['Руны','Руна дня и расклады',ic.star,{screen:'mine',seg:'runes'}]
      ])
    ];
    const nMoreGroups = [
      nSection('Твоё в NEBO',[
        ['Профиль и настройки','Данные рождения, язык и уведомления',ic.person,{screen:'profile'}],
        ['Мои покупки','История оплаты и подписка',ic.bag,{screen:'purchases'}],
        ['Мои карты','Твоя карта и сохранённые люди',ic.wheel,{screen:'myCharts'}]
      ]),
      nSection('Магазин и подарки',[
        ['NEBO Premium','Посмотреть, что входит в подписку',ic.star,{screen:'plus'}],
        ['Магазин','Выбрать разбор, расклад или постер',ic.bag,{screen:'shop'}],
        ['Подарить Premium','Подарок для выбранного человека',ic.gift,{screen:'gift'}]
      ]),
      nSection('Для себя',[
        ['Отдых','Звуки для сна, рассказы и дыхание',ic.headphones,{screen:'rest'}],
        ['Тесты','Узнать о себе немного больше',ic.check,{screen:'tests'}],
        ['Поддержка','Написать нам и найти ответы',ic.chat,{screen:'support'}]
      ])
    ];
    // Editorial examples for this mockup, not live news or scientific claims.
    const nArticles = [
      {id:'n-money',cat:'Знаки и деньги',title:'Тельцы считают деньги. Девы - заодно и чужие',lead:'А Козероги уже знают, куда вложить премию, которой пока нет. Узнаёшь кого-то? У земных знаков к деньгам особое отношение.',paras:['В астрологических описаниях Телец любит понятную выгоду, Дева замечает мелочи, а Козерог думает на несколько шагов вперёд. Поэтому шутки про бюджет чаще достаются именно им.','Но знак не обещает богатство. В личной карте тема денег гораздо шире: там смотрят не только на Солнце.'],link:'Посмотреть свою натальную карту',route:{screen:'mine',seg:'natal'}},
      {id:'n-love',cat:'Отношения',title:'Весы уже представили свадьбу. Овен ещё не выбрал место свидания',lead:'Одни любят обсуждать отношения, другие предпочитают сразу действовать. Иногда пара получается как раз из этих двоих.',paras:['Весам в астрологии приписывают интерес к партнёрству, а Овну - прямоту и инициативу. В переписке это может выглядеть как длинный разговор с одной стороны и «встречаемся в семь» с другой.','Это дружеская зарисовка, не обещание свадьбы. О конкретной паре больше расскажет сравнение двух карт.'],link:'Посмотреть вашу совместимость',route:{screen:'pair'}},
      {id:'n-mercury',cat:'Астрология без страшилок',title:'Меркурий не сломал твой телефон. Но переписку перечитать стоит',lead:'Ретроградность - не команда отменить жизнь. Откуда взялась самая популярная астрологическая страшилка?',paras:['Ретроградным называют кажущееся обратное движение планеты, которое мы наблюдаем с Земли. Планета на самом деле не разворачивается.','В астрологии Меркурий связан с общением и дорогами. Отсюда привычные советы проверять документы и возвращаться к недоделанному. Делать это полезно и без ретроградности.'],link:'Открыть личный прогноз',route:{screen:'today',period:'day',horoOpen:true}},
      {id:'n-eleven',cat:'Числа и характер',title:'Родился 11-го? У нумерологов к тебе отдельный интерес',lead:'Число 11 называют мастер-числом и связывают с впечатлительностью и интуицией. Вот что за этим стоит.',paras:['В некоторых школах нумерологии 11 не сразу сводят к двойке: ему оставляют отдельное символическое значение.','Это традиция толкования чисел, а не научная характеристика человека. Узнать свою дату в таком описании можно без обязанности ему соответствовать.'],link:'Посмотреть свои числа',route:{screen:'mine',seg:'numbers'}}
    ];
    const nCurrentArticle = nArticles.find(a=>a.id===s.nArticle);
    const nSelected = whoList.find(w=>w.on) || whoList[0];
    const nDemoPairs = s.nDemoOwned || s.pairOwned;
    let persistedDayCards = [];
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const rawSaved = JSON.parse(window.localStorage.getItem('nebo_saved_day_cards_v1') || '[]');
        if (Array.isArray(rawSaved)) persistedDayCards = rawSaved;
      }
    } catch {}
    const curSavedCardName = (REAL && REAL.dayCard && ((Array.isArray(REAL.dayCard.choices) && REAL.dayCard.choices[pickedIdx]) || REAL.dayCard)?.name) || cardLabel || t.cardName || 'Карта дня';
    const isDayCardSavedNow = Boolean(s.dayCardSaved || persistedDayCards.some((x0) => x0 && x0.date === mskHomeKey));
    const nSaved = (REAL || acc === 'guest' || this.props.noChart)
      ? []
      : [
          {title:'Натальная карта',sub:'Михаил · полный рассказ',tag:'Навсегда',icon:ic.wheel,go:nGo({screen:'mine',seg:'natal',chartOf:'me',owned:true})},
          {kind:'tarot',purchased:true,title:'Расклад таро',sub:'«Прошлое, сейчас, дальше»',tag:'Куплено',icon:ic.sparkle,go:nGo({screen:'tarotRead',tarotSample:false})}
        ];
    if (REAL && !this.props.noChart && owned) {
      nSaved.push({title:'Натальная карта',sub:(ME_NAME || localText('Твоя карта', 'Your chart', 'Tu carta')) + localText(' · полный рассказ', ' · full reading', ' · lectura completa'),tag:'Навсегда',icon:ic.wheel,go:nGo({screen:'mine',seg:'natal',chartOf:'me',owned:true})});
    }
    if (persistedDayCards.length) {
      persistedDayCards.slice(0, 12).forEach((sc0) => {
        if (!sc0 || !sc0.name) return;
        nSaved.unshift({title:'Карта дня · ' + sc0.name,sub:'Таро · ' + (sc0.dateLabel || homeDate.label),tag:'Сохранено',icon:ic.sun,go:()=>this.setState({card:2,cardDone:true,cardFromChat:false})});
      });
    } else if (isDayCardSavedNow) {
      nSaved.unshift({title:'Карта дня · ' + curSavedCardName,sub:'Таро · '+homeDate.label,tag:'Сохранено',icon:ic.sun,go:()=>this.setState({card:2,cardDone:true,cardFromChat:false})});
    }
    if (!REAL && nDemoPairs) nSaved.unshift({title:'Михаил и Дария',sub:'Совместимость · полный разбор',tag:'Навсегда',icon:ic.people,go:nGo({screen:'pairResult',pairA:'me',pairB:'dariya',pairRel:'relationship',pairOwned:true})});

    const h28MineDetail=HOME28 && !nHub && scr==='mine';
    const catalogueStyle = ['a','b','c','d','e','f','g'].includes(this.props.layout) ? this.props.layout : 'b';
    const savedCardCount = nWhoKeys.length - 1;
    const demoMoon = dayX(todayIdx);
    const facts = {
      forecast: [homeDate.label, ''],
      signs: [SIGNS.ru[si], ''],
      dates: [String(homeDate.day), homeDate.label.split(' ')[1]],
      chinese: ['2026', 'Огненная Лошадь'],
      year: ['12', 'месяцев'],
      natal: [(WHO.me.nat && WHO.me.nat[0] && WHO.me.nat[0][3]) || (WHO.me.big3 && WHO.me.big3[0] && WHO.me.big3[0][0]) || '', 'Твоё Солнце'],
      matrix: [String((WHO.me.mxV && WHO.me.mxV[4]) ?? ''), 'Число в центре'],
      numbers: [String(lpOf('me')),'Число судьбы'],
      moon: [demoMoon.illum + '%', 'Освещено'],
      tarot: [tdc.done ? 'Карта открыта' : 'Карта дня', ''],
      runes: [dayRuneS.name, ''],
      pair: ['Две карты', ''],
      tests: ['2 мин', ''],
      shop: ['Постеры',''],
      saved: [String(nSaved.length), 'Сохранено'],
      charts: [String(savedCardCount), 'Сохранено'],
      purchases: ['История', ''],
      plus: ['Premium','']
    };
    const deckCard = (id,title,sub,route,wide) => {
      const fact = facts[id] || ['',''];
      const asset = id === 'signs' ? 'sign-' + signKey[si] : id === 'rest' ? (catalogueStyle==='b'?'sound.wave':catalogueStyle+'-rest') : id;
      return {id,title,sub,wide:wide ? 'true' : 'false', signKey:id === 'signs' ? signKey[si] : '',
        art:'/canvas-assets/NEBO20-' + asset + '.webp',
        value:fact[0], valueLabel:fact[1], hasValue:catalogueStyle === 'b' && !!fact[0],
        go:route ? nGo(route) : nGoHub('Saved')};
    };
    const h28AstroGroups=[
      {title:'Гороскопы',cards:[
        ['forecast','Личный гороскоп','На день, неделю и месяц по твоей дате рождения',{screen:'today',period:'day',horoOpen:true}],
        ['signs',catalogueStyle==='b'?'Знаки зодиака':'Гороскоп по знакам зодиака',catalogueStyle==='b'?'Все 12 знаков':SIGNS.ru[si]+' и ещё 11 знаков',{screen:'signs',signsMode:'zodiac'}],
        ['dates','Лучший день для...',catalogueStyle==='b'?'Встречи, поездки, покупки':'Выбери тему - покажем удачные числа',{screen:'today',period:'dates',topic:'',dPick:null}],
        ['chinese','Китайский гороскоп',catalogueStyle==='b'?'По году рождения':curCnYear+' · Огненная Лошадь',{screen:'signs',signsMode:'cn',cnBrowseYear:curCnYear,cnIdx:cycleYear(curCnYear).a}],
        ['year','Год вперёд',catalogueStyle==='b'?'Личный прогноз':'Ближайшие 12 месяцев',{screen:'year'}]
      ]},
      {title:'Натальная карта и числа',cards:[
        ['natal','Натальная карта',this.props.noChart ? 'Укажи дату рождения, чтобы построить карту' : ((WHO.me.nat && WHO.me.nat[0] && WHO.me.nat[1] && WHO.me.nat[0][3] === WHO.me.nat[1][3]) ? 'Солнце и Луна ' + SIGNS_IN[SIGNS.ru.indexOf(WHO.me.nat[0][3])] : 'Твоя карта рождения по планетам'),{screen:'mine',seg:'natal',chartOf:'me'}],
        ['matrix','Матрица судьбы','Расчёт по дате рождения',{screen:'mine',seg:'matrix',chartOf:'me'}],
        ['numbers','Нумерология','По твоей дате рождения',{screen:'mine',seg:'numbers',chartOf:'me'}]
      ]},
      {title:'Луна и расклады',cards:[
        ['moon','Лунные календари',catalogueStyle==='b'?phaseName(demoMoon.phase):phaseName(demoMoon.phase)+' · освещена на '+demoMoon.illum+'%',{screen:'moon',moonDay:todayIdx,moonMon:curMonNum}],
        ['tarot','Таро',catalogueStyle==='b'?'И расклады на твой вопрос':'Карта дня и расклад на твой вопрос',{screen:'mine',seg:'tarot'}],
        ['runes','Руны',catalogueStyle==='b'?'Руна дня и расклады':'Ансуз · слово',{screen:'mine',seg:'runes'}]
      ]}
    ].map(group=>({...group,cards:group.cards.map(([id,title,sub,route],index)=>deckCard(id,title,sub,route,index===0))}));
    const h28Rx=[['👍','Нравится'],['👎','Не нравится'],['❤️','Сердце'],['🔥','Огонь'],['😸','Весёлый кот'],['😻','Влюблённый кот'],['😹','Кот смеётся'],['😼','Хитрый кот'],['🙀','Кот удивлён'],['😽','Кошачий поцелуй']];
    const commentIssue = raw => {
      const text=raw.normalize('NFKC').toLowerCase().replace(/[\u200b-\u200f\ufeff]/g,'').replace(/ё/g,'е');
      const mapped=text.replace(/[aeopcyxkmtb03]/g,ch=>({a:'а',e:'е',o:'о',p:'р',c:'с',y:'у',x:'х',k:'к',m:'м',t:'т',b:'в',0:'о',3:'з'})[ch]);
      const compact=mapped.replace(/[^а-я]/g,'');
      if (/ху[йеяию]|п[ие]зд|бля[тд]|уеб|ебан|ебат|ебал|ебуч/.test(compact) || /(?:^|[^а-я])(?:бля|наху|хер|сука|ебу)(?:$|[^а-я])/.test(mapped)) return 'Здесь общаются без мата. Поправь текст и отправь ещё раз.';
      if (/смерт|сдох|умр[ие]|погибнеш|убьютебя|убьеттебя|тебеконец|будьтыпроклят|тыобречен/.test(compact)) return 'Предсказания смерти и угрозы в ленте запрещены. Измени комментарий.';
      return '';
    };
    const h28FeedRoute = (scrName) => {
      if (scrName === 'moon') return nGo({ screen: 'moon' });
      if (scrName === 'pair') return nGo({ screen: 'pair', pairA: 'me', pairB: null });
      if (scrName === 'mine') return nGo({ screen: 'mine', seg: 'natal', chartOf: 'me' });
      if (scrName === 'signs') return nGo({ screen: 'signs', signsMode: 'zodiac' });
      if (scrName === 'tarot') return nGo({ screen: 'mine', seg: 'tarot' });
      if (scrName === 'runes') return nGo({ screen: 'mine', seg: 'runes' });
      if (scrName === 'plus') return nGo({ screen: 'plus' });
      if (scrName === 'shop') return nGo({ screen: 'shop' });
      return () => { this.setState({ navHub: 'hubNHome', screen: 'today', period: 'day', h28Forecast: true, popup: null }); };
    };
    const h28FormatMeta = (post) => {
      try {
        const dt = new Date(post.publishedAt);
        const dayStr = __fmtDate(dt, 'ru-RU', { day: 'numeric', month: 'long', timeZone: 'Europe/Moscow' });
        return dayStr + (post.timeMsk ? ', ' + post.timeMsk : '');
      } catch {
        return (post.dateKey || '') + (post.timeMsk ? ', ' + post.timeMsk : '');
      }
    };
    const h28Articles = (activeFeed.length > 0)
      ? activeFeed.map((post) => {
          const paras = String(post.body || '').split(/\n\s*\n/u).map((x) => x.trim()).filter(Boolean);
          let lead = paras[0] || String(post.body || '');
          let full = paras.length > 1 ? paras.slice(1).join('\n\n') : '';
          if (!full && lead.length > 195) {
            const cutIdx = lead.slice(110, 190).search(/[.!?]\s+/u);
            if (cutIdx >= 0) {
              const splitAt = 110 + cutIdx + 1;
              full = lead.slice(splitAt).trim();
              lead = lead.slice(0, splitAt).trim();
            }
          }
          return {
            id: post.id,
            published: post.publishedAt,
            meta: h28FormatMeta(post),
            photo: post.imageUrl || '',
            alt: post.title,
            credit: '',
            title: post.title,
            lead,
            full,
            link: post.ctaLabel && post.ctaScreen ? { title: post.ctaLabel, go: h28FeedRoute(post.ctaScreen) } : undefined,
            fromFeedServer: true,
            count: 0,
          };
        })
      : [
      {id:'h34-moon',published:'2026-11-18T09:00:00+03:00',meta:'18 ноября, 09:00',moonAlmanac:true,
        title:"Когда в ноябре будет полная Луна?",
        lead:"24 ноября в 17:53 по Москве. Полнолуние наступает в один момент для всей Земли. А вот когда Луна появится над соседним домом, зависит от того, где ты живёшь.",
        sourceLabel:'Календарь полнолуний USNO',sourceUrl:'https://aa.usno.navy.mil/data/MoonPhases',count:0},
      {id:'h34-cat',published:'2026-11-17T13:00:00+03:00',meta:'17 ноября, 13:00',photo:'/canvas-assets/nebo-feed-cat.webp',alt:'Полосатая кошка потягивается на солнце',credit:'Иллюстрация NEBO',title:"А у кошек тоже есть знак зодиака?",
        lead:"Да. В астрологии знак определяют по положению Солнца в день рождения. Если твоя кошка родилась, например, 10 августа, она Лев. Даже если весит четыре кило и побаивается пылесоса.",count:0},
      {id:'h34-love-test',published:'2026-11-16T19:00:00+03:00',meta:'16 ноября, 19:00',title:"Чай тебе заварить?",
        lead:"Бывает, «я тебя люблю» звучит именно так. Кто-то говорит об этом прямо, а кто-то помнит, в какой кружке ты любишь чай. А как чаще делаешь ты?",
        link:{title:'Пройти тест',go:nGo({screen:'test',testId:'love',testQ:-1,testAns:[]})},count:0},



      {id:'h28-pisces-car',published:'2026-11-15T16:00:00+03:00',meta:'15 ноября, 16:00',title:"Какую машину выбрал бы твой знак?",photo:'/canvas-assets/nebo-feed-convertible.webp',alt:'Зелёный кабриолет на дороге у моря',credit:'Кабриолет для Близнецов · иллюстрация NEBO',lead:"В гараже NEBO Близнецам достался кабриолет: сегодня с крышей, завтра без. Рыбам - дом на колёсах с видом на озеро. Овен уже взял ключи от родстера, а Стрелец первым делом полез в багажник проверять, влезет ли палатка.",full:'Тельцу достанется седан с такими креслами, что ехать куда-то уже необязательно. Рак первым делом проверит, поместятся ли все свои в минивэн. Лев попросит красное купе и сделает вид, что цвет не важен. Дева выберет универсал с ровным полом в багажнике. Весы застрянут между двумя цветами одного хэтчбека. Скорпион возьмёт с виду скромную машину с неожиданно мощным мотором. Козерог уже посчитал, во сколько обойдётся дизель за пять лет. Водолей уедет на электромобиле и ещё неделю будет объяснять всем, как тот паркуется сам. Кому угадали машину, а кому пора менять знак?',count:68},
      {id:'h28-sun',published:'2026-11-14T12:00:00+03:00',meta:'14 ноября, 12:00',art:'/canvas-assets/tarot-face-sun.webp',alt:'Карта «Солнце» из колоды Уэйта',artTitle:'«Солнце» в колоде Уэйта',title:"Кто едет верхом на карте «Солнце»?",lead:"Присмотрись к рисунку. На белой лошади сидит ребёнок с красным знаменем, за стеной растут подсолнухи. В Таро «Солнце» обычно связывают с радостью. Здесь художница нарисовала её буквально.",link:{title:'Вытащить карту дня',go:()=>this.setState({card:0})},count:86,comments:[{name:'Марк',text:'Теперь смотрю на лошадь.'}]},
      {id:'h28-chinese',published:'2026-11-12T14:00:00+03:00',meta:'12 ноября, 14:00',horse:CN_IMG[6],title:"Почему Огненной Лошади пришлось ждать 60 лет?",lead:"Лошадь возвращается в китайский календарь каждые 12 лет, но стихия у неё каждый раз другая. Чтобы снова совпали и Лошадь, и Огонь, проходит 60 лет. В этот раз такой год начался 17 февраля 2026-го.",sourceLabel:'Гонконгская обсерватория',sourceUrl:'https://www.hko.gov.hk/en/gts/astron2026/files/2026cal02.pdf',count:40},
      {id:'h28-asc',photo:'/canvas-assets/nebo-feed-ascendant.webp',alt:'Натальная карта над линией горизонта',credit:'Иллюстрация NEBO',published:'2026-11-10T11:00:00+03:00',meta:'10 ноября, 11:00',title:"Оба Львы. Почему карты разные?",lead:"Представь двух людей, которые родились в один день в одном городе. Один родился утром, другой вечером. Солнце у обоих во Льве, а на востоке в момент рождения могли восходить разные знаки. Этот знак в карте и называют асцендентом.",count:35},
      {id:'h28-runes',runePlate:true,published:'2026-11-08T13:00:00+03:00',meta:'8 ноября, 13:00',title:"Что люди писали рунами?",lead:"Например, вырезали надписи прямо на вещах. В Британском музее хранится шкатулка Фрэнкса. По краю её передней стенки идёт строчка англосаксонских рун.",sourceLabel:'Британский музей',sourceUrl:'https://www.britishmuseum.org/sites/default/files/2019-10/Visit_Anglo_Saxons.pdf',count:28},
      {id:'h28-pair',published:'2026-11-06T17:00:00+03:00',meta:'6 ноября, 17:00',title:"В отпуск вместе - легко. А работать вдвоём?",lead:"В поездке тебе нравится, что друг решает всё на ходу. А когда вы вдвоём берётесь за дело, хочется всё-таки знать, к пятнице он закончит или к среде. В совместимости можно выбрать, что тебя интересует в вашей паре: дружба, любовь или работа.",link:{title:'Сравнить две карты',go:nGo({screen:'pair',pairA:'me',pairB:null,pairOwned:false})},count:32},
      {id:'h28-welcome',published:'2026-11-03T10:00:00+03:00',meta:'День запуска',title:"Привет, это NEBO",lead:"Здесь можно узнать, когда смотреть полную Луну, разглядеть рисунок на карте Таро или выяснить, кто твоя кошка по гороскопу. Если увидим новость, которую самим захочется переслать другу, тоже принесём сюда.",count:0}
    ];
    const h28ShortMonth = ['янв','фев','мар','апр','май','июн','июл','авг','сен','окт','ноя','дек'];
    const h28FormatMetaShort = (article) => {
      try {
        const ts = Date.parse(article.published);
        if (!Number.isFinite(ts)) return article.meta || '';
        const postIso = moscowDate(ts);
        const dt = new Date(ts + 3 * hourMs);
        const hh = String(dt.getUTCHours()).padStart(2, '0');
        const mm = String(dt.getUTCMinutes()).padStart(2, '0');
        const timeStr = hh + ':' + mm;
        if (postIso === todayKp) return timeStr;
        return dt.getUTCDate() + ' ' + h28ShortMonth[dt.getUTCMonth()] + ', ' + timeStr;
      } catch {
        return article.meta || '';
      }
    };
    const h28Posts=h28Articles.sort((left,right)=>Date.parse(right.published)-Date.parse(left.published)).map((article,index)=>{
      const opened=s.h28Post===article.id;
      const own=(s.h28React||{})[article.id]||'';
      const comments=(s.h28Comments||{})[article.id]||[];
      const visibleCommentCount = s.h28CommentTotals?.[article.id] ?? comments.length;
      const backend = (article.fromFeedServer || REAL) ? this.props.feedCommunity : null;
      const setFeedback = value => {
        if (!this.feedUnmounted) this.setState(state => ({
          commentFeedback: {...state.commentFeedback,[article.id]:value},
        }));
      };
      const refreshComments = async () => {
        if (!backend) { setFeedback('Обсуждение пока недоступно для этого материала.'); return; }
        setFeedback('Загружаем комментарии…');
        try {
          const result = await backend.loadComments(article.id);
          if (!this.feedUnmounted) this.setState(state => ({
            h28Comments: {...state.h28Comments,[article.id]:result.comments},
            h28CommentTotals: {...state.h28CommentTotals,[article.id]:result.total ?? result.comments.length},
            commentFeedback: {...state.commentFeedback,[article.id]:result.comments.length ? '' : 'Здесь ещё нет комментариев.'},
          }));
        } catch { setFeedback('Не удалось загрузить комментарии. Открой обсуждение ещё раз.'); }
      };
      const commentsOpen=!!(s.h28CommentsOpen||{})[article.id];
      const picker=s.h28Picker===article.id;
      const setPicker=id=>this.setState({h28Picker:id,h28More:false});
      const pick=emoji=>{
        const current=this.state.h28React||{};
        this.setState({h28React:{...current,[article.id]:current[article.id]===emoji?'':emoji},h28Picker:null,h28More:false});
      };
      const counts=[0,0,0,0];
      const reactions=h28Rx.map(([emoji,name],reactionIndex)=>{
        const selected=emoji===own, count=(counts[reactionIndex]||0)+Number(selected);
        return {emoji,name,selected,count,label:name+', '+count,bg:selected?'#E4E6F8':'transparent',pick:()=>pick(emoji)};
      });
      const chips=reactions.filter(reaction=>reaction.count>0).sort((left,right)=>Number(right.selected)-Number(left.selected)||right.count-left.count).slice(0,3);
      const send=async()=>{
        const text=String((this.state.h28Draft||{})[article.id]||'').trim();
        if(!text)return;
        const issue=commentIssue(text);
        if (issue) {
          setFeedback(issue);
          return;
        }
        if (!backend) { setFeedback('Обсуждение пока недоступно для этого материала.'); return; }
        if (!this.props.canCommentOnFeed) { setFeedback('Войди в NEBO, чтобы написать комментарий.'); return; }
        this.feedSending ||= new Set();
        if (this.feedSending.has(article.id)) return;
        this.feedSending.add(article.id);
        try {
          const comment = await backend.publishComment(article.id, text);
          if (!this.feedUnmounted) this.setState(state => {
            const previous = state.h28Comments?.[article.id] || [];
            const alreadyPresent = previous.some(item => item.id === comment.id);
            return {
              h28Comments: {...state.h28Comments,[article.id]:alreadyPresent ? previous : [...previous, comment]},
              h28CommentTotals: {...state.h28CommentTotals,[article.id]:(state.h28CommentTotals?.[article.id] ?? previous.length) + Number(!alreadyPresent)},
              h28Draft: {...state.h28Draft,[article.id]:String(state.h28Draft?.[article.id] || '').trim() === text ? '' : state.h28Draft?.[article.id]},
              commentFeedback: {...state.commentFeedback,[article.id]:''},
            };
          });
        } catch (error) {
          setFeedback(error?.message === 'FEED_COMMENT_401' || error?.message === 'FEED_COMMENT_403'
            ? 'Войди в NEBO, чтобы написать комментарий.'
            : error?.message === 'FEED_COMMENT_429'
              ? 'Слишком часто. Попробуй чуть позже.'
              : error?.message === 'FEED_COMMENT_422' || error?.message === 'FEED_COMMENT_400'
                ? 'Этот комментарий не прошёл проверку.'
                : 'Не удалось отправить. Текст сохранён, попробуй ещё раз.');
        } finally { this.feedSending.delete(article.id); }
      };
      const share=()=>{
        const rawLead = String(article.lead || '').trim();
        const shortLead = rawLead.length > 220 ? rawLead.slice(0, 217).replace(/\s+\S*$/, '') + '…' : rawLead;
        const shareText = [
          article.title,
          shortLead,
          'Из ленты NEBO · https://tvoi-goroskop.ru',
        ].filter(Boolean).join('\n\n');
        if (typeof this.props.sharePost === 'function') {
          void this.props.sharePost({ title: article.title, text: shareText }, this);
          return;
        }
        if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
          void navigator.share({ title: article.title, text: shareText }).catch(() => undefined);
          return;
        }
        if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
          void navigator.clipboard.writeText(shareText).then(() => this.toast('Новость скопирована - можно вставить в любой чат')).catch(() => undefined);
          return;
        }
        this.toast('Новость готова к отправке');
      };
      const metaShort = h28FormatMetaShort(article);
      return {
        ...article,metaShort,viewRef:backend ? this.feedViewRef(article.id) : undefined,share,unread:newFeedIdSet.has(String(article.id))&&!(s.nRead||{})[article.id],opened,hasFull:!!article.full,
        comments,commentsOpen,picker,chips,commentCount:visibleCommentCount || '',commentLabel:visibleCommentCount ? 'Комментарии: '+visibleCommentCount : 'Обсудить',
        feedback:s.commentFeedback?.[article.id]||'',draft:(s.h28Draft||{})[article.id]||'',readLabel:opened?'Свернуть':'Читать дальше',reactAria:own?'Изменить реакцию':'Выбрать реакцию',
        open:()=>this.setState({h28Post:opened?null:article.id,nRead:this.persistFeedRead({...this.state.nRead,[article.id]:true})}),
        tapBody:()=>{if(article.full)this.setState({h28Post:opened?null:article.id,nRead:this.persistFeedRead({...this.state.nRead,[article.id]:true})});},
        openPhoto:()=>{const src=article.photo||article.art;if(src)this.setState({h28LightboxImg:src,h28LightboxCap:article.title||article.artTitle||'',lbZoom:1,lbRot:0,lbX:0,lbY:0,lbDrag:false});},
        togglePicker:()=>setPicker(picker?null:article.id),showMore:!s.h28More,more:()=>this.setState({h28More:true}),reactions:s.h28More?reactions:reactions.slice(0,4),
        key:event=>{if(picker&&event.key==='Escape'){event.preventDefault();setPicker(null);}},
        toggleComments:()=>{
          this.setState({h28CommentsOpen:{...this.state.h28CommentsOpen,[article.id]:!commentsOpen}});
          if (!commentsOpen) void refreshComments();
        },
        onDraft:event=>this.setState({commentFeedback:{...this.state.commentFeedback,[article.id]:''},h28Draft:{...this.state.h28Draft,[article.id]:event.target.value}}),
        onKey:event=>{if(event.key==='Enter')send();},send
      };
    });
    const h28New=h28Posts.filter(article=>article.unread).length;
    const h28DateKeyOf=(published)=>{
      try{
        const dt=new Date(published);
        if(!Number.isFinite(dt.getTime()))return todayKp;
        return new Date(dt.getTime()+3*3600000).toISOString().slice(0,10);
      }catch{return todayKp;}
    };
    const yesterdayKp=new Date(Date.parse(todayKp+'T12:00:00Z')-86400000).toISOString().slice(0,10);
    const h28DatePillLabel=(dk)=>{
      if(dk===todayKp)return 'Сегодня';
      if(dk===yesterdayKp)return 'Вчера';
      const dt=new Date(dk+'T12:00:00Z');
      return Number.isFinite(dt.getTime())?(dt.getUTCDate()+' '+MGEN[dt.getUTCMonth()]):dk;
    };
    const h28DayGroups=[];
    for(const post of h28Posts){
      const dk=h28DateKeyOf(post.published);
      const last=h28DayGroups[h28DayGroups.length-1];
      if(last && last.dateKey===dk)last.posts.push(post);
      else h28DayGroups.push({dateKey:dk,dateLabel:h28DatePillLabel(dk),posts:[post]});
    }
    const hueOf = key => ({dariya:'rose', nika:'teal', mark:'blue', olya:'gold'})[key] || 'blue';
    const demoAt = (day,time) => Date.parse('2026-11-'+day+'T'+time+':00+03:00');
    const threads = [];
    const threadByPerson = Object.fromEntries(threads.map(thread => [thread.key,thread]));
    const chatRead = s.socialRead || {};
    const chatSent = s.socialSent || {};
    const noticeUnread = false;
    const unreadCount = threads.filter(thread => thread.new && !chatRead[thread.key]).length;
    const friendsSelected = s.socialTab !== 'messages';
    const socialPage = HOME28 && !nHub && scr === 'friends' && s.fScr === 'social';
    const socialChat = HOME28 && !nHub && scr === 'friends' && s.fScr === 'socialChat';
    const openChat = key => { this.clearSocialDraft(); this.setState({fScr:'socialChat',fWho:key,socialDraft:'',attachMenu:false,attachKey:s.pickCardRecipient?'card':null,pickCardRecipient:false,
      socialRead:{...this.state.socialRead,[key]:true}}); };
    const blankThreads = Object.keys(chatSent).filter(key => !threadByPerson[key] && FR.some(person=>person.k===key))
      .map(key => ({key,new:false,history:[]}));
    const threadRows = threads.concat(blankThreads).map(thread => {
      const person = FR.find(entry => entry.k === thread.key);
      if (!person) return null;
      const sent = chatSent[thread.key] || [];
      const latest = (sent.length ? sent.at(-1) : thread.history.at(-1));
      if (!latest) return null;
      const unread = thread.new && !chatRead[thread.key];
      return { name:person.name,initial:(person.name||'?')[0],hue:hueOf(person.k),avatar:'',hasAvatar:false,online:false,preview:latest[1]||latest[4]?.label,
        sortAt:sent.length ? (latest[3] || demoAt(18,'23:59')) : thread.at,time:latest[2],unread,friend:false,aria:person.name+', '+(unread?'непрочитанное сообщение, ':'')+(latest[1]||latest[4]?.label||''),
        open:()=>openChat(person.k) };
    }).filter(Boolean);
    const lastAstroMsg = astroHistory && astroHistory.length ? astroHistory[astroHistory.length - 1] : null;
    const astroPinnedRow = {
      name: 'Астролог NEBO',
      initial: 'N',
      hue: 'nebo',
      avatar: ASTRO_AVATARS[0],
      hasAvatar: true,
      online: true,
      preview: (lastAstroMsg && lastAstroMsg.id !== 'welcome-nebo' && lastAstroMsg.text)
        ? String(lastAstroMsg.text).replace(/\s+/g, ' ').slice(0, 74)
        : 'Астролог · Таролог · помнит карту, календарь и расклады',
      sortAt: Number.MAX_SAFE_INTEGER,
      time: (s.astroUnread || 0) > 0 ? 'новое' : 'онлайн',
      unread: (s.astroUnread || 0) > 0,
      friend: false,
      aria: 'Открыть чат с Астрологом NEBO',
      open: () => this.openAstroChat('', null),
    };
    const inboxRows = [astroPinnedRow, ...threadRows];

    inboxRows.sort((a,b)=>b.sortAt-a.sortAt);
    const friendRows = FR.map(person => ({name:person.name,initial:person.name[0],hue:hueOf(person.k),avatar:'',hasAvatar:false,online:false,
      preview:'Открыть переписку',time:'',unread:false,friend:true,aria:'Написать '+person.dat,
      open:()=>openChat(person.k)}));
    const personKey = s.fWho || 'dariya';
    const chatAttachments = [
      {key:'card',label:'Карта дня Таро',title:tdc.name,body:t.cardMeaning,img:dayFace},
      {key:'rune',label:'Руна дня',title:dayRuneS.name+' · '+dayRuneS.kw,body:dayRuneS.text,rune:dayRuneS.d}
    ];
    const savedReading=nSaved.find(item=>item.kind==='tarot' && item.purchased);
    if (plusOn || (acc!=='guest' && savedReading)) chatAttachments.push({
      key:'reading',label:'Мой расклад Таро',title:'Прошлое, сейчас, дальше',
      body:tarotV.reading.map(row=>row.label+' · '+row.name+'\n'+row.text).join('\n\n')
    });
    const chosen=chatAttachments.find(item=>item.key===s.attachKey);
    const chatMessages=((threadByPerson[personKey]?.history||[]).concat(chatSent[personKey]||[]))
      .map(([side,text,time,stamp,attachment])=>({side,text,time,attachment,plain:!attachment || !!text,attached:!!attachment,long:attachment?.key==='reading',short:attachment?.key!=='reading'}));
    const sendSocial=(attachment=chosen)=>{
      const draft=this.readSocialDraft().trim();
      if (!draft && !attachment) return;
      const key=this.state.fWho||'dariya';
      const sent=this.state.socialSent||{};
      this.clearSocialDraft();
      this.setState({socialDraft:'',attachKey:null,attachMenu:false,
        socialSent:{...sent,[key]:[...(sent[key]||[]),['out',draft,'сейчас',Date.now(),attachment]]}},()=>this.scrollSocialToEnd());
    };

    const designG = HOME28 && ['d','e','f','g'].includes(catalogueStyle);
    const astG = designG && nHub === 'hubNAstro';
    const nativePairCards = HOME28 && !nHub && scr === 'pair';
    const moreG = designG && nHub === 'hubNMore';
    const natalG = WHO.me;
    const plotPointG = (degree, radius) => {
      const radians = (natalG.asc - degree) * Math.PI / 180;
      return {x: +(50 - radius * Math.cos(radians)).toFixed(2), y: +(50 + radius * Math.sin(radians)).toFixed(2)};
    };
    const dotsG = astG ? natalG.nat.map(([key, degree], index) => ({
      ...plotPointG(degree, index % 2 ? 32 : 40),
      fill: {sun:'#D5861A', moon:'#6668C9', venus:'#129989', mars:'#C85A4C'}[key] || '#6878AD'
    })) : [];
    const testPreviewsG = moreG ? [T_WEEK, 'conflict', 'rhythm', 'bounds'].filter((key,index,all)=>all.indexOf(key)===index && TESTS[key]).map((key,index) => {
      const test = TESTS[key];
      return {title:test.title, question:test.q[0][0], duration:test.q.length+' вопросов · '+test.mins+' мин', active:index===0};
    }) : [];
    const shopOffersG = moreG ? [
      ['3 расклада Таро или рун','tarot'],
      ['Сезон вперёд','year'],
      ['Натальная карта целиком','sky'],
      ['Постер на день рождения','poster']
    ].flatMap(([title,tone]) => {
      const item = shopV.items.find(entry => entry.title === title);
      return item ? [{title:item.title, tone, art:item.stk}] : [];
    }).map((item,index)=>({...item,active:index===0})) : [];

    const thematicAstro = catalogueStyle === 'f';
    const astroMoonPreviews = thematicAstro && astG ? [
      [phaseName(demoMoon.phase)+' · освещена на '+demoMoon.illum+'%', 'garden'],
      ['Когда стричься и красить волосы', 'beauty'],
      ['Дни для посева и ухода за растениями', 'garden']
    ].map(([text,cat],index)=>({text,cat,active:index===0,hidden:index!==0})) : [];
    const coverEditions = {
  "18": {
    "title": "День без расписания",
    "lead": "Сегодня ты легка на подъём. В другой день ты бы ещё долго выбирала, куда пойти, а сегодня охотно свернёшь на незнакомую улицу просто потому, что там красиво.",
    "body": "В такие дни тебе особенно легко подхватить хорошую идею на ходу. И если прогулка случайно растянется до вечера, вряд ли тебе станет жалко этого времени. Иногда самый удачный пункт в планах появляется уже за порогом.",
    "yes": [
      "Выбраться засветло",
      "Пройтись новым путём"
    ],
    "no": [
      "Заполнять весь вечер заранее"
    ],
    "coverScene": "edition",
    "iso": "2026-11-18",
    "label": "Среда, 18 ноября",
    "number": "18",
    "month": "НОЯ"
  },
  "19": {
    "title": "День тишины",
    "lead": "Сегодня тебе понравится, когда вокруг у каждого свой тихий интерес. Ты читаешь, рядом кто-то рисует, и никто не чувствует, что паузу обязательно надо заполнить. Даже в хорошей компании можно немного помолчать.",
    "body": "А если выдастся час наедине с собой, прежние увлечения напомнят, чем когда-то тебя зацепили. Особенно приятно будет вернуться к тому, что ты отложила на самом интересном месте.",
    "yes": [
      "Побыть у воды",
      "Вернуться к любимой книге"
    ],
    "no": [
      "Брать на себя весь разговор"
    ],
    "coverScene": "edition",
    "iso": "2026-11-19",
    "label": "Четверг, 19 ноября",
    "number": "19",
    "month": "НОЯ"
  },
  "20": {
    "title": "Маленькие радости",
    "lead": "Сегодня ты особенно чутко замечаешь всё, что радует глаз. Зайдёшь за хлебом и задержишься у витрины с цветами. Окажется, что тебе нравится совершенно неожиданный оттенок, мимо которого ты обычно проходишь.",
    "body": "Это настроение пригодится и дома. Что-то давно знакомое вдруг захочется переставить поближе, на самое видное место. Приятно, когда твой вкус хоть изредка умеет удивить даже тебя.",
    "yes": [
      "Выбрать цветы по настроению",
      "Отметить приятную мелочь"
    ],
    "no": [
      "Искать повод для каждой радости"
    ],
    "coverScene": "edition",
    "iso": "2026-11-20",
    "label": "Пятница, 20 ноября",
    "number": "20",
    "month": "НОЯ"
  },
  "21": {
    "title": "Второе дыхание",
    "lead": "Сегодня к тебе легче вернётся азарт, особенно если ты уже пробовала что-то и в первый раз вышло так себе. Руки помнят больше, чем кажется. Стоит начать, и самое неловкое место вдруг пройдёшь почти не глядя.",
    "body": "Дальше будет интересно уже по другой причине. Захочется посмотреть, сколько ты теперь умеешь. Вот за это чувство мы и любим вторые попытки.",
    "yes": [
      "Попробовать ещё раз",
      "Размяться на свежем воздухе"
    ],
    "no": [
      "Сравнивать начало с чужим финишем"
    ],
    "coverScene": "edition",
    "iso": "2026-11-21",
    "label": "Суббота, 21 ноября",
    "number": "21",
    "month": "НОЯ"
  },
  "22": {
    "title": "День новых идей",
    "lead": "Сегодня у твоего воображения хороший размах. Из одной маленькой мысли легко вырастет целый замысел, особенно если дать себе немного времени помечтать. Сначала покажется, что это чересчур смело. А чуть позже ты сама начнёшь замечать, с чего можно начать.",
    "body": "К вечеру у идеи вполне может появиться имя. Самое приятное сейчас - она ещё целиком твоя, и её можно придумать именно такой, как хочется.",
    "yes": [
      "Записать удачную мысль",
      "Посмотреть на вечернее небо"
    ],
    "no": [
      "Требовать от идеи готового плана"
    ],
    "coverScene": "edition",
    "iso": "2026-11-22",
    "label": "Воскресенье, 22 ноября",
    "number": "22",
    "month": "НОЯ"
  }
};
    const personalEditions = {
      "23": {"title": "Вечер хороших историй", "lead": "Сегодня тебя легко порадовать тёплым разговором или красивым фильмом, в который приятно провалиться с головой. Кто-то из близких может неожиданно напомнить о себе добрым сообщением - ответь, беседа выйдет душевной. Не жди особого повода для праздника: плед, любимая чашка чая и пара часов для себя сделают этот день по-настоящему уютным.", "body": "Самые тёплые воспоминания часто рождаются в обычные вечера без спешки.", "yes": ["Включить фильм, который давно хотелось посмотреть", "Написать тому, с кем приятно болтать"], "no": ["Спорить в переписке по мелочам", "Отказывать себе в уютном вечере"], "iso": "2026-11-23", "number": "23", "month": "НОЯ", "label": "Понедельник, 23 ноября", "art": "/canvas-assets/nebo-nov-23.webp"},
      "24": {"title": "День вкусных радостей", "lead": "Сегодня настроение напрямую зависит от маленьких удовольствий - ароматного кофе, любимого блюда или красивой мелочи для души. Если потянет зайти в новое кафе или приготовить что-то особенное на ужин, смело соглашайся: этот маленький праздник зарядит теплом на несколько дней вперёд. Рядом с тобой сегодня особенно уютно и светло.", "body": "Позволь себе немного больше радости - сегодня мир охотно балует тебя в ответ.", "yes": ["Побаловать себя любимым блюдом", "Позвать близкого человека на ужин или чай"], "no": ["Экономить на собственном хорошем настроении", "Торопиться, когда можно насладиться моментом"], "iso": "2026-11-24", "number": "24", "month": "НОЯ", "label": "Вторник, 24 ноября", "art": "/canvas-assets/nebo-nov-24.webp"},
      "25": {"title": "День добрых совпадений", "lead": "Сегодня всё складывается с лёгкой улыбкой: может неожиданно встретиться знакомое лицо, прийти вовремя нужная новость или найдётся то, что давно считал потерянным. Люди вокруг сегодня добрее и открытее, чем кажется на первый взгляд. Если чувствуешь лёгкий порыв позвонить или зайти в гости - не откладывай, тебе будут искренне рады.", "body": "Приятные случайности сегодня не случайны - лови их с улыбкой.", "yes": ["Улыбнуться первому встречному или знакомому", "Сказать «да» неожиданной встрече"], "no": ["Искать подвох там, где к тебе искренне добры", "Накручивать себя из-за чужой суеты"], "iso": "2026-11-25", "number": "25", "month": "НОЯ", "label": "Среда, 25 ноября", "art": "/canvas-assets/nebo-nov-25.webp"},
      "26": {"title": "День приятных открытий", "lead": "Сегодня глаз сам цепляется за красивое и необычное - интересная книга, красивая мелодия, удачная идея или комплимент, который поднимет настроение до небес. Ты видишь детали, мимо которых другие проходят, и именно в них сегодня прячется твоя удача. Хороший день для вдохновения, лёгких покупок и разговоров, после которых на душе светло.", "body": "Вокруг тебя сегодня больше хорошего, чем кажется на первый взгляд.", "yes": ["Обратить внимание на то, что вызывает улыбку", "Поделиться тёплым словом с близким"], "no": ["Слушать тех, кто любит поворчать", "Откладывать маленькую радость на потом"], "iso": "2026-11-26", "number": "26", "month": "НОЯ", "label": "Четверг, 26 ноября", "art": "/canvas-assets/nebo-nov-26.webp"},
      "27": {"title": "Хороший день", "lead": "Сегодня удача на твоей стороне - особенно там, где ты действуешь смело и с хорошим настроением. Может прийти приятная новость, неожиданный знак внимания или удачный поворот в вопросе, о котором ты недавно думал. Не скромничай: твоё обаяние и живая улыбка сегодня открывают любые двери быстрее любых долгих уговоров.", "body": "Вечер обещает быть лёгким и тёплым - проведи его рядом с теми, кого любишь.", "yes": ["Попробовать то, к чему давно лежит душа", "Встретиться или созвониться со своими людьми"], "no": ["Сомневаться в себе на ровном месте", "Портить настроение чужим спором"], "iso": "2026-11-27", "number": "27", "month": "НОЯ", "label": "Пятница, 27 ноября", "art": "/canvas-assets/nebo-nov-27.webp"},
      "28": {"title": "День свежего ветра", "lead": "Сегодня так и тянет выбраться из дома - пройтись по красивой улице, съездить в любимое место или просто сменить привычный маршрут. Движение и свежий воздух моментально вернут лёгкость в голове и подарят пару светлых идей. Даже короткая прогулка сегодня может подарить приятную встречу или неожиданное вдохновение.", "body": "Маленькая перемена обстановки сегодня работает лучше любого отдыха.", "yes": ["Выйти на прогулку и сменить маршрут", "Позвать с собой того, с кем легко молчать и смеяться"], "no": ["Засиживаться в четырёх стенах весь день", "Переживать о том, что ещё даже не случилось"], "iso": "2026-11-28", "number": "28", "month": "НОЯ", "label": "Суббота, 28 ноября", "art": "/canvas-assets/nebo-nov-28.webp"},
    };
    const profileDates=testPerson==='me'?personalEditions:coverEditions;
    const dariaPhotos={"18": "/canvas-assets/forecast-cover-train.webp", "19": "/canvas-assets/forecast-day-1470770841072-f978cf4d019e.webp", "20": "/canvas-assets/forecast-day-1490750967868-88aa4486c946.webp", "21": "/canvas-assets/forecast-day-1464822759023-fed622ff2c3b.webp", "22": "/canvas-assets/forecast-day-1519681393784-d120267933ba.webp"};
    const editionKey=s.forecastDate && profileDates[s.forecastDate]?s.forecastDate:(profileDates[this.props.editionDay]?this.props.editionDay:(testPerson==='me'?'27':'18'));
    const liveEdition=this.props.forecastCover?profileDates[editionKey]:null;
    const edition=liveEdition || coverEditions[this.props.editionDay];
    const basePreview = REAL || this.props.localCalendar ? { title: '', coverScene: 'open-air', lead: '', body: '', yes: [], no: [], art: null } : edition || (testPerson==='dariya'?{
      title:'День без расписания', coverScene:'on-the-move',
      lead:'Сегодня ты легка на подъём. Если кто-нибудь напишет «увидимся на неделе?», тебе самой может понравиться ответ «а давай сегодня». Особенно если вы сто лет пытаетесь выбрать вечер, когда всем удобно.',
      body:'Впрочем, и одной сегодня может быть хорошо. Пройтись пешком, пока светло, зайти туда, куда давно заглядывалась. Самое приятное - у тебя есть силы на то, чего хочется самой, даже в самую обычную среду.',
      yes:['Выбраться засветло','Увидеться с тем, по кому соскучилась'],
      no:['Собирать всех сразу','Заполнять планами весь вечер']
    }:{
      title:'День азарта', coverScene:'open-air',
      lead:'Сегодня в тебе просыпается азарт. Даже занятие, которое раньше казалось сложным, вдруг хочется попробовать ещё раз. Особенно если в прошлый раз до «победы» не хватило самую малость.',
      body:'Днём тебе может понравиться всё, где есть простор для импровизации. Свернуть на незнакомую тропинку, заглянуть туда, мимо чего обычно проходишь, остаться подольше, если хорошо. К вечеру этот азарт стихнет. И ты вполне можешь первым предложить остальным побыть дома.',
      yes:['Прогуляться по лесу','Позвать кого-нибудь с собой'],no:['Искать подвох в приятной мелочи','Заранее расстраиваться из-за того, чего ещё не случилось'],
      art:null
    });
    const todayLoading = Boolean((REAL || this.props.localCalendar) && !this.props.noChart && REAL_TODAY && REAL_TODAY.loading);
    const dayPreview = todayLoading ? {
      title: '',
      lead: '',
      body: '',
      yes: [],
      no: [],
      art: null,
      loading: true,
    } : this.props.noChart ? {
      ...basePreview,
      title: 'Личный гороскоп по твоей карте',
      lead: 'Укажи дату и город рождения. Смотри личный прогноз и натальную карту, проверяй совместимость с близкими, делай расклады Таро и рун и задавай вопросы по своей карте.',
      body: '',
      yes: [],
      no: [],
    } : {
      ...basePreview,
      yes: Array.isArray(basePreview.yes) && basePreview.yes.length ? [...basePreview.yes] : (REAL || this.props.localCalendar ? [] : ['Позвонить человеку, по которому скучаешь', 'Порадовать себя вкусным вечером']),
      no: Array.isArray(basePreview.no) && basePreview.no.length ? [...basePreview.no] : (REAL || this.props.localCalendar ? [] : ['Спорить на эмоциях в переписке', 'Портить себе вечер чужой суетой']),
    };
    const coverChoice = this.props.forecastCover;
    const editionDate=(day,opts)=>__fmtDate(new Date(day.iso+'T12:00:00Z'), localText('ru-RU','en-GB','es-ES'), {...opts,timeZone:'UTC'});
    const editionLabel=day=>L==='ru'?day.label:editionDate(day,{weekday:'long',day:'numeric',month:'long'});
    const realTodayIso = todayKp;
    const realTodayDateObj = new Date(realTodayIso + 'T12:00:00Z');
    const MONTH_SHORT_UP = ['ЯНВ','ФЕВ','МАР','АПР','МАЙ','ИЮН','ИЮЛ','АВГ','СЕН','ОКТ','НОЯ','ДЕК'];
    const realCoverDay = String(realTodayDateObj.getUTCDate());
    const realCoverMonth = L === 'ru'
      ? MONTH_SHORT_UP[realTodayDateObj.getUTCMonth()]
      : __fmtDate(realTodayDateObj, locale, { month: 'short', timeZone: 'UTC' }).replace('.', '').toUpperCase();
    let coverWeek = [], coverFullMonth = '', coverWeekday = '';
    if (coverChoice && (REAL || edition)) {
      const date = realTodayDateObj;
      const offset = (date.getUTCDay() + 6) % 7;
      const label = (day, options) => __fmtDate(day, 'ru-RU', {...options, timeZone:'UTC'});
      const capitalize = text => text ? text[0].toUpperCase() + text.slice(1) : '';
      coverFullMonth = capitalize(label(date,{month:'long'}));
      coverWeekday = capitalize(label(date,{weekday:'long'}));
      coverWeek = Array.from({length:7}, (_,i) => {
        const day = new Date(date);
        day.setUTCDate(date.getUTCDate() + i - offset);
        return {name:label(day,{weekday:'short'}), number:day.getUTCDate(), current:i===offset};
      });
    }
    const gModel = {
      thematic: thematicAstro, plainCards: !thematicAstro,
      astro: astG, more: moreG,
      date: homeDate.label, month: homeDate.monthName,
      forecastLabel:localText('Личный гороскоп','Personal horoscope','Horóscopo personal'),
      headline: dayPreview.title,
      forecast: () => {
        this.navMode = 'tab';
        this.setState({navHub:'hubNHome',screen:'today',period:'day',h28Forecast:true,popup:null,chartOf:'me'});
        if (this.scroller) this.scroller.scrollTop = 0;
      },
      sign: SIGNS.ru[si], signArt: ILL[si], signs: nGo({screen:'signs',signsMode:'zodiac'}),
      dates: nGo({screen:'today',period:'dates',topic:'',dPick:null}),
      calendar: ['Вт','Ср','Чт'].map((weekday,index)=>({weekday,day:homeDate.day+index-1,today:index===1})),
      horse: CN_IMG[6], chinese: nGo({screen:'signs',signsMode:'cn',cnBrowseYear:curCnYear,cnIdx:cycleYear(curCnYear).a}),
      year: nGo({screen:'year'}), months: yearV.rows.slice(0,3).map(({month},index)=>({label:month.slice(0,3),current:index===0})),
      natal: nGo({screen:'mine',seg:'natal',chartOf:'me'}),
      natalLine: this.props.noChart ? 'Укажи дату рождения, чтобы построить карту' : ((natalG.nat && natalG.nat[0] && natalG.nat[1] && natalG.nat[0][3] === natalG.nat[1][3]) ? 'Солнце и Луна '+SIGNS_IN[SIGNS.ru.indexOf(natalG.nat[0][3])] : 'Карта неба в момент твоего рождения'),
      natalRays: astG ? natalG.cusps.map(degree=>{const dot=plotPointG(degree,46); return 'M50 50L'+dot.x+' '+dot.y;}) : [],
      natalLinks: astG ? natalG.nat.flatMap(([,degree],index)=>natalG.nat.slice(index+1).flatMap(([,other])=>{
        const distance = Math.abs(degree-other);
        const angle = Math.min(distance,360-distance);
        const aspect = ASPC.find(([exact,orb])=>Math.abs(exact-angle)<=orb);
        if (!aspect) return [];
        const from = plotPointG(degree,27), to = plotPointG(other,27);
        return [{path:'M'+from.x+' '+from.y+'L'+to.x+' '+to.y,color:aspect[2]}];
      })) : [],
      natalDots: dotsG,natalAccent:dotsG[0],
      matrix: nGo({screen:'mine',seg:'matrix',chartOf:thematicAstro ? (s.chartOf || 'me') : 'me'}),
      matrixKicker: thematicAstro ? (who.other ? 'Матрица '+who.gen+' · ' : 'Матрица · ')+who.mxV[4] : 'По дате рождения',
      matrixCaption: thematicAstro ? 'Таланты, деньги и твоя опора' : 'Как получились твои числа',
      numberCaption: thematicAstro ? 'Числа твоего имени и даты рождения' : 'Что говорят имя и дата рождения',
      number: lpOf('me'), numbers: nGo({screen:'mine',seg:'numbers',chartOf:'me'}),
      moon: nGo({screen:'moon',moonDay:todayIdx,moonMon:curMonNum}),
      moonPreviews: astroMoonPreviews,
      moonPicture: PL.moon,
      moonShadow: darkPath(demoMoon.illum/100,44.5),
      moonShadowTransform: demoMoon.waxing ? 'scale(1,1)' : 'scale(-1,1)',
      openMoonPreview:event=>{
        const preview = astroMoonPreviews[Number(event.currentTarget.dataset.visibleSlide)] || astroMoonPreviews[0];
        nGo({screen:'moon',moonDay:todayIdx,moonMon:curMonNum,moonCat:preview?.cat || 'garden',moonOp:''})();
      },
      moonLine: L === 'ru'
        ? (phaseName(demoMoon.phase) + ' ' + SIGNS_IN[demoMoon.sign] + '. Освещена на ' + demoMoon.illum + '%.')
        : L === 'es'
          ? (phaseName(demoMoon.phase) + ' en ' + SIGNS.es[demoMoon.sign] + '. Iluminada al ' + demoMoon.illum + '%.')
          : (phaseName(demoMoon.phase) + ' in ' + SIGNS.en[demoMoon.sign] + '. Illuminated ' + demoMoon.illum + '%.'),
      tarot: nGo({screen:'mine',seg:'tarot'}),
      tarotName: tdc.done ? tdc.name : 'Карта дня',
      tarotPreview: tdc.done ? 'Карта дня · '+tdc.name : 'Карта дня',
      tarotCaption: thematicAstro ? 'Карта на сегодня или расклад на твой вопрос' : 'Карта дня и расклады',
      tarotDrawn: tdc.done,
      tarotArt: tdc.done ? dayFace : P('5667daf563988b44ecd0bf2f267031c7'),
      runes: nGo({screen:'mine',seg:'runes'}), runeArt: dayRuneS.d, runeLine: dayRuneS.name+' · '+dayRuneS.kw,
      runeKicker: thematicAstro ? 'Руна дня · '+dayRuneS.name : 'Руна дня',
      runeCaption: thematicAstro ? 'Значение руны дня и расклад из трёх рун' : dayRuneS.name+' · '+dayRuneS.kw,
      rest: nGo({screen:'rest'}), restRef: this.gRestRef ||= clip=>this.observeGRest(clip),
      tests: nGo({screen:'tests'}), shop: nGo({screen:'shop'}),
      testPreviews: testPreviewsG, shopOffers: shopOffersG,
      morePreviewRef: this.gMorePreviewRef ||= root=>this.observeGMorePreviews(root),
      premiumSub: plusOn ? 'Все 12 глав, расклады и вопросы открыты' : 'Открой все 12 глав, расклады и вопросы',
      moreRows: moreG ? [
        ['Твои карты','Твоя натальная карта и близкие',STK.chart,{screen:'myCharts'}],
        ['Мои разборы','Сохранённые карты дня и расклады',STK.doc,null],
        ['Подарить Premium','Подарок другу на 1, 3 или 12 месяцев',STK.gift,{screen:'gift'}],
        ['Мои покупки','История покупок и чеки',STK.bag,{screen:'purchases'}]
      ].map(([title,sub,icon,route])=>({title,sub,icon,premium:false,go:route?nGo(route):nGoHub('Saved')})) : []
    };
    const zodiacStudy = astG && catalogueStyle !== 'd';
    const astroStudy = {natalStyle:this.props.natalStyle || 'b',enabled:zodiacStudy, plain:!zodiacStudy, variant:catalogueStyle};
    if (zodiacStudy) {
      const topicOptions = [['Свидание','Свидание'],['Поездка','Путешествие'],['Покупка','Крупная покупка']];
      const topicIndex = s.astroTopic ?? 1;
      const [topicLabel, topicName] = topicOptions[topicIndex];
      const upcoming = dRun(topicName).filter(day=>day.i>=D_TODAY);
      const good = upcoming.filter(day=>day.cat==='g');
      const featuredDay = (good.length ? good : upcoming).slice().sort((a,b)=>b.sc-a.sc || a.i-b.i)[0] || { i: D_TODAY, x: dayX(D_TODAY) };
      const lunarDay = featuredDay.x || dayX(D_TODAY);
      const personalAnimal = cnOf(bdOf('me'));
      const yearIndex = s.astroYearMonth ?? 0;
      const selectedMonth = (yearV.rows[yearIndex] && yearV.rows[yearIndex].month) || MNOM[curMonNum - 1];
      const userAnimal = !!s.astroPersonalAnimal;
      const tileYear=s.cnBrowseYear ?? (userAnimal ? personalAnimal.y : curCnYear);
      const animalIndex=cycleYear(tileYear).a;
      const autoDates = catalogueStyle==='f' ? [1,0,2].map((i,index)=>{
        const topicForSlide = topicOptions[i][1];
        const up = dRun(topicForSlide).filter(day=>day.i>=D_TODAY);
        const goodUp = up.filter(day=>day.cat==='g');
        const picked = (goodUp.length ? goodUp : up).slice().sort((a,b)=>b.sc-a.sc || a.i-b.i)[0] || dayX(D_TODAY);
        const px = picked.x || dayX(D_TODAY);
        return {label:['Для свидания','Для поездки','Для покупки'][i],day:px.d,month:MGEN[px.m - 1],
          detail:WDN[px.wd],topic:topicForSlide,
          pick:picked.i != null ? picked.i : D_TODAY,active:index===0,hidden:index!==0};
      }) : [];
      const autoYear = [[4,'Время для свиданий'],[5,'Работа сдвигается с места'],[6,'Время для планов на двоих']].map(([index,head],i)=>({
        index,head,month:yearV.rows[index]?.month || MNOM[(curMonNum - 1 + index) % 12],active:i===0,hidden:i!==0
      }));
      const openAstroMonth = index=>{
        nGo({screen:'year'})();
        requestAnimationFrame(()=>{
          const month=this.scroller?.querySelectorAll('.ast-year-target')[index] || this.scroller?.querySelector('.year-locked');
          if (month && index>0) month.scrollIntoView({block:'start'});
        });
      };
      Object.assign(astroStudy,{
        observe: this.astroStudyRef ||= node=>this.observeAstroStudy(node),
        effects: catalogueStyle==='f', autoPreview:catalogueStyle==='f',manualPreview:catalogueStyle!=='f',
        autoDates,autoYear,
        openAutoDate:()=>{
          nGo({screen:'today',period:'dates',topic:'',dPick:null})();
        },
        openAutoYear:event=>{
          const selected = autoYear[Number(event.currentTarget.dataset.visibleSlide)] || autoYear[0];
          openAstroMonth(selected.index);
        },
        mountFilm: this.astroFilmRef ||= clip=>{
          if (clip) requestAnimationFrame(()=>{
            const card=clip.closest('.g-animate-item');
            if (card) {clip.onloadeddata=()=>this.syncAstroFilms(card);this.syncAstroFilms(card);}
          });
        },
        otherElement:catalogueStyle==='f' && ![3,7,11].includes(si),
        signElementFilm: this.props.resolveApiUrl ? this.props.resolveApiUrl('/canvas-assets/nebo-nov-'+['fire','earth','air','water'][si%4]+'.webm') : '/canvas-assets/nebo-nov-'+['fire','earth','air','water'][si%4]+'.webm',
        signElementArt:'/canvas-assets/nebo-nov-'+['fire','earth','air','water'][si%4]+'.webp',
        waterScene:catalogueStyle==='f' && [3,7,11].includes(si),
        fireTile:cycleYear(tileYear).e===3,otherTile:cycleYear(tileYear).e!==3,
        liveZodiac:Boolean(SIGN_VID[si]),
        stillZodiac:!SIGN_VID[si],
        signGlow:ELEM_GLOW[si%4],
        signFilm:SIGN_VID[si],
        elementFilm: this.props.resolveApiUrl ? this.props.resolveApiUrl(elementArt(tileYear).replace(".webp",".webm")) : elementArt(tileYear).replace(".webp",".webm"), elementArt:elementArt(tileYear), elementKey:['metal','water','wood','fire','earth'][cycleYear(tileYear).e],
        
        turnTarot:catalogueStyle==='f' && tdc.done,
        dateSwitch:!!s.astroDateSwitch, yearSwitch:yearIndex%2===1,
        signAria:'Открыть гороскоп. '+SIGNS.ru[si],
        signKey:signKey[si],
        openSign:nGo({screen:'signs', signsMode:'zodiac', signPeriod:'today'}),
        signChoices:[['Сегодня','today'],['Неделя','week']].map(([label,signPeriod])=>({
          label,go:nGo({screen:'signs',signsMode:'zodiac',signPeriod})
        })),
        dateTop:good.length ? topicLabel+' · лучший день' : topicLabel+' · обзор дат',
        dateNumber:lunarDay.d,
        dateMonth:MGEN[lunarDay.m-1],
        dateAria:'Хорошие даты. '+topicLabel+'. '+dTitle(featuredDay.i),
        days:[-1,0,1].map(offset=>{
          const start=Math.min(D_FROM+D_CELLS-3, Math.max(D_FROM,featuredDay.i-1));
          const day=dayX(start+offset+1);
          return {label:['Пн','Вт','Ср','Чт','Пт','Сб','Вс'][day.wd],number:day.d,chosen:day.i===featuredDay.i};
        }),
        topics:topicOptions.map(([label],index)=>({label,on:index===topicIndex,pick:()=>{if(index!==topicIndex)this.setState({astroTopic:index,astroDateSwitch:!this.state.astroDateSwitch});}})),
        openDate:nGo({screen:'today',period:'dates',topic:'',dPick:null}),
        animalYear: (L === 'ru' ? cnAdj(cycleYear(tileYear)) : L === 'es' ? (animalLabel(cycleYear(tileYear).a) + ' de ' + elementLabel(cycleYear(tileYear).e)) : (elementLabel(cycleYear(tileYear).e) + ' ' + animalLabel(cycleYear(tileYear).a))) + ' · ' + tileYear,
        animalAria:'Китайский гороскоп. '+CN[animalIndex][0],
        animalArt:CN_IMG[animalIndex],
        isHorse:animalIndex===6,
        openAnimal:nGo({screen:'signs',signsMode:'cn',cnIdx:cycleYear(curCnYear).a,cnBrowseYear:curCnYear}),
        animals:[{label:String(curCnYear),on:!userAnimal,pick:()=>this.setState({astroPersonalAnimal:false,cnBrowseYear:curCnYear})},
          {label:'Твой знак',on:userAnimal,pick:()=>this.setState({astroPersonalAnimal:true,cnBrowseYear:personalAnimal.y})}],
        yearMonth:selectedMonth,
        yearAria:'Год вперёд. Открыть прогноз: '+selectedMonth,
        yearSteps:yearV.rows.map((_,index)=>({on:index===yearIndex})),
        firstMonth:yearIndex===0,lastMonth:yearIndex===yearV.rows.length-1,
        prevMonth:()=>this.setState({astroYearMonth:Math.max(0,(this.state.astroYearMonth ?? 0)-1)}),
        nextMonth:()=>this.setState({astroYearMonth:Math.min(yearV.rows.length-1,(this.state.astroYearMonth ?? 0)+1)}),
        openYear:()=>openAstroMonth(yearIndex),
      });
    }

    const directory=(()=>{
    const query=s.astroSearch || '';
    const normal=text=>text.toLocaleLowerCase().replace(/ё/g,'е').trim();
    const terms=normal(query).split(/\s+/).filter(Boolean);
    const dayTitle=localText('Карта дня Таро','Tarot card of the day','Carta del día del tarot');
    const spreadTitle=localText('Расклад Таро на вопрос','Tarot question spread','Tirada de tarot para una pregunta');
    const openSpread=()=>{
      nGo({screen:'mine',seg:'tarot',tarotSample:false})();
      requestAnimationFrame(()=>{
        const question=this.el_tarotDeck, scroll=this.scroller;
        if(!question?.isConnected || !scroll)return;
        scroll.scrollTop+=question.getBoundingClientRect().top-scroll.getBoundingClientRect().top-78;
      });
    };
    const entries=[
      ['forecast','forecast',localText('Личный гороскоп','Personal horoscope','Horóscopo personal'),dayPreview.title+' прогноз сегодня','M12 3l1.8 5.8L20 11l-6.2 2.2L12 20l-2.2-6.8L4 11l5.8-2.2z',gModel.forecast],
      ['signs','forecast',localText('Гороскоп по знакам зодиака','Zodiac horoscopes','Horóscopo por signo'),SIGNS.ru.join(' '),'M5 3q11 9 0 18m14-18q-11 9 0 18M6 12h12',astroStudy.openSign || gModel.signs],
      ['dates','forecast',localText('Хорошие даты','Good dates','Fechas favorables'),'календарь встреча поездка покупка','M4 6h16v15H4zM8 3v5m8-5v5M4 11h16m-11 4 2 2 4-4',nGo({screen:'today',period:'dates',topic:'',dPick:null})],
      ['chinese','forecast',localText('Китайский гороскоп','Chinese horoscope','Horóscopo chino'),'восточный лошадь стихия год рождения','M12 3l8 9-8 9-8-9zM8 12h8m-4-4v8',astroStudy.openAnimal || gModel.chinese],
      ['year','forecast',localText('Год вперёд','Year ahead','El año que viene'),'прогноз месяцы 12','M4 5h16v15H4zM8 3v4m8-4v4M7 16l4-4 3 2 3-4',gModel.year],
      ['natal','birth',localText('Натальная карта','Birth chart','Carta natal'),'планеты дома аспекты карта рождения','M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM6 16l5-12 8 12z',gModel.natal],
      ['matrix','birth',localText('Матрица судьбы','Destiny matrix','Matriz del destino'),'числа дата рождения','M12 2l10 10-10 10L2 12zM6 6h12v12H6z',gModel.matrix],
      ['numbers','birth',localText('Нумерология','Numerology','Numerología'),'имя число судьбы числа','M10 4 7 20m10-16-3 16M4 9h16M3 15h16',gModel.numbers],
      ['moon','lunar',localText('Лунные календари','Lunar calendars','Calendarios lunares'),'луна фазы стрижка сад','M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11z',gModel.moon],
      ['tarotDay','lunar',dayTitle,'таро карты карту дня сегодня card today carta diaria','M7 3h11v18H7zM12.5 8l2.5 4-2.5 4-2.5-4z',tdc.go],
      ['tarotSpread','lunar',spreadTitle,'карты таро гадание гадания погадать расклады гадать гаданий вопрос tarot reading divination adivinación consulta','M7 3h12v17H7zM4 7v15h11m-2-15 3 4-3 4-3-4z',openSpread],
      ['runes','lunar',localText('Руны','Runes','Runas'),'руна дня расклад','M7 21V3l10 5-10 4m0-4 8 7',gModel.runes]
    ];

    const matches={},groups={},sectionsByName=new Map();
    const headings={
      forecast:localText('Гороскопы','Horoscopes','Horóscopos'),birth:localText('Натальная карта и числа','Birth chart and numbers','Carta natal y números'),
      lunar:localText('Луна и расклады','Moon and readings','Luna y tiradas')
    };
    const icons=Object.fromEntries(entries.map(([key,,, ,icon])=>[key,icon]));
    const add=(section,title,go,icon,aliases='')=>{
      entries.push(['sub'+entries.length,section,title,aliases,icons[icon],go]);
    };
    const from=(patch,action)=>()=>{nGo(patch)();action();};
    const at=(patch,selector,value)=>()=>{nGo(patch)();requestAnimationFrame(()=>{
      const scroll=this.scroller;
      if(!scroll)return;
      const target=value===undefined?scroll.querySelector(selector):Array.from(scroll.querySelectorAll(selector)).find(node=>node.getAttribute('data-dir-target')===value);
      if(target)scroll.scrollTop+=target.getBoundingClientRect().top-scroll.getBoundingClientRect().top-78;
    });};
    if(astG && (s.astroList || terms.length)){
      const L=localText;
      const home=L('Главная и лента','Home and feed','Inicio y noticias'), sky=L('Небо сегодня','Sky today','El cielo hoy');
      const zodiac=L('Знаки зодиака','Zodiac signs','Signos del zodiaco'), east=L('Китайский гороскоп','Chinese zodiac','Horóscopo chino');
      const calendar=L('Хорошие даты','Good dates','Fechas favorables'), natal=L('Натальная карта','Birth chart','Carta natal');
      const matrix=L('Матрица судьбы','Destiny matrix','Matriz del destino'), numbers=L('Нумерология','Numerology','Numerología');
      const moon=L('Лунные календари','Lunar calendars','Calendarios lunares'), tarot=L('Таро','Tarot','Tarot'), runes=L('Руны','Runes','Runas');
      const pair=L('Совместимость','Compatibility','Compatibilidad'), social=L('Друзья и сообщения','Friends and messages','Amigos y mensajes');
      const extra=L('Ещё','More','Más'), relax=L('Отдых','Relax','Descanso'), quizzes=L('Тесты','Quizzes','Tests'), shop=L('Магазин','Shop','Tienda');
      const settings=L('Настройки','Settings','Ajustes');
      const birthPage={screen:'mine',seg:'natal',chartOf:'me'}, matrixPage={...birthPage,seg:'matrix'}, numPage={...birthPage,seg:'numbers'};
      const runePage={screen:'mine',seg:'runes'}, shopPage={screen:'shop'}, settingsPage={screen:'profile'};
      const todayPage={screen:'today',navHub:'hubNHome',period:'day',h28Forecast:true};
      add(home,L('Главная','Home','Inicio'),nGoHub('Home'),'forecast');
      add(home,L('Лента новостей','News feed','Noticias'),at({...todayPage,h28Forecast:false},'.h28-feed-title'),'forecast');
      for(const [period,title] of [['week',L('Прогноз на неделю','Weekly forecast','Pronóstico semanal')],['month',L('Прогноз на месяц','Monthly forecast','Pronóstico mensual')]])
        add(home,title,nGo({screen:'today',period}),'forecast','гороскоп');
      add(sky,L('Твоё настроение сегодня','Your mood today','Tu ánimo hoy'),at({...todayPage,moodOpen:true},'.today-mood-face'),'moon');
      add(sky,L('Магнитные бури','Geomagnetic storms','Tormentas geomagnéticas'),nGo({...todayPage,popup:'n35Kp'}),'moon','солнце kp');
      add(sky,L('Меркурий','Mercury','Mercurio'),nGo({...todayPage,popup:'h28Mercury'}),'moon','ретроград');
      add(sky,L('Число дня','Number of the day','Número del día'),nGo({...todayPage,popup:'dayNumber'}),'numbers');
      signGrid.forEach((sign,i)=>add(zodiac,L(sign.name,SIGNS.en[i],SIGNS.es[i]),nGo({screen:'signs',signsMode:'zodiac',signIdx:i,signPeriod:'today'}),'signs',sign.name));
      cnV.grid.forEach((animal,i)=>add(east,animal.name,nGo({screen:'signs',signsMode:'cn',cnIdx:i,cnBrowseYear:yearForAnimal(i,selectedYear)}),'chinese','восточный'));
      for(const [category,topics] of TG)for(const [name] of topics)
        add(calendar,name,nGo({screen:'today',period:'dates',topic:name,dPick:null}),'dates',category);
      const guide=L('Справочник','Guide','Guía');
      add(natal,guide,nGo({screen:'guide',guideTab:'planets'}),'natal');
      for(const [key,title] of [['planets','Планеты'],['signs','Знаки зодиака'],['houses','Дома'],['aspects','Аспекты'],['points','Точки карты']])
        add(guide,title,nGo({screen:'guide',guideTab:key}),'natal');
      for(const [i,desc] of HOUSES.entries())add(guide,(i+1)+' дом',nGo({screen:'guide',guideTab:'houses',popup:'house_'+(i+1)}),'natal',desc);
      for(const [i,aspect] of ASP.entries())add(guide,aspect[0],nGo({screen:'guide',guideTab:'aspects',popup:'asp_'+i}),'natal','аспект');
      for(const key of ['asc','mc','dsc','ic','node','snode'])add(guide,PT_NAME[key],nGo({screen:'guide',guideTab:'points',popup:'planet_'+key}),'natal',PT_SUB[key]);
      for(const item of PLG)add(guide,item[1],nGo({screen:'guide',guideTab:'planets',popup:'guideItem',guideItem:item[0]}),'natal',item[2]);
      for(const item of positions)add(natal,item.planet,from(birthPage,item.open),'natal','положение');
      add(natal,'Рассказ по натальной карте',at({...birthPage,story:'story'},'[data-dir-chapters]'),'natal','главы разбор');
      add(natal,'Натальная карта по темам',at({...birthPage,story:'topics'},'[data-dir-chapters]'),'natal','главы разбор');
      add(natal,'Задать вопрос о карте',from(birthPage,()=>this.askNow('')),'natal','астролог');
      for(const item of mx.sections)add(matrix,item.title,item.locked?from(matrixPage,item.open):at(matrixPage,'[data-dir-target]',item.title),'matrix');
      for(const item of nmr.items)add(numbers,item.over,from(numPage,item.open),'numbers');
      for(const item of numV.more)add(numbers,item.title,from(numPage,item.open),'numbers');
      add(numbers,'Квадрат Пифагора',at(numPage,'[data-dir-pyth]'),'numbers','психоматрица');
      for(const item of MCAT){
        const page={screen:'moon',moonCat:item.k,moonOp:'',moonDay:todayIdx,moonMon:curMonNum};
        add(moon,item.name,nGo(page),'moon');
        const seen=new Set();
        for(const month of availMonths.map((mo)=>mo.m))for(const op of item.ops(month)){
          if(seen.has(op.id))continue;
          seen.add(op.id);
          add(item.name,op.n,at({...page,moonMon:month,moonOp:op.id},'[data-dir-moon-op]'),'moon',moon+' '+op.p);
        }
      }
      add(moon,'Справочник садовода',nGo({screen:'gardenBook'}),'moon','сад и огород');
      add(tarot,L('Карты Таро','Tarot cards','Cartas del tarot'),gModel.tarot,'tarotDay','гадания');
      for(const [key,,title,description] of SPREADS)add(tarot,title,()=>{openSpread();this.setState({tarotSpread:key});},'tarotSpread','расклад гадание '+description);
      add(tarot,'Пример расклада Таро',nGo({screen:'tarotRead',tarotSample:true}),'tarotSpread','гадание');
      add(runes,'Руна дня',from(runePage,runesV.openDay),'runes');
      add(runes,'Расклад на рунах',at(runePage,'[data-dir-rune-question]'),'runes','гадание вопрос');
      add(runes,'Пример расклада на рунах',from(runePage,runesV.example),'runes');
      add(runes,'Все 24 руны',at(runePage,'[data-dir-runes]'),'runes','значения справочник');
      for(const item of runesV.grid)add(runes,item.name,from(runePage,item.open),'runes','руна значение');
      add(pair,'По дате рождения',nGo({screen:'pair',pairMode:'date',relOpen:false}),'natal');
      add(pair,'По знаку зодиака',nGo({screen:'pair',pairMode:'sign',relOpen:false}),'signs');
      for(const [key,title] of REL)add(pair,title,nGo({screen:'pair',pairMode:'date',pairRel:key,relOpen:false}),'natal',REL_H[key]);
      for(const [tab,title] of [['friends','Друзья'],['messages','Сообщения']])add(social,title,nGo({screen:'friends',fScr:'social',socialTab:tab}),'forecast','общение чаты');
      add(social,'Добавить друга',nGo({screen:'friends',fScr:'add'}),'natal','пригласить');
      add(extra,'Добавить карту рождения',nGo({screen:'myCharts',popup:'addChart'}),'natal');
      add(extra,L('Ещё','More','Más'),nGoHub('More'),'forecast');
      add(extra,'Мои разборы',nGoHub('Saved'),'natal','сохранённые');
      add(extra,'Мои карты',nGo({screen:'myCharts'}),'natal','люди');
      add(extra,relax,gModel.rest,'moon');
      add(extra,quizzes,gModel.tests,'dates');
      add(extra,shop,gModel.shop,'dates');
      add(extra,settings,nGo(settingsPage),'forecast');
      for(const shelf of shelves){
        add(relax,shelf.title,at({screen:'rest'},'[data-dir-target]',shelf.title),'moon');
        for(const item of shelf.items)add(shelf.title,item.title,from({screen:'rest'},item.go),'moon',item.sub||'');
      }
      for(const group of testsCat.groups)for(const item of group.rows)add(quizzes,item.title,from({screen:'tests'},item.go),'dates',group.title+' '+item.sub);
      for(const item of shopV.items){
        if(item.isHead)add(shop,item.title,at(shopPage,'[data-dir-target]',item.title),'dates');
        else add(shop,item.premium?'NEBO Premium':item.title,from(shopPage,item.go),'dates',item.sub);
      }
      const omit=new Set(['Выйти','Удалить аккаунт','Мои карты','Магазин и подарки','NEBO Premium','Ввести код']);
      for(const group of settingsGroups)for(const item of group.rows){
        if(omit.has(item.label))continue;
        add(settings,item.label,item.hasSeg?at(settingsPage,'[data-dir-target]',item.label):from(settingsPage,item.go),'forecast',group.title);
      }
      add(settings,'Условия использования',nGo({...settingsPage,popup:'about-terms'}),'forecast');
      add(settings,'Политика конфиденциальности',nGo({...settingsPage,popup:'about-privacy'}),'forecast');
    }
    const rows=[];
    for(const [key,group,title,aliases,icon,go] of entries){
      const section=headings[group] || group;
      const haystack=normal(title+' '+aliases);
      matches[key]=terms.every(term=>haystack.includes(term)) || (terms.length>0 && normal(section)===normal(query));
      if(matches[key]){
        groups[group]=true;
        if(!sectionsByName.has(section))sectionsByName.set(section,[]);
        const row={title,icon,go};
        sectionsByName.get(section).push(row);rows.push(row);
      }else if(!(group in groups))groups[group]=false;
    }
    const sections=Array.from(sectionsByName,([title,rows])=>({title,rows}));
    matches.tarot=matches.tarotDay || matches.tarotSpread;
    groups.birth=Boolean(groups.birth || matches.signs || matches.tarot);
    groups.forecast=Boolean(groups.forecast || matches.runes);
    const onlyDay=matches.tarotDay && !matches.tarotSpread;
    const onlySpread=matches.tarotSpread && !matches.tarotDay;
    const tarotTitle=onlyDay?dayTitle:onlySpread?spreadTitle:localText('Карты Таро','Tarot cards','Cartas del tarot');
    const tarotCaption=onlyDay?localText('Открыть карту дня','Open today’s card','Ver la carta del día'):onlySpread?localText('Выбрать вопрос и расклад','Choose a question and a spread','Elige la pregunta y la tirada'):localText('Карта дня и расклады на твой вопрос','Daily card and readings for your question','Carta del día y tiradas para tu pregunta');
    const tarotGo=onlyDay?tdc.go:onlySpread?openSpread:gModel.tarot;
    const list=!!s.astroList;
    return {title:localText('Астрология','Astrology','Astrología'),cards:!list,list,showRows:list || terms.length>0,query,rows,sections,matches,groups,tarotTitle,tarotCaption,tarotGo,tarotKicker:onlySpread?localText('Гадание','Reading','Lectura'):gModel.tarotPreview,
      hasQuery:!!query,empty:!rows.length,emptyLabel:localText('По этому запросу ничего не нашлось','No matching sections','No se encontraron secciones'),
      viewLabel:localText('Вид раздела','View','Vista'),cardsLabel:localText('Карточки','Cards','Tarjetas'),listLabel:localText('Список','List','Lista'),
      searchLabel:localText('Поиск по разделам','Search sections','Buscar secciones'),clearLabel:localText('Очистить поиск','Clear search','Borrar búsqueda'),
      onInput:e=>this.setState({astroSearch:e.target.value}),clear:e=>{e.currentTarget.parentElement.querySelector('input')?.focus();this.setState({astroSearch:''});},
      showCards:()=>this.setState({astroList:false}),showList:()=>this.setState({astroList:true})};
    })();
    if (REAL || this.props.localCalendar) {
      if (REAL_TODAY) {
        const rawBody = [REAL_TODAY.dayBody, REAL_TODAY.horoText, REAL_TODAY.closing].filter(Boolean).join('\n\n');
        const bodyParas = String(rawBody || '').split(/\n\s*\n/u).map((x) => x.trim()).filter(Boolean);
        if (REAL_TODAY.dayTitle) dayPreview.title = REAL_TODAY.dayTitle;
        if (bodyParas.length) {
          dayPreview.lead = bodyParas[0];
          dayPreview.body = bodyParas.slice(1).join('\n\n');
        }
        const realYes = Array.isArray(REAL_TODAY.yes) ? REAL_TODAY.yes
          : (Array.isArray(REAL_TODAY.good) ? REAL_TODAY.good : null);
        const realNo = Array.isArray(REAL_TODAY.no) ? REAL_TODAY.no
          : (Array.isArray(REAL_TODAY.avoid) ? REAL_TODAY.avoid : null);
        if (realYes !== null) dayPreview.yes = realYes;
        if (realNo !== null) dayPreview.no = realNo;
        gModel.headline = dayPreview.title;
        if (REAL_TODAY.dateLine) gModel.date = REAL_TODAY.dateLine;
      }
      if (REAL && REAL.signIdx >= 0 && SIGNS.ru[REAL.signIdx]) {
        gModel.sign = SIGNS.ru[REAL.signIdx];
        gModel.signArt = ILL[REAL.signIdx];
      }
    }
    const realMoonObj = REAL_TODAY && REAL_TODAY.moon;
    const mskHour = mskHomeNow.getUTCHours();
    const moonIllumNum = Number(String((realMoonObj && realMoonObj.moonIllum) || demoMoon.illum).replace(/[^\d]/g, '')) || 59;
    const moonGlowMode = moonIllumNum >= 94 ? 'blood' : (mskHour >= 17 || mskHour < 6 ? 'warm' : (moonIllumNum >= 75 ? 'amber' : 'silver'));
    const moonDiscSrc = (moonGlowMode === 'blood' || moonGlowMode === 'amber') ? '/canvas-assets/88c3525530e8296bb757cee6d3969ed2.webp' : '/canvas-assets/dc480753d5ad531cf04054c087563b0c.webp';
    const moonDiscScale = (moonGlowMode === 'blood' || moonGlowMode === 'amber') ? '1.18' : '1.28';
    const SHORT_WD = ['пн','вт','ср','чт','пт','сб','вс'];
    const goodDatesStrip = [1, 2, 3, 4].map((offset, idx) => {
      const dt = new Date(mskHomeNow.getTime() + offset * 86400000);
      return { wd: SHORT_WD[(dt.getUTCDay() + 6) % 7], day: String(dt.getUTCDate()), on: idx === 1 };
    });
    const goodDatesMonthUp = ({
      ru: ['ЯНВ','ФЕВ','МАР','АПР','МАЙ','ИЮН','ИЮЛ','АВГ','СЕН','ОКТ','НОЯ','ДЕК'],
      en: ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'],
      es: ['ENE','FEB','MAR','ABR','MAY','JUN','JUL','AGO','SEP','OCT','NOV','DIC'],
    }[L] || ['ЯНВ','ФЕВ','МАР','АПР','МАЙ','ИЮН','ИЮЛ','АВГ','СЕН','ОКТ','НОЯ','ДЕК'])[new Date(mskHomeNow.getTime() + 2 * 86400000).getUTCMonth()];
    const n = {directory,
      feedStyle: String(this.props.feedStyle || 'v2'),
      feedTransition: ['t1', 't2', 't3'].indexOf(this.props.feedTransition) >= 0 ? this.props.feedTransition : 't3',
      heroStyle: String(this.props.heroStyle || 'default'),
      lightboxOn: !!s.h28LightboxImg,
      lightboxImg: s.h28LightboxImg || '',
      lightboxCap: s.h28LightboxCap || '',
      lightboxZoomLabel: Math.round((s.lbZoom || 1) * 100) + '%',
      lightboxRotated: (((s.lbRot || 0) % 180) !== 0),
      lightboxStyle: (() => {
        const z = Number(s.lbZoom || 1);
        const r = Number(s.lbRot || 0);
        const x = Number(s.lbX || 0);
        const y = Number(s.lbY || 0);
        const side = Math.abs(r % 180) === 90;
        return 'transform: translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) scale(' + z.toFixed(3) + ') rotate(' + r + 'deg); transition: ' + (s.lbDrag ? 'none' : 'transform .22s cubic-bezier(.22,1,.36,1)') + '; max-width: ' + (side ? '74vh' : '96%') + '; max-height: ' + (side ? '92vw' : '78%') + ';';
      })(),
      lightboxBgOpacity: (() => {
        const z = Number(s.lbZoom || 1);
        const y = Number(s.lbY || 0);
        const op = z <= 1.05 && y > 0 ? Math.max(0.35, 0.96 - y / 320) : 0.96;
        return 'rgba(4,5,10,' + op.toFixed(2) + ')';
      })(),
      closeLightbox: (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        this._lbGesture = null;
        this.setState({ h28LightboxImg: '', h28LightboxCap: '', lbZoom: 1, lbRot: 0, lbX: 0, lbY: 0, lbDrag: false });
      },
      lbStop: (e) => { if (e && e.stopPropagation) e.stopPropagation(); },
      lbZoomIn: (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        const nextZ = Math.min(4, Math.round(((this.state.lbZoom || 1) + 0.5) * 10) / 10);
        this.setState({ lbZoom: nextZ, lbDrag: false });
      },
      lbZoomOut: (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        const nextZ = Math.max(1, Math.round(((this.state.lbZoom || 1) - 0.5) * 10) / 10);
        this.setState(nextZ <= 1 ? { lbZoom: 1, lbX: 0, lbY: 0, lbDrag: false } : { lbZoom: nextZ, lbDrag: false });
      },
      lbReset: (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        this.setState({ lbZoom: 1, lbRot: 0, lbX: 0, lbY: 0, lbDrag: false });
      },
      lbRotate: (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        this.setState({ lbRot: ((this.state.lbRot || 0) + 90) % 360, lbX: 0, lbY: 0, lbDrag: false });
      },
      lbWheel: (e) => {
        const dy = e ? e.deltaY : 0;
        if (!dy) return;
        const curZ = Number(this.state.lbZoom || 1);
        const nextZ = Math.max(1, Math.min(4, Math.round((curZ + (dy < 0 ? 0.35 : -0.35)) * 100) / 100));
        this.setState(nextZ <= 1.02 ? { lbZoom: 1, lbX: 0, lbY: 0, lbDrag: false } : { lbZoom: nextZ, lbDrag: false });
      },
      lbTouchStart: (e) => {
        const touches = e && e.touches;
        if (!touches || touches.length === 0) return;
        if (touches.length === 2) {
          const dx = touches[0].clientX - touches[1].clientX;
          const dy = touches[0].clientY - touches[1].clientY;
          this._lbGesture = {
            mode: 'pinch',
            dist0: Math.max(10, Math.hypot(dx, dy)),
            zoom0: Number(this.state.lbZoom || 1),
            x0: Number(this.state.lbX || 0),
            y0: Number(this.state.lbY || 0),
            cx0: (touches[0].clientX + touches[1].clientX) / 2,
            cy0: (touches[0].clientY + touches[1].clientY) / 2,
            moved: true,
          };
          this.setState({ lbDrag: true });
          return;
        }
        if (touches.length === 1) {
          this._lbGesture = {
            mode: 'pan',
            sx: touches[0].clientX,
            sy: touches[0].clientY,
            x0: Number(this.state.lbX || 0),
            y0: Number(this.state.lbY || 0),
            zoom0: Number(this.state.lbZoom || 1),
            moved: false,
            ts: Date.now(),
          };
        }
      },
      lbTouchMove: (e) => {
        const g = this._lbGesture;
        const touches = e && e.touches;
        if (!g || !touches || touches.length === 0) return;
        if (g.mode === 'pinch' && touches.length >= 2) {
          const dx = touches[0].clientX - touches[1].clientX;
          const dy = touches[0].clientY - touches[1].clientY;
          const dist = Math.max(10, Math.hypot(dx, dy));
          const nextZ = Math.max(1, Math.min(4, g.zoom0 * (dist / g.dist0)));
          const cx = (touches[0].clientX + touches[1].clientX) / 2;
          const cy = (touches[0].clientY + touches[1].clientY) / 2;
          const maxPan = Math.max(0, (nextZ - 1) * 190);
          const nx = nextZ <= 1.02 ? 0 : Math.max(-maxPan, Math.min(maxPan, g.x0 + (cx - g.cx0)));
          const ny = nextZ <= 1.02 ? 0 : Math.max(-maxPan, Math.min(maxPan, g.y0 + (cy - g.cy0)));
          this.setState({ lbZoom: nextZ, lbX: nx, lbY: ny, lbDrag: true });
          return;
        }
        if (g.mode === 'pan' && touches.length === 1) {
          const dx = touches[0].clientX - g.sx;
          const dy = touches[0].clientY - g.sy;
          if (Math.abs(dx) + Math.abs(dy) > 6) g.moved = true;
          if (!g.moved) return;
          const z = Number(this.state.lbZoom || 1);
          if (z > 1.05) {
            const maxPan = (z - 1) * 190;
            this.setState({
              lbX: Math.max(-maxPan, Math.min(maxPan, g.x0 + dx)),
              lbY: Math.max(-maxPan, Math.min(maxPan, g.y0 + dy)),
              lbDrag: true,
            });
          } else if (dy > 0) {
            this.setState({ lbX: dx * 0.25, lbY: dy, lbDrag: true });
          }
        }
      },
      lbTouchEnd: () => {
        const g = this._lbGesture;
        this._lbGesture = null;
        if (!g) return;
        const z = Number(this.state.lbZoom || 1);
        const y = Number(this.state.lbY || 0);
        if (g.mode === 'pan' && !g.moved) {
          const now = Date.now();
          if (this._lbLastTap && (now - this._lbLastTap) < 300) {
            this._lbLastTap = 0;
            this.setState(z > 1.2 ? { lbZoom: 1, lbX: 0, lbY: 0, lbDrag: false } : { lbZoom: 2.5, lbX: 0, lbY: 0, lbDrag: false });
          } else {
            this._lbLastTap = now;
          }
          return;
        }
        if (z <= 1.05 && y > 95) {
          this.setState({ h28LightboxImg: '', h28LightboxCap: '', lbZoom: 1, lbRot: 0, lbX: 0, lbY: 0, lbDrag: false });
        } else if (z <= 1.05) {
          this.setState({ lbZoom: 1, lbX: 0, lbY: 0, lbDrag: false });
        } else {
          this.setState({ lbDrag: false });
        }
      },
      lbPtrDown: (e) => {
        if (e && e.pointerType === 'touch') return;
        this._lbMouse = { sx: e.clientX, sy: e.clientY, x0: Number(this.state.lbX || 0), y0: Number(this.state.lbY || 0), moved: false, active: true };
      },
      lbPtrMove: (e) => {
        if (e && e.pointerType === 'touch') return;
        const m = this._lbMouse;
        if (!m || !m.active) return;
        const dx = e.clientX - m.sx;
        const dy = e.clientY - m.sy;
        if (Math.abs(dx) + Math.abs(dy) > 5) m.moved = true;
        if (!m.moved) return;
        const z = Number(this.state.lbZoom || 1);
        if (z > 1.05) {
          const maxPan = (z - 1) * 190;
          this.setState({ lbX: Math.max(-maxPan, Math.min(maxPan, m.x0 + dx)), lbY: Math.max(-maxPan, Math.min(maxPan, m.y0 + dy)), lbDrag: true });
        } else if (dy > 0) {
          this.setState({ lbX: dx * 0.2, lbY: dy, lbDrag: true });
        }
      },
      lbPtrUp: (e) => {
        if (e && e.pointerType === 'touch') return;
        const m = this._lbMouse;
        this._lbMouse = null;
        if (!m || !m.active) return;
        const z = Number(this.state.lbZoom || 1);
        const y = Number(this.state.lbY || 0);
        if (!m.moved) {
          const now = Date.now();
          if (this._lbLastClick && (now - this._lbLastClick) < 300) {
            this._lbLastClick = 0;
            this.setState(z > 1.2 ? { lbZoom: 1, lbX: 0, lbY: 0, lbDrag: false } : { lbZoom: 2.5, lbX: 0, lbY: 0, lbDrag: false });
          } else {
            this._lbLastClick = now;
          }
          return;
        }
        if (z <= 1.05 && y > 95) {
          this.setState({ h28LightboxImg: '', h28LightboxCap: '', lbZoom: 1, lbRot: 0, lbX: 0, lbY: 0, lbDrag: false });
        } else if (z <= 1.05) {
          this.setState({ lbZoom: 1, lbX: 0, lbY: 0, lbDrag: false });
        } else {
          this.setState({ lbDrag: false });
        }
      },
      moonGlowMode,
      moonDiscSrc,
      moonDiscScale,
      goodDatesStrip,
      goodDatesKicker: localText('ДЛЯ ПОЕЗДКИ · ', 'FOR TRAVEL · ', 'PARA VIAJAR · ') + goodDatesMonthUp,
      skyEventDate: skyEventObj.date,
      skyEventTitle: skyEventObj.title,
      skyEventSub: skyEventObj.sub,
      skyEventArt: skyEventObj.art,
      modalCross:s.popup!=='review',subLabel:plusOn?'Кабинет подписки Premium':'Посмотреть тарифы Premium',subCabinet:!!s.subCabinet && scr==='purchases',
      openSubscription:()=>{
        if (acc === 'guest') {
          if (this.props.signIn) { this.props.signIn('auth', this); return; }
          if (this.props.requestSetup) { this.props.requestSetup('signin'); return; }
          this.setState({ screen: 'auth', navHub: null, popup: null, subCabinet: false });
          return;
        }
        this.setState({screen:'plus',navHub:null,popup:null,subCabinet:false});
        if(this.scroller)this.scroller.scrollTop=0;
      },
      homeDateShort: homeDate.label,
      showDayTeaser: !this.state.h28Forecast && !!(dayPreview.lead && String(dayPreview.lead).trim()),
      kpStorm,kpHomeText,kpHomeDate,kpHomeNumber,kpValueLabel,hasKpReading:!!currentPoint,kpHomeLevel:currentPoint?kpLevel(currentPoint[1]):null,openKp:()=>this.setState({popup:'n35Kp',kpIndex:0,kpWeekly:false}),signPath:testPerson==='dariya'?'M9 14a3.5 3.5 0 1 1-3.5-3.5C8.3 10.5 10 13 10 15c0-3-4-8-2-11 2.9-4.4 11-.5 9 5-1.4 4-6 7.5-3 11 1.5 1.6 3.8 1.3 5.5 0':'M5 3c6 5 6 13 0 18m14-18c-6 5-6 13 0 18M5 12h14',ownerGen:(this.props.noChart || ME_NAME === 'Гость') ? 'тебя' : (REAL ? ((n => { const s = String(n || '').trim(); if (!s) return 'тебя'; const exact = { 'Павел': 'Павла', 'Лев': 'Льва', 'Любовь': 'Любови', 'Пётр': 'Петра', 'Петр': 'Петра', 'Илья': 'Ильи', 'Никита': 'Никиты', 'Данила': 'Данилы', 'Даниил': 'Даниила', 'Михаил': 'Михаила', 'Игорь': 'Игоря' }; if (exact[s]) return exact[s]; if (/[ая]$/i.test(s)) { if (/ия$/i.test(s)) return s.slice(0, -1) + 'и'; if (/[гкхжчшщ]а$/i.test(s)) return s.slice(0, -1) + 'и'; if (/а$/i.test(s)) return s.slice(0, -1) + 'ы'; return s.slice(0, -1) + 'и'; } if (/[йь]$/i.test(s)) return s.slice(0, -1) + 'я'; if (/[бвгджзклмнпрстфхцчшщ]$/i.test(s)) return s + 'а'; return s; })(ME_NAME)) : (testPerson==='dariya'?'Дарии':'Михаила')),testBoard:!REAL && HOME28,otherProfile:testPerson==='dariya'?'Проверить как Михаил · Рыбы':'Проверить как Дария · Лев',switchProfile:()=>{const other=testPerson==='dariya'?'me':'dariya';this.setState({testPerson:other,forecastDate:null,avaTries:0,avaWhy:false,signIdx:other==='me'?11:4,chartOf:'me',screen:'today',navHub:'hubNHome',period:'day',card:-1,cardDone:false,cardFromChat:false,popup:null,h28Forecast:false});if(this.scroller)this.scroller.scrollTop=0;},coverISO:REAL?realTodayIso:(s.forecastDate&&edition?edition.iso:realTodayIso),coverLabel:REAL?(REAL_TODAY?.dateLine || homeDate.fullLabel):(s.forecastDate&&edition?editionLabel(edition):homeDate.fullLabel),editionOn:!!edition,
      todayLoading,todayLoadNote:(REAL_TODAY && REAL_TODAY.loadNote) || '',hasTodayLoadNote:!!(REAL_TODAY && REAL_TODAY.loadNote),liveEdition:!!liveEdition,legacyEdition:!liveEdition,coverView:coverChoice,photoCover:!todayLoading && coverChoice!=='d',photoCalendar:false,dayArt:todayLoading ? '' : ((REAL_TODAY && REAL_TODAY.coverUrl) || (this.props.resolveApiUrl ? this.props.resolveApiUrl([11, 0, 1].includes(realTodayDateObj.getUTCMonth()) ? '/assets/forecast-covers/fc-calm-snowy-walk-01.webp' : '/assets/forecast-covers/fc-patience-pour-filter-coffee-01.webp') : ([11, 0, 1].includes(realTodayDateObj.getUTCMonth()) ? '/assets/forecast-covers/fc-calm-snowy-walk-01.webp' : '/assets/forecast-covers/fc-patience-pour-filter-coffee-01.webp'))),dayStill:!todayLoading,dayVideo:false,dayFilm:undefined,calendarLabel:localText('Дата личного прогноза','Personal forecast date','Fecha del horóscopo personal'),pickEdition:event=>{ if (!REAL) this.setState({forecastDate:event.target.value,h28Forecast:false}); },
      mountCover:this.coverVideoRef ||= node=>this.mountScene('cover',node),mountStrip:this.stripVideoRef ||= node=>this.mountScene('strip',node),
      mountStudy:this.studyVideoRef ||= node=>this.mountScene('study',node),
      editionChoices: REAL || this.props.localCalendar
        ? [{ number: realCoverDay, thumb: (REAL_TODAY && REAL_TODAY.coverUrl) || ([11, 0, 1].includes(realTodayDateObj.getUTCMonth()) ? '/assets/forecast-covers/fc-calm-snowy-walk-01.webp' : '/assets/forecast-covers/fc-patience-pour-filter-coffee-01.webp'), film: undefined, label: (REAL_TODAY && REAL_TODAY.dateLine) || homeDate.fullLabel, on: true, other: false, select: () => null }]
        : Object.values(profileDates).map((day, idx, arr) => {
            const offset = idx - (arr.length - 1);
            const dt = new Date(realTodayDateObj.getTime() + offset * 86400000);
            const wd = WD_CAP_HOME[dt.getUTCDay()];
            const dNum = String(dt.getUTCDate());
            const liveLabel = wd + ', ' + dNum + ' ' + M_GEN_HOME[dt.getUTCMonth()];
            return { number: day.number, thumb: day.art, film: '/canvas-assets/nebo-day-' + day.number + '.webm', label: liveLabel, on: day.iso === edition?.iso, other: day.iso !== edition?.iso, select: () => this.setState({ forecastDate: day.number, h28Forecast: false }) };
          }),
      coverA:coverChoice==='a',coverB:coverChoice==='b',coverV:coverChoice==='v',coverG:coverChoice==='g',coverD:coverChoice==='d',
      coverLeo:testPerson==='dariya',coverPisces:testPerson!=='dariya',coverSignLabel:testPerson==='dariya'?'Лев':'Рыбы',
      coverWeek,coverFullMonth,coverWeekday,showCoverExcerpt:coverChoice==='g'&&!this.state.h28Forecast,coverExcerpt:dayPreview.lead.split(/(?<=[.!?])\s+/)[0],
      coverDay: realCoverDay, coverMonth: realCoverMonth, hasYes: dayPreview.yes.length > 0, hasNo: dayPreview.no.length > 0, hasTips: dayPreview.yes.length > 0 || dayPreview.no.length > 0, tipsCols: 'minmax(0, 1fr)', tipsNoBorder: dayPreview.yes.length > 0 ? ('1px solid ' + ink.line) : '0', dayPreview, g:gModel, nativePairCards, scrollScreen:scr, astroStudy,periodNav:HOME28 && s.period !== 'dates' && (nHub==='hubNHome' || !nHub && scr==='today'),periodIndex:Math.max(0, ['day','week','month'].indexOf(s.period)),legacyPeriods:!HOME28 && (!NAVV || NAVV==='navW' || NAVV==='navL'),weekRange:liveWeekRange,weekHead:'Твой гороскоп на неделю',weekText:'В середине недели тебе особенно легко увлечь других тем, что ты придумал.',monthRange:'1–'+curMonthSlice.len+' '+MGEN[curMonNum - 1],monthHead:MNOM[curMonNum - 1]+' '+curMonthSlice.year,datesRange:'Выбери тему - покажем самые удачные числа до конца '+MGEN[curMonNum - 1]+' по твоей карте и ритму Луны.',dark,home28:HOME28 && s.period==='day' && (nHub==='hubNHome' || !nHub && scr==='today'),h28Posts,h28DayGroups,h28HasNew:h28New>0,h28NewLabel:h28New===1?'1 новый':h28New+' новых',
      h28Open:!!s.h28Forecast,h28Action:s.h28Forecast?'Свернуть прогноз на сегодня':'Развернуть прогноз на сегодня',h28HandleLabel:s.h28Forecast?'Потяни вверх':'Потяни вниз · прогноз на сегодня',
      h28RevealRef:element=>{this.h28Reveal=element;},h28Toggle:()=>this.props.noChart && this.props.requestSetup ? this.props.requestSetup('forecast') : this.h28ChangeForecast(!this.state.h28Forecast),h28Button:this.props.noChart?'Указать дату рождения':(s.h28Forecast?'Свернуть гороскоп':'Читать личный гороскоп'),

      h34MercuryArt:PL.mercury,h30Why:()=>this.setState({popup:'h30Why'}),h28Year:nGo({screen:'year'}),h28MoonInfo:()=>this.setState({popup:'h28Moon'}),h28MercuryInfo:()=>this.setState({popup:'h28Mercury'}),h28Signs:nGo({screen:'signs',signsMode:'zodiac',signIdx:REAL && REAL.signIdx>=0 ? REAL.signIdx : (testPerson==='dariya'?4:11)}),h28MoonTitle:(realMoonObj && realMoonObj.moonSign) || ('Луна '+SIGNS_IN[demoMoon.sign]),h28MoonIllum:(realMoonObj && realMoonObj.moonIllum && (realMoonObj.moonIllum.match(/\d+%/) || [])[0]) || (demoMoon.illum+'%'),
      h28MoonGo:nGo({screen:'moon',moonDay:todayIdx,moonMon:curMonNum}),h28NumberGo:()=>this.setState({popup:'dayNumber'}),h28RuneGo:openDayRune,

      observeCatalog:element=>this.observeCatalog(element), layout:catalogueStyle,
      people29:HOME28 && !designG && nHub==='hubNPeople', more29:HOME28 && !designG && nHub==='hubNMore',
      pairFirst:catalogueStyle==='a', pairLast:catalogueStyle!=='a', peopleGallery:catalogueStyle==='c',
      pairCard:deckCard('pair','Совместимость',catalogueStyle==='b'?'Для пары, друзей или коллег':'Сравни карты двух людей',
        {screen:'pair',pairMode:'date',pairRel:'general',pairA:'me',pairB:null,pairOwned:false},true),
      cataloguePeople:nWhoKeys.filter(key=>key!=='me').map(key=>({
        name:WHO[key].name,initial:WHO[key].name[0],sub:WHO[key].over.split(' · ')[1]+' · '+WHO[key].sub.split(' · ')[0],
        hue:hueOf(key),art:'/canvas-assets/NEBO20-person-'+key+'.webp',go:nGo({screen:'mine',seg:'natal',chartOf:key,whoOpen:true,nProfileFromPeople:true,nOrigin:'hubNPeople'})
      })),
      socialPage,socialChat,friendsSelected,socialUnread:unreadCount>0,
      socialView:socialChat?'chat':socialPage?'list':'',socialIndex:friendsSelected?0:1,
      socialButton:HOME28 && !socialPage && !socialChat,
      socialQuiet:unreadCount===0,socialButtonLabel:unreadCount?'Друзья и сообщения, есть непрочитанные':'Друзья и сообщения',
      openSocial:nGo({screen:'friends',fScr:'social',socialTab:'messages'}),
      socialAdd:()=>this.setState({fScr:'add'}),
      socialTabs:[['friends','Друзья'],['messages','Сообщения']].map(([key,name])=>({
        name,selected:friendsSelected===(key==='friends'),unread:key==='messages' && unreadCount>0,
        go:()=>this.setState({socialTab:key})
      })),
      socialRows:friendsSelected?friendRows:inboxRows,
      chatHeading:'Переписка · '+frCur0.name,chatMessages,chatEmpty:chatMessages.length===0,chatDraft:this.readSocialDraft(),
      chatInputRef:this._socialInputRef || (this._socialInputRef = el => {
        this._socialInputEl = el;
        if (el) {
          const desired = this.readSocialDraft();
          if (el.value !== desired) el.value = desired;
        }
      }),
      chatMount:this.socialChatRef || (this.socialChatRef=element=>this.observeSocialChat(element)),
      keepChatFocus:event=>{if(event.currentTarget.previousElementSibling===event.currentTarget.ownerDocument.activeElement)event.preventDefault();},
      chatInput:event=>{
        const next = event && event.target ? String(event.target.value) : '';
        const prevRaw = this._socialDraft !== undefined ? this._socialDraft : (this.state && this.state.socialDraft) || '';
        const prevHas = Boolean(String(prevRaw).trim());
        this._socialDraft = next;
        const nextHas = Boolean(next.trim());
        if (prevHas !== nextHas) this.setState({socialDraft:next});
      },
      attachMenu:!!s.attachMenu,attachChosen:chosen,attachLabel:chosen?.label,attachTitle:chosen?.title,
      attachChoices:chatAttachments.map(item=>({...item,pick:()=>{
        if(item.key==='card'&&!tdc.done){this.setState({attachMenu:false,cardFromChat:true,card:0,popup:null});return;}
        this.setState({attachKey:item.key,attachMenu:false});
      },caption:item.key==='card'&&!tdc.done?'Сначала открой свою карту':item.title})),
      toggleAttach:()=>this.setState({attachMenu:!this.state.attachMenu}),removeAttach:()=>this.setState({attachKey:null}),
      chatSendDisabled:!chosen&&!this.readSocialDraft().trim(),chatSend:()=>sendSocial(),
      chatKey:event=>{if(event.key==='Enter' && !event.isComposing){event.preventDefault();sendSocial();}},
      moreItems:[
        ['rest','Отдых','Звуки, рассказы и дыхание',{screen:'rest'}],
        ['tests','Тесты','Как ты ведёшь себя в споре?',{screen:'tests'}],
        ['shop','Магазин',catalogueStyle==='b'?'Расклады и разборы':'Постеры, расклады и разборы',{screen:'shop'}],
        ['saved','Мои разборы','Всё, что ты уже открыл',null],
        ['charts','Твои карты','Даты рождения, которые ты сохранил',{screen:'myCharts'}],
        ['purchases','Мои покупки','Что ты купил в NEBO',{screen:'purchases'}],
        ['plus','NEBO Premium','Что входит в подписку',{screen:'plus'}]
      ].map(([id,title,sub,route])=>deckCard(id,title,sub,route,id==='rest')),
      aboutLabel:localText('О приложении','About NEBO','Acerca de NEBO'),openAbout:()=>this.setState({popup:'aboutNebo'}),
      catalogueServices:[
        ['Поддержка','support',{screen:'support'}],['Настройки','settings',{screen:'profile'}]
      ].map(([title,key,route])=>({title,art:key==='support'?STK.help:STK.roller,glyph:'nebo-glyph nebo-glyph-'+key,go:nGo(route)})),
      pythCell:HOME28?'n29-pyth':'',h28Astro:HOME28 && !designG && nHub==='hubNAstro',h28AstroGroups,
      matrixArt:HOME28 && nHub==='hubNAstro'?mx.nodes.map((v,i)=>({x:parseFloat(v.x),y:parseFloat(v.y),r:i===4?37:i<9?22:15,value:v.v,bg:i===4?'#6571CF':'#FAFAFF',stroke:i>=5&&i<=8?'#CE9C54':'#858AD0',fg:i===4?'white':'#353951',size:i===4?37:23})):[],
      n4:N4, legacy:NEXT && !N4, n4Home:N4 && !HOME28 && nHub==='hubNHome', n4Astro:N4 && !HOME28 && nHub==='hubNAstro', n4People:N4 && !HOME28 && nHub==='hubNPeople', n4More:N4 && !HOME28 && nHub==='hubNMore', n4Natal:N4 && !h28MineDetail && scr==='mine' && s.seg==='natal' && !nHub, n4Tool:N4 && !h28MineDetail && scr==='mine' && s.seg!=='natal' && !nHub,
      n4Date:'Понедельник, 16 ноября', n4Summary:nWho.other ? 'Дария сегодня особенно чувствительна к тону. Тёплое внимание и спокойный разговор помогут вам почувствовать себя ближе.' : 'Луна поддерживает твою мягкую сторону: сегодня проще заметить важное сердцем и побыть рядом с теми, с кем спокойно.', n4Mood:'Утром лучше оставить себе чуть больше воздуха. После обеда станет мягче, а вечером захочется близости и простых радостей.', n4Yes:['встретиться с тем, по кому скучал','доделать спокойное важное дело','поберечь вечер для своих'], n4No:['решать всё за один разговор','отвечать, пока внутри кипит','нагружать себя чужими планами'],
      n4ForecastOpen:!!s.nForecast, n4ForecastLabel:'Твой личный прогноз', n4ForecastTf:s.nForecast?'rotate(180deg)':'rotate(0deg)', n4ToggleForecast:()=>this.setState({nForecast:!this.state.nForecast}), n4Full:'Сегодня привычные вещи могут порадовать сильнее, чем обычно. Случайная встреча, удачная находка или сообщение от человека, по которому ты скучал, способны задать настроение всему дню.\n\nВ чувствах захочется определённости. Если между тобой и кем-то осталось недосказанное, появится возможность понять друг друга без долгих объяснений. При этом желание побыть наедине с собой никуда не денется. Сегодня близость и личное пространство вполне могут ужиться.\n\nК вечеру станет легче отпустить то, что с утра казалось важным. Захочется знакомых мест, любимой еды и людей, рядом с которыми не нужно стараться понравиться.',
      n4ProfileOpen:!!s.whoOpen, n4ProfileHint:s.whoOpen?'Потяни вниз, чтобы вернуться к карте':'Потяни вверх или нажми на имя', n4ProfileToggle:()=>{this.setState({whoOpen:!this.state.whoOpen});if(this.scroller)this.scroller.scrollTop=0;}, n4ProfileClose:()=>this.setState({whoOpen:false}),
      n4WhoName:nWho.name, n4WhoMeta:nWho.over.split(' · ').slice(1).join(' · '), n4WhoRows:nWhoKeys.map((k,i)=>({name:WHO[k].name,letter:WHO[k].name[0],bg:whoList[i].bg,on:(s.chartOf||'me')===k,pick:()=>this.setState({chartOf:k,whoOpen:false})})),
      n4Facts:(nWho.highlights||[]).slice(0,3).map((x,i)=>({title:x[0],text:x[1],border:i?'1px solid '+c.sep:'0'})),
      n4ToolOver:s.seg==='matrix'?'Расчёт по дате рождения':s.seg==='numbers'?'Числа даты и имени':s.seg==='tarot'?'Карты на вопрос':'Руна дня и расклад', n4ToolTitle:{matrix:'Матрица судьбы',numbers:'Нумерология',tarot:'Таро',runes:'Руны'}[s.seg]||'Раздел', n4ToolText:s.seg==='matrix'?'Показываем ключевые числа даты рождения и объясняем их простыми словами.':s.seg==='numbers'?'Здесь собраны числа имени, даты рождения и личного дня.':s.seg==='tarot'?'Выбери вопрос и открой карты в своём темпе.':'Одна руна на день или три руны на важный вопрос.',
      n4OpenFriends:nGo({screen:'friends',fScr:'list'}), n4OpenMessages:nGo({screen:'friends',fScr:'inbox'}), n4OpenSupport:nGo({screen:'support'}), n4OpenProfile:nGo({screen:'profile'}), n4ToPair:nGo({screen:'pair',pairA:'me',pairB:null,pairOwned:false}),
      n4MoreCards:[['Отдых','Звуки, рассказы и дыхание',ic.headphones,{screen:'rest'},'#182046','#fff','rgba(255,255,255,.14)',STK.moonphase],['Тесты','Пара минут про себя',ic.check,{screen:'tests'},'#EAF5EE','#143928','rgba(22,163,74,.14)',STK.popper],['Подарки','Premium для близкого',ic.gift,{screen:'gift'},'#FFF1D9','#5A3600','rgba(255,255,255,.65)',STK.gift],['Магазин','Разборы и постеры',ic.bag,{screen:'shop'},'#F1EDFF','#34266E','rgba(108,79,230,.13)',STK.poster]].map(x=>({title:x[0],sub:x[1],icon:x[2],go:nGo(x[3]),bg:x[4],fg:x[5],iconBg:x[6],art:x[7]})),
      n4AstroGroups:[
        {title:'Гороскопы',cards:[['Личный прогноз','Сегодня, неделя и месяц для выбранного человека','wide','forecast'],['По знаку','Гороскопы для всех знаков','half','signs'],['Лучший день для...','Выбери тему - покажем удачные числа','half','dates']]},
        {title:'Натальная карта и нумерология',cards:[['Натальная карта','Характер, чувства и жизненные темы','wide','wheel'],['Матрица судьбы','Расчёт по дате рождения','half','matrix'],['Нумерология','Числа имени и даты','half','numbers']]},
        {title:'Расклады',cards:[['Таро','Карты на твой вопрос','wide','tarot'],['Руны','Руна дня и расклад','wide','runes']]}
      ].map(g=>({title:g.title,cards:g.cards.map(x=>({title:x[0],sub:x[1],span:x[2]==='wide'?'1 / -1':'auto',h:x[2]==='wide'?'154px':'174px',kind:x[3],art:({forecast:STK.chats,signs:STK.star,dates:STK.calendar})[x[3]]||'',go:nGo(x[3]==='forecast'?{screen:'today',period:'day',horoOpen:true}:x[3]==='signs'?{screen:'signs'}:x[3]==='dates'?{screen:'today',period:'dates',topic:'',dPick:null}:x[3]==='wheel'?{screen:'mine',seg:'natal'}:x[3]==='matrix'?{screen:'mine',seg:'matrix'}:x[3]==='numbers'?{screen:'mine',seg:'numbers'}:x[3]==='tarot'?{screen:'mine',seg:'tarot'}:{screen:'mine',seg:'runes'})}))})),
      n4Posts:[{id:'n4-care',cat:'Космос',title:'Луна каждый год становится чуть дальше от нас',lead:'Примерно на 3,8 сантиметра. Пока мы меняем телефоны и причёски, наша самая постоянная спутница понемногу увеличивает дистанцию.',paras:['Это измеряют с помощью лазеров и отражателей, оставленных на Луне. Луч отправляется с Земли и возвращается обратно, а время его путешествия помогает вычислить расстояние.','Расстояние меняется из-за приливного взаимодействия Земли и Луны. За одну человеческую жизнь перемена совсем небольшая, так что романтические прогулки под Луной пока никто не отменял.']},{id:'n4-signs',cat:'Нумерология',title:'Рождённые 11-го, у нумерологов для вас особая глава',lead:'Число 11 называют мастер-числом. В нумерологии его связывают с интуицией, впечатлительностью и вниманием к тому, что другие не замечают.',paras:['Обычно числа в нумерологии складывают до одной цифры. Но некоторые школы делают для 11 исключение и рассматривают его отдельно. Отсюда и название.','В таких описаниях часто встречается человек, который замечает настроение собеседника раньше, чем тот успеет что-нибудь сказать. Если узнал себя, теперь ты знаешь, как это объясняют нумерологи.']},{id:'n4-cards',cat:'Таро и символы',title:'Карта дня не отвечает вместо тебя. Зато помогает сформулировать вопрос',lead:'Если есть ощущение, что внутри уже назрело решение, расклад может стать спокойным способом посмотреть на него со стороны.',paras:['В Таро один и тот же образ читают по-разному, поэтому важнее всего твой вопрос и контекст. Карта не заменяет выбор, но помогает заметить деталь, которую легко пропустить.','В NEBO можно открыть одну карту дня или выбрать расклад, когда хочется остановиться и разобраться в ситуации.']}].map(a=>{const opened=s.nOpenPost===a.id,picker=s.nPicker===a.id,commentsOpen=!!(s.nCommentsOpen||{})[a.id],draft=(s.nCommentDraft||{})[a.id]||'',own=(s.nReact||{})[a.id]||'',rxs=[['👍','Нравится',18],['❤️','Люблю',12],['😂','Смешно',7],['😮','Удивило',4],['😢','Грустно',2],['😡','Злюсь',1],['👏','Браво',5],['🔥','Огонь',9],['👎','Не нравится',1],['💩','Мимо',0]],comments=[{name:'Ника',text:'Узнала себя.'}].concat((s.nComments||{})[a.id]||[]);return {cat:a.cat,title:a.title,lead:a.lead,full:a.paras.join(' '),opened,picker,commentsOpen,draft,comments,commentCount:comments.length,readLabel:opened?'Свернуть':'Читать полностью',open:()=>this.setState({nOpenPost:opened?null:a.id,nRead:Object.assign({},this.state.nRead||{},{[a.id]:true})}),togglePicker:()=>this.setState({nPicker:picker?null:a.id}),toggleComments:()=>this.setState({nCommentsOpen:Object.assign({},this.state.nCommentsOpen||{},{[a.id]:!commentsOpen})}),onDraft:e=>this.setState({nCommentDraft:Object.assign({},this.state.nCommentDraft||{},{[a.id]:e.target.value})}),addComment:()=>{const tx=String((this.state.nCommentDraft||{})[a.id]||'').trim();if(!tx)return;const cs=Object.assign({},this.state.nComments||{});cs[a.id]=(cs[a.id]||[]).concat([{name:'Михаил',text:tx}]);this.setState({nComments:cs,nCommentDraft:Object.assign({},this.state.nCommentDraft||{},{[a.id]:''}),nCommentsOpen:Object.assign({},this.state.nCommentsOpen||{},{[a.id]:true})});},reactionTotal:rxs.reduce((z,r)=>z+r[2]+(own===r[0]?1:0),0)+' реакций',reactionLabel:own?own+' Твоя реакция':'Реакция',reactions:rxs.map(r=>({emoji:r[0],name:r[1],count:r[2]+(own===r[0]?1:0),bg:own===r[0]?c.accentSoft:c.paper,border:own===r[0]?'1.5px solid '+c.accent:'1px solid '+c.sep,pick:()=>this.setState({nReact:Object.assign({},this.state.nReact||{},{[a.id]:own===r[0]?'':r[0]}),nPicker:null})}))};}),
      oldHead:!NEXT,sectionHead:!NEXT || h28MineDetail,plainHead:NEXT && !h28MineDetail,headAlign:nHub?'left':'center',headSize:nHub?'30px':'22px',headDate:nHub==='hubNHome',headSub:!nHub && !!head.over,whoLeft:NEXT?'64px':'98px',
      cardCols:nVariant===2?'minmax(0,1fr)':'repeat(2,minmax(0,1fr))',cardDir:nVariant===2?'row':'column',cardAlign:nVariant===2?'center':'flex-start',cardH:nVariant===2?'102px':'174px',cardArt:nVariant===2?'70px':'92px',
      cardGroups:nGroups.map(g=>({title:g.title,cards:g.rows.map(r=>Object.assign({},r,{chart:r.title==='Натальная карта',notChart:r.title!=='Натальная карта',art:({'Личный прогноз':STK.chats,'По знаку зодиака':STK.star,'Неделя и месяц':STK.calendar,'Матрица судьбы':STK.natal,'Нумерология':STK.natal,'Лунный календарь':STK.moonphase,'Таро':STK.tarot,'Руны':STK.star})[r.title]||STK.star,span:nVariant===1 && r.title==='Натальная карта'?'1 / -1':'auto',tag:r.title==='Личный прогноз'?'':r.tag,hasTag:r.title==='Личный прогноз'?false:r.hasTag}))})),
      profileExpanded:NEXT && scr==='mine' && !!s.whoOpen,detailDisplay:NEXT && scr==='mine' && s.whoOpen?'none':'block',profileClose:()=>this.setState({whoOpen:false}),
      profileDown:e=>{this.nSwipeY=e.clientY;this.nSwipeAtTop=!!this.scroller && this.scroller.scrollTop<5;},profileUp:e=>{if(NEXT && scr==='mine' && this.nSwipeY!==undefined){const dy=this.nSwipeY-e.clientY;if(!s.whoOpen && this.nSwipeAtTop && dy>36){this.setState({whoOpen:true});if(this.scroller)this.scroller.scrollTop=0;}else if(N4 && s.whoOpen && dy < -36){this.setState({whoOpen:false});if(this.scroller)this.scroller.scrollTop=0;}}this.nSwipeY=undefined;},
      feedName:NEXT?'Лента':'Журнал NEBO',on:!!nHub && (!N4 || HOME28 && nHub==='hubNSaved'), home:nHub==='hubNHome', astro:nHub==='hubNAstro', people:nHub==='hubNPeople', more:nHub==='hubNMore', saved:nHub==='hubNSaved',
      a:nVariant===1,b:nCompact,c:nVariant===3,
      bodyGap:nCompact?'14px':'22px',groupBg:nCompact?'transparent':c.paper,groupShadow:nCompact?'none':c.groupShadow,rowH:nCompact?'62px':'70px',
      whoName:nWho.name,whoSub:nWho.sub,whoBirth:nWho.sub.split(' · ').slice(0,2).join(' · '),whoCity:nWho.sub.split(' · ').slice(2).join(' · '),whoLetter:nWho.name[0],whoBg:nSelected.bg,
      whoContext:nWho.other?'Сейчас расчёты для '+nWho.gen:'Сейчас расчёты для тебя',avatarSize:nCompact?'64px':(nVariant===3?'98px':'84px'),profileDir:nCompact?'row':'column',profileAlign:nCompact?'left':'center',profileGap:nCompact?'15px':'8px',
      expanded:!!s.nExpanded,toggleWho:()=>this.setState({nExpanded:!s.nExpanded}),whoButton:s.nExpanded?'Свернуть список':'Выбрать человека',
      whoDown:(e)=>{this.nPointerY=e.clientY;},whoUp:(e)=>{if(this.nPointerY!==undefined && this.nPointerY-e.clientY>28)this.setState({nExpanded:true});this.nPointerY=undefined;},
      whoRows:nWhoKeys.map((k,i)=>({name:WHO[k].name,sub:WHO[k].sub.split(' · ')[0],bg:whoList[i].bg,letter:WHO[k].name[0],on:(s.chartOf||'me')===k,border:i?'1px solid '+c.sep:'0',pick:()=>this.setState({chartOf:k,nExpanded:false,whoOpen:false})})),
      add:nGo({screen:'mine',seg:'natal',popup:'addChart'}),groups:nGroups,moreGroups:nMoreGroups,
      heroMargin:nVariant===2?'10px 16px 0':'8px 20px 0',heroPadding:nVariant===2?'18px':'8px 0 0',heroBg:nVariant===2?c.paper:'transparent',heroTitle:nVariant===3?'30px':'37px',heroArt:nVariant===3?'74px':'100px',
      dayOpen:!!s.nDay,dayLabel:s.nDay?'Свернуть':'Развернуть советы и настроение',dayTf:s.nDay?'rotate(180deg)':'rotate(0deg)',toggleDay:()=>this.setState({nDay:!this.state.nDay}),
      full:HORO.all,forecastOpen:!!s.nForecast,forecastTf:s.nForecast?'rotate(180deg)':'rotate(0deg)',forecastLabel:s.nForecast?'Свернуть личный прогноз':'Прочитай свой личный прогноз тут',toggleForecast:()=>this.setState({nForecast:!this.state.nForecast}),
      forecastWho:'Для Михаила · по натальной карте',periods:[['Неделя','На неделю','week'],['Месяц','На месяц','month']].map(([label,linkLabel,period])=>({label,linkLabel,go:nGo({screen:'today',period})})).concat([{label:'Год вперёд',linkLabel:'На год',go:nGo({screen:'year'})}]),
      toSign:nGo({screen:'signs'}),toNatal:nGo({screen:'mine',seg:'natal'}),toSaved:nGoHub('Saved'),toMore:nGoHub('More'),
      toPair:nGo({screen:'pair',pairA:'me',pairB:null,pairOwned:false}),toPairOwned:nGo({screen:'pairResult',pairA:'me',pairB:'dariya',pairRel:'relationship',pairOwned:true}),
      peopleRows:nWhoKeys.filter(k=>k!=='me').map((k,i)=>({name:WHO[k].name,sub:WHO[k].over.split(' · ').slice(1).join(' · ')+' · '+WHO[k].sub.split(' · ')[0],letter:WHO[k].name[0],bg:whoList[nWhoKeys.indexOf(k)].bg,border:i?'1px solid '+c.sep:'0',go:nGo({screen:'mine',seg:'natal',chartOf:k,whoOpen:true,nProfileFromPeople:true}),pair:nGo({screen:'pair',pairA:'me',pairB:k,pairRel:'relationship'})})),
      hasPairs:nDemoPairs,noPairs:!nDemoPairs,savedRows:nSaved.map((x,i)=>Object.assign({},x,{border:i?'1px solid '+c.sep:'0'})),
      articleOn:!!nCurrentArticle,articleTitle:nCurrentArticle?nCurrentArticle.title:'',articleCat:nCurrentArticle?nCurrentArticle.cat:'',articleParas:nCurrentArticle?nCurrentArticle.paras.map(x=>({text:x})):[],articleLink:nCurrentArticle?nCurrentArticle.link:'',articleGo:nCurrentArticle?nGo(nCurrentArticle.route):()=>{},articleClose:()=>this.setState({nArticle:null}),
      postPhotoH:nCompact?'150px':'190px',posts:nArticles.map(a=>({id:a.id,hasPhoto:false,photo:'',cat:a.cat,title:a.title,lead:a.lead,unread:!(s.nRead||{})[a.id],open:()=>this.setState({nArticle:a.id,nRead:Object.assign({},this.state.nRead||{},{[a.id]:true})})})),
      unread:fUnread,hasUnread:fUnread>0,
      scroll:()=>{
        if(!NEXT || !this.scroller || this.state.navHub!=='hubNHome' || this.newsReadFrame)return;
        this.newsReadFrame=requestAnimationFrame(()=>{
          this.newsReadFrame=0;
          if(!this.scroller || this.state.navHub!=='hubNHome')return;
          const bottom=this.scroller.getBoundingClientRect().bottom, read=this.state.nRead||{};
          let update=null;
          for(const post of this.scroller.querySelectorAll('[data-next-post]')){
            const id=post.dataset.nextPost;
            if(read[id])continue;
            const box=post.getBoundingClientRect();
            if(box.top<bottom-80 && box.bottom>60){update||={...read};update[id]=true;}
          }
          if(update)this.setState({nRead:this.persistFeedRead(update)});
        });
      }
    };
    if(HOME28 && !nHub && scr==='today' && s.period==='day')show.today=false;
    if (N4 && !h28MineDetail && !nHub && scr === 'mine') show.mine = false;
    if(nHub) {
      Object.keys(show).forEach(k=>{if(k!=='app')show[k]=false;});
      if(HOME28 && nHub==='hubNHome' && s.period!=='day')show.today=true;
      head.large=nHub!=='hubNHome' && !(HOME28 && ['hubNAstro','hubNPeople','hubNMore'].includes(nHub));head.title=({hubNHome:'Главная',hubNAstro:'Астрология',hubNPeople:HOME28?'Совместимость':'Люди',hubNMore:'Ещё',hubNSaved:'Мои разборы'})[nHub];
      head.over=({hubNHome:t.dateLine,hubNAstro:'',hubNPeople:'Сохранённые люди и совместимость',hubNMore:'Профиль, покупки и настройки',hubNSaved:'Купленное всегда здесь'})[nHub];
      bar.brand=nHub!=='hubNSaved';bar.back=nHub==='hubNSaved';bar.centerTitle=false;bar.chip=true;bar.bell=nHub==='hubNHome';bar.fg=c.label;
    }
    const isRootHub = ['hubNHome', 'hubNAstro', 'hubNPeople', 'hubNMore'].includes(nHub);
    if (NEXT) { bar.back=!isRootHub;bar.brand=isRootHub;if(scr==='mine' && s.whoOpen)head.large=false; }
    if(HOME28) bar.bell=false;
    if(socialPage || socialChat) {
      show.friends=false;
      bar.chip=true;
      bar.centerTitle=socialChat;
      bar.title=socialChat ? frCur0.name : '';
      fr.headAvatar=false;
    }

    const realPair = REAL && !signMode && scr === 'pairResult' && this.props.pairPreview ? this.props.pairPreview(s.pairA || 'me', s.pairB, ctxKey) : null;
    const realPairReady = realPair && realPair.status === 'ready' ? realPair.preview : null;
    if (REAL_TODAY) {
      if (REAL_TODAY.dateLine) t.dateLine = REAL_TODAY.dateLine;
      if (REAL_TODAY.dayTitle) t.dayTitle = REAL_TODAY.dayTitle;
      if (REAL_TODAY.dayBody) t.dayBody = REAL_TODAY.dayBody;
      if (REAL_TODAY.condition) t.condition = REAL_TODAY.condition;
      if (REAL_TODAY.moon) Object.assign(t, REAL_TODAY.moon);
    }
    const __vals = {
      personalPeriods: { overlayRoot: this.props.overlayRoot, editorialView: this.props.editorialView, ctaTheme, period: s.period, previewDay: this.props.previewDay, premium: plusOn, dark: dark || sky, preview: !!this.props.localCalendar,
        openPlus: () => this.setState({ screen: 'plus' }) },
      homeBanner: (this.props.localCalendar || REAL) && isMe ? {
        userId: this.props.bannerUserId, premium: plusOn, locale: L, isPlayIntl, storePrices: s.storePrices, previewDay: this.props.previewDay, previewBanner: this.props.previewBanner,
        navigate: target => {
          if (target === 'astrologer') { this.openAstroChat('', null); return; }
          if (target === 'poster') { this.setState({ popup: 'poster' }); return; }
          const patch = {
            year2027: {screen:'year', calendarYear:2027},
            week: {screen:'today', period:'week'}, month: {screen:'today', period:'month'},
            compatibility: {screen:'pair', pairA:'me', pairB:null}, natal: {screen:'mine', seg:'natal', chartOf:'me'},
            tarot: {screen:'mine', seg:'tarot', tarotSample:false},
            premium: {screen:'plus'}, zodiac: {screen:'signs', signsMode:'zodiac'}, matrix: {screen:'mine', seg:'matrix'},
          }[target];
          if (patch) { nGo(patch)(); if (this.scroller) this.scroller.scrollTop = 0; }
        },
        preview: !!this.props.localCalendar,
      } : null,
      n, ctaTheme, c, ic, t, bg, show, entry, sign, picker, langs, chip, bar, head, lq, natIcoSrc: STK.natal, ava, pet, tv, tdc, mz, gb, np, nmr, fr, qd, rw: { d: 'M1 0V14M1 1L8 4.5L1 8M14 0L19 7M24 0L17 14M28 0V14M36 0V14M28 5L36 9M40 0V14M40 6L45 9.5L40 13M50 0V14', ru: L === 'ru', other: L !== 'ru' }, tab, tabs, showTabs, stillCls: ['profile', 'notifSettings', 'purchases', 'support', 'myCharts'].indexOf(scr) >= 0 ? 'nbStill' : '', padBottom: (showTabs || (NAVV === 'navW' && showTabs0)) ? '96px' : '24px', back: NEXT ? ()=>this.nextBack() : back, refs,
      consent: s.consent,
      toggleConsent: () => {
        const nextConsent = !this.state.consent;
        const ef = Object.assign({}, this.state.entryErrFields || {});
        if (nextConsent) delete ef.consent;
        const left = [['date', 'дату рождения'], ['name', 'имя'], ['time', 'время рождения (или отметь «Не знаю время»)'], ['city', 'город рождения'], ['consent', 'согласие на обработку данных']].filter(([k]) => ef[k]);
        const nextErr = !left.length ? '' : (left.length === 1 ? (left[0][0] === 'date' ? 'Проверь дату рождения' : left[0][0] === 'name' ? 'Напиши, как тебя зовут' : left[0][0] === 'time' ? 'Укажи время в формате ЧЧ:ММ или отметь «Не знаю время»' : left[0][0] === 'city' ? 'Укажи город рождения' : 'Отметь согласие, без него мы не можем посчитать карту') : ('Осталось заполнить: ' + left.map(([, l]) => l).join(', ')));
        this.setState({ consent: nextConsent, entryErrFields: ef, entryErr: nextErr });
      },
      toggleNoTime: () => {
        const nextNoTime = !this.state.noTime;
        const ef = Object.assign({}, this.state.entryErrFields || {});
        if (nextNoTime) delete ef.time;
        const left = [['date', 'дату рождения'], ['name', 'имя'], ['time', 'время рождения (или отметь «Не знаю время»)'], ['city', 'город рождения'], ['consent', 'согласие на обработку данных']].filter(([k]) => ef[k]);
        const nextErr = !left.length ? '' : (left.length === 1 ? (left[0][0] === 'date' ? 'Проверь дату рождения' : left[0][0] === 'name' ? 'Напиши, как тебя зовут' : left[0][0] === 'time' ? 'Укажи время в формате ЧЧ:ММ или отметь «Не знаю время»' : left[0][0] === 'city' ? 'Укажи город рождения' : 'Отметь согласие, без него мы не можем посчитать карту') : ('Осталось заполнить: ' + left.map(([, l]) => l).join(', ')));
        this.setState({ noTime: nextNoTime, entryErrFields: ef, entryErr: nextErr });
      },
      toggleMore: () => this.setState({ more: !s.more }),
      enter: () => { const withChart = s.consent; this.setState({ tour: true }); this.runCalc(withChart); },
      auth: authV, mail: mailV, code: codeV, calc: calcV, sysn, moon: moonV, tarot: tarotV, tarotGallery, tarotViewer, astroProfile, tarotHub: { stk: STK.tarot,
        deckOpen: !!s.tarotDeckOpen, deckChev: s.tarotDeckOpen ? '▴' : '▾', toggleDeck: () => this.setState({ tarotDeckOpen: !s.tarotDeckOpen }),
        deckLabel:localText('Наша колода · Таро Уэйта - Смит (78 карт)','Our deck · Waite-Smith Tarot (78 cards)','Nuestra baraja · Tarot Waite-Smith (78 cartas)'),
        deckCredit:localText('Полная точная цифровая копия классической колоды: 22 старших и 56 младших арканов с рисунками Памелы Колман Смит.','Full exact digital copy of the classic Rider-Waite-Smith deck: 22 Major and 56 Minor Arcana with Pamela Colman Smith artwork.','Copia digital exacta de la baraja Rider-Waite-Smith: 22 arcanos mayores y 56 menores.'),
        deckDraw:localText('Честная раздача с проверкой SHA-256 работает и в «Карте дня» (3 закрытые карты), и во всех раскладах (веер из 13 карт). Колода перемешивается и запечатывается кодом ещё до твоего выбора - никакого обмана и подтасовок. После открытия можно посмотреть все карты, которые лежали рядом, и сверить код. Текст под картой - толкование Астролога-Таролога NEBO.','Provably fair SHA-256 works in both Card of the Day (3 face-down cards) and every spread (13-card fan). The deck is shuffled and sealed before you pick so you can inspect nearby cards and verify the hash anytime.','Reparto verificable con SHA-256 tanto en la Carta del día (3 cartas) como en todas las tiradas (abanico de 13 cartas).'),
        sample: !activeTarotRes, notSample: !!activeTarotRes, price:spreadNote, example: () => this.setState({ screen: 'tarotRead', tarotSample: true }), own: () => this.setState({ screen: 'mine', seg: 'tarot', tarotSample: false }), ownLabel: 'Сделать расклад', openFreeTable: () => { if (this.props.openFreeTarotTable) this.props.openFreeTarotTable(s.tarotQ || ''); } }, ask: askV, guide: guideV, year: yearV, yearCard,
      askOpen: () => this.askNow(''), openGuide: () => this.setState({ screen: 'guide' }),
      todayStk: WEEK_STK[2], plusIntro: introEligible, plusActive: plusOn, plusFree: !plusOn, openPurchases: () => this.setState({ screen: 'purchases' }), monthBadLabel, plusCtaLabel, promo, premiumOffer: {
        on: s.popup === 'premiumOffer',
        intl: isPlayIntl,
        posterSrc: !isPlayIntl
          ? '/canvas-assets/nebo-offer-1rub.webp'
          : L === 'es'
            ? '/canvas-assets/nebo-offer-intl-es.webp'
            : L === 'en'
              ? '/canvas-assets/nebo-offer-intl-en.webp'
              : '/canvas-assets/nebo-offer-intl-ru.webp',
        ariaLabel: isPlayIntl
          ? localText('NEBO Premium за ' + introPrice, 'NEBO Premium for ' + introPrice, 'NEBO Premium por ' + introPrice)
          : 'NEBO Premium за 1 ₽',
        alt: isPlayIntl
          ? localText('NEBO Premium. Всё небо за $0.99. Первый месяц $0.99, далее $3.99/мес.', 'NEBO Premium. The whole sky for $0.99. First month $0.99, then $3.99/mo.', 'NEBO Premium. Todo el cielo por 0,99 €. Primer mes 0,99 €, luego 3,99 €/mes.')
          : 'NEBO Premium. Всё небо за рубль. Первый месяц 1 ₽, далее 249 ₽/мес.',
        close: () => {
          try { if (typeof window !== 'undefined' && window.sessionStorage) window.sessionStorage.setItem('nebo_premium_offer_session_v1', '1'); } catch {}
          this.setState({ popup: null });
        },
        go: () => {
          try { if (typeof window !== 'undefined' && window.sessionStorage) window.sessionStorage.setItem('nebo_premium_offer_session_v1', '1'); } catch {}
          this.setState({ popup: null, screen: 'plus', plan: 'month', navHub: null, subCabinet: false });
          if (this.scroller) this.scroller.scrollTop = 0;
        },
      }, relPick, mood, moodW, moodM, yn, datesPh, tarotWord, tarotOrn, pvw, pvd, lock: lockV, banner: bannerV, err: errorV, skel, loadFull, signPer, horo, openHours: () => this.setState({ popup: 'hours' }),
      player: playerV, story: storyV, test: testV, testsCat, breath: breathV, bubbles: bubblesV, notifs: notifV, charts: chartsV, pur: purV, faq: faqV, shop: shopV, gift: giftV, paySheet, storeCopy,
      googleSignIn: s.googleSignInAvailable && (this.props.access || this.props.signIn) ? {
        label: localText('Войти с Google', 'Sign in with Google', 'Acceder con Google'),
        disabled: !!s.googleSignInBusy,
        busy: !!s.googleSignInBusy,
        onClick: () => this.props.access
          ? this.props.access.provider('google', this)
          : this.props.signIn('google', this),
      } : null,
      signYa: () => (this.props.signIn ? this.props.signIn('yandex', this) : this.oauth('ya', 'profile')),
      signVk: () => (this.props.signIn ? this.props.signIn('vk', this) : this.oauth('vk', 'profile')),
      signMail: () => (this.props.signIn ? this.props.signIn('email', this) : this.setState({ screen: 'email' })), buyPlus: () => this.pay('plus', plansSel[0], plansSel[1]), openGift: () => this.setState({ screen: 'gift' }), restore: () => (this.props.restorePurchases ? this.props.restorePurchases(this) : this.toast('Покупки восстановлены')), openSea: () => this.setState({ screen: 'player', sound: 'sea', playing: true }),
      openMoon: () => { const first = s.tour && !s.seen.moon; this.setState(Object.assign({ screen: 'moon', popup: null }, first ? { coach: 0, coachSet: 'moon', coachRect: null, seen: Object.assign({}, s.seen, { moon: true }) } : {})); },
      periods, period, hours, todayPeople, todayNatal, todayAvatars, weekDays, dows, monthCells, events, topicGroups, dates, topicCells, topic,
      openWhy: set({ popup: 'why' }), openRetro: set({ popup: 'info' }), openNatalData: set({ popup: 'natalData' }), openCard: () => this.setState({ card: this.state.cardDone ? 2 : 0, cardProofOpen: false, fairPreOpen: false }), openPlusScreen: set({ screen: 'plus' }), openTarotHub: set({ screen: 'mine', seg: 'tarot', tarotSample: false }), closeCard: () => this.setState({ card: -1, cardProofOpen: false, fairPreOpen: false, cardFromChat:false, cardDone: this.state.cardDone || this.state.card === 2 }), openInbox: set({ popup: 'inbox' }), openProfile: HOME28 ? nGo({screen:'profile'}) : set({ screen: 'profile' }),
      clearTopic: set({ topic: '', dPick: null }), remind: () => this.toast('Напомним ' + dPickD.x.d + ' ' + MGEN[dPickD.x.m - 1]),
      stage, signGrid, goPairSigns: () => this.setState({ screen: 'pair', pairMode: 'sign', pairSignA: s.signIdx, popup: null }), openBuyPair: () => (this.props.pairFull && (acc === 'plus' || (REAL && REAL.personCredits > 0)) ? this.props.pairFull(s.pairA || 'me', s.pairB, ctxKey, this) : this.setState({ popup: 'buyPair' })), openBuyChart: () => this.setState({ popup: isMe ? 'buyNatal' : 'buyOther' }), addPerson: set({ popup: 'addChart' }), whoList, whoUi: (() => { const cur = whoList.find((x) => x.on) || whoList[0]; const hideHere = s.seg === 'tarot' || s.seg === 'runes'; return { row: s.whoUi === 'row' && !hideHere, chip: s.whoUi !== 'row' && !hideHere && scr === 'mine' && !N4, sheet: !NEXT && !!s.whoOpen && scr === 'mine', letter: cur.letter, me: (s.chartOf || 'me') === 'me', notMe: (s.chartOf || 'me') !== 'me', bg: cur.bg, label: cur.full, short: NEXT ? who.name : cur.name, open: () => this.setState({ whoOpen: NEXT ? !s.whoOpen : true }), close: () => this.setState({ whoOpen: false }), add: () => this.setState({ whoOpen: false, popup: 'addChart' }) }; })(), whoNote: { show: !isMe && scr === 'mine', text: who.note }, addChart: { on: s.popup === 'addChart', save: s.addSave, close: set({ popup: null }), open: (HOME28 && nHub==='hubNPeople') || nativePairCards
        ? nGo({screen:'mine',seg:'natal',chartOf:'olya',olyaAdded:true,whoOpen:true,nProfileFromPeople:true,nOrigin:'hubNPeople'})
        : () => this.setState({ popup: null, chartOf: 'olya', olyaAdded: true }), sex: [['f', 'Жен'], ['m', 'Муж']].map(([k3, l3]) => ({ label: l3, bg: s.addSex === k3 ? c.segOn : 'transparent', sh: s.addSex === k3 ? '0 1px 3px rgba(11,13,18,.12)' : 'none', fg: s.addSex === k3 ? c.label : c.label2, pick: () => this.setState({ addSex: k3 }) })) },
      ink, who, starLayers, dayNum, dayRune, runes: runesV, numx: numV, cn: cnV, pairMore, promos, promoDots, doodleUrl: this.doodle(), pairModes, pairSlotA, pairSlotB, pairRels, pairInfo, pairShows, pairRecent, pPick, cres, ctaTheme, mineSegs, seg, wheel: wheelData, big3, highlights, storyModes, chapters, buyRow, positions, catRun: s.catRun, catTop: '74px',
      openProof: set({ popup: 'proof' }), openBuyNatal: set({ popup: 'buyNatal' }), openBuyMatrix: set({ screen: 'plus', popup: null }), openBuyPerson: set({ popup: 'buyPerson' }),
      mx, replayMatrix: () => this.runMatrix(), pyth, askChips, wheelTap: (e) => this.wheelTap(e), askHead: isMe ? 'Спроси про свою карту' : 'Спроси про ' + who.acc,
      peopleRows, goPerson: set({ screen: 'person' }), personTopics, personTopic, traits, shelves, settingsGroups, plusIncl, plans,
      card, dayCardSpin, runeCard, fairPreOpen: !!s.fairPreOpen, toggleFairPre: () => this.setState({ fairPreOpen: !s.fairPreOpen }), toastSaved: () => {
        try {
          if (typeof window !== 'undefined' && window.localStorage) {
            const list = JSON.parse(window.localStorage.getItem('nebo_saved_day_cards_v1') || '[]');
            const next = (Array.isArray(list) ? list : []).filter((x0) => x0 && x0.date !== mskHomeKey);
            next.unshift({ date: mskHomeKey, dateLabel: homeDate.label, name: curSavedCardName });
            window.localStorage.setItem('nebo_saved_day_cards_v1', JSON.stringify(next.slice(0, 30)));
          }
        } catch {}
        this.setState({ dayCardSaved: true });
        this.toast('Карта дня сохранена в «Моих разборах»');
      }, dayCardSaveLabel: isDayCardSavedNow ? 'Сохранено' : t.save,
      dayCardActionLabel:s.cardFromChat?'В чат':t.share,
      dayCardAction:()=>{if(s.cardFromChat){sendSocial(chatAttachments[0]);this.setState({card:-1,cardDone:true,cardFromChat:false});}else{this.setState({card:-1,cardDone:true,popup:'share',shareFrom:'card'});}},
      vr: (() => { const v = this.props.vr || ''; const o = { oldTiles: !/^(tiles|card)/.test(v), tilesNew: /^(tiles|card)/.test(v), cardMain: !/^card/.test(v), promo1: v === 'tilesA' || /^card/.test(v), promo2: v === 'tilesB', promo3: v === 'tilesC', oldStory: v.indexOf('story') !== 0, oldYear: v.indexOf('year') !== 0, oldPair: v.indexOf('pair') !== 0, oldMx: v.indexOf('mx') !== 0, fcA: /^(week|month)A$/.test(v), fcB: /^(week|month)B$/.test(v), fcC: /^(week|month)C$/.test(v), oldFc: !/^(week|month)[ABC]$/.test(v) }; if (v && !s.vrClosed) o[v] = true; if (v && s.vrClosed && v === 'planB') o.planB = false; if (v && v.indexOf('story') === 0 || v.indexOf('tiles') === 0 || v.indexOf('card') === 0 || v.indexOf('year') === 0 || v.indexOf('pair') === 0 || v.indexOf('mx') === 0 || v.indexOf('mood') === 0 || v === 'testB') o[v] = true; if(h28MineDetail && s.seg==='matrix'){o.mxA=true;o.oldMx=false;} return o; })(),
      vrTests: T_ORDER.map((k0, i0) => { const x0 = TESTS[k0], cv0 = tCover(x0); const TH0 = [['linear-gradient(160deg,#FF8A4C,#E5482D)', 'rgba(229,72,45,.7)'], ['linear-gradient(160deg,#2FB7A6,#0B7C72)', 'rgba(11,124,114,.7)'], ['linear-gradient(160deg,#F2B73F,#D97B16)', 'rgba(217,123,22,.7)'], ['linear-gradient(160deg,#3E8EF0,#1B4FC2)', 'rgba(27,79,194,.7)'], ['linear-gradient(160deg,#37393F,#14151A)', 'rgba(20,21,26,.7)'], ['linear-gradient(160deg,#58C26F,#1E8A49)', 'rgba(30,138,73,.7)'], ['linear-gradient(160deg,#8F6BE8,#4B2CB5)', 'rgba(75,44,181,.7)'], ['linear-gradient(160deg,#C08A52,#7A4B22)', 'rgba(122,75,34,.7)']][i0 % 8]; return { title: ['Как ты показываешь любовь?', 'Что ты делаешь в споре?', 'К кому ты привязываешься?', 'На сколько заряжена твоя батарейка?', 'Откуда у тебя силы?', 'Ты жаворонок или сова?', 'Умеешь говорить нет?', 'Как ты решаешься?'][i0] || x0.title, sub: x0.mins + ' минуты, и ответ сразу', bg: TH0[0], glow: TH0[1], art: cv0.hasPhoto ? cv0.photo : cv0.stk, fit: cv0.hasPhoto ? 'cover' : 'contain', artR: cv0.hasPhoto ? '22px' : '0', go: tGo(k0) }; }),
      vrClose: () => this.setState({ vrClosed: true }),
      vrPlus: () => this.setState({ vrClosed: true, screen: 'plus' }),
      vrArt: { saturn: PL.saturn, moon: PL.moon, gift: STK.gift, mercury: PL.mercury, mySign: ILL[11], signB: ILL[4], signC: ILL[0], heart: STK.heart, bag: STK.bag, tarot: STK.tarot, shield: STK.shield, star: STK.star, envelope: STK.envelope, calendar: STK.calendar, person: STK.person, poster: STK.poster, pair0: STK.rings, pair1: STK.heart, pair2: STK.calendar },
      vrStory: { open: () => this.setState({ screen: 'chapter' }) },
      vrMx: (() => { const set = (n) => { clearInterval(this.mxT); this.setState({ mxPlayed: true, mstep: Math.max(0, Math.min(6, n)) }); }; return { done: true, step: ms, slide: (e) => set(Number(e.target.value)), prev: () => set(ms - 1), next: () => set(ms + 1), chips: ['Дата', 'Числа', 'Центр', 'Род', 'Деньги', 'Любовь', 'Готово'].map((l0, i0) => ({ label: l0, bg: i0 === ms ? c.label : c.fill, fg: i0 === ms ? c.page : c.label, pick: () => set(i0) })) }; })(),
      vrFc: (() => { const week = (this.props.vr || '').indexOf('week') === 0; const TX = week ? [['Рыбы, эту неделю ты запомнишь', 'Похоже, кто-то снова потеряет от тебя голову. С начала недели Венера играет за тебя: на тебя смотрят, тебе пишут, а в пятницу может прилететь сюрприз от того, от кого совсем не ждёшь. Мы посчитали это по твоей дате рождения, и звёзды тут единогласны. Так что надень в пятницу что-нибудь красивое. Поверь нам.'], ['Рыбы, деньги идут к тебе сами', 'На этой неделе звёзды откровенно на твоей стороне. В середине недели кто-то предложит то, от чего сложно отказаться, а в выходные тебя ждёт очень приятная новость.'], ['Рыбы, на этой неделе тебе можно всё', 'Твоя карта говорит, что это лучшая неделя месяца. Можно смело признаваться, мириться и звать на свидание: всё получится.']] : [['Рыбы, ноябрь вернёт то, что казалось потерянным', 'Месяц начнётся с сообщения, которого ты давно ждёшь. А дальше всё только лучше: кто-то признается в чувствах, обаяние зашкаливает, и даже случайные встречи окажутся не случайными. По твоей карте самые волшебные дни выпадают на вторую половину месяца.'], ['Рыбы, в декабре тебе всё будут прощать', 'Обаяние на максимуме, подарки находят тебя сами, а Новый год обещает быть лучшим за последние годы.'], ['Рыбы, январь начнётся с приятного сюрприза', 'Звёзды приготовили тебе отличное начало года: новые знакомства и хорошие новости уже в первые недели.']]; const MN = ['Ноябрь', 'Декабрь', 'Январь']; const WK = [['2 - 8', '9 - 15', '16 - 22', '23 - 29'], ['30 - 6', '7 - 13', '14 - 20', '21 - 27'], ['28 - 3', '4 - 10', '11 - 17', '18 - 24', '25 - 31']]; const YM = ['Ноябрь', 'Декабрь', 'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь']; const m0 = s.vrMonth || 0, on = s.vrChip || 0; const labels = week ? WK[m0] : YM; const openNow = plusOn || (m0 === 0 && on === 0); const cur = TX[(m0 + on) % TX.length]; return { range: week ? '2 - 8 ноября' : 'Ноябрь', title: cur[0], text: cur[1], btn: s.vrOpen === false ? (week ? 'Прочитай прогноз на неделю' : 'Прочитай прогноз на месяц') : 'Свернуть прогноз', open: s.vrOpen !== false, toggle: () => this.setState({ vrOpen: s.vrOpen === false }), hasMonths: week, monthName: MN[m0], prevMonth: () => this.setState({ vrMonth: Math.max(0, m0 - 1), vrChip: 0 }), nextMonth: () => this.setState({ vrMonth: Math.min(MN.length - 1, m0 + 1), vrChip: 0 }), chips: labels.map((l0, i0) => ({ label: l0, lock: !plusOn && !(m0 === 0 && i0 === 0), bg: i0 === on ? c.label : c.paper, fg: i0 === on ? c.page : c.label, pick: () => this.setState({ vrChip: i0 }) })), isOpen: openNow, isLocked: !openNow, lockTitle: week ? 'Что ждёт тебя на этой неделе?' : 'Что ждёт тебя в этом месяце?', lockText: week ? 'Скажем сразу: скучно не будет. Уже во вторник тебе напишет' : 'Скажем сразу: этот месяц тебя удивит. В первых числах ты встретишь', lockBlur: week ? 'человек, которого ты совсем не ждёшь, а к выходным всё изменится' : 'человека, который очень скоро станет для тебя важным, потому что', buy: () => this.setState({ screen: 'purchases' }), plus: () => this.setState({ screen: 'plus' }) }; })(),
      navX: (() => {
        const v = NAVV;
        if (!v) return { barZ: '12', bonus: false, hubOn: false, chatOn: false, chatBtn: false, chatFull: false, hub: { sections: [] }, msgs: [], chips: [] };
        const toChat = v === 'navD';
        const nw = /^nav[WTL]$/.test(v) || /^navQ/.test(v);
        const go = (st) => () => { this.navMode = 'tab'; this.setState(Object.assign({ navHub: null, popup: null }, toChat ? { chatMode: false } : {}, st)); if (st.seg === 'matrix') setTimeout(() => this.runMatrix(), 60); };
        const IT = {
          week: ['Неделя', 'Что ждёт тебя на этой неделе', PL.venus, { screen: 'today', period: 'week' }],
          month: ['Месяц', 'Ноябрь по твоей карте', STK.chart, { screen: 'today', period: 'month' }],
          year: ['Год вперёд', 'Твой 2027 год по месяцам', STK.rocket, { screen: 'year' }],
          dates: ['Хорошие даты', 'Лучшие дни для свиданий и покупок', STK.star, { screen: 'today', period: 'dates' }],
          signs: ['По знаку', 'Гороскоп для любого знака', ILL[11], { screen: 'signs' }],
          moon: ['Луна', 'Лунные календари на каждый день', PL.moon, { screen: 'moon' }],
          merc: ['Меркурий', 'Что значит ретроградный Меркурий', PL.mercury, { screen: 'today', period: 'day', popup: 'retroNow' }],
          natal: ['Натальная карта', 'Кто ты по звёздам, простыми словами', PL.sun, { screen: 'mine', seg: 'natal' }],
          matrix: ['Матрица судьбы', 'Твои числа по дате рождения', PL.jupiter, { screen: 'mine', seg: 'matrix' }],
          numbers: ['Числа', 'Что говорят твоё имя и дата', STK.doc, { screen: 'mine', seg: 'numbers' }],
          tarot: ['Таро', 'Задай вопрос и вытяни карты', '/canvas-assets/351eaedf30c2e77567a932fdbc1f54ae.webp', { screen: 'mine', seg: 'tarot' }],
          runes: ['Руны', 'Одна руна или целый расклад', STK.dice, { screen: 'mine', seg: 'runes' }],
          card: ['Карта дня', 'Твоя карта Таро на сегодня', '/canvas-assets/5667daf563988b44ecd0bf2f267031c7.webp', { screen: 'today', period: 'day', card: 0 }],
          sleep: ['Звуки для сна', 'Море, дождь, костёр и тишина', PL.neptune, { screen: 'rest' }],
          stories: ['Сказки на ночь', 'Добрые истории, чтобы уснуть', STK.envelope, { screen: 'rest' }],
          breath: ['Дыхание', 'Успокоиться за одну минуту', STK.leaf, { screen: 'breath' }],
          tests: ['Тесты', 'Пара минут, и узнаешь о себе новое', STK.popper, { screen: 'tests' }],
          pair: ['Совместимость', 'Ты и любой человек', STK.rings, { screen: 'pair' }],
          people: ['Мои люди', 'Карты друзей и близких', STK.person, { screen: 'friends' }],
          plus: ['NEBO Premium', 'Всё открыто без ограничений', STK.star, { screen: 'plus' }],
          shop: ['Магазин', 'Разборы, расклады и постеры', STK.bag, { screen: 'shop' }],
          gift: ['Подарить другу', 'Прогноз или разбор в подарок', STK.gift, { screen: 'gift' }],
          saved: ['Мои разборы', 'Всё купленное остаётся навсегда', STK.box, { screen: 'purchases' }],
          bonus: ['Мои подарки', 'Подарки за дни, когда ты с нами', STK.gift, { navHub: 'hubGift' }],
          notif: ['Уведомления', 'Когда и о чём напоминать', STK.bell, { screen: 'notifSettings' }],
          settings: ['Профиль и настройки', 'Тема, язык и вход', STK.theme, { screen: 'profile' }],
          help: ['Поддержка', 'Ответим на любой вопрос', STK.help, { screen: 'support' }],
          chat: ['Спросить астролога', 'Пишешь и сразу получаешь ответ', STK.chats, v === 'navD' ? { chatMode: true } : { navHub: 'hubChat' }],
        };
        const HUBS = {
          hubFuture: ['Будущее', 'Что ждёт тебя дальше. Всё считаем по твоей дате рождения.', [['Твой прогноз', ['week', 'month', 'year', 'dates']], ['Небо сейчас', ['moon', 'merc', 'signs']]]],
          hubSoul: ['Для души', 'Погадать, отдохнуть и узнать о себе что-нибудь новое.', [['Погадать', ['tarot', 'runes', 'card']], ['Отдохнуть', ['sleep', 'stories', 'breath', 'tests']]]],
          hubAll: ['Всё в NEBO', 'Тут собрано всё, что есть в приложении. Можно просто поискать.', [['Прогнозы', ['week', 'month', 'year', 'dates', 'signs'].concat(v === 'navB' ? [] : ['chat'])], ['Луна и планеты', ['moon', 'merc']], ['Про тебя', ['natal', 'matrix', 'numbers']], ['Погадать', ['tarot', 'runes', 'card']], ['Отдохнуть', ['sleep', 'stories', 'breath', 'tests']], ['Люди', ['pair', 'people']], ['Покупки', ['plus', 'shop', 'gift']]]],
          hubMe: ['', '', [['Про тебя', ['natal', 'matrix', 'numbers']], ['Твоё', ['saved', 'bonus', 'people']], ['Настройки', ['notif', 'settings', 'help']]]],
          hubGift: ['Подарки', 'Просто заходи в NEBO, а подарки мы посчитаем сами.', [['Ещё', ['plus', 'shop']]]],
        };
        const hk = NAVH && HUBS[NAVH] ? NAVH : '';
        const q = String(s.navQ || '').trim().toLowerCase();
        const H = hk ? HUBS[hk] : ['', '', []];
        const sections = H[2].map(([title, keys]) => ({ title, items: keys.map((k) => { const x = IT[k]; return { title: x[0], sub: x[1], img: x[2], go: go(x[3]), hay: (x[0] + ' ' + x[1]).toLowerCase() }; }).filter((x) => !q || x.hay.indexOf(q) >= 0) })).filter((x) => x.items.length);
        const streak = 5;
        const gift = { days: [1, 2, 3, 4, 5, 6, 7].map((d) => ({ n: String(d), done: d <= streak, todo: d > streak && d < 7, prize: d === 7, bg: d <= streak ? '#16A34A' : c.fill, fg: d <= streak ? '#ffffff' : c.label2 })), gifts: '1', open: go({ screen: 'shop' }), send: go({ screen: 'gift' }) };
        // chat
        const SN = ['Овен', 'Телец', 'Близнецы', 'Рак', 'Лев', 'Дева', 'Весы', 'Скорпион', 'Стрелец', 'Козерог', 'Водолей', 'Рыбы'], HT = ['Овны, сегодня вы заряжены, как телефон на все сто. Марс подталкивает к смелым шагам, так что можно первым написать тому, о ком думаешь. Скорее всего, ответ приятно удивит.', 'Тельцы, Венера сегодня балует вас по полной. Хороший день, чтобы порадовать себя: вкусный ужин, новая вещь или долгая прогулка. Вы это точно заслужили.', 'Близнецы, сегодня вам будут писать чаще обычного, и почти все новости хорошие. Один разговор может стать началом чего-то большого, так что звук лучше не выключать.', 'Раки, Луна сегодня на вашей стороне, а значит, чутьё работает как часы. Если кажется, что кто-то о вас думает, скорее всего, так и есть.', 'Львы, сегодня вы в центре внимания, и вам это очень идёт. Комплименты будут прилетать с самых неожиданных сторон. Принимайте их и не скромничайте.', 'Девы, сегодня всё складывается удивительно ровно. Хороший день, чтобы наконец сказать «да» тому, что давно хотелось, но всё было не до того.', 'Весы, у вас сегодня день обаяния. Помириться, познакомиться, позвать на свидание: всё получится легче, чем вы думаете.', 'Скорпионы, сегодня вы видите людей насквозь, и это очень кстати. Кто-то из близких давно хочет сказать вам что-то тёплое. Дайте ему шанс.', 'Стрельцы, Юпитер сегодня подкидывает идеи для путешествий. Даже если вы никуда не едете, придумайте себе выходные: звёзды обещают, что они будут отличными.', 'Козероги, сегодня можно выдохнуть. Звёзды разрешают ничего никому не доказывать и просто побыть с теми, с кем хорошо.', 'Водолеи, у вас сегодня самые неожиданные идеи, и одну из них точно стоит записать. А вечером возможна очень приятная встреча.', 'Рыбы, сегодня ваш день. Луна и Венера вместе делают вас особенно притягательными: на вас смотрят, вам пишут, о вас думают. Если давно хотели кому-то признаться, лучшего момента не будет.'], PCT = [78, 92, 71, 95, 74, 83, 88, 97, 69, 81, 76, 90];
        const CH_DEF = [['Гороскоп для Рыб', 'horo:11'], ['По моей карте', 'day'], ['Другой знак', 'signs'], ['Расклад таро', 'tarot'], ['Совместимость', 'pairPick'], ['Магазин', 'shop'], ['Мои подарки', 'bonus']];
        const LOG0 = [{ t: 'bot', x: 'Привет, Михаил! Я твой ' + (nw ? 'личный ' : '') + 'астролог. Звёзды сегодня в хорошем настроении, так что начнём с приятного. Что тебе рассказать?' }, { t: 'bot', x: 'Нажми на подсказку внизу или напиши мне что угодно своими словами.' }];
        const ACT = (k) => {
          const n = Number(k.split(':')[1]);
          if (k.indexOf('horo:') === 0) return [[{ t: 'horo', i: n }, { t: 'bot', x: n === 11 ? 'Хочешь, посмотрю твой день точнее, по твоей личной карте? Там видно куда больше, чем по знаку.' : 'Хочешь, сравню ' + SN[n] + ' с тобой? Покажу, насколько вы совпадаете.' }], n === 11 ? [['По моей карте', 'day'], ['Неделя для Рыб', 'week'], ['Другой знак', 'signs'], ['Расклад таро', 'tarot']] : [['Ты и ' + SN[n], 'pair:' + n], ['Гороскоп для Рыб', 'horo:11'], ['Другой знак', 'signs'], ['Расклад таро', 'tarot']]];
          if (k.indexOf('pair:') === 0) return [[{ t: 'pair', i: n }], [['Другой знак', 'pairPick'], ['Расклад таро', 'tarot'], ['По моей карте', 'day'], ['Магазин', 'shop']]];
          if (k === 'signs') return [[{ t: 'bot', x: 'Конечно! Выбирай знак, про который хочешь узнать.' }, { t: 'signs', mode: 'horo' }], [['Гороскоп для Рыб', 'horo:11'], ['По моей карте', 'day'], ['Расклад таро', 'tarot']]];
          if (k === 'pairPick') return [[{ t: 'bot', x: 'С кем смотрим совместимость? Выбери знак этого человека.' }, { t: 'signs', mode: 'pair' }], [['По моей карте', 'day'], ['Расклад таро', 'tarot']]];
          if (k === 'day') return [[{ t: 'day' }, { t: 'link', x: 'Кстати, 14 ноября у тебя один из самых удачных дней месяца. Отлично подходит для свидания или долгого разговора по душам. Показать все хорошие даты?', btn: 'Показать хорошие даты', to: 'dates' }], [['Неделя для Рыб', 'week'], ['Расклад таро', 'tarot'], ['Совместимость', 'pairPick'], ['Луна сегодня', 'moon']]];
          if (k === 'week') return [[{ t: 'link', x: 'Рыбы, эту неделю ты запомнишь. С самого начала Венера играет за тебя: на тебя смотрят, тебе пишут, а в пятницу может прилететь сюрприз от того, от кого совсем не ждёшь. Так что в пятницу надень что-нибудь красивое.', btn: 'Читать всю неделю', to: 'week' }], [['По моей карте', 'day'], ['Расклад таро', 'tarot'], ['Мои подарки', 'bonus']]];
          if (k === 'moon') return [[{ t: 'link', x: 'Сегодня Луна растёт и идёт через Рак. В такие дни хочется уюта, вкусной еды и своих людей рядом. Хорошо звать гостей, мириться и печь пироги.', btn: 'Открыть лунный календарь', to: 'moon' }], [['По моей карте', 'day'], ['Расклад таро', 'tarot'], ['Другой знак', 'signs']]];
          if (k === 'tarot') return [[{ t: 'bot', x: 'Давай! Подумай о том, что тебя сейчас волнует: о любви, о деньгах или просто о том, что будет дальше. А теперь открывай карты по очереди.' }, { t: 'tarot', open: [] }], [['Другой расклад', 'tarot'], ['По моей карте', 'day'], ['Магазин', 'shop']]];
          if (k === 'shop') return [[{ t: 'bot', x: 'Вот что можно открыть прямо сейчас. Всё, что купишь, останется у тебя навсегда.' }, { t: 'shop' }], [['Мои подарки', 'bonus'], ['Расклад таро', 'tarot'], ['По моей карте', 'day']]];
          if (k === 'love') return [[{ t: 'link', x: 'Михаил, в любви у тебя сейчас очень хороший период. Венера идёт по твоей карте рядом с Луной, поэтому ты особенно притягателен. Ближе к 14 ноября может случиться что-то по-настоящему приятное: свидание, признание или долгожданное сообщение.', btn: 'Показать хорошие даты', to: 'dates' }], [['Совместимость', 'pairPick'], ['Расклад таро', 'tarot'], ['По моей карте', 'day']]];
          if (k === 'bonus') return [[{ t: 'bonus' }], [['Магазин', 'shop'], ['Расклад таро', 'tarot'], ['По моей карте', 'day']]];
          return [[{ t: 'bot', x: 'Ох, хороший вопрос! Такое я пока только учусь разбирать. Но вот что могу рассказать прямо сейчас:' }], CH_DEF];
        };
        const ROUTE = (q0) => { const w = q0.toLowerCase(); if (/таро|расклад|погада/.test(w)) return 'tarot'; if (/совмест|пара|подход|отношен/.test(w)) return 'pairPick'; if (/магаз|купит|plus|плюс|цен|сколько стоит/.test(w)) return 'shop'; if (/бонус|подар/.test(w)) return 'bonus'; if (/любв|любов|свидан|влюб/.test(w)) return 'love'; if (/лун/.test(w)) return 'moon'; if (/недел/.test(w)) return 'week'; if (/по карт|натал|мой день|по моей/.test(w)) return 'day'; const R = ['ов', 'тел', 'близн', 'рак', 'лев|льв', 'дев', 'вес', 'скорп', 'стрел', 'козер', 'водол', 'рыб']; for (let i = 11; i >= 0; i--) if (new RegExp('(^|\\s)(' + R[i] + ')').test(w)) return 'horo:' + i; if (/гороскоп|знак/.test(w)) return 'signs'; return 'other'; };
        const send = (me, k) => { const r = ACT(k); const base = (this.state.chatLog || LOG0).concat(me ? [{ t: 'me', x: me }] : []); clearTimeout(this.chatT); this.setState({ chatLog: base.concat([{ t: 'typing' }]), chatQ: '', chatChips: [] }); this.chatT = setTimeout(() => this.setState({ chatLog: base.concat(r[0]), chatChips: r[1] }), 1100); };
        const OPEN = { dates: { screen: 'today', period: 'dates' }, week: { screen: 'today', period: 'week' }, moon: { screen: 'moon' }, pair: { screen: 'pair' }, plus: { screen: 'plus' }, year: { screen: 'year' }, gift: { screen: 'gift' }, shop: { screen: 'shop' }, today: { screen: 'today', period: 'day' } };
        const CARDS = [['Прошлое', 'Сила', '/canvas-assets/52e627b9a3076cb427c7393a219ed79e.webp', 'Ты долго держался и многое вытянул сам. Это и была настоящая сила.'], ['Сейчас', 'Звезда', '/canvas-assets/351eaedf30c2e77567a932fdbc1f54ae.webp', 'Сейчас время надежды: то, о чём мечтаешь, стало ближе, чем кажется.'], ['Дальше', 'Солнце', '/canvas-assets/2591a74241701862814aca7b9f82e69d.webp', 'Впереди светлая полоса. Радость, тепло и хорошие новости уже в пути.']];
        const log = s.chatLog || LOG0;
        const F = { bot: false, me: false, typing: false, horo: false, day: false, signs: false, tarot: false, pair: false, shop: false, bonus: false, link: false, x: '', title: '', over: '', img: '', img2: '', btn: '', go: () => null, list: [], cards: [], read: false, reading: [], lines: [], pct: '', days: [], items: [] };
        const msgs = log.map((m, idx) => {
          const o = Object.assign({}, F, { [m.t]: true, x: m.x || '' });
          if (m.t === 'horo') Object.assign(o, { img: ILL[m.i], over: 'Сегодня, 11 ноября', title: SN[m.i], x: HT[m.i] });
          if (m.t === 'pair') Object.assign(o, { img: ILL[m.i], img2: ILL[11], title: 'Рыбы и ' + SN[m.i], pct: PCT[m.i] + '%', x: 'Вы отлично дополняете друг друга. Вам вдвоём легко, весело и всегда есть о чём поговорить. В полном разборе покажем, в чём вы на одной волне и из-за чего можете поспорить.', btn: 'Открыть полный разбор', go: go(OPEN.pair) });
          if (m.t === 'day') Object.assign(o, { title: 'Михаил, твой день: 8 из 10', x: 'Утро спокойное, к обеду появится настроение для общения, а вечер лучший момент дня. Луна идёт по твоей зоне любви, так что свидание или долгий разговор пройдут на ура.', lines: [['Утро', 'Можно никуда не спешить'], ['День', 'Легко общаться и знакомиться'], ['Вечер', 'Лучшее время для любви']].map((x) => ({ a: x[0], b: x[1] })), btn: 'Открыть весь день', go: go(OPEN.today) });
          if (m.t === 'link') Object.assign(o, { btn: m.btn, go: go(OPEN[m.to]) });
          if (m.t === 'signs') Object.assign(o, { list: SN.map((nm, k) => ({ name: nm, img: ILL[k], pick: () => send(m.mode === 'pair' ? 'Я и ' + nm : nm, (m.mode === 'pair' ? 'pair:' : 'horo:') + k) })) });
          if (m.t === 'tarot') { const op = m.open || []; Object.assign(o, { cards: CARDS.map((x, j) => ({ label: x[0], name: op.indexOf(j) >= 0 ? x[1] : 'Нажми', tf: op.indexOf(j) >= 0 ? 'rotateY(180deg)' : 'rotateY(0deg)', face: '#1E1458 url(' + x[2] + ') center / cover no-repeat', flip: () => { const lg = (this.state.chatLog || LOG0).slice(); const cur = lg[idx]; if (!cur || (cur.open || []).indexOf(j) >= 0) return; lg[idx] = Object.assign({}, cur, { open: (cur.open || []).concat([j]) }); this.setState({ chatLog: lg }); } })), read: op.length >= 3, reading: CARDS.map((x) => ({ a: x[0] + ': ' + x[1], b: x[3] })), x: 'Расклад очень добрый: трудное позади, а впереди солнце, причём в прямом смысле.' }); }
          if (m.t === 'shop') Object.assign(o, { items: [['NEBO Premium', 'Любые недели, месяцы, расклады и вопросы', fromIntroLabel, STK.star, OPEN.plus], ['Год вперёд', 'Твой личный прогноз на весь 2027 год', px('year_ahead', '299 ₽'), STK.rocket, OPEN.year], ['Premium в подарок', 'Подари другу месяц или целый год', fromPrefix + px('gift_plus_1m', '249 ₽'), STK.gift, OPEN.gift]].map((x) => ({ title: x[0], sub: x[1], price: x[2], img: x[3], go: go(x[4]) })) });
          if (m.t === 'bonus') Object.assign(o, { title: 'Ты с нами 5 дней подряд', x: 'Ещё 2 дня, и тебя ждёт подарок: любой платный разбор на выбор. Подарки не сгорают, их можно копить и дарить друзьям.', days: gift.days, btn: 'Потратить подарок', go: go(OPEN.shop) });
          return o;
        });
        this.navSend = (me, k) => send(me, k); this.navTarot = () => send('Расклад таро', 'tarot');
        const chipsSrc = (s.chatChips || CH_DEF).filter((x) => !nw || x[1] !== 'bonus');
        const chatOn = (nw && NAVH === 'hubChat') || (v === 'navD' && s.chatMode !== false) || (v === 'navE' && NAVH === 'hubChat');
        const full = v === 'navD' || v === 'navW';
        return {
          bonus: !HOME28 && !nw && v !== 'navC' && s.screen !== 'mine', openBonus: () => this.setState({ navHub: 'hubGift', popup: null, chatMode: false }),
          hubOn: !!hk && !chatOn, hub: { title: hk === 'hubMe' ? '' : H[0], hasTitle: hk !== 'hubMe', sub: H[1], search: hk === 'hubAll', me: hk === 'hubMe', gift: hk === 'hubGift', sections, empty: !sections.length, q: s.navQ || '', onQ: (e) => this.setState({ navQ: e.target.value }) },
          gift, meName: 'Михаил', meSub: 'Рыбы, 6 марта 1989', meLetter: 'М',
          chatOn, chatFull: full, chatZ: full ? '13' : '11', chatTop: '78px', barZ: chatOn && !full ? '10' : '12', chatBottom: full ? '122px' : '196px', compB: full ? '16px' : '92px',
          chatBtn: v === 'navD' && s.chatMode === false, openChat: () => this.setState({ chatMode: true, navHub: null, popup: null }), toMenu: () => this.setState({ chatMode: false, navHub: null }),
          msgs, chips: chipsSrc.map((x) => ({ label: x[0], go: () => send(x[0], x[1]) })),
          q: s.chatQ || '', onQ: (e) => this.setState({ chatQ: e.target.value }),
          sendQ: () => { const q0 = String(this.state.chatQ || '').trim(); if (!q0) return; send(q0, ROUTE(q0)); },
          keyQ: (e) => { if (e && e.key === 'Enter') { const q0 = String(this.state.chatQ || '').trim(); if (q0) send(q0, ROUTE(q0)); } },
        };
      })(),
      navY: (() => {
        const v = NAVV;
        const SPI = { avatar: '/canvas-assets/5a52f83a9aa044398acdfa265a29c598.webp', earth: '/canvas-assets/6551fe6a1522973e9e14a2da1fef9a47.webp', gold: '/canvas-assets/ce095ec7d382251209a5472e7e294276.webp', moon: '/canvas-assets/cb6e85ae24b1d072cd05a1a25e775fe3.webp', nebula: '/canvas-assets/4b0bf9002121c3fee5abe2f85a28b810.webp', neptune: '/canvas-assets/b8163a5b100b10e2c65e32c5572c094a.webp', saturn: '/canvas-assets/c734e19e5aca4935ac49c048f15b08ab.webp', teal: '/canvas-assets/246febca377b631d3a86427ea7ed7fdc.webp', venus: '/canvas-assets/980659ab84be95b6e55aa1ae1fa0339a.webp' };
        const off = { wBtn: false, wOn: false, w: { labels: [], chips: [] }, tl: { on: false, items: [] }, doorOn: false, door: { topics: [], chips: [] }, sheetOn: false, sheet: { groups: [] }, nw: false, av: '/canvas-assets/7645b5dbb1ba45e62382209bfcab9dc2.webp', chatName: 'Астролог NEBO', chatSub: 'всегда на связи', menuLabel: 'Меню', chatGift: true, space: true, bg: SPI.gold, neb: SPI.nebula };
        if (!/^nav([WTL]|Q[1-5])$/.test(v)) return off;
        const goX = (st) => { this.navMode = 'tab'; const tarot = st.chatTarot; const st2 = Object.assign({}, st); delete st2.chatTarot; this.setState(Object.assign({ navHub: null, popup: null, wOpen: false, sheet: false }, st2, tarot ? { chatLog: null, chatChips: null } : {})); if (st2.seg === 'matrix') setTimeout(() => this.runMatrix(), 60); if (tarot) setTimeout(() => { const b = this.navTarot; if (b) b(); }, 80); };
        // wheel
        const SEC = [['Сегодня', 'Твой день по личной карте: что будет утром, днём и вечером.', ic.sun, [['Мой день', { screen: 'today', period: 'day' }], ['Луна', { screen: 'moon' }], ['По знаку', { screen: 'signs' }]]], ['Будущее', 'Неделя, месяц и год вперёд. Всё считаем по твоей дате и месту рождения.', ICAL, [['Неделя', { screen: 'today', period: 'week' }], ['Месяц', { screen: 'today', period: 'month' }], ['Хорошие даты', { screen: 'today', period: 'dates' }], ['Год вперёд', { screen: 'year' }]]], ['Моя карта', 'Кто ты по звёздам, простыми словами и с точным расчётом.', ic.wheel, [['Натальная карта', { screen: 'mine', seg: 'natal' }], ['Матрица судьбы', { screen: 'mine', seg: 'matrix' }], ['Числа', { screen: 'mine', seg: 'numbers' }]]], ['Люди', 'Совместимость с любым человеком и карты твоих близких.', ic.people, [['Совместимость', { screen: 'pair' }], ['Мои люди', { screen: 'friends' }]]], ['Для души', 'Погадать, отдохнуть и узнать о себе что-нибудь новое.', ic.headphones, [['Таро', { screen: 'mine', seg: 'tarot' }], ['Руны', { screen: 'mine', seg: 'runes' }], ['Звуки для сна', { screen: 'rest' }], ['Тесты', { screen: 'tests' }]]], ['Астролог', 'Твой личный астролог. Знает твою карту и отвечает сразу.', ic.chat, [['Написать астрологу', { navHub: 'hubChat' }], ['Расклад таро в чате', { navHub: 'hubChat', chatTarot: 1 }]]]];
        const sel = s.wSel || 0, rot = s.wRot || 0;
        const pick = (k) => { if (k === sel) return; let d = ((k - sel) % 6 + 6) % 6; if (d > 3) d -= 6; this.setState({ wSel: k, wRot: rot - d * 60 }); };
        const labels = SEC.map((x, k) => { const A = k * 60 + rot; const on = k === sel; return { name: x[0], icon: x[2], tf: 'translate(-50%, -50%) rotate(' + A + 'deg) translateY(-145px) rotate(' + (-A) + 'deg)', bg: on ? '#0B0D12' : c.paper, fg: on ? '#ffffff' : c.label, sh: on ? '0 10px 24px -10px rgba(11,13,18,.55)' : '0 1px 3px rgba(11,13,18,.10)', pick: () => (on ? goX(SEC[k][3][0][1]) : pick(k)) }; });
        const cur = SEC[sel];
        const w = { labels, title: cur[0], sub: cur[1], chips: cur[3].map((x) => ({ label: x[0], go: () => goX(x[1]) })), open: () => goX(cur[3][0][1]), ringTf: 'rotate(' + rot + 'deg)',
          prev: () => pick((sel + 5) % 6), next: () => pick((sel + 1) % 6), close: () => this.setState({ wOpen: false }), toggle: () => this.setState({ wOpen: !s.wOpen }),
          down: (e) => { this.wx = e.clientX; }, up: (e) => { const dx = e.clientX - (this.wx == null ? e.clientX : this.wx); this.wx = null; if (dx < -30) pick((sel + 1) % 6); else if (dx > 30) pick((sel + 5) % 6); } };
        // timeline
        const TL = [['day', 'Сегодня', 'среда, 21 октября'], ['week', 'Неделя', '19–25 октября'], ['dates', 'Хорошие даты', 'лучшие дни месяца'], ['month', 'Месяц', 'весь октябрь'], ['year', 'Год', 'твой 2027'], ['life', 'Вся жизнь', 'твоя карта']];
        const curP = s.screen === 'today' ? (s.period || 'day') : '';
        const tl = { on: v === 'navT' && s.screen === 'today', items: TL.map((x, k) => { const on = curP === x[0]; const sk = segSky(curP, x[0]); return { label: x[1], sub: x[2], bg: sk.bg, fg: sk.fg, sh: sk.shadow, dot: on ? sk.fg : 'currentColor', go: () => (x[0] === 'year' ? goX({ screen: 'year' }) : x[0] === 'life' ? goX({ screen: 'mine', seg: 'natal' }) : goX({ screen: 'today', period: x[0] })) }; }) };
        // door
        const ask = (txt, key) => { this.setState({ navHub: 'hubChat', sheet: false }); setTimeout(() => { const f = this.navSend; if (f) f(txt, key); }, 60); };
        const door = {
          chips: [['Расскажи подробнее', 'day'], ['А что в любви?', 'love'], ['Вытяни мне карту', 'tarot']].map((x) => ({ label: x[0], go: () => ask(x[0], x[1]) })),
          topics: [[SPI.venus, 'Совместимость пары', 'Почему сегодня вам особенно легко вдвоём', '', { screen: 'pair' }], [SPI.moon, 'Луна растёт в Раке', 'Хороший вечер, чтобы позвать гостей', '', { screen: 'moon' }], [SPI.jupiter, 'Твоя неделя', 'В пятницу может прилететь приятный сюрприз', '', { screen: 'today', period: 'week' }], [SPI.saturn, 'Год вперёд', 'Каким будет твой 2027, месяц за месяцем', '299 ₽', { screen: 'year' }]].map((x) => ({ img: x[0], title: x[1], sub: x[2], price: x[3], hasPrice: !!x[3], go: () => goX(x[4]) })),
          ask: () => this.setState({ navHub: 'hubChat' }), more: () => this.setState({ sheet: true }),
        };
        const GR = [['Прогнозы', [['Неделя', 'Что ждёт тебя на этой неделе', { screen: 'today', period: 'week' }], ['Месяц', 'Ноябрь по твоей карте', { screen: 'today', period: 'month' }], ['Хорошие даты', 'Лучшие дни для свиданий и покупок', { screen: 'today', period: 'dates' }], ['Год вперёд', 'Твой 2027 год по месяцам', { screen: 'year' }], ['По знаку', 'Гороскоп для любого знака', { screen: 'signs' }], ['Луна', 'Лунные календари на каждый день', { screen: 'moon' }]]], ['Про тебя', [['Натальная карта', 'Кто ты по звёздам', { screen: 'mine', seg: 'natal' }], ['Матрица судьбы', 'Твои числа по дате рождения', { screen: 'mine', seg: 'matrix' }], ['Числа', 'Что говорят имя и дата', { screen: 'mine', seg: 'numbers' }]]], ['Для души', [['Таро', 'Задай вопрос и вытяни карты', { screen: 'mine', seg: 'tarot' }], ['Руны', 'Одна руна или целый расклад', { screen: 'mine', seg: 'runes' }], ['Звуки для сна', 'Море, дождь, костёр и тишина', { screen: 'rest' }], ['Тесты', 'Пара минут, и узнаешь о себе новое', { screen: 'tests' }]]], ['Покупки', [['NEBO Premium', 'Всё открыто без ограничений', { screen: 'plus' }], ['Магазин', 'Разборы, расклады и постеры', { screen: 'shop' }], ['Подарить другу', 'Прогноз или разбор в подарок', { screen: 'gift' }]]]];
        const sheet = { groups: GR.map((g) => ({ title: g[0], rows: g[1].map((r) => ({ title: r[0], sub: r[1], go: () => goX(r[2]) })) })), close: () => this.setState({ sheet: false }) };
        return { wBtn: v === 'navW' && showTabs0 && !s.wOpen && !(NAVH === 'hubChat'), wOn: v === 'navW' && !!s.wOpen, w, tl, doorOn: v === 'navL' && NAVH === 'hubDoor', door, sheetOn: v === 'navL' && !!s.sheet, sheet, nw: true, av: SPI.avatar, chatName: 'Личный астролог', chatSub: 'знает твою карту', menuLabel: 'Назад', chatGift: false, space: true, bg: SPI.gold, neb: SPI.nebula };
      })(),
      nbSend: (() => { const B = { bg: '#ffffff', fg: '#0B0D12', sh: 'none', bd: '0', anim: 'none', orb: false }; const V = { gold: { bg: 'linear-gradient(145deg, #FFE27A 0%, #FFC024 100%)', fg: '#2B1D00', sh: '0 8px 22px -8px rgba(255,190,40,.8)' }, mint: { bg: 'linear-gradient(145deg, #8CF7C8 0%, #1FCB8B 100%)', fg: '#00291B', sh: '0 8px 22px -8px rgba(40,210,140,.75)' }, pink: { bg: 'linear-gradient(145deg, #FFA6CF 0%, #FF4D97 100%)', fg: '#FFFFFF', sh: '0 8px 22px -8px rgba(255,80,150,.8)' }, orb: { bg: 'radial-gradient(circle at 50% 58%, rgba(255,240,210,.42) 0%, rgba(120,150,190,.22) 38%, rgba(14,18,32,.75) 72%, rgba(255,255,255,.18) 100%)', fg: '#FFFFFF', bd: '0', anim: 'nbOrb 3.6s ease-in-out infinite', orb: true } }; return Object.assign({}, B, V[this.props.send] || {}); })(),
      navF: (() => {
        const v = NAVF ? NAVV : '';
        if (!v) return { on: false, moreOn: false, reader: { on: false, paras: [] }, posts: [], newPosts: [], oldPosts: [], more: [], topics: [], people: [] };
        const R0 = s.fRead || {};
        const GO = (st) => () => { this.navMode = 'tab'; this.setState(Object.assign({ navHub: null, popup: null, fOpen: null }, st)); if (st.seg === 'matrix') setTimeout(() => this.runMatrix(), 60); };
        const POSTS = [
          ['p1', 'Луна', '08:00', 'Луна в Водолее: почему сегодня тянет на что-то новое', 'Пара слов о том, как астрологи толкуют такие дни.', PL.moon,
            ['Луна проходит один знак зодиака примерно за два с половиной дня. Сейчас она в Водолее, и астрологи давно связывают такие дни с любопытством и желанием сделать что-то по-своему.', 'Поэтому в Водолее часто хочется поменять привычный маршрут, позвать в гости новых знакомых или наконец попробовать то, что давно откладывалось.', 'Это общее толкование, оно одинаковое для всех. А что лунный календарь говорит про стрижки, сад, красоту и дела на ближайшие дни, смотри в календаре.'],
            'Открыть лунный календарь', 'Календарь общий для всех', { screen: 'moon' }],
          ['p2', 'Астрособытия', '12:00', 'Ретроградный Меркурий: что это и почему о нём все говорят', 'Объясняем без страшилок.', PL.mercury,
            ['Несколько раз в год кажется, что Меркурий на небе разворачивается и идёт назад. На самом деле он просто обгоняет Землю, и нам так видно, как из окна поезда, когда трогается соседний состав.', 'Меркурий в астрологии отвечает за разговоры, переписку, дороги и технику. Поэтому в такие недели советуют перечитывать сообщения, проверять билеты и не спешить с крупными покупками.', 'Ничего страшного в этом нет. Это хорошее время, чтобы вернуться к старым делам, доделать начатое и созвониться с теми, кому давно хотелось написать.'],
            'А что это значит для меня?', 'Откроется твоя натальная карта', { screen: 'mine', seg: 'natal' }],
          ['p3', 'Отношения', '16:00', 'Почему мы отвечаем на сообщения в голове, а не в телефоне', 'Ответ уже готов, а отправить почему-то не хочется.', STK.chats,
            ['Знакомо: прочитал сообщение, мысленно ответил, а через день понял, что так ничего и не отправил. Так бывает почти у всех, и чаще всего дело не в лени.', 'Иногда хочется ответить красиво, и мы ждём подходящего настроения. Иногда тема кажется важной, и страшно написать не то. А иногда просто устаёшь от переписки за день.', 'Помогает простое правило: если ответ занимает меньше минуты, отправь его сразу. Короткое «увидел, отвечу вечером» тоже считается и снимает напряжение с обеих сторон.'],
            'Пройти тесты про себя', 'Пара минут, и узнаешь о себе новое', { screen: 'tests' }],
          ['p4', 'Таро', '19:00', 'Карта «Солнце»: почему её так любят', 'Одна из самых светлых карт колоды.', STK.tarot,
            ['В колоде таро 78 карт, и «Солнце» считается одной из самых радостных. На ней обычно рисуют ребёнка на белом коне под ярким солнцем.', 'Её толкуют как карту ясности, тепла и удачного завершения. Если она выпадает в раскладе, обычно это знак, что всё складывается проще, чем казалось.', 'В NEBO можно вытянуть свою карту дня или задать вопрос и разложить несколько карт.'],
            'Вытянуть свою карту', 'Откроется раздел Таро', { screen: 'mine', seg: 'tarot' }],
          ['p5', 'Знаки зодиака', 'вчера', 'Кто первым покупает подарки к Новому году, а кто вспомнит 31 декабря', 'Немного астрологического юмора.', STK.gift,
            ['Козероги, если верить шуткам астрологов, составляют список подарков ещё в октябре. Девы добавляют к нему таблицу с ценами.', 'Стрельцы уверены, что успеют всё в последний день, и, что удивительно, часто успевают. Рыбы покупают подарки весь год, просто потому что увидели что-то милое.', 'Конечно, это шутка, а не прогноз. Но если ты узнал в ней кого-то из знакомых, посмотри, как вы подходите друг другу.'],
            'Посмотреть совместимость', 'Выберешь человека или знак', { screen: 'pair' }],
          ['p6', 'Космос', 'вчера', 'Почему Венеру называют утренней звездой', 'Коротко и без сложных слов.', PL.venus,
            ['Венера бывает самой яркой точкой на небе после Солнца и Луны. Её видно на рассвете или сразу после заката, поэтому её и прозвали утренней и вечерней звездой.', 'Светится она так ярко, потому что её укутывают плотные белые облака, а они хорошо отражают солнечный свет.', 'В астрологии Венера отвечает за любовь, красоту и всё, что приносит удовольствие. В твоей натальной карте она тоже есть.'],
            'Посмотреть мою Венеру', 'Откроется твоя натальная карта', { screen: 'mine', seg: 'natal' }],
        ];
        const mk = (p, k, list) => ({ id: p[0], cat: p[1], time: p[2], title: p[3], lead: p[4], img: p[5], dot: F_NEW.indexOf(p[0]) >= 0 && !R0[p[0]], isNew: F_NEW.indexOf(p[0]) >= 0, border: k ? '1px solid ' + c.sep : '0', open: () => this.setState({ fOpen: p[0], fRead: Object.assign({}, R0, { [p[0]]: true }) }) });
        const posts = POSTS.map((p, k) => mk(p, k));
        const newP = POSTS.filter((p) => F_NEW.indexOf(p[0]) >= 0);
        const oldP = POSTS.filter((p) => F_NEW.indexOf(p[0]) < 0);
        const cur = POSTS.find((p) => p[0] === s.fOpen);
        const sent = (HORO.all.match(/[^.!?]+[.!?]+/g) || [HORO.all]);
        const TOP = [['all', 'Весь день'], ['love', 'Любовь'], ['work', 'Работа'], ['money', 'Деньги'], ['goals', 'Цели']];
        const tk = s.fTop || 'all';
        const unreadLabel = fUnread === 0 ? 'всё прочитано' : (fUnread === 1 ? '1 новая' : fUnread + ' новых');
        const MORE = [
          ['По твоей карте', 'Считаем по твоей дате, времени и месту рождения', [['Личный гороскоп', 'На неделю и месяц', ic.sun, { screen: 'today', period: 'week' }], ['Год вперёд', 'Твой 2027 год по месяцам', ic.clock, { screen: 'year' }], ['Натальная карта', 'Кто ты по звёздам', ic.wheel, { screen: 'mine', seg: 'natal' }], ['Матрица судьбы', 'Твои числа по дате рождения', ic.star, { screen: 'mine', seg: 'matrix' }], ['Нумерология', 'Что говорят твои имя и дата', ic.sparkle, { screen: 'mine', seg: 'numbers' }]]],
          ['По знаку и Луне', 'Одинаково для всех людей с этим знаком', [['Гороскоп по знаку', 'Для Рыб, Львов и всех других знаков', ic.globe, { screen: 'signs' }], ['Лунные календари', 'Стрижки, сад, красота, дела', ic.moon, { screen: 'moon' }]]],
          ['Гадания', 'Ответ на твой вопрос', [['Таро', 'Карта дня и расклады', ic.sparkle, { screen: 'mine', seg: 'tarot' }], ['Руны', 'Руна дня и расклады', ic.star, { screen: 'mine', seg: 'runes' }]]],
          ['Для души', 'Отдохнуть и узнать себя', [['Звуки и сказки', 'Море, дождь, сказки на ночь', ic.headphones, { screen: 'rest' }], ['Тесты', 'Пара минут, и узнаешь о себе новое', ic.check, { screen: 'tests' }]]],
          ['Покупки и профиль', 'Подписка, подарки, настройки', [['NEBO Premium', 'Всё открыто без ограничений', ic.star, { screen: 'plus' }], ['Магазин', 'Разборы, расклады и постеры', ic.bag, { screen: 'shop' }], ['Подарить другу', 'Прогноз или разбор в подарок', ic.gift, { screen: 'gift' }], ['Профиль и настройки', 'Данные рождения и уведомления', ic.person, { screen: 'profile' }]]],
        ];
        return {
          on: NAVH === 'hubFeed' || (NEXT && NAVH === 'hubNHome'), v1: v === 'navF1', v2: v === 'navF2', v3: v === 'navF3', moreOn: NAVH === 'hubMore',
          date: t.dateLine, title: t.dayTitle, cond: t.condition, basis: horo.basis,
          short: sent.slice(0, 2).join(' '), full: HORO.all, exp: !!s.fExp, notExp: !s.fExp, toggle: () => this.setState({ fExp: !s.fExp }), expLabel: s.fExp ? 'Свернуть' : 'Читать весь прогноз',
          topics: TOP.map(([k0, l0]) => ({ label: l0, on: tk === k0, bg: tk === k0 ? '#FFFFFF' : 'rgba(255,255,255,.12)', fg: tk === k0 ? '#0B0D12' : '#FFFFFF', pick: () => this.setState({ fTop: k0 }) })),
          topText: tk === 'all' ? HORO.all : HORO[tk],
          unread: fUnread, hasUnread: fUnread > 0, unreadLabel,
          posts, newPosts: newP.map((p, k) => mk(p, k)), oldPosts: oldP.map((p, k) => mk(p, k)),
          showOld: !!s.fOld, noOld: !s.fOld, toggleOld: () => this.setState({ fOld: !s.fOld }),
          people: FR.slice(0, 3).map((f) => ({ letter: f.name[0], name: f.name, sign: f.sign, bg: f.bg, day: f.day, open: GO({ screen: 'friends' }) })), toPeople: GO({ screen: 'friends' }),
          toMoon: GO({ screen: 'moon' }), toRetro: () => this.setState({ popup: 'retroNow' }),
          toWeek: GO({ screen: 'today', period: 'week' }), toMonth: GO({ screen: 'today', period: 'month' }), toYear: GO({ screen: 'year' }), toNatal: GO({ screen: 'mine', seg: 'natal' }),
          profile: GO({ screen: 'profile' }), ava: ava.img, avaBg: ava.bg,
          more: MORE.map((g) => ({ title: g[0], sub: g[1], rows: g[2].map((r, k) => ({ title: r[0], sub: r[1], icon: r[2], border: k ? '1px solid ' + c.sep : '0', go: GO(r[3]) })) })),
          reader: cur ? { on: true, cat: cur[1], time: cur[2], title: cur[3], img: cur[5], paras: cur[6].map((x) => ({ x })), link: cur[7], linkSub: cur[8], go: GO(cur[9]), close: () => this.setState({ fOpen: null }) } : { on: false, paras: [] },
        };
      })(),
      tabCols, navOff: HOME28 || !NAVV || NAVV === 'navW' || NAVV === 'navL',
      pop, closePop: () => this.setState({ popup: null }),
      mx: ((this.props.vr || '').indexOf('mx') === 0 || (h28MineDetail && s.seg==='matrix' && isMe))
        ? (REAL
          ? Object.assign({}, mx, {
              nodes: mx.nodes.map((n0, i0) => (i0 === ms - 1 && ms < 6 ? Object.assign({}, n0, { sh: '0 0 0 7px rgba(91,108,224,.25)', tf: 'scale(1.18)' }) : n0)),
            })
          : Object.assign({}, mx, { sections: mx.sections.map((x0) => Object.assign({}, x0, { detail: ({ 'Характер': 'Тебе нужно время, чтобы всё обдумать, зато потом ты видишь то, что другие пропускают. Люди это чувствуют и приходят к тебе за советом.', 'Предназначение': 'Тебе хорошо там, где можно помогать другим разобраться в себе. Чем больше ты этим делишься, тем счастливее становишься.', 'Таланты': 'Ты легко подмечаешь детали и умеешь просто объяснить сложное. Многие мечтают о таком таланте, а тебе он достался просто так.', 'Деньги': 'Деньги приходят к тебе через людей и хорошие отношения. Когда занимаешься любимым, они находятся сами.', 'Любовь': 'Тебе нужен человек, с которым можно и помолчать, и посмеяться. Красивых слов мало, важно чувствовать, что тебя правда понимают.', 'Что тянется из прошлого': 'Привычка всё тащить на себе. Попробуй чаще просить о помощи: близкие только обрадуются.', 'Род': 'От семьи тебе достались сила характера и хорошее упрямство, которое не раз ещё пригодится.', 'Ресурсы': 'Силы тебе возвращают прогулки, вкусная еда и время наедине с собой.', 'Годы жизни': 'Сейчас у тебя хороший период, чтобы попробовать новое и поверить в себя.' })[x0.title] || 'Здесь всё про тебя, написанное простыми словами.', isOpen: s.mxOpen === x0.title, open: () => this.setState({ mxOpen: s.mxOpen === x0.title ? '' : x0.title }), locked: false, open2: true })), nodes: mx.nodes.map((n0, i0) => (i0 === ms - 1 && ms < 6 ? Object.assign({}, n0, { sh: '0 0 0 7px rgba(91,108,224,.25)', tf: 'scale(1.18)' }) : n0)), stepOver: [['Как считается матрица','Матрица судьбы считается по дате рождения. Твоя дата: 6 марта 1989.'],['День рождения','День рождения у тебя 6-го числа, поэтому первое число в матрице 6.'],['Месяц','Март это третий месяц в году, поэтому второе число 3.'],['Год','Если сложить все цифры года рождения, получится 27. А 2 + 7 это 9. Вот и третье число.'],['Число опоры','Теперь складываем всё, что получилось: 6 + 3 + 9 = 18. Это так называемое число опоры.'],['Твоё главное число','Складываем все четыре числа: получается 36, а 3 + 6 это 9. Это центр матрицы, самое главное про твой характер.'],['Это твоя матрица','Хочешь посмотреть, как мы её считали? Двигай ползунок назад. А ниже можно открыть любой раздел и почитать про себя.']][Math.min(ms, 6)][0], stepText: [['Как считается матрица','Матрица судьбы считается по дате рождения. Твоя дата: 6 марта 1989.'],['День рождения','День рождения у тебя 6-го числа, поэтому первое число в матрице 6.'],['Месяц','Март это третий месяц в году, поэтому второе число 3.'],['Год','Если сложить все цифры года рождения, получится 27. А 2 + 7 это 9. Вот и третье число.'],['Число опоры','Теперь складываем всё, что получилось: 6 + 3 + 9 = 18. Это так называемое число опоры.'],['Твоё главное число','Складываем все четыре числа: получается 36, а 3 + 6 это 9. Это центр матрицы, самое главное про твой характер.'],['Это твоя матрица','Хочешь посмотреть, как мы её считали? Двигай ползунок назад. А ниже можно открыть любой раздел и почитать про себя.']][Math.min(ms, 6)][1] }))
        : mx,
      tv: (this.props.vr || '').indexOf('mood') === 0 ? Object.assign({}, tv, { b: false, c: false, moodChart: false }) : tv,
      coach, coachNext: () => { if (s.coach < stepsC.length - 1) { this.setState({ coach: s.coach + 1 }); return; } this.setState({ coach: -1 }); if (s.tour && CS === 'today') { clearTimeout(this.askT); this.askT = setTimeout(() => this.setState({ popup: 'notify' }), 700); } }, coachSkip: () => this.setState({ coach: -1 }),
      toast: (() => {
        const txt = String(s.toast || '');
        const isErr = /не получилось|ошибк|введи|укажи|поставь галочк|соглас|пуст|заполн|не удалось|напиши|проверь|отметь|закончил|лимит|неверн|попробуй ещё|формат/i.test(txt);
        const anim = (s.toastTick || 0) % 2 === 1 ? 'nbToastInA .24s cubic-bezier(.22,1,.36,1) both' : 'nbToastInB .24s cubic-bezier(.22,1,.36,1) both';
        return { on: !!s.toast, text: txt, icon: isErr ? ic.xmark : ic.check, iconFg: isErr ? '#E5484D' : c.green, anim };
      })(),
    };
    const askPackLine = isPlayIntl
      ? localText('3 вопроса за ' + px('questions_3', '49 ₽') + ' или до 5 в день в NEBO Premium', '3 questions for ' + px('questions_3', '49 ₽') + ' or up to 5/day in NEBO Premium', '3 preguntas por ' + px('questions_3', '49 ₽') + ' o hasta 5 al día en NEBO Premium')
      : '3 вопроса за 49 ₽ или до 5 в день в NEBO Premium';
    __vals.askNote = REAL ? (REAL.account === 'plus' ? 'До 5 новых вопросов в день · NEBO Premium' : (REAL.questionCredits ? 'Осталось купленных вопросов: ' + REAL.questionCredits : askPackLine)) : (plusOn ? 'До 5 новых вопросов в день · NEBO Premium' : askPackLine);
    if (REAL) {
      __vals.todayPeople = false;
      __vals.todayAvatars = [];
      __vals.qd = Object.assign({}, __vals.qd, { show: false });
      __vals.pvdHasToday = false;
      __vals.moodShow = !!REAL_MOOD;
      __vals.moodText = REAL_MOOD ? REAL_MOOD.text : '';
      if (REAL_MOOD) {
        const fi0 = REAL_MOOD.nowFace;
        __vals.tv = Object.assign({}, __vals.tv, { now: __vals.tv.faces[fi0] });
        __vals.mood = Object.assign({}, __vals.mood, { notes: [], sum: REAL_MOOD.text });
      }
      if (__vals.chip && !__vals.chip.isGuest) {
        __vals.chip = Object.assign({}, __vals.chip, {
          letter: ME_NAME[0],
          name: ME_NAME,
          fullName: ME_NAME,
          statusLong: acc === 'plus' ? (REAL.plusUntil ? 'Premium до ' + REAL.plusUntil : 'Premium') : __vals.chip.statusLong,
        });
      }
    } else {
      __vals.pvdHasToday = true;
      __vals.moodShow = !this.props.localCalendar;
      __vals.moodText = 'Утром легко вспылить, к вечеру станет спокойнее';
    }
    const chOpen = s.chOpen || null;
    const chParasRaw = chOpen && Array.isArray(chOpen.paras) && chOpen.paras.length
      ? chOpen.paras
      : [who.ch1.p1, who.ch1.p2].filter(Boolean);
    const chTailRaw = chOpen && Array.isArray(chOpen.tail)
      ? chOpen.tail
      : (!chOpen && who.ch1 && who.ch1.p3 ? [who.ch1.p3] : []);
    const chWhyText = chOpen ? (chOpen.why || '') : ((who.ch1 && who.ch1.why) || '');
    const chIdx = chOpen && typeof chOpen.idx === 'number' && (!chOpen.mode || chOpen.mode === s.story) ? chOpen.idx : -1;
    const prevChapter = chIdx > 0 ? chapters[chIdx - 1] : null;
    const nextChapter = chIdx >= 0 && chIdx + 1 < chapters.length ? chapters[chIdx + 1] : null;
    __vals.chapterPage = {
      over: chOpen ? (chOpen.over || chOpen.sub || 'Разбор карты') : 'Глава 1 из 6 · 2 мин',
      title: chOpen ? chOpen.title : (who.ch1.title === 'Какой ты на самом деле' ? 'Главное о тебе' : who.ch1.title),
      paras: chParasRaw.map((text) => ({ text: String(text) })),
      hasWhy: !!chWhyText,
      why: chWhyText,
      tail: chTailRaw.map((text) => ({ text: String(text) })),
      hasNav: !!(prevChapter || nextChapter),
      hasPrev: !!prevChapter,
      prevTitle: prevChapter ? prevChapter.title : '',
      openPrev: prevChapter ? prevChapter.open : () => {},
      hasNext: !!nextChapter,
      nextTitle: nextChapter ? nextChapter.title : '',
      nextLocked: !!(nextChapter && nextChapter.locked),
      openNext: nextChapter ? nextChapter.open : () => {},
    };
    if (REAL) {
      const R0 = REAL.retro || {};
      const signGen = REAL.signIdx >= 0 ? SIGNS_GEN_REAL[REAL.signIdx] : '';
      const fixText = (v0) => {
        if (typeof v0 !== 'string') return v0;
        if (v0.indexOf('октября') < 0 && v0.indexOf('13 ноября') < 0 && v0.indexOf('Для Рыб') < 0 && v0.indexOf('через 3 дня') < 0) return v0;
        return v0
          .replace('С 24 октября по 13 ноября', 'С ' + (R0.from || '') + ' по ' + (R0.to || ''))
          .replace(/до 13 ноября/g, 'до ' + (R0.to || ''))
          .replace('Для Рыб', signGen ? 'Для ' + signGen : 'Для тебя')
          .replace('через 3 дня', 'скоро')
          .replace(/21 октября/g, REAL.dayShort || '')
          .replace('С 24 октября на три недели', 'На три недели');
      };
      const fixDeep = (v0) => {
        if (typeof v0 === 'string') return fixText(v0);
        if (Array.isArray(v0)) {
          let changed = false;
          const out = new Array(v0.length);
          for (let i0 = 0; i0 < v0.length; i0++) {
            const next = fixDeep(v0[i0]);
            if (next !== v0[i0]) changed = true;
            out[i0] = next;
          }
          return changed ? out : v0;
        }
        if (v0 && typeof v0 === 'object' && Object.getPrototypeOf(v0) === Object.prototype) {
          let changed = false;
          const keys = Object.keys(v0);
          const out = {};
          for (let i0 = 0; i0 < keys.length; i0++) {
            const k0 = keys[i0];
            const prev = v0[k0];
            const next = fixDeep(prev);
            if (next !== prev) changed = true;
            out[k0] = next;
          }
          return changed ? out : v0;
        }
        return v0;
      };
      if (__vals.pop) __vals.pop = fixDeep(__vals.pop);
      ['numx', 'promos', 'topic'].forEach((k0) => { if (__vals[k0]) __vals[k0] = fixDeep(__vals[k0]); });
      if ((s.popup === 'why' || s.popup === 'hours') && __vals.pop) {
        const W0 = (REAL.today && REAL.today.why) || [];
        __vals.pop = Object.assign({}, __vals.pop, { title: t.dayTitle, steps: (W0.length ? W0 : [['На небе', t.condition || 'Луна идёт своим путём.'], ['Для тебя', 'Подробное объяснение появится вместе с прогнозом на сегодня.']]).map((x0, i0) => ({ n: i0 + 1, label: x0[0], text: x0[1], bg: ((__vals.pop.steps || [])[i0] || {}).bg })) });
      }
      __vals.retroShow = !!R0.active;
      __vals.retroOver = R0.to ? 'Идёт сейчас · до ' + R0.to : '';
      __vals.retroWhere = signGen ? 'Что он значит для тебя и для ' + signGen : 'Что он значит для тебя';
    } else {
      __vals.retroShow = true;
      __vals.retroOver = 'Идёт сейчас · до 13 ноября';
      __vals.retroWhere = 'Что он значит для тебя и для Рыб';
    }
    if (REAL && !signMode && !namesMode && scr === 'pairResult') {
      const toneOf = { good: [c.greenSoft, c.green], hard: ['rgba(234,88,12,.16)', '#C2410C'] };
      const dowRu = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
      const pairNote = realPair && realPair.status === 'error' ? 'Сейчас не получилось посчитать. Попробуй ещё раз чуть позже.' : '';
      if (realPairReady) {
        const q2 = realPairReady.questions;
        const best = q2.slice().sort((x0, y0) => (y0.score || 0) - (x0.score || 0));
        const scoredQ = q2.filter((q0) => typeof q0.score === 'number');
        const realAvg = scoredQ.length ? Math.round(scoredQ.reduce((sum0, q0) => sum0 + q0.score, 0) / scoredQ.length) : crIdx;
        const realNeedle = gPt(gPos(realAvg), 68);
        const rawExtras = Array.isArray(realPairReady.lockedExtras) ? realPairReady.lockedExtras : [];
        __vals.cres = Object.assign({}, __vals.cres, {
          free: !fullOpen, full: fullOpen, why: [], influence: [], calc: [],
          kicker: __vals.cres.kicker.split(' · ')[0],
          index: String(realAvg),
          headline: gHead(realAvg),
          g: Object.assign({}, __vals.cres.g, { nx: realNeedle[0].toFixed(2), ny: realNeedle[1].toFixed(2) }),
          strongLine: best.length > 1 ? 'Сильнее всего: ' + best[0].short + '. Труднее всего: ' + best[best.length - 1].short + '.' : '',
          rows: q2.map((q0, i0) => { const a0 = ansOf(q0.score === null ? 50 : q0.score); return { q: q0.question, tag: q0.answerLabel, tagFg: a0[1], tagBg: a0[2], bar: a0[3], w: (q0.score === null ? 50 : q0.score) + '%', hasText: !q0.locked && !!q0.explanation, text: q0.explanation || '', locked: q0.locked, border: i0 ? '1px solid ' + c.sep : '0' }; }),
          extras: rawExtras.map((ex0, i0) => ({ t: typeof ex0 === 'string' ? ex0 : (ex0 && ex0.t ? ex0.t : ''), border: i0 ? '1px solid ' + c.sep : '0' })).filter((ex0) => ex0.t),
          talk: (realPairReady.talkDays || []).slice(0, 7).map((d0) => { const dt = new Date(d0.date + 'T12:00:00'); const t0 = toneOf[d0.tone]; return { dow: dowRu[dt.getDay()], d: String(dt.getDate()), bg: t0 ? t0[0] : c.paper, fg: t0 ? t0[1] : c.label, dot: t0 ? t0[1] : c.label3 }; }),
          note: (realPairReady.limitations || []).join(' ') || 'Посчитано по двум картам.',
        });
      } else {
        __vals.cres = Object.assign({}, __vals.cres, { free: true, full: false, why: [], influence: [], calc: [], rows: [], extras: [], talk: [], strongLine: '', index: '', note: pairNote, headline: pairNote ? 'Не получилось посчитать' : 'Считаем вашу пару' });
      }
    }
    const activeRealDayCard = (REAL && REAL.dayCard)
      ? ((Array.isArray(REAL.dayCard.choices) && REAL.dayCard.choices[pickedIdx]) || REAL.dayCard)
      : null;
    if (ORACLE) {
      if (this.realTarot && !this.resolvedTarotSpread) __vals.tarot = Object.assign({}, __vals.tarot, { reading: this.realTarot.reading.map((x0, i0) => ({ label: x0[0], name: x0[1], text: x0[2], border: i0 ? '1px solid ' + c.sep : '0' })), meaning: this.realTarot.meaning, advice: this.realTarot.advice });
      if (this.realRunes && !this.resolvedRuneSpread) __vals.runes = Object.assign({}, __vals.runes, { cast: this.realRunes.cast.map((x0, i0) => Object.assign(stoneOf(x0[1]), { label: x0[0], reading: x0[2], delay: (0.2 + i0 * 0.5).toFixed(2) + 's', rot: ['-6deg', '4deg', '-3deg'][i0], border: i0 ? '1px solid ' + c.sep : '0' })), meaning: this.realRunes.meaning, advice: this.realRunes.advice });
    }
    if (activeRealDayCard) {
      const realCardSlug = activeRealDayCard.slug || (activeRealDayCard.img && String(activeRealDayCard.img).match(/\/([a-z0-9-]+)\.webp$/i)?.[1]) || pickedCard.slug;
      const realCardTheme = getTarotDayTheme(realCardSlug, L);
      Object.assign(t, { cardName: activeRealDayCard.name, cardKeyword: activeRealDayCard.keyword || '', cardMeaning: activeRealDayCard.meaning, cardAdvice: activeRealDayCard.advice || '' });
      __vals.t = t;
      __vals.card = Object.assign({}, __vals.card, {
        title: cs === 0 ? t.cardPick : activeRealDayCard.name,
        themeLabel: realCardTheme.label,
        themeBg: realCardTheme.bg,
        themeBorder: realCardTheme.border,
        themeFg: realCardTheme.fg,
        themeDot: realCardTheme.dot,
        themeCardBg: realCardTheme.cardBg,
        themeCardBorder: realCardTheme.cardBorder,
      });
    }
    __vals.tarotCards = (this.resolvedTarotSpread && this.resolvedTarotSpread.cards) || (this.realTarot && this.realTarot.cards) || [{"name": "Сила", "img": "/canvas-assets/52e627b9a3076cb427c7393a219ed79e.webp"}, {"name": "Звезда", "img": "/canvas-assets/351eaedf30c2e77567a932fdbc1f54ae.webp"}, {"name": "Колесо Фортуны", "img": "/canvas-assets/5d1d4fb9b306fb38b70aa8c98c13082c.webp"}];
    __vals.hasExample = !REAL; __vals.hasSave = !REAL;
    if (REAL) t.runeTileSub = runePickedToday ? (dayRuneS.name + ' · ' + String(dayRuneS.kw).toLowerCase()) : localText('Выбери 1 из 3 камней', 'Choose 1 of 3 stones', 'Elige 1 de 3 piedras');
    __vals.dayCardImg = (activeRealDayCard && activeRealDayCard.img) || dayFace;
    __vals.dayCardAlt = (activeRealDayCard && activeRealDayCard.name) || t.cardName;
    if (activeRealDayCard) {
      __vals.tdc = Object.assign({}, __vals.tdc, { name: activeRealDayCard.short, sub: s.cardDone ? activeRealDayCard.keyword : 'Открой карту дня сейчас!', img: activeRealDayCard.img || __vals.tdc.img });
    }
    __vals.friendsBadge = REAL ? ((REAL.friends || []).reduce((n0, f0) => n0 + (f0.unread || 0), 0)) : 0;
    __vals.hasFriendsBadge = __vals.friendsBadge > 0;
    this.shareTexts = {
      tarot: this.resolvedTarotSpread ? this.resolvedTarotSpread.reading.map((x0) => x0[0] + ': ' + x0[1]).join('. ') : (this.realTarot ? this.realTarot.reading.map((x0) => x0[0] + ': ' + x0[1]).join('. ') : ''),
      runes: this.resolvedRuneSpread ? this.resolvedRuneSpread.meaning : (this.realRunes ? this.realRunes.meaning : ''),
      sign: (__vals.signPer && __vals.signPer.text) || '',
      day: t.dayTitle,
      test: '',
      card: activeRealDayCard ? 'Моя карта дня: ' + activeRealDayCard.name + '. ' + activeRealDayCard.meaning : '',
    };
    if (this.props.askState) {
      const A0 = this.props.askState();
      __vals.ask = Object.assign({}, __vals.ask, {
        q: A0.question || '', hasQ: !!A0.question, typing: !!A0.sending, done: !A0.sending && !!(A0.answer || A0.error),
        parts: A0.answer ? [{ label: 'Ответ', text: A0.answer }] : (A0.error ? [{ label: 'Не получилось', text: A0.error }] : []),
        chips: who.askChips.map((q0) => ({ label: q0, pick: () => this.props.askQuestion(q0) })),
        left: A0.remaining === null ? '' : 'Осталось вопросов на сегодня: ' + A0.remaining, out: false,
        input: (e) => { this.askDraft = e.target.value; },
        more: () => { const v0 = String(this.askDraft || '').trim(); if (v0) { this.askDraft = ''; this.props.askQuestion(v0); this.forceUpdate(); } },
      });
    } else __vals.ask = Object.assign({}, __vals.ask, { hasQ: true });
    __vals.periodText = PERIOD ? PERIOD.text : { weekRange: liveWeekRange, weekTitle: 'Твой гороскоп на неделю', weekText: 'В середине недели тебе особенно легко увлечь других тем, что ты придумал.', monthTitle: MNOM[curMonNum - 1] + ' ' + curMonthSlice.year, weekLock: liveWeekLock, remind: 'Напомнить ' + mskTodayD + ' ' + MGEN[curMonNum - 1] };
    if (PERIOD) {
      __vals.moodW = Object.assign({}, __vals.moodW, { sum: PERIOD.text.weekMood });
      __vals.moodM = Object.assign({}, __vals.moodM, { sum: PERIOD.text.monthMood });
      if (s.popup === 'calDay' && __vals.pop) {
        const D0 = PERIOD.days[s.calPick] || null;
        if (D0) __vals.pop = Object.assign({}, __vals.pop, { hasOver: true, over: D0.date, title: D0.title, textFs: '15.5px', textFg: c.label, hasText: true, text: D0.text, hasSteps: false, hasBullets: false });
      }
    }
    if (REAL && __vals.pop) {
      if (__vals.pop.buttons) __vals.pop = Object.assign({}, __vals.pop, { buttons: __vals.pop.buttons.filter((b0) => !/^Напомнить/.test(String(b0.label || ''))) });
      if (s.popup === 'proof' && this.props.proofFor) {
        const P0 = this.props.proofFor(s.chartOf || 'me');
        const close0 = () => this.setState({ popup: null });
        __vals.pop = Object.assign({}, __vals.pop, {
          rows: (P0 ? P0.rows : []).map((r0, i0) => ({ k: r0[0], v: r0[1], border: i0 ? '1px solid ' + c.sep : '0' })),
          buttons: (__vals.pop.buttons || []).map((b0, i0) => Object.assign({}, b0, { go: i0 === 0 ? () => this.props.proofCopy(P0 ? P0.text : '', this) : i0 === 1 ? () => { close0(); this.props.proofOpen(); } : close0 })),
        });
      }
      if (/^buy(Natal|Pair|Person|Year|Season)$/.test(String(s.popup))) {
        __vals.pop = Object.assign({}, __vals.pop, { hasExample: false, title: s.popup === 'buyNatal' ? 'Открой весь рассказ о себе' : __vals.pop.title });
      }
      if (s.popup === 'poster') {
        // Poster popup already builds live 4-style preview, wall toggle and clean buttons above.
      }
      if (s.popup === 'deletePerson') {
        const B0 = __vals.pop.buttons;
        __vals.pop = Object.assign({}, __vals.pop, {
          title: 'Удалить карту: ' + (s.deleteName || '') + '?', text: 'Карта и разбор этого человека пропадут из «Моих карт».',
          buttons: [Object.assign({}, B0[0], { [Object.keys(B0[0]).find((k0) => typeof B0[0][k0] === 'function')]: () => { if (this.props.chartDelete) this.props.chartDelete(s.deleteKey, this); } }), B0[1]],
        });
      }
      if (s.popup === 'natalData') {
        const P0 = __vals.pop.buttons[0];
        __vals.pop = Object.assign({}, __vals.pop, {
          title: 'Дата, время, город', hasFields: false,
          text: (REAL.birthFull || REAL.birthShort || '') + '. Эти данные сохранены в твоём профиле, по ним посчитана твоя карта.',
          buttons: [Object.assign({}, P0, { label: 'Понятно', [Object.keys(P0).find((k0) => typeof P0[k0] === 'function')]: () => this.setState({ popup: null }) })],
        });
      }
    }
    __vals.hasRemind = !REAL;
    __vals.shareDayCard = () => this.setState({ popup: 'share', shareFrom: 'card' });
    __vals.askBoxShow = !(REAL && who.other);
    if (REAL) __vals.whoList = (__vals.whoList || []).map((w0, i0) => Object.assign({}, w0, { isMain: i0 === 0, notMain: false }));
    if (REAL && s.card === 2 && !s.cardDone) { try { window.localStorage.setItem('nebo.canvas.dayCardOpen', new Date().toDateString()); } catch (e0) { /* opens again next time */ } }
    if (this.props.ambient && scr === 'player') {
      const AM = this.props.ambient;
      __vals.player = Object.assign({}, __vals.player, {
        sub: String(__vals.player.sub || '').split(' · ')[0], cur: fmtClock(elapsedSec), total: s.sleepT ? 'выключится через ' + s.sleepT + ' мин' : 'до утра', pct: (s.sleepT ? playerPct : 100) + '%',
        toggle: () => { if (s.playing) AM.pause(); else AM.resume(); this.setState({ playing: !s.playing }); },
        timers: __vals.player.timers.map((t0, i0) => Object.assign({}, t0, { pick: () => { const v0 = [10, 20, 30, 0][i0]; AM.timer(v0 || null); this.setState({ sleepT: v0 }); } })),
      });
    }
    if (REAL) {
      __vals.story = Object.assign({}, __vals.story, { listen: false, read: true, modes: [] });
      const F0 = REAL.friendCode || '';
      const FR_EMPTY = !(REAL.friends && REAL.friends.length);
      __vals.fr = Object.assign({}, __vals.fr, {
        myCode: F0, myLink: REAL.friendLink || '', contacts: [], channels: [],
        hasFriends: !FR_EMPTY, noFriends: FR_EMPTY,
        copy: () => { if (this.props.copyText) this.props.copyText(REAL.friendLink || F0, this); },
        copyCode: () => { if (this.props.copyText) this.props.copyText(F0, this); },
        codeInput: (e) => { this.friendCodeDraft = e.target.value; },
        addByCode: () => { if (this.props.friendAdd) this.props.friendAdd(String(this.friendCodeDraft || ''), this); },
      });
      const AD0 = this.addDraft || (this.addDraft = {});
      const onlyDigits = (v0, n0) => String(v0 || '').replace(/\D/g, '').slice(0, n0);
      __vals.addChart = Object.assign({}, __vals.addChart, {
        sex: [], save: false, cta: s.addBusy ? 'Считаю карту…' : 'Прочитать карту',
        close: () => { this.addDraft = {}; this.setState({ popup: null }); },
        name: (e) => { AD0.name = e.target.value; },
        place: (e) => { AD0.place = e.target.value; },
        date: (e) => { const d0 = onlyDigits(e.target.value, 8); e.target.value = [d0.slice(0, 2), d0.slice(2, 4), d0.slice(4)].filter(Boolean).join('.'); AD0.date = e.target.value; },
        time: (e) => { const d0 = onlyDigits(e.target.value, 4); e.target.value = [d0.slice(0, 2), d0.slice(2)].filter(Boolean).join(':'); AD0.time = e.target.value; },
        open: () => { if (!s.addBusy && this.props.chartAdd) this.props.chartAdd(AD0, this); },
      });
      __vals.charts = Object.assign({}, __vals.charts, {
        rows: __vals.charts.rows.map((r0, i0) => (i0 === 0 ? r0 : Object.assign({}, r0, { canDelete: true, remove: () => this.setState({ popup: 'deletePerson', deleteKey: (REAL_PEOPLE[i0 - 1] || {}).key, deleteName: r0.name }) }))),
      });
      if (plusOn && __vals.shelves) {
        const unPlus = (v0) => String(v0).replace(/ · Plus$/u, '');
        __vals.shelves = __vals.shelves.map((sh0) => Object.assign({}, sh0, { items: sh0.items.map((it0) => Object.assign({}, it0, { sub: unPlus(it0.sub) })) }));
      }
    } else {
      __vals.fr = Object.assign({}, __vals.fr, { myCode: 'NEBO-4821', myLink: 'nebo.app/f/mikhail', hasFriends: FR.length > 0, noFriends: FR.length === 0, codeInput: () => null });
    }
    if (this.props.access) {
      const A = this.props.access;
      const D0 = this.accessDraft || (this.accessDraft = {});
      const mode = s.authMode || 'login';
      const field = (k0) => (e) => { D0[k0] = e.target.value; };
      __vals.auth = Object.assign({}, __vals.auth, {
        ya: () => A.provider('yandex', this), vk: () => A.provider('vk', this),
        mail: () => this.setState({ screen: 'email', authMode: 'login' }),
        guest: () => A.guest(this),
      });
      const MODE = {
        login: ['Вход по почте', 'Введи почту и пароль от аккаунта NEBO.', 'Войти', true, true, false, false],
        register: ['Новый аккаунт', 'Придумай пароль. На почту придёт код, чтобы подтвердить её.', 'Получить код', true, true, true, false],
        forgot: ['Забыл пароль', 'Напиши почту, и мы пришлём код для нового пароля.', 'Прислать код', true, false, false, false],
        reset: ['Новый пароль', 'Код уже на почте. Введи его и придумай новый пароль.', 'Сохранить и войти', false, true, true, true],
      }[mode];
      __vals.t = Object.assign({}, __vals.t, { mailTitle: MODE[0], mailSub: MODE[1], mailCta: s.authBusy ? 'Секунду…' : MODE[2], mailNote: '', codeTitle: 'Введи код из письма' });
      __vals.mail = Object.assign({}, __vals.mail, {
        showMail: MODE[3], showPass: MODE[4], showConfirm: MODE[5], showCode: MODE[6], showImg: mode === 'forgot',
        mailIn: field('email'), passIn: field('password'), confirmIn: field('confirm'), codeIn: field('code'),
        send: () => { if (!s.authBusy) A.submit(mode, D0, this); },
        back: () => mode === 'login' && A.cancel ? A.cancel() : this.setState(mode === 'login' ? { screen: 'auth' } : { authMode: 'login' }),
        links: (mode === 'login' ? [['Забыл пароль', 'forgot'], ['Нет аккаунта? Создать', 'register']] : mode === 'register' ? [['Уже есть аккаунт? Войти', 'login']] : [['Вернуться ко входу', 'login']]).map((l0) => ({ label: l0[0], go: () => this.setState({ authMode: l0[1] }) })),
      });
      const typed = String(s.codeTyped || '');
      const cErr = s.codeState === 'error';
      __vals.code = Object.assign({}, __vals.code, {
        to: D0.email || '', canPaste: false, err: cErr, ok: false, idle: !cErr,
        boxes: __vals.code.boxes.map((b0, i0) => Object.assign({}, b0, { d: typed[i0] || '', fg: cErr ? '#EA580C' : c.label, ring: cErr ? 'inset 0 0 0 2px #F97316' : (i0 === typed.length ? 'inset 0 0 0 2px ' + c.accent : 'none') })),
        input: (e) => { const v0 = String(e.target.value).replace(/\D/g, '').slice(0, 6); e.target.value = v0; this.setState({ codeTyped: v0, codeState: 'idle' }); if (v0.length === 6) A.verify(v0, this); },
        back: () => this.setState({ screen: 'email', authMode: 'register', codeTyped: '' }),
        resend: () => A.submit('register', D0, this),
      });
      const onlyDigits4 = (v0) => String(v0 || '').replace(/\D/g, '').slice(0, 4);
      const formatEntryErr = (ef) => {
        const order = [['date', 'дату рождения'], ['name', 'имя'], ['time', 'время рождения (или отметь «Не знаю время»)'], ['city', 'город рождения'], ['consent', 'согласие на обработку данных']];
        const left = order.filter(([k]) => ef[k]);
        if (!left.length) return '';
        if (left.length === 1) {
          const k = left[0][0];
          if (k === 'date') return 'Проверь дату рождения';
          if (k === 'name') return 'Напиши, как тебя зовут';
          if (k === 'time') return 'Укажи время в формате ЧЧ:ММ или отметь «Не знаю время»';
          if (k === 'city') return 'Укажи город рождения';
          return 'Отметь согласие, без него мы не можем посчитать карту';
        }
        return 'Осталось заполнить: ' + left.map(([, l]) => l).join(', ');
      };
      const clearEntryField = (fieldKey, patch) => {
        const ef = Object.assign({}, this.state.entryErrFields || {});
        delete ef[fieldKey];
        this.setState(Object.assign({}, patch, { entryErrFields: ef, entryErr: formatEntryErr(ef) }));
      };
      const entErrFields = s.entryErrFields || {};
      const errRing = 'inset 0 0 0 1.5px #E5484D';
      __vals.entry = Object.assign({}, __vals.entry, {
        prefilled: !!s.prefill,
        hello: s.uname
          ? localText(s.uname + ', расскажи, когда ты родился', s.uname + ', when were you born?', s.uname + ', ¿cuándo naciste?')
          : localText('Расскажи, когда ты родился', 'When were you born?', '¿Cuándo naciste?'),
        sub: s.prefill
          ? localText('Дату взяли из профиля. Если что-то не так, поправь колесом.', 'We prefilled the date from your profile. Adjust it if needed.', 'Tomamos la fecha de tu perfil. Ajústala si hace falta.')
          : localText('Посчитаем твою карту. Это займёт пару секунд.', 'We will calculate your chart in a couple of seconds.', 'Calcularemos tu carta en un par de segundos.'),
        timeVal: s.noTime ? '' : (s.entTime || ''),
        timePh: s.noTime ? localText('не знаю', 'unknown', 'no lo sé') : '23:15',
        cityVal: s.entCity || '',
        nameVal: s.entName || '',
        askName: !s.uname,
        nameIn: (e) => { const v0 = e.target.value; D0.name = v0; clearEntryField('name', { entName: v0 }); },
        nameLabel: localText('Как тебя зовут', 'Your name', 'Cómo te llamas'),
        termsLabel: localText('Условия', 'Terms', 'Términos'),
        privacyLabel: localText('Согласие', 'Privacy', 'Privacidad'),
        skipLabel: localText('Посмотреть без карты', 'Browse without a chart', 'Ver sin carta'),
        extras: false, pickerH: '122px', titleSize: '22px', signTop: '0px', signSize: '50px', showName: true,
        nameRing: entErrFields.name ? errRing : 'none',
        timeRing: entErrFields.time && !s.noTime ? errRing : 'none',
        cityRing: entErrFields.city ? errRing : 'none',
        consentColor: entErrFields.consent && !s.consent ? '#E5484D' : c.label2,
        hasErr: !!s.entryErr,
        errText: s.entryErr || '',
        errAnim: (s.entryErrTick || 0) % 2 === 1 ? 'nbToastInA .24s ease both' : 'nbToastInB .24s ease both',
        genderSeg: [['female', localText('Жен', 'Female', 'Mujer')], ['male', localText('Муж', 'Male', 'Hombre')]].map(([k0, l0]) => ({ label: l0, bg: s.entGender === k0 ? c.segOn : 'transparent', sh: s.entGender === k0 ? '0 1px 3px rgba(11,13,18,.12)' : 'none', fg: s.entGender === k0 ? c.label : c.label2, pick: () => this.setState({ entGender: k0 }) })),
        timeIn: (e) => {
          const raw = String(e.target.value || '');
          const singleColon = raw.match(/^(\d):(\d{0,2})$/);
          let formatted;
          if (singleColon) {
            formatted = '0' + singleColon[1] + ':' + singleColon[2];
          } else {
            const d0 = onlyDigits4(raw);
            formatted = [d0.slice(0, 2), d0.slice(2)].filter(Boolean).join(':');
          }
          clearEntryField('time', { entTime: formatted });
        },
        cityIn: (e) => { const v0 = e.target.value; clearEntryField('city', { entCity: v0, entPick: null }); A.cities(v0, this); },
        cities: (s.entCities || []).map((x0) => ({ label: x0.label, pick: () => clearEntryField('city', { entCity: x0.label, entPick: x0, entCities: [] }) })),
        hasCities: !!(s.entCities && s.entCities.length),
        openTerms: () => A.open('terms'), openPrivacy: () => A.open('consent'),
        canSkip: typeof A.skip === 'function',
      });
      __vals.entrySkip = () => { if (typeof A.skip === 'function') A.skip(this); };
      __vals.enter = () => {
        const st = this.state;
        A.enter({ d: st.d, m: st.m, y: st.y, noTime: !!st.noTime, time: st.entTime || '', city: st.entCity || '', pick: st.entPick || null, consent: !!st.consent, name: st.uname || st.entName || D0.name || '', gender: st.entGender || null }, this);
      };
    } else if (__vals.mail) {
      __vals.mail = Object.assign({ showMail: true, showPass: false, showConfirm: false, showCode: false, showImg: true, links: [], mailIn: () => null, passIn: () => null, confirmIn: () => null, codeIn: () => null }, __vals.mail);
      __vals.code = Object.assign({ input: () => null }, __vals.code);
      __vals.entry = Object.assign({ extras: true, askName: false, nameVal: '', nameRing: 'none', timeRing: 'none', cityRing: 'none', consentColor: c.label2, hasErr: false, errText: '', errAnim: 'none', nameLabel: localText('Как тебя зовут', 'Your name', 'Cómo te llamas'), termsLabel: localText('Условия', 'Terms', 'Términos'), privacyLabel: localText('Согласие', 'Privacy', 'Privacidad'), skipLabel: localText('Посмотреть без карты', 'Browse without a chart', 'Ver sin carta'), genderSeg: [], cities: [], hasCities: false, timeIn: () => null, cityIn: () => null, nameIn: () => null, openTerms: () => null, openPrivacy: () => null }, __vals.entry);
    }
    this.lastVals = __vals;
    return __vals;
  }
}
export default Component;
