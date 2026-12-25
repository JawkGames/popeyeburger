import { LANGUAGES } from './languages.js';
import { read, save } from './save.js';
export { LANGUAGES };
// The title is invariant across all 16 locales.
export const gameTitle = 'Popeye Burger';
const data = {
  en: 'Play|Stage|Pause|Resume|Menu|Game over|Continue|Served!|Best|Spinach|Language|Retry',
  tr: 'Oyna|Bölüm|Duraklat|Devam|Menü|Oyun bitti|Devam et|Hazır!|Rekor|Ispanak|Dil|Tekrar',
  es: 'Jugar|Nivel|Pausa|Seguir|Menú|Fin|Continuar|¡Listo!|Récord|Espinaca|Idioma|Reintentar',
  fr: 'Jouer|Niveau|Pause|Reprendre|Menu|Fin|Continuer|Servi !|Record|Épinards|Langue|Rejouer',
  de: 'Spielen|Stufe|Pause|Weiter|Menü|Spielende|Fortsetzen|Serviert!|Rekord|Spinat|Sprache|Neustart',
  pt: 'Jogar|Fase|Pausa|Voltar|Menu|Fim de jogo|Continuar|Servido!|Recorde|Espinafre|Idioma|Repetir',
  ru: 'Играть|Уровень|Пауза|Далее|Меню|Конец игры|Продолжить|Готово!|Рекорд|Шпинат|Язык|Снова',
  id: 'Main|Level|Jeda|Lanjut|Menu|Tamat|Lanjutkan|Siap!|Rekor|Bayam|Bahasa|Ulang',
  vi: 'Chơi|Màn|Tạm dừng|Tiếp tục|Menu|Kết thúc|Chơi tiếp|Xong!|Kỷ lục|Cải bó xôi|Ngôn ngữ|Chơi lại',
  ja: 'プレイ|ステージ|一時停止|再開|メニュー|ゲーム終了|続ける|完成！|最高|ほうれん草|言語|再挑戦',
  zh: '开始|关卡|暂停|继续|菜单|游戏结束|续关|完成！|最高分|菠菜|语言|重试',
  ko: '시작|단계|일시 정지|계속|메뉴|게임 종료|이어하기|완성!|최고|시금치|언어|재시도',
  hi: 'खेलें|स्तर|विराम|जारी रखें|मेनू|खेल खत्म|आगे खेलें|तैयार!|रिकॉर्ड|पालक|भाषा|फिर खेलें',
  ar: 'العب|مرحلة|توقف|استئناف|القائمة|انتهت اللعبة|متابعة|جاهز!|الأفضل|سبانخ|اللغة|إعادة',
  bn: 'খেলুন|ধাপ|বিরতি|চালিয়ে যান|মেনু|খেলা শেষ|চালান|তৈরি!|সেরা|পালং|ভাষা|আবার',
  ur: 'کھیلیں|مرحلہ|وقفہ|جاری رکھیں|مینو|کھیل ختم|آگے بڑھیں|تیار!|ریکارڈ|پالک|زبان|دوبارہ',
};
let lang = read('lang', navigator.language.split('-')[0]);
export function select(k) {
  lang = k;
  save('lang', k);
}
export const t = (i) => (data[lang] || data.en).split('|')[i];
