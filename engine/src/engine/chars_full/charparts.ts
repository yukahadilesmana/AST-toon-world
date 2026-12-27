// Cut-out character parts (the reference shorts / flat-cartoon look): every body part is painted ONCE into its own Canvas2D
// texture (cached by key) and mounted on an alpha-tested plane by rig.tsx. Units are metres; canvas drawings use a
// y-DOWN frame whose origin is the part's pivot (anchor).
import * as THREE from 'three';
import {hairHD, teeHD, badgeHD, pinesHD, phonesHD, micHD, cushionHD, type HairHD} from '../chars/hdpaint';   // KEJAR SETORAN: HD paint layer (Look.hd)
import {jasHD, zipHD, kitHD, dasterHD, sleeveInner, handPaint, hairGB, capHD, atasHD, kacaHD, jamHD, propHD, sarungHD, janggutHD, sepatuHD, kaosKakiHD, lenganHD, tumblerHD, pialaHD, type HairGB, type HandG, type HandProp, type ShoeK} from '../chars/hdgrind';   // GRIND BOYS: more HD paint
import {porHD, porLengan, porCelana, porKaos, banKapten, plester, nikeHD, rambutCR, telingaCR, wajahCR, senyumCR, berlian, pialaDunia, kepalaCR} from '../chars/hdcr7';   // CR7 toon
import {jerseyNY, dadaNY, pinggangNY, pantaiNY, wasitNY, fansNY, kriboNY, pirangNY, kerudungNY, botakNY, plesterNY, kumisNY, lalatNY, catPipi, bulatNY, headsetNY, peluitNY, kartuNY, janggutPanjangNY, kainPantai, propNY, PROPNY, type PropNY} from '../chars/hdnyamar';   // PEMAIN NYAMAR
import {jerseyWL, lenganWL, celanaWL, silaWL, rambutWL, kacaWL, jenggotWL, hachiWL, propWL, ukurWL, isWL, KITWL, type JsyWL, type SilaWL, type HairWL, type PropWL} from '../chars/hdlive';   // LIVE REACTION
import {rambutBP, veilBP, gitarBP, taliBP, tubuhBP, isBP, kumisBP, type HairBP, type BodyBP} from '../chars/hdbalap';   // BEDUL BALAPAN
import {tubuhSK, jubahSK, topengSK, isSK, propSK, PROPSK, isPSK, type BodySK, type PropSK} from '../chars/hdsekut';   // SEKUT
import {tubuhRT, isRT, peciRT, propRT, PROPRT, isPRT, type BodyRT, type PropRT} from '../chars/hdtebet';   // RONALDO TEBET HD
import {tubuhHB, isHB, hoodHB, detektifHB, wajahHB, taliHB, lenganHB, propHB, PROPHB, isPHB, type BodyHB, type PropHB, type WajahHB} from '../chars/hdbolot';   // HAJI BOLOT HD
import {tubuhMC, isMC, lenganMC, gulungMC, isLMC, LEBARMC, topiBalikMC, wajahMC, plontosMC, propMC, PROPMC, isPMC, micFestMC, type BodyMC, type LenganMC, type WajahMC, type PropMC} from '../chars/hdmc';   // WANCOY MC
import {rambutBH, isHBH, topiBH, wajahBH, mulutBH, tubuhBH, isBH, silaBH, isSilaBH, mikBH, propBH, PROPBH, isPBH, type HairBH, type WajahBH, type BodyBH, type SilaBH, type PropBH} from '../chars/hdbhap';   // KELUARGA BHAP
import {celanaTX, type CelanaTX, rambutTX, isRTX, lenganTX, tigaTX, isLTX, LEBARTX, type LenganTX, topiTX, isHTX, wajahTX, tubuhTX, isTX, dudukTX, dudukKulitTX, adaKulitTX, isSilaTX, propTX, PROPTX, isPTX, type HatTX, type WajahTX, type BodyTX, type SilaTX, type PropTX, mulutTX, isMTX, type MulutTX} from '../chars/hdtaksi';   // TAKSI
import {pinGM, rambutGM, rambutBelakangGM, isHGM, topiGM, isTGM, wajahGM, kacaGM, alisGM, mulutGM, isMGM, jelagaGM, tubuhGM, isGM, rokGM, silaGM, isSilaGM, propGM, PROPGM, isPGM, type HairGM, type HatGM, type WajahGM, type KacaGM, type MulutGM, type BodyGM, type RokGM, type SilaGM, type PropGM} from '../chars/hdmangah';   // MANGAH
import {propBA, PROPBA, isPBA, type PropBA, tubuhBL, isBL, rokBL, isRBL, topiBL, isTBL, wajahBL, silaBL, isSilaBL, DUDUK_BL, type BodyBL, type RokBL, type HatBL, type WajahBL, type SilaBL} from '../chars/hdbali';   // BALI
import {tubuhDT, isDT, topiDT, isTDT, type BodyDT, type HatDT, propDT, PROPDT, isPDT, type PropDT} from '../chars/hdduit';   // DUIT
import {tintaL, kulitL, kainL, sikuL, LL, tintaKaki, isiKaki, KT, type KakiL, type LenganL, type Ruas} from '../chars/lentur';   // BALI: bendy arms
import {tubuhTF, isTF, rokTF, isRTF, tintaKakiTF, isiKakiTF, banTF, sarungTF, rambutTF, isHTF, wajahTF, topiTF, isHatTF, propTF, PROPTF, isPTF, panjangTF, LOOKS_TF, SHAPES_TF, type WhoTF, type BodyTF, type RokTF, type HairTF, type HatTF, type WajahTF, type KakiTF, type PropTF} from '../chars/hdtrafford';   // OLD TRAFFORD
export const INK = '#2b2920';   // LINE-AGENT: source is olive-brown because the day grade/colour pass pulls dark G down ~15: renders ~#2d2122 like ref (ring median); old #241726 rendered #24092d magenta-black

// ---------- skeleton (metres, adult, before Look.scale) ----------
export const SK = {
  T: 0.18, S: 0.18, FH: 0.035,          // FACES: thigh, shin, ankle height - legs ~0.8 head heights (ref 0.6-0.9; was 0.30/0.29 = 1.3-1.6)
  HX: 0.06,                             // hip half spacing (front view; narrower body)
  NECK: 0.49, HC: 0.205,                // neck pivot above hips, head centre above neck
  SX: 0.135, SY: 0.375,                 // shoulder (front view) relative to hips (arms hug the narrower body)
  UA: 0.215, FA: 0.2,                   // upper arm, forearm (hands hang at the hip line, not the knees)
  RX: 0.258, RY: 0.252,                 // FACES: head radii - white ball, h:w ~0.96 after SHAPES (ref 0.9-1.05)
  TOP: 0.56, BOT: 0.075,                // body top above hips / bottom below hips
};
/** FACES: leg length removed vs the old rig (m) - in-car seats and props that sat on the old hip height move up/down by this */
export const LEG_DROP = 0.23;
/** ENGINE v1.1: props sized to the short-legged cast. Shopping cart scale (handle 1.0 m -> 0.65 m, just above the hips; heads stay above the basket) */
export const CART_K = 0.65;
/** FACES: every head is an unlit near-white ball (ref #fcf7f4, luma 0.97-1.0); Look.skin is kept for big bare arms only */
export const FACE = '#fdf9f6';
const OUT = 0.0135;                     // main outline width (m) ~2.8% of head width (reference 2.5-3.2%)
const INK_DX = 0.005, INK_DY = 0.007;   // SHAPE: brush weight - ink is heavier on the lower/back edge (offset ink under the fill)
const LIMB = '#3a2a2c';                 // stick limbs (reference: dark sticks + ball hands)
const LIMB_INK = 0.0105;                // limb/hand/foot outline (was 9 mm)

export type Who = WhoTF | 'dtW' | 'dtR' | 'dtG' | 'dtP' | 'dtA' | 'baW' | 'baR' | 'baG' | 'baMade' | 'baKetut' | 'baNyoman' | 'baIbu' | 'baBli' | 'baWija' | 'gmA' | 'gmW' | 'gmR' | 'gmG' | 'gmGs' | 'gmM' | 'gmMt' | 'gmMp' | 'gmMb' | 'gmWm' | 'gmF' | 'gmP1' | 'gmP2' | 'goldman' | 'woman' | 'man' | 'grandma' | 'youngman' | 'youngwoman' | 'shopper' | 'shopper2' | 'kid' | 'magee' | 'preacher' | 'rancher' | 'cop' | 'astro' | 'astro2' | 'astro3' | 'kenji' | 'boss' | 'veteran' | 'colleague' | 'colleague2' | 'dimas' | 'sinta' | 'nelayan' | 'turis' | 'turis2' | 'chairilm' | 'chairil' | 'istri' | 'putrik' | 'putri' | 'bedul' | 'beduljas' | 'chairilt'
  | 'jenghis' | 'kubilai' | 'ariq' | 'prajurit1' | 'prajurit2' | 'prajurit3' | 'samurai' | 'wijaya' | 'jawa1' | 'jawa2' | 'kediri' | 'zhu' | 'rebel1' | 'rebel2' | 'pejabat' | 'akhmat' | 'ivan'
  | 'jagawana1' | 'jagawana2' | 'pemburu' | 'dokter' | 'menteri' | 'polisi'
  | 'bedulg' | 'pacar' | 'satpam' | 'penjual'
  | 'wancoy' | 'rico'
  | 'ope' | 'ibu' | 'pakrt'
  | 'wancoyk' | 'istriw' | 'anakw'
  | 'streamer' | 'streamerCool' | 'streamerSma' | 'amanda' | 'starM1' | 'starM2' | 'starW1' | 'starW2'
  | 'ustA' | 'ustB' | 'ustC' | 'ustD' | 'ustX'
  | 'amran' | 'sugiono' | 'bedulvip'
  | 'liftman' | 'liftgirl' | 'tuxman' | 'sequin'
  | 'golfA' | 'golfB' | 'caturA' | 'caturB' | 'kebet' | 'rahib'
  | 'wancoysma' | 'bedulsma' | 'pakguru' | 'nyomansma'
  | 'topi' | 'pencerita' | 'kopiahm' | 'dimoy' | 'koboy' | 'wancoyh' | 'pencs'
  | 'radit' | 'awwe' | 'pican' | 'bolot' | 'penemu'
  | 'gbA' | 'gbB' | 'gbC' | 'gbD' | 'gbBt' | 'cr7' | 'por8' | 'por11' | 'put5' | 'put9' | 'fra10' | 'fra6' | 'wasit' | 'medisA' | 'medisB' | 'pelatih' | 'kidA' | 'kidB' | 'kidC' | 'caleg' | 'simpA' | 'simpB' | 'fanA' | 'fanB'
  | 'bedulp' | 'bedulvm' | 'bedulvp' | 'paspam1' | 'paspam2' | 'paspam3'
  | 'bedulsma_r1' | 'ade' | 'budi' | 'buguru' | 'pakbp' | 'siswi1' | 'siswi2' | 'siswa1' | 'siswa2' | 'bimbim' | 'bapakade'
  | 'pirang' | 'uban' | 'topi_r1' | 'kacamata' | 'ustA_r1' | 'iwanbi'
  | 'bedulwp' | 'bedulf1' | 'bedulrh' | 'putriwp' | 'putric' | 'leclerc' | 'hamilton' | 'tifosi1' | 'tifosi2' | 'tifosi3' | 'mekanik'
  | 'bostower' | 'vincent' | 'preman1' | 'preman2' | 'preman3' | 'preman4' | 'preman5' | 'preman6' | 'preman7' | 'preman8' | 'bedulsu'
  | 'messi' | 'ibumessi' | 'bekmesir' | 'bedulmsr' | 'mesir2' | 'mesir3' | 'kipermsr' | 'argb' | 'wasit_r1'
  | 'podA' | 'podB' | 'podC' | 'podCh' | 'warga1' | 'warga2'
  | 'monH' | 'monT' | 'monG' | 'monP' | 'monGs' | 'wanda' | 'monHs' | 'monPs' | 'kuli1' | 'kuli2' | 'kuli3'
  | 'snC' | 'snA' | 'snB' | 'snCk' | 'snAk' | 'snBk' | 'bapakk' | 'anakk' | 'jokik' | 'salesm' | 'sentaur'
  | 'tbC' | 'tbA' | 'tbB' | 'tbCk' | 'tbAk' | 'tbBk' | 'gul1' | 'gul2' | 'pel1' | 'pel1h' | 'pel2' | 'pel3' | 'pel4'
  | 'gbA_r1' | 'gbB_r1' | 'gbC_r1' | 'gbD_r1' | 'gbCr' | 'gbBr' | 'bola7' | 'bola7r' | 'gbIs' | 'gbK1' | 'gbK2'
  | 'nyP' | 'nyPb' | 'nyPs' | 'nyPn' | 'nyW' | 'nyH' | 'nyL' | 'nyT1' | 'nyT2' | 'ny1' | 'ny2' | 'ny3' | 'ny4' | 'ny5' | 'ny6' | 'ny7' | 'ny8'
  | 'wlP' | 'wlU' | 'wlN' | 'wlW' | 'wlWj' | 'wlWh' | 'wlWp' | 'wlWb' | 'wlPp' | 'wlUp' | 'wlNs' | 'wlJ' | 'wlJ2' | 'wlB' | 'wlB2' | 'wlBu' | 'wlK' | 'wlWm' | 'wlAr' | 'wlT1' | 'wlT2' | 'wlPj' | 'wlNb'
  | 'blB' | 'blP' | 'blA' | 'blR' | 'blBc' | 'blBn' | 'blPn' | 'blT1' | 'blT2' | 'blT3'
  | 'skB' | 'skBr' | 'skC' | 'skT1' | 'skT2' | 'skT3' | 'skH1' | 'skH2' | 'skH3'
  | 'rtP8' | 'rtP11' | 'rtP3' | 'rtL5' | 'rtL9' | 'rtL4' | 'rtF10' | 'rtF6' | 'rtM1' | 'rtM2' | 'rtJ' | 'rtB' | 'rtBf' | 'rtK1' | 'rtK2' | 'rtK3' | 'rtC' | 'rtS1' | 'rtS2' | 'rtN1' | 'rtN2' | 'rtN3' | 'rtN4' | 'rtN5' | 'rtN6' | 'rtN7' | 'rtN8' | 'rtU1' | 'rtU2' | 'rtU3' | 'rtU4' | 'rtE1' | 'rtE2' | 'rtE3' | 'rtE4'
  | 'hbR' | 'hbP' | 'hbA' | 'hbB' | 'hbN' | 'hbD'
  | 'mcW' | 'mcWm' | 'mcB' | 'mcG' | 'mcJ' | 'mcJk' | 'mcA' | 'mcS' | 'mcK1' | 'mcK2' | 'mcK3' | 'mcP' | 'mcF1' | 'mcF2' | 'mcF3' | 'mcF4' | 'mcF5' | 'mcF6' | 'mcF7' | 'mcF8' | 'mcKJ' | 'mcAJ' | 'mcWJ'
  | 'txA' | 'txB' | 'txC' | 'txD' | 'txR' | 'txT' | 'txM' | 'txMj' | 'txMb' | 'txV' | 'txN' | 'txH' | 'txHb' | 'txP'
  | 'bhN' | 'bhNk' | 'bhNg' | 'bhNi' | 'bhS' | 'bhSr' | 'bhSg' | 'bhW' | 'bhT' | 'bhR' | 'bhRg' | 'bhB';
export type View = 'front' | 'side' | 'back';
type HairNY = 'pirangB' | 'kribo' | 'wig' | 'kerudung' | 'botakNY';
type HairStyle = HairTF | 'sampingTX' | 'plontos' | HairGM | HairBH | HairBP | HairWL | HairNY | 'part' | 'bob' | 'bun' | 'slick' | 'kid' | 'wave' | 'mohawk' | 'gondrong' | 'long' | 'pompadour' | 'crop' | 'mullet' | 'curly' | 'ikal' | 'cr7' | HairHD | HairGB;
type HatKind = HatTF | HatDT | HatTX | HatGM | HatBL | 'fedora' | 'cloche' | 'cap' | 'boater' | 'khan' | 'helm' | 'blangkon' | 'straw' | 'fur' | 'band' | 'peci' | 'lamp' | 'kopiah' | 'beanie' | 'joki' | 'topiHD' | 'turban' | 'phones' | 'aband' | 'hood' | 'udeng' | 'peciHD' | 'hoodHD' | 'detHD' | 'topiMC' | 'topiBK' | 'topiBR';
type Outfit = 'suit' | 'vest' | 'overalls' | 'dress' | 'kid' | 'flight' | 'flannel' | 'tee' | 'koko';
export type Look = {
  skin: string; hair: string; hairStyle: HairStyle; hat?: HatKind; hatCol?: string; hatBand?: string;
  outfit: Outfit; main: string; second: string; accent: string; pants?: string; apron?: boolean; dots?: string; lace?: boolean;
  /** DUIT: shorts to the knee over bare legs */ pendek?: boolean; glasses?: boolean; studs?: boolean; robe?: boolean; mustache?: boolean; beard?: boolean; pearls?: boolean; chain?: boolean; pick?: boolean; shades?: boolean; lux?: boolean; ear?: boolean; watch?: boolean; print?: 'punk' | 'bird' | 'cat' | 'band' | 'rooster' | 'retro_r1' | 'scrawl' | 'jungle' | 'plain' | 'mark' | 'psyche' | 'skull' | 'box' | 'tag' | 'silks' | 'asik' | 'nanas' | 'garis' | 'gulat' | 'retro' | 'logo' | 'none'; hd?: boolean; wrist?: 'emas' | 'merah' | 'gelang' | 'hitam' | 'hijau' | 'perak' | 'digital'; kumis?: boolean; jari?: boolean; cat?: [string, string]; plesterH?: boolean; headset?: string; syal?: [string, string]; spons?: string; kumisNY?: boolean; jsy?: JsyWL; sila?: SilaWL | SilaBH | SilaTX | SilaGM | SilaBL; lentur?: LenganL; wajahBL?: WajahBL; wajahGM?: WajahGM; kacaGM?: KacaGM; alisGM?: string; rokGM?: RokGM | RokBL | RokTF; /** OLD TRAFFORD: football legs of a kit (shorts, knee, sock) for the two-bone limbs, keeper gloves, captain's band, beards / plasters */ kakiTF?: KakiTF; sarungT?: boolean; banTF?: boolean; wajahTF?: WajahTF; mikro?: boolean; kacaWL?: 'tebal' | 'gelap' | 'bulat'; jgt?: 'sol' | 'tipis' | 'kumis'; hachi?: boolean; jamKanan?: boolean; kumisBP?: boolean; cantik?: boolean; topeng?: string; jubah?: string; por?: boolean; nama?: string; wajahHB?: WajahHB | WajahMC; mikMC?: boolean; phonesHB?: string; lenganHB?: 'bulu' | 'linen' | LenganMC | LenganTX; hdBody?: BodyTF | BodyDT | BodyBL | BodyGM | BodyMC | BodyHB | BodyRT | BodySK | BodyBP | 'wl' | 'nyj' | 'nyd' | 'nyp' | 'nyw' | 'nyf' | 'jas' | 'zip' | 'bola' | 'daster' | 'por' | BodyBH | BodyTX; wajahBH?: WajahBH; wajahTX?: WajahTX; miring?: number; panjang?: CelanaTX; mikBH?: boolean; cr?: boolean; kaca?: 'ungu' | 'hitam' | 'atas'; cuff?: string; knit?: boolean; janggut?: boolean; lengan?: string; sarungHD?: [string, string, string]; sepatu?: ShoeK | 'nike'; shoeB?: string; sockY?: number; mask?: string; maskB?: string; phones?: boolean; legs?: string; patch?: string; markL?: boolean; noFade?: boolean; limbs?: {ua: string; fa: string; hand: string; thigh?: string; shin?: string; sock?: string}; utility?: boolean; specs?: boolean | 'bulat'; capBack?: boolean; bigArms?: boolean; sma?: boolean; work?: boolean; embro?: string; sarung?: string; goatee?: boolean; redEye?: boolean; bare?: boolean; leather?: boolean; team?: boolean; race?: string; kit?: 'arg' | 'egy' | 'gk' | 'ref'; num?: string; stubble?: boolean; trim?: boolean; rows?: boolean; scale?: number; headK?: number; wide?: number; shoe?: string;
  /** R-moveon extras: square black frames, wrist watch colour, suit buttons / pocket square / pinstripe / shirt-cuff colours,
   *  shiny shoes, a skirt colour under a dress blouse (school uniform) */
  sqGlasses?: boolean; watchCol?: string; btn?: string; pocket?: string; pin?: string; shine?: boolean; skirt?: string;
  /** USTADZ: koko embroidery colour, sarung check colour (the trouser band becomes a checked sarung), thin chinstrap beard + goatee */
  chinTuft?: boolean;
  /** KAKATUA: the sarung lap when sitting cross-legged on the floor (PersonP.sila): base colour, pattern colour, pattern kind */
  lap?: [string, string, 'ikat' | 'bold' | 'plain'];
  /** KEBET: horizontal shirt stripes (colour), and the shirt rolled up over the belly (bapak-bapak "ngebetin baju") */
  stripes?: string; kebet?: boolean; held?: [string, string];
  /** MONYET: over-ear headphones (colour) drawn over any hat */
  phonesCol?: string;
  /** HAJI BOLOT: limb / hand colour (default: dark sticks); FACE = the same near-white as the face. hoodie: drawstrings + kangaroo pocket on a tee */
  limbCol?: string; hoodie?: boolean;
  /** RONALDO TEBET: open white shirt (no tie), black zip jacket, football kits, medic vest, sash, scarf, captain's armband, shades pushed up
   *  on the hair, a small white cap logo, a short lifted quiff on a cropped cut */
  noTie?: boolean; zip?: boolean; jersey?: {kind: 'por' | 'fra' | 'put' | 'ref' | 'pspt' | 'polo'; num: string; trim: string; name?: string}; vestTxt?: string;
  sash?: [string, string]; scarf?: [string, string]; armband?: [string, string]; headShades?: boolean; capLogo?: boolean; quiff?: boolean;
};
// 1930s Oklahoma cast, palette kept to the set's oranges / teals / creams
export const LOOKS: Record<Who, Look> = {
  ...(LOOKS_TF as Record<WhoTF, Look>),   // OLD TRAFFORD
  goldman: {skin: '#f7e4d2', hair: '#3a2a22', hairStyle: 'part', hat: 'fedora', hatCol: '#6b5240', hatBand: '#2a1f1a', outfit: 'suit', main: '#3d4a66', second: '#f4ead6', accent: '#d0532f', pants: '#2c3449', apron: true, glasses: true, shoe: '#2a1d1a'},
  woman: {skin: '#f8e6d6', hair: '#7a3b22', hairStyle: 'bob', hat: 'cloche', hatCol: '#2f6f73', hatBand: '#f2e3c0', outfit: 'dress', main: '#d0532f', second: '#f4ead6', accent: '#7a2f1c', dots: '#f2e3c0', shoe: '#4a2418'},
  man: {skin: '#f2d6bd', hair: '#2a1f1a', hairStyle: 'part', hat: 'cap', hatCol: '#5a5866', outfit: 'overalls', main: '#ece0c6', second: '#4f7fa0', accent: '#f2b234', bigArms: true, mustache: true, wide: 1.18, shoe: '#3a2620'},
  grandma: {skin: '#f8e9dc', hair: '#dedbe4', hairStyle: 'bun', outfit: 'dress', main: '#8f6aa8', second: '#f7f0e2', accent: '#f2b234', lace: true, glasses: true, scale: 0.95, shoe: '#2a1d1a'},
  youngman: {skin: '#f0d2b6', hair: '#2a1f1a', hairStyle: 'slick', hat: 'boater', hatCol: '#e8c878', hatBand: '#d0532f', outfit: 'vest', main: '#f2b234', second: '#f4ead6', accent: '#2f6f73', pants: '#384a6b', shoe: '#3a2620'},
  youngwoman: {skin: '#fbeadb', hair: '#e0a040', hairStyle: 'wave', outfit: 'dress', main: '#3f9a8c', second: '#f4ead6', accent: '#2f6f73', dots: '#bfe3d8', scale: 0.97, shoe: '#7a3b22'},
  shopper: {skin: '#f7e4d2', hair: '#4a2a1e', hairStyle: 'bob', hat: 'cloche', hatCol: '#d0532f', hatBand: '#f2b234', outfit: 'dress', main: '#5b7fb5', second: '#f4ead6', accent: '#2c3449', dots: '#e9dcc0', shoe: '#2a1d1a'},
  shopper2: {skin: '#dcae8c', hair: '#1e1612', hairStyle: 'part', hat: 'fedora', hatCol: '#4a4a58', hatBand: '#d0532f', outfit: 'suit', main: '#a8443a', second: '#f4ead6', accent: '#2f6f73', pants: '#3a3a48', mustache: true, shoe: '#2a1d1a'},
  kid: {skin: '#f8e6d6', hair: '#7a4a2a', hairStyle: 'kid', hat: 'cap', hatCol: '#2f6f73', outfit: 'kid', main: '#f2b234', second: '#4a6a9a', accent: '#7a3b22', scale: 0.64, headK: 1.12, shoe: '#3a2620'},
  magee: {skin: '#f4dcc6', hair: '#b8b4b0', hairStyle: 'part', hat: 'fedora', hatCol: '#8a6a48', hatBand: '#3a2a1e', outfit: 'suit', main: '#6b5440', second: '#f4ead6', accent: '#b2391f', pants: '#4a3a2c', glasses: true, mustache: true, shoe: '#2a1d1a'},
  preacher: {skin: '#f2d4b8', hair: '#2a2024', hairStyle: 'part', hat: 'fedora', hatCol: '#26242c', hatBand: '#4a4650', outfit: 'suit', main: '#2b2a33', second: '#f8f4ea', accent: '#f8f4ea', pants: '#24232a', shoe: '#1a1618'},
  rancher: {skin: '#e2b48e', hair: '#6a4a2a', hairStyle: 'part', hat: 'fedora', hatCol: '#c89a5a', hatBand: '#6a3a1e', outfit: 'vest', main: '#8a5a32', second: '#e8d8b8', accent: '#b2391f', pants: '#4a5a7a', mustache: true, wide: 1.1, shoe: '#5a3a22'},
  cop: {skin: '#f0d0b2', hair: '#2a1f1a', hairStyle: 'part', hat: 'cap', hatCol: '#26324e', outfit: 'suit', main: '#2e3c62', second: '#e8eaf0', accent: '#d8b040', pants: '#26324e', mustache: true, shoe: '#16161c'},
  // space-station crew (R21): one-piece flight suits, plain star patch (no agency logo / flag)
  astro: {skin: '#efcfae', hair: '#2a1f1a', hairStyle: 'slick', outfit: 'flight', main: '#4f7fb8', second: '#2c3449', accent: '#e0662f', shoe: '#2a2a36'},
  astro2: {skin: '#f6dcc4', hair: '#5a2e1e', hairStyle: 'bob', outfit: 'flight', main: '#3f9a8c', second: '#2c3449', accent: '#f2b234', scale: 0.96, shoe: '#2a2a36'},
  astro3: {skin: '#d9a982', hair: '#1e1612', hairStyle: 'part', outfit: 'flight', main: '#c99a4a', second: '#3a3a48', accent: '#d0532f', mustache: true, wide: 1.1, shoe: '#2a2a36'},
  // modern office cast (R22): no hats, plain office clothes
  kenji: {skin: '#f2d6bd', hair: '#1e1612', hairStyle: 'slick', outfit: 'suit', main: '#2e3c62', second: '#f8f4ea', accent: '#3f9a8c', pants: '#26324e', shoe: '#1a1618'},
  boss: {skin: '#efd2b6', hair: '#c8c6cc', hairStyle: 'part', outfit: 'suit', main: '#6b6f7e', second: '#f4ead6', accent: '#a8443a', pants: '#4a4e5a', glasses: true, wide: 1.08, shoe: '#1a1618'},
  veteran: {skin: '#f0d0b2', hair: '#dedbe4', hairStyle: 'part', outfit: 'vest', main: '#7a8a5a', second: '#efe4cc', accent: '#8a5a32', pants: '#4a4a58', glasses: true, scale: 0.96, shoe: '#3a2620'},
  colleague: {skin: '#f8e6d6', hair: '#2a1f1a', hairStyle: 'bob', outfit: 'dress', main: '#4f6a8a', second: '#f4ead6', accent: '#2c3449', scale: 0.97, shoe: '#2a1d1a'},
  colleague2: {skin: '#e8c6a4', hair: '#2a2024', hairStyle: 'part', outfit: 'suit', main: '#3a3a48', second: '#e8eaf0', accent: '#d8b040', pants: '#2c2c36', shoe: '#1a1618'},
  // R-moveon (livestream reel): the streamer in an expensive suit (gold watch, gold buttons + pocket square, white cuffs, shiny shoes),
  // his sunglasses look for the city montage, his SMA flashback self (white shirt, grey trousers + tie) and the generic red-carpet stars
  streamer: {skin: '#f0cfae', hair: '#16120f', hairStyle: 'part', outfit: 'suit', main: '#1d1f2b', second: '#f8f4ea', accent: '#8e1f3a', pants: '#191a24', sqGlasses: true, watchCol: '#e6b84a', btn: '#e6b84a', pocket: '#e6b84a', pin: 'rgba(255,255,255,.07)', cuff: '#f8f4ea', shine: true, shoe: '#120f16'},
  streamerCool: {skin: '#f0cfae', hair: '#16120f', hairStyle: 'part', outfit: 'suit', main: '#1d1f2b', second: '#f8f4ea', accent: '#8e1f3a', pants: '#191a24', shades: true, watchCol: '#e6b84a', btn: '#e6b84a', pocket: '#e6b84a', pin: 'rgba(255,255,255,.07)', cuff: '#f8f4ea', shine: true, shoe: '#120f16'},
  streamerSma: {skin: '#f0cfae', hair: '#16120f', hairStyle: 'part', outfit: 'suit', main: '#f7f5ef', second: '#f7f5ef', accent: '#8a8e98', pants: '#8a8e98', sqGlasses: true, btn: '#ffffff', pocket: '#f7f5ef', scale: 0.96, shoe: '#1a1618'},
  amanda: {skin: '#f8e2cc', hair: '#2a1812', hairStyle: 'wave', outfit: 'dress', main: '#f7f5ef', second: '#f7f5ef', accent: '#8a8e98', skirt: '#8a8e98', scale: 0.95, shoe: '#1a1618'},
  starM1: {skin: '#f2d6bd', hair: '#e2b85e', hairStyle: 'slick', outfit: 'suit', main: '#f3efe4', second: '#1a1a22', accent: '#d4a838', pants: '#f3efe4', shades: true, btn: '#d4a838', pocket: '#d4a838', shine: true, shoe: '#f3efe4'},
  starM2: {skin: '#e6c09c', hair: '#5a3a22', hairStyle: 'part', outfit: 'suit', main: '#7a2440', second: '#f8f4ea', accent: '#14141a', pants: '#1a1a22', shades: true, btn: '#e6b84a', pocket: '#f8f4ea', shine: true, shoe: '#120f16'},
  starW1: {skin: '#f8e6d6', hair: '#3a2418', hairStyle: 'wave', outfit: 'dress', main: '#d8346a', second: '#ffd9e6', accent: '#e6b84a', shades: true, scale: 0.97, shoe: '#e6b84a'},
  starW2: {skin: '#f2d4b8', hair: '#141016', hairStyle: 'bob', outfit: 'dress', main: '#2fa79a', second: '#e6fff8', accent: '#e6b84a', dots: '#bff0e8', shades: true, scale: 0.97, shoe: '#e6b84a'},
  // USTADZ (ustad_berantem, 2026-12-09): four hosts of a religious talk podcast, all in white koko, + a generic ustadz for the told story
  ustA: {skin: '#c8915f', hair: '#1e1612', hairStyle: 'part', hat: 'kopiah', hatCol: '#fbfaf6', hatBand: '#d8d6d0', outfit: 'koko', main: '#f7f5ef', second: '#e4dfd2', accent: '#26242c', pants: '#ece8de', goatee: true, mustache: true, shoe: '#2a2420', lap: ['#f6f4ee', '#dcd7cc', 'plain']},
  ustB: {skin: '#e0b088', hair: '#1e1612', hairStyle: 'part', hat: 'peci', hatCol: '#1e1a22', outfit: 'koko', main: '#fbf8f0', second: '#efe2c0', accent: '#e8d6a8', embro: '#c89a3a', pants: '#e6e0d4', wide: 1.24, shoe: '#2a2420', lap: ['#8f9db4', '#eef1f6', 'ikat']},
  ustC: {skin: '#c8915f', hair: '#1e1612', hairStyle: 'part', hat: 'turban', hatCol: '#f6f4ee', hatBand: '#8a8a98', outfit: 'koko', main: '#f4f2ec', second: '#dedad0', accent: '#c4beb2', pants: '#f4f2ec', wide: 0.98, shoe: '#5a4636', lap: ['#f4f2ec', '#d8d3c8', 'plain']},
  ustD: {skin: '#b88058', hair: '#1e1612', hairStyle: 'part', hat: 'peci', hatCol: '#1e1a22', outfit: 'koko', main: '#ecebf0', second: '#d6d4de', accent: '#3a3a44', pants: '#26242c', sarung: '#f2f0ea', glasses: true, wide: 0.96, shoe: '#2a2420', lap: ['#f4f2ec', '#1e1c22', 'bold']},
  ustX: {skin: '#c8946a', hair: '#1e1612', hairStyle: 'part', hat: 'kopiah', hatCol: '#fbfaf6', hatBand: '#d8d6d0', outfit: 'koko', main: '#2f9a6a', second: '#f4e6b8', accent: '#f4e6b8', embro: '#f2c94c', pants: '#3a3a48', beard: true, wide: 1.08, shoe: '#2a2420'},
  // WAPRES poster (2026-12-11): the two MPR vice-president candidates as stick figures (formal MPR dress: dark suit, white shirt, tie;
  // No. 1 with the black peci and a fuller, wider face; No. 2 bare-headed with a neat side part, navy suit), and Bedul in his
  // luxury suit (purple jacket, gold watch / buttons / pocket square, white cuffs, shiny shoes).
  amran: {skin: '#b47c52', hair: '#141012', hairStyle: 'part', hat: 'peci', hatCol: '#17151c', outfit: 'suit', main: '#1c1e27', second: '#f8f6f0', accent: '#c8202f', pants: '#1a1b22', btn: '#2a2c36', pocket: '#f8f6f0', cuff: '#f8f6f0', shine: true, wide: 1.16, shoe: '#120f16'},
  sugiono: {skin: '#e0b48c', hair: '#141012', hairStyle: 'crop', outfit: 'suit', main: '#1d2a48', second: '#f8f6f0', accent: '#3f78c8', pants: '#18223a', btn: '#2a3656', pocket: '#f8f6f0', cuff: '#f8f6f0', shine: true, wide: 1.0, shoe: '#120f16'},
  // HILANG_BEAT (two-photo beat edit): elevator pair (headphones + cardigan / headband + white blouse) and the black-tie pair
  liftman: {skin: '#f0d2b4', hair: '#4a2c1e', hairStyle: 'crop', hat: 'phones', hatCol: '#26232b', outfit: 'suit', main: '#9c958c', second: '#f4f2ec', accent: '#c8505a', pants: '#6a6660', btn: '#7a746c', shoe: '#2a1d1a'},
  liftgirl: {skin: '#f8e2cc', hair: '#2a1a14', hairStyle: 'long', hat: 'aband', hatCol: '#8fb8e0', outfit: 'dress', main: '#f7f5ef', second: '#f7f5ef', accent: '#d8d4cc', scale: 0.95, shoe: '#2a1d1a'},
  tuxman: {skin: '#e3b48a', hair: '#141012', hairStyle: 'pompadour', outfit: 'suit', main: '#18171d', second: '#f8f6f0', accent: '#141318', pants: '#16151b', sqGlasses: true, btn: '#2a2930', pocket: '#18171d', cuff: '#f8f6f0', wide: 1.06, shoe: '#0f0e13'},
  sequin: {skin: '#f0caa6', hair: '#1e1612', hairStyle: 'long', outfit: 'dress', main: '#b8ae9e', second: '#d8cfbe', accent: '#8a8072', dots: '#f4ecd8', scale: 0.93, shoe: '#2a1d1a'},
  // KEBET (bapak-bapak ngebetin baju): two rich golfers (polo + white cap), two bapak-bapak playing chess at the crossroads
  // (white singlet + checked sarung / batik shirt), the bapak with his faded red striped shirt rolled up over his belly, a hooded robed figure
  golfA: {skin: '#f0cfae', hair: '#c8c6cc', hairStyle: 'part', hat: 'cap', hatCol: '#fbfaf6', outfit: 'tee', print: 'none', main: '#2fb0a0', second: '#2fb0a0', accent: '#fbfaf6', pants: '#f2ead6', mustache: true, watchCol: '#f2c94c', wide: 1.12, shoe: '#fbfaf6'},
  golfB: {skin: '#e8c09a', hair: '#1e1612', hairStyle: 'slick', hat: 'cap', hatCol: '#1f3a6a', outfit: 'tee', print: 'none', main: '#f2c94c', second: '#f2c94c', accent: '#1f3a6a', pants: '#26324e', shades: true, watchCol: '#e6e6ee', shoe: '#fbfaf6'},
  caturA: {skin: '#c8915f', hair: '#2a2024', hairStyle: 'part', hat: 'peci', hatCol: '#1e1a22', outfit: 'tee', print: 'none', main: '#f6f4ee', second: '#f6f4ee', accent: '#f6f4ee', pants: '#2f6f73', sarung: '#1f4a50', mustache: true, wide: 1.06, shoe: '#5a3a22'},
  caturB: {skin: '#b88058', hair: '#dedbe4', hairStyle: 'part', outfit: 'koko', main: '#3a7ac8', second: '#f2c94c', accent: '#f2c94c', embro: '#f2c94c', pants: '#8a3a2a', sarung: '#5a1a12', glasses: true, shoe: '#5a3a22'},
  kebet: {skin: '#f4e8dc', hair: '#1e1612', hairStyle: 'crop', outfit: 'tee', print: 'none', main: '#f4e8dc', second: '#f4e8dc', accent: '#f4e8dc', kebet: true, bare: true, held: ['#d98a84', '#f2dcd2'], pants: '#3a3a48', sarung: '#262430', mustache: true, wide: 1.32, shoe: '#5a3a22'},
  rahib: {skin: '#f4ece4', hair: '#dedbe4', hairStyle: 'part', hat: 'hood', hatCol: '#5a3e2c', outfit: 'dress', main: '#5a3e2c', second: '#c8a878', accent: '#c8a878', robe: true, wide: 1.04, shoe: '#2a1d1a'},
  // WANCOY AZAN (2026-12-15): Wancoy and Bedul in an Indonesian high-school uniform (white shirt, grey trousers, yellow OSIS badge),
  // a khaki civil-servant teacher with a black peci
  wancoysma: {skin: '#e3b48a', hair: '#17141c', hairStyle: 'crop', outfit: 'suit', main: '#f8f7f2', second: '#f8f7f2', accent: '#8e939e', pants: '#7f848f', btn: '#ffffff', pocket: '#f2b234', wide: 1.2, shoe: '#1a1618'},
  bedulsma: {skin: '#e8c09a', hair: '#1e1a26', hairStyle: 'pompadour', outfit: 'suit', main: '#f8f7f2', second: '#f8f7f2', accent: '#8e939e', pants: '#7f848f', btn: '#ffffff', pocket: '#f2b234', shades: true, wide: 1.04, shoe: '#1a1618'},
  nyomansma: {skin: '#c98d5e', hair: '#17141c', hairStyle: 'part', hat: 'udeng', hatCol: '#8a4a22', hatBand: '#f2c94c', outfit: 'suit', main: '#f8f7f2', second: '#f8f7f2', accent: '#8e939e', pants: '#7f848f', btn: '#ffffff', pocket: '#f2b234', glasses: true, wide: 1.0, shoe: '#1a1618'},
  // MONYET TRUK (podcast at a wooden table, black curtains; told story: Surapati skate spot, tahu gejrot) - hosts wear headphones (phones)
  topi: {skin: '#d9a57a', hair: '#1e1612', hairStyle: 'crop', hat: 'cap', hatCol: '#2f8a5a', outfit: 'tee', print: 'none', main: '#25242b', second: '#f4f1ea', accent: '#f4f1ea', pants: '#2a2a32', glasses: true, phonesCol: '#2a2830', wide: 1.16, shoe: '#2a2a30'},
  pencerita: {skin: '#c98e60', hair: '#141018', hairStyle: 'gondrong', outfit: 'tee', print: 'none', main: '#1e1d24', second: '#f4f1ea', accent: '#e8e4da', pants: '#2a2a32', sqGlasses: true, mustache: true, phonesCol: '#2a2830', wide: 1.0, shoe: '#2a2a30'},
  kopiahm: {skin: '#b98258', hair: '#141018', hairStyle: 'part', hat: 'kopiah', hatCol: '#fbfaf6', hatBand: '#d8d6d0', outfit: 'koko', main: '#8e2632', second: '#741d28', accent: '#f2e6d0', pants: '#2a2a32', beard: true, mustache: true, wide: 1.08, shoe: '#2a2420'},
  dimoy: {skin: '#e3b48a', hair: '#17141c', hairStyle: 'kid', outfit: 'tee', print: 'none', main: '#2fb3a6', second: '#f4f1ea', accent: '#ffd23a', pants: '#3a3a48', scale: 0.9, headK: 1.05, wide: 1.08, shoe: '#e8463a'},
  koboy: {skin: '#d2a074', hair: '#3a2418', hairStyle: 'part', hat: 'fedora', hatCol: '#c8904e', hatBand: '#5a3418', outfit: 'flannel', main: '#2f6fb0', second: '#f6f4ee', accent: '#ffd23a', pants: '#3a5a8a', mustache: true, wide: 1.02, shoe: '#6a3a1e'},
  wancoyh: {skin: '#e3b48a', hair: '#17141c', hairStyle: 'crop', outfit: 'tee', print: 'band', main: '#1f1e25', second: '#f4f1ea', accent: '#e8322a', pants: '#2a2a32', phonesCol: '#2a2830', wide: 1.2, shoe: '#2a2a30'},   // wancoyk in the studio, with headphones
  radit: {skin: '#c99068', hair: '#141018', hairStyle: 'crop', hat: 'hood', hatCol: '#d8c09c', outfit: 'tee', print: 'none', main: '#e0cba8', second: '#c9b18a', accent: '#b89e78', pants: '#1c1b22', mustache: true, goatee: true, limbCol: FACE, hoodie: true, wide: 1.02, shoe: '#f3b8c4'},   // HAJI BOLOT: storyteller, cream hoodie with the hood up, black shorts, pink sneakers
  awwe: {skin: '#c48a5e', hair: '#141018', hairStyle: 'crop', outfit: 'tee', print: 'retro', main: '#1a191f', second: '#f4f1ea', accent: '#ff5a3c', pants: '#1c1b22', phonesCol: '#c9a24a', watchCol: '#2a2a30', limbCol: FACE, wide: 1.3, shoe: '#1a1a20'},   // big guy, gold headphones, colourful retro-car print tee
  pican: {skin: '#c99068', hair: '#141018', hairStyle: 'kid', outfit: 'tee', print: 'logo', main: '#1a191f', second: '#f4f1ea', accent: '#e8322a', pants: '#1c1b22', phonesCol: '#2a2830', glasses: true, watchCol: '#d62a2a', limbCol: FACE, wide: 1.2, shoe: '#f4f1ea'},   // curly hair, glasses, black headphones, white chest logo tee, red watch
  bolot: {skin: '#c08a60', hair: '#d4d2d8', hairStyle: 'part', hat: 'peci', hatCol: '#1a171e', outfit: 'koko', main: '#f6f2e8', second: '#e8dfca', accent: '#c9a24a', embro: '#c9a24a', pants: '#2a2a34', mustache: true, limbCol: FACE, wide: 1.08, shoe: '#2a2420'},   // the senior comedian: black peci, cream koko, grey sideburns, moustache
  penemu: {skin: '#d6a47a', hair: '#141018', hairStyle: 'part', hat: 'cap', hatCol: '#2f8a7a', outfit: 'tee', print: 'none', main: '#f08a24', second: '#f4f1ea', accent: '#2f8a7a', pants: '#3a5482', limbCol: FACE, wide: 1.04, shoe: '#f4f1ea'},   // a passer-by who finds the phone
  // RONALDO TEBET (football podcast at a big cream desk; told story: Ronaldo's World Cup final, Euro 2016, the PSPT Tebet pitch). All limbs = face white.
  gbA: {skin: '#b98258', hair: '#141018', hairStyle: 'slick', outfit: 'suit', noTie: true, main: '#1b1b22', second: '#fbfaf6', accent: '#fbfaf6', pants: '#17171d', shades: true, mustache: true, btn: '#3a3944', pocket: '#1b1b22', cuff: '#fbfaf6', limbCol: FACE, wide: 1.04, shoe: '#121118'},   // left end: slick hair, black shades, thin moustache, black suit
  gbB: {skin: '#d2a074', hair: '#17141c', hairStyle: 'crop', outfit: 'suit', noTie: true, main: '#2c3742', second: '#fffdf6', accent: '#fffdf6', pants: '#222a33', shades: true, btn: '#46535f', pocket: '#2c3742', cuff: '#fffdf6', limbCol: FACE, wide: 1.06, shoe: '#121118'},   // buzz cut, black shades, charcoal-blue suit
  gbC: {skin: '#d9a57a', hair: '#17141c', hairStyle: 'crop', hat: 'cap', hatCol: '#26252d', capLogo: true, outfit: 'tee', print: 'none', zip: true, main: '#232229', second: '#c8ccd6', accent: '#c8ccd6', pants: '#1c1b22', goatee: true, chinTuft: true, limbCol: FACE, wide: 1.14, shoe: '#121118'},   // black cap, black zip jacket, goatee
  gbD: {skin: '#e0b088', hair: '#17141c', hairStyle: 'kid', headShades: true, outfit: 'suit', noTie: true, main: '#1a1920', second: '#d9d2ee', accent: '#d9d2ee', pants: '#17161c', btn: '#3a3944', pocket: '#1a1920', cuff: '#d9d2ee', watchCol: '#c8ccd6', limbCol: FACE, wide: 1.18, shoe: '#121118'},   // big guy, curly hair with shades pushed up, lilac shirt
  gbBt: {skin: '#d2a074', hair: '#17141c', hairStyle: 'crop', outfit: 'tee', print: 'none', jersey: {kind: 'pspt', num: '9', trim: '#16151b'}, main: '#b8f03a', second: '#16151b', accent: '#16151b', pants: '#1f1e26', shades: true, limbCol: FACE, wide: 1.06, shoe: '#ff5a3c'},   // the same host at football training
  cr7: {skin: '#d2a074', hair: '#120f14', hairStyle: 'crop', quiff: true, outfit: 'tee', print: 'none', jersey: {kind: 'por', num: '7', trim: '#1f7f78', name: 'RONALDO'}, main: '#c01f33', second: '#ffffff', accent: '#ffd23a', pants: '#a81a2c', armband: ['#f8f8fb', '#2f5fd0'], limbCol: FACE, wide: 1.02, scale: 1.05, shoe: '#f6f4ee'},
  por8: {skin: '#c8915f', hair: '#2a1a14', hairStyle: 'part', outfit: 'tee', print: 'none', jersey: {kind: 'por', num: '8', trim: '#1f7f78', name: 'BRUNO'}, main: '#c01f33', second: '#ffffff', accent: '#ffd23a', pants: '#a81a2c', limbCol: FACE, shoe: '#ffd23a'},
  por11: {skin: '#8a5a3a', hair: '#17141c', hairStyle: 'kid', outfit: 'tee', print: 'none', jersey: {kind: 'por', num: '11', trim: '#1f7f78', name: 'JOAO'}, main: '#c01f33', second: '#ffffff', accent: '#ffd23a', pants: '#a81a2c', limbCol: FACE, shoe: '#2f6fd0'},
  put5: {skin: '#e0b088', hair: '#5a3a22', hairStyle: 'part', outfit: 'tee', print: 'none', jersey: {kind: 'put', num: '5', trim: '#2f6fd0'}, main: '#f6f5f0', second: '#2f6fd0', accent: '#2f6fd0', pants: '#2f6fd0', limbCol: FACE, shoe: '#1a1920'},
  put9: {skin: '#c8915f', hair: '#17141c', hairStyle: 'slick', outfit: 'tee', print: 'none', jersey: {kind: 'put', num: '9', trim: '#2f6fd0'}, main: '#f6f5f0', second: '#2f6fd0', accent: '#2f6fd0', pants: '#2f6fd0', mustache: true, limbCol: FACE, wide: 1.06, shoe: '#e2312b'},
  fra10: {skin: '#7a4e34', hair: '#17141c', hairStyle: 'crop', outfit: 'tee', print: 'none', jersey: {kind: 'fra', num: '10', trim: '#ffffff'}, main: '#2347a8', second: '#ffffff', accent: '#e2312b', pants: '#f6f5f0', limbCol: FACE, shoe: '#ffd23a'},
  fra6: {skin: '#e0b088', hair: '#8a5a2a', hairStyle: 'pompadour', outfit: 'tee', print: 'none', jersey: {kind: 'fra', num: '6', trim: '#ffffff'}, main: '#2347a8', second: '#ffffff', accent: '#e2312b', pants: '#f6f5f0', beard: true, limbCol: FACE, shoe: '#1a1920'},
  wasit: {skin: '#d9a57a', hair: '#8a8690', hairStyle: 'crop', outfit: 'tee', print: 'none', jersey: {kind: 'ref', num: '', trim: '#16151b'}, main: '#ffe03a', second: '#16151b', accent: '#16151b', pants: '#16151b', watchCol: '#16151b', limbCol: FACE, wide: 1.02, shoe: '#16151b'},
  medisA: {skin: '#c8915f', hair: '#17141c', hairStyle: 'part', hat: 'cap', hatCol: '#ffffff', outfit: 'tee', print: 'none', vestTxt: 'MEDIS', main: '#ff7a1f', second: '#dfe6ee', accent: '#ffffff', pants: '#26324e', limbCol: FACE, wide: 1.06, shoe: '#f6f4ee'},
  medisB: {skin: '#e0b088', hair: '#2a1a14', hairStyle: 'bun', outfit: 'tee', print: 'none', vestTxt: 'MEDIS', main: '#ff7a1f', second: '#dfe6ee', accent: '#ffffff', pants: '#26324e', limbCol: FACE, wide: 0.98, shoe: '#f6f4ee'},
  pelatih: {skin: '#b88058', hair: '#8a8690', hairStyle: 'part', hat: 'cap', hatCol: '#e2312b', outfit: 'tee', print: 'none', jersey: {kind: 'polo', num: '', trim: '#ffffff', name: 'PSPT TEBET'}, main: '#1f6fd6', second: '#ffffff', accent: '#ffd23a', pants: '#26252e', mustache: true, watchCol: '#c8ccd6', limbCol: FACE, wide: 1.28, shoe: '#f6f4ee'},   // the pitch keeper / coach of the neighbourhood club
  kidA: {skin: '#c8915f', hair: '#17141c', hairStyle: 'crop', outfit: 'tee', print: 'none', jersey: {kind: 'pspt', num: '10', trim: '#1b1a21'}, main: '#a9b3c4', second: '#1b1a21', accent: '#1b1a21', pants: '#1b1a21', limbCol: FACE, scale: 0.8, headK: 1.08, shoe: '#e2312b'},
  kidB: {skin: '#d9a57a', hair: '#17141c', hairStyle: 'kid', outfit: 'tee', print: 'none', jersey: {kind: 'pspt', num: '8', trim: '#16151b'}, main: '#b8f03a', second: '#16151b', accent: '#16151b', pants: '#1b1a21', limbCol: FACE, scale: 0.76, headK: 1.1, shoe: '#2f6fd0'},
  kidC: {skin: '#b98258', hair: '#17141c', hairStyle: 'part', outfit: 'tee', print: 'none', jersey: {kind: 'pspt', num: '3', trim: '#1b1a21'}, main: '#a9b3c4', second: '#1b1a21', accent: '#1b1a21', pants: '#1b1a21', limbCol: FACE, scale: 0.78, headK: 1.08, shoe: '#ffd23a'},
  caleg: {skin: '#c8915f', hair: '#17141c', hairStyle: 'part', hat: 'peci', hatCol: '#17151c', outfit: 'suit', noTie: true, main: '#fbfaf6', second: '#fbfaf6', accent: '#7a3fd0', pants: '#1c1b22', btn: '#d8d4cc', pocket: '#fbfaf6', sash: ['#7a3fd0', '#ffd23a'], mustache: true, limbCol: FACE, wide: 1.24, shoe: '#121118'},   // a made-up campaigner (no real party)
  simpA: {skin: '#c8915f', hair: '#17141c', hairStyle: 'part', hat: 'band', hatCol: '#ffd23a', outfit: 'tee', print: 'none', main: '#7a3fd0', second: '#ffd23a', accent: '#ffd23a', pants: '#3a5482', limbCol: FACE, shoe: '#f6f4ee'},
  simpB: {skin: '#d9a57a', hair: '#2a1a14', hairStyle: 'long', outfit: 'tee', print: 'none', main: '#7a3fd0', second: '#ffd23a', accent: '#ffd23a', pants: '#3a5482', limbCol: FACE, scale: 0.95, shoe: '#ff5f96'},
  fanA: {skin: '#e0b088', hair: '#5a2a1a', hairStyle: 'long', outfit: 'tee', print: 'none', scarf: ['#1f8a4a', '#e2312b'], main: '#c01f33', second: '#ffffff', accent: '#ffd23a', pants: '#2a3a5a', limbCol: FACE, scale: 0.96, shoe: '#f6f4ee'},
  fanB: {skin: '#c8915f', hair: '#17141c', hairStyle: 'kid', outfit: 'tee', print: 'none', scarf: ['#e2312b', '#1f8a4a'], main: '#1f8a4a', second: '#ffffff', accent: '#ffd23a', pants: '#2a3a5a', mustache: true, limbCol: FACE, wide: 1.16, shoe: '#f6f4ee'},
  pencs: {skin: '#c98e60', hair: '#141018', hairStyle: 'gondrong', outfit: 'tee', print: 'none', main: '#1e1d24', second: '#f4f1ea', accent: '#e8e4da', pants: '#2a2a32', sqGlasses: true, mustache: true, wide: 1.0, shoe: '#2a2a30'},
  pakguru: {skin: '#c99468', hair: '#1e1612', hairStyle: 'part', hat: 'peci', hatCol: '#1e1a22', outfit: 'suit', main: '#b99a62', second: '#d8c08a', accent: '#6a5432', pants: '#3a3a44', btn: '#e8c84a', pocket: '#6a5432', glasses: true, mustache: true, wide: 1.12, shoe: '#1a1618'},
  bedulvip: {skin: '#e8c09a', hair: '#1e1a26', hairStyle: 'pompadour', outfit: 'suit', main: '#17161d', second: '#e9b82e', accent: '#f2c230', pants: '#141319', shades: true, wide: 1.06, watchCol: '#f2c94c', btn: '#f2c94c', pocket: '#f2c94c', pin: 'rgba(255,255,255,.06)', cuff: '#f2c94c', shine: true, shoe: '#0f0e13'},
  dimas: {skin: '#f0d2b6', hair: '#2a1f1a', hairStyle: 'slick', hat: 'boater', hatCol: '#f6d24a', hatBand: '#e2312b', outfit: 'vest', main: '#ff7a3d', second: '#fff4d6', accent: '#1fa5a0', pants: '#2f8fbf', shoe: '#c24a2a'},
  sinta: {skin: '#fbeadb', hair: '#3a2218', hairStyle: 'wave', hat: 'cloche', hatCol: '#fff1d0', hatBand: '#ff5f8a', outfit: 'dress', main: '#ff5f8a', second: '#fff4d6', accent: '#1fa5a0', dots: '#ffe3ec', scale: 0.97, shoe: '#c24a2a'},
  nelayan: {skin: '#d9a982', hair: '#d8d4cc', hairStyle: 'part', hat: 'boater', hatCol: '#d6b06a', hatBand: '#1f6fa0', outfit: 'overalls', main: '#2f7fb8', second: '#f4ead6', accent: '#f2b234', mustache: true, wide: 1.08, shoe: '#3a2620'},
  turis: {skin: '#f4dcc6', hair: '#4a2a1e', hairStyle: 'part', hat: 'cap', hatCol: '#f2c21a', outfit: 'suit', main: '#f2c21a', second: '#f4ead6', accent: '#2c3449', pants: '#2c3449', glasses: true, shoe: '#2a1d1a'},
  turis2: {skin: '#f8e6d6', hair: '#7a3b22', hairStyle: 'bob', hat: 'cloche', hatCol: '#e2312b', hatBand: '#ffffff', outfit: 'dress', main: '#e2312b', second: '#f4ead6', accent: '#2c3449', dots: '#ffd6d2', shoe: '#2a1d1a'},
  chairilm: {skin: '#e6b994', hair: '#1e1612', hairStyle: 'part', hat: 'cap', hatCol: '#e2312b', outfit: 'vest', main: '#8a7a5a', second: '#f4ead6', accent: '#f2b234', pants: '#5a4a3a', scale: 0.95, shoe: '#3a2620'},
  chairil: {skin: '#e6b994', hair: '#2a1f1a', hairStyle: 'slick', outfit: 'suit', main: '#1f4f8f', second: '#fff4d6', accent: '#f2b234', pants: '#1a2f55', mustache: true, wide: 1.1, shoe: '#16161c'},
  istri: {skin: '#f4d6bc', hair: '#2a1a14', hairStyle: 'bun', outfit: 'dress', main: '#2fae7a', second: '#fff4d6', accent: '#f2b234', dots: '#c8f0d8', scale: 0.96, shoe: '#7a3b22'},
  putrik: {skin: '#f4d6bc', hair: '#2a1a14', hairStyle: 'kid', outfit: 'dress', main: '#ff8a3d', second: '#fff4d6', accent: '#1fa5a0', dots: '#ffe0c2', scale: 0.62, headK: 1.12, shoe: '#c24a2a'},
  putri: {skin: '#f4d6bc', hair: '#2a1a14', hairStyle: 'wave', outfit: 'dress', main: '#ff5f8a', second: '#fff4d6', accent: '#7a3bd0', dots: '#ffe3ec', scale: 0.97, shoe: '#7a3bd0'},
  bedul: {skin: '#efcfae', hair: '#ff2f6f', hairStyle: 'mohawk', outfit: 'suit', main: '#26232e', second: '#e2312b', accent: '#e2312b', pants: '#2f4f8f', studs: true, shoe: '#16161c'},
  beduljas: {skin: '#efcfae', hair: '#ff2f6f', hairStyle: 'mohawk', outfit: 'suit', main: '#7a3bd0', second: '#fff4d6', accent: '#f2b234', pants: '#3a2466', shoe: '#16161c'},
  chairilt: {skin: '#e6b994', hair: '#d8d4dc', hairStyle: 'slick', outfit: 'suit', main: '#1f4f8f', second: '#fff4d6', accent: '#e2312b', pants: '#1a2f55', mustache: true, glasses: true, wide: 1.12, shoe: '#16161c'},
  // "Runtuhnya Kekaisaran Mongol" cast (2026-12-04): khans in robes (deel) with fur-brim hats, soldiers in pointed helmets, Java, China, Russia
  jenghis: {skin: '#e8b88f', hair: '#2a1f1a', hairStyle: 'part', hat: 'khan', hatCol: '#c8322a', hatBand: '#7a5232', outfit: 'dress', main: '#d8322a', second: '#ffd23a', accent: '#f2b234', robe: true, mustache: true, wide: 1.12, shoe: '#3a2620'},
  kubilai: {skin: '#e8b88f', hair: '#2a1f1a', hairStyle: 'part', hat: 'khan', hatCol: '#2f5fbf', hatBand: '#7a5232', outfit: 'dress', main: '#2f6fd0', second: '#ffd23a', accent: '#e2312b', robe: true, mustache: true, wide: 1.06, shoe: '#3a2620'},
  ariq: {skin: '#e8b88f', hair: '#2a1f1a', hairStyle: 'part', hat: 'khan', hatCol: '#2f9a5a', hatBand: '#7a5232', outfit: 'dress', main: '#2fae6a', second: '#fff4d6', accent: '#8a2a3a', robe: true, mustache: true, wide: 1.06, shoe: '#3a2620'},
  prajurit1: {skin: '#e2b48e', hair: '#2a1f1a', hairStyle: 'part', hat: 'helm', hatCol: '#aab2c2', hatBand: '#7a4a2a', outfit: 'dress', main: '#a8683a', second: '#f2d8a0', accent: '#3a2620', robe: true, shoe: '#3a2620'},
  prajurit2: {skin: '#e2b48e', hair: '#2a1f1a', hairStyle: 'part', hat: 'helm', hatCol: '#aab2c2', hatBand: '#7a4a2a', outfit: 'dress', main: '#1f8a8a', second: '#f2d8a0', accent: '#3a2620', robe: true, mustache: true, shoe: '#3a2620'},
  prajurit3: {skin: '#e2b48e', hair: '#2a1f1a', hairStyle: 'part', hat: 'helm', hatCol: '#aab2c2', hatBand: '#7a4a2a', outfit: 'dress', main: '#9a2a3a', second: '#f2d8a0', accent: '#3a2620', robe: true, shoe: '#3a2620'},
  samurai: {skin: '#f0d2b6', hair: '#1e1612', hairStyle: 'bun', outfit: 'dress', main: '#2a3f8a', second: '#e8e2d0', accent: '#c8322a', robe: true, shoe: '#2a1d1a'},
  wijaya: {skin: '#d9a070', hair: '#1e1612', hairStyle: 'part', hat: 'blangkon', hatCol: '#6a3a1e', hatBand: '#f2b234', outfit: 'dress', main: '#8a4a1e', second: '#f4ead6', accent: '#c8322a', dots: '#f2c060', mustache: true, wide: 1.06, shoe: '#3a2620'},
  jawa1: {skin: '#d9a070', hair: '#1e1612', hairStyle: 'part', hat: 'blangkon', hatCol: '#3a2a5a', hatBand: '#f2b234', outfit: 'vest', main: '#2f8a5a', second: '#f4ead6', accent: '#f2b234', pants: '#6a3a1e', shoe: '#3a2620'},
  jawa2: {skin: '#d9a070', hair: '#1e1612', hairStyle: 'part', hat: 'blangkon', hatCol: '#6a3a1e', hatBand: '#ffd23a', outfit: 'vest', main: '#d85a2a', second: '#f4ead6', accent: '#2f6f4a', pants: '#3a2a5a', mustache: true, shoe: '#3a2620'},
  kediri: {skin: '#d9a070', hair: '#1e1612', hairStyle: 'part', hat: 'blangkon', hatCol: '#2a1a3a', hatBand: '#d8c0f0', outfit: 'dress', main: '#6a3a9a', second: '#f4ead6', accent: '#2a1a3a', dots: '#d8c0f0', mustache: true, shoe: '#2a1d1a'},
  zhu: {skin: '#e8c09a', hair: '#1e1612', hairStyle: 'part', hat: 'straw', hatCol: '#e8c070', hatBand: '#a8803a', outfit: 'vest', main: '#8a8a7a', second: '#f4ead6', accent: '#5a4a3a', pants: '#4a4a40', shoe: '#3a2620'},
  rebel1: {skin: '#e8c09a', hair: '#1e1612', hairStyle: 'part', hat: 'band', hatCol: '#e2312b', outfit: 'vest', main: '#7a5a3a', second: '#f4ead6', accent: '#e2312b', pants: '#3a3a48', shoe: '#3a2620'},
  rebel2: {skin: '#e8c09a', hair: '#1e1612', hairStyle: 'part', hat: 'band', hatCol: '#e2312b', outfit: 'vest', main: '#5a6a7a', second: '#f4ead6', accent: '#e2312b', pants: '#4a3a2c', mustache: true, shoe: '#3a2620'},
  pejabat: {skin: '#e8b88f', hair: '#2a1f1a', hairStyle: 'part', hat: 'khan', hatCol: '#7a3bd0', hatBand: '#6a4a2e', outfit: 'dress', main: '#8a4ad0', second: '#ffd23a', accent: '#ffd23a', robe: true, mustache: true, wide: 1.1, shoe: '#3a2620'},
  akhmat: {skin: '#e8b88f', hair: '#2a1f1a', hairStyle: 'part', hat: 'khan', hatCol: '#e86a2a', hatBand: '#6a4a2e', outfit: 'dress', main: '#ff8a3d', second: '#fff4d6', accent: '#7a2f1c', robe: true, mustache: true, wide: 1.08, shoe: '#3a2620'},
  ivan: {skin: '#f2d4b8', hair: '#6a4a2a', hairStyle: 'part', hat: 'fur', hatCol: '#5a3a24', hatBand: '#e2312b', outfit: 'dress', main: '#c8102e', second: '#ffd23a', accent: '#ffd23a', robe: true, mustache: true, wide: 1.08, shoe: '#2a1d1a'},
  // "Badak Jawa ke Alas Purwo" cast (2026-12-04): park rangers in olive uniforms + ranger hats, a night poacher with a head lamp,
  // a wildlife vet in a white coat, an official in a black peci, a police officer in brown
  jagawana1: {skin: '#d9a070', hair: '#1e1612', hairStyle: 'part', hat: 'fedora', hatCol: '#8a7a3a', hatBand: '#3a4a22', outfit: 'suit', main: '#5f7f3a', second: '#e8dcb0', accent: '#f2b234', pants: '#4a5a2a', mustache: true, shoe: '#3a2620'},
  jagawana2: {skin: '#e2b48e', hair: '#2a1f1a', hairStyle: 'bob', hat: 'cap', hatCol: '#5f7f3a', outfit: 'suit', main: '#6f8f42', second: '#e8dcb0', accent: '#e86a2a', pants: '#4a5a2a', scale: 0.97, shoe: '#3a2620'},
  pemburu: {skin: '#c8946a', hair: '#1e1612', hairStyle: 'part', hat: 'lamp', hatCol: '#2a2a30', hatBand: '#ffe066', outfit: 'vest', main: '#3a3a44', second: '#5a5a66', accent: '#8a2a2a', pants: '#2a2a32', mustache: true, shoe: '#1a1618'},
  dokter: {skin: '#f0d2b6', hair: '#2a1f1a', hairStyle: 'bob', outfit: 'suit', main: '#f6f6f2', second: '#3fb8b0', accent: '#3fb8b0', pants: '#2f6f8a', glasses: true, shoe: '#2a1d1a'},
  menteri: {skin: '#d9a070', hair: '#2a1f1a', hairStyle: 'part', hat: 'peci', hatCol: '#1e1a22', outfit: 'suit', main: '#b8482a', second: '#f4ead6', accent: '#ffd23a', pants: '#2c2c36', mustache: true, wide: 1.12, shoe: '#1a1618'},
  polisi: {skin: '#d9a070', hair: '#1e1612', hairStyle: 'part', hat: 'cap', hatCol: '#6a4a2a', outfit: 'suit', main: '#8a6a3a', second: '#f4ead6', accent: '#ffd23a', pants: '#5a4024', shoe: '#1a1618'},
  // "Bedul jemput pacar" cast (2026-12-07): Bedul (revised) clean-shaven with a slick rock'n'roll pompadour, black shades and a black punk-band tee; his girlfriend with
  // long straight hair, an elegant pink dress, gold belt and pearls; the mansion guard; the pecel lele seller
  bedulg: {skin: '#e8c09a', hair: '#1e1a26', hairStyle: 'pompadour', outfit: 'tee', main: '#2b2a33', second: '#9ef01a', accent: '#ff3d8b', pants: '#3a5f9a', shades: true, wide: 1.06, shoe: '#2a1d1a'},
  pacar: {skin: '#f6dcc4', hair: '#1e1412', hairStyle: 'long', outfit: 'dress', main: '#ff5f96', second: '#ffe3ee', accent: '#f2c040', pearls: true, scale: 0.97, shoe: '#f2c040'},
  satpam: {skin: '#d9a070', hair: '#1e1612', hairStyle: 'part', hat: 'cap', hatCol: '#1f2a4a', outfit: 'suit', main: '#eef0f6', second: '#d4d8e2', accent: '#1f2a4a', pants: '#1f2a4a', mustache: true, wide: 1.1, shoe: '#16161c'},
  penjual: {skin: '#c8946a', hair: '#1e1612', hairStyle: 'part', hat: 'band', hatCol: '#ff8a3d', outfit: 'suit', main: '#2f9a5a', second: '#f4ead6', accent: '#f2b234', pants: '#3a3a48', apron: true, mustache: true, wide: 1.06, shoe: '#3a2620'},
  // "Podcast nabung 15 juta" cast (2026-12-07): Wancoy (stocky, short bleached crop with faded dark sides, black tee with an original white
  // pigeon-and-ribbon print, dark shorts) and Rico (purple cap, black tee with a small yellow cat badge, grey trousers). Gofar is played by 'bedulg'.
  wancoy: {skin: '#d9a77c', hair: '#f2d06a', hairStyle: 'crop', outfit: 'tee', print: 'bird', main: '#26252c', second: '#f4f1ea', accent: '#f2b234', pants: '#3a3a42', wide: 1.16, bigArms: true, shoe: '#2a2a30'},
  rico: {skin: '#c8915f', hair: '#1e1612', hairStyle: 'part', hat: 'cap', hatCol: '#7a5ae0', outfit: 'tee', print: 'cat', main: '#26252c', second: '#f4f1ea', accent: '#ffd23a', pants: '#8a8a96', scale: 0.98, shoe: '#f4f4f4'},
  // "Ope mau nikah" cast (2026-12-08): Ope (abang-abangan: black shoulder-length mane, black shades, open red plaid flannel over a white tank,
  // thick gold chain, thin mustache, a toothpick, faded jeans, flip-flops), the ibu in a teal daster, Pak RT in a peci + batik-orange shirt
  ope: {skin: '#c99a6e', hair: '#17141c', hairStyle: 'gondrong', outfit: 'flannel', main: '#d8322a', second: '#f6f4ee', accent: '#f2c230', pants: '#4a74b0', shades: true, mustache: true, chain: true, pick: true, wide: 0.96, scale: 1.03, shoe: '#e8463a'},
  ibu: {skin: '#e0b08a', hair: '#241a16', hairStyle: 'bun', outfit: 'dress', main: '#22a59a', second: '#fff1d6', accent: '#ff7a5a', dots: '#ffd8a0', wide: 1.12, scale: 0.97, shoe: '#e86a5a'},
  pakrt: {skin: '#c8946a', hair: '#2a1f1a', hairStyle: 'part', hat: 'peci', hatCol: '#1e1a22', outfit: 'suit', main: '#e8862a', second: '#fff4d6', accent: '#7a2f1c', pants: '#3a3a48', mustache: true, glasses: true, wide: 1.1, shoe: '#3a2620'},
  // "Ucus" cast (2026-12-08): Wancoy as he tells it on the podcast - face and build from the user's photo (round broad face, short black
  // spiky crop, stocky), in a black band tee with an original guitar-and-lightning print (the user asked: no batik); his wife (office
  // worker, purple dress, bob) and their little kid (teal striped shirt, yellow shorts)
  wancoyk: {skin: '#e3b48a', hair: '#17141c', hairStyle: 'crop', outfit: 'tee', print: 'band', main: '#1f1e25', second: '#f4f1ea', accent: '#e8322a', pants: '#2a2a32', wide: 1.2, shoe: '#2a2a30'},
  istriw: {skin: '#ecc8a6', hair: '#2a1a16', hairStyle: 'bob', outfit: 'dress', main: '#8a5ae0', second: '#fff4d6', accent: '#ffd23a', scale: 0.96, shoe: '#3a2a4a'},
  anakw: {skin: '#ecc8a6', hair: '#1e1a22', hairStyle: 'kid', outfit: 'kid', main: '#3fc8b8', second: '#f2b234', accent: '#ff5f96', scale: 0.6, headK: 1.14, shoe: '#e8463a'},
  // "Bedul jadi wapres" cast (2026-12-09): punk Bedul (pink mohawk, studded black jacket) now with black shades; Bedul as vice-president in a black
  // state suit with gold tie, gold pocket square, red-white pin and a gold luxury watch - first still with the pink mohawk, then the black pompadour;
  // three presidential guards (black suits, black ties, shades, earpiece cord)
  bedulp: {skin: '#efcfae', hair: '#ff2f6f', hairStyle: 'mohawk', outfit: 'suit', main: '#26232e', second: '#e2312b', accent: '#e2312b', pants: '#2f4f8f', studs: true, shades: true, shoe: '#16161c'},
  bedulvm: {skin: '#efcfae', hair: '#ff2f6f', hairStyle: 'mohawk', outfit: 'suit', main: '#1b1d29', second: '#fbf8f0', accent: '#f2c040', pants: '#1b1d29', shades: true, lux: true, watch: true, shoe: '#101014'},
  bedulvp: {skin: '#efcfae', hair: '#1e1a26', hairStyle: 'pompadour', outfit: 'suit', main: '#1b1d29', second: '#fbf8f0', accent: '#f2c040', pants: '#1b1d29', shades: true, lux: true, watch: true, shoe: '#101014'},
  paspam1: {skin: '#d9a070', hair: '#17141c', hairStyle: 'crop', outfit: 'suit', main: '#17181f', second: '#f4f6fa', accent: '#17181f', pants: '#17181f', shades: true, ear: true, wide: 1.14, shoe: '#0e0e12'},
  paspam2: {skin: '#c8946a', hair: '#17141c', hairStyle: 'crop', outfit: 'suit', main: '#17181f', second: '#f4f6fa', accent: '#17181f', pants: '#17181f', shades: true, ear: true, wide: 1.1, shoe: '#0e0e12'},
  paspam3: {skin: '#e6b994', hair: '#17141c', hairStyle: 'crop', outfit: 'suit', main: '#17181f', second: '#f4f6fa', accent: '#17181f', pants: '#17181f', shades: true, ear: true, wide: 1.18, shoe: '#0e0e12'},
  // ROBOT (robot-robotan di kelas, 2026-12-14): Bedul in SMA white-grey (pompadour + shades as VP Bedul), classmates Ade / Budi / extras,
  // the economics teacher (batik-dot dress, bun, glasses), the BP counsellor (khaki safari, moustache), a rocker guest (long hair, shades)
  bedulsma_r1: {skin: '#efcfae', hair: '#1e1a26', hairStyle: 'pompadour', outfit: 'suit', sma: true, main: '#fbfbf6', second: '#fbfbf6', accent: '#8a8e98', pants: '#7c818c', shades: true, shoe: '#16161c'},
  ade: {skin: '#c8915f', hair: '#17141c', hairStyle: 'crop', outfit: 'suit', sma: true, main: '#fbfbf6', second: '#fbfbf6', accent: '#8a8e98', pants: '#7c818c', wide: 1.02, scale: 0.98, shoe: '#16161c'},
  budi: {skin: '#e6b994', hair: '#2a1f1a', hairStyle: 'part', outfit: 'suit', sma: true, main: '#fbfbf6', second: '#fbfbf6', accent: '#8a8e98', pants: '#7c818c', glasses: true, wide: 1.16, shoe: '#16161c'},
  buguru: {skin: '#e0b08a', hair: '#241a16', hairStyle: 'bun', outfit: 'dress', main: '#b8452a', second: '#fff1d6', accent: '#f2b234', dots: '#ffd27a', glasses: true, wide: 1.1, scale: 0.98, shoe: '#5a2a1a'},
  pakbp: {skin: '#c8946a', hair: '#1e1612', hairStyle: 'part', outfit: 'suit', main: '#a88a52', second: '#f1e4c4', accent: '#5a3a1e', pants: '#5a4a32', mustache: true, glasses: true, wide: 1.14, shoe: '#2a1d1a'},
  siswi1: {skin: '#f0d2b6', hair: '#2a1a14', hairStyle: 'bob', outfit: 'dress', sma: true, main: '#fbfbf6', second: '#fbfbf6', accent: '#8a8e98', pants: '#7c818c', scale: 0.96, shoe: '#16161c'},
  siswi2: {skin: '#d9a77c', hair: '#1e1612', hairStyle: 'long', outfit: 'dress', sma: true, main: '#fbfbf6', second: '#fbfbf6', accent: '#8a8e98', pants: '#7c818c', scale: 0.95, shoe: '#16161c'},
  siswa1: {skin: '#d9a070', hair: '#17141c', hairStyle: 'kid', outfit: 'suit', sma: true, main: '#fbfbf6', second: '#fbfbf6', accent: '#8a8e98', pants: '#7c818c', scale: 0.97, shoe: '#16161c'},
  siswa2: {skin: '#f0cfae', hair: '#3a2418', hairStyle: 'slick', outfit: 'suit', sma: true, main: '#fbfbf6', second: '#fbfbf6', accent: '#8a8e98', pants: '#7c818c', shoe: '#16161c'},
  bimbim: {skin: '#e8c09a', hair: '#17141c', hairStyle: 'gondrong', outfit: 'suit', main: '#17141c', second: '#2e2c36', accent: '#17141c', pants: '#24273a', shades: true, studs: true, scale: 1.04, shoe: '#101014'},
  // "Nyang mane ruangannye" (2026-12-15): BAPAK ADE, Ade's dad (the wali in the BP room): okem rocker dad - a dark fedora with a red band,
  // a black mullet (short top, long at the nape), bloodshot red eyes, a thin moustache, an open turquoise plaid shirt unbuttoned down to
  // the chest (bare chest + gold chain), dark jeans, brown boots. Generic look, no real person's face / logo.
  bapakade: {skin: '#c08a5c', hair: '#1a1418', hairStyle: 'mullet', hat: 'fedora', hatCol: '#2e2622', hatBand: '#d8322a', outfit: 'flannel', main: '#16a59c', second: '#c08a5c', accent: '#f2c230', pants: '#2c3c66', bare: true, chain: true, mustache: true, redEye: true, wide: 1.06, scale: 1.05, shoe: '#5a3420'},
  // SIRO podcast (siro-kiper, 2026-12-15): four friends on a low sofa in a dark slat-wall studio, all in black tees with ORIGINAL prints
  // (no real band names or slogans): the storyteller dad (bleached crop, rooster print), the grey-haired friend (thick black frames,
  // retro bubble-block print, jeans, white sneakers), the friend in a backwards black cap with a green strap (white scrawl print),
  // the friend with thick black frames and a black quiff (green leaf-panel print)
  pirang: {skin: '#d9a77c', hair: '#f2d06a', hairStyle: 'crop', outfit: 'tee', print: 'rooster', main: '#26252c', second: '#f4f1ea', accent: '#ffd23a', pants: '#4a5f8a', wide: 1.16, shoe: '#f4f4f4'},
  uban: {skin: '#e3b48a', hair: '#dcdce4', hairStyle: 'part', outfit: 'tee', print: 'retro_r1', main: '#26252c', second: '#f6e6c4', accent: '#e2452a', pants: '#2f4f8f', specs: true, wide: 1.1, shoe: '#f4f4f4'},
  topi_r1: {skin: '#c8915f', hair: '#17141c', hairStyle: 'part', hat: 'cap', hatCol: '#1c1b22', hatBand: '#3fd05a', capBack: true, outfit: 'tee', print: 'scrawl', main: '#26252c', second: '#f4f1ea', accent: '#3fd05a', pants: '#2a2a32', scale: 0.98, shoe: '#2a2a30'},
  kacamata: {skin: '#c8946a', hair: '#17141c', hairStyle: 'pompadour', outfit: 'tee', print: 'jungle', main: '#26252c', second: '#f4f1ea', accent: '#2fae5a', pants: '#24242c', specs: true, wide: 1.04, shoe: '#f4f4f4'},
  // KONTER (Konter Pulsa Buaya, 2026-12-15): Ustad Jojo = ustA_r1 from the ustadz reel (white knitted kopiah, white koko, thin chinstrap beard +
  // goatee + mustache); Bang Iwan BI, the phone-credit shop owner: black rock crop, black short-sleeve work shirt with red stitching + a yellow
  // lightning-bolt pin, blue jeans
  ustA_r1: {skin: '#c8915f', hair: '#1e1612', hairStyle: 'part', hat: 'kopiah', hatCol: '#fbfaf6', hatBand: '#d8d6d0', outfit: 'koko', main: '#f7f5ef', second: '#e4dfd2', accent: '#26242c', pants: '#ece8de', goatee: true, mustache: true, shoe: '#2a2420'},
  iwanbi: {skin: '#c8915f', hair: '#141218', hairStyle: 'crop', outfit: 'suit', work: true, main: '#25242c', second: '#ffd23a', accent: '#ff3b30', pants: '#2f5a9a', wide: 1.06, shoe: '#16161c'},
  // FERRARI (bedul-ferrari, 2026-12-17): two Beduls from the user's references - the VP (black peci, thick black frames, black state suit,
  // red tie, red-white pin) and the Ferrari-style team principal (black pompadour, thick frames, red team shirt with generic patches); the
  // "Rahayu" photo Bedul (black band tee, frames); Tuan Putri in a lilac lace kebaya (istana) and casual (pink open flannel over a white tee,
  // jeans); two generic drivers in red-white race suits (#16 wavy brown hair, #44 braids in a top bun + goatee); tifosi in red team shirts.
  // No real logos anywhere (generic shield with a tricolour band + star, blue-dot patch, SEKUT strip).
  bedulwp: {skin: '#efcfae', hair: '#1e1a26', hairStyle: 'slick', hat: 'peci', hatCol: '#17151b', outfit: 'suit', main: '#17181f', second: '#fbf8f0', accent: '#d8322a', pants: '#17181f', specs: true, lux: true, wide: 1.06, shoe: '#101014'},
  bedulf1: {skin: '#efcfae', hair: '#1e1a26', hairStyle: 'pompadour', outfit: 'tee', team: true, main: '#d8202a', second: '#fbf8f0', accent: '#f2c230', pants: '#1e1e26', specs: true, watch: true, wide: 1.06, shoe: '#16161c'},
  bedulrh: {skin: '#efcfae', hair: '#1e1a26', hairStyle: 'pompadour', outfit: 'tee', print: 'band', main: '#1f1e24', second: '#f4f1ea', accent: '#c8c4bc', pants: '#1c1c22', specs: true, watch: true, wide: 1.06, shoe: '#16161c'},
  putriwp: {skin: '#f4d6bc', hair: '#241612', hairStyle: 'wave', outfit: 'dress', main: '#b48fd8', second: '#f1e6fb', accent: '#f2c94c', dots: '#dccbf2', lace: true, scale: 0.97, shoe: '#7a3bd0'},
  putric: {skin: '#f4d6bc', hair: '#241612', hairStyle: 'wave', outfit: 'flannel', main: '#ff6f9e', second: '#fbf6ee', accent: '#ffd23a', pants: '#4a72b8', scale: 0.97, shoe: '#fbf6ee'},
  leclerc: {skin: '#f2d2b6', hair: '#5a3a26', hairStyle: 'pompadour', outfit: 'flight', race: '16', main: '#d8202a', second: '#fbf8f0', accent: '#f2c230', pants: '#d8202a', shoe: '#d8202a'},
  hamilton: {skin: '#8a5a3a', hair: '#17141c', hairStyle: 'bun', rows: true, outfit: 'flight', race: '44', main: '#d8202a', second: '#fbf8f0', accent: '#f2c230', pants: '#d8202a', goatee: true, mustache: true, shoe: '#d8202a'},
  tifosi1: {skin: '#e6b994', hair: '#2a1f1a', hairStyle: 'part', hat: 'cap', hatCol: '#d8202a', outfit: 'tee', team: true, main: '#d8202a', second: '#fbf8f0', accent: '#f2c230', pants: '#2f4f8a', wide: 1.12, shoe: '#2a2a30'},
  tifosi2: {skin: '#f4d6bc', hair: '#3a2418', hairStyle: 'wave', outfit: 'tee', team: true, main: '#e8262e', second: '#fbf8f0', accent: '#f2c230', pants: '#24242c', scale: 0.96, shoe: '#f4f4f4'},
  tifosi3: {skin: '#f2d2b6', hair: '#6a4a2a', hairStyle: 'kid', outfit: 'tee', team: true, main: '#d8202a', second: '#fbf8f0', accent: '#f2c230', pants: '#3a5f9a', scale: 0.66, headK: 1.12, shoe: '#f4f4f4'},
  mekanik: {skin: '#d9a070', hair: '#17141c', hairStyle: 'crop', outfit: 'flight', main: '#d8202a', second: '#26252c', accent: '#f2c230', wide: 1.08, shoe: '#16161c'},
  // TENDEAN (2026-12-18): Bos Tower (generic tycoon after ref 2: charcoal suit, white shirt, maroon tie, side part), Vincent the storyteller
  // (generic), 8 mercenaries in STREET-THUG clothes (no uniforms / no insignia): leather jackets, denim vests, bandanas, beanies, chains
  bostower: {skin: '#e8c4a0', hair: '#17141a', hairStyle: 'part', outfit: 'suit', main: '#4a4d5a', second: '#f8f6f0', accent: '#7a1f2e', pants: '#3f424e', wide: 1.14, shoe: '#16161c'},
  vincent: {skin: '#efcfae', hair: '#1e1612', hairStyle: 'crop', outfit: 'flannel', main: '#4f7d7a', second: '#f6f4ee', accent: '#c9a24a', pants: '#3d4a5e', glasses: true, wide: 1.04, scale: 1.03, shoe: '#e6e2d8'},
  preman1: {skin: '#d9a070', hair: '#17141c', hairStyle: 'crop', hat: 'beanie', hatCol: '#26252c', hatBand: '#3a3944', outfit: 'flannel', leather: true, main: '#1f1e24', second: '#8a3a32', accent: '#c8c4bc', pants: '#2a2a32', shades: true, goatee: true, wide: 1.12, shoe: '#16161c'},
  preman2: {skin: '#c99a6e', hair: '#17141c', hairStyle: 'part', hat: 'band', hatCol: '#8e2f2a', outfit: 'vest', main: '#4a5a6e', second: '#f4f1ea', accent: '#26252c', pants: '#26252c', shades: true, chain: true, mustache: true, wide: 1.1, shoe: '#2a2a30'},
  preman3: {skin: '#d9a77c', hair: '#1a1418', hairStyle: 'mullet', outfit: 'flannel', leather: true, main: '#7a4224', second: '#b8963e', accent: '#c8c4bc', pants: '#2a2a32', shades: true, mustache: true, watch: true, chain: true, wide: 1.12, shoe: '#3a2620'},
  preman4: {skin: '#c08a5c', hair: '#17141c', hairStyle: 'crop', outfit: 'tee', print: 'scrawl', main: '#26252c', second: '#f4f1ea', accent: '#9a3a30', pants: '#3e4656', bigArms: true, chain: true, shades: true, goatee: true, wide: 1.24, shoe: '#16161c'},
  preman5: {skin: '#e6b994', hair: '#17141c', hairStyle: 'crop', hat: 'cap', hatCol: '#b0643a', capBack: true, outfit: 'tee', print: 'retro_r1', main: '#5a7462', second: '#f4f1ea', accent: '#c2a050', pants: '#26252c', shades: true, wide: 1.08, shoe: '#f4f1ea'},
  preman6: {skin: '#d9a070', hair: '#17141c', hairStyle: 'part', hat: 'band', hatCol: '#17141c', outfit: 'flannel', main: '#8a3530', second: '#1f1e24', accent: '#b89448', pants: '#3e4656', mustache: true, goatee: true, wide: 1.12, shoe: '#2a2a30'},
  preman7: {skin: '#c99a6e', hair: '#17141c', hairStyle: 'crop', hat: 'beanie', hatCol: '#9a5a64', hatBand: '#7a3a48', outfit: 'vest', main: '#26252c', second: '#f4f1ea', accent: '#c8c4bc', pants: '#3d4a5e', bigArms: true, chain: true, shades: true, wide: 1.16, shoe: '#16161c'},
  preman8: {skin: '#e2b48e', hair: '#17141c', hairStyle: 'gondrong', outfit: 'flannel', leather: true, main: '#4a3e4e', second: '#26252c', accent: '#c8c4bc', pants: '#26252c', shades: true, mustache: true, wide: 1.1, shoe: '#16161c'},
  // flashback (ref 7): Bedul in a black suit + red tie, slick pompadour, no peci, no frames
  bedulsu: {skin: '#efcfae', hair: '#1e1a26', hairStyle: 'pompadour', outfit: 'suit', main: '#17181f', second: '#fbf8f0', accent: '#8a2a28', pants: '#17181f', lux: true, wide: 1.06, shoe: '#101014'},
  // MESSI (2026-12-20, "Messi dipanggil pulang magrib"): generic toons after the user's reference photos, kits without real marks (kit / num):
  // Messi (#10, short brown crop, full brown beard, white shirt with sky-blue stripes, black shorts, gold boots), his mother (ash-blonde wavy
  // hair, plain purple top), the Egyptian #2 centre-back (black crop, stubble, red shirt, white shorts), two Egypt team-mates, the Egypt
  // keeper (green #1), an Argentina team-mate (#7) and the referee (black shirt, gold badge)
  messi: {skin: '#ecc9a6', hair: '#5b3d27', hairStyle: 'crop', outfit: 'tee', kit: 'arg', num: '10', main: '#7aaed8', second: '#f5f5f1', accent: '#22335f', pants: '#1d1c22', beard: true, trim: true, scale: 0.95, shoe: '#c9a646'},
  ibumessi: {skin: '#f3d9c4', hair: '#d2b784', hairStyle: 'wave', outfit: 'tee', print: 'plain', main: '#5a4290', second: '#f5f2ea', accent: '#7c66b4', pants: '#2c3346', scale: 0.92, shoe: '#2a2630'},
  bekmesir: {skin: '#c9946c', hair: '#17120f', hairStyle: 'crop', outfit: 'tee', kit: 'egy', num: '2', main: '#c22a2e', second: '#8c1a1f', accent: '#151317', pants: '#efede6', wide: 1.06, scale: 1.04, shoe: '#efede6'},
  bedulmsr: {skin: '#efcfae', hair: '#1e1a26', hairStyle: 'pompadour', outfit: 'tee', kit: 'egy', num: '2', main: '#c22a2e', second: '#8c1a1f', accent: '#151317', pants: '#efede6', specs: true, wide: 1.06, shoe: '#efede6'},   // MESSI v2: BEDUL as Egypt's #2 (bedulg face, pompadour, thick frames)
  mesir2: {skin: '#b98660', hair: '#17120f', hairStyle: 'part', outfit: 'tee', kit: 'egy', num: '6', main: '#c22a2e', second: '#8c1a1f', accent: '#151317', pants: '#efede6', mustache: true, wide: 1.08, scale: 1.03, shoe: '#efede6'},
  mesir3: {skin: '#d6a27a', hair: '#211915', hairStyle: 'slick', outfit: 'tee', kit: 'egy', num: '17', main: '#c22a2e', second: '#8c1a1f', accent: '#151317', pants: '#efede6', scale: 1.0, shoe: '#efede6'},
  kipermsr: {skin: '#c4906a', hair: '#17120f', hairStyle: 'slick', outfit: 'tee', kit: 'gk', num: '1', main: '#2f6449', second: '#20463a', accent: '#121a16', pants: '#1c2620', wide: 1.08, scale: 1.08, shoe: '#26262a'},
  argb: {skin: '#e8c3a0', hair: '#2a1d16', hairStyle: 'mullet', outfit: 'tee', kit: 'arg', num: '7', main: '#7aaed8', second: '#f5f5f1', accent: '#22335f', pants: '#1d1c22', scale: 0.98, shoe: '#f2f0ea'},
  wasit_r1: {skin: '#efd2b8', hair: '#5e544c', hairStyle: 'part', outfit: 'tee', kit: 'ref', main: '#26282f', second: '#3b3e48', accent: '#d2b94a', pants: '#1c1d22', wide: 1.04, shoe: '#16161a'},
  // OBOR podcast (podcast-obor, 2026-12-21): three podcast hosts on two grey sofas, all in black over-ear headphones with corded handheld
  // mics (generic toons, no names / logos): A = big stocky host, short black crop, black tee with a small yellow ribbon mark, black shorts,
  // watch; B = chubby curly-haired host, black-rim glasses, black tee with a big original psychedelic print; C = the guest, slick black
  // hair, olive utility jacket over a white tee with a colourful print, black trousers. podCh = C at home / in the jokes (white gamis + black
  // peci); warga1 / warga2 = kampung neighbours (koko + sarung + peci / white kopiah).
  podA: {skin: '#c99a72', hair: '#17141c', hairStyle: 'crop', outfit: 'tee', print: 'mark', main: '#1f1e25', second: '#f4f1ea', accent: '#ffd23a', pants: '#1f1e25', watch: true, phones: true, wide: 1.24, shoe: '#26252c'},
  podB: {skin: '#e6bd96', hair: '#17141c', hairStyle: 'curly', outfit: 'tee', print: 'psyche', main: '#1f1e25', second: '#f4f1ea', accent: '#3fd0c8', pants: '#1f1e25', specs: true, watch: true, phones: true, wide: 1.2, shoe: '#f4f4f4'},
  podC: {skin: '#c8946a', hair: '#17141c', hairStyle: 'slick', outfit: 'flannel', utility: true, main: '#6b7448', second: '#f4f1ea', accent: '#ff5a3a', pants: '#1f1e25', phones: true, wide: 1.04, shoe: '#26252c'},
  podCh: {skin: '#c8946a', hair: '#17141c', hairStyle: 'slick', hat: 'peci', hatCol: '#17151b', outfit: 'koko', main: '#f6f3ea', second: '#e6e2d6', accent: '#c9b98a', pants: '#f6f3ea', wide: 1.04, shoe: '#6a4a32'},
  warga1: {skin: '#d9a070', hair: '#17141c', hairStyle: 'part', hat: 'peci', hatCol: '#1e1a22', outfit: 'koko', main: '#7fc4a8', second: '#e8f4ee', accent: '#3a8a6a', pants: '#3a3a48', sarung: '#7a3b5a', wide: 1.06, shoe: '#5a3a22'},
  // MONYET podcast (podcast-monyet, 2026-12-21): four friends around a light wooden table in a black-curtain studio, all in black
  // over-ear headphones (generic toons, no names / logos / real lettering): monH = green cap + glasses, black tee with a white brush
  // scrawl; monT = older, short crop, round face, black tee with an original orange sun + skull print (no lettering); monG = the
  // storyteller, long hair (gondrong) + black-rim glasses, black tee with a tiny white box mark, watch; monP = white kopiah, beard,
  // maroon long-sleeve koko, watch. Flashback: monGs = monG in SMA uniform; wanda = his friend with the riddle; kuli1..3 = laborers by a
  // truck (kuli1 leans on it and chases the kids with an axe: PersonP.axe).
  monH: {skin: '#c8946a', hair: '#17141c', hairStyle: 'crop', hat: 'cap', hatCol: '#1f6a48', hatBand: '#f4f1ea', outfit: 'tee', print: 'scrawl', main: '#1f1e25', second: '#f4f1ea', accent: '#3fd05a', pants: '#26252c', glasses: true, watch: true, phones: true, wide: 1.12, shoe: '#26252c'},
  monT: {skin: '#d6a47a', hair: '#2a2630', hairStyle: 'crop', outfit: 'tee', print: 'skull', main: '#1f1e25', second: '#f4f1ea', accent: '#ffb020', pants: '#26252c', phones: true, wide: 1.26, shoe: '#26252c'},
  monG: {skin: '#d9a77c', hair: '#17141c', hairStyle: 'gondrong', outfit: 'tee', print: 'box', main: '#1f1e25', second: '#f4f1ea', accent: '#f4f1ea', pants: '#26252c', specs: true, watch: true, phones: true, wide: 1.04, shoe: '#26252c'},
  monP: {skin: '#b47a52', hair: '#17141c', hairStyle: 'crop', hat: 'kopiah', hatCol: '#f6f4ee', outfit: 'koko', main: '#7a1e2c', second: '#8e2a38', accent: '#5a1420', pants: '#26252c', beard: true, mustache: true, watch: true, phones: true, wide: 1.08, shoe: '#26252c'},
  monGs: {skin: '#d9a77c', hair: '#17141c', hairStyle: 'gondrong', outfit: 'suit', sma: true, main: '#fbfbf6', second: '#fbfbf6', accent: '#8a8e98', pants: '#7c818c', specs: true, watch: true, wide: 1.04, shoe: '#16161c'},
  wanda: {skin: '#d6a47a', hair: '#2a2630', hairStyle: 'crop', outfit: 'suit', sma: true, main: '#fbfbf6', second: '#fbfbf6', accent: '#8a8e98', pants: '#7c818c', wide: 1.26, shoe: '#16161c'},   // = monT at school (he plays Wanda)
  monHs: {skin: '#c8946a', hair: '#17141c', hairStyle: 'crop', hat: 'cap', hatCol: '#1f6a48', hatBand: '#f4f1ea', outfit: 'suit', sma: true, main: '#fbfbf6', second: '#fbfbf6', accent: '#8a8e98', pants: '#7c818c', glasses: true, watch: true, wide: 1.12, shoe: '#16161c'},   // = monH at school
  monPs: {skin: '#b47a52', hair: '#17141c', hairStyle: 'crop', hat: 'kopiah', hatCol: '#f6f4ee', outfit: 'suit', sma: true, main: '#fbfbf6', second: '#fbfbf6', accent: '#8a8e98', pants: '#7c818c', beard: true, mustache: true, watch: true, wide: 1.08, shoe: '#16161c'},   // = monP at school
  kuli1: {skin: '#a8714a', hair: '#17141c', hairStyle: 'crop', outfit: 'tee', print: 'plain', main: '#e8e0cc', second: '#f4f1ea', accent: '#c8823a', pants: '#3e4a3a', bigArms: true, mustache: true, wide: 1.2, shoe: '#3a2a20'},
  kuli2: {skin: '#b07a50', hair: '#17141c', hairStyle: 'part', hat: 'straw', hatCol: '#e0b868', hatBand: '#a8803a', outfit: 'tee', print: 'plain', main: '#e8762a', second: '#f4f1ea', accent: '#c8823a', pants: '#4a4a52', bigArms: true, wide: 1.12, shoe: '#3a2a20'},
  kuli3: {skin: '#9a6440', hair: '#17141c', hairStyle: 'crop', hat: 'cap', hatCol: '#c8322a', outfit: 'tee', print: 'plain', main: '#2f7fb8', second: '#f4f1ea', accent: '#c8823a', pants: '#3a3a44', capBack: true, wide: 1.08, shoe: '#3a2a20'},
  // SENTAUR podcast (podcast-sentaur, 2026-12-22): three hosts on two grey sofas in a white pegboard corner (generic toons, no names / logos):
  // snC = the storyteller, alone on the left sofa: wavy medium black hair, thin moustache + chin tuft, black long-sleeve with a red round
  // patch on the right elbow and a red pattern on the left upper sleeve (Look.patch), baggy light-blue jeans (Look.legs), crossed legs;
  // snA = the big host with a short crop, black tee with a tiny white chest mark; snB = curly hair + thick glasses, black tee with a tiny
  // grey box mark. All with headphones. snCk / snAk / snBk = the same people in the cutaways (no headphones).
  // Cutaways: bapakk = "bapak" (peci, moustache, orange koko + teal sarung), anakk = his kid, jokik = the kid as a jockey (helmet + silks),
  // salesm = a car salesman, sentaur = the ADULT office-worker centaur's upper body (long hair, white shirt, red tie; drawn with noLegs).
  snC: {skin: '#d6a47a', hair: '#17141c', hairStyle: 'ikal', outfit: 'tee', print: 'plain', main: '#25242d', second: '#f4f1ea', accent: '#e2312b', pants: '#7fa9d6', legs: '#4f97e6', patch: '#e2312b', mustache: true, goatee: true, trim: true, phones: true, wide: 1.04, shoe: '#1a191f', limbs: {ua: '#25242d', fa: '#25242d', hand: FACE}},
  snA: {skin: '#c99a72', hair: '#17141c', hairStyle: 'crop', noFade: true, outfit: 'tee', print: 'tag', main: '#25242d', second: '#f4f1ea', accent: '#ffffff', pants: '#4a5570', watch: true, phones: true, markL: true, wide: 1.26, shoe: '#26252c', limbs: {ua: '#25242d', fa: FACE, hand: FACE, thigh: '#4d5a78', shin: FACE}},
  snB: {skin: '#e6bd96', hair: '#17141c', hairStyle: 'curly', outfit: 'tee', print: 'box', main: '#25242d', second: '#f4f1ea', accent: '#9aa0ae', pants: '#1f1e25', specs: true, watch: true, phones: true, markL: true, wide: 1.24, shoe: '#f4f4f4', limbs: {ua: '#25242d', fa: FACE, hand: FACE, thigh: '#2b2a33', shin: FACE, sock: '#2b2a33'}},
  snCk: {skin: '#d6a47a', hair: '#17141c', hairStyle: 'ikal', outfit: 'tee', print: 'plain', main: '#25242d', second: '#f4f1ea', accent: '#e2312b', pants: '#7fa9d6', legs: '#4f97e6', patch: '#e2312b', mustache: true, goatee: true, trim: true, wide: 1.04, shoe: '#1a191f', limbs: {ua: '#25242d', fa: '#25242d', hand: FACE}},
  snAk: {skin: '#c99a72', hair: '#17141c', hairStyle: 'crop', noFade: true, outfit: 'tee', print: 'tag', main: '#25242d', second: '#f4f1ea', accent: '#ffffff', pants: '#4a5570', watch: true, wide: 1.26, shoe: '#26252c', limbs: {ua: '#25242d', fa: FACE, hand: FACE, thigh: '#4d5a78', shin: FACE}},
  snBk: {skin: '#e6bd96', hair: '#17141c', hairStyle: 'curly', outfit: 'tee', print: 'box', main: '#25242d', second: '#f4f1ea', accent: '#9aa0ae', pants: '#1f1e25', specs: true, watch: true, wide: 1.24, shoe: '#f4f4f4', limbs: {ua: '#25242d', fa: FACE, hand: FACE, thigh: '#2b2a33', shin: FACE, sock: '#2b2a33'}},
  bapakk: {skin: '#c8915f', hair: '#3a332f', hairStyle: 'part', hat: 'peci', hatCol: '#1e1a22', outfit: 'koko', main: '#f0912c', second: '#fff1d6', accent: '#7a2f1c', embro: '#a83a1c', pants: '#2a3a52', sarung: '#2fa89c', mustache: true, wide: 1.14, shoe: '#5a3a22', limbs: {ua: '#f0912c', fa: FACE, hand: FACE, thigh: FACE, shin: FACE}},
  anakk: {skin: '#ecc8a6', hair: '#1e1a22', hairStyle: 'kid', outfit: 'kid', main: '#3fa8f0', second: '#e2312b', accent: '#ffd23a', scale: 0.62, headK: 1.14, shoe: '#e2312b', limbs: {ua: '#3fa8f0', fa: FACE, hand: FACE, thigh: '#e2312b', shin: FACE}},
  jokik: {skin: '#ecc8a6', hair: '#1e1a22', hairStyle: 'kid', hat: 'joki', hatCol: '#e2312b', hatBand: '#ffd23a', outfit: 'tee', print: 'silks', main: '#e2312b', second: '#ffd23a', accent: '#ffffff', pants: '#f6f4ee', legs: '#f6f4ee', scale: 0.66, headK: 1.12, shoe: '#17141c', limbs: {ua: '#e2312b', fa: '#e2312b', hand: FACE}},
  salesm: {skin: '#e0b08a', hair: '#1e1612', hairStyle: 'slick', outfit: 'suit', main: '#2f5fd0', second: '#ffffff', accent: '#e2312b', pants: '#2f5fd0', legs: '#2f5fd0', wide: 1.0, shoe: '#17141c', limbs: {ua: '#2f5fd0', fa: '#2f5fd0', hand: FACE}},
  sentaur: {skin: '#d6a47a', hair: '#2a1a12', hairStyle: 'gondrong', outfit: 'suit', main: '#fbfaf5', second: '#fbfaf5', accent: '#e2312b', pants: '#fbfaf5', mustache: true, goatee: true, trim: true, watch: true, wide: 1.12, shoe: '#17141c', limbs: {ua: '#fbfaf5', fa: '#fbfaf5', hand: FACE}},
  // KEJAR SETORAN podcast (podcast-taburai, 2026-12-22; generic toons, no names / logos, HD paint layer = chars/hdpaint):
  // tbC = the guest who owns the two places (shoulder-length wavy hair, black frames, black tee, baggy cream trousers, white bead bracelet);
  // tbA = host on the left seat (fringe, black frames, black tee with a round green badge ASIK, red watch); tbB = host on the right seat
  // (bigger, hair brushed up, thin moustache, black tee with three tiny pineapples). ..k = the same people in the cutaways (no headphones).
  // gul1 / gul2 = two masked wrestlers; pel1 = the customer who wants to go home (pel1h = with his motorbike helmet), pel2..4 = regulars.
  tbC: {skin: '#c99a72', hair: '#17141c', hairStyle: 'lepas', hd: true, outfit: 'tee', print: 'plain', main: '#24232b', second: '#f4f1ea', accent: '#f4f1ea', pants: '#e9e4d3', legs: '#e9e4d3', specs: true, watch: true, wrist: 'gelang', phones: true, wide: 1.12, shoe: '#f6f3ea', limbs: {ua: '#24232b', fa: FACE, hand: FACE, thigh: '#e9e4d3', shin: '#e9e4d3'}},
  tbCk: {skin: '#c99a72', hair: '#17141c', hairStyle: 'lepas', hd: true, outfit: 'tee', print: 'plain', main: '#24232b', second: '#f4f1ea', accent: '#f4f1ea', pants: '#e9e4d3', legs: '#e9e4d3', specs: true, watch: true, wrist: 'gelang', wide: 1.12, shoe: '#f6f3ea', limbs: {ua: '#24232b', fa: FACE, hand: FACE, thigh: '#e9e4d3', shin: '#e9e4d3'}},
  tbA: {skin: '#e0b48c', hair: '#17141c', hairStyle: 'poni', hd: true, outfit: 'tee', print: 'asik', main: '#24232b', second: '#f4f1ea', accent: '#2fe6a6', pants: '#1f1e26', specs: true, watch: true, wrist: 'merah', phones: true, wide: 1.3, shoe: '#f4f4f4', limbs: {ua: '#24232b', fa: FACE, hand: FACE, thigh: '#1f1e26', shin: FACE, sock: '#f4f4f4'}},
  tbAk: {skin: '#e0b48c', hair: '#17141c', hairStyle: 'poni', hd: true, outfit: 'tee', print: 'asik', main: '#24232b', second: '#f4f1ea', accent: '#2fe6a6', pants: '#1f1e26', specs: true, watch: true, wrist: 'merah', wide: 1.3, shoe: '#f4f4f4', limbs: {ua: '#24232b', fa: FACE, hand: FACE, thigh: '#1f1e26', shin: FACE, sock: '#f4f4f4'}},
  tbB: {skin: '#c99a72', hair: '#17141c', hairStyle: 'jabrik', hd: true, outfit: 'tee', print: 'nanas', main: '#24232b', second: '#f4f1ea', accent: '#ffcf2f', pants: '#1f1e26', kumis: true, watch: true, wrist: 'hitam', phones: true, wide: 1.36, scale: 1.04, shoe: '#1c1a22', limbs: {ua: '#24232b', fa: FACE, hand: FACE, thigh: '#1f1e26', shin: FACE, sock: '#1c1a22'}},
  tbBk: {skin: '#c99a72', hair: '#17141c', hairStyle: 'jabrik', hd: true, outfit: 'tee', print: 'nanas', main: '#24232b', second: '#f4f1ea', accent: '#ffcf2f', pants: '#1f1e26', kumis: true, watch: true, wrist: 'hitam', wide: 1.36, scale: 1.04, shoe: '#1c1a22', limbs: {ua: '#24232b', fa: FACE, hand: FACE, thigh: '#1f1e26', shin: FACE, sock: '#1c1a22'}},
  gul1: {skin: '#d9a77c', hair: '#17141c', hairStyle: 'crop', noFade: true, mask: '#e2312b', maskB: '#ffd23a', hd: true, outfit: 'tee', print: 'gulat', main: '#e2312b', second: '#ffd23a', accent: '#ffd23a', pants: '#e2312b', wide: 1.4, scale: 1.04, shoe: '#ffd23a', limbs: {ua: FACE, fa: FACE, hand: FACE, thigh: '#e2312b', shin: FACE, sock: '#ffd23a'}},
  gul2: {skin: '#d9a77c', hair: '#17141c', hairStyle: 'crop', noFade: true, mask: '#2461e0', maskB: '#ffffff', hd: true, outfit: 'tee', print: 'gulat', main: '#2461e0', second: '#ffffff', accent: '#ffffff', pants: '#2461e0', wide: 1.3, shoe: '#ffffff', limbs: {ua: FACE, fa: FACE, hand: FACE, thigh: '#2461e0', shin: FACE, sock: '#ffffff'}},
  pel1: {skin: '#e0b48c', hair: '#17141c', hairStyle: 'poni', hd: true, outfit: 'tee', print: 'garis', main: '#ff8a2a', second: '#fff3dc', accent: '#fff3dc', pants: '#3a5fa8', wide: 1.06, shoe: '#f4f4f4', limbs: {ua: '#ff8a2a', fa: FACE, hand: FACE, thigh: '#3a5fa8', shin: '#3a5fa8'}},
  pel1h: {skin: '#e0b48c', hair: '#17141c', hairStyle: 'crop', noFade: true, hat: 'joki', hatCol: '#17a3b8', hatBand: '#ffffff', hd: true, outfit: 'tee', print: 'garis', main: '#ff8a2a', second: '#fff3dc', accent: '#fff3dc', pants: '#3a5fa8', legs: '#3a5fa8', wide: 1.06, shoe: '#f4f4f4', limbs: {ua: '#ff8a2a', fa: FACE, hand: FACE, thigh: '#3a5fa8', shin: '#3a5fa8'}},
  pel2: {skin: '#ecc8a6', hair: '#3a2018', hairStyle: 'lepas', hd: true, outfit: 'tee', print: 'plain', main: '#19a7a0', second: '#fff3dc', accent: '#ffd23a', pants: '#f0d9a8', wide: 1.0, scale: 0.96, shoe: '#e2312b', limbs: {ua: '#19a7a0', fa: FACE, hand: FACE, thigh: '#f0d9a8', shin: '#f0d9a8'}},
  pel3: {skin: '#c99a72', hair: '#17141c', hairStyle: 'jabrik', hd: true, outfit: 'tee', print: 'garis', main: '#8a4ad0', second: '#ffd23a', accent: '#ffd23a', pants: '#2a2a34', kumis: true, wide: 1.26, shoe: '#2a2530', limbs: {ua: '#8a4ad0', fa: FACE, hand: FACE, thigh: '#2a2a34', shin: '#2a2a34'}},
  pel4: {skin: '#e0b48c', hair: '#17141c', hairStyle: 'poni', hd: true, outfit: 'tee', print: 'plain', main: '#f2c21c', second: '#fff3dc', accent: '#fff3dc', pants: '#35548a', specs: true, wide: 1.12, scale: 0.98, shoe: '#e2312b', limbs: {ua: '#f2c21c', fa: FACE, hand: FACE, thigh: '#35548a', shin: '#35548a'}},
  // GRIND BOYS podcast (podcast-grindboys, 2026-12-22; generic toons, no names / logos; HD paint layer = chars/hdgrind):
  // gbA_r1 = far left, the storyteller (swept side-parted hair, narrow blue-violet sunglasses, black suit, white open collar, silver watch with a
  // green dial); gbB_r1 = second (buzz cut with a skin fade, black wayfarers, navy-charcoal suit, cream shirt, black digital watch); gbC_r1 = third
  // (black cap with our own stitched mark, light moustache + chin tuft, black zip jacket, silver watch); gbD_r1 = far right (choppy hair with
  // sunglasses pushed up, black suit, lavender-white shirt). gbCr / gbBr = C and B at home (sarong / shorts, sandals). bola7 = Cristiano
  // Ronaldo as a toon (asked for by the user: "mirip Cristiano Ronaldo"): Portugal's 2026 World Cup kit, gold CR7 boots (chars/hdcr7), bola7r =
  // the same man at home with a sarong over the shorts. gbIs, gbK1, gbK2 = his wife and kids.
  gbA_r1: {skin: '#b98258', hair: '#1b1820', hairStyle: 'belah', hd: true, jari: true, outfit: 'suit', hdBody: 'jas', main: '#2b2a33', second: '#fbfaf6', accent: '#fbfaf6', pants: '#1f1e26', cuff: '#fbfaf6', kaca: 'ungu', watch: true, wrist: 'hijau', wide: 1.2, shoe: '#17141b', sepatu: 'pantofel', limbs: {ua: '#2b2a33', fa: '#2b2a33', hand: FACE, thigh: '#26252e', shin: '#26252e'}},
  gbB_r1: {skin: '#c99a72', hair: '#211e26', hairStyle: 'cepak', hd: true, jari: true, outfit: 'suit', hdBody: 'jas', main: '#2e3450', second: '#f7f0df', accent: '#f7f0df', pants: '#252a40', cuff: '#f7f0df', kaca: 'hitam', watch: true, wrist: 'digital', wide: 1.22, shoe: '#17141b', sepatu: 'pantofel', limbs: {ua: '#2e3450', fa: '#2e3450', hand: FACE, thigh: '#252a40', shin: '#252a40'}},
  gbC_r1: {skin: '#c99a72', hair: '#211e26', hairStyle: 'cepak', hat: 'topiHD', hatCol: '#2a2931', hatBand: '#cbb89a', hd: true, jari: true, janggut: true, outfit: 'suit', hdBody: 'zip', main: '#29282f', second: '#17141b', accent: '#d9dce8', pants: '#1f1e26', knit: true, watch: true, wrist: 'perak', wide: 1.24, shoe: '#f4f4f4', sepatu: 'sneaker', limbs: {ua: '#29282f', fa: '#29282f', hand: FACE, thigh: '#26252e', shin: '#26252e'}},
  gbD_r1: {skin: '#d9a77c', hair: '#1b1820', hairStyle: 'tekstur', hd: true, jari: true, outfit: 'suit', hdBody: 'jas', main: '#2d2b36', second: '#efebfd', accent: '#efebfd', pants: '#1f1e26', cuff: '#efebfd', kaca: 'atas', watch: true, wrist: 'perak', wide: 1.28, shoe: '#17141b', sepatu: 'pantofel', limbs: {ua: '#2d2b36', fa: '#2d2b36', hand: FACE, thigh: '#26252e', shin: '#26252e'}},
  gbCr: {skin: '#c99a72', hair: '#211e26', hairStyle: 'cepak', hat: 'topiHD', hatCol: '#2a2931', hatBand: '#cbb89a', hd: true, jari: true, janggut: true, outfit: 'tee', print: 'plain', main: '#f08a2c', second: '#fff3dc', accent: '#fff3dc', pants: '#f08a2c', sarungHD: ['#2b3a86', '#8a2a5a', '#ffd76a'], lengan: '#fff3dc', wide: 1.2, shoe: '#1f8ad8', shoeB: '#ffd23a', sepatu: 'sandal', limbs: {ua: '#f08a2c', fa: FACE, hand: FACE, thigh: FACE, shin: FACE}},
  gbBr: {skin: '#c99a72', hair: '#211e26', hairStyle: 'cepak', hd: true, jari: true, outfit: 'tee', print: 'garis', main: '#f6c62e', second: '#ffffff', accent: '#ffffff', pants: '#2f56a8', kaca: 'hitam', lengan: '#ffffff', wide: 1.18, shoe: '#d8232e', shoeB: '#ffffff', sepatu: 'sandal', limbs: {ua: '#f6c62e', fa: FACE, hand: FACE, thigh: '#2f56a8', shin: FACE}},
  bola7: {skin: '#d9a77c', hair: '#17141c', hairStyle: 'cr7', cr: true, hd: true, jari: true, outfit: 'suit', hdBody: 'por', main: '#b81f30', second: '#ffffff', accent: '#0d7f79', pants: '#ad1d2d', num: '7', wide: 1.2, scale: 1.1, shoe: '#e0a02c', sepatu: 'nike', limbs: {ua: '#b81f30', fa: '#b81f30', hand: FACE, thigh: '#ad1d2d', shin: FACE, sock: '#b81f30'}},
  bola7r: {skin: '#d9a77c', hair: '#17141c', hairStyle: 'cr7', cr: true, hd: true, jari: true, outfit: 'suit', hdBody: 'por', main: '#b81f30', second: '#ffffff', accent: '#0d7f79', pants: '#ad1d2d', num: '7', sarungHD: ['#1f7a4a', '#155a8a', '#ffe08a'], wide: 1.2, scale: 1.1, shoe: '#e0a02c', sepatu: 'nike', limbs: {ua: '#b81f30', fa: '#b81f30', hand: FACE, thigh: '#ad1d2d', shin: FACE, sock: '#b81f30'}},
  gbIs: {skin: '#e0b48c', hair: '#2a1a16', hairStyle: 'lepas', hd: true, jari: true, outfit: 'dress', hdBody: 'daster', main: '#c23a78', second: '#ffe6ee', accent: '#ffd23a', lengan: '#ffe6ee', wide: 1.0, scale: 0.94, shoe: '#1f8ad8', shoeB: '#ffffff', sepatu: 'sandal', limbs: {ua: '#c23a78', fa: FACE, hand: FACE, thigh: FACE, shin: FACE}},
  gbK1: {skin: '#e0b48c', hair: '#17141c', hairStyle: 'poni', hd: true, jari: true, outfit: 'tee', print: 'garis', main: '#2fa84f', second: '#fff3dc', accent: '#fff3dc', pants: '#2f56a8', lengan: '#fff3dc', wide: 1.0, scale: 0.68, headK: 1.1, shoe: '#d8232e', shoeB: '#ffffff', sepatu: 'sandal', limbs: {ua: '#2fa84f', fa: FACE, hand: FACE, thigh: '#2f56a8', shin: FACE}},
  gbK2: {skin: '#e0b48c', hair: '#2a1a16', hairStyle: 'lepas', hd: true, jari: true, outfit: 'dress', hdBody: 'daster', main: '#f2a01e', second: '#ffffff', accent: '#ff5f8f', lengan: '#ffffff', wide: 0.95, scale: 0.62, headK: 1.1, shoe: '#ff5f8f', shoeB: '#ffffff', sepatu: 'sandal', limbs: {ua: '#f2a01e', fa: FACE, hand: FACE, thigh: FACE, shin: FACE}},
  // PEMAIN NYAMAR (podcast-nyamar, 2026-12-23; generic toons, no names, no club marks; HD paint layer = chars/hdnyamar):
  // nyP = the player, no. 10, orange kit with a navy sash, bleached crop, nose strip, red boots; nyPb = the same man bare-chested, nyPs = in a
  // pink beach shirt (still football shorts, socks and boots), nyPn = beach shirt + a cheap curly wig with the price tag. nyW = the referee
  // (black / turquoise, half bald), nyH = his assistant (thick glasses, headset), nyL = an opponent (white / purple), nyT1, nyT2 = team-mates.
  // Fans: ny1 = the bapak next door (cap, knitted scarf), ny2 = mbak in a headscarf, ny3 = a man with a REAL afro + moustache, ny4 = kid,
  // ny5 = young man in a hoodie with glasses, ny6 = woman with long hair, ny7 = young man, ny8 = grandpa.
  nyP: {skin: '#d9a77c', hd: true, jari: true, plesterH: true, hair: '#ffe08a', hairStyle: 'pirangB', outfit: 'suit', hdBody: 'nyj', main: '#ff7a1c', second: '#20307a', accent: '#ffffff', pants: '#20307a', num: '10', spons: 'YAPPER', lengan: '#20307a', wide: 1.15, scale: 1.04, shoe: '#ff2f4a', shoeB: '#ffffff', sepatu: 'boot', sockY: 0.3, limbs: {ua: '#ff7a1c', fa: FACE, hand: FACE, thigh: '#20307a', shin: FACE, sock: '#ff7a1c'}},
  nyPb: {skin: '#d9a77c', hd: true, jari: true, plesterH: true, hair: '#ffe08a', hairStyle: 'pirangB', outfit: 'suit', hdBody: 'nyd', main: FACE, second: '#20307a', accent: '#ffffff', pants: '#20307a', wide: 1.12, scale: 1.04, shoe: '#ff2f4a', shoeB: '#ffffff', sepatu: 'boot', sockY: 0.3, limbs: {ua: FACE, fa: FACE, hand: FACE, thigh: '#20307a', shin: FACE, sock: '#ff7a1c'}},
  nyPs: {skin: '#d9a77c', hd: true, jari: true, plesterH: true, hair: '#ffe08a', hairStyle: 'pirangB', outfit: 'suit', hdBody: 'nyp', main: '#ff4f8b', second: '#20307a', accent: '#ffd23a', pants: '#20307a', lengan: '#ffd0e2', wide: 1.18, scale: 1.04, shoe: '#ff2f4a', shoeB: '#ffffff', sepatu: 'boot', sockY: 0.3, limbs: {ua: '#ff4f8b', fa: FACE, hand: FACE, thigh: '#20307a', shin: FACE, sock: '#ff7a1c'}},
  nyPn: {skin: '#d9a77c', hd: true, jari: true, plesterH: true, hair: '#8a3b1c', hairStyle: 'wig', outfit: 'suit', hdBody: 'nyp', main: '#ff4f8b', second: '#20307a', accent: '#ffd23a', pants: '#20307a', lengan: '#ffd0e2', wide: 1.18, scale: 1.04, shoe: '#ff2f4a', shoeB: '#ffffff', sepatu: 'boot', sockY: 0.3, limbs: {ua: '#ff4f8b', fa: FACE, hand: FACE, thigh: '#20307a', shin: FACE, sock: '#ff7a1c'}},
  nyW: {skin: '#c98e62', hair: '#3a2f38', hairStyle: 'botakNY', hd: true, jari: true, outfit: 'suit', hdBody: 'nyw', main: '#22202a', second: '#19c3cf', pants: '#1c1a24', lengan: '#19c3cf', shoe: '#17141b', shoeB: '#19c3cf', sepatu: 'boot', sockY: 0.3, limbs: {ua: '#22202a', fa: FACE, hand: FACE, thigh: '#1c1a24', shin: FACE, sock: '#1c1a24'}, accent: '#19c3cf', watch: true, wrist: 'digital', wide: 1.16, scale: 1.02},
  nyH: {skin: '#c98e62', hair: '#241f28', hairStyle: 'cepak', hd: true, jari: true, outfit: 'suit', hdBody: 'nyw', main: '#22202a', second: '#19c3cf', pants: '#1c1a24', lengan: '#19c3cf', shoe: '#17141b', shoeB: '#19c3cf', sepatu: 'boot', sockY: 0.3, limbs: {ua: '#22202a', fa: FACE, hand: FACE, thigh: '#1c1a24', shin: FACE, sock: '#1c1a24'}, accent: 'x', specs: 'bulat', headset: '#19c3cf', watch: true, wrist: 'hitam', wide: 1.02, scale: 1.0},
  nyL: {skin: '#c98e62', hair: '#1b1820', hairStyle: 'tekstur', hd: true, jari: true, outfit: 'suit', hdBody: 'nyj', main: '#f4f1fb', second: '#6a35c9', accent: '#ffffff', pants: '#6a35c9', num: '4', lengan: '#6a35c9', wide: 1.15, scale: 1.02, shoe: '#17141b', shoeB: '#c6ff4a', sepatu: 'boot', sockY: 0.3, limbs: {ua: '#f4f1fb', fa: FACE, hand: FACE, thigh: '#6a35c9', shin: FACE, sock: '#f4f1fb'}},
  nyT1: {skin: '#c98e62', hair: '#1b1820', hairStyle: 'cepak', hd: true, jari: true, outfit: 'suit', hdBody: 'nyj', main: '#ff7a1c', second: '#20307a', accent: '#ffffff', pants: '#20307a', num: '7', spons: 'YAPPER', lengan: '#20307a', wide: 1.12, scale: 1.0, shoe: '#18c5d8', shoeB: '#ffffff', sepatu: 'boot', sockY: 0.3, limbs: {ua: '#ff7a1c', fa: FACE, hand: FACE, thigh: '#20307a', shin: FACE, sock: '#ff7a1c'}},
  nyT2: {skin: '#c98e62', hair: '#2a1d1c', hairStyle: 'jabrik', hd: true, jari: true, outfit: 'suit', hdBody: 'nyj', main: '#ff7a1c', second: '#20307a', accent: '#ffffff', pants: '#20307a', num: '9', spons: 'YAPPER', lengan: '#20307a', wide: 1.18, scale: 1.05, shoe: '#17141b', shoeB: '#ffffff', sepatu: 'boot', sockY: 0.3, limbs: {ua: '#ff7a1c', fa: FACE, hand: FACE, thigh: '#20307a', shin: FACE, sock: '#ff7a1c'}},
  ny1: {skin: '#d9a77c', hair: '#3a3440', hairStyle: 'cepak', hd: true, jari: true, outfit: 'suit', hdBody: 'nyf', num: 'garis', main: '#ff7a1c', second: '#20307a', accent: '#ffffff', pants: '#4a4a5c', lengan: '#20307a', hat: 'topiHD', hatCol: '#ff7a1c', hatBand: '#ffffff', syal: ['#ff7a1c', '#20307a'], wide: 1.26, shoe: '#ffffff', shoeB: '#ff7a1c', sepatu: 'sneaker', limbs: {ua: '#ff7a1c', fa: FACE, hand: FACE, thigh: '#4a4a5c', shin: '#4a4a5c'}},
  ny2: {skin: '#d9a77c', hair: '#3a4fc0', hairStyle: 'kerudung', hd: true, jari: true, outfit: 'suit', hdBody: 'nyf', num: 'tim', main: '#ff7a1c', second: '#20307a', accent: '#ffffff', pants: '#2b2f55', cat: ['#ff7a1c', '#ffffff'], wide: 1.06, shoe: '#ffffff', shoeB: '#ff7a1c', sepatu: 'sneaker', limbs: {ua: '#ff7a1c', fa: '#ff7a1c', hand: FACE, thigh: '#2b2f55', shin: '#2b2f55'}},
  ny3: {skin: '#d9a77c', hair: '#2a2028', hairStyle: 'kribo', hd: true, jari: true, outfit: 'suit', hdBody: 'nyf', num: 'tegak', main: '#20307a', second: '#ff7a1c', accent: '#ffffff', pants: '#3a3a48', lengan: '#ff7a1c', kumisNY: true, wide: 1.2, shoe: '#ffffff', shoeB: '#ff7a1c', sepatu: 'sneaker', limbs: {ua: '#20307a', fa: FACE, hand: FACE, thigh: '#3a3a48', shin: '#3a3a48'}},
  ny4: {skin: '#d9a77c', hair: '#1b1820', hairStyle: 'poni', hd: true, jari: true, outfit: 'suit', hdBody: 'nyf', num: 'tim', main: '#ff7a1c', second: '#20307a', accent: '#ffffff', pants: '#2b2f55', lengan: '#20307a', cat: ['#ff7a1c', '#20307a'], scale: 0.74, headK: 1.1, wide: 1.0, shoe: '#ffffff', shoeB: '#ff7a1c', sepatu: 'sneaker', limbs: {ua: '#ff7a1c', fa: FACE, hand: FACE, thigh: '#2b2f55', shin: '#2b2f55'}},
  ny5: {skin: '#d9a77c', hair: '#1b1820', hairStyle: 'tekstur', hd: true, jari: true, outfit: 'suit', hdBody: 'nyf', num: 'hoodie', main: '#20307a', second: '#ff7a1c', accent: '#ff7a1c', pants: '#4a4a5c', specs: 'bulat', wide: 1.12, shoe: '#ffffff', shoeB: '#ff7a1c', sepatu: 'sneaker', limbs: {ua: '#20307a', fa: '#20307a', hand: FACE, thigh: '#4a4a5c', shin: '#4a4a5c'}},
  ny6: {skin: '#d9a77c', hair: '#5a2f1e', hairStyle: 'lepas', hd: true, jari: true, outfit: 'suit', hdBody: 'nyf', num: 'garis', main: '#ffffff', second: '#ff7a1c', accent: '#20307a', pants: '#2b2f55', lengan: '#ff7a1c', cat: ['#20307a', '#ff7a1c'], wide: 1.0, shoe: '#ffffff', shoeB: '#ff7a1c', sepatu: 'sneaker', limbs: {ua: '#ffffff', fa: FACE, hand: FACE, thigh: '#2b2f55', shin: '#2b2f55'}},
  ny7: {skin: '#d9a77c', hair: '#1b1820', hairStyle: 'belah', hd: true, jari: true, outfit: 'suit', hdBody: 'nyf', num: 'tim', main: '#ff7a1c', second: '#20307a', accent: '#ffffff', pants: '#4a4a5c', lengan: '#20307a', syal: ['#ffffff', '#20307a'], wide: 1.1, shoe: '#ffffff', shoeB: '#ff7a1c', sepatu: 'sneaker', limbs: {ua: '#ff7a1c', fa: FACE, hand: FACE, thigh: '#4a4a5c', shin: '#4a4a5c'}},
  ny8: {skin: '#d9a77c', hair: '#d8d4dc', hairStyle: 'botakNY', hd: true, jari: true, outfit: 'suit', hdBody: 'nyf', num: 'tegak', main: '#ffffff', second: '#20307a', accent: '#ff7a1c', pants: '#3a3a48', lengan: '#20307a', specs: 'bulat', kumis: false, wide: 1.16, shoe: '#ffffff', shoeB: '#ff7a1c', sepatu: 'sneaker', limbs: {ua: '#ffffff', fa: FACE, hand: FACE, thigh: '#3a3a48', shin: '#3a3a48'}},
  // LIVE REACTION (2026-12-23): four friends in national football shirts on the floor of a football studio. wlP (blue, big wavy hair, thick glasses, shorts, barefoot), wlU (white,
  // unbrushed hair, thin beard, one knee up), wlN (red-orange, fringe, round dark glasses), wlW (green, short spikes, tinted glasses). Same W: wlWj = Japan shirt, wlWh = + headband,
  // wlWp = Portugal, wlWb = Brazil; wlPp / wlUp = Portugal shirts, wlNs = Spain shirt. Players: wlJ, wlJ2 (Japan), wlB, wlB2 (Brazil), wlBu (the blond one), wlK (sleepy keeper).
  // BEDUL BALAPAN (2026-12-23, chars/hdbalap): blB = Bedul (same face as bedulg: big pompadour, black shades, PUNK tee, jeans), blP = his girlfriend, blA = her father the
  // tycoon (= chairil), blR = the Ferrari driver, blBc = Bedul as CEO, blBn / blPn = the wedding, blT1-3 = TANS TV crew + reporter
  blB: {skin: '#e8c09a', hair: '#1b1822', hairStyle: 'jambul', hd: true, jari: true, outfit: 'suit', hdBody: 'blPunk', main: '#2b2a33', second: '#9ef01a', accent: '#ff3d8b', pants: '#3a5f9a', kaca: 'hitam', watch: true, wrist: 'hitam', lengan: '#1b1a22', wide: 1.08, shoe: '#1c1a22', shoeB: '#ff3d8b', sepatu: 'sneaker', limbs: {ua: '#2b2a33', fa: FACE, hand: FACE, thigh: '#3a5f9a', shin: '#3a5f9a'}},
  blP: {skin: '#f6dcc4', hair: '#33190f', hairStyle: 'panjang', hd: true, jari: true, outfit: 'dress', hdBody: 'blDress', main: '#ff5f96', second: '#ffe3ee', accent: '#f2c040', cantik: true, lengan: '#ffe3ee', wide: 1.0, scale: 0.97, shoe: '#f2c040', shoeB: '#ffffff', sepatu: 'pantofel', limbs: {ua: '#ff5f96', fa: FACE, hand: FACE, thigh: FACE, shin: FACE}},
  blA: {skin: '#e6b994', hair: '#2a242c', hairStyle: 'klimis', hd: true, jari: true, outfit: 'suit', hdBody: 'blJas', kumisBP: true, main: '#1f4f8f', second: '#fff8e8', accent: '#f2b234', pants: '#1a2f55', cuff: '#fff8e8', watch: true, wrist: 'emas', wide: 1.2, shoe: '#16161c', sepatu: 'pantofel', limbs: {ua: '#1f4f8f', fa: '#1f4f8f', hand: FACE, thigh: '#1a2f55', shin: '#1a2f55'}},
  blR: {skin: '#e0b48c', hair: '#c8102a', hairStyle: 'helm', hd: true, jari: true, outfit: 'suit', hdBody: 'blBalap', main: '#d0142c', second: '#f8f8fb', accent: '#ffd21c', pants: '#d0142c', cuff: '#17141d', wide: 1.1, scale: 1.02, shoe: '#17141d', shoeB: '#ffd21c', sepatu: 'boot', limbs: {ua: '#d0142c', fa: '#d0142c', hand: FACE, thigh: '#d0142c', shin: '#d0142c'}},
  blBc: {skin: '#e8c09a', hair: '#1b1822', hairStyle: 'jambul', hd: true, jari: true, outfit: 'suit', hdBody: 'blJas', num: 'garis', main: '#26242f', second: '#ffffff', accent: '#f2b234', pants: '#1c1a24', cuff: '#ffffff', kaca: 'hitam', watch: true, wrist: 'emas', wide: 1.12, shoe: '#16161c', sepatu: 'pantofel', limbs: {ua: '#26242f', fa: '#26242f', hand: FACE, thigh: '#1c1a24', shin: '#1c1a24'}},
  blBn: {skin: '#e8c09a', hair: '#1b1822', hairStyle: 'jambul', hd: true, jari: true, outfit: 'suit', hdBody: 'blKupu', main: '#23222c', second: '#ffffff', accent: '#e8263a', pants: '#1c1a24', cuff: '#ffffff', kaca: 'hitam', watch: true, wrist: 'emas', wide: 1.12, shoe: '#16161c', sepatu: 'pantofel', limbs: {ua: '#23222c', fa: '#23222c', hand: FACE, thigh: '#1c1a24', shin: '#1c1a24'}},
  blPn: {skin: '#f6dcc4', hair: '#33190f', hairStyle: 'panten', hd: true, jari: true, outfit: 'dress', hdBody: 'blGaun', main: '#f7f4f6', second: '#ffffff', accent: '#ffc2d6', cantik: true, lengan: '#ffffff', wide: 1.02, scale: 0.97, shoe: '#ffffff', shoeB: '#f2c040', sepatu: 'pantofel', limbs: {ua: '#f7f4f6', fa: FACE, hand: FACE, thigh: FACE, shin: FACE}},
  blT1: {skin: '#d9a77c', hair: '#1b1820', hairStyle: 'tekstur', hd: true, jari: true, outfit: 'suit', hdBody: 'blKru', main: '#22418f', second: '#ffffff', accent: '#ffcf1c', pants: '#c9b48a', hat: 'topiHD', hatCol: '#22418f', hatBand: '#ffcf1c', lengan: '#ffcf1c', wide: 1.16, shoe: '#ffffff', shoeB: '#e8263a', sepatu: 'sneaker', limbs: {ua: '#22418f', fa: FACE, hand: FACE, thigh: '#c9b48a', shin: '#c9b48a'}},
  blT2: {skin: '#d9a77c', hair: '#1b1820', hairStyle: 'acak', hd: true, jari: true, outfit: 'suit', hdBody: 'blKru', main: '#22418f', second: '#ffffff', accent: '#ffcf1c', pants: '#3a3a48', specs: 'bulat', lengan: '#ffcf1c', wide: 1.06, shoe: '#e8263a', shoeB: '#ffffff', sepatu: 'sneaker', limbs: {ua: '#22418f', fa: FACE, hand: FACE, thigh: '#3a3a48', shin: '#3a3a48'}},
  blT3: {skin: '#e0b48c', hair: '#f2ead8', hairStyle: 'kerudung', cantik: true, hd: true, jari: true, outfit: 'suit', hdBody: 'blKru', main: '#e8263a', second: '#ffffff', accent: '#ffffff', pants: '#23222c', lengan: '#ffffff', wide: 1.0, scale: 0.97, shoe: '#17141d', shoeB: '#ffffff', sepatu: 'pantofel', limbs: {ua: '#e8263a', fa: FACE, hand: FACE, thigh: '#23222c', shin: '#23222c'}},
  // SEKUT (2026-12-23, chars/hdsekut): skB = Bedul with ONE big white skull on the black tee (skBr = the same man with studio headphones), skC = his ex as the new CEO (pink
  // boucle power suit), skT1..3 = the podcast crew (yapper studio polo), skH1..3 = made-up warung superheroes (kerupuk, cabe, gas melon)
  skB: {skin: '#e8c09a', hair: '#1b1822', hairStyle: 'jambul', hd: true, jari: true, outfit: 'suit', hdBody: 'skTengkorak', main: '#26252e', second: '#ffffff', accent: '#ffffff', pants: '#3a5f9a', kaca: 'hitam', watch: true, wrist: 'hitam', lengan: '#17161d', wide: 1.08, shoe: '#1c1a22', shoeB: '#ffffff', sepatu: 'sneaker', limbs: {ua: '#26252e', fa: FACE, hand: FACE, thigh: '#3a5f9a', shin: '#3a5f9a'}},
  skBr: {skin: '#e8c09a', hair: '#1b1822', hairStyle: 'jambul', hd: true, jari: true, outfit: 'suit', hdBody: 'skTengkorak', main: '#26252e', second: '#ffffff', accent: '#ffffff', pants: '#3a5f9a', kaca: 'hitam', phones: true, watch: true, wrist: 'hitam', lengan: '#17161d', wide: 1.08, shoe: '#1c1a22', shoeB: '#ffffff', sepatu: 'sneaker', limbs: {ua: '#26252e', fa: FACE, hand: FACE, thigh: '#3a5f9a', shin: '#3a5f9a'}},
  skC: {skin: '#f6dcc4', hair: '#33190f', hairStyle: 'panjang', hd: true, jari: true, outfit: 'dress', hdBody: 'skCeo', main: '#f0447c', second: '#fff4e2', accent: '#f2c040', cantik: true, cuff: '#fff4e2', watch: true, wrist: 'emas', wide: 0.96, scale: 0.97, shoe: '#f2c040', shoeB: '#ffffff', sepatu: 'pantofel', limbs: {ua: '#f0447c', fa: '#f0447c', hand: FACE, thigh: FACE, shin: FACE}},
  skT1: {skin: '#d9a77c', hair: '#1b1820', hairStyle: 'tekstur', hd: true, jari: true, outfit: 'suit', hdBody: 'skKru', main: '#ffb81c', second: '#17141d', accent: '#e8263a', pants: '#3a5f9a', hat: 'topiHD', hatCol: '#22222c', hatBand: '#ffb81c', lengan: '#17141d', wide: 1.2, shoe: '#ffffff', shoeB: '#e8263a', sepatu: 'sneaker', limbs: {ua: '#ffb81c', fa: FACE, hand: FACE, thigh: '#3a5f9a', shin: '#3a5f9a'}},
  skT2: {skin: '#d9a77c', hair: '#1b1820', hairStyle: 'ombak', hd: true, jari: true, outfit: 'suit', hdBody: 'skKru', main: '#ffb81c', second: '#17141d', accent: '#e8263a', pants: '#3a3a48', specs: 'bulat', lengan: '#17141d', wide: 1.04, shoe: '#e8263a', shoeB: '#ffffff', sepatu: 'sneaker', limbs: {ua: '#ffb81c', fa: FACE, hand: FACE, thigh: '#3a3a48', shin: '#3a3a48'}},
  skT3: {skin: '#e0b48c', hair: '#19a7a0', hairStyle: 'kerudung', cantik: true, hd: true, jari: true, outfit: 'suit', hdBody: 'skKru', main: '#ffb81c', second: '#17141d', accent: '#e8263a', pants: '#23222c', lengan: '#17141d', wide: 1.0, scale: 0.97, shoe: '#17141d', shoeB: '#ffffff', sepatu: 'pantofel', limbs: {ua: '#ffb81c', fa: FACE, hand: FACE, thigh: '#23222c', shin: '#23222c'}},
  skH1: {skin: '#d9a77c', hair: '#1b1820', hairStyle: 'tekstur', hd: true, jari: true, outfit: 'suit', hdBody: 'skHero', num: 'kerupuk', main: '#147f98', second: '#ff7a1c', accent: '#ffcf1c', pants: '#147f98', topeng: '#ff7a1c', jubah: '#ffcf1c', cuff: '#ff7a1c', wide: 1.34, scale: 1.04, shoe: '#ff7a1c', shoeB: '#ffcf1c', sepatu: 'boot', limbs: {ua: '#147f98', fa: '#147f98', hand: FACE, thigh: '#147f98', shin: '#ff7a1c'}},
  skH2: {skin: '#f0d0b2', hair: '#5a1c24', hairStyle: 'lepas', cantik: true, hd: true, jari: true, outfit: 'suit', hdBody: 'skHero', num: 'cabe', main: '#d81f3a', second: '#2f9a3a', accent: '#2f9a3a', pants: '#d81f3a', topeng: '#2f9a3a', jubah: '#2f9a3a', cuff: '#ffcf1c', wide: 1.06, scale: 0.98, shoe: '#2f9a3a', shoeB: '#ffcf1c', sepatu: 'boot', limbs: {ua: '#d81f3a', fa: '#d81f3a', hand: FACE, thigh: '#d81f3a', shin: '#2f9a3a'}},
  skH3: {skin: '#c98e62', hair: '#1b1820', hairStyle: 'cepak', hd: true, jari: true, outfit: 'suit', hdBody: 'skHero', num: 'gas', main: '#55b82c', second: '#ffcf1c', accent: '#f4f1ea', pants: '#55b82c', kumisBP: true, topeng: '#23222c', jubah: '#f4f1ea', cuff: '#ffcf1c', wide: 1.56, scale: 1.02, shoe: '#ffcf1c', shoeB: '#23222c', sepatu: 'boot', limbs: {ua: '#55b82c', fa: '#55b82c', hand: FACE, thigh: '#55b82c', shin: '#ffcf1c'}},
  wlP: {skin: '#d9a77c', hair: '#15121a', hairStyle: 'ombak', hd: true, jari: true, outfit: 'suit', hdBody: 'wl', jsy: 'ita', mikro: true, sila: 'kolor', main: '#1d55dc', second: '#ffffff', accent: '#ffffff', pants: '#1b1922', wide: 1.27, scale: 1.0, shoe: '#24222b', shoeB: '#ffffff', sepatu: 'sneaker', kacaWL: 'tebal', jgt: 'sol', watch: true, wrist: 'hitam', jamKanan: true, limbs: {ua: '#1d55dc', fa: FACE, hand: FACE, thigh: '#1b1922', shin: FACE}},
  wlU: {skin: '#d9a77c', hair: '#1a161d', hairStyle: 'acak', hd: true, jari: true, outfit: 'suit', hdBody: 'wl', jsy: 'esp', mikro: true, sila: 'lutut', main: '#f6f3ea', second: '#ffffff', accent: '#ffffff', pants: '#93836a', wide: 1.0, scale: 1.0, shoe: '#24222b', shoeB: '#ffffff', sepatu: 'sneaker', jgt: 'tipis', limbs: {ua: '#f6f3ea', fa: FACE, hand: FACE, thigh: '#93836a', shin: '#93836a'}},
  wlN: {skin: '#d9a77c', hair: '#17141b', hairStyle: 'ponip', hd: true, jari: true, outfit: 'suit', hdBody: 'wl', jsy: 'egy', mikro: true, sila: 'polos', main: '#f04b22', second: '#ffffff', accent: '#ffffff', pants: '#6a5c54', wide: 1.03, scale: 1.0, shoe: '#24222b', shoeB: '#ffffff', sepatu: 'sneaker', kacaWL: 'bulat', jgt: 'kumis', limbs: {ua: '#f04b22', fa: FACE, hand: FACE, thigh: '#6a5c54', shin: '#6a5c54'}},
  wlW: {skin: '#d9a77c', hair: '#17141c', hairStyle: 'cepaks', hd: true, jari: true, outfit: 'suit', hdBody: 'wl', jsy: 'mex', mikro: true, sila: 'sepatu', main: '#0d7450', second: '#ffffff', accent: '#ffffff', pants: '#1c2a52', wide: 1.3, scale: 1.0, shoe: '#24222b', shoeB: '#ffffff', sepatu: 'sneaker', kacaWL: 'gelap', watch: true, wrist: 'perak', limbs: {ua: '#0d7450', fa: FACE, hand: FACE, thigh: '#1c2a52', shin: '#1c2a52'}},
  wlWj: {skin: '#d9a77c', hair: '#17141c', hairStyle: 'cepaks', hd: true, jari: true, outfit: 'suit', hdBody: 'wl', jsy: 'jpn', sila: 'sepatu', main: '#1c3fb0', second: '#ffffff', accent: '#ffffff', pants: '#1c2a52', wide: 1.3, scale: 1.0, shoe: '#24222b', shoeB: '#ffffff', sepatu: 'sneaker', kacaWL: 'gelap', watch: true, wrist: 'perak', limbs: {ua: '#1c3fb0', fa: FACE, hand: FACE, thigh: '#1c2a52', shin: '#1c2a52'}},
  wlWh: {skin: '#d9a77c', hair: '#17141c', hairStyle: 'cepaks', hd: true, jari: true, outfit: 'suit', hdBody: 'wl', jsy: 'jpn', sila: 'sepatu', main: '#1c3fb0', second: '#ffffff', accent: '#ffffff', pants: '#1c2a52', wide: 1.3, scale: 1.0, shoe: '#24222b', shoeB: '#ffffff', sepatu: 'sneaker', kacaWL: 'gelap', watch: true, wrist: 'perak', hachi: true, limbs: {ua: '#1c3fb0', fa: FACE, hand: FACE, thigh: '#1c2a52', shin: '#1c2a52'}},
  wlWp: {skin: '#d9a77c', hair: '#17141c', hairStyle: 'cepaks', hd: true, jari: true, outfit: 'suit', hdBody: 'wl', jsy: 'por', sila: 'sepatu', main: '#cb1f2f', second: '#ffffff', accent: '#ffffff', pants: '#1c2a52', wide: 1.3, scale: 1.0, shoe: '#24222b', shoeB: '#ffffff', sepatu: 'sneaker', kacaWL: 'gelap', watch: true, wrist: 'perak', limbs: {ua: '#cb1f2f', fa: FACE, hand: FACE, thigh: '#1c2a52', shin: '#1c2a52'}},
  wlWb: {skin: '#d9a77c', hair: '#17141c', hairStyle: 'cepaks', hd: true, jari: true, outfit: 'suit', hdBody: 'wl', jsy: 'bra', sila: 'sepatu', main: '#ffd21c', second: '#ffffff', accent: '#ffffff', pants: '#1c2a52', wide: 1.3, scale: 1.0, shoe: '#24222b', shoeB: '#ffffff', sepatu: 'sneaker', kacaWL: 'gelap', watch: true, wrist: 'perak', limbs: {ua: '#ffd21c', fa: FACE, hand: FACE, thigh: '#1c2a52', shin: '#1c2a52'}},
  wlWm: {skin: '#d9a77c', hair: '#17141c', hairStyle: 'cepaks', hd: true, jari: true, outfit: 'suit', hdBody: 'wl', jsy: 'por', sila: 'sepatu', main: '#cb1f2f', second: '#ffffff', accent: '#ffffff', pants: '#1c2a52', wide: 1.3, scale: 0.43, shoe: '#24222b', shoeB: '#ffffff', sepatu: 'sneaker', kacaWL: 'gelap', watch: true, wrist: 'perak', limbs: {ua: '#cb1f2f', fa: FACE, hand: FACE, thigh: '#1c2a52', shin: '#1c2a52'}},
  wlPp: {skin: '#d9a77c', hair: '#15121a', hairStyle: 'ombak', hd: true, jari: true, outfit: 'suit', hdBody: 'wl', jsy: 'por', sila: 'kolor', main: '#cb1f2f', second: '#ffffff', accent: '#ffffff', pants: '#1b1922', wide: 1.27, scale: 1.0, shoe: '#24222b', shoeB: '#ffffff', sepatu: 'sneaker', kacaWL: 'tebal', jgt: 'sol', watch: true, wrist: 'hitam', jamKanan: true, limbs: {ua: '#cb1f2f', fa: FACE, hand: FACE, thigh: '#1b1922', shin: FACE}},
  wlUp: {skin: '#d9a77c', hair: '#1a161d', hairStyle: 'acak', hd: true, jari: true, outfit: 'suit', hdBody: 'wl', jsy: 'por', sila: 'lutut', main: '#cb1f2f', second: '#ffffff', accent: '#ffffff', pants: '#93836a', wide: 1.0, scale: 1.0, shoe: '#24222b', shoeB: '#ffffff', sepatu: 'sneaker', jgt: 'tipis', limbs: {ua: '#cb1f2f', fa: FACE, hand: FACE, thigh: '#93836a', shin: '#93836a'}},
  wlNs: {skin: '#d9a77c', hair: '#17141b', hairStyle: 'ponip', hd: true, jari: true, outfit: 'suit', hdBody: 'wl', jsy: 'spa', sila: 'polos', main: '#cf1c2c', second: '#ffffff', accent: '#ffffff', pants: '#6a5c54', wide: 1.03, scale: 1.0, shoe: '#24222b', shoeB: '#ffffff', sepatu: 'sneaker', kacaWL: 'bulat', jgt: 'kumis', limbs: {ua: '#cf1c2c', fa: FACE, hand: FACE, thigh: '#6a5c54', shin: '#6a5c54'}},
  wlPj: {skin: '#d9a77c', hair: '#15121a', hairStyle: 'ombak', hd: true, jari: true, outfit: 'suit', hdBody: 'wl', jsy: 'jpn', sila: 'kolor', main: '#1c3fb0', second: '#ffffff', accent: '#ffffff', pants: '#1b1922', wide: 1.27, scale: 1.0, shoe: '#24222b', shoeB: '#ffffff', sepatu: 'sneaker', kacaWL: 'tebal', jgt: 'sol', watch: true, wrist: 'hitam', jamKanan: true, limbs: {ua: '#1c3fb0', fa: FACE, hand: FACE, thigh: '#1b1922', shin: FACE}},
  wlNb: {skin: '#d9a77c', hair: '#17141b', hairStyle: 'ponip', hd: true, jari: true, outfit: 'suit', hdBody: 'wl', jsy: 'bra', sila: 'polos', main: '#ffd21c', second: '#ffffff', accent: '#ffffff', pants: '#6a5c54', wide: 1.03, scale: 1.0, shoe: '#24222b', shoeB: '#ffffff', sepatu: 'sneaker', kacaWL: 'bulat', jgt: 'kumis', limbs: {ua: '#ffd21c', fa: FACE, hand: FACE, thigh: '#6a5c54', shin: '#6a5c54'}},
  wlJ: {skin: '#d9a77c', hair: '#1b1820', hairStyle: 'acak', hd: true, jari: true, outfit: 'suit', hdBody: 'wl', jsy: 'jpn', num: '10', main: '#1c3fb0', second: '#ffffff', accent: '#ffffff', pants: '#f3f1fa', wide: 1.1, scale: 1.0, shoe: '#ff2f4a', shoeB: '#ffffff', sepatu: 'boot', sockY: 0.3, limbs: {ua: '#1c3fb0', fa: FACE, hand: FACE, thigh: '#f3f1fa', shin: FACE, sock: '#1c3fb0'}},
  wlJ2: {skin: '#d9a77c', hair: '#1b1820', hairStyle: 'cepaks', hd: true, jari: true, outfit: 'suit', hdBody: 'wl', jsy: 'jpn', num: '7', main: '#1c3fb0', second: '#ffffff', accent: '#ffffff', pants: '#f3f1fa', wide: 1.08, scale: 1.0, shoe: '#c6ff3a', shoeB: '#ffffff', sepatu: 'boot', sockY: 0.3, limbs: {ua: '#1c3fb0', fa: FACE, hand: FACE, thigh: '#f3f1fa', shin: FACE, sock: '#1c3fb0'}},
  wlB: {skin: '#d9a77c', hair: '#17131a', hairStyle: 'cepaks', hd: true, jari: true, outfit: 'suit', hdBody: 'wl', jsy: 'bra', num: '9', main: '#ffd21c', second: '#ffffff', accent: '#ffffff', pants: '#2456cc', wide: 1.14, scale: 1.02, shoe: '#18c5d8', shoeB: '#ffffff', sepatu: 'boot', sockY: 0.3, limbs: {ua: '#ffd21c', fa: FACE, hand: FACE, thigh: '#2456cc', shin: FACE, sock: '#ffffff'}},
  wlB2: {skin: '#d9a77c', hair: '#1b1820', hairStyle: 'acak', hd: true, jari: true, outfit: 'suit', hdBody: 'wl', jsy: 'bra', num: '11', main: '#ffd21c', second: '#ffffff', accent: '#ffffff', pants: '#2456cc', wide: 1.1, scale: 1.0, shoe: '#ff2f4a', shoeB: '#ffffff', sepatu: 'boot', sockY: 0.3, limbs: {ua: '#ffd21c', fa: FACE, hand: FACE, thigh: '#2456cc', shin: FACE, sock: '#ffffff'}},
  wlT1: {skin: '#d9a77c', hair: '#1b1820', hairStyle: 'acak', hd: true, jari: true, outfit: 'suit', hdBody: 'wl', jsy: 'por', num: '8', main: '#cb1f2f', second: '#ffffff', accent: '#ffffff', pants: '#15653c', wide: 1.12, scale: 1.0, shoe: '#ffd23a', shoeB: '#ffffff', sepatu: 'boot', sockY: 0.3, limbs: {ua: '#cb1f2f', fa: FACE, hand: FACE, thigh: '#15653c', shin: FACE, sock: '#cb1f2f'}},
  wlT2: {skin: '#d9a77c', hair: '#2a1c16', hairStyle: 'cepaks', hd: true, jari: true, outfit: 'suit', hdBody: 'wl', jsy: 'esp', num: '10', main: '#f6f3ea', second: '#ffffff', accent: '#ffffff', pants: '#8a1a34', wide: 1.1, scale: 1.0, shoe: '#18c5d8', shoeB: '#ffffff', sepatu: 'boot', sockY: 0.3, limbs: {ua: '#f6f3ea', fa: FACE, hand: FACE, thigh: '#8a1a34', shin: FACE, sock: '#f6f3ea'}},
  wlAr: {skin: '#d9a77c', hair: '#5b3d27', hairStyle: 'tekstur', janggut: true, hd: true, jari: true, outfit: 'suit', hdBody: 'nyj', main: '#8fcdf4', second: '#ffffff', accent: '#ffffff', pants: '#20263f', num: '10', lengan: '#ffffff', wide: 1.08, scale: 0.98, shoe: '#ffd23a', shoeB: '#ffffff', sepatu: 'boot', sockY: 0.3, limbs: {ua: '#8fcdf4', fa: FACE, hand: FACE, thigh: '#20263f', shin: FACE, sock: '#ffffff'}},
  wlBu: {skin: '#d9a77c', hair: '#f0c04a', hairStyle: 'acak', hd: true, jari: true, outfit: 'suit', hdBody: 'nyj', main: '#f7f4fb', second: '#d3202f', accent: '#ffffff', pants: '#d3202f', num: '8', lengan: '#d3202f', wide: 1.12, scale: 1.05, shoe: '#17141b', shoeB: '#c6ff4a', sepatu: 'boot', sockY: 0.3, limbs: {ua: '#f7f4fb', fa: FACE, hand: FACE, thigh: '#d3202f', shin: FACE, sock: '#f7f4fb'}},
  wlK: {skin: '#d9a77c', hair: '#1b1820', hairStyle: 'cepaks', hd: true, jari: true, outfit: 'suit', hdBody: 'nyj', main: '#c6ff3a', second: '#17141b', accent: '#17141b', pants: '#17141b', num: '1', lengan: '#17141b', wide: 1.16, scale: 1.04, shoe: '#ff7a1c', shoeB: '#ffffff', sepatu: 'boot', sockY: 0.3, limbs: {ua: '#c6ff3a', fa: FACE, hand: FACE, thigh: '#17141b', shin: FACE, sock: '#c6ff3a'}},
  warga2: {skin: '#c8915f', hair: '#d8d4dc', hairStyle: 'part', hat: 'kopiah', hatCol: '#f4f2ec', outfit: 'koko', main: '#e8d8a8', second: '#f6efd8', accent: '#b08a3a', pants: '#3a3a48', sarung: '#2f5a8a', mustache: true, scale: 0.97, shoe: '#5a3a22'},
  // ---------- RONALDO DI TEBET, HD (2026-12-24): people of the World Cup final, Euro 2016, the PSPT TEBET pitch and the campaign ----------
  rtP8: {skin: '#d9a77c', hair: '#2a1c16', hairStyle: 'acak', por: true, hd: true, jari: true, outfit: 'suit', hdBody: 'por', main: '#b81f30', second: '#ffffff', accent: '#0d7f79', pants: '#ad1d2d', num: '8', nama: 'BRUNO', wide: 1.12, scale: 1.02, shoe: '#18c5d8', shoeB: '#ffffff', sepatu: 'boot', limbs: {ua: '#b81f30', fa: '#b81f30', hand: FACE, thigh: '#ad1d2d', shin: FACE, sock: '#b81f30'}},   // RONALDO TEBET HD: Portugal 8, 11, 3
  rtP11: {skin: '#d9a77c', hair: '#17141c', hairStyle: 'jabrik', por: true, hd: true, jari: true, outfit: 'suit', hdBody: 'por', main: '#b81f30', second: '#ffffff', accent: '#0d7f79', pants: '#ad1d2d', num: '11', nama: 'JOAO', wide: 1.1, scale: 1.0, shoe: '#ffffff', shoeB: '#e4283c', sepatu: 'boot', limbs: {ua: '#b81f30', fa: '#b81f30', hand: FACE, thigh: '#ad1d2d', shin: FACE, sock: '#b81f30'}},
  rtP3: {skin: '#d9a77c', hair: '#1b1418', hairStyle: 'kribo', por: true, hd: true, jari: true, outfit: 'suit', hdBody: 'por', main: '#b81f30', second: '#ffffff', accent: '#0d7f79', pants: '#ad1d2d', num: '3', nama: 'NUNO', wide: 1.24, scale: 1.08, shoe: '#c6ff4a', shoeB: '#17141b', sepatu: 'boot', limbs: {ua: '#b81f30', fa: '#b81f30', hand: FACE, thigh: '#ad1d2d', shin: FACE, sock: '#b81f30'}},
  rtL5: {skin: '#e0b48c', hair: '#1b1820', hairStyle: 'cepak', janggut: true, hd: true, jari: true, outfit: 'suit', hdBody: 'nyj', main: '#f3f6ff', second: '#2257dc', accent: '#ffffff', pants: '#2257dc', num: '5', lengan: '#2257dc', wide: 1.3, scale: 1.07, shoe: '#17141b', shoeB: '#ffd23a', sepatu: 'boot', sockY: 0.3, limbs: {ua: '#f3f6ff', fa: FACE, hand: FACE, thigh: '#2257dc', shin: FACE, sock: '#f3f6ff'}},   // the other finalist: 5 (the hard tackler), 9, 4
  rtL9: {skin: '#e0b48c', hair: '#a8682c', hairStyle: 'ombak', hd: true, jari: true, outfit: 'suit', hdBody: 'nyj', main: '#f3f6ff', second: '#2257dc', accent: '#ffffff', pants: '#2257dc', num: '9', lengan: '#2257dc', wide: 1.12, scale: 1.02, shoe: '#ff7a1c', shoeB: '#ffffff', sepatu: 'boot', sockY: 0.3, limbs: {ua: '#f3f6ff', fa: FACE, hand: FACE, thigh: '#2257dc', shin: FACE, sock: '#f3f6ff'}},
  rtL4: {skin: '#e0b48c', hair: '#2a2028', hairStyle: 'tekstur', hd: true, jari: true, outfit: 'suit', hdBody: 'nyj', main: '#f3f6ff', second: '#2257dc', accent: '#ffffff', pants: '#2257dc', num: '4', lengan: '#2257dc', wide: 1.18, scale: 1.04, shoe: '#18c5d8', shoeB: '#17141b', sepatu: 'boot', sockY: 0.3, limbs: {ua: '#f3f6ff', fa: FACE, hand: FACE, thigh: '#2257dc', shin: FACE, sock: '#f3f6ff'}},
  rtF10: {skin: '#c8946a', hair: '#17141c', hairStyle: 'cepaks', hd: true, jari: true, outfit: 'suit', hdBody: 'wl', jsy: 'fra', main: '#1f45b4', second: '#ffffff', accent: '#e2303c', pants: '#ffffff', num: '10', wide: 1.1, scale: 1.02, shoe: '#ffd23a', shoeB: '#17141b', sepatu: 'boot', sockY: 0.3, limbs: {ua: '#1f45b4', fa: FACE, hand: FACE, thigh: '#ffffff', shin: FACE, sock: '#e2303c'}},   // France (Euro 2016): 10 and 6
  rtF6: {skin: '#c8946a', hair: '#1b1418', hairStyle: 'kribo', hd: true, jari: true, outfit: 'suit', hdBody: 'wl', jsy: 'fra', main: '#1f45b4', second: '#ffffff', accent: '#e2303c', pants: '#ffffff', num: '6', wide: 1.2, scale: 1.08, shoe: '#17141b', shoeB: '#e2303c', sepatu: 'boot', sockY: 0.3, limbs: {ua: '#1f45b4', fa: FACE, hand: FACE, thigh: '#ffffff', shin: FACE, sock: '#e2303c'}},
  rtM1: {skin: '#c8915f', hair: '#17141c', hairStyle: 'cepak', hat: 'topiHD', hatCol: '#ffffff', hatBand: '#ff6f16', hd: true, jari: true, outfit: 'suit', hdBody: 'rtMedis', main: '#ff6f16', second: '#cfd5e2', accent: '#ffffff', pants: '#26324e', cuff: '#d6ff2c', wide: 1.18, scale: 1.02, shoe: '#17141b', shoeB: '#d6ff2c', sepatu: 'boot', limbs: {ua: '#ff6f16', fa: '#ff6f16', hand: FACE, thigh: '#26324e', shin: '#26324e'}},   // paramedics
  rtM2: {skin: '#e0b088', hair: '#3a2018', hairStyle: 'ponip', cantik: true, hd: true, jari: true, outfit: 'suit', hdBody: 'rtMedis', main: '#ff6f16', second: '#cfd5e2', accent: '#ffffff', pants: '#26324e', cuff: '#d6ff2c', wide: 1.04, scale: 0.98, shoe: '#17141b', shoeB: '#d6ff2c', sepatu: 'boot', limbs: {ua: '#ff6f16', fa: '#ff6f16', hand: FACE, thigh: '#26324e', shin: '#26324e'}},
  rtJ: {skin: '#b88058', hair: '#8a8690', hairStyle: 'cepak', hat: 'topiHD', hatCol: '#e4283c', hatBand: '#ffffff', kumisNY: true, hd: true, jari: true, outfit: 'suit', hdBody: 'rtPolo', main: '#2468dc', second: '#ffffff', accent: '#ffd23a', pants: '#20222e', lengan: '#ffffff', watch: true, wrist: 'digital', wide: 1.34, scale: 1.02, shoe: '#e4283c', shoeB: '#ffffff', sepatu: 'sandal', limbs: {ua: '#2468dc', fa: FACE, hand: FACE, thigh: '#20222e', shin: '#20222e'}},   // keeper of the PSPT TEBET pitch
  rtB: {skin: '#c99a72', hair: '#211e26', hairStyle: 'cepak', kaca: 'hitam', watch: true, wrist: 'digital', hd: true, jari: true, outfit: 'suit', hdBody: 'rtPspt', main: '#b4ee34', second: '#16151b', accent: '#16151b', pants: '#16151b', num: '9', nama: 'BOS', lengan: '#16151b', wide: 1.22, scale: 1.0, shoe: '#ff5a2c', shoeB: '#ffffff', sepatu: 'boot', sockY: 0.3, limbs: {ua: '#b4ee34', fa: FACE, hand: FACE, thigh: '#16151b', shin: FACE, sock: '#b4ee34'}},   // the buzz-cut host in the PSPT TEBET kit / as a Portugal fan
  rtBf: {skin: '#c99a72', hair: '#211e26', hairStyle: 'cepak', kaca: 'hitam', watch: true, wrist: 'digital', cat: ['#0c8a4e', '#e4202f'], hd: true, jari: true, outfit: 'suit', hdBody: 'nyf', num: 'tim', main: '#d3202f', second: '#0c7a4a', accent: '#ffd23a', pants: '#2b2f55', lengan: '#0c7a4a', syal: ['#d3202f', '#0c7a4a'], wide: 1.22, scale: 1.0, shoe: '#ffffff', shoeB: '#e4283c', sepatu: 'sneaker', limbs: {ua: '#d3202f', fa: FACE, hand: FACE, thigh: '#2b2f55', shin: '#2b2f55'}},
  rtK1: {skin: '#c8915f', hair: '#17141c', hairStyle: 'poni', hd: true, jari: true, outfit: 'suit', hdBody: 'rtPspt', main: '#b4ee34', second: '#16151b', accent: '#16151b', pants: '#16151b', num: '10', nama: 'UCUP', lengan: '#16151b', headK: 1.1, wide: 1.0, scale: 0.78, shoe: '#e4283c', shoeB: '#ffffff', sepatu: 'boot', sockY: 0.3, limbs: {ua: '#b4ee34', fa: FACE, hand: FACE, thigh: '#16151b', shin: FACE, sock: '#b4ee34'}},   // three kids of the neighbourhood club
  rtK2: {skin: '#d9a57a', hair: '#2a1c16', hairStyle: 'acak', hd: true, jari: true, outfit: 'suit', hdBody: 'rtPspt', main: '#b4ee34', second: '#16151b', accent: '#16151b', pants: '#16151b', num: '8', nama: 'JOKO', lengan: '#16151b', headK: 1.1, wide: 1.12, scale: 0.74, shoe: '#2f6fe0', shoeB: '#ffffff', sepatu: 'boot', sockY: 0.3, limbs: {ua: '#b4ee34', fa: FACE, hand: FACE, thigh: '#16151b', shin: FACE, sock: '#b4ee34'}},
  rtK3: {skin: '#b98258', hair: '#17141c', hairStyle: 'cepak', hd: true, jari: true, outfit: 'suit', hdBody: 'rtPspt', main: '#b4ee34', second: '#16151b', accent: '#16151b', pants: '#16151b', num: '3', nama: 'DANU', lengan: '#16151b', headK: 1.1, wide: 0.94, scale: 0.8, shoe: '#ffd23a', shoeB: '#17141b', sepatu: 'boot', sockY: 0.3, limbs: {ua: '#b4ee34', fa: FACE, hand: FACE, thigh: '#16151b', shin: FACE, sock: '#b4ee34'}},
  rtC: {skin: '#c8915f', hair: '#17141c', hairStyle: 'cepak', hat: 'peciHD', hatCol: '#17141d', kumisNY: true, hd: true, jari: true, outfit: 'suit', hdBody: 'rtCaleg', main: '#eadcff', second: '#ffd23a', accent: '#7a3fd0', pants: '#23212c', watch: true, wrist: 'emas', wide: 1.3, scale: 1.02, shoe: '#17141b', sepatu: 'pantofel', limbs: {ua: '#d9c0ff', fa: '#d9c0ff', hand: FACE, thigh: '#23212c', shin: '#23212c'}},   // a make-believe candidate (party No. 1, purple) and two supporters
  rtS1: {skin: '#d9a77c', hair: '#17141c', hairStyle: 'tekstur', hat: 'topiHD', hatCol: '#7a3fd0', hatBand: '#ffd23a', hd: true, jari: true, outfit: 'suit', hdBody: 'rtKaos', main: '#7a3fd0', second: '#ffd23a', accent: '#ffffff', pants: '#3a5f9a', lengan: '#ffd23a', wide: 1.2, scale: 1.0, shoe: '#ffffff', shoeB: '#7a3fd0', sepatu: 'sneaker', limbs: {ua: '#7a3fd0', fa: FACE, hand: FACE, thigh: '#3a5f9a', shin: '#3a5f9a'}},
  rtS2: {skin: '#d9a77c', hair: '#ffd23a', hairStyle: 'kerudung', cantik: true, hd: true, jari: true, outfit: 'suit', hdBody: 'rtKaos', main: '#7a3fd0', second: '#ffd23a', accent: '#ffffff', pants: '#2b2f55', lengan: '#ffd23a', wide: 1.02, scale: 0.96, shoe: '#ffffff', shoeB: '#7a3fd0', sepatu: 'sneaker', limbs: {ua: '#7a3fd0', fa: '#7a3fd0', hand: FACE, thigh: '#2b2f55', shin: '#2b2f55'}},
  rtN1: {skin: '#d9a77c', hair: '#3a3440', hairStyle: 'cepak', hd: true, jari: true, outfit: 'suit', hdBody: 'nyf', num: 'garis', main: '#d3202f', second: '#0c7a4a', accent: '#ffd23a', pants: '#4a4a5c', lengan: '#0c7a4a', hat: 'topiHD', hatCol: '#d3202f', hatBand: '#ffd23a', syal: ['#d3202f', '#0c7a4a'], wide: 1.26, scale: 1.0, shoe: '#ffffff', shoeB: '#d3202f', sepatu: 'sneaker', limbs: {ua: '#d3202f', fa: FACE, hand: FACE, thigh: '#4a4a5c', shin: '#4a4a5c'}},
  rtN2: {skin: '#d9a77c', hair: '#0c7a4a', hairStyle: 'kerudung', hd: true, jari: true, outfit: 'suit', hdBody: 'nyf', num: 'tim', main: '#d3202f', second: '#0c7a4a', accent: '#ffd23a', pants: '#2b2f55', cat: ['#d3202f', '#0c7a4a'], wide: 1.06, scale: 1.0, shoe: '#ffffff', shoeB: '#d3202f', sepatu: 'sneaker', limbs: {ua: '#d3202f', fa: '#d3202f', hand: FACE, thigh: '#2b2f55', shin: '#2b2f55'}},
  rtN3: {skin: '#d9a77c', hair: '#2a2028', hairStyle: 'kribo', hd: true, jari: true, outfit: 'suit', hdBody: 'nyf', num: 'tegak', main: '#0c7a4a', second: '#d3202f', accent: '#ffd23a', pants: '#3a3a48', lengan: '#d3202f', kumisNY: true, wide: 1.2, scale: 1.0, shoe: '#ffffff', shoeB: '#0c7a4a', sepatu: 'sneaker', limbs: {ua: '#0c7a4a', fa: FACE, hand: FACE, thigh: '#3a3a48', shin: '#3a3a48'}},
  rtN4: {skin: '#d9a77c', hair: '#1b1820', hairStyle: 'poni', hd: true, jari: true, outfit: 'suit', hdBody: 'nyf', num: 'tim', main: '#d3202f', second: '#0c7a4a', accent: '#ffd23a', pants: '#2b2f55', lengan: '#0c7a4a', cat: ['#ffd23a', '#0c7a4a'], headK: 1.1, wide: 1.0, scale: 0.76, shoe: '#ffffff', shoeB: '#d3202f', sepatu: 'sneaker', limbs: {ua: '#d3202f', fa: FACE, hand: FACE, thigh: '#2b2f55', shin: '#2b2f55'}},
  rtN5: {skin: '#d9a77c', hair: '#1b1820', hairStyle: 'tekstur', hd: true, jari: true, outfit: 'suit', hdBody: 'nyf', num: 'hoodie', main: '#0c7a4a', second: '#d3202f', accent: '#ffd23a', pants: '#4a4a5c', specs: 'bulat', wide: 1.12, scale: 1.0, shoe: '#ffffff', shoeB: '#0c7a4a', sepatu: 'sneaker', limbs: {ua: '#0c7a4a', fa: '#0c7a4a', hand: FACE, thigh: '#4a4a5c', shin: '#4a4a5c'}},
  rtN6: {skin: '#d9a77c', hair: '#5a2f1e', hairStyle: 'lepas', hd: true, jari: true, outfit: 'suit', hdBody: 'nyf', num: 'garis', main: '#ffffff', second: '#d3202f', accent: '#0c7a4a', pants: '#2b2f55', lengan: '#d3202f', cat: ['#0c7a4a', '#d3202f'], wide: 1.0, scale: 1.0, shoe: '#ffffff', shoeB: '#ffffff', sepatu: 'sneaker', limbs: {ua: '#ffffff', fa: FACE, hand: FACE, thigh: '#2b2f55', shin: '#2b2f55'}},
  rtN7: {skin: '#d9a77c', hair: '#1b1820', hairStyle: 'belah', hd: true, jari: true, outfit: 'suit', hdBody: 'nyf', num: 'tim', main: '#d3202f', second: '#0c7a4a', accent: '#ffd23a', pants: '#4a4a5c', lengan: '#0c7a4a', syal: ['#0c7a4a', '#ffd23a'], wide: 1.1, scale: 1.0, shoe: '#ffffff', shoeB: '#d3202f', sepatu: 'sneaker', limbs: {ua: '#d3202f', fa: FACE, hand: FACE, thigh: '#4a4a5c', shin: '#4a4a5c'}},
  rtN8: {skin: '#d9a77c', hair: '#d8d4dc', hairStyle: 'botakNY', hd: true, jari: true, outfit: 'suit', hdBody: 'nyf', num: 'tegak', main: '#d3202f', second: '#0c7a4a', accent: '#ffd23a', pants: '#3a3a48', lengan: '#ffd23a', specs: 'bulat', wide: 1.16, scale: 1.0, shoe: '#ffffff', shoeB: '#d3202f', sepatu: 'sneaker', limbs: {ua: '#d3202f', fa: FACE, hand: FACE, thigh: '#3a3a48', shin: '#3a3a48'}},
  rtU1: {skin: '#d9a77c', hair: '#2a2028', hairStyle: 'cepaks', hd: true, jari: true, outfit: 'suit', hdBody: 'nyf', num: 'garis', main: '#f3f6ff', second: '#2257dc', accent: '#2257dc', pants: '#3a3a48', lengan: '#2257dc', hat: 'topiHD', hatCol: '#2257dc', hatBand: '#ffffff', wide: 1.18, scale: 1.0, shoe: '#ffffff', shoeB: '#f3f6ff', sepatu: 'sneaker', limbs: {ua: '#f3f6ff', fa: FACE, hand: FACE, thigh: '#3a3a48', shin: '#3a3a48'}},
  rtU2: {skin: '#d9a77c', hair: '#8a4a22', hairStyle: 'ombak', hd: true, jari: true, outfit: 'suit', hdBody: 'nyf', num: 'tim', main: '#2257dc', second: '#f3f6ff', accent: '#ffffff', pants: '#4a4a5c', lengan: '#f3f6ff', syal: ['#2257dc', '#ffffff'], wide: 1.08, scale: 1.0, shoe: '#ffffff', shoeB: '#2257dc', sepatu: 'sneaker', limbs: {ua: '#2257dc', fa: FACE, hand: FACE, thigh: '#4a4a5c', shin: '#4a4a5c'}},
  rtU3: {skin: '#d9a77c', hair: '#ffffff', hairStyle: 'kerudung', hd: true, jari: true, outfit: 'suit', hdBody: 'nyf', num: 'tegak', main: '#f3f6ff', second: '#2257dc', accent: '#2257dc', pants: '#2b2f55', cat: ['#2257dc', '#2257dc'], wide: 1.02, scale: 1.0, shoe: '#ffffff', shoeB: '#f3f6ff', sepatu: 'sneaker', limbs: {ua: '#f3f6ff', fa: '#f3f6ff', hand: FACE, thigh: '#2b2f55', shin: '#2b2f55'}},
  rtU4: {skin: '#d9a77c', hair: '#1b1820', hairStyle: 'acak', hd: true, jari: true, outfit: 'suit', hdBody: 'nyf', num: 'tim', main: '#f3f6ff', second: '#2257dc', accent: '#2257dc', pants: '#3a5f9a', lengan: '#2257dc', specs: 'bulat', wide: 1.14, scale: 1.0, shoe: '#ffffff', shoeB: '#f3f6ff', sepatu: 'sneaker', limbs: {ua: '#f3f6ff', fa: FACE, hand: FACE, thigh: '#3a5f9a', shin: '#3a5f9a'}},
  rtE1: {skin: '#d9a77c', hair: '#2a1c16', hairStyle: 'belah', hd: true, jari: true, outfit: 'suit', hdBody: 'nyf', num: 'tim', main: '#1f45b4', second: '#e2303c', accent: '#ffffff', pants: '#4a4a5c', lengan: '#e2303c', syal: ['#1f45b4', '#ffffff'], cat: ['#1f45b4', '#e2303c'], wide: 1.12, scale: 1.0, shoe: '#ffffff', shoeB: '#1f45b4', sepatu: 'sneaker', limbs: {ua: '#1f45b4', fa: FACE, hand: FACE, thigh: '#4a4a5c', shin: '#4a4a5c'}},
  rtE2: {skin: '#d9a77c', hair: '#c98a3a', hairStyle: 'lepas', hd: true, jari: true, outfit: 'suit', hdBody: 'nyf', num: 'garis', main: '#ffffff', second: '#1f45b4', accent: '#e2303c', pants: '#2b2f55', lengan: '#1f45b4', cat: ['#1f45b4', '#e2303c'], wide: 1.0, scale: 1.0, shoe: '#ffffff', shoeB: '#ffffff', sepatu: 'sneaker', limbs: {ua: '#ffffff', fa: FACE, hand: FACE, thigh: '#2b2f55', shin: '#2b2f55'}},
  rtE3: {skin: '#d9a77c', hair: '#1b1418', hairStyle: 'kribo', hd: true, jari: true, outfit: 'suit', hdBody: 'nyf', num: 'tegak', main: '#1f45b4', second: '#ffffff', accent: '#e2303c', pants: '#3a3a48', lengan: '#e2303c', wide: 1.2, scale: 1.0, shoe: '#ffffff', shoeB: '#1f45b4', sepatu: 'sneaker', limbs: {ua: '#1f45b4', fa: FACE, hand: FACE, thigh: '#3a3a48', shin: '#3a3a48'}},
  rtE4: {skin: '#d9a77c', hair: '#3a3440', hairStyle: 'cepak', hd: true, jari: true, outfit: 'suit', hdBody: 'nyf', num: 'hoodie', main: '#1f45b4', second: '#e2303c', accent: '#ffffff', pants: '#4a4a5c', hat: 'topiHD', hatCol: '#e2303c', hatBand: '#ffffff', wide: 1.24, scale: 1.0, shoe: '#ffffff', shoeB: '#1f45b4', sepatu: 'sneaker', limbs: {ua: '#1f45b4', fa: '#1f45b4', hand: FACE, thigh: '#4a4a5c', shin: '#4a4a5c'}},
  // ---- the dark-studio podcast + the taxi lie (chars/hdtaksi): A knitted kopiah + beard, B peci + black sarong, C keffiyeh turban (storyteller), D tilted peci + thick glasses; txR = C off duty,
  // txT the "taxi driver" / txMj old jacket / txMb jacket open / txM the hotel manager (one man), txV the friend, txN fried-rice seller, txH bellboys, txP front desk
  txA: {skin: '#d9a77c', hair: '#1c1820', hairStyle: 'sampingTX', hat: 'kopiahTX', hatCol: '#fbfaf6', wajahTX: 'jenggotTX', hd: true, jari: true, outfit: 'suit', hdBody: 'txKokoA', lenganHB: 'txTiga', main: '#f8f8fc', second: '#ffffff', accent: '#c9cbe0', pants: '#f4f4fa', watch: true, wrist: 'hitam', wide: 1.2, shoe: '#ffffff', shoeB: '#d0d2e4', sepatu: 'sneaker', sila: 'txA', limbs: {ua: '#f8f8fc', fa: '#f8f8fc', hand: FACE, thigh: '#f4f4fa', shin: '#f4f4fa'}},
  txB: {skin: '#e0b088', hair: '#1c1820', hairStyle: 'sampingTX', hat: 'peciHD', hatCol: '#17141d', hd: true, jari: true, outfit: 'suit', hdBody: 'txKokoB', lenganHB: 'txLinen', main: '#f8f8fc', second: '#ffffff', accent: '#c9cbe0', pants: '#24232d', watch: true, wrist: 'hitam', wide: 1.26, shoe: '#3a2a24', shoeB: '#d9b45a', sepatu: 'sandal', sila: 'txB', limbs: {ua: '#f8f8fc', fa: '#f8f8fc', hand: FACE, thigh: '#24232d', shin: '#24232d'}},
  txC: {skin: '#d9a77c', hair: '#1c1820', hairStyle: 'sampingTX', hat: 'sorbanTX', hatCol: '#ffe9ec', wajahTX: 'tipisTX', hd: true, jari: true, outfit: 'suit', hdBody: 'txKokoC', lenganHB: 'txLinen', main: '#f8f8fc', second: '#ffffff', accent: '#c9253f', pants: '#f4f4fa', watch: true, wrist: 'hitam', wide: 1.14, shoe: '#ffffff', shoeB: '#d0d2e4', sepatu: 'sneaker', sila: 'txC', limbs: {ua: '#f8f8fc', fa: '#f8f8fc', hand: FACE, thigh: '#f4f4fa', shin: '#f4f4fa'}},
  txD: {skin: '#e0b088', hair: '#1c1820', hairStyle: 'sampingTX', hat: 'peciHD', hatCol: '#17141d', miring: 0.1, wajahTX: 'kacamataTX', hd: true, jari: true, outfit: 'suit', hdBody: 'txKokoD', lenganHB: 'txLinen', main: '#f8f8fc', second: '#ffffff', accent: '#c9cbe0', pants: '#f7f7fb', watch: true, wrist: 'hitam', wide: 1.18, shoe: '#ffffff', shoeB: '#d0d2e4', sepatu: 'sneaker', sila: 'txD', limbs: {ua: '#f8f8fc', fa: '#f8f8fc', hand: FACE, thigh: '#f7f7fb', shin: '#f7f7fb'}},
  txR: {skin: '#d9a77c', hair: '#2a2430', hairStyle: 'plontos', wajahHB: 'mcB', hd: true, jari: true, panjang: 'kain', watch: true, wrist: 'hitam', outfit: 'suit', hdBody: 'mcSweter', lenganHB: 'mcGaris', sila: 'sepatu', main: '#fbf7ee', second: '#1f2c5c', accent: '#1f2c5c', pants: '#c79a5c', cuff: '#1f2c5c', wide: 1.12, scale: 1.0, shoe: '#24222b', shoeB: '#ffffff', sepatu: 'sneaker', limbs: {ua: '#fbf7ee', fa: '#fbf7ee', hand: FACE, thigh: '#c79a5c', shin: '#c79a5c'}},   // the storyteller away from the studio: the same man as mcB (buzz cut with a fade, thin moustache, striped shirt)
  txT: {skin: '#d9a77c', hair: '#1c1820', hairStyle: 'sampingTX', hat: 'petTX', hatCol: '#2f4a96', wajahTX: 'sedihTX', hd: true, jari: true, panjang: 'jas', outfit: 'suit', hdBody: 'txSupir', main: '#86bdf0', second: '#2f4a96', accent: '#23366e', pants: '#232a45', wide: 1.08, shoe: '#2a1d1a', shoeB: '#6a4a3a', sepatu: 'pantofel', lengan: '#2f4a96', limbs: {ua: '#86bdf0', fa: FACE, hand: FACE, thigh: '#232a45', shin: '#232a45'}},
  txM: {skin: '#d9a77c', hair: '#1c1820', hairStyle: 'belah', wajahTX: 'kumisTX', hd: true, jari: true, panjang: 'jas', outfit: 'suit', hdBody: 'txManajer', lenganHB: 'txJas', main: '#1a1d33', second: '#ffffff', accent: '#b01a34', pants: '#1a1d33', cuff: '#ffffff', watch: true, wrist: 'emas', wide: 1.1, shoe: '#16161c', shoeB: '#e8b84a', sepatu: 'pantofel', limbs: {ua: '#1a1d33', fa: '#1a1d33', hand: FACE, thigh: '#1a1d33', shin: '#1a1d33'}},
  txMj: {skin: '#d9a77c', hair: '#1c1820', hairStyle: 'belah', wajahTX: 'kumisTX', hd: true, jari: true, panjang: 'jas', outfit: 'suit', hdBody: 'txJaket', lenganHB: 'txJaket', main: '#8f7a52', second: '#ffffff', accent: '#b01a34', pants: '#1a1d33', cuff: '#5a4a2e', wide: 1.12, shoe: '#16161c', shoeB: '#e8b84a', sepatu: 'pantofel', limbs: {ua: '#8f7a52', fa: '#8f7a52', hand: FACE, thigh: '#1a1d33', shin: '#1a1d33'}},
  txMb: {skin: '#d9a77c', hair: '#1c1820', hairStyle: 'belah', wajahTX: 'kumisTX', hd: true, jari: true, panjang: 'jas', outfit: 'suit', hdBody: 'txJaketB', lenganHB: 'txJaket', main: '#8f7a52', second: '#ffffff', accent: '#b01a34', pants: '#1a1d33', cuff: '#5a4a2e', wide: 1.12, shoe: '#16161c', shoeB: '#e8b84a', sepatu: 'pantofel', limbs: {ua: '#8f7a52', fa: '#8f7a52', hand: FACE, thigh: '#1a1d33', shin: '#1a1d33'}},
  txV: {skin: '#f0cba4', hair: '#6b3d26', hairStyle: 'lurusB', hd: true, jari: true, panjang: 'kain', outfit: 'suit', hdBody: 'txRekan', lenganHB: 'txRajut', main: '#ff9fb8', second: '#fff6e4', accent: '#e8456a', pants: '#3a5f8a', cantik: true, wide: 1.0, scale: 0.95, shoe: '#fff1e0', shoeB: '#e8456a', sepatu: 'sneaker', limbs: {ua: '#ff9fb8', fa: '#ff9fb8', hand: FACE, thigh: '#3a5f8a', shin: '#3a5f8a'}},
  txN: {skin: '#c8915f', hair: '#241e2a', hairStyle: 'sampingTX', hat: 'kokiTX', hatCol: '#e2452c', kumisNY: true, hd: true, jari: true, panjang: 'kain', outfit: 'suit', hdBody: 'txNasgor', main: '#9aa0b8', second: '#2a62c0', accent: '#e23a2a', pants: '#3a3f55', wide: 1.2, shoe: '#3a2a24', shoeB: '#e23a2a', sepatu: 'sandal', lengan: '#5a607a', limbs: {ua: '#9aa0b8', fa: FACE, hand: FACE, thigh: '#3a3f55', shin: '#3a3f55'}},
  txH: {skin: '#d9a77c', hair: '#1c1820', hairStyle: 'cepak', hat: 'bellTX', hatCol: '#c4202e', hd: true, jari: true, panjang: 'bell', outfit: 'suit', hdBody: 'txBell', lenganHB: 'txBell', main: '#c4202e', second: '#e8a828', accent: '#e8a828', pants: '#23222b', cuff: '#e8a828', wide: 1.02, shoe: '#16161c', shoeB: '#e8b84a', sepatu: 'pantofel', limbs: {ua: '#c4202e', fa: '#c4202e', hand: FACE, thigh: '#23222b', shin: '#23222b'}},
  txHb: {skin: '#d9a77c', hair: '#1c1820', hairStyle: 'cepak', hat: 'bellTX', hatCol: '#c4202e', kumisNY: true, hd: true, jari: true, panjang: 'bell', outfit: 'suit', hdBody: 'txBell', lenganHB: 'txBell', main: '#c4202e', second: '#e8a828', accent: '#e8a828', pants: '#23222b', cuff: '#e8a828', wide: 1.2, shoe: '#16161c', shoeB: '#e8b84a', sepatu: 'pantofel', limbs: {ua: '#c4202e', fa: '#c4202e', hand: FACE, thigh: '#23222b', shin: '#23222b'}},
  txP: {skin: '#f0cba4', hair: '#1c161e', hairStyle: 'lurusB', hd: true, jari: true, panjang: 'jas', outfit: 'suit', hdBody: 'txResep', lenganHB: 'txResep', main: '#8a1238', second: '#ffffff', accent: '#8a1238', pants: '#8a1238', cuff: '#ffffff', cantik: true, wide: 0.98, scale: 0.95, shoe: '#16161c', shoeB: '#e8b84a', sepatu: 'pantofel', limbs: {ua: '#8a1238', fa: '#8a1238', hand: FACE, thigh: '#8a1238', shin: '#8a1238'}},
  // ---- KELUARGA BHAP (chars/hdbhap): the floor-sofa podcast as in the clip (N husband, S wife, W second woman, T the one with the cap), their guest star R, and the acted story: Nk home from work, Ng groom, Ni leading the prayer, Sr at home, Sg bride, B the baby
  bhN: {skin: '#e8c09a', hair: '#17141d', hairStyle: 'poniB', hd: true, jari: true, mikBH: true, outfit: 'suit', hdBody: 'bhRajut', main: '#201f27', second: '#18171d', accent: '#b9bccb', pants: '#39405a', knit: true, watch: true, wrist: 'hitam', wide: 1.16, shoe: '#b08a62', shoeB: '#f4e6cc', sepatu: 'sneaker', sila: 'bhN', limbs: {ua: '#201f27', fa: '#201f27', hand: FACE, thigh: '#39405a', shin: '#39405a'}},
  bhNk: {skin: '#e8c09a', hair: '#17141d', hairStyle: 'poniB', hd: true, jari: true, outfit: 'suit', hdBody: 'bhKantor', main: '#a9cdf2', second: '#ffffff', accent: '#c8332a', pants: '#2b3152', lengan: '#7fb0e2', watch: true, wrist: 'hitam', wide: 1.12, shoe: '#4a2a1c', sepatu: 'pantofel', limbs: {ua: '#a9cdf2', fa: FACE, hand: FACE, thigh: '#2b3152', shin: '#2b3152'}},
  bhNg: {skin: '#e8c09a', hair: '#17141d', hairStyle: 'poniB', hd: true, jari: true, outfit: 'suit', hdBody: 'blKupu', main: '#23222c', second: '#ffffff', accent: '#e8263a', pants: '#1c1a24', cuff: '#ffffff', watch: true, wrist: 'emas', wide: 1.12, shoe: '#16161c', sepatu: 'pantofel', limbs: {ua: '#23222c', fa: '#23222c', hand: FACE, thigh: '#1c1a24', shin: '#1c1a24'}},
  bhNi: {skin: '#e8c09a', hair: '#17141d', hairStyle: 'poniB', hat: 'peciHD', hatCol: '#1e1a22', hd: true, jari: true, outfit: 'suit', hdBody: 'hbKoko', main: '#f4f1ea', second: '#e4dfd2', accent: '#c89a3a', pants: '#5a3f8a', wide: 1.12, shoe: '#2a2420', sepatu: 'sandal', limbs: {ua: '#f4f1ea', fa: '#f4f1ea', hand: FACE, thigh: '#5a3f8a', shin: '#5a3f8a'}},
  bhS: {skin: '#f6dcc4', hair: '#2b1812', hairStyle: 'ombreB', wajahBH: 'ombreB', hd: true, jari: true, mikBH: true, outfit: 'suit', hdBody: 'bhKulit', main: '#1f1d24', second: '#fbfaf8', accent: '#ff8fb0', pants: '#efece6', cantik: true, wide: 1.0, scale: 0.94, shoe: '#fbfaf8', shoeB: '#1d1b22', sepatu: 'sneaker', sila: 'bhS', limbs: {ua: '#1f1d24', fa: '#1f1d24', hand: FACE, thigh: '#efece6', shin: '#efece6'}},
  bhSr: {skin: '#f6dcc4', hair: '#2b1812', hairStyle: 'ombreB', wajahBH: 'ombreB', hd: true, jari: true, outfit: 'dress', hdBody: 'bhRumah', main: '#b06be0', second: '#ffd94a', accent: '#ff7fae', cantik: true, lengan: '#ffd94a', wide: 1.0, scale: 0.95, shoe: '#ff7fae', shoeB: '#ffffff', sepatu: 'sandal', limbs: {ua: '#b06be0', fa: FACE, hand: FACE, thigh: FACE, shin: FACE}},
  bhSg: {skin: '#f6dcc4', hair: '#2b1812', hairStyle: 'panten', wajahBH: 'ombreB', hd: true, jari: true, outfit: 'dress', hdBody: 'blGaun', main: '#f7f4f6', second: '#ffffff', accent: '#ffc2d6', cantik: true, lengan: '#ffffff', wide: 1.02, scale: 0.95, shoe: '#ffffff', shoeB: '#f2c040', sepatu: 'pantofel', limbs: {ua: '#f7f4f6', fa: FACE, hand: FACE, thigh: FACE, shin: FACE}},
  bhW: {skin: '#e0b088', hair: '#15121b', hairStyle: 'lurusB', hd: true, jari: true, mikBH: true, outfit: 'suit', hdBody: 'bhBlazer', main: '#1f1e25', second: '#fbfaf8', accent: '#f2c040', pants: '#2a2832', cantik: true, wide: 1.02, scale: 0.95, shoe: '#1c1a22', shoeB: '#ffffff', sepatu: 'sneaker', sila: 'bhW', limbs: {ua: '#1f1e25', fa: '#1f1e25', hand: FACE, thigh: '#2a2832', shin: '#2a2832'}},
  bhT: {skin: '#e0b088', hair: '#1f1a22', hairStyle: 'pendekT', hat: 'topiBK', hatCol: '#f1e9d4', hatBand: '#0f7f55', hd: true, jari: true, mikBH: true, outfit: 'suit', hdBody: 'bhRugby', main: '#18243a', second: '#fffdf8', accent: '#0f4636', pants: '#3e3e48', wide: 1.2, shoe: '#1f1e25', shoeB: '#8e8ca0', sepatu: 'sneaker', sila: 'bhT', limbs: {ua: '#18243a', fa: '#0f4636', hand: FACE, thigh: '#3e3e48', shin: '#3e3e48'}},
  bhR: {skin: '#c99a72', hair: '#1c1820', hairStyle: 'pendekT', hat: 'topiBR', hatCol: '#23212a', hatBand: '#ff9a1c', wajahBH: 'kumisB', hd: true, jari: true, mikBH: true, outfit: 'suit', hdBody: 'bhRider', main: '#211f27', second: '#cbb596', accent: '#d9dce8', pants: '#2b3350', wide: 1.2, shoe: '#2b2833', shoeB: '#d9a24a', sepatu: 'boot', sila: 'bhR', limbs: {ua: '#211f27', fa: '#211f27', hand: FACE, thigh: '#2b3350', shin: '#2b3350'}},
  bhRg: {skin: '#c99a72', hair: '#1c1820', hairStyle: 'pendekT', hat: 'topiBR', hatCol: '#23212a', hatBand: '#ff9a1c', wajahBH: 'kumisB', hd: true, jari: true, outfit: 'suit', hdBody: 'blJas', main: '#6a2fb0', second: '#fff8e8', accent: '#f2b234', pants: '#4a1f80', cuff: '#fff8e8', wide: 1.2, shoe: '#16161c', sepatu: 'pantofel', limbs: {ua: '#6a2fb0', fa: '#6a2fb0', hand: FACE, thigh: '#4a1f80', shin: '#4a1f80'}},
  bhB: {skin: '#f6dcc4', hair: '#2a1a16', hairStyle: 'bayi', hd: true, jari: true, outfit: 'dress', hdBody: 'bhBayi', main: '#ffd75e', second: '#ffffff', accent: '#ff7fae', cantik: true, lengan: '#ffd75e', wide: 1.0, scale: 0.6, headK: 1.24, shoe: FACE, sepatu: 'sneaker', sila: 'bhB', limbs: {ua: '#ffd75e', fa: FACE, hand: FACE, thigh: FACE, shin: FACE}},
  // ---- HAJI BOLOT HD (chars/hdbolot): the sofa trio (R the storyteller in the hoodie, P curls + glasses, A the big one), B the veteran comedian, N the courier who finds the phone, D the same man as a detective
  hbR: {skin: '#d9a77c', hair: '#17141c', hairStyle: 'cepak', hat: 'hoodHD', hatCol: '#f2e6cf', jgt: 'tipis', hd: true, jari: true, outfit: 'suit', hdBody: 'hbHoodie', lenganHB: 'bulu', main: '#f2e6cf', second: '#dcc79c', accent: '#e4702c', pants: '#1f1e26', cuff: '#dcc79c', wide: 1.32, scale: 1.0, shoe: '#ff8fb4', shoeB: '#ffffff', sepatu: 'sneaker', limbs: {ua: '#f2e6cf', fa: '#f2e6cf', hand: FACE, thigh: '#1f1e26', shin: FACE, sock: '#ffffff'}},
  hbP: {skin: '#d9a77c', hair: '#15121a', hairStyle: 'ombak', hd: true, jari: true, outfit: 'suit', hdBody: 'hbKaosP', main: '#26242d', second: '#f4f1ea', accent: '#ffd23a', pants: '#26242d', kacaWL: 'bulat', phones: true, phonesHB: '#e8b84a', watch: true, wrist: 'merah', wide: 1.16, scale: 1.0, shoe: '#f4f4f4', shoeB: '#e4283c', sepatu: 'sneaker', limbs: {ua: '#26242d', fa: FACE, hand: FACE, thigh: '#1f1e26', shin: FACE, sock: '#ffffff'}},
  hbA: {skin: '#c99a72', hair: '#17141c', hairStyle: 'cepaks', hd: true, jari: true, outfit: 'suit', hdBody: 'hbKaosA', main: '#26242d', second: '#f4f1ea', accent: '#ff7a1c', pants: '#26242d', phones: true, phonesHB: '#e8b84a', watch: true, wrist: 'hitam', headK: 1.05, wide: 1.5, scale: 1.05, shoe: '#17141b', shoeB: '#ffffff', sepatu: 'sneaker', limbs: {ua: '#26242d', fa: FACE, hand: FACE, thigh: '#1f1e26', shin: FACE, sock: '#1c1a22'}},
  hbB: {skin: '#c8915f', hair: '#9d98a8', hairStyle: 'cepak', hat: 'peciHD', hatCol: '#17141d', wajahHB: 'bolot', hd: true, jari: true, outfit: 'suit', hdBody: 'hbKoko', lenganHB: 'linen', main: '#fdf2da', second: '#c4202e', accent: '#0f8a7c', pants: '#1f1d27', cuff: '#0f8a7c', wide: 1.16, scale: 0.97, shoe: '#17141b', shoeB: '#e8b84a', sepatu: 'sandal', limbs: {ua: '#fdf2da', fa: '#fdf2da', hand: FACE, thigh: '#1f1d27', shin: '#1f1d27'}},
  hbN: {skin: '#c99a72', hair: '#17141c', hairStyle: 'cepak', hat: 'topiHD', hatCol: '#0f6f7c', hatBand: '#ff7a1c', specs: 'bulat', jgt: 'kumis', hd: true, jari: true, outfit: 'suit', hdBody: 'hbKurir', main: '#ff7a1c', second: '#0f6f7c', accent: '#ffffff', pants: '#2b3350', cuff: '#0f6f7c', wide: 1.12, scale: 1.0, shoe: '#ffffff', shoeB: '#ff7a1c', sepatu: 'sneaker', limbs: {ua: '#ff7a1c', fa: '#ff7a1c', hand: FACE, thigh: '#2b3350', shin: '#2b3350'}},
  hbD: {skin: '#c99a72', hair: '#17141c', hairStyle: 'cepak', hat: 'detHD', hatCol: '#b9854a', specs: 'bulat', jgt: 'kumis', hd: true, jari: true, outfit: 'suit', hdBody: 'hbMantel', main: '#d2a566', second: '#ffd23a', accent: '#b8202e', pants: '#3a2e38', cuff: '#a87a3e', wide: 1.18, scale: 1.0, shoe: '#4a2a14', shoeB: '#e8b84a', sepatu: 'pantofel', limbs: {ua: '#d2a566', fa: '#d2a566', hand: FACE, thigh: '#3a2e38', shin: '#3a2e38'}},
  // ---- WANCOY MC (2026-12-25, "melatih Wancoy jadi MC"): W podcast, Wm on stage (photo: red mesh cap backwards, GRIND BOYS tee), B buzz-cut host, G host with glasses, J president, Jk the same man in a bad crew disguise, J0 without the vest cap, A, Ak, S quiz host, K* stage crew, P guard, F* visitors
  mcW: {skin: '#d9a77c', hair: '#17141c', hairStyle: 'cepaks', hd: true, jari: true, outfit: 'suit', hdBody: 'mcTee', sila: 'sepatu', main: '#22202b', second: '#f4f1ea', accent: '#e4202f', pants: '#7a2434', watch: true, jamKanan: true, wrist: 'hitam', wide: 1.34, scale: 1.0, shoe: '#f4f4f4', shoeB: '#e4283c', sepatu: 'sneaker', limbs: {ua: '#22202b', fa: FACE, hand: FACE, thigh: '#7a2434', shin: '#7a2434'}},
  mcWm: {skin: '#d9a77c', hair: '#17141c', hairStyle: 'cepaks', hat: 'topiMC', hatCol: '#d8202c', hd: true, jari: true, outfit: 'suit', hdBody: 'mcGrind', mikMC: true, main: '#fbf8f1', second: '#17141c', accent: '#e4202f', pants: '#24222d', watch: true, jamKanan: true, wrist: 'hitam', wide: 1.34, scale: 1.0, shoe: '#f4f4f4', shoeB: '#e4283c', sepatu: 'sneaker', limbs: {ua: '#fbf8f1', fa: FACE, hand: FACE, thigh: '#24222d', shin: '#24222d'}},
  mcB: {skin: '#d9a77c', hair: '#2a2430', hairStyle: 'plontos', wajahHB: 'mcB', hd: true, jari: true, outfit: 'suit', hdBody: 'mcSweter', lenganHB: 'mcGaris', sila: 'sepatu', main: '#fbf7ee', second: '#1f2c5c', accent: '#1f2c5c', pants: '#c79a5c', cuff: '#1f2c5c', wide: 1.12, scale: 1.0, shoe: '#24222b', shoeB: '#ffffff', sepatu: 'sneaker', limbs: {ua: '#fbf7ee', fa: '#fbf7ee', hand: FACE, thigh: '#c79a5c', shin: '#c79a5c'}},
  // MANGAH (2026-12-25, chars/hdmangah): the four men of the floor podcast, the grandmother in her outfits, the neighbours from Padang, the witness with the birthmark
  // BALI (podcast clip about the forgotten seafood place): bendy arms (lentur), laps that come out of the shirt; W = left, R = middle, G = right; then the people of the island
  // DUIT (podcast clip about the friend who wants to pay): Wancoy without a cap, shorts; Rico with the star cap, grey jeans; Gofar with Bedul's hair; dtP = Rico as parking attendant, dtA = his child in school uniform
  dtW: {skin: '#d9a77c', hair: '#17141c', hairStyle: 'cepaks', hd: true, jari: true, outfit: 'suit', hdBody: 'dtKaosW', lentur: 'polos', sila: 'dtPendek', pendek: true, main: '#24222b', second: '#f4f1ea', accent: '#ff7a14', pants: '#2b2934', panjang: 'kain', watch: true, wrist: 'digital', wide: 1.36, scale: 1.0, shoe: '#302d3a', shoeB: '#f6f3ee', sepatu: 'sneaker', limbs: {ua: '#24222b', fa: FACE, hand: FACE, thigh: FACE, shin: FACE}},
  dtR: {skin: '#d9a77c', hair: '#2a2430', hairStyle: 'plontos', hat: 'dtTopi', hatCol: '#f7f5f0', wajahHB: 'mcB', hd: true, jari: true, outfit: 'suit', hdBody: 'dtKaosR', lentur: 'polos', sila: 'dtLutut', main: '#26242d', second: '#f4f1ea', accent: '#f5a81c', pants: '#a9adba', panjang: 'kain', wide: 1.16, scale: 1.0, shoe: '#e4e1ea', shoeB: '#c2bfcc', sepatu: 'sneaker', limbs: {ua: '#26242d', fa: FACE, hand: FACE, thigh: '#a9adba', shin: '#a9adba'}},
  dtP: {skin: '#d9a77c', hair: '#2a2430', hairStyle: 'plontos', hat: 'dtTopi', hatCol: '#f7f5f0', wajahHB: 'mcB', hd: true, jari: true, outfit: 'suit', hdBody: 'dtRompi', lentur: 'polos', sila: 'dtLutut', main: '#26242d', second: '#f4f1ea', accent: '#f5a81c', pants: '#a9adba', panjang: 'kain', wide: 1.16, scale: 1.0, shoe: '#e4e1ea', shoeB: '#c2bfcc', sepatu: 'sneaker', limbs: {ua: '#26242d', fa: FACE, hand: FACE, thigh: '#a9adba', shin: '#a9adba'}},
  dtG: {skin: '#d9a77c', hair: '#1b1822', hairStyle: 'jambul', hd: true, jari: true, outfit: 'suit', hdBody: 'dtKaosG', kacaGM: 'merah', lentur: 'tato', sila: 'dtHitam', main: '#25232c', second: '#ffbe1e', accent: '#ffbe1e', pants: '#2e2c37', panjang: 'kain', watch: true, wrist: 'hitam', wide: 1.26, scale: 1.0, shoe: '#26242d', shoeB: '#ffffff', sepatu: 'sneaker', limbs: {ua: '#25232c', fa: FACE, hand: FACE, thigh: '#2e2c37', shin: '#2e2c37'}},
  dtA: {skin: '#d9a77c', hair: '#17141c', hairStyle: 'cepak', hat: 'dtTopiSD', hatCol: '#d8202c', hd: true, jari: true, outfit: 'suit', hdBody: 'dtSD', lentur: 'polos', pendek: true, main: '#fbfaf6', second: '#ffffff', accent: '#c8202c', pants: '#c8202c', panjang: 'kain', wide: 0.98, scale: 0.7, headK: 1.16, shoe: '#26242d', shoeB: '#ffffff', sepatu: 'sneaker', limbs: {ua: '#fbfaf6', fa: FACE, hand: FACE, thigh: FACE, shin: FACE}},
  baW: {skin: '#d9a77c', hair: '#17141c', hairStyle: 'cepak', hat: 'blKupluk', hatCol: '#97a588', hd: true, jari: true, outfit: 'suit', hdBody: 'blKaosW', lentur: 'polos', sila: 'blSila', main: '#26242d', second: '#f4f1ea', accent: '#e4202f', pants: '#3a3846', panjang: 'kain', watch: true, jamKanan: true, wrist: 'digital', wide: 1.36, scale: 1.0, shoe: '#f4f4f8', shoeB: '#b9bcc6', sepatu: 'sneaker', limbs: {ua: '#26242d', fa: FACE, hand: FACE, thigh: '#3a3846', shin: '#3a3846'}},
  baR: {skin: '#d9a77c', hair: '#2a2430', hairStyle: 'plontos', wajahHB: 'mcB', hd: true, jari: true, outfit: 'suit', hdBody: 'blPolo', lentur: 'garis', sila: 'blLutut', main: '#fbf8f0', second: '#1d1b23', accent: '#e4202f', pants: '#76735d', panjang: 'kain', wide: 1.16, scale: 1.0, shoe: '#b9bcc6', shoeB: '#5a5f70', sepatu: 'sneaker', limbs: {ua: '#fbf8f0', fa: FACE, hand: FACE, thigh: '#76735d', shin: '#76735d'}},
  baG: {skin: '#d9a77c', hair: '#17131a', hairStyle: 'ikalP', hat: 'gmNavy', hatCol: '#262d66', hd: true, jari: true, outfit: 'suit', hdBody: 'blKaosG', kacaGM: 'merah', lentur: 'tato', sila: 'blJeans', main: '#2a3558', second: '#f4f1ea', accent: '#e4202f', pants: '#3d4c74', panjang: 'kain', watch: true, wrist: 'hitam', wide: 1.26, scale: 1.0, shoe: '#26242d', shoeB: '#ffffff', sepatu: 'sneaker', limbs: {ua: '#2a3558', fa: FACE, hand: FACE, thigh: '#3d4c74', shin: '#3d4c74'}},
  baMade: {skin: '#c98e62', hair: '#17131a', hairStyle: 'cepak', hat: 'blUdengM', hatCol: '#a3182c', hd: true, jari: true, outfit: 'suit', hdBody: 'blAdat', rokGM: 'blPoleng', wajahBL: 'made', lentur: 'polos', main: '#fbf9f4', second: '#fbf9f4', accent: '#f2c23a', pants: '#f4f0e6', wide: 1.12, scale: 0.98, shoe: '#8a4a22', shoeB: '#ffd9a0', sepatu: 'sandal', limbs: {ua: '#fbf9f4', fa: FACE, hand: FACE, thigh: FACE, shin: FACE}},
  baKetut: {skin: '#c98e62', hair: '#e9e6f0', hairStyle: 'cepak', hat: 'blUdengB', hatCol: '#6b3a1e', hd: true, jari: true, outfit: 'suit', hdBody: 'blSafari', rokGM: 'blPrada', wajahBL: 'ketut', alisGM: '#f4f1f8', lentur: 'polos', main: '#f0dfb4', second: '#f0dfb4', accent: '#d9a93a', pants: '#5a2f1c', wide: 1.18, scale: 0.97, shoe: '#4a2a18', shoeB: '#d9a93a', sepatu: 'sandal', limbs: {ua: '#f0dfb4', fa: FACE, hand: FACE, thigh: FACE, shin: FACE}},
  baWija: {skin: '#c98e62', hair: '#17131a', hairStyle: 'cepak', hat: 'blUdengP', hatCol: '#fff3d0', hd: true, jari: true, outfit: 'suit', hdBody: 'blBos', rokGM: 'blPrada', wajahBL: 'wijaya', watch: true, wrist: 'emas', lentur: 'polos', main: '#7d3ab8', second: '#7d3ab8', accent: '#d9a93a', pants: '#5a2f1c', wide: 1.38, scale: 0.97, shoe: '#4a2a18', shoeB: '#d9a93a', sepatu: 'sandal', limbs: {ua: '#7d3ab8', fa: FACE, hand: FACE, thigh: FACE, shin: FACE}},
  baNyoman: {skin: '#c98e62', hair: '#17131a', hairStyle: 'cepak', hat: 'blUdengE', hatCol: '#1f7a72', hd: true, jari: true, outfit: 'suit', hdBody: 'blAyam', wajahBL: 'nyoman', lentur: 'polos', main: '#ffb81e', second: '#d8262e', accent: '#ffd45a', pants: '#2f4a7a', panjang: 'kain', wide: 1.46, scale: 0.98, shoe: '#2f7de8', shoeB: '#ffffff', sepatu: 'sandal', limbs: {ua: '#ffb81e', fa: FACE, hand: FACE, thigh: '#2f4a7a', shin: '#2f4a7a'}},
  baIbu: {skin: '#c98e62', hair: '#17131a', hairStyle: 'sanggul', hat: 'blJepun', hatCol: '#fffdf4', hd: true, jari: true, cantik: true, outfit: 'dress', hdBody: 'blKebaya', rokGM: 'blEndek', wajahBL: 'ibu', lentur: 'renda', main: '#f0588e', second: '#ffe3ee', accent: '#ffd23a', pants: '#7a1f4a', wide: 0.98, scale: 0.94, shoe: '#d9a93a', shoeB: '#ffffff', sepatu: 'sandal', limbs: {ua: '#f0588e', fa: '#f0588e', hand: FACE, thigh: FACE, shin: FACE}},
  baBli: {skin: '#c98e62', hair: '#17131a', hairStyle: 'cepak', hat: 'blUdengP', hatCol: '#fbf7ee', hd: true, jari: true, outfit: 'suit', hdBody: 'blPantai', kacaGM: 'merah', lentur: 'bunga', main: '#138fa8', second: '#ff6f9c', accent: '#fff3d0', pants: '#f4efe2', panjang: 'kain', wide: 1.12, scale: 1.0, shoe: '#d8262e', shoeB: '#ffffff', sepatu: 'sneaker', limbs: {ua: '#138fa8', fa: FACE, hand: FACE, thigh: '#f4efe2', shin: '#f4efe2'}},
  gmA: {skin: '#d9a77c', hair: '#18141b', hairStyle: 'acak', hd: true, jari: true, outfit: 'suit', hdBody: 'gmKaos', wajahGM: 'berewok', kacaGM: 'kotak', sila: 'gmA', main: '#6d2d31', second: '#f4f1ea', accent: '#e4202f', pants: '#3b5f96', watch: true, wrist: 'hitam', wide: 1.17, scale: 1.0, shoe: '#1f8a55', shoeB: '#f4f1ea', sepatu: 'sneaker', limbs: {ua: '#6d2d31', fa: FACE, hand: FACE, thigh: '#3b5f96', shin: '#3b5f96'}},
  gmW: {skin: '#d9a77c', hair: '#17141c', hairStyle: 'cepaks', hd: true, jari: true, outfit: 'suit', hdBody: 'gmSweter', sila: 'sepatu', main: '#2a2833', second: '#8f94a8', accent: '#d8202c', pants: '#23212b', watch: true, jamKanan: true, wrist: 'emas', knit: true, wide: 1.36, scale: 1.0, shoe: '#24222b', shoeB: '#ffffff', sepatu: 'sneaker', limbs: {ua: '#2a2833', fa: '#2a2833', hand: FACE, thigh: '#23212b', shin: '#23212b'}},
  gmR: {skin: '#d9a77c', hair: '#1a161d', hairStyle: 'pendekT', hat: 'gmTruk', hatCol: '#1c1a22', hd: true, jari: true, outfit: 'suit', hdBody: 'gmHoodie', sila: 'gmR', main: '#7c7440', second: '#bfb073', accent: '#17151c', pants: '#b4b6c0', knit: true, wide: 1.14, scale: 1.0, shoe: '#f4f4f4', shoeB: '#23222b', sepatu: 'sneaker', limbs: {ua: '#7c7440', fa: '#8b8249', hand: FACE, thigh: '#b4b6c0', shin: '#b4b6c0'}},
  gmG: {skin: '#d9a77c', hair: '#17131a', hairStyle: 'ikalP', hat: 'gmNavy', hatCol: '#262d66', hd: true, jari: true, outfit: 'suit', hdBody: 'gmJaket', kacaGM: 'merah', sila: 'gmG', main: '#138a48', second: '#c4f2d4', accent: '#d8262e', pants: '#2a2832', watch: true, wrist: 'perak', cuff: '#0f7a3f', wide: 1.24, scale: 1.0, shoe: '#a85a24', shoeB: '#ff9a2a', sepatu: 'sneaker', limbs: {ua: '#138a48', fa: '#138a48', hand: FACE, thigh: '#2a2832', shin: '#2a2832'}},
  gmGs: {skin: '#d9a77c', hair: '#1b1822', hairStyle: 'jambul', hd: true, jari: true, outfit: 'suit', hdBody: 'gmTidur', kacaGM: 'merah', main: '#33303d', second: '#c4f2d4', accent: '#d8262e', pants: '#2f5fa8', sarungHD: ['#2f5fa8', '#16305e', '#f2c23a'], watch: true, wrist: 'perak', wide: 1.2, scale: 1.0, shoe: '#2f7de8', shoeB: '#ffffff', sepatu: 'sandal', limbs: {ua: '#33303d', fa: FACE, hand: FACE, thigh: FACE, shin: FACE}},
  gmM: {skin: '#d9a77c', hair: '#e9e6f0', hairStyle: 'sanggul', hd: true, jari: true, outfit: 'dress', hdBody: 'gmDaster', wajahGM: 'nenek', alisGM: '#4a4452', rokGM: 'daster', main: '#b3214a', second: '#fff0e0', accent: '#ffc62e', lengan: '#fffaf0', wide: 1.12, scale: 0.84, headK: 1.08, shoe: '#1f8ad8', shoeB: '#ffffff', sepatu: 'sandal', limbs: {ua: '#b3214a', fa: FACE, hand: FACE, thigh: FACE, shin: FACE}},
  gmMt: {skin: '#d9a77c', hair: '#e9e6f0', hairStyle: 'sanggulT', hat: 'gmBaja', hatCol: '#5c6b36', hd: true, jari: true, outfit: 'dress', hdBody: 'gmLoreng', wajahGM: 'nenek', alisGM: '#4a4452', rokGM: 'daster', main: '#b3214a', second: '#fff0e0', accent: '#ffc62e', lengan: '#fffaf0', wide: 1.12, scale: 0.84, headK: 1.08, shoe: '#2c2a22', shoeB: '#6d7a3c', sepatu: 'boot', limbs: {ua: '#b3214a', fa: FACE, hand: FACE, thigh: FACE, shin: FACE}},
  gmMp: {skin: '#d9a77c', hair: '#e9e6f0', hairStyle: 'sanggulT', hat: 'gmTanduk', hatCol: '#c01f38', hd: true, jari: true, outfit: 'dress', hdBody: 'gmDaster', wajahGM: 'nenek', alisGM: '#4a4452', rokGM: 'daster', main: '#b3214a', second: '#fff0e0', accent: '#ffc62e', lengan: '#fffaf0', wide: 1.12, scale: 0.84, headK: 1.08, shoe: '#1f8ad8', shoeB: '#ffffff', sepatu: 'sandal', limbs: {ua: '#b3214a', fa: FACE, hand: FACE, thigh: FACE, shin: FACE}},
  gmMb: {skin: '#d9a77c', hair: '#e9e6f0', hairStyle: 'sanggulT', hat: 'gmPet', hatCol: '#6a6470', hd: true, jari: true, outfit: 'suit', hdBody: 'gmMantel', wajahGM: 'nenek', alisGM: '#4a4452', rokGM: 'mantel', main: '#3d4252', second: '#f8f5ee', accent: '#ffc62e', cuff: '#fffdf8', wide: 1.16, scale: 0.84, headK: 1.08, shoe: '#2a1d1a', shoeB: '#7a4a2a', sepatu: 'pantofel', limbs: {ua: '#3d4252', fa: '#3d4252', hand: FACE, thigh: FACE, shin: FACE}},
  gmWm: {skin: '#d9a77c', hair: '#e9e6f0', hairStyle: 'sanggul', hd: true, jari: true, outfit: 'dress', hdBody: 'gmDaster', wajahGM: 'wancoyM', alisGM: '#3a3440', sila: 'polos', main: '#b3214a', second: '#fff0e0', accent: '#ffc62e', pants: '#a01c42', lengan: '#fffaf0', watch: true, jamKanan: true, wrist: 'emas', wide: 1.36, scale: 1.0, shoe: '#1f8ad8', shoeB: '#ffffff', sepatu: 'sandal', limbs: {ua: '#b3214a', fa: FACE, hand: FACE, thigh: '#a01c42', shin: '#a01c42'}},
  gmF: {skin: '#c98e62', hair: '#17131a', hairStyle: 'belah', hd: true, jari: true, outfit: 'suit', hdBody: 'gmGaris', wajahGM: 'tompel', main: '#ffb01e', second: '#1f4a8f', accent: '#ffffff', pants: '#2c3a5a', lengan: '#fffaf0', watch: true, wrist: 'digital', wide: 1.4, scale: 0.98, shoe: '#7a2434', shoeB: '#ffffff', sepatu: 'sneaker', limbs: {ua: '#ffb01e', fa: FACE, hand: FACE, thigh: '#2c3a5a', shin: '#2c3a5a'}},
  gmP1: {skin: '#c98e62', hair: '#d9d6e2', hairStyle: 'pendekT', hat: 'gmDeta', hatCol: '#24202c', hd: true, jari: true, outfit: 'suit', hdBody: 'gmPadang', wajahGM: 'kumisP', main: '#26222e', second: '#f0b93a', accent: '#c01f38', pants: '#26222e', cuff: '#f0b93a', wide: 1.1, scale: 0.97, shoe: '#2a1d1a', shoeB: '#7a4a2a', sepatu: 'pantofel', limbs: {ua: '#26222e', fa: '#26222e', hand: FACE, thigh: '#26222e', shin: '#26222e'}},
  gmP2: {skin: '#c98e62', hair: '#17131a', hairStyle: 'pendekT', hat: 'gmTanduk', hatCol: '#c01f38', hd: true, jari: true, cantik: true, outfit: 'dress', hdBody: 'gmKurung', rokGM: 'songket', main: '#a81e36', second: '#f0b93a', accent: '#128a80', cuff: '#f0b93a', wide: 1.02, scale: 0.92, shoe: '#f0b93a', shoeB: '#ffffff', sepatu: 'sandal', limbs: {ua: '#a81e36', fa: '#a81e36', hand: FACE, thigh: FACE, shin: FACE}},
  mcG: {skin: '#d9a77c', hair: '#17131a', hairStyle: 'jambul', kacaWL: 'tebal', hd: true, jari: true, outfit: 'suit', hdBody: 'mcFlanel', lenganHB: 'mcFlanel', sila: 'sepatu', main: '#2f55c8', second: '#f4f1ea', accent: '#ffd23a', pants: '#24222d', watch: true, wrist: 'digital', wide: 1.18, scale: 1.0, shoe: '#24222b', shoeB: '#ffffff', sepatu: 'sneaker', limbs: {ua: '#2f55c8', fa: '#2f55c8', hand: FACE, thigh: '#24222d', shin: '#24222d'}},
  mcJ: {skin: '#d9a77c', hair: '#2a2530', hairStyle: 'cepak', hat: 'peciHD', hatCol: '#17141d', wajahHB: 'mcJ', hd: true, jari: true, outfit: 'suit', hdBody: 'mcJas', lenganHB: 'mcKemeja', main: '#262638', second: '#ffffff', accent: '#b01a2e', pants: '#262638', cuff: '#ffffff', wide: 1.04, scale: 1.0, shoe: '#17141b', shoeB: '#4a4456', sepatu: 'pantofel', limbs: {ua: '#262638', fa: '#262638', hand: FACE, thigh: '#262638', shin: '#262638'}},
  mcJk: {skin: '#d9a77c', hair: '#2a2530', hairStyle: 'cepak', hat: 'topiHD', hatCol: '#ff7a1a', hatBand: '#2b2936', wajahHB: 'mcJ', hd: true, jari: true, outfit: 'suit', hdBody: 'mcNyamar', lenganHB: 'mcKemeja', main: '#262638', second: '#ff7a1a', accent: '#b01a2e', pants: '#262638', cuff: '#ffffff', wide: 1.04, scale: 1.0, shoe: '#17141b', shoeB: '#4a4456', sepatu: 'pantofel', limbs: {ua: '#262638', fa: '#262638', hand: FACE, thigh: '#262638', shin: '#262638'}},
  mcA: {skin: '#d9a77c', hair: '#201c26', hairStyle: 'cepak', hat: 'peciHD', hatCol: '#17141d', wajahHB: 'mcA', hd: true, jari: true, outfit: 'suit', hdBody: 'mcPutih', lenganHB: 'mcKemeja', main: '#ffffff', second: '#ffffff', accent: '#8a8fa8', pants: '#2c2f45', cuff: '#ffffff', wide: 1.06, scale: 1.0, shoe: '#17141b', shoeB: '#4a4456', sepatu: 'pantofel', limbs: {ua: '#ffffff', fa: '#ffffff', hand: FACE, thigh: '#2c2f45', shin: '#2c2f45'}},
  // the same suit with other heads: what comes out from under the rubber masks
  mcKJ: {skin: '#d9a77c', hair: '#17141c', hairStyle: 'cepaks', hd: true, jari: true, outfit: 'suit', hdBody: 'mcJas', lenganHB: 'mcKemeja', main: '#262638', second: '#ffffff', accent: '#b01a2e', pants: '#262638', cuff: '#ffffff', wide: 1.04, scale: 1.0, shoe: '#17141b', shoeB: '#4a4456', sepatu: 'pantofel', limbs: {ua: '#262638', fa: '#262638', hand: FACE, thigh: '#262638', shin: '#262638'}},
  mcAJ: {skin: '#d9a77c', hair: '#201c26', hairStyle: 'cepak', hat: 'peciHD', hatCol: '#17141d', wajahHB: 'mcA', hd: true, jari: true, outfit: 'suit', hdBody: 'mcJas', lenganHB: 'mcKemeja', main: '#262638', second: '#ffffff', accent: '#b01a2e', pants: '#262638', cuff: '#ffffff', wide: 1.04, scale: 1.0, shoe: '#17141b', shoeB: '#4a4456', sepatu: 'pantofel', limbs: {ua: '#262638', fa: '#262638', hand: FACE, thigh: '#262638', shin: '#262638'}},
  mcWJ: {skin: '#d9a77c', hair: '#17141c', hairStyle: 'cepaks', hat: 'topiMC', hatCol: '#d8202c', mikMC: true, hd: true, jari: true, outfit: 'suit', hdBody: 'mcJas', lenganHB: 'mcKemeja', main: '#262638', second: '#ffffff', accent: '#b01a2e', pants: '#262638', cuff: '#ffffff', wide: 1.04, scale: 1.0, shoe: '#17141b', shoeB: '#4a4456', sepatu: 'pantofel', limbs: {ua: '#262638', fa: '#262638', hand: FACE, thigh: '#262638', shin: '#262638'}},
  mcS: {skin: '#d9a77c', hair: '#1b1820', hairStyle: 'belah', wajahHB: 'mcS', hd: true, jari: true, outfit: 'suit', hdBody: 'mcDasi', lenganHB: 'mcKemeja', mikMC: true, main: '#ffe58c', second: '#ffffff', accent: '#d8202c', pants: '#2b2f4c', cuff: '#ffe58c', wide: 1.1, scale: 1.0, shoe: '#4a2a14', shoeB: '#c98a4a', sepatu: 'pantofel', limbs: {ua: '#ffe58c', fa: '#ffe58c', hand: FACE, thigh: '#2b2f4c', shin: '#2b2f4c'}},
  mcK1: {skin: '#d9a77c', hair: '#17141c', hairStyle: 'cepaks', hd: true, jari: true, outfit: 'suit', hdBody: 'mcKru', main: '#2a2836', second: '#ffffff', accent: '#ff7a1a', pants: '#3b4a6e', wide: 1.12, scale: 1.0, shoe: '#c98a4a', shoeB: '#3a2418', sepatu: 'boot', limbs: {ua: '#2a2836', fa: FACE, hand: FACE, thigh: '#3b4a6e', shin: '#3b4a6e'}},
  mcK2: {skin: '#d9a77c', hair: '#17141c', hairStyle: 'cepak', hat: 'topiHD', hatCol: '#2a2836', hatBand: '#ff7a1a', jgt: 'kumis', hd: true, jari: true, outfit: 'suit', hdBody: 'mcKru', main: '#2a2836', second: '#ffffff', accent: '#ff7a1a', pants: '#6a5a44', wide: 1.3, scale: 1.02, shoe: '#c98a4a', shoeB: '#3a2418', sepatu: 'boot', limbs: {ua: '#2a2836', fa: FACE, hand: FACE, thigh: '#6a5a44', shin: '#6a5a44'}},
  mcK3: {skin: '#d9a77c', hair: '#2a1c16', hairStyle: 'ombak', hd: true, jari: true, outfit: 'suit', hdBody: 'mcKru', main: '#2a2836', second: '#ffffff', accent: '#ff7a1a', pants: '#2f3f5c', wide: 1.02, scale: 0.97, shoe: '#c98a4a', shoeB: '#3a2418', sepatu: 'boot', limbs: {ua: '#2a2836', fa: FACE, hand: FACE, thigh: '#2f3f5c', shin: '#2f3f5c'}},
  mcP: {skin: '#d9a77c', hair: '#17141c', hairStyle: 'cepak', kaca: 'hitam', hd: true, jari: true, outfit: 'suit', hdBody: 'mcKawal', lenganHB: 'mcKemeja', main: '#22222e', second: '#ffffff', accent: '#22222e', pants: '#22222e', cuff: '#ffffff', wide: 1.42, scale: 1.1, shoe: '#17141b', shoeB: '#4a4456', sepatu: 'pantofel', limbs: {ua: '#22222e', fa: '#22222e', hand: FACE, thigh: '#22222e', shin: '#22222e'}},
  mcF1: {skin: '#d9a77c', hair: '#17141c', hairStyle: 'cepaks', hd: true, jari: true, outfit: 'suit', hdBody: 'mcFest', num: 'bunga', main: '#ff5f7a', second: '#ffffff', accent: '#ffd23a', pants: '#3a5f9a', wide: 1.08, scale: 1.0, shoe: '#ffffff', shoeB: '#e4283c', sepatu: 'sneaker', limbs: {ua: '#ff5f7a', fa: FACE, hand: FACE, thigh: '#3a5f9a', shin: '#3a5f9a'}},
  mcF2: {skin: '#d9a77c', hair: '#2a1c16', hairStyle: 'ombak', hd: true, jari: true, outfit: 'suit', hdBody: 'mcFest', num: 'kilat', main: '#ffc21c', second: '#1f2c5c', accent: '#e4202f', pants: '#2c2f45', wide: 1.16, scale: 1.0, shoe: '#ffffff', shoeB: '#1f55c8', sepatu: 'sneaker', limbs: {ua: '#ffc21c', fa: FACE, hand: FACE, thigh: '#2c2f45', shin: '#2c2f45'}},
  mcF3: {skin: '#d9a77c', hair: '#17141c', hairStyle: 'belah', hd: true, jari: true, outfit: 'suit', hdBody: 'mcFest', num: 'senyum', main: '#1fb5a5', second: '#ffffff', accent: '#ffd23a', pants: '#c79a5c', wide: 1.02, scale: 0.97, shoe: '#ffffff', shoeB: '#1fb5a5', sepatu: 'sneaker', limbs: {ua: '#1fb5a5', fa: FACE, hand: FACE, thigh: '#c79a5c', shin: '#c79a5c'}},
  mcF4: {skin: '#d9a77c', hair: '#17131a', hairStyle: 'jambul', hd: true, jari: true, outfit: 'suit', hdBody: 'mcFest', num: 'bintang', main: '#7a4fd0', second: '#ffffff', accent: '#ffd23a', pants: '#24222d', wide: 1.12, scale: 1.02, shoe: '#ffffff', shoeB: '#7a4fd0', sepatu: 'sneaker', limbs: {ua: '#7a4fd0', fa: FACE, hand: FACE, thigh: '#24222d', shin: '#24222d'}},
  mcF5: {skin: '#d9a77c', hair: '#241f28', hairStyle: 'cepak', hat: 'topiHD', hatCol: '#1f8fd0', hatBand: '#ffffff', hd: true, jari: true, outfit: 'suit', hdBody: 'mcFest', num: 'ombak', main: '#ffffff', second: '#1f8fd0', accent: '#ff7a1a', pants: '#3a5f9a', wide: 1.2, scale: 1.0, shoe: '#ffffff', shoeB: '#ff7a1a', sepatu: 'sneaker', limbs: {ua: '#ffffff', fa: FACE, hand: FACE, thigh: '#3a5f9a', shin: '#3a5f9a'}},
  mcF6: {skin: '#f6dcc4', hair: '#33190f', hairStyle: 'panjang', hd: true, jari: true, outfit: 'suit', hdBody: 'mcFest', num: 'bunga', main: '#ff9ac0', second: '#ffffff', accent: '#ffd23a', cantik: true, pants: '#3a5f9a', wide: 0.98, scale: 0.95, shoe: '#ffffff', shoeB: '#ff5f96', sepatu: 'sneaker', limbs: {ua: '#ff9ac0', fa: FACE, hand: FACE, thigh: '#3a5f9a', shin: '#3a5f9a'}},
  mcF7: {skin: '#f6dcc4', hair: '#1b1418', hairStyle: 'panjang', hd: true, jari: true, outfit: 'suit', hdBody: 'mcFest', num: 'kilat', main: '#3fc46a', second: '#ffffff', accent: '#ffd23a', cantik: true, pants: '#2c2f45', wide: 0.98, scale: 0.95, shoe: '#ffffff', shoeB: '#3fc46a', sepatu: 'sneaker', limbs: {ua: '#3fc46a', fa: FACE, hand: FACE, thigh: '#2c2f45', shin: '#2c2f45'}},
  mcF8: {skin: '#d9a77c', hair: '#3a3440', hairStyle: 'cepaks', kacaWL: 'bulat', hd: true, jari: true, outfit: 'suit', hdBody: 'mcFest', num: 'senyum', main: '#ff7a1a', second: '#ffffff', accent: '#1f2c5c', pants: '#24222d', wide: 1.26, scale: 1.0, shoe: '#ffffff', shoeB: '#ff7a1a', sepatu: 'sneaker', limbs: {ua: '#ff7a1a', fa: FACE, hand: FACE, thigh: '#24222d', shin: '#24222d'}},
};

// ---------- SHAPE language per character (see review_shape/SHAPE_GUIDE.md) ----------
/** head: w/h = width/height factor, jaw = widening toward the chin (+) or egg-narrowing (-), sq = superellipse exponent (2 = ellipse,
 *  >2 = squarer jaw), sk = shear (head leans, asymmetry). body: lean = top shift (front view), belly = front bulge (side view).
 *  hat: tilt (rad, front view; + = clockwise on screen). */
type Shape = {w: number; h: number; jaw: number; sq: number; sk: number; lean: number; tilt: number};
export const SHAPES: Record<Who, Shape> = {   // FACES: all heads are balls now (h:w 0.95-1.0, sq 2.0-2.45, widest at the cheeks)
  ...SHAPES_TF,
  goldman:    {w: 1.03, h: 0.97, jaw: 0.1, sq: 2.2, sk: 0.03, lean: 0.018, tilt: 0.1},       // dumpling, proud
  woman:      {w: 1.0, h: 0.98, jaw: -0.04, sq: 2.05, sk: -0.03, lean: -0.014, tilt: 0.18},  // round egg, pert cloche
  man:        {w: 1.05, h: 0.97, jaw: 0.12, sq: 2.45, sk: 0.02, lean: 0.0, tilt: -0.13},     // squarish ball, strong
  grandma:    {w: 1.02, h: 0.96, jaw: 0.14, sq: 2.05, sk: -0.02, lean: 0.022, tilt: 0.0},    // soft pear
  youngman:   {w: 1.0, h: 1.0, jaw: -0.03, sq: 2.2, sk: 0.04, lean: -0.022, tilt: -0.2},     // ball, rakish boater
  youngwoman: {w: 1.0, h: 0.99, jaw: -0.06, sq: 2.0, sk: -0.03, lean: 0.018, tilt: 0.0},     // round egg
  shopper:    {w: 1.02, h: 0.98, jaw: 0.03, sq: 2.1, sk: 0.025, lean: 0.014, tilt: -0.16},   // round
  shopper2:   {w: 1.03, h: 0.98, jaw: 0.08, sq: 2.35, sk: -0.03, lean: -0.018, tilt: 0.14},  // squarish
  kid:        {w: 1.02, h: 0.97, jaw: 0.04, sq: 2.0, sk: 0.03, lean: 0.0, tilt: -0.22},      // round, cap askew
  magee:      {w: 0.99, h: 1.0, jaw: -0.03, sq: 2.2, sk: -0.04, lean: 0.022, tilt: -0.08},   // ball, inventor
  preacher:   {w: 0.98, h: 1.0, jaw: -0.05, sq: 2.3, sk: 0.02, lean: -0.011, tilt: 0.0},     // narrowest ball, stiff
  rancher:    {w: 1.05, h: 0.97, jaw: 0.14, sq: 2.45, sk: 0.03, lean: 0.018, tilt: 0.16},    // wide square jaw
  cop:        {w: 1.03, h: 0.98, jaw: 0.1, sq: 2.35, sk: 0.0, lean: 0.0, tilt: 0.0},         // square jaw, upright
  astro:      {w: 1.0, h: 0.99, jaw: 0.0, sq: 2.2, sk: 0.02, lean: -0.01, tilt: 0.0},       // ball, upright
  astro2:     {w: 1.0, h: 0.98, jaw: -0.04, sq: 2.05, sk: -0.03, lean: 0.014, tilt: 0.0},   // round egg
  astro3:     {w: 1.04, h: 0.97, jaw: 0.12, sq: 2.4, sk: 0.02, lean: 0.0, tilt: 0.0},       // square jaw
  kenji:      {w: 1.0, h: 1.0, jaw: -0.02, sq: 2.2, sk: 0.03, lean: -0.012, tilt: 0.0},     // ball, young
  boss:       {w: 1.04, h: 0.97, jaw: 0.1, sq: 2.35, sk: -0.02, lean: 0.014, tilt: 0.0},     // square, smug
  veteran:    {w: 1.02, h: 0.96, jaw: 0.1, sq: 2.1, sk: 0.02, lean: 0.02, tilt: 0.0},        // soft, older
  colleague:  {w: 1.0, h: 0.98, jaw: -0.04, sq: 2.05, sk: -0.03, lean: 0.014, tilt: 0.0},    // round egg
  colleague2: {w: 1.02, h: 0.98, jaw: 0.06, sq: 2.3, sk: 0.02, lean: -0.01, tilt: 0.0},      // squarish
  streamer:     {w: 1.02, h: 0.98, jaw: 0.04, sq: 2.25, sk: 0.02, lean: -0.01, tilt: 0.0},    // round, confident
  streamerCool: {w: 1.02, h: 0.98, jaw: 0.04, sq: 2.25, sk: 0.02, lean: -0.01, tilt: 0.0},
  streamerSma:  {w: 1.01, h: 0.99, jaw: 0.0, sq: 2.2, sk: 0.02, lean: 0.0, tilt: 0.0},         // a bit younger / softer
  amanda:       {w: 1.0, h: 0.98, jaw: -0.06, sq: 2.0, sk: -0.03, lean: 0.012, tilt: 0.0},    // round egg
  starM1:       {w: 1.02, h: 0.98, jaw: 0.1, sq: 2.35, sk: 0.03, lean: -0.015, tilt: 0.0},    // square jaw, star
  starM2:       {w: 1.03, h: 0.97, jaw: 0.12, sq: 2.4, sk: -0.02, lean: 0.01, tilt: 0.0},
  starW1:       {w: 1.0, h: 0.98, jaw: -0.06, sq: 2.0, sk: 0.03, lean: -0.014, tilt: 0.0},
  starW2:       {w: 1.0, h: 0.98, jaw: -0.05, sq: 2.05, sk: -0.03, lean: 0.014, tilt: 0.0},
  ustA:         {w: 1.0, h: 0.98, jaw: 0.04, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},          // narrator: white kopiah, thin beard + goatee
  ustB:         {w: 1.1, h: 0.95, jaw: 0.14, sq: 2.35, sk: 0.0, lean: 0.0, tilt: 0.0},          // big round face, black peci
  ustC:         {w: 0.97, h: 1.0, jaw: 0.0, sq: 2.2, sk: 0.0, lean: 0.01, tilt: 0.0},           // turban (imamah)
  ustD:         {w: 0.96, h: 1.02, jaw: -0.02, sq: 2.2, sk: 0.02, lean: -0.01, tilt: 0.0},      // slim, black peci + glasses
  ustX:         {w: 1.04, h: 0.97, jaw: 0.08, sq: 2.3, sk: 0.0, lean: 0.0, tilt: 0.0},          // the ustadz of the told story (green koko, full beard)
  amran:        {w: 1.08, h: 0.96, jaw: 0.12, sq: 2.3, sk: 0.0, lean: 0.0, tilt: 0.0},          // fuller round face under the peci
  sugiono:      {w: 0.98, h: 1.02, jaw: 0.04, sq: 2.25, sk: 0.01, lean: 0.0, tilt: 0.0},        // leaner face, neat side part
  liftman:      {w: 0.96, h: 1.04, jaw: 0.06, sq: 2.25, sk: 0.02, lean: 0.0, tilt: 0.04},
  liftgirl:     {w: 0.96, h: 1.0, jaw: 0.02, sq: 2.2, sk: 0.0, lean: 0.0, tilt: -0.05},
  tuxman:       {w: 1.04, h: 0.98, jaw: 0.08, sq: 2.3, sk: 0.01, lean: 0.0, tilt: 0.0},
  sequin:       {w: 0.98, h: 1.0, jaw: 0.02, sq: 2.2, sk: 0.0, lean: 0.0, tilt: -0.1},
  golfA:        {w: 1.06, h: 0.98, jaw: 0.1, sq: 2.3, sk: 0.0, lean: 0.0, tilt: 0.0},
  golfB:        {w: 1.0, h: 1.0, jaw: 0.06, sq: 2.25, sk: 0.01, lean: 0.0, tilt: 0.0},
  caturA:       {w: 1.02, h: 0.98, jaw: 0.08, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.03},
  caturB:       {w: 0.98, h: 1.02, jaw: 0.02, sq: 2.2, sk: 0.0, lean: 0.0, tilt: -0.03},
  kebet:        {w: 1.08, h: 0.96, jaw: 0.14, sq: 2.35, sk: 0.0, lean: 0.0, tilt: 0.0},
  rahib:        {w: 0.98, h: 1.0, jaw: 0.04, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},
  wancoysma:  {w: 1.09, h: 0.95, jaw: 0.14, sq: 2.15, sk: 0.0, lean: 0.0, tilt: 0.0},          // Wancoy, SMA
  bedulsma:   {w: 1.02, h: 0.99, jaw: 0.06, sq: 2.3, sk: 0.02, lean: -0.01, tilt: 0.0},       // Bedul, SMA
  nyomansma:  {w: 0.98, h: 1.03, jaw: 0.08, sq: 2.35, sk: -0.01, lean: 0.0, tilt: 0.0},       // Nyoman, SMA (Bali udeng)
  topi:       {w: 1.07, h: 0.96, jaw: 0.12, sq: 2.15, sk: 0.0, lean: 0.0, tilt: 0.0},           // round chubby face, green cap
  pencerita:  {w: 0.96, h: 1.03, jaw: 0.05, sq: 2.3, sk: 0.02, lean: -0.02, tilt: 0.0},        // the storyteller: long hair, square glasses
  kopiahm:    {w: 1.02, h: 1.0, jaw: 0.1, sq: 2.3, sk: 0.0, lean: 0.0, tilt: 0.0},             // white kopiah, full beard
  dimoy:      {w: 1.06, h: 0.96, jaw: 0.1, sq: 2.15, sk: 0.0, lean: 0.0, tilt: 0.0},           // Wancoy's little brother: Wancoy's round face, younger
  koboy:      {w: 0.97, h: 1.02, jaw: 0.06, sq: 2.3, sk: 0.02, lean: -0.02, tilt: 0.03},       // "si Koboy": cowboy hat, blue flannel
  wancoyh:    {w: 1.09, h: 0.95, jaw: 0.14, sq: 2.15, sk: 0.0, lean: 0.0, tilt: 0.0},          // round broad face (user photo), black crop
  radit:      {w: 0.98, h: 1.04, jaw: 0.08, sq: 2.3, sk: 0.0, lean: 0.0, tilt: 0.0},
  awwe:       {w: 1.12, h: 0.95, jaw: 0.16, sq: 2.1, sk: 0.0, lean: 0.0, tilt: 0.0},
  pican:      {w: 1.08, h: 0.97, jaw: 0.14, sq: 2.15, sk: 0.0, lean: 0.0, tilt: 0.0},
  bolot:      {w: 1.0, h: 1.02, jaw: 0.1, sq: 2.3, sk: 0.0, lean: 0.0, tilt: 0.0},
  penemu:     {w: 1.0, h: 1.0, jaw: 0.1, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},
  gbA: {w: 0.99, h: 1.02, jaw: 0.08, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},
  gbB: {w: 0.98, h: 1.03, jaw: 0.1, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},
  gbC: {w: 1.06, h: 0.97, jaw: 0.13, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},
  gbD: {w: 1.09, h: 0.97, jaw: 0.15, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},
  gbBt: {w: 0.98, h: 1.03, jaw: 0.1, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},
  cr7: {w: 0.95, h: 1.05, jaw: 0.1, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},
  por8: {w: 1.0, h: 1.0, jaw: 0.08, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},
  por11: {w: 1.0, h: 1.0, jaw: 0.08, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},
  put5: {w: 1.0, h: 1.0, jaw: 0.08, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},
  put9: {w: 1.0, h: 1.0, jaw: 0.08, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},
  fra10: {w: 1.0, h: 1.0, jaw: 0.08, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},
  fra6: {w: 1.0, h: 1.0, jaw: 0.08, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},
  wasit: {w: 1.0, h: 1.0, jaw: 0.08, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},
  medisA: {w: 1.0, h: 1.0, jaw: 0.08, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},
  medisB: {w: 1.0, h: 1.0, jaw: 0.08, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},
  pelatih: {w: 1.08, h: 0.97, jaw: 0.14, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},
  kidA: {w: 1.0, h: 1.0, jaw: 0.08, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},
  kidB: {w: 1.05, h: 0.97, jaw: 0.1, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},
  kidC: {w: 1.0, h: 1.0, jaw: 0.08, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},
  caleg: {w: 1.07, h: 0.98, jaw: 0.14, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},
  simpA: {w: 1.0, h: 1.0, jaw: 0.08, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},
  simpB: {w: 1.0, h: 1.0, jaw: 0.08, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},
  fanA: {w: 1.0, h: 1.0, jaw: 0.08, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},
  fanB: {w: 1.07, h: 0.97, jaw: 0.14, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},
  pencs:      {w: 0.96, h: 1.03, jaw: 0.05, sq: 2.3, sk: 0.02, lean: -0.02, tilt: 0.0},        // the storyteller: long hair, square glasses
  pakguru:    {w: 1.06, h: 0.97, jaw: 0.1, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},          // teacher
  bedulvip:     {w: 1.02, h: 0.99, jaw: 0.06, sq: 2.3, sk: 0.02, lean: -0.01, tilt: 0.0},       // Bedul (suit), same face
  dimas:      {w: 1.0, h: 1.0, jaw: -0.03, sq: 2.2, sk: 0.04, lean: -0.02, tilt: -0.14},     // ball, beach hat askew
  sinta:      {w: 1.0, h: 0.99, jaw: -0.06, sq: 2.0, sk: -0.03, lean: 0.018, tilt: 0.1},     // round egg, sun hat
  nelayan:    {w: 1.04, h: 0.98, jaw: 0.1, sq: 2.3, sk: 0.02, lean: 0.01, tilt: -0.06},      // squarish old fisherman
  turis:      {w: 1.02, h: 0.98, jaw: 0.04, sq: 2.15, sk: 0.03, lean: 0.0, tilt: -0.1},      // round, rain cap
  turis2:     {w: 1.0, h: 0.98, jaw: -0.04, sq: 2.05, sk: -0.03, lean: -0.01, tilt: 0.14},   // round, rain hat
  chairilm:   {w: 1.0, h: 1.0, jaw: 0.0, sq: 2.2, sk: 0.02, lean: 0.0, tilt: -0.12},      // young newspaper boy, cap askew
  chairil:    {w: 1.06, h: 0.98, jaw: 0.1, sq: 2.35, sk: 0.02, lean: -0.01, tilt: 0.0},      // squarish boss
  istri:      {w: 1.0, h: 0.99, jaw: -0.05, sq: 2.05, sk: -0.02, lean: 0.01, tilt: 0.0},     // round egg
  putrik:     {w: 1.0, h: 1.0, jaw: -0.06, sq: 2.0, sk: 0.0, lean: 0.0, tilt: 0.0},          // little girl
  putri:      {w: 1.0, h: 0.99, jaw: -0.06, sq: 2.0, sk: -0.03, lean: 0.018, tilt: 0.0},     // round egg
  bedul:      {w: 0.98, h: 1.0, jaw: 0.02, sq: 2.2, sk: 0.03, lean: -0.02, tilt: 0.0},       // punk, mohawk
  beduljas:   {w: 0.98, h: 1.0, jaw: 0.02, sq: 2.2, sk: 0.03, lean: -0.02, tilt: 0.0},       // same face, suit
  chairilt:   {w: 1.06, h: 0.98, jaw: 0.1, sq: 2.35, sk: 0.02, lean: -0.01, tilt: 0.0},      // ten years older: grey hair, glasses
  jenghis:    {w: 1.06, h: 0.97, jaw: 0.12, sq: 2.35, sk: 0.02, lean: -0.01, tilt: 0.0},      // great khan, square jaw
  kubilai:    {w: 1.04, h: 0.98, jaw: 0.08, sq: 2.3, sk: 0.03, lean: 0.0, tilt: 0.06},       // brother 1
  ariq:       {w: 1.02, h: 0.99, jaw: 0.04, sq: 2.2, sk: -0.03, lean: 0.0, tilt: -0.06},     // brother 2
  prajurit1:  {w: 1.0, h: 1.0, jaw: 0.02, sq: 2.2, sk: 0.02, lean: 0.0, tilt: 0.0},          // soldiers
  prajurit2:  {w: 1.03, h: 0.98, jaw: 0.1, sq: 2.35, sk: -0.02, lean: 0.0, tilt: 0.0},
  prajurit3:  {w: 1.0, h: 0.99, jaw: -0.02, sq: 2.1, sk: 0.03, lean: 0.0, tilt: 0.0},
  samurai:    {w: 1.0, h: 1.0, jaw: 0.04, sq: 2.25, sk: 0.02, lean: 0.0, tilt: 0.0},
  wijaya:     {w: 1.03, h: 0.98, jaw: 0.06, sq: 2.3, sk: 0.02, lean: -0.01, tilt: 0.0},
  jawa1:      {w: 1.0, h: 1.0, jaw: 0.0, sq: 2.2, sk: 0.03, lean: 0.0, tilt: 0.0},
  jawa2:      {w: 1.02, h: 0.98, jaw: 0.06, sq: 2.3, sk: -0.02, lean: 0.0, tilt: 0.0},
  kediri:     {w: 1.02, h: 0.98, jaw: 0.08, sq: 2.3, sk: 0.02, lean: 0.0, tilt: 0.0},
  zhu:        {w: 1.0, h: 1.0, jaw: 0.0, sq: 2.2, sk: 0.02, lean: 0.0, tilt: -0.05},
  rebel1:     {w: 1.0, h: 1.0, jaw: 0.02, sq: 2.2, sk: -0.02, lean: 0.0, tilt: 0.0},
  rebel2:     {w: 1.03, h: 0.98, jaw: 0.08, sq: 2.3, sk: 0.02, lean: 0.0, tilt: 0.0},
  pejabat:    {w: 1.05, h: 0.97, jaw: 0.12, sq: 2.3, sk: 0.02, lean: 0.01, tilt: 0.05},
  akhmat:     {w: 1.04, h: 0.98, jaw: 0.1, sq: 2.3, sk: -0.02, lean: 0.0, tilt: -0.05},
  ivan:       {w: 1.04, h: 0.98, jaw: 0.1, sq: 2.35, sk: 0.02, lean: 0.0, tilt: 0.0},
  jagawana1:  {w: 1.03, h: 0.98, jaw: 0.08, sq: 2.3, sk: 0.02, lean: 0.0, tilt: 0.04},
  jagawana2:  {w: 1.0, h: 1.0, jaw: -0.02, sq: 2.15, sk: -0.02, lean: 0.0, tilt: -0.04},
  pemburu:    {w: 1.0, h: 1.0, jaw: 0.06, sq: 2.3, sk: 0.04, lean: 0.01, tilt: 0.0},
  dokter:     {w: 1.0, h: 1.0, jaw: -0.02, sq: 2.15, sk: 0.02, lean: 0.0, tilt: 0.0},
  menteri:    {w: 1.06, h: 0.97, jaw: 0.12, sq: 2.35, sk: 0.02, lean: -0.01, tilt: 0.0},
  polisi:     {w: 1.02, h: 0.99, jaw: 0.06, sq: 2.3, sk: -0.02, lean: 0.0, tilt: 0.0},
  bedulg:     {w: 1.02, h: 0.99, jaw: 0.06, sq: 2.3, sk: 0.02, lean: -0.01, tilt: 0.0},       // pompadour + shades
  pacar:      {w: 0.99, h: 1.0, jaw: -0.07, sq: 2.0, sk: -0.02, lean: 0.012, tilt: 0.0},      // soft egg, long hair
  satpam:     {w: 1.04, h: 0.98, jaw: 0.1, sq: 2.35, sk: 0.0, lean: 0.0, tilt: 0.0},          // square, upright guard
  penjual:    {w: 1.03, h: 0.98, jaw: 0.08, sq: 2.3, sk: 0.03, lean: 0.01, tilt: -0.08},      // friendly seller, head band
  wancoy:     {w: 1.07, h: 0.96, jaw: 0.12, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},          // round, broad jaw, bleached crop
  rico:       {w: 0.97, h: 1.02, jaw: 0.03, sq: 2.25, sk: 0.02, lean: 0.01, tilt: 0.05},     // oval, cap a bit askew
  ope:        {w: 0.95, h: 1.03, jaw: 0.04, sq: 2.25, sk: 0.03, lean: -0.03, tilt: 0.0},       // lanky abang, cocky lean back
  ibu:        {w: 1.05, h: 0.97, jaw: 0.0, sq: 2.1, sk: 0.0, lean: 0.01, tilt: 0.0},          // round ibu, bun
  pakrt:      {w: 1.05, h: 0.97, jaw: 0.1, sq: 2.35, sk: 0.02, lean: -0.01, tilt: 0.0},       // Pak RT, peci + glasses
  wancoyk:    {w: 1.09, h: 0.95, jaw: 0.14, sq: 2.15, sk: 0.0, lean: 0.0, tilt: 0.0},          // round broad face (user photo), black crop
  istriw:     {w: 1.0, h: 1.0, jaw: -0.06, sq: 2.05, sk: -0.02, lean: 0.01, tilt: 0.0},       // soft egg, bob
  anakw:      {w: 1.02, h: 0.98, jaw: -0.04, sq: 2.0, sk: 0.0, lean: 0.0, tilt: 0.05},        // little kid
  bedulp:     {w: 0.98, h: 1.0, jaw: 0.02, sq: 2.2, sk: 0.03, lean: -0.02, tilt: 0.0},       // = bedul (same face), shades
  bedulvm:    {w: 0.98, h: 1.0, jaw: 0.02, sq: 2.2, sk: 0.03, lean: -0.02, tilt: 0.0},       // = bedul, state suit, mohawk
  bedulvp:    {w: 0.98, h: 1.0, jaw: 0.02, sq: 2.2, sk: 0.03, lean: -0.02, tilt: 0.0},       // = bedul, state suit, pompadour
  paspam1:    {w: 1.05, h: 0.98, jaw: 0.12, sq: 2.4, sk: 0.0, lean: 0.0, tilt: 0.0},          // square-jawed guard
  paspam2:    {w: 1.02, h: 0.99, jaw: 0.08, sq: 2.3, sk: 0.01, lean: 0.0, tilt: 0.0},
  paspam3:    {w: 1.07, h: 0.97, jaw: 0.14, sq: 2.45, sk: 0.0, lean: 0.0, tilt: 0.0},
  bedulsma_r1:   {w: 0.98, h: 1.0, jaw: 0.02, sq: 2.2, sk: 0.03, lean: -0.02, tilt: 0.0},       // = VP Bedul's face, SMA uniform
  ade:        {w: 0.96, h: 1.02, jaw: 0.05, sq: 2.3, sk: 0.02, lean: 0.01, tilt: 0.03},       // lean, short crop
  budi:       {w: 1.08, h: 0.96, jaw: 0.0, sq: 2.1, sk: 0.0, lean: 0.0, tilt: 0.0},           // chubby, glasses
  buguru:     {w: 1.04, h: 0.98, jaw: -0.02, sq: 2.1, sk: 0.0, lean: 0.01, tilt: 0.0},        // round, bun + glasses
  pakbp:      {w: 1.06, h: 0.97, jaw: 0.12, sq: 2.4, sk: 0.0, lean: -0.01, tilt: 0.0},        // square, stern
  siswi1:     {w: 0.98, h: 1.0, jaw: -0.04, sq: 2.05, sk: -0.02, lean: 0.01, tilt: 0.0},
  siswi2:     {w: 0.97, h: 1.01, jaw: -0.03, sq: 2.05, sk: 0.02, lean: -0.01, tilt: 0.02},
  siswa1:     {w: 1.0, h: 0.99, jaw: 0.03, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},
  siswa2:     {w: 0.97, h: 1.02, jaw: 0.04, sq: 2.25, sk: 0.02, lean: 0.0, tilt: 0.0},
  bimbim:     {w: 0.97, h: 1.03, jaw: 0.06, sq: 2.3, sk: 0.02, lean: -0.03, tilt: 0.0},       // rocker, long mane
  bapakade:   {w: 1.0, h: 1.02, jaw: 0.09, sq: 2.3, sk: 0.03, lean: -0.04, tilt: 0.03},       // okem rocker dad, slouchy swagger
  pirang:     {w: 1.07, h: 0.96, jaw: 0.12, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},          // round broad face, bleached crop (storyteller dad)
  uban:       {w: 1.05, h: 0.97, jaw: 0.08, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},         // round, grey swept hair, thick frames
  topi_r1:       {w: 0.96, h: 1.03, jaw: 0.03, sq: 2.25, sk: 0.02, lean: 0.01, tilt: -0.05},     // oval, backwards cap a bit askew
  kacamata:   {w: 1.0, h: 0.99, jaw: 0.06, sq: 2.3, sk: 0.0, lean: 0.0, tilt: 0.0},           // squarish ball, black quiff, thick frames
  ustA_r1:       {w: 1.0, h: 0.98, jaw: 0.04, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},          // Ustad Jojo: white kopiah, thin beard + goatee
  iwanbi:     {w: 1.02, h: 0.99, jaw: 0.08, sq: 2.35, sk: 0.02, lean: -0.01, tilt: 0.0},      // Iwan BI: squarish, black rock crop
  bedulwp:    {w: 1.02, h: 0.99, jaw: 0.06, sq: 2.3, sk: 0.02, lean: -0.01, tilt: 0.0},       // = bedulg face, VP: peci + frames
  bedulf1:    {w: 1.02, h: 0.99, jaw: 0.06, sq: 2.3, sk: 0.02, lean: -0.01, tilt: 0.0},       // = bedulg face, team principal
  bedulrh:    {w: 1.02, h: 0.99, jaw: 0.06, sq: 2.3, sk: 0.02, lean: -0.01, tilt: 0.0},       // = bedulg face, the Rahayu photo
  putriwp:    {w: 1.0, h: 0.99, jaw: -0.06, sq: 2.0, sk: -0.03, lean: 0.018, tilt: 0.0},     // = putri, kebaya
  putric:     {w: 1.0, h: 0.99, jaw: -0.06, sq: 2.0, sk: -0.03, lean: 0.018, tilt: 0.0},     // = putri, casual
  leclerc:    {w: 0.98, h: 1.01, jaw: 0.0, sq: 2.15, sk: 0.02, lean: 0.0, tilt: 0.0},         // driver #16
  hamilton:   {w: 1.0, h: 1.0, jaw: 0.06, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},           // driver #44
  tifosi1:    {w: 1.04, h: 0.98, jaw: 0.06, sq: 2.3, sk: 0.0, lean: 0.0, tilt: 0.0},
  tifosi2:    {w: 1.0, h: 0.99, jaw: -0.05, sq: 2.0, sk: 0.0, lean: 0.01, tilt: 0.0},
  tifosi3:    {w: 1.0, h: 1.0, jaw: -0.06, sq: 2.0, sk: 0.0, lean: 0.0, tilt: 0.0},
  mekanik:    {w: 1.04, h: 0.98, jaw: 0.1, sq: 2.35, sk: 0.0, lean: 0.0, tilt: 0.0},
  bostower:   {w: 1.07, h: 0.97, jaw: 0.1, sq: 2.35, sk: 0.02, lean: -0.01, tilt: 0.0},       // squarish tycoon
  vincent:    {w: 1.0, h: 1.01, jaw: 0.04, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.02},
  preman1:    {w: 1.05, h: 0.97, jaw: 0.1, sq: 2.4, sk: 0.02, lean: 0.0, tilt: -0.02},
  preman2:    {w: 1.04, h: 0.98, jaw: 0.08, sq: 2.35, sk: -0.02, lean: 0.0, tilt: 0.02},
  preman3:    {w: 1.05, h: 0.98, jaw: 0.08, sq: 2.3, sk: 0.02, lean: 0.0, tilt: 0.0},
  preman4:    {w: 1.08, h: 0.96, jaw: 0.12, sq: 2.45, sk: 0.0, lean: 0.0, tilt: 0.0},
  preman5:    {w: 1.02, h: 0.99, jaw: 0.06, sq: 2.3, sk: 0.02, lean: 0.0, tilt: -0.02},
  preman6:    {w: 1.05, h: 0.97, jaw: 0.1, sq: 2.4, sk: -0.02, lean: 0.0, tilt: 0.02},
  preman7:    {w: 1.06, h: 0.97, jaw: 0.1, sq: 2.4, sk: 0.0, lean: 0.0, tilt: 0.0},
  preman8:    {w: 1.03, h: 0.99, jaw: 0.06, sq: 2.3, sk: 0.02, lean: 0.0, tilt: 0.02},
  bedulsu:    {w: 1.02, h: 0.99, jaw: 0.06, sq: 2.3, sk: 0.02, lean: -0.01, tilt: 0.0},       // = bedulg face, flashback suit
  messi:      {w: 0.98, h: 1.01, jaw: 0.06, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},          // compact, full beard
  ibumessi:   {w: 0.97, h: 1.0, jaw: 0.02, sq: 2.1, sk: 0.0, lean: 0.0, tilt: 0.02},
  bekmesir:   {w: 1.03, h: 0.99, jaw: 0.08, sq: 2.3, sk: 0.02, lean: 0.0, tilt: -0.02},
  bedulmsr:   {w: 1.02, h: 0.99, jaw: 0.06, sq: 2.3, sk: 0.02, lean: -0.01, tilt: 0.0},       // = bedulg face, Egypt #2 kit
  mesir2:     {w: 1.05, h: 0.98, jaw: 0.1, sq: 2.35, sk: 0.0, lean: 0.0, tilt: 0.0},
  mesir3:     {w: 1.0, h: 1.0, jaw: 0.06, sq: 2.25, sk: -0.02, lean: 0.0, tilt: 0.02},
  kipermsr:   {w: 1.04, h: 0.99, jaw: 0.08, sq: 2.3, sk: 0.0, lean: 0.0, tilt: 0.0},
  argb:       {w: 0.99, h: 1.0, jaw: 0.04, sq: 2.2, sk: 0.02, lean: 0.0, tilt: 0.0},
  wasit_r1:      {w: 1.02, h: 0.99, jaw: 0.06, sq: 2.3, sk: 0.0, lean: 0.0, tilt: 0.0},
  podA:       {w: 1.1, h: 0.95, jaw: 0.16, sq: 2.1, sk: 0.0, lean: 0.0, tilt: 0.0},           // OBOR host A: broad round face
  podB:       {w: 1.08, h: 0.96, jaw: 0.14, sq: 2.15, sk: 0.01, lean: 0.0, tilt: 0.02},       // OBOR host B: round, curls + glasses
  podC:       {w: 0.98, h: 1.02, jaw: 0.06, sq: 2.3, sk: 0.02, lean: 0.0, tilt: 0.0},         // OBOR guest C: oval, slick hair
  podCh:      {w: 0.98, h: 1.02, jaw: 0.06, sq: 2.3, sk: 0.02, lean: 0.0, tilt: 0.0},         // = podC, gamis + peci
  warga1:     {w: 1.0, h: 1.0, jaw: 0.08, sq: 2.25, sk: 0.02, lean: 0.0, tilt: 0.02},
  monH:       {w: 1.03, h: 0.98, jaw: 0.1, sq: 2.2, sk: 0.01, lean: 0.0, tilt: 0.0},          // MONYET: green cap + glasses
  monT:       {w: 1.12, h: 0.94, jaw: 0.18, sq: 2.05, sk: 0.0, lean: 0.0, tilt: 0.0},          // MONYET: older, round broad face
  monG:       {w: 0.97, h: 1.02, jaw: 0.06, sq: 2.3, sk: 0.02, lean: 0.0, tilt: 0.0},          // MONYET: the storyteller, long hair + glasses
  monP:       {w: 1.0, h: 1.02, jaw: 0.1, sq: 2.25, sk: 0.01, lean: 0.0, tilt: 0.0},           // MONYET: kopiah + beard
  monGs:      {w: 0.97, h: 1.02, jaw: 0.06, sq: 2.3, sk: 0.02, lean: 0.0, tilt: 0.0},          // = monG at school
  wanda:      {w: 1.12, h: 0.94, jaw: 0.18, sq: 2.05, sk: 0.0, lean: 0.0, tilt: 0.0},           // = monT at school
  monHs:      {w: 1.03, h: 0.98, jaw: 0.1, sq: 2.2, sk: 0.01, lean: 0.0, tilt: 0.0},          // = monH at school
  monPs:      {w: 1.0, h: 1.02, jaw: 0.1, sq: 2.25, sk: 0.01, lean: 0.0, tilt: 0.0},           // = monP at school
  kuli1:      {w: 1.06, h: 0.98, jaw: 0.16, sq: 2.1, sk: 0.0, lean: 0.0, tilt: 0.0},           // the kuli with the axe: square jaw
  kuli2:      {w: 1.0, h: 1.0, jaw: 0.1, sq: 2.2, sk: 0.01, lean: 0.0, tilt: 0.02},
  kuli3:      {w: 0.98, h: 1.02, jaw: 0.08, sq: 2.25, sk: 0.0, lean: 0.0, tilt: -0.02},
  snC:        {w: 0.99, h: 1.02, jaw: 0.08, sq: 2.25, sk: 0.02, lean: 0.0, tilt: 0.0},         // SENTAUR host C: oval, wavy hair, moustache
  snA:        {w: 1.1, h: 0.95, jaw: 0.16, sq: 2.1, sk: 0.0, lean: 0.0, tilt: 0.0},            // = podA's broad round face
  snB:        {w: 1.08, h: 0.96, jaw: 0.14, sq: 2.15, sk: 0.01, lean: 0.0, tilt: 0.02},        // = podB
  snCk:       {w: 0.99, h: 1.02, jaw: 0.08, sq: 2.25, sk: 0.02, lean: 0.0, tilt: 0.0},
  snAk:       {w: 1.1, h: 0.95, jaw: 0.16, sq: 2.1, sk: 0.0, lean: 0.0, tilt: 0.0},
  snBk:       {w: 1.08, h: 0.96, jaw: 0.14, sq: 2.15, sk: 0.01, lean: 0.0, tilt: 0.02},
  // KEJAR SETORAN
  tbC: {w: 1.0, h: 1.0, jaw: 0.06, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},
  tbCk: {w: 1.0, h: 1.0, jaw: 0.06, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},
  tbA: {w: 1.08, h: 0.97, jaw: 0.14, sq: 2.12, sk: 0.0, lean: 0.0, tilt: 0.0},
  tbAk: {w: 1.08, h: 0.97, jaw: 0.14, sq: 2.12, sk: 0.0, lean: 0.0, tilt: 0.0},
  tbB: {w: 1.07, h: 1.0, jaw: 0.16, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},
  tbBk: {w: 1.07, h: 1.0, jaw: 0.16, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},
  gul1: {w: 1.06, h: 0.98, jaw: 0.14, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},
  gul2: {w: 1.02, h: 1.0, jaw: 0.1, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},
  pel1: {w: 1.0, h: 1.0, jaw: 0.04, sq: 2.15, sk: 0.0, lean: 0.0, tilt: 0.0},
  pel1h: {w: 1.0, h: 1.0, jaw: 0.04, sq: 2.15, sk: 0.0, lean: 0.0, tilt: 0.0},
  pel2: {w: 0.98, h: 1.0, jaw: 0.02, sq: 2.1, sk: 0.0, lean: 0.0, tilt: 0.0},
  pel3: {w: 1.08, h: 0.97, jaw: 0.14, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},
  pel4: {w: 1.02, h: 0.98, jaw: 0.08, sq: 2.15, sk: 0.0, lean: 0.0, tilt: 0.0},
  // GRIND BOYS
  gbA_r1: {w: 0.98, h: 1.03, jaw: 0.04, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},
  gbB_r1: {w: 1.0, h: 1.02, jaw: 0.08, sq: 2.3, sk: 0.0, lean: 0.0, tilt: 0.0},
  gbC_r1: {w: 1.03, h: 1.0, jaw: 0.1, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},
  gbD_r1: {w: 1.09, h: 0.98, jaw: 0.15, sq: 2.15, sk: 0.0, lean: 0.0, tilt: 0.0},
  gbCr: {w: 1.03, h: 1.0, jaw: 0.1, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},
  gbBr: {w: 1.0, h: 1.02, jaw: 0.08, sq: 2.3, sk: 0.0, lean: 0.0, tilt: 0.0},
  bola7: {w: 0.9, h: 1.07, jaw: 0.0, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},
  bola7r: {w: 0.9, h: 1.07, jaw: 0.0, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},
  gbIs: {w: 1.0, h: 1.0, jaw: -0.02, sq: 2.05, sk: 0.0, lean: 0.0, tilt: 0.0},
  gbK1: {w: 1.03, h: 0.98, jaw: 0.04, sq: 2.05, sk: 0.0, lean: 0.0, tilt: 0.0},
  gbK2: {w: 1.03, h: 0.98, jaw: 0.0, sq: 2.05, sk: 0.0, lean: 0.0, tilt: 0.0},
  bapakk:     {w: 1.04, h: 0.98, jaw: 0.1, sq: 2.3, sk: 0.0, lean: 0.0, tilt: 0.02},           // the "bapak"
  anakk:      {w: 1.02, h: 0.98, jaw: -0.02, sq: 2.0, sk: 0.0, lean: 0.0, tilt: 0.04},
  jokik:      {w: 1.02, h: 0.98, jaw: -0.02, sq: 2.0, sk: 0.0, lean: 0.0, tilt: 0.0},
  salesm:     {w: 0.98, h: 1.02, jaw: 0.04, sq: 2.3, sk: 0.02, lean: 0.0, tilt: 0.0},
  sentaur:    {w: 1.0, h: 1.0, jaw: 0.12, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},
  // PEMAIN NYAMAR
  nyP: {w: 1.0, h: 1.0, jaw: 0.06, sq: 2.15, sk: 0.0, lean: 0.0, tilt: 0.0},
  nyPb: {w: 1.0, h: 1.0, jaw: 0.06, sq: 2.15, sk: 0.0, lean: 0.0, tilt: 0.0},
  nyPs: {w: 1.0, h: 1.0, jaw: 0.06, sq: 2.15, sk: 0.0, lean: 0.0, tilt: 0.0},
  nyPn: {w: 1.0, h: 1.0, jaw: 0.06, sq: 2.15, sk: 0.0, lean: 0.0, tilt: 0.0},
  nyW: {w: 1.04, h: 1.04, jaw: 0.1, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},
  nyH: {w: 0.92, h: 1.05, jaw: 0.02, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},
  nyL: {w: 0.98, h: 1.02, jaw: 0.06, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},
  nyT1: {w: 0.98, h: 1.0, jaw: 0.04, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},
  nyT2: {w: 1.05, h: 0.99, jaw: 0.12, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},
  ny1: {w: 1.07, h: 0.99, jaw: 0.13, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},
  ny2: {w: 1.0, h: 1.0, jaw: -0.02, sq: 2.05, sk: 0.0, lean: 0.0, tilt: 0.0},
  ny3: {w: 1.02, h: 1.0, jaw: 0.08, sq: 2.15, sk: 0.0, lean: 0.0, tilt: 0.0},
  ny4: {w: 1.03, h: 0.98, jaw: 0.0, sq: 2.05, sk: 0.0, lean: 0.0, tilt: 0.0},
  ny5: {w: 0.96, h: 1.02, jaw: 0.02, sq: 2.15, sk: 0.0, lean: 0.0, tilt: 0.0},
  ny6: {w: 1.0, h: 1.0, jaw: -0.02, sq: 2.05, sk: 0.0, lean: 0.0, tilt: 0.0},
  ny7: {w: 1.0, h: 1.0, jaw: 0.05, sq: 2.15, sk: 0.0, lean: 0.0, tilt: 0.0},
  ny8: {w: 1.03, h: 1.0, jaw: 0.08, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},
  blB: {w: 1.02, h: 0.99, jaw: 0.06, sq: 2.3, sk: 0.02, lean: -0.01, tilt: 0.0}, blBc: {w: 1.02, h: 0.99, jaw: 0.06, sq: 2.3, sk: 0.02, lean: -0.01, tilt: 0.0}, blBn: {w: 1.02, h: 0.99, jaw: 0.06, sq: 2.3, sk: 0.02, lean: -0.01, tilt: 0.0},   // = bedulg
  blP: {w: 0.99, h: 1.0, jaw: -0.07, sq: 2.0, sk: -0.02, lean: 0.012, tilt: 0.0}, blPn: {w: 0.99, h: 1.0, jaw: -0.07, sq: 2.0, sk: -0.02, lean: 0.012, tilt: 0.0},   // = pacar
  blA: {w: 1.06, h: 0.98, jaw: 0.1, sq: 2.35, sk: 0.02, lean: -0.01, tilt: 0.0}, blR: {w: 1.0, h: 1.0, jaw: 0.04, sq: 2.15, sk: 0.0, lean: 0.0, tilt: 0.0}, blT1: {w: 1.05, h: 0.99, jaw: 0.1, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0}, blT2: {w: 0.98, h: 1.01, jaw: 0.03, sq: 2.15, sk: 0.0, lean: 0.0, tilt: 0.0}, blT3: {w: 0.98, h: 1.0, jaw: -0.05, sq: 2.05, sk: 0.0, lean: 0.0, tilt: 0.0},
  txA: {w: 1.03, h: 1.0, jaw: 0.09, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0}, txB: {w: 1.1, h: 0.99, jaw: 0.11, sq: 2.3, sk: 0.0, lean: 0.0, tilt: 0.0}, txC: {w: 1.02, h: 1.01, jaw: 0.07, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0}, txD: {w: 1.0, h: 1.03, jaw: 0.07, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0}, txR: {w: 1.02, h: 1.0, jaw: 0.06, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},
  txT: {w: 1.0, h: 1.02, jaw: 0.05, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0}, txM: {w: 1.0, h: 1.02, jaw: 0.05, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0}, txMj: {w: 1.0, h: 1.02, jaw: 0.05, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0}, txMb: {w: 1.0, h: 1.02, jaw: 0.05, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0}, txV: {w: 0.98, h: 1.0, jaw: 0.02, sq: 2.12, sk: 0.0, lean: 0.0, tilt: 0.0},
  txN: {w: 1.05, h: 0.99, jaw: 0.1, sq: 2.28, sk: 0.0, lean: 0.0, tilt: 0.0}, txH: {w: 0.98, h: 1.02, jaw: 0.04, sq: 2.15, sk: 0.0, lean: 0.0, tilt: 0.0}, txHb: {w: 1.06, h: 0.99, jaw: 0.1, sq: 2.28, sk: 0.0, lean: 0.0, tilt: 0.0}, txP: {w: 0.98, h: 1.0, jaw: 0.02, sq: 2.12, sk: 0.0, lean: 0.0, tilt: 0.0},
  bhN: {w: 1.04, h: 1.0, jaw: 0.08, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0}, bhNk: {w: 1.04, h: 1.0, jaw: 0.08, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0}, bhNg: {w: 1.04, h: 1.0, jaw: 0.08, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0}, bhNi: {w: 1.04, h: 1.0, jaw: 0.08, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},   // KELUARGA BHAP
  bhS: {w: 0.98, h: 1.0, jaw: -0.06, sq: 2.05, sk: 0.0, lean: 0.0, tilt: 0.0}, bhSr: {w: 0.98, h: 1.0, jaw: -0.06, sq: 2.05, sk: 0.0, lean: 0.0, tilt: 0.0}, bhSg: {w: 0.98, h: 1.0, jaw: -0.06, sq: 2.05, sk: 0.0, lean: 0.0, tilt: 0.0}, bhW: {w: 0.96, h: 1.02, jaw: -0.04, sq: 2.05, sk: 0.0, lean: 0.0, tilt: 0.0},
  bhT: {w: 1.0, h: 1.02, jaw: 0.05, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0}, bhR: {w: 1.04, h: 0.99, jaw: 0.09, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0}, bhRg: {w: 1.04, h: 0.99, jaw: 0.09, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0}, bhB: {w: 1.06, h: 0.96, jaw: 0.02, sq: 2.05, sk: 0.0, lean: 0.0, tilt: 0.0},
  skB: {w: 1.02, h: 0.99, jaw: 0.06, sq: 2.3, sk: 0.02, lean: -0.01, tilt: 0.0}, skBr: {w: 1.02, h: 0.99, jaw: 0.06, sq: 2.3, sk: 0.02, lean: -0.01, tilt: 0.0}, skC: {w: 0.99, h: 1.0, jaw: -0.07, sq: 2.0, sk: -0.02, lean: 0.012, tilt: 0.0},   // SEKUT: = blB, blP
  skT1: {w: 1.06, h: 0.99, jaw: 0.1, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0}, skT2: {w: 0.98, h: 1.01, jaw: 0.03, sq: 2.15, sk: 0.0, lean: 0.0, tilt: 0.0}, skT3: {w: 0.98, h: 1.0, jaw: -0.05, sq: 2.05, sk: 0.0, lean: 0.0, tilt: 0.0},
  skH1: {w: 1.0, h: 1.0, jaw: 0.12, sq: 2.4, sk: 0.0, lean: 0.0, tilt: 0.0}, skH2: {w: 0.98, h: 1.0, jaw: -0.05, sq: 2.05, sk: 0.0, lean: 0.0, tilt: 0.0}, skH3: {w: 1.08, h: 0.96, jaw: 0.16, sq: 2.3, sk: 0.0, lean: 0.0, tilt: 0.0},
  wlP: {w: 1.1, h: 0.96, jaw: 0.13, sq: 2.18, sk: 0, lean: 0, tilt: 0},
  wlU: {w: 0.97, h: 1.03, jaw: -0.03, sq: 2.12, sk: 0, lean: 0, tilt: 0},
  wlN: {w: 0.98, h: 1.01, jaw: 0.0, sq: 2.14, sk: 0, lean: 0, tilt: 0},
  wlW: {w: 1.1, h: 0.96, jaw: 0.15, sq: 2.2, sk: 0, lean: 0, tilt: 0},
  wlWj: {w: 1.1, h: 0.96, jaw: 0.15, sq: 2.2, sk: 0, lean: 0, tilt: 0},
  wlWh: {w: 1.1, h: 0.96, jaw: 0.15, sq: 2.2, sk: 0, lean: 0, tilt: 0},
  wlWp: {w: 1.1, h: 0.96, jaw: 0.15, sq: 2.2, sk: 0, lean: 0, tilt: 0},
  wlWb: {w: 1.1, h: 0.96, jaw: 0.15, sq: 2.2, sk: 0, lean: 0, tilt: 0},
  wlPp: {w: 1.1, h: 0.96, jaw: 0.13, sq: 2.18, sk: 0, lean: 0, tilt: 0},
  wlUp: {w: 0.97, h: 1.03, jaw: -0.03, sq: 2.12, sk: 0, lean: 0, tilt: 0},
  wlNs: {w: 0.98, h: 1.01, jaw: 0.0, sq: 2.14, sk: 0, lean: 0, tilt: 0},
  wlJ: {w: 1.0, h: 1.0, jaw: 0.04, sq: 2.2, sk: 0, lean: 0, tilt: 0},
  wlJ2: {w: 1.0, h: 1.0, jaw: 0.04, sq: 2.2, sk: 0, lean: 0, tilt: 0},
  wlB: {w: 1.0, h: 1.0, jaw: 0.04, sq: 2.2, sk: 0, lean: 0, tilt: 0},
  wlB2: {w: 1.0, h: 1.0, jaw: 0.04, sq: 2.2, sk: 0, lean: 0, tilt: 0},
  wlBu: {w: 1.0, h: 1.0, jaw: 0.04, sq: 2.2, sk: 0, lean: 0, tilt: 0},
  wlK: {w: 1.0, h: 1.0, jaw: 0.04, sq: 2.2, sk: 0, lean: 0, tilt: 0},
  wlWm: {w: 1.1, h: 0.96, jaw: 0.15, sq: 2.2, sk: 0, lean: 0, tilt: 0},
  wlAr: {w: 1.0, h: 1.0, jaw: 0.04, sq: 2.2, sk: 0, lean: 0, tilt: 0},
  wlT1: {w: 1.0, h: 1.0, jaw: 0.04, sq: 2.2, sk: 0, lean: 0, tilt: 0},
  wlT2: {w: 1.0, h: 1.0, jaw: 0.04, sq: 2.2, sk: 0, lean: 0, tilt: 0},
  wlPj: {w: 1.1, h: 0.96, jaw: 0.13, sq: 2.18, sk: 0, lean: 0, tilt: 0},
  wlNb: {w: 0.98, h: 1.01, jaw: 0.0, sq: 2.14, sk: 0, lean: 0, tilt: 0},
  warga2:     {w: 0.98, h: 1.03, jaw: 0.06, sq: 2.3, sk: 0.0, lean: 0.01, tilt: -0.02},
  rtP8: {w: 1.0, h: 1.0, jaw: 0.04, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},
  rtP11: {w: 0.97, h: 1.02, jaw: 0.02, sq: 2.15, sk: 0.0, lean: 0.0, tilt: 0.0},
  rtP3: {w: 1.05, h: 0.99, jaw: 0.12, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},
  rtL5: {w: 1.06, h: 0.99, jaw: 0.13, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},
  rtL9: {w: 0.98, h: 1.01, jaw: 0.03, sq: 2.15, sk: 0.0, lean: 0.0, tilt: 0.0},
  rtL4: {w: 1.02, h: 1.0, jaw: 0.08, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},
  rtF10: {w: 0.99, h: 1.0, jaw: 0.03, sq: 2.15, sk: 0.0, lean: 0.0, tilt: 0.0},
  rtF6: {w: 1.03, h: 1.0, jaw: 0.1, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},
  rtM1: {w: 1.03, h: 1.0, jaw: 0.08, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},
  rtM2: {w: 0.99, h: 1.0, jaw: -0.02, sq: 2.08, sk: 0.0, lean: 0.0, tilt: 0.0},
  rtJ: {w: 1.09, h: 0.98, jaw: 0.15, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},
  rtB: {w: 1.0, h: 1.02, jaw: 0.08, sq: 2.3, sk: 0.0, lean: 0.0, tilt: 0.0},
  rtBf: {w: 1.0, h: 1.02, jaw: 0.08, sq: 2.3, sk: 0.0, lean: 0.0, tilt: 0.0},
  rtK1: {w: 1.03, h: 0.98, jaw: 0.0, sq: 2.05, sk: 0.0, lean: 0.0, tilt: 0.0},
  rtK2: {w: 1.06, h: 0.97, jaw: 0.06, sq: 2.1, sk: 0.0, lean: 0.0, tilt: 0.0},
  rtK3: {w: 0.97, h: 1.01, jaw: 0.02, sq: 2.1, sk: 0.0, lean: 0.0, tilt: 0.0},
  rtC: {w: 1.08, h: 0.98, jaw: 0.14, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},
  rtS1: {w: 1.05, h: 0.99, jaw: 0.09, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},
  rtS2: {w: 1.0, h: 1.0, jaw: -0.03, sq: 2.05, sk: 0.0, lean: 0.0, tilt: 0.0},
  rtN1: {w: 1.07, h: 0.99, jaw: 0.13, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},
  rtN2: {w: 1.0, h: 1.0, jaw: -0.02, sq: 2.05, sk: 0.0, lean: 0.0, tilt: 0.0},
  rtN3: {w: 1.02, h: 1.0, jaw: 0.08, sq: 2.15, sk: 0.0, lean: 0.0, tilt: 0.0},
  rtN4: {w: 1.03, h: 0.98, jaw: 0.0, sq: 2.05, sk: 0.0, lean: 0.0, tilt: 0.0},
  rtN5: {w: 0.96, h: 1.02, jaw: 0.02, sq: 2.15, sk: 0.0, lean: 0.0, tilt: 0.0},
  rtN6: {w: 1.0, h: 1.0, jaw: -0.02, sq: 2.05, sk: 0.0, lean: 0.0, tilt: 0.0},
  rtN7: {w: 1.0, h: 1.0, jaw: 0.05, sq: 2.15, sk: 0.0, lean: 0.0, tilt: 0.0},
  rtN8: {w: 1.03, h: 1.0, jaw: 0.08, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},
  rtU1: {w: 1.04, h: 1.0, jaw: 0.09, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},
  rtU2: {w: 0.99, h: 1.01, jaw: 0.02, sq: 2.15, sk: 0.0, lean: 0.0, tilt: 0.0},
  rtU3: {w: 1.0, h: 1.0, jaw: -0.02, sq: 2.05, sk: 0.0, lean: 0.0, tilt: 0.0},
  rtU4: {w: 1.0, h: 1.0, jaw: 0.05, sq: 2.15, sk: 0.0, lean: 0.0, tilt: 0.0},
  rtE1: {w: 1.0, h: 1.0, jaw: 0.05, sq: 2.15, sk: 0.0, lean: 0.0, tilt: 0.0},
  rtE2: {w: 1.0, h: 1.0, jaw: -0.02, sq: 2.05, sk: 0.0, lean: 0.0, tilt: 0.0},
  rtE3: {w: 1.02, h: 1.0, jaw: 0.08, sq: 2.15, sk: 0.0, lean: 0.0, tilt: 0.0},
  rtE4: {w: 1.06, h: 0.99, jaw: 0.12, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},
  hbR: {w: 1.05, h: 1.0, jaw: 0.1, sq: 2.15, sk: 0.0, lean: 0.0, tilt: 0.0},
  hbP: {w: 1.05, h: 0.98, jaw: 0.12, sq: 2.16, sk: 0.0, lean: 0.0, tilt: 0.0},
  hbA: {w: 1.12, h: 0.98, jaw: 0.18, sq: 2.28, sk: 0.0, lean: 0.0, tilt: 0.0},
  hbB: {w: 1.02, h: 1.0, jaw: 0.1, sq: 2.14, sk: 0.0, lean: 0.0, tilt: 0.0},
  hbN: {w: 1.03, h: 1.0, jaw: 0.1, sq: 2.14, sk: 0.0, lean: 0.0, tilt: 0.0},
  hbD: {w: 1.03, h: 1.0, jaw: 0.1, sq: 2.14, sk: 0.0, lean: 0.0, tilt: 0.0},
  mcW: {w: 1.1, h: 0.96, jaw: 0.15, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},
  mcWm: {w: 1.1, h: 0.96, jaw: 0.15, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},
  mcB: {w: 1.02, h: 1.0, jaw: 0.06, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},
  dtW: {w: 1.1, h: 0.97, jaw: 0.15, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0}, dtR: {w: 0.98, h: 1.03, jaw: 0.02, sq: 2.12, sk: 0.0, lean: 0.0, tilt: 0.0}, dtP: {w: 0.98, h: 1.03, jaw: 0.02, sq: 2.12, sk: 0.0, lean: 0.0, tilt: 0.0}, dtG: {w: 1.03, h: 1.0, jaw: 0.09, sq: 2.22, sk: 0.0, lean: 0.0, tilt: 0.0}, dtA: {w: 1.02, h: 0.98, jaw: 0.05, sq: 2.15, sk: 0.0, lean: 0.0, tilt: 0.0},
  baW: {w: 1.1, h: 0.97, jaw: 0.15, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0}, baR: {w: 0.98, h: 1.03, jaw: 0.02, sq: 2.12, sk: 0.0, lean: 0.0, tilt: 0.0}, baG: {w: 1.03, h: 1.0, jaw: 0.09, sq: 2.22, sk: 0.0, lean: 0.0, tilt: 0.0}, baMade: {w: 0.96, h: 1.02, jaw: -0.02, sq: 2.1, sk: 0.0, lean: 0.0, tilt: 0.0}, baKetut: {w: 0.99, h: 1.04, jaw: 0.06, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0}, baWija: {w: 1.08, h: 0.98, jaw: 0.14, sq: 2.24, sk: 0.0, lean: 0.0, tilt: 0.0}, baNyoman: {w: 1.14, h: 0.97, jaw: 0.2, sq: 2.26, sk: 0.0, lean: 0.0, tilt: 0.0}, baIbu: {w: 0.98, h: 0.99, jaw: -0.05, sq: 2.02, sk: 0.0, lean: 0.0, tilt: 0.0}, baBli: {w: 0.98, h: 1.02, jaw: 0.02, sq: 2.14, sk: 0.0, lean: 0.0, tilt: 0.0},
  gmA: {w: 0.99, h: 1.03, jaw: 0.02, sq: 2.15, sk: 0.0, lean: 0.0, tilt: 0.0}, gmW: {w: 1.1, h: 0.96, jaw: 0.15, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0}, gmR: {w: 0.96, h: 1.03, jaw: -0.02, sq: 2.12, sk: 0.0, lean: 0.0, tilt: 0.0}, gmG: {w: 1.02, h: 1.0, jaw: 0.09, sq: 2.22, sk: 0.0, lean: 0.0, tilt: 0.0}, gmGs: {w: 1.02, h: 1.0, jaw: 0.09, sq: 2.22, sk: 0.0, lean: 0.0, tilt: 0.0},
  gmM: {w: 1.04, h: 0.94, jaw: 0.08, sq: 2.12, sk: 0.0, lean: 0.0, tilt: 0.0}, gmMt: {w: 1.04, h: 0.94, jaw: 0.08, sq: 2.12, sk: 0.0, lean: 0.0, tilt: 0.0}, gmMp: {w: 1.04, h: 0.94, jaw: 0.08, sq: 2.12, sk: 0.0, lean: 0.0, tilt: 0.0}, gmMb: {w: 1.04, h: 0.94, jaw: 0.08, sq: 2.12, sk: 0.0, lean: 0.0, tilt: 0.0}, gmWm: {w: 1.1, h: 0.96, jaw: 0.15, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},
  gmF: {w: 1.14, h: 0.97, jaw: 0.2, sq: 2.3, sk: 0.0, lean: 0.0, tilt: 0.0}, gmP1: {w: 0.96, h: 1.04, jaw: 0.0, sq: 2.1, sk: 0.0, lean: 0.0, tilt: 0.0}, gmP2: {w: 0.99, h: 1.0, jaw: -0.03, sq: 2.05, sk: 0.0, lean: 0.0, tilt: 0.0},
  mcG: {w: 1.02, h: 1.0, jaw: 0.08, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},
  mcJ: {w: 0.97, h: 1.03, jaw: 0.03, sq: 2.12, sk: 0.0, lean: 0.0, tilt: 0.0},
  mcJk: {w: 0.97, h: 1.03, jaw: 0.03, sq: 2.12, sk: 0.0, lean: 0.0, tilt: 0.0},
  mcA: {w: 1.0, h: 1.01, jaw: 0.06, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},
  mcKJ: {w: 1.02, h: 1.0, jaw: 0.06, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},
  mcAJ: {w: 1.0, h: 1.01, jaw: 0.06, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},
  mcWJ: {w: 1.1, h: 0.96, jaw: 0.15, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},
  mcS: {w: 1.03, h: 1.0, jaw: 0.1, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},
  mcK1: {w: 1.02, h: 1.0, jaw: 0.06, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},
  mcK2: {w: 1.09, h: 0.97, jaw: 0.16, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},
  mcK3: {w: 0.98, h: 1.01, jaw: 0.02, sq: 2.15, sk: 0.0, lean: 0.0, tilt: 0.0},
  mcP: {w: 1.08, h: 1.0, jaw: 0.2, sq: 2.4, sk: 0.0, lean: 0.0, tilt: 0.0},
  mcF1: {w: 1.0, h: 1.0, jaw: 0.05, sq: 2.15, sk: 0.0, lean: 0.0, tilt: 0.0},
  mcF2: {w: 1.03, h: 0.99, jaw: 0.08, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},
  mcF3: {w: 0.98, h: 1.01, jaw: 0.03, sq: 2.15, sk: 0.0, lean: 0.0, tilt: 0.0},
  mcF4: {w: 1.02, h: 1.0, jaw: 0.07, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},
  mcF5: {w: 1.05, h: 0.98, jaw: 0.12, sq: 2.25, sk: 0.0, lean: 0.0, tilt: 0.0},
  mcF6: {w: 0.97, h: 1.0, jaw: 0.0, sq: 2.1, sk: 0.0, lean: 0.0, tilt: 0.0},
  mcF7: {w: 0.98, h: 1.0, jaw: 0.0, sq: 2.1, sk: 0.0, lean: 0.0, tilt: 0.0},
  mcF8: {w: 1.07, h: 0.97, jaw: 0.14, sq: 2.2, sk: 0.0, lean: 0.0, tilt: 0.0},
};
type Pt = [number, number];
/** rounded-rect path helper for the tee prints */
function rrectP(g: G, x: number, y: number, w: number, h: number, r: number) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
/** filled brush stroke along a quadratic curve p0-c-p1 with width w0 -> wm (middle) -> w1 (pointed or blunt ends) */
function brush(g: G, p0: Pt, c: Pt, p1: Pt, w0: number, wm: number, w1: number, col = INK) {
  const N = 18, L: Pt[] = [], R: Pt[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), d = t * t;
    const x = a * p0[0] + b * c[0] + d * p1[0], y = a * p0[1] + b * c[1] + d * p1[1];
    const tx = 2 * (1 - t) * (c[0] - p0[0]) + 2 * t * (p1[0] - c[0]), ty = 2 * (1 - t) * (c[1] - p0[1]) + 2 * t * (p1[1] - c[1]), n = Math.hypot(tx, ty) || 1;
    const tp = t < 0.42 ? t / 0.42 * 0.5 : 0.5 + (t - 0.42) / 0.58 * 0.5;   // LINEWEIGHT: peak at 42 % (heavier start), long taper to the tip
    const w = (tp < 0.5 ? w0 + (wm - w0) * Math.sin(Math.PI * tp) : w1 + (wm - w1) * Math.sin(Math.PI * tp)) / 2;
    L.push([x - (ty / n) * w, y + (tx / n) * w]); R.push([x + (ty / n) * w, y - (tx / n) * w]);
  }
  g.beginPath(); g.moveTo(...L[0]); for (const p of L.slice(1)) g.lineTo(...p); for (const p of R.reverse()) g.lineTo(...p); g.closePath(); g.fillStyle = col; g.fill();
  if (w0 > 0.004) { g.beginPath(); g.arc(p0[0], p0[1], w0 / 2, 0, 7); g.fill(); }
  if (w1 > 0.004) { g.beginPath(); g.arc(p1[0], p1[1], w1 / 2, 0, 7); g.fill(); }
}
/** brush-weight outline: the ink shape shifted down/back, painted UNDER the fill -> heavier lower edge, lighter top edge */
// LINE-AGENT: the heavy side is now drawn by inkRibbon (screen-space lower-right drop, see INK_W). inkUnder only seals the fill edge
// (no offset, thin) - the old +x/+y offset + 0.6*OUT stroke added a uniform 4-5 mm that kept the thin (upper-left) side too heavy.
function inkUnder(g: G, path: () => void, k = 1) { void INK_DX; void INK_DY; void k; g.save(); rawInk++; g.beginPath(); path(); g.lineWidth = OUT * INK_W.under; g.strokeStyle = INK; g.stroke(); rawInk--; g.fillStyle = INK; g.fill(); g.restore(); }
function poly(g: G, pts: Pt[]) { g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.closePath(); }
/** head silhouette: superellipse with jaw widening, shear and (side view) a forward chin */
function headPts(who: Who, view: View, rx: number, ry: number): Pt[] {
  if (LOOKS[who].cr) return kepalaCR(rx * SHAPES[who].w, ry * SHAPES[who].h, view);   // CR7: square jaw
  const S = SHAPES[who], out: Pt[] = [], n = S.sq, N = 72, sk = view === 'back' ? -S.sk : S.sk;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    let x = Math.sign(c) * Math.pow(Math.abs(c), 2 / n), y = Math.sign(s) * Math.pow(Math.abs(s), 2 / n);   // y down: +1 = chin
    x *= rx * S.w * (1 + S.jaw * y); y *= ry * S.h;
    x += sk * rx * (y / ry);
    if (view === 'side') x += 0.07 * rx * Math.max(0, y / ry) * Math.max(0, c) - 0.03 * rx * Math.max(0, -y / ry);   // chin forward, skull back
    out.push([x, y]);
  }
  return out;
}
/** body silhouette ("sack"): elliptical shoulders (us), profile through the widest point, rounded or sharp hem corners (ub) */
type Sack = {t: number; m: number; my: number; b: number; us: number; ub: number; hem: number; lean: number; fr: number; bk: number};
function sackPts(top: number, bot: number, S: Sack): Pt[] {
  const N = 48, h = bot - top, side = (sgn: number): Pt[] => {
    const pts: Pt[] = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N; let w: number;
      if (u < S.my) { const k = u / S.my; w = S.t + (S.m - S.t) * Math.sin(k * Math.PI / 2); }
      else { const k = (u - S.my) / (1 - S.my); w = S.m + (S.b - S.m) * (1 - Math.cos(k * Math.PI / 2)); }
      const rs = Math.min(S.us * h, w), rb = Math.min(S.ub * h, w);                            // circular corner radii
      if (u < S.us) w -= rs * (1 - Math.sqrt(Math.max(0, 1 - Math.pow(1 - u / S.us, 2))));     // shoulder rounding
      if (u > 1 - S.ub) w -= rb * (1 - Math.sqrt(Math.max(0, 1 - Math.pow((u - 1 + S.ub) / S.ub, 2))));   // hem corner rounding
      w = Math.max(0, w);
      const bump = Math.sin(Math.PI * Math.min(1, u / 0.95)) ** 1.5;
      w *= sgn > 0 ? 1 + S.fr * bump : 1 - S.bk * bump;                                       // front belly / flatter back
      pts.push([sgn * w + S.lean * (1 - u), top + u * h]);
    }
    return pts;
  };
  const R = side(1), Lf = side(-1).reverse(), hem: Pt[] = [];
  for (let i = 1; i < 8; i++) { const x = R[N][0] + (Lf[0][0] - R[N][0]) * (i / 8); hem.push([x, bot + S.hem * Math.sin(Math.PI * i / 8)]); }
  return [...R, ...hem, ...Lf];
}


// ---------- LINEWEIGHT: variable-width ink (see SHAPE_GUIDE "Line weight") ----------
// Every Canvas2D stroke() on a part texture is intercepted: the current path (recorded by patched path methods) is re-drawn as a filled
// ribbon whose width varies along the path. Closed outlines: heavy on the lower/left (shadow) side, thin on the upper/right (light) side,
// slow hand-drawn wobble, offset slightly outward. Open thin lines: tapered to points at both ends, belly toward the start.
let rawInk = 0;                                   // >0: strokes are used as geometry (limb sticks, ink grow) -> pass through untouched
// LINE-AGENT ---------------------------------------------------------------------------------------------------------------------------
// ref measurement (31 heads, 5 videos, agents/line/REPORT.md): outline weight is a fixed SCREEN-space "drop" toward the LOWER RIGHT
// (heaviest ~60 deg below the right horizontal, plateau from the right side round to the bottom), thinnest at the upper left. It does NOT
// follow the scene light (indoor / day / night / sunset all the same) and does NOT flip when the character faces the other way.
// Silhouette (head interior width HW): thin side 2.1 % HW, heavy side 7.5 % HW (ratio ~3.5); inner lines ~1.5-2.4 %, brows ~3 %.
// The old code used the opposite side (heavy lower-LEFT, L = (0.5,-0.87) towards an upper-right light) with ratio ~1.5 after render.
// HOOK: INK_W.ang is the heavy direction (deg, screen, y down, 0 = right, 90 = down). Textures are cached canvases, so it is a static
// value (changing it per frame would re-rasterise every part); setInkFlip(dir) makes mirrored rigs (scale.x < 0) keep it in screen space.
export const INK_W = {
  ang: 55,          // heavy direction on screen (deg, y down)
  min: 0.66,        // thin-side width  = min * lineWidth  (OUT 13.5 mm -> 8.9 mm = 1.7 % HW, renders ~2.1 % like ref)
  max: 3.0,         // heavy-side width = max * lineWidth  (-> 40 mm = 7.7 % HW, ref lower-right 7.5-8 %)
  c0: -0.1,         // profile: s = clamp((cos(d) - c0) / (1 - c0))^p  -> broad plateau right..bottom, falls off by ~150 deg from the peak
  p: 0.8,
  inner: 0.35,      // share of the width that lies INSIDE the path (the rest grows outward, like the reference's drop under the fill)
  under: 0.2,       // inkUnder seal stroke (x OUT)
  strLo: 0.006, strHi: 0.0135,   // closed lines thinner than strLo stay uniform (buttons, seams); full contrast from strHi (silhouettes)
};
let inkFlip = 1;
/** LINE-AGENT: optional silhouette weight 0..1 per canvas point. Edges of a part that lie INSIDE another filled part (hair over the face)
 *  are interior lines in ref: thin, no drop. null = every closed outline is a silhouette. */
let inkSil: ((x: number, y: number) => number) | null = null;
/** LINE-AGENT: call with the rig's x-mirror sign before requesting a character's textures (mirrored parts get their own cache entries) */
export function setInkFlip(d: number) { inkFlip = d < 0 ? -1 : 1; }
const LIGHT: Pt = [0.5, -0.866];                  // (legacy, unused by LINE-AGENT) direction TOWARDS the light (screen, y down): upper right
type SubP = {pts: Pt[]; closed: boolean};
const hash = (x: number, y: number) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
function resample(pts: Pt[], closed: boolean, step: number): Pt[] {
  const out: Pt[] = [], n = pts.length, m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const a = pts[i], b = pts[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(L / step));
    for (let j = 0; j < k; j++) out.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]);
  }
  if (!closed) out.push(pts[n - 1]);
  return out;
}
function inkRibbon(g: G, sp: SubP, lw: number) {
  let pts = sp.pts.filter((p, i, a) => i === 0 || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 1e-6);
  const closed = sp.closed && pts.length > 2; if (pts.length < 2) return;
  pts = resample(pts, closed, 0.0022); const n = pts.length; if (n < 3) return;
  // arc length, tangents (window +-2), orientation
  const s: number[] = [0]; for (let i = 1; i < n; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const tot = s[n - 1] + (closed ? Math.hypot(pts[0][0] - pts[n - 1][0], pts[0][1] - pts[n - 1][1]) : 0);
  const idx = (i: number) => closed ? (i + n * 4) % n : Math.min(n - 1, Math.max(0, i));
  let area = 0; if (closed) for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
  const sgn = closed ? (area > 0 ? 1 : -1) : 1, ph = hash(pts[0][0], pts[0][1]) * 6.283;
  const str = Math.min(1, Math.max(0.3, (lw - 0.003) / 0.009));     // thin interior lines vary less than silhouettes
  const Lh: Pt[] = [], Rh: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = pts[idx(i - 2)], b = pts[idx(i + 2)]; let tx = b[0] - a[0], ty = b[1] - a[1]; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
    const nx = ty * sgn, ny = -tx * sgn;                                // outward (closed) / left (open)
    let w: number, off = 0;
    if (closed) {
      // LINE-AGENT: ref drop profile - heavy toward HX (screen lower right, mirrored rigs flip it back), thin at the opposite side
      const W = INK_W, hx = inkFlip * Math.cos(W.ang * Math.PI / 180), hy = Math.sin(W.ang * Math.PI / 180);
      const cs = nx * hx + ny * hy, sh = Math.pow(Math.min(1, Math.max(0, (cs - W.c0) / (1 - W.c0))), W.p);
      const st = Math.min(1, Math.max(0, (lw - W.strLo) / (W.strHi - W.strLo)));
      const sil = inkSil ? inkSil(pts[i][0], pts[i][1]) : 1;            // interior edges (hair over the face): thin side width, no drop
      let f = 1 + (W.min + (W.max - W.min) * sh * sil - 1) * st;               // silhouettes 0.66 .. 2.45 x lw; thin closed details ~uniform
      const u = s[i];
      f *= 1 + 0.07 * Math.sin(6.283 * u / 0.31 + ph) + 0.04 * Math.sin(6.283 * u / 0.117 + 2 * ph);   // hand-drawn wobble (slightly calmer)
      const a2 = pts[idx(i - 5)], b2 = pts[idx(i + 5)], c1x = pts[i][0] - a2[0], c1y = pts[i][1] - a2[1], c2x = b2[0] - pts[i][0], c2y = b2[1] - pts[i][1];
      const turn = Math.abs(Math.atan2(c1x * c2y - c1y * c2x, c1x * c2x + c1y * c2y)); f *= 1 - 0.14 * Math.min(1, turn / 1.2);   // sharp corners slim down
      const wmin = lw * (1 + (W.min - 1) * st);
      w = lw * Math.max(0.45, f); off = w / 2 - W.inner * Math.min(w, wmin * 1.3);   // inner edge hugs the fill, the drop grows outward
    } else {
      const u = s[i] / (tot || 1), up = u < 0.4 ? u / 0.4 * 0.5 : 0.5 + (u - 0.4) / 0.6 * 0.5;
      w = lw * (0.22 + 1.0 * Math.pow(Math.sin(Math.PI * up), 0.75));  // pointed ends, belly near the start
    }
    Lh.push([pts[i][0] + nx * (off + w / 2), pts[i][1] + ny * (off + w / 2)]); Rh.push([pts[i][0] + nx * (off - w / 2), pts[i][1] + ny * (off - w / 2)]);
  }
  g.beginPath();
  if (closed) { g.moveTo(...Lh[0]); for (const p of Lh) g.lineTo(...p); g.closePath(); g.moveTo(...Rh[n - 1]); for (let i = n - 1; i >= 0; i--) g.lineTo(...Rh[i]); g.closePath(); }
  else { g.moveTo(...Lh[0]); for (const p of Lh) g.lineTo(...p); for (let i = n - 1; i >= 0; i--) g.lineTo(...Rh[i]); g.closePath(); }
  g.fillStyle = g.strokeStyle as string; g.fill('nonzero');
}
function installInk(g: any) {
  let subs: SubP[] = [], cur: SubP | null = null;
  const wrap = (name: string, fn: (...a: any[]) => void) => { const o = g[name].bind(g); g[name] = (...a: any[]) => { if (!rawInk) fn(...a); return o(...a); }; };
  const last = (): Pt => cur && cur.pts.length ? cur.pts[cur.pts.length - 1] : [0, 0];
  const add = (x: number, y: number) => { if (!cur) { cur = {pts: [], closed: false}; subs.push(cur); } cur.pts.push([x, y]); };
  wrap('beginPath', () => { subs = []; cur = null; });
  wrap('moveTo', (x, y) => { cur = {pts: [[x, y]], closed: false}; subs.push(cur); });
  wrap('lineTo', (x, y) => add(x, y));
  wrap('quadraticCurveTo', (cx, cy, x, y) => { const p = last(); for (let i = 1; i <= 14; i++) { const t = i / 14, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), d = t * t; add(a * p[0] + b * cx + d * x, a * p[1] + b * cy + d * y); } });
  wrap('bezierCurveTo', (c1x, c1y, c2x, c2y, x, y) => { const p = last(); for (let i = 1; i <= 18; i++) { const t = i / 18, u = 1 - t; add(u * u * u * p[0] + 3 * u * u * t * c1x + 3 * u * t * t * c2x + t * t * t * x, u * u * u * p[1] + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t * t * t * y); } });
  const arcs = (x: number, y: number, rx: number, ry: number, rot: number, a0: number, a1: number, ccw: boolean) => {
    let d = a1 - a0; if (!ccw && d < 0) d = d % (2 * Math.PI) + 2 * Math.PI; if (ccw && d > 0) d = d % (2 * Math.PI) - 2 * Math.PI; if (Math.abs(d) > 2 * Math.PI) d = Math.sign(d) * 2 * Math.PI;
    const N = Math.max(8, Math.ceil(Math.abs(d) * 14)), cr = Math.cos(rot), sr = Math.sin(rot);
    const full = Math.abs(Math.abs(d) - 2 * Math.PI) < 1e-3;
    for (let i = 0; i <= N - (full ? 1 : 0); i++) { const a = a0 + d * i / N, px = Math.cos(a) * rx, py = Math.sin(a) * ry; add(x + px * cr - py * sr, y + px * sr + py * cr); }
    if (full && cur) cur.closed = true;
  };
  wrap('arc', (x, y, r, a0, a1, ccw) => arcs(x, y, r, r, 0, a0, a1, !!ccw));
  wrap('ellipse', (x, y, rx, ry, rot, a0, a1, ccw) => arcs(x, y, rx, ry, rot, a0, a1, !!ccw));
  wrap('rect', (x, y, w, h) => { cur = {pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], closed: true}; subs.push(cur); cur = null; });
  wrap('closePath', () => { if (cur) { cur.closed = true; cur = null; } });
  const orig = g.stroke.bind(g);
  g.stroke = () => {
    if (rawInk || !subs.length || g.getLineDash().length) return orig();
    const lw = g.lineWidth as number; const keep = g.fillStyle;
    const open = subs.filter((q) => !q.closed && q.pts.length > 1), thick = lw > 0.0095;
    if (open.length && thick && open.length === subs.length) return orig();       // thick open lines are geometry (straps, belts, handles)
    const snap = subs.slice(); rawInk++;
    for (const q of snap) { if (q.pts.length < 2) continue; if (!q.closed && thick) { g.beginPath(); g.moveTo(...q.pts[0]); for (const p of q.pts.slice(1)) g.lineTo(...p); g.lineWidth = lw; orig(); } else inkRibbon(g, q, lw); }
    rawInk--; g.fillStyle = keep; g.lineWidth = lw; subs = snap;
  };
}

// ---------- texture cache ----------
type G = CanvasRenderingContext2D;
export type PartTex = {key: string; tex: THREE.Texture; w: number; h: number; ax: number; ay: number};
const cache = new Map<string, PartTex>();
function mk(key: string, w: number, h: number, ax: number, ay: number, ppm: number, draw: (g: G) => void): PartTex {
  if (inkFlip < 0) key += '|inkM';   // LINE-AGENT: mirrored rig -> own texture with the heavy side flipped back to screen lower-right
  const hit = cache.get(key); if (hit) return hit; ppm *= (globalThis as any).TEXK ?? 1;   // posters: a giant face is drawn from finer textures, the films keep 1
  const c = document.createElement('canvas'); c.width = Math.ceil(w * ppm); c.height = Math.ceil(h * ppm);
  const g = c.getContext('2d')!; g.lineJoin = 'round'; g.lineCap = 'round'; installInk(g);
  g.translate(ax * ppm, ay * ppm); g.scale(ppm, ppm); draw(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const p = {key, tex: t, w, h, ax, ay}; cache.set(key, p); return p;
}
const inkS = (g: G, w = OUT, col = INK) => { g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
const fillInk = (g: G, col: string, w = OUT) => { g.fillStyle = col; g.fill(); inkS(g, w); };
const SHADE = '#cfc3d6';
export const FACE_SH = {dx: 0.10, dy: -0.045, col: '#d6cbdd', brim: 0.45};
/** FACE-AGENT: heads, hair-on-head and hat crowns are lit per frame in the shader (faceLight.ts) -> no baked cel band / crescent / brim band */
export const FACE_DYN = true;
const dynBand = (g: G, path: () => void, dx: number, dy: number, col?: string) => { if (!FACE_DYN) celBand(g, path, dx, dy, col); };   // FACE-AGENT
// SHADE v10 face shading (test values)                     // multiply colour of the single cel band (cool lilac, like the set's toon ramp)
/** single cel band: multiply the crescent that is inside `path` but outside `path` shifted by (dx, dy) */
function celBand(g: G, path: () => void, dx: number, dy: number, col = SHADE) {
  g.save(); g.beginPath(); path(); g.clip();
  g.globalCompositeOperation = 'multiply'; g.beginPath(); path(); g.translate(dx, dy); path(); g.translate(-dx, -dy);
  g.fillStyle = col; g.fill('evenodd'); g.restore();
}
const ell = (g: G, x: number, y: number, rx: number, ry: number, rot = 0) => g.ellipse(x, y, Math.max(rx, 1e-4), Math.max(ry, 1e-4), rot, 0, Math.PI * 2);
let rs = 1; const rnd = () => ((rs = (rs * 16807) % 2147483647) / 2147483647);

// ---------- primitive shapes (limbs, hands, feet): ink layer = same shapes grown by the outline width ----------
/** c circle, k stick, e ellipse, t TAPERED stick [x0,y0,x1,y1,w0,w1] (round caps), p polygon (round joins) */
type Prim = {c?: [number, number, number]; k?: [number, number, number, number, number]; e?: [number, number, number, number, number]; t?: [number, number, number, number, number, number]; p?: Pt[]};
function prims(g: G, ps: Prim[], col: string, grow: number) {
  rawInk++; try { primsRaw(g, ps, col, grow); } finally { rawInk--; }
}
function primsRaw(g: G, ps: Prim[], col: string, grow: number) {
  g.fillStyle = col; g.strokeStyle = col;
  for (const p of ps) {
    g.beginPath();
    if (p.c) { g.arc(p.c[0], p.c[1], p.c[2] + grow, 0, Math.PI * 2); g.fill(); }
    if (p.k) { g.moveTo(p.k[0], p.k[1]); g.lineTo(p.k[2], p.k[3]); g.lineWidth = p.k[4] + 2 * grow; g.stroke(); }
    if (p.e) { ell(g, p.e[0], p.e[1], p.e[2] + grow, p.e[3] + grow, p.e[4]); g.fill(); }
    if (p.t) { const [x0, y0, x1, y1, w0, w1] = p.t, d = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / d, ny = (x1 - x0) / d, a = w0 / 2 + grow, b = w1 / 2 + grow;
      g.moveTo(x0 + nx * a, y0 + ny * a); g.lineTo(x1 + nx * b, y1 + ny * b); g.lineTo(x1 - nx * b, y1 - ny * b); g.lineTo(x0 - nx * a, y0 - ny * a); g.closePath(); g.fill();
      g.beginPath(); g.arc(x0, y0, a, 0, 7); g.fill(); g.beginPath(); g.arc(x1, y1, b, 0, 7); g.fill(); }
    if (p.p) { poly(g, p.p); g.fill(); if (grow > 0) { g.lineWidth = 2 * grow; g.lineJoin = 'round'; g.stroke(); } }
  }
}
function primTex(key: string, ps: Prim[], col: string, inkW: number, box: [number, number, number, number], ppm = 1500, drop = true) {
  const [x0, y0, x1, y1] = box, pad = inkW * 1.7 + 0.012;
  // LINE-AGENT: limbs rotate with the pose, so a texture-space heavy side is meaningless -> ref-like uniform sticks (drop=false);
  // upright parts (hands, feet) get the ref screen-space drop toward the lower right (was lower-left).
  const dx = inkFlip * Math.cos(INK_W.ang * Math.PI / 180), dy = Math.sin(INK_W.ang * Math.PI / 180);
  return {
    ink: mk(key + ':ink' + (drop ? '' : ':u'), x1 - x0 + 2 * pad, y1 - y0 + 2 * pad, -x0 + pad, -y0 + pad, ppm, (g) => {
      if (!drop) { prims(g, ps, INK, inkW * 0.4); return; }
      prims(g, ps, INK, inkW * 0.4); g.save(); g.translate(inkW * 0.75 * dx, inkW * 0.75 * dy); prims(g, ps, INK, inkW * 0.5); g.restore(); }),

    fill: mk(key + ':fill', x1 - x0 + 2 * pad, y1 - y0 + 2 * pad, -x0 + pad, -y0 + pad, ppm, (g) => prims(g, ps, col, 0)),
  };
}
export type InkFill = ReturnType<typeof primTex>;

/** a limb segment hanging DOWN from its pivot (length len). kinds: arm / leg / bigU (strong upper arm) / bigF */
// SHAPE: limbs taper toward the extremity (thigh 32->28 mm, shin 28->23, upper arm 27->23, forearm 23->19); widths match at the joints
const lumOf = (h: string) => { const n = parseInt(h.slice(1), 16); return (0.299 * (n >> 16 & 255) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255; };
const LIMB_W: Record<string, [number, number]> = {leg: [0.032, 0.028], shin: [0.028, 0.023], arm: [0.027, 0.023], fore: [0.023, 0.019], bigU: [0.095, 0.08], bigF: [0.082, 0.062], jean: [0.066, 0.056], jshin: [0.056, 0.062], slU: [0.052, 0.046], slF: [0.046, 0.04], skU: [0.044, 0.038], skF: [0.038, 0.032], skT: [0.042, 0.038], skS: [0.038, 0.032]};
export function limbTex(kind: 'arm' | 'fore' | 'leg' | 'shin' | 'bigU' | 'bigF' | 'jean' | 'jshin' | 'slU' | 'slF' | 'skU' | 'skF' | 'skT' | 'skS', len: number, skin = '#f2d6bd', tint?: string, sock?: string): InkFill {   // SENTAUR: jean / jshin = baggy trouser legs in a colour (Look.legs)
  const [w, w1] = LIMB_W[kind];
  const col = tint ?? (kind === 'bigU' || kind === 'bigF' ? skin : LIMB);
  const ps: Prim[] = [{t: [0, 0, 0, len, w, w1]}];
  if (kind === 'bigU') ps.push({e: [0.012, len * 0.45, 0.058, 0.08, 0]});   // biceps bulge
  const t = primTex(`${kind.startsWith('sk') ? 'skin' : 'limb'}:${kind}:${len.toFixed(3)}:${col}`, ps, col, LIMB_INK, [-w, -w / 2, w + 0.06, len + w / 2], 900, false);   // LINE-AGENT: uniform stick ink
  if (kind === 'skS' && sock) { const f = t.fill;   // SENTAUR: an ankle sock between the white shin and a white shoe
    t.fill = mk(`skin:skS:${len.toFixed(3)}:${col}:${sock}:fill`, f.w, f.h, f.ax, f.ay, 900, (g) => { prims(g, ps, col, 0); g.save(); g.beginPath(); g.rect(-0.1, len * 0.68, 0.2, 0.2); g.clip(); prims(g, ps, sock, 0); g.restore(); }); }
  if ((kind === 'slU' || kind === 'slF') && lumOf(col) < 0.2) { const f = t.fill;   // SENTAUR: a dark sleeve over a dark shirt: two soft light edge lines keep the arm readable
    t.fill = mk(`limb:${kind}:${len.toFixed(3)}:${col}:edge:fill`, f.w, f.h, f.ax, f.ay, 900, (g) => { prims(g, ps, col, 0);
      g.lineCap = 'round'; g.lineWidth = 0.0032; g.strokeStyle = 'rgba(176,170,214,.62)';
      for (const q of [-1, 1]) { g.beginPath(); g.moveTo(q * (w / 2 - 0.0045), kind === 'slU' ? 0.02 : 0.004); g.lineTo(q * (w1 / 2 - 0.0045), len - 0.004); g.stroke(); } }); }
  if (kind === 'bigU') { // rolled cream sleeve over the shoulder end (drawn into the fill layer)
    const k2 = `limb:bigU:${len.toFixed(3)}:${col}:sleeve`;
    const f = t.fill; t.fill = mk(k2, f.w, f.h, f.ax, f.ay, 900, (g) => {
      prims(g, ps, col, 0);
      g.save(); g.beginPath(); g.rect(-0.08, -0.07, 0.17, 0.13); g.clip(); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, len); g.lineWidth = w + 0.004; g.strokeStyle = '#ece0c6'; g.stroke();
      g.beginPath(); g.moveTo(-w / 2 - 0.004, 0.055); g.quadraticCurveTo(0, 0.07, w / 2 + 0.004, 0.055); g.lineWidth = 0.008; g.strokeStyle = INK; g.stroke(); g.restore();
    });
  }
  return t;
}
/** SENTAUR: a loose short sleeve with a flat hem over the top 60 % of a bare upper arm (own ink line) */
export function sleeveTex(len: number, col: string): InkFill { const h = len * 0.6;
  const ps: Prim[] = [{p: [[-0.029, 0], [0.029, 0], [0.035, h], [-0.035, h]]}, {c: [0, 0, 0.029]}], t = primTex(`limb:slv:${len.toFixed(3)}:${col}`, ps, col, LIMB_INK, [-0.045, -0.035, 0.055, h + 0.02]);
  if (lumOf(col) < 0.2) { const f = t.fill;   // a dark sleeve over a dark shirt: the same soft light edge as slU / slF, plus the hem
    t.fill = mk(`limb:slv:${len.toFixed(3)}:${col}:edge:fill`, f.w, f.h, f.ax, f.ay, 900, (g) => { prims(g, ps, col, 0); g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 0.0032; g.strokeStyle = 'rgba(176,170,214,.62)';
      g.beginPath(); g.moveTo(-0.0247, 0.014); g.lineTo(-0.0303, h - 0.0045); g.lineTo(0.0303, h - 0.0045); g.lineTo(0.0247, 0.014); g.stroke(); g.setLineDash([0.005, 0.0036]); g.lineWidth = 0.0018; g.strokeStyle = 'rgba(226,222,244,.6)'; g.beginPath(); g.moveTo(-0.03, h - 0.0135); g.lineTo(0.03, h - 0.0135); g.stroke(); g.setLineDash([]); }); }
  return t; }
/** SENTAUR: the bare end of an upper arm below the sleeve (hem = 0..1 of the length), to lay over the ink line of a forearm that folds back in front of it */
export const elbowTex = (len: number, hem: number, col: string) => mk(`skin:elb:${len.toFixed(3)}:${hem}:${col}`, 0.12, len + 0.08, 0.06, 0.04, 900, (g) => { g.save(); g.beginPath(); g.rect(-0.06, len * hem + 0.008, 0.12, 0.2); g.clip(); prims(g, [{t: [0, 0, 0, len, LIMB_W.skU[0], LIMB_W.skU[1]]}], col, 0); g.restore(); });
/** GRIND BOYS: HD limb segments. U / F = jacket sleeve (F with a shirt cuff or a rib), T = the wide leg of a pair of shorts */
const HDW: Record<'U' | 'F' | 'T', [number, number]> = {U: [0.066, 0.058], F: [0.058, 0.05], T: [0.076, 0.082]};
export function hdLimbTex(kind: 'U' | 'F' | 'T', len: number, col: string, cuff?: string, knit = false): InkFill { const [w, w1] = HDW[kind], ps: Prim[] = kind === 'T' ? [{p: [[-w / 2, 0], [w / 2, 0], [w1 / 2, len * 0.92], [-w1 / 2, len * 0.92]]}, {c: [0, 0, w / 2]}] : [{t: [0, 0, 0, len, w, w1]}], k = `limb:hd${kind}:${len.toFixed(3)}:${col}:${cuff ?? ''}:${knit}`, t = primTex(k, ps, col, LIMB_INK, [-w, -w / 2, w + 0.02, len + w / 2]), f = t.fill;
  t.fill = mk(k + ':hd:fill', f.w, f.h, f.ax, f.ay, 2200, (g) => { prims(g, ps, col, 0); g.save(); g.globalCompositeOperation = 'source-atop'; rawInk++; sleeveInner(g, kind !== 'F', len, w, w1, col, cuff, knit); rawInk--; g.restore(); }); return t; }
/** HAJI BOLOT HD: the chunky fleece sleeve / the linen koko sleeve */
export function hbLimbTex(kind: 'U' | 'F', len: number, col: string, k: 'bulu' | 'linen' | LenganMC | LenganTX, cuff?: string): InkFill { const [w, w1] = isLTX(k) ? LEBARTX[k][kind === 'U' ? 0 : 1] : isLMC(k) ? LEBARMC[k][kind === 'U' ? 0 : 1] : k === 'bulu' ? (kind === 'U' ? [0.084, 0.078] : [0.078, 0.07]) : kind === 'U' ? [0.076, 0.07] : [0.07, 0.066], ps: Prim[] = [{t: [0, 0, 0, len * (kind === 'F' ? 0.97 : 1), w, w1]}], q = `limb:hb${kind}:${k}:${len.toFixed(3)}:${col}:${cuff ?? ''}`, t = primTex(q, ps, col, LIMB_INK, [-w, -w / 2 - 0.01, w + 0.02, len + w / 2 + 0.01]), f = t.fill;
  const lb = (k === 'mcFlanel' || k === 'txTiga') && kind === 'F' ? 0.12 : 0; t.fill = mk(q + ':hd:fill', f.w + lb, f.h + lb / 2, f.ax + lb / 2, f.ay + lb / 2, 2400, (g) => { prims(g, ps, (k === 'mcFlanel' || k === 'txTiga') && kind === 'F' ? FACE : col, 0); g.save(); g.globalCompositeOperation = 'source-atop'; rawInk++; if (isLTX(k)) lenganTX(g, kind === 'U', len, w, w1, col, k, INK); else if (isLMC(k)) lenganMC(g, kind === 'U', len, w, w1, col, cuff, k, INK); else lenganHB(g, kind === 'U', len, w, w1, col, cuff, k); rawInk--; g.restore(); if (k === 'mcFlanel' && kind === 'F') { rawInk++; gulungMC(g, col, INK); rawInk--; } if (k === 'txTiga' && kind === 'F') { rawInk++; tigaTX(g, len, '#f8f8fc', INK); rawInk--; } }); return t; }
/** GRIND BOYS: bare arm / shin with soft form shading, a knitted sock, a trimmed short sleeve */
export function hdSkinTex(kind: 'skU' | 'skF' | 'skT' | 'skS', len: number, sock?: string, sockY = 0.68, stripe = '#ffffff'): InkFill { const [w, w1] = kind === 'skU' ? [0.05, 0.044] : kind === 'skF' ? [0.044, 0.038] : LIMB_W[kind], ps: Prim[] = [{t: [0, 0, 0, len, w, w1]}], k = `skin:hd${kind}:${len.toFixed(3)}:${sock ?? ''}:${sockY}`, t = primTex(k, ps, FACE, LIMB_INK, [-w, -w / 2, w + 0.02, len + w / 2]), f = t.fill;
  t.fill = mk(k + ':hd:fill', f.w, f.h, f.ax, f.ay, 2000, (g) => { prims(g, ps, FACE, 0); g.save(); g.globalCompositeOperation = 'source-atop'; rawInk++; for (const [o, lw, a] of [[0.4, 0.26, 0.2], [0.45, 0.14, 0.26]]) { g.beginPath(); g.moveTo(-w * o, -0.02); g.lineTo(-w1 * o, len + 0.02); g.lineWidth = w * lw; g.strokeStyle = `rgba(176,160,196,${a})`; g.stroke(); } if (sock) kaosKakiHD(g, len, len * sockY, sock, stripe); rawInk--; g.restore(); }); return t; }
export function hdSleeveTex(len: number, col: string, trim?: string, motif = false): InkFill { const h = len * 0.62, ps: Prim[] = [{p: [[-0.034, 0], [0.034, 0], [0.041, h], [-0.041, h]]}, {c: [0, 0, 0.034]}], k = `limb:hdslv:${len.toFixed(3)}:${col}:${trim ?? ''}${motif ? ':m' : ''}`, t = primTex(k, ps, col, LIMB_INK, [-0.05, -0.04, 0.06, h + 0.02]), f = t.fill;
  t.fill = mk(k + ':hd:fill', f.w, f.h, f.ax, f.ay, 2200, (g) => { prims(g, ps, col, 0); g.save(); g.globalCompositeOperation = 'source-atop'; rawInk++; lenganHD(g, h, col, trim); if (motif) { kainPantai(g, -0.06, -0.06, 0.06, h - 0.014, col, 3, 0.66); g.strokeStyle = 'rgba(60,0,40,.34)'; g.lineWidth = 0.012; g.beginPath(); g.moveTo(-0.034, 0); g.lineTo(-0.038, h); g.stroke(); } rawInk--; g.restore(); }); return t; }
/** GRIND BOYS: hands with fingers (wrist = anchor, fingers along the forearm, thumb on +x) and drawn shoes */
export function hdHandTex(kind: HandK): InkFill { const W = 0.19, H = 0.19, ax = 0.095, ay = 0.06; return {
  ink: mk(`limb:jari:${kind}:ink`, W, H, ax, ay, 2000, (g) => { rawInk++; handPaint(g, kind, true, INK, LIMB_INK * 0.6); g.translate(-LIMB_INK * 0.3, LIMB_INK * 0.5); handPaint(g, kind, true, INK, LIMB_INK * 0.6); rawInk--; }),
  fill: mk(`skin:jari:${kind}:fill`, W, H, ax, ay, 2000, (g) => { rawInk++; handPaint(g, kind, false, INK, 0); rawInk--; })}; }
/** OLD TRAFFORD: the hand in a keeper glove; the captain's band */
export const kiperTex = (kind: HandK, sc: string): InkFill => ({ink: mk(`limb:kiper:${kind}:ink`, 0.19, 0.19, 0.095, 0.06, 2000, (g) => { rawInk++; sarungTF(g, kind, true, INK, LIMB_INK * 0.7); rawInk--; }), fill: mk(`limb:kiper:${kind}:${sc}:fill`, 0.19, 0.19, 0.095, 0.06, 2400, (g) => { rawInk++; sarungTF(g, kind, false, INK, 0, ['#f4f5fa', '#17161d', sc]); rawInk--; })});
export const banTex = (w: number, mir: boolean): PartTex => mk(`limb:ban:${w.toFixed(4)}:${mir}:fill`, 0.13, 0.08, 0.065, 0.04, 2800, (g) => { rawInk++; banTF(g, w, INK, mir); rawInk--; });
export function hdShoeTex(side: boolean, kind: ShoeK, col: string, acc: string): InkFill { const W = 0.24, H = 0.13, ax = 0.09, ay = 0.05, san = kind === 'sandal'; return {
  ink: mk(`limb:spt:${kind}:${side}:ink`, W, H, ax, ay, 1900, (g) => { rawInk++; sepatuHD(g, side, kind, col, acc, INK, true, LIMB_INK * 0.85); rawInk--; }),
  fill: mk(`${san ? 'skin' : 'limb'}:spt:${kind}:${side}:${col}:${acc}:fill`, W, H, ax, ay, 1900, (g) => { rawInk++; sepatuHD(g, side, kind, col, acc, INK, false, 0); rawInk--; })}; }
/** LIVE REACTION: a football-shirt sleeve with shoulder stripes, a trouser leg (S = the shin with its hem), the crossed legs of a floor sitter as ONE drawn piece (no joints; bare skin = the face colour) */
export function wlSleeveTex(len: number, k: JsyWL): InkFill { const h = len * 0.7, m = KITWL[k].main, ps: Prim[] = [{p: [[-0.036, 0], [0.036, 0], [0.0465, h], [-0.0465, h]]}, {c: [0, 0, 0.036]}], key = `limb:wlslv:${len.toFixed(3)}:${k}`, t = primTex(key, ps, m, LIMB_INK, [-0.055, -0.045, 0.065, h + 0.02]), f = t.fill;
  t.fill = mk(key + ':hd:fill', f.w, f.h, f.ax, f.ay, 2800, (g) => { prims(g, ps, m, 0); g.save(); g.globalCompositeOperation = 'source-atop'; rawInk++; lenganWL(g, k, h, 0.072, 0.093); rawInk--; g.restore(); }); return t; }
export function wlLegTex(S: boolean, len: number, col: string, cl?: CelanaTX): InkFill { const [w, w1] = S ? [0.07, 0.062] : [0.08, 0.071], ps: Prim[] = S ? [{p: [[-w / 2, 0], [w / 2, 0], [w1 / 2, len * 0.98], [-w1 / 2, len * 0.98]]}, {c: [0, 0, w / 2]}] : [{t: [0, 0, 0, len, w, w1]}], key = `limb:wlleg:${S}:${len.toFixed(3)}:${col}${cl ? ':' + cl : ''}`, t = primTex(key, ps, col, LIMB_INK, [-w, -w / 2, w + 0.02, len + w / 2]), f = t.fill;
  t.fill = mk(key + ':hd:fill', f.w, f.h, f.ax, f.ay, 2400, (g) => { prims(g, ps, col, 0); g.save(); g.globalCompositeOperation = 'source-atop'; rawInk++; if (cl && cl !== 'kain') celanaTX(g, S, len, w, w1, col, cl, INK); else celanaWL(g, S, len, w, w1, col); rawInk--; g.restore(); }); return t; }
export const silaKulitTex = (k: SilaTX): PartTex => mk(`skin:sila:${k}:kulit:fill`, 0.94, 0.74, 0.47, 0.16, 2200, (g) => { rawInk++; dudukKulitTX(g, k, INK, LIMB_INK); rawInk--; });
export const adaKulit = adaKulitTX;
export const silaTex = (k: SilaWL | SilaBH | SilaTX | SilaGM | SilaBL, col: string): PartTex => isSilaBL(k) ? mk(`${k === 'dtPendek' ? 'skin' : 'limb'}:sila:${k}:${col}:fill`, 1.06, 0.62, 0.53, 0.36, 2300, (g) => { rawInk++; silaBL(g, k, col, INK, LIMB_INK); rawInk--; }) : isSilaTX(k) ? mk(`limb:sila:${k}:fill`, 0.94, 0.74, 0.47, 0.16, 2200, (g) => { rawInk++; dudukTX(g, k, INK, LIMB_INK); rawInk--; }) : mk(`${k === 'kolor' || k === 'bhB' ? 'skin' : 'limb'}:sila:${k}:${col}:fill`, 0.94, 0.62, 0.47, 0.35, 2200, (g) => { rawInk++; if (isSilaGM(k)) silaGM(g, k, col, INK, LIMB_INK); else if (isSilaBH(k)) silaBH(g, k, col, INK, LIMB_INK); else silaWL(g, k, col, INK, LIMB_INK); rawInk--; });
export const sarungTex = (c: [string, string, string], side: boolean) => mk(`sarung:${c.join('')}:${side}`, 0.46, 0.5, 0.23, 0.1, 1900, (g) => { rawInk++; sarungHD(g, side, 0.338, c[0], c[1], c[2], INK, OUT); rawInk--; });
/** CR7: his long sleeves, shorts (crest right leg / 7 + cat left leg), socks, gold boots, captain's band, wrist tape (chars/hdcr7) */
export function crLimbTex(kind: 'U' | 'F' | 'T', len: number, v: 'crest' | 'tujuh' | 'polos' = 'polos', mir = false): InkFill { const [w, w1] = kind === 'U' ? [0.072, 0.062] : kind === 'F' ? [0.062, 0.054] : [0.086, 0.094], e = kind === 'F' ? len - 0.06 : len * 0.94, ps: Prim[] = kind === 'U' ? [{t: [0, 0, 0, len, w, w1]}] : [{p: [[-w / 2, 0], [w / 2, 0], [w1 / 2, e], [-w1 / 2, e]]}, {c: [0, 0, w / 2]}], k = `limb:cr${kind}:${len.toFixed(3)}:${v}:${mir}`, t = primTex(k, ps, '#b81f30', LIMB_INK, [-w, -w / 2, w + 0.02, len + w / 2]), f = t.fill;
  t.fill = mk(k + ':hd:fill', f.w, f.h, f.ax, f.ay, 3000, (g) => { prims(g, ps, '#b81f30', 0); g.save(); g.globalCompositeOperation = 'source-atop'; rawInk++; if (mir) g.scale(-1, 1); if (kind === 'T') porCelana(g, e, w, v); else porLengan(g, kind === 'U', len, w); rawInk--; g.restore(); }); return t; }
export function crShinTex(len: number): InkFill { const w = 0.057, w1 = 0.043, ps: Prim[] = [{t: [0, 0, 0, len, w, w1]}], k = `skin:crS:${len.toFixed(3)}`, t = primTex(k, ps, FACE, LIMB_INK, [-w, -w / 2, w + 0.02, len + w / 2]), f = t.fill;
  t.fill = mk(k + ':hd:fill', f.w, f.h, f.ax, f.ay, 3000, (g) => { prims(g, ps, FACE, 0); g.save(); g.globalCompositeOperation = 'source-atop'; rawInk++; porKaos(g, len, len * 0.2); rawInk--; g.restore(); }); return t; }
export function nikeTex(side: boolean, med: boolean, mir: boolean): InkFill { const W = 0.24, H = 0.13, ax = 0.085, ay = 0.066, P = (ink: boolean, lw: number) => (g: G) => { rawInk++; nikeHD(g, side, med, INK, ink, lw, mir); rawInk--; }; return {ink: mk(`limb:nike:${side}:${med}:ink`, W, H, ax, ay, 3200, P(true, LIMB_INK * 0.8)), fill: mk(`limb:nike:${side}:${med}:${mir}:fill`, W, H, ax, ay, 3600, P(false, 0))}; }
export const crBandTex = (mir: boolean) => mk('limb:crband:' + mir, 0.1, 0.09, 0.05, 0.045, 3600, (g) => { rawInk++; if (mir) g.scale(-1, 1); banKapten(g, INK); rawInk--; });
export const crTapeTex = () => mk('limb:crtape', 0.072, 0.056, 0.036, 0.028, 3000, (g) => { rawInk++; plester(g, INK); rawInk--; });
export type PropK = PropTF | HandProp | 'tumbler' | 'piala' | PropNY | PropWL | PropSK | PropRT | PropHB | PropMC | PropBH | PropTX | PropGM | PropBA | PropDT;
export const propTex = (k: PropK): PartTex => isPTF(k) ? mk('prop:tf:' + k, ...PROPTF[k], 3000, (g) => { rawInk++; propTF(g, k, INK); rawInk--; }) : isPDT(k) ? mk('prop:dt:' + k + ':fill', ...PROPDT[k], 3000, (g) => { rawInk++; propDT(g, k, INK); rawInk--; }) : isPBA(k) ? mk((k === 'baCakup' ? 'skin:prop:' : 'prop:ba:') + k + ':fill', ...PROPBA[k], 3000, (g) => { rawInk++; propBA(g, k, INK); rawInk--; }) : isPGM(k) ? mk('prop:gm:' + k, ...PROPGM[k], 3000, (g) => { rawInk++; propGM(g, k, INK); rawInk--; }) : isPMC(k) ? mk('prop:mc:' + k, ...PROPMC[k], k === 'mcBoks' || k === 'mcBoksK' ? 1900 : 2800, (g) => { rawInk++; propMC(g, k, INK); rawInk--; }) : isPTX(k) ? mk('prop:tx:' + k, ...PROPTX[k], 2800, (g) => { rawInk++; propTX(g, k, INK); rawInk--; }) : isPBH(k) ? mk('prop:bh:' + k, ...PROPBH[k], k === 'bhSertif' ? 2200 : 3000, (g) => { rawInk++; propBH(g, k, INK); rawInk--; }) : isPHB(k) ? mk('prop:hb:' + k, ...PROPHB[k], 2800, (g) => { rawInk++; propHB(g, k, INK); rawInk--; }) : isPRT(k) ? mk('prop:rt:' + k, ...PROPRT[k], 2800, (g) => { rawInk++; propRT(g, k, INK); rawInk--; }) : isPSK(k) ? mk('prop:sk:' + k, ...PROPSK[k], k === 'skNampan' || k === 'skNampanK' ? 2000 : 3000, (g) => { rawInk++; propSK(g, k, INK); rawInk--; }) : isWL(k) ? mk((k === 'tunjuk' ? 'skin:prop:' : 'prop:wl:') + k + (k === 'tunjuk' ? ':fill' : ''), ...ukurWL(k), k[0] === 'b' ? 1700 : 3000, (g) => { rawInk++; propWL(g, k, INK); rawInk--; }) : k in PROPNY ? mk('prop:ny:' + k, ...PROPNY[k as PropNY], k === 'wig' ? 1800 : k === 'jersey' || k === 'tas' ? 2300 : 2800, (g) => { rawInk++; propNY(g, k as PropNY, INK); rawInk--; }) : k === 'piala' ? mk('prop:piala', 0.33, 0.52, 0.165, 0.49, 3600, (g) => { rawInk++; pialaDunia(g, INK); rawInk--; }) : k === 'tumbler' ? mk('prop:tumbler', 0.12, 0.2, 0.06, 0.1, 2400, (g) => { rawInk++; tumblerHD(g, INK); rawInk--; }) : mk('prop:' + k, 0.32, 0.46, 0.16, 0.33, 2200, (g) => { rawInk++; propHD(g, k as HandProp, INK); rawInk--; });
export type HandK = HandG;
export function handTex(kind0: HandK, big = false, skin = '#f2d6bd', tint?: string, lc?: string): InkFill { const kind = kind0 === 'palm' || kind0 === 'flat' || kind0 === 'damai' ? 'open' : kind0 === 'grip' || kind0 === 'clasp' || kind0 === 'none' || kind0 === 'petik' || kind0 === 'petik_r1' || kind0 === 'kunci' || kind0 === 'jempol' ? 'fist' : kind0;   // tint: SENTAUR white hands
  const r = big ? 0.048 : tint ? 0.037 : 0.03, col = big ? skin : tint ?? lc ?? LIMB;
  const ps: Prim[] = [];
  if (kind === 'fist') ps.push({c: [0, 0.008, r]});
  if (kind === 'open') ps.push({e: [0, 0.018, r * 1.05, r * 1.3, 0]}, {e: [r * 0.95, 0.0, r * 0.38, r * 0.62, -0.7]});
  if (kind === 'point') ps.push({c: [0, 0.006, r]}, {k: [0, 0.01, 0, r + 0.05, r * 0.5]});
  if (kind === 'thumb') ps.push({c: [0, 0.008, r * 1.05]}, {k: [0, 0, 0, r + 0.035, r * 0.75]});
  return primTex(`${tint ? 'skin:' : ''}hand:${kind}:${big}:${col}`, ps, col, big ? 0.011 : LIMB_INK, [-r * 1.6, -r * 1.4, r * 1.6, r * 1.6 + 0.06]);
}
/** shoe at the ankle; side view points to +x. SHAPE: a wedge - square heel, tapered toe that tips up (was an ellipse) */
export function footTex(view: View, col: string, small = false): InkFill {
  const k = small ? 0.8 : 1;
  const ps: Prim[] = view === 'side'
    ? [{p: [[-0.03 * k, -0.002], [0.025 * k, -0.006], [0.07 * k, 0.004], [0.098 * k, 0.012 * k], [0.09 * k, 0.03 * k], [-0.026 * k, 0.03 * k], [-0.034 * k, 0.02 * k]]}, {t: [0, -0.01, 0, 0.006, 0.025, 0.025]}]
    : [{p: [[-0.024 * k, -0.002], [0.024 * k, -0.002], [0.044 * k, 0.026 * k], [0.03 * k, 0.034 * k], [-0.03 * k, 0.034 * k], [-0.044 * k, 0.026 * k]]}, {t: [0, -0.01, 0, 0.006, 0.025, 0.025]}];
  return primTex(`foot2:${view}:${col}:${k}`, ps, col, LIMB_INK, [-0.08, -0.03, 0.11, 0.05]);
}

// ---------- body (anchor = hips) ----------
function bean(g: G, wt: number, wb: number, top: number, bot: number, bulge = 1.05) {
  const h = bot - top, rt = Math.min(wt / 2, h * 0.36), rb = Math.min(wb / 2, h * 0.2);
  const mx = (Math.max(wt, wb) / 2) * bulge, my = top + h * 0.55;
  g.moveTo(0, top);
  g.bezierCurveTo(wt * 0.36, top, wt / 2, top + rt * 0.3, wt / 2, top + rt);
  g.bezierCurveTo(mx, my - h * 0.15, mx, my + h * 0.12, wb / 2, bot - rb);
  g.bezierCurveTo(wb / 2, bot - rb * 0.2, wb * 0.32, bot, 0, bot);
  g.bezierCurveTo(-wb * 0.32, bot, -wb / 2, bot - rb * 0.2, -wb / 2, bot - rb);
  g.bezierCurveTo(-mx, my + h * 0.12, -mx, my - h * 0.15, -wt / 2, top + rt);
  g.bezierCurveTo(-wt / 2, top + rt * 0.3, -wt * 0.36, top, 0, top);
  g.closePath();
}
export function bodyDims(L: Look, view: View) {
  if (L.lentur) { const wd = (L.wide ?? 1) * 0.84, dr = L.outfit === 'dress'; return view === 'side' ? {wt: 0.285 * wd, wb: 0.315 * wd} : {wt: (dr ? 0.4 : 0.41) * wd, wb: (dr ? 0.42 : 0.416) * wd}; }   // BALI: real shoulders, the arms start at their corners
  if (L.cr) return view === 'side' ? {wt: 0.285, wb: 0.262} : {wt: 0.4, wb: 0.318};   // CR7: athletic V
  const wd = (L.wide ?? 1) * 0.84, dress = L.outfit === 'dress';   // FACES: bodies 16 % narrower -> head ~1.15-1.25x body width
  return view === 'side' ? {wt: 0.27 * wd, wb: (dress ? 0.42 : 0.31) * wd} : {wt: 0.36 * wd, wb: (dress ? 0.52 : 0.41) * wd};
}
/** SHAPE: one silhouette family per outfit (see SHAPE_GUIDE): suit = trapezoid sack with firm shoulders and squared hem corners,
 *  dress = A-line (narrow rounded shoulders, flared sharp-cornered hem), overalls = broad barrel, vest = long capsule, kid = round pod.
 *  Side view: belly bulges forward, back is flatter. Front view: a small per-character lean (asymmetry). */
export function sackFor(who: Who, view: View): Sack {
  const L = LOOKS[who], {wt, wb} = bodyDims(L, view), side = view === 'side', ln = view === 'front' ? SHAPES[who].lean : view === 'back' ? -SHAPES[who].lean : 0.012;
  const fr = side ? 0.1 : 0, bk = side ? 0.07 : 0;
  if (L.cr) return {t: wt / 2, m: wb / 2, my: 0.8, b: wb / 2 * 1.04, us: 0.2, ub: 0.06, hem: 0.006, lean: ln, fr: side ? 0.05 : 0, bk: side ? 0.03 : 0};
  if (L.lentur) return {t: wt / 2, m: wb / 2 * 1.03, my: 0.62, b: wb / 2 * 0.97, us: side ? 0.24 : 0.32, ub: 0.08, hem: 0.006, lean: ln, fr, bk};   // BALI: shoulders that slope from the neck to the sleeve
  switch (L.outfit) {
    case 'flannel':
    case 'tee':
    case 'koko':
    case 'suit': return {t: wt / 2, m: wb / 2 * 1.04, my: 0.6, b: wb / 2 * 0.95, us: 0.2, ub: 0.07, hem: 0.006, lean: ln, fr, bk};
    case 'dress': return {t: wt / 2 * 0.88, m: wb / 2 * 0.98, my: 0.97, b: wb / 2, us: 0.24, ub: 0.03, hem: 0.016, lean: ln, fr: side ? 0.06 : 0, bk: side ? 0.05 : 0};
    case 'flight':
    case 'overalls': return {t: wt / 2 * 1.04, m: wb / 2 * 1.05, my: 0.45, b: wb / 2 * 0.9, us: 0.17, ub: 0.14, hem: 0.004, lean: ln, fr: side ? 0.12 : 0, bk};
    case 'vest': return {t: wt / 2 * 0.98, m: wb / 2 * 1.02, my: 0.58, b: wb / 2 * 0.9, us: 0.26, ub: 0.16, hem: 0.004, lean: ln, fr, bk};
    default: return {t: wt / 2, m: wb / 2 * 1.06, my: 0.55, b: wb / 2 * 0.88, us: 0.32, ub: 0.2, hem: 0.0, lean: ln, fr, bk};
  }
}
/** RONALDO TEBET: a crisp word / number on a body texture (drawn in px space, then scaled to metres) */
function kitText(g: G, t: string, x: number, y: number, h: number, maxW: number, fill: string, edge = 'rgba(20,12,22,.5)') {
  g.save(); g.translate(x, y); g.scale(0.001, 0.001); rawInk++; let fs = h * 1300; const F = '"Archivo Black", Impact, sans-serif'; g.font = `${fs}px ${F}`;
  const w = g.measureText(t).width; if (w > maxW * 1000) { fs *= (maxW * 1000) / w; g.font = `${fs}px ${F}`; }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = Math.max(4, fs * 0.09); g.strokeStyle = edge; g.strokeText(t, 0, fs * 0.04); g.fillStyle = fill; g.fillText(t, 0, fs * 0.04); rawInk--; g.restore();
}
// FERRARI (2026-12-17): generic team marks for the team shirt / race suit (no real logo): a yellow shield with a green-white-red band and a
// black star, and small text drawn at 1000x (canvas units are metres, so tiny font sizes are scaled up)
function teamStar(g: G, x: number, y: number, r: number, col: string) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; g.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a)); } g.closePath(); g.fillStyle = col; g.fill(); }
function teamShield(g: G, x: number, y: number, s: number, col: string) {
  const S = () => { g.moveTo(x - 0.03 * s, y - 0.036 * s); g.lineTo(x + 0.03 * s, y - 0.036 * s); g.lineTo(x + 0.03 * s, y + 0.01 * s); g.quadraticCurveTo(x + 0.028 * s, y + 0.032 * s, x, y + 0.046 * s); g.quadraticCurveTo(x - 0.028 * s, y + 0.032 * s, x - 0.03 * s, y + 0.01 * s); g.closePath(); };
  g.beginPath(); S(); g.fillStyle = col; g.fill();
  g.save(); g.beginPath(); S(); g.clip(); ([['#1f9a4a', 0], ['#ffffff', 1], ['#e2312b', 2]] as [string, number][]).forEach(([c, i]) => { g.fillStyle = c; g.fillRect(x - 0.03 * s + i * 0.02 * s, y - 0.036 * s, 0.02 * s, 0.012 * s); }); g.restore();
  teamStar(g, x, y + 0.006 * s, 0.015 * s, '#16141a'); g.beginPath(); S(); g.lineWidth = 0.0045; g.strokeStyle = INK; g.stroke();
}
function teamText(g: G, txt: string, x: number, y: number, h: number, col: string, ink?: string, mx = 1) {
  g.save(); g.translate(x, y); g.scale(0.001 * mx, 0.001); g.font = `${Math.round(h * 1000)}px "Archivo Black", Impact, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (ink) { g.lineWidth = h * 220; g.strokeStyle = ink; g.lineJoin = 'round'; g.strokeText(txt, 0, 0); } g.fillStyle = col; g.fillText(txt, 0, 0); g.restore();
}
/** mir: MESSI v2 - the rig mirrors the whole body when dir = -1, so a shirt NUMBER is painted pre-mirrored to read right (only for L.num) */
/** PEMAIN NYAMAR: the shorts band over a bare chest (tinted like the legs; the chest itself is lit like the face) */
export function pinggangTex(who: Who, view: View, mir = false): PartTex { const L = LOOKS[who], {wt, wb} = bodyDims(L, view), top = -SK.TOP, bot = SK.BOT, W = Math.max(wt, wb) * 1.3 + 0.1, pts = sackPts(top, bot, sackFor(who, view));
  return mk(`body:pgg:${who}:${view}${mir ? ':m' : ''}`, W, SK.TOP + SK.BOT + 0.1, W / 2, SK.TOP + 0.04, 1900, (g) => { g.save(); g.beginPath(); poly(g, pts); g.clip(); rawInk++; pinggangNY(g, {top, bot, wt, wb, view, main: L.main, second: L.second, accent: L.accent, pants: L.pants ?? L.main, seed: 3, INK, num: L.num, mir}); rawInk--; g.restore(); g.save(); g.beginPath(); g.rect(-W, bot - 0.092, 2 * W, 0.4); g.clip(); g.beginPath(); poly(g, pts); inkS(g); g.restore(); }); }
/** PEMAIN NYAMAR: things stuck on a face: the fake moustache, two fake moles, the whistle in the mouth, a card on the forehead, a beard of waiting */
export const tempelTex = (k: 'kumis' | 'lalat1' | 'lalat2' | 'peluit' | 'kartu' | 'janggut' | 'pin'): PartTex => { const [w, h, ax, ay, ppm] = {kumis: [0.27, 0.12, 0.135, 0.06, 3200], lalat1: [0.08, 0.09, 0.034, 0.032, 3600], lalat2: [0.06, 0.06, 0.03, 0.03, 3600], peluit: [0.13, 0.09, 0.028, 0.034, 3200], kartu: [0.17, 0.22, 0.085, 0.11, 2600], janggut: [0.52, 1.24, 0.26, 0.05, 1300], pin: [0.14, 0.13, 0.07, 0.03, 3200]}[k]; return mk('acc:ny:' + k, w, h, ax, ay, ppm, (g) => { rawInk++; if (k === 'pin') pinGM(g, INK); else if (k === 'kumis') kumisNY(g, INK); else if (k === 'lalat1') lalatNY(g, 1, INK); else if (k === 'lalat2') lalatNY(g, 2, INK); else if (k === 'peluit') peluitNY(g, INK, '#ffb01e'); else if (k === 'kartu') kartuNY(g, INK, 0, 0, 0.104, 0.15); else janggutPanjangNY(g, INK); rawInk--; }); };
/** bodies whose painter flips only the letters in the side view (mir): numbers stay readable when the person faces left */
export const HURUF = (k?: string) => k === 'blKru' || k === 'nyj' || k === 'wl' || k === 'por' || isRT(k) || isHB(k) || isMC(k) || isBH(k) || isTX(k) || isGM(k) || isBL(k) || isTF(k) || isDT(k);
export function bodyTex(who: Who, view: View, mir = false, nb = false): PartTex {   // nb (SENTAUR): no trouser band, the 3D legs are drawn by the set
  const L = nb ? {...LOOKS[who], pants: LOOKS[who].main} : LOOKS[who], {wt, wb} = bodyDims(L, view), top = -SK.TOP, bot = SK.BOT, W = Math.max(wt, wb) * 1.3 + (L.jubah ? 0.34 : 0.1);
  const pts = sackPts(top, bot, sackFor(who, view));
  return mk(L.hdBody === 'nyd' ? `skin:body:${who}:${view}${mir ? ':m' : ''}:fill` : `body:${who}:${view}${mir ? ':m' : ''}${nb ? ':nb' : ''}`, W, SK.TOP + SK.BOT + (L.jubah ? 0.24 : 0.1), W / 2, SK.TOP + 0.04, L.hd ? 1900 : 900, (g) => {
    const P = () => poly(g, pts);
    if (L.jubah && view !== 'back') { rawInk++; jubahSK(g, top, bot, wt, wb, view, L.jubah, INK); rawInk--; }   // SEKUT
    inkUnder(g, P);
    const side = view === 'side', back = view === 'back', fx = side ? 1 : 0; // fx: details shift to the front edge in side view
    g.beginPath(); P(); g.fillStyle = L.main; g.fill();
    g.save(); g.beginPath(); P(); g.clip();
    if (L.stripes) { g.fillStyle = L.stripes; for (let y = top + 0.035; y < bot; y += 0.052) g.fillRect(-0.5, y, 1, 0.02); }   // KEBET: faded horizontal stripes
    const thin = 0.0075;
    const lineP = (pts: [number, number][], w = thin, col = INK) => { g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
    const band = (y0: number, y1: number, col: string) => { g.fillStyle = col; g.fillRect(-0.5, y0, 1, y1 - y0); lineP([[-0.5, y0], [0.5, y0]]); };
    if (L.hdBody) { rawInk++; const o = {top, bot, wt, wb, view, main: L.main, second: L.second, accent: L.accent, pants: L.pants ?? L.main, seed: who.charCodeAt(who.length - 1) + who.length, INK, num: L.num, mir};   // GRIND BOYS
      const q = {...o, spons: L.spons, syal: L.syal, nama: L.nama}; if (isTF(L.hdBody)) tubuhTF(g, L.hdBody, q); else if (isDT(L.hdBody)) tubuhDT(g, L.hdBody, o); else if (isBL(L.hdBody)) tubuhBL(g, L.hdBody, o); else if (isGM(L.hdBody)) tubuhGM(g, L.hdBody, o); else if (isMC(L.hdBody)) tubuhMC(g, L.hdBody, o); else if (isTX(L.hdBody)) tubuhTX(g, L.hdBody, o); else if (isBH(L.hdBody)) tubuhBH(g, L.hdBody, o); else if (isHB(L.hdBody)) tubuhHB(g, L.hdBody, o); else if (isRT(L.hdBody)) tubuhRT(g, L.hdBody, q); else if (isSK(L.hdBody)) tubuhSK(g, L.hdBody, o); else if (isBP(L.hdBody)) tubuhBP(g, L.hdBody, o); else if (L.hdBody === 'wl') jerseyWL(g, {...o, jsy: L.jsy!, mikro: L.mikro}); else if (L.hdBody === 'nyj') jerseyNY(g, q); else if (L.hdBody === 'nyd') dadaNY(g, q); else if (L.hdBody === 'nyp') pantaiNY(g, q); else if (L.hdBody === 'nyw') wasitNY(g, q); else if (L.hdBody === 'nyf') fansNY(g, q); else
      if (L.hdBody === 'jas') jasHD(g, o); else if (L.hdBody === 'zip') zipHD(g, o); else if (L.hdBody === 'por') porHD(g, q); else if (L.hdBody === 'bola') kitHD(g, o); else dasterHD(g, o); rawInk--;
    } else if (L.kit) {
      // MESSI (2026-12-20): generic football kits (no maker, federation or tournament marks). arg = white shirt (second) with three
      // sky-blue vertical stripes (main), navy collar + number (accent), three small gold stars over a plain sky-blue / white shield;
      // egy = red shirt (main) with a darker angular pattern, black collar (accent), white number, a round generic tricolour crest;
      // gk = keeper shirt (main) with darker shoulder panels (second); ref = referee shirt (main) with a dark polo collar + a chest
      // pocket and a small gold badge. Shorts = a band at the hem (pants). L.num = shirt number (big on the back, smaller on the front).
      const yw = bot - 0.078, cx = side ? 0.085 : 0, k = L.kit;
      if (k === 'arg') {
        g.fillStyle = L.second; g.fillRect(-0.5, top - 0.1, 1, yw - top + 0.1);
        const sw = side ? 0.058 : 0.07;
        for (const x of (side ? [cx - 0.12, cx + 0.02] : [-0.15, 0, 0.15])) { g.fillStyle = L.main; g.fillRect(x - sw / 2, top - 0.1, sw, yw - top + 0.1);
          lineP([[x - sw / 2, top], [x - sw / 2, yw]], 0.003, 'rgba(40,70,110,.18)'); }
      } else if (k === 'egy') {
        for (const row of [0.07, 0.2, 0.33]) for (let i = -4; i <= 4; i++) { const x = i * 0.075 + (row === 0.2 ? 0.037 : 0);
          lineP([[x - 0.05, top + row + 0.08], [x, top + row], [x + 0.05, top + row + 0.08]], 0.007, 'rgba(96,12,18,.32)'); }
      } else if (k === 'gk') {
        g.fillStyle = L.second; g.fillRect(-0.5, top - 0.1, 1, 0.16); lineP([[-0.5, top + 0.06], [0.5, top + 0.06]], 0.004, 'rgba(0,0,0,.25)');
      } else if (k === 'ref' && !back) {
        g.beginPath(); g.rect(cx + (side ? -0.01 : -0.15), top + 0.13, 0.07, 0.075); g.lineWidth = 0.004; g.strokeStyle = 'rgba(0,0,0,.55)'; g.stroke();
        g.beginPath(); g.arc(cx + (side ? 0.02 : 0.11), top + 0.15, 0.016, 0, 7); fillInk(g, L.accent, 0.003);
      }
      band(yw, bot + 0.1, L.pants!);
      lineP([[-0.5, yw + 0.012], [0.5, yw + 0.012]], 0.004, 'rgba(0,0,0,.18)');
      // collar: a crew neck in the accent colour (ref: two polo flaps)
      if (k === 'ref' && !back) {
        const flap = (s: number) => { g.beginPath(); g.moveTo(cx + s * 0.006, top + 0.004); g.lineTo(cx + s * 0.09, top - 0.008); g.lineTo(cx + s * 0.04, top + 0.08); g.closePath(); fillInk(g, L.second, 0.005); };
        flap(1); if (!side) flap(-1);
      } else {
        const rx = back ? 0.07 : side ? 0.042 : 0.066, ry = back ? 0.022 : 0.036;
        g.beginPath(); g.ellipse(cx, top + 0.004, rx, ry, 0, 0, Math.PI); g.lineWidth = 0.016; g.strokeStyle = L.accent; g.stroke();
        if (k === 'arg') { g.beginPath(); g.ellipse(cx, top + 0.004, rx, ry, 0, 0, Math.PI); g.lineWidth = 0.004; g.strokeStyle = L.main; g.stroke(); }
      }
      // crest on the wearer's left chest (screen right in front view)
      if (!back && k !== 'ref') {
        const bx = side ? cx + 0.03 : 0.108, by = top + 0.13;
        if (k === 'arg') {
          for (const dx of [-0.018, 0, 0.018]) teamStar(g, bx + dx, by - 0.044 - (dx === 0 ? 0.006 : 0), 0.0085, '#d8b24a');
          g.beginPath(); g.moveTo(bx - 0.022, by - 0.026); g.lineTo(bx + 0.022, by - 0.026); g.lineTo(bx + 0.022, by + 0.006); g.quadraticCurveTo(bx + 0.02, by + 0.024, bx, by + 0.032); g.quadraticCurveTo(bx - 0.02, by + 0.024, bx - 0.022, by + 0.006); g.closePath();
          g.fillStyle = '#f5f5f1'; g.fill(); g.save(); g.clip(); g.fillStyle = L.main; g.fillRect(bx - 0.03, by - 0.026, 0.06, 0.011); g.fillRect(bx - 0.03, by + 0.004, 0.06, 0.04); g.restore();
          g.lineWidth = 0.0035; g.strokeStyle = '#b8932e'; g.stroke();
        } else if (k === 'egy') {
          g.beginPath(); g.arc(bx, by, 0.028, 0, 7); g.fillStyle = '#f4f2ec'; g.fill();
          g.save(); g.clip(); g.fillStyle = '#c22a2e'; g.fillRect(bx - 0.03, by - 0.012, 0.06, 0.008); g.fillStyle = '#17151a'; g.fillRect(bx - 0.03, by + 0.004, 0.06, 0.008); g.restore();
          g.beginPath(); g.arc(bx, by, 0.028, 0, 7); g.lineWidth = 0.004; g.strokeStyle = '#17151a'; g.stroke();
        } else if (k === 'gk') { g.beginPath(); g.arc(bx, by, 0.022, 0, 7); fillInk(g, '#f4f2ec', 0.003); }
      }
      if (L.num) {
        const nc = k === 'arg' ? L.accent : '#f4f2ec', ni = k === 'arg' ? '#d9e8f4' : undefined;
        if (back) teamText(g, L.num, 0, top + 0.2, 0.13, nc, ni, mir ? -1 : 1);
        else teamText(g, L.num, side ? cx + 0.02 : 0, top + 0.31, side ? 0.06 : 0.078, nc, ni, mir ? -1 : 1);
      }
    } else if (L.race) {
      // FERRARI (2026-12-17): drivers' one-piece race suit - white upper body (second) with a curved edge, red lower body (main), red collar
      // band, a zip, generic patches (shield, blue tab, white strips) and the car number on the right hip
      const cx = side ? 0.085 : 0, edge = (x: number) => top + 0.19 + (back ? 0 : 0.06 * Math.max(0, 1 - Math.abs(x - cx) / 0.3));
      g.beginPath(); g.moveTo(-0.5, top - 0.1); g.lineTo(0.5, top - 0.1); for (let x = 0.5; x >= -0.5; x -= 0.05) g.lineTo(x, edge(x)); g.closePath(); g.fillStyle = L.second; g.fill();
      g.beginPath(); for (let x = -0.5; x <= 0.5; x += 0.05) g.lineTo(x, edge(x)); g.lineWidth = thin; g.strokeStyle = INK; g.stroke();
      band(bot - 0.12, bot - 0.095, L.second);
      if (back) { g.beginPath(); g.ellipse(0, top + 0.012, 0.08, 0.034, 0, 0, Math.PI); g.lineWidth = 0.02; g.strokeStyle = L.main; g.stroke(); teamText(g, L.race, 0, top + 0.3, 0.07, '#fbf8f0', INK); }
      else {
        g.beginPath(); g.ellipse(cx, top + 0.006, side ? 0.05 : 0.08, side ? 0.032 : 0.038, 0, 0, Math.PI); g.lineWidth = 0.026; g.strokeStyle = INK; g.stroke(); g.lineWidth = 0.018; g.strokeStyle = L.main; g.stroke();
        lineP([[cx, top + 0.035], [cx, bot - 0.12]], 0.0045, 'rgba(36,23,38,.4)');
        if (side) teamShield(g, cx + 0.03, top + 0.13, 1, L.accent);
        else {
          teamShield(g, 0.115, top + 0.13, 1, L.accent);
          g.beginPath(); g.rect(-0.16, top + 0.1, 0.085, 0.04); fillInk(g, '#1f5fd0', 0.004); lineP([[-0.145, top + 0.12], [-0.09, top + 0.12]], 0.006, '#ffffff');
          g.beginPath(); g.rect(-0.07, top + 0.29, 0.14, 0.036); fillInk(g, '#fbf8f0', 0.004); teamText(g, 'SEKUT', 0, top + 0.308, 0.026, L.main);
        }
        teamText(g, L.race, side ? cx + 0.02 : 0.12, top + 0.4, 0.06, '#fbf8f0', INK);
      }
    } else if (L.team) {
      // FERRARI (2026-12-17): short-sleeve team shirt (main) - pointed polo collar with a white tip line, a short placket, generic patches
      // (white patch with a blue dot on the wearer's right, the shield on the wearer's left, a white SEKUT strip low on the chest); dark trousers
      const yw = bot - 0.085;
      band(yw, bot + 0.1, L.pants!); g.fillStyle = '#16151b'; g.fillRect(-0.5, yw, 1, 0.018);
      if (!side && !back) { g.fillStyle = '#c8ccd6'; g.fillRect(-0.024, yw + 0.002, 0.048, 0.014); }
      if (back) { g.beginPath(); g.ellipse(0, top + 0.012, 0.085, 0.04, 0, 0, Math.PI); fillInk(g, L.main, 0.006); g.fillStyle = L.second; g.fillRect(-0.5, top + 0.1, 1, 0.02); teamText(g, 'SEKUT', 0, top + 0.2, 0.045, L.second, INK); }
      else {
        const cx = side ? 0.085 : 0;
        g.fillStyle = L.second; g.fillRect(-0.5, top + 0.07, 0.06, 0.012); g.fillRect(0.44, top + 0.07, 0.06, 0.012);
        g.beginPath(); g.rect(cx - 0.018, top + 0.03, 0.036, 0.13); fillInk(g, L.main, 0.0045);
        for (const y of [top + 0.07, top + 0.125]) { g.beginPath(); g.arc(cx, y, 0.0075, 0, 7); fillInk(g, '#f4f4f4', 0.003); }
        const flap = (s: number) => { g.beginPath(); g.moveTo(cx + s * 0.006, top + 0.004); g.lineTo(cx + s * 0.095, top - 0.008); g.lineTo(cx + s * 0.04, top + 0.085); g.closePath(); fillInk(g, L.main, 0.006);
          lineP([[cx + s * 0.022, top + 0.012], [cx + s * 0.08, top + 0.002], [cx + s * 0.042, top + 0.066]], 0.004, L.second); };
        flap(1); if (!side) flap(-1);
        if (side) teamShield(g, cx + 0.035, top + 0.2, 1.05, L.accent);
        else {
          teamShield(g, 0.12, top + 0.2, 1.05, L.accent);
          g.beginPath(); g.rect(-0.17, top + 0.17, 0.1, 0.052); fillInk(g, '#fbf8f0', 0.004);
          g.beginPath(); g.arc(-0.145, top + 0.196, 0.016, 0, 7); g.fillStyle = '#1f5fd0'; g.fill();
          lineP([[-0.122, top + 0.188], [-0.082, top + 0.188]], 0.006, '#1f2a44'); lineP([[-0.122, top + 0.204], [-0.094, top + 0.204]], 0.005, '#1f2a44');
          g.beginPath(); g.rect(-0.105, top + 0.29, 0.21, 0.05); fillInk(g, '#fbf8f0', 0.004); teamText(g, 'SEKUT', 0, top + 0.316, 0.034, L.main);
        }
      }
    } else if (L.work) {
      // KONTER (2026-12-15): Iwan BI's short-sleeve work shirt (main) - pointed collar with contrast stitching (accent), a button placket,
      // two flap chest pockets with dashed contrast stitching, a small lightning-bolt pin (second); dark jeans (pants), black belt + steel buckle
      const yw = bot - 0.085;
      band(yw, bot + 0.1, L.pants!); g.fillStyle = '#16151b'; g.fillRect(-0.5, yw, 1, 0.02);
      if (!side && !back) { g.fillStyle = '#c8ccd6'; g.fillRect(-0.026, yw + 0.002, 0.052, 0.016); }
      lineP([[-0.5, yw + 0.045], [0.5, yw + 0.045]], 0.004, 'rgba(255,255,255,.18)');
      if (back) { lineP([[-0.5, top + 0.09], [0.5, top + 0.09]], 0.005, 'rgba(255,255,255,.22)'); g.beginPath(); g.ellipse(0, top + 0.012, 0.085, 0.04, 0, 0, Math.PI); fillInk(g, L.main, 0.006); }
      else {
        const cx = side ? 0.085 : 0;
        lineP([[cx + 0.016, top + 0.05], [cx + 0.016, yw]], 0.0045, 'rgba(255,255,255,.25)');
        lineP([[cx, top + 0.05], [cx, yw]], 0.005, 'rgba(10,8,14,.7)');
        for (let y = top + 0.1; y < yw - 0.03; y += 0.075) { g.beginPath(); g.arc(cx + 0.008, y, 0.0075, 0, 7); fillInk(g, '#d8dce4', 0.0035); }
        const flap = (s: number) => { g.beginPath(); g.moveTo(cx + s * 0.004, top + 0.004); g.lineTo(cx + s * 0.092, top - 0.006); g.lineTo(cx + s * 0.034, top + 0.09); g.closePath(); fillInk(g, L.main, 0.006);
          lineP([[cx + s * 0.016, top + 0.012], [cx + s * 0.074, top + 0.004], [cx + s * 0.034, top + 0.07]], 0.003, L.accent); };
        flap(1); if (!side) flap(-1);
        const pocket = (x: number) => { const py = top + 0.15;
          g.beginPath(); g.rect(x - 0.04, py, 0.08, 0.085); g.lineWidth = 0.005; g.strokeStyle = 'rgba(10,8,14,.8)'; g.stroke();
          g.beginPath(); g.rect(x - 0.033, py + 0.007, 0.066, 0.071); g.setLineDash([0.008, 0.006]); g.lineWidth = 0.003; g.strokeStyle = L.accent; g.stroke(); g.setLineDash([]);
          g.beginPath(); g.moveTo(x - 0.043, py); g.lineTo(x + 0.043, py); g.lineTo(x + 0.043, py + 0.022); g.lineTo(x, py + 0.033); g.lineTo(x - 0.043, py + 0.022); g.closePath(); fillInk(g, L.main, 0.005);
          lineP([[x - 0.036, py + 0.006], [x + 0.036, py + 0.006]], 0.0028, L.accent);
          g.beginPath(); g.arc(x, py + 0.022, 0.006, 0, 7); fillInk(g, '#d8dce4', 0.003); };
        if (side) pocket(0.02); else { pocket(-0.115); pocket(0.115); }
        if (!side) { const bx = 0.115, by = top + 0.108;   // lightning-bolt pin above the right-hand pocket
          g.beginPath(); g.moveTo(bx + 0.008, by - 0.03); g.lineTo(bx - 0.016, by + 0.004); g.lineTo(bx + 0.0, by + 0.004); g.lineTo(bx - 0.008, by + 0.032); g.lineTo(bx + 0.018, by - 0.006); g.lineTo(bx + 0.002, by - 0.006); g.closePath(); fillInk(g, L.second, 0.004); }
      }
    } else if (L.sma) {
      // ROBOT (2026-12-14): Indonesian SMA uniform - white short-sleeve shirt (main) with a pointed collar, a button placket, a chest pocket
      // with a round OSIS-style badge (wearer's left = screen right) and a black name tag (wearer's right); grey trousers + black belt
      // (suit cut) or a grey pleated skirt from the waist (dress cut)
      const dress = L.outfit === 'dress', yw = dress ? top + (bot - top) * 0.5 : bot - 0.085;
      if (dress) { g.fillStyle = L.pants!; g.fillRect(-0.5, yw, 1, bot + 0.1 - yw); lineP([[-0.5, yw], [0.5, yw]]);
        for (const x of [-0.16, -0.08, 0, 0.08, 0.16]) lineP([[x * 0.9, yw + 0.02], [x * 1.15, bot]], 0.004, 'rgba(36,23,38,.35)'); }
      else { band(yw, bot + 0.1, L.pants!); g.fillStyle = '#1e1c24'; g.fillRect(-0.5, yw, 1, 0.018); if (!side && !back) { g.fillStyle = '#c8ccd6'; g.fillRect(-0.022, yw + 0.002, 0.044, 0.014); } }
      if (back) { g.beginPath(); g.ellipse(0, top + 0.012, 0.085, 0.04, 0, 0, Math.PI); fillInk(g, '#ffffff', 0.006); }
      else {
        const cx = side ? 0.085 : 0;
        lineP([[cx, top + 0.05], [cx, yw]], 0.0045, 'rgba(36,23,38,.55)');
        for (let y = top + 0.1; y < yw - 0.03; y += 0.075) { g.beginPath(); g.arc(cx + 0.012, y, 0.0075, 0, 7); fillInk(g, '#ffffff', 0.0035); }
        const flap = (s: number) => { g.beginPath(); g.moveTo(cx + s * 0.004, top + 0.004); g.lineTo(cx + s * 0.088, top - 0.004); g.lineTo(cx + s * 0.03, top + 0.085); g.closePath(); fillInk(g, '#ffffff', 0.006); };
        flap(1); if (!side) flap(-1);
        const px = side ? 0.04 : 0.105, py = top + 0.15;
        if (!side || !dress) {
          g.beginPath(); g.rect(px - 0.036, py, 0.072, 0.075); g.lineWidth = 0.005; g.strokeStyle = 'rgba(36,23,38,.75)'; g.stroke();
          lineP([[px - 0.036, py + 0.02], [px + 0.036, py + 0.02]], 0.004, 'rgba(36,23,38,.6)');
        }
        g.beginPath(); g.arc(px, py + 0.047, 0.019, 0, 7); fillInk(g, '#f2b234', 0.004); g.beginPath(); g.arc(px, py + 0.047, 0.009, 0, 7); g.fillStyle = '#7a3a1e'; g.fill();
        if (!side) { g.beginPath(); g.rect(-0.145, py + 0.012, 0.075, 0.024); g.fillStyle = '#1e1c24'; g.fill(); lineP([[-0.135, py + 0.024], [-0.08, py + 0.024]], 0.004, '#f4f4f4'); }
      }
    } else if (L.outfit === 'suit') {
    if (L.pin && L.outfit === 'suit') { g.strokeStyle = L.pin; g.lineWidth = 0.0035; for (let x = -0.33; x <= 0.33; x += 0.03) { g.beginPath(); g.moveTo(x, top); g.lineTo(x, bot); g.stroke(); } }   // R-moveon pinstripe
      band(bot - 0.085, bot + 0.1, L.pants!);
      if (!side && !back) lineP([[0, bot - 0.08], [0, bot]], 0.005, 'rgba(36,23,38,.5)');
      if (L.apron) { // grocer's apron over the suit
        if (back) { lineP([[-0.3, -0.2], [0.3, -0.2]], 0.02, '#efe4cc'); lineP([[-0.04, -0.2], [-0.07, -0.12]], 0.014, '#efe4cc'); lineP([[0.04, -0.2], [0.07, -0.12]], 0.014, '#efe4cc'); }
        else {
          g.beginPath(); if (side) { g.moveTo(-0.02, -0.22); g.lineTo(0.3, -0.22); g.lineTo(0.3, bot + 0.02); g.lineTo(0.0, bot + 0.02); g.closePath(); }
          else { g.moveTo(-0.15, -0.22); g.lineTo(0.15, -0.22); g.lineTo(0.17, bot - 0.005); g.quadraticCurveTo(0, bot + 0.01, -0.17, bot - 0.005); g.closePath(); }
          g.fillStyle = '#efe4cc'; g.fill(); g.lineWidth = thin; g.strokeStyle = INK; g.stroke();
          lineP([[-0.3, -0.225], [0.3, -0.225]], 0.014, '#efe4cc'); lineP([[-0.3, -0.232], [0.3, -0.232]], 0.004); lineP([[-0.3, -0.216], [0.3, -0.216]], 0.004);
          if (!side) { g.beginPath(); g.rect(-0.07, -0.15, 0.14, 0.07); g.lineWidth = 0.005; g.strokeStyle = 'rgba(36,23,38,.6)'; g.stroke(); }
        }
      }
      if (back) { lineP([[0, top + 0.06], [0, bot - 0.09]], 0.005, 'rgba(36,23,38,.45)'); g.beginPath(); g.ellipse(0, top + 0.01, 0.07, 0.035, 0, 0, Math.PI); g.fillStyle = L.second; g.fill(); }
      else {
        const cx = fx * 0.085, vw = side ? 0.04 : 0.078;
        g.beginPath(); g.moveTo(cx - vw, top + 0.015); g.lineTo(cx + (side ? 0.01 : 0), top + 0.2); g.lineTo(cx + vw + (side ? 0.06 : 0), top + 0.015); g.closePath(); fillInk(g, L.second, thin);
        // tie
        const tx = cx + (side ? 0.035 : 0);
        if (L.noTie) {   // RONALDO TEBET: a fine weave, a deep open white shirt, lighter lapels with a notch, the placket, small buttons, two crisp collar wings
          rawInk++; g.lineWidth = 0.0025; g.strokeStyle = 'rgba(255,255,255,.07)'; for (let x = -0.9; x < 0.6; x += 0.016) { g.beginPath(); g.moveTo(x, bot - 0.09); g.lineTo(x + 0.6, bot - 0.69); g.stroke(); } rawInk--;
          const w2 = side ? 0.06 : 0.108, w3 = side ? 0.13 : 0.108; g.beginPath(); g.moveTo(tx - w2, top - 0.02); g.lineTo(tx, top + 0.31); g.lineTo(tx + w3, top - 0.02); g.closePath(); fillInk(g, L.second, thin);
          for (const s of side ? [-1] : [-1, 1]) { g.beginPath(); g.moveTo(tx + s * 0.088, top - 0.02); g.lineTo(tx + s * 0.165, top - 0.01); g.lineTo(tx + s * 0.155, top + 0.105); g.lineTo(tx + s * 0.118, top + 0.118); g.lineTo(tx + s * 0.14, top + 0.15); g.lineTo(tx + s * 0.004, top + 0.325); g.closePath(); fillInk(g, L.btn ?? L.main, 0.006); }
          lineP([[tx, top + 0.06], [tx, top + 0.29]], 0.0045, 'rgba(36,23,38,.45)'); for (const y of [top + 0.13, top + 0.19]) { g.beginPath(); g.arc(tx + 0.008, y, 0.006, 0, 7); fillInk(g, '#ffffff', 0.003); }
          for (const s of side ? [1] : [-1, 1]) { g.beginPath(); g.moveTo(tx, top + 0.052); g.lineTo(tx + s * 0.03, top + 0.006); g.lineTo(tx + s * 0.07, top + 0.03); g.lineTo(tx + s * 0.036, top + 0.088); g.closePath(); fillInk(g, L.second, 0.005); }
        } else {
        g.beginPath(); g.moveTo(tx - 0.02, top + 0.035); g.lineTo(tx + 0.02, top + 0.035); g.lineTo(tx + 0.013, top + 0.062); g.lineTo(tx - 0.013, top + 0.062); g.closePath(); fillInk(g, L.accent, 0.006);
        g.beginPath(); g.moveTo(tx - 0.013, top + 0.062); g.lineTo(tx - 0.027, top + 0.19); g.lineTo(tx, top + 0.225); g.lineTo(tx + 0.027, top + 0.19); g.lineTo(tx + 0.013, top + 0.062); g.closePath(); fillInk(g, L.accent, 0.006);
        lineP([[tx - 0.018, top + 0.12], [tx + 0.022, top + 0.1]], 0.006, 'rgba(255,255,255,.35)'); }
        // lapels + opening + buttons
        if (!L.noTie) lineP([[cx - vw, top + 0.015], [cx - 0.02, top + 0.22]], thin); if (!side && !L.noTie) lineP([[cx + vw, top + 0.015], [cx + 0.02, top + 0.22]], thin);
        if (!side) { lineP([[0, top + 0.21], [0, L.apron ? -0.22 : bot - 0.085]], 0.005, 'rgba(36,23,38,.55)'); for (const y of [top + 0.27, top + 0.36]) { g.beginPath(); g.arc(0.012, y, 0.011, 0, 7); fillInk(g, L.btn ?? '#d9c9a8', 0.004); } }
        else for (const y of [top + 0.27, top + 0.36]) { g.beginPath(); g.arc(0.115, y, 0.01, 0, 7); fillInk(g, L.btn ?? '#d9c9a8', 0.004); }
        if (!side) { g.beginPath(); g.moveTo(-0.13, top + 0.16); g.lineTo(-0.095, top + 0.13); g.lineTo(-0.08, top + 0.16); g.closePath(); fillInk(g, L.pocket ?? '#f4ead6', 0.004); lineP([[-0.14, top + 0.163], [-0.07, top + 0.163]], 0.005); }
        if (L.sash && !back) {   // RONALDO TEBET: a campaign sash across the chest
          g.beginPath(); g.moveTo(-0.3, top + 0.0); g.lineTo(-0.16, top - 0.02); g.lineTo(0.26, bot - 0.14); g.lineTo(0.2, bot - 0.04); g.closePath(); fillInk(g, L.sash[0], 0.006);
          g.beginPath(); g.moveTo(-0.262, top + 0.0); g.lineTo(0.215, bot - 0.075); g.moveTo(-0.185, top - 0.005); g.lineTo(0.245, bot - 0.115); g.lineWidth = 0.007; g.strokeStyle = L.sash[1]; g.stroke(); }
      }
    } else if (L.outfit === 'vest') {
      // cream shirt, mustard sweater vest, bow tie, trousers
      g.fillStyle = L.second; g.fillRect(-0.5, top - 0.1, 1, 0.8);
      band(-0.075, bot + 0.1, L.pants!);
      g.beginPath();
      if (back) { g.rect(-0.5, top + 0.06, 1, -0.075 - top - 0.06); }
      else if (side) { g.moveTo(-0.5, top + 0.06); g.lineTo(0.06, top + 0.05); g.lineTo(0.13, top + 0.2); g.lineTo(0.5, top + 0.2); g.lineTo(0.5, -0.075); g.lineTo(-0.5, -0.075); g.closePath(); }
      else { g.moveTo(-0.5, top + 0.06); g.lineTo(-0.07, top + 0.04); g.lineTo(0, top + 0.21); g.lineTo(0.07, top + 0.04); g.lineTo(0.5, top + 0.06); g.lineTo(0.5, -0.07); g.lineTo(0.05, -0.07); g.lineTo(0, -0.04); g.lineTo(-0.05, -0.07); g.lineTo(-0.5, -0.07); g.closePath(); }
      g.fillStyle = L.main; g.fill(); g.lineWidth = thin; g.strokeStyle = INK; g.stroke();
      // knit ribbing
      g.save(); g.clip(); for (let x = -0.3; x < 0.3; x += 0.022) lineP([[x, top], [x, 0]], 0.003, 'rgba(36,23,38,.12)'); g.restore();
      if (!back) {
        const bx = side ? 0.115 : 0;
        if (!side) for (const y of [top + 0.26, top + 0.33, top + 0.4]) { g.beginPath(); g.arc(0, y, 0.009, 0, 7); fillInk(g, '#f4ead6', 0.004); }
        g.beginPath(); g.moveTo(bx, top + 0.045); g.lineTo(bx - 0.05, top + 0.02); g.lineTo(bx - 0.05, top + 0.075); g.closePath(); fillInk(g, L.accent, 0.006);
        g.beginPath(); g.moveTo(bx, top + 0.045); g.lineTo(bx + 0.05, top + 0.02); g.lineTo(bx + 0.05, top + 0.075); g.closePath(); fillInk(g, L.accent, 0.006);
        g.beginPath(); g.arc(bx, top + 0.047, 0.013, 0, 7); fillInk(g, L.accent, 0.005);
      }
      lineP([[-0.5, -0.06], [0.5, -0.06]], 0.016, '#5a3a24'); g.fillStyle = '#e8c060'; if (!back) g.fillRect((side ? 0.1 : 0) - 0.014, -0.069, 0.028, 0.018);
    } else if (L.outfit === 'overalls') {
      // collar of the work shirt
      if (!back) { g.beginPath(); const cx = side ? 0.09 : 0; g.moveTo(cx - 0.08, top + 0.01); g.lineTo(cx - 0.01, top + 0.07); g.lineTo(cx - 0.05, top + 0.09); g.closePath(); fillInk(g, '#f6eedc', 0.006);
        g.beginPath(); g.moveTo(cx + 0.08, top + 0.01); g.lineTo(cx + 0.01, top + 0.07); g.lineTo(cx + 0.05, top + 0.09); g.closePath(); fillInk(g, '#f6eedc', 0.006);
        for (const y of [top + 0.1, top + 0.15]) { g.beginPath(); g.arc(cx, y, 0.008, 0, 7); fillInk(g, '#fff', 0.004); } }
      // plaid hint
      for (let x = -0.3; x < 0.3; x += 0.06) lineP([[x, top], [x, 0]], 0.006, 'rgba(208,83,47,.22)');
      for (let y = top; y < 0; y += 0.06) lineP([[-0.3, y], [0.3, y]], 0.006, 'rgba(208,83,47,.22)');
      band(-0.17, bot + 0.1, L.second);
      const strap = (x0: number, y0: number, x1: number, y1: number) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineWidth = 0.05; g.strokeStyle = INK; g.stroke(); g.lineWidth = 0.035; g.strokeStyle = L.second; g.stroke(); };
      if (back) { strap(-0.13, top + 0.02, 0.08, -0.17); strap(0.13, top + 0.02, -0.08, -0.17); }
      else {
        const bx = side ? 0.06 : 0, bw = side ? 0.1 : 0.12;
        strap(bx - bw + 0.02, top + 0.19, side ? -0.06 : -0.14, top + 0.0); if (!side) strap(bx + bw - 0.02, top + 0.19, 0.14, top + 0.0);
        g.beginPath(); g.rect(bx - bw, top + 0.17, bw * 2 + (side ? 0.2 : 0), -0.16 - top - 0.17); fillInk(g, L.second, thin);
        g.beginPath(); g.rect(bx - 0.055, top + 0.23, 0.11, 0.08); g.setLineDash([0.008, 0.007]); g.lineWidth = 0.004; g.strokeStyle = '#e8c060'; g.stroke(); g.setLineDash([]);
        for (const x of side ? [bx - bw + 0.02] : [bx - bw + 0.02, bx + bw - 0.02]) { g.beginPath(); g.arc(x, top + 0.19, 0.014, 0, 7); fillInk(g, L.accent, 0.005); }
        if (!side) lineP([[0, -0.1], [0, bot]], 0.005, 'rgba(36,23,38,.45)');
      }
    } else if (L.outfit === 'flight') {
      // one-piece flight suit: dark belt, zip, collar tabs, round star patch (left chest), name tape (right chest)
      band(-0.17, -0.12, L.second);
      if (back) { lineP([[-0.2, top + 0.12], [0.2, top + 0.12]], 0.005, 'rgba(36,23,38,.4)'); }
      else {
        const cx = side ? 0.09 : 0;
        lineP([[cx, top + 0.02], [cx, bot]], 0.006, 'rgba(36,23,38,.55)');
        g.beginPath(); g.moveTo(cx - 0.085, top + 0.01); g.lineTo(cx, top + 0.075); g.lineTo(cx - 0.035, top + 0.095); g.closePath(); fillInk(g, L.main, 0.006);
        if (!side) { g.beginPath(); g.moveTo(cx + 0.085, top + 0.01); g.lineTo(cx, top + 0.075); g.lineTo(cx + 0.035, top + 0.095); g.closePath(); fillInk(g, L.main, 0.006); }
        const px = side ? cx + 0.05 : -0.095, py = top + 0.2;
        g.beginPath(); g.arc(px, py, 0.042, 0, 7); fillInk(g, L.accent, 0.006);
        g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.011 : 0.026; g.lineTo(px + r * Math.cos(a), py + r * Math.sin(a)); } g.closePath(); g.fillStyle = '#fff6e0'; g.fill();
        if (!side) { g.beginPath(); g.rect(0.045, top + 0.18, 0.1, 0.035); fillInk(g, '#f4ead6', 0.005); lineP([[0.058, top + 0.198], [0.132, top + 0.198]], 0.004, 'rgba(36,23,38,.6)'); }
        g.beginPath(); g.rect(-0.5, top + 0.33, 1, 0.012); g.fillStyle = 'rgba(255,255,255,.18)'; g.fill();
      }
    } else if (L.outfit === 'dress') {
      if (L.skirt) { g.fillStyle = L.skirt; g.fillRect(-0.5, -0.2, 1, 0.5); }   // R-moveon: blouse + skirt (school uniform)
      if (L.dots) { g.fillStyle = L.dots; let r = 0; for (let y = top + 0.03; y < bot; y += 0.055, r++) for (let x = -0.33 + (r % 2) * 0.0325; x < 0.34; x += 0.065) { g.beginPath(); g.arc(x, y, 0.0085, 0, 7); g.fill(); } }
      // belt
      g.fillStyle = L.accent; g.fillRect(-0.5, -0.215, 1, 0.032); lineP([[-0.5, -0.215], [0.5, -0.215]], 0.006); lineP([[-0.5, -0.183], [0.5, -0.183]], 0.006);
      if (!back) { g.beginPath(); g.rect((side ? 0.1 : 0) - 0.022, -0.222, 0.044, 0.046); fillInk(g, '#f2e3c0', 0.005); }
      else { g.beginPath(); g.ellipse(-0.035, -0.2, 0.035, 0.02, 0.3, 0, 7); fillInk(g, L.accent, 0.005); g.beginPath(); g.ellipse(0.035, -0.2, 0.035, 0.02, -0.3, 0, 7); fillInk(g, L.accent, 0.005); }
      // skirt pleats + hem
      for (const x of [-0.12, -0.04, 0.04, 0.12]) lineP([[x * 0.8, -0.16], [x * 1.25, bot - 0.02]], 0.004, 'rgba(36,23,38,.28)');
      g.beginPath(); for (let x = -0.3; x <= 0.3; x += 0.03) g.lineTo(x, bot - 0.04 + Math.sin(x * 100) * 0.006); g.lineWidth = 0.005; g.strokeStyle = 'rgba(36,23,38,.4)'; g.stroke();
      // collar
      if (!back) {
        const cx = side ? 0.08 : 0;
        const petal = (s: number) => { g.beginPath(); g.moveTo(cx, top + 0.03); g.quadraticCurveTo(cx + s * 0.1, top + 0.0, cx + s * 0.11, top + 0.055); g.quadraticCurveTo(cx + s * 0.07, top + 0.11, cx, top + 0.06); g.closePath(); fillInk(g, L.second, 0.0065);
          if (L.lace) { for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(cx + s * (0.02 + k * 0.026), top + 0.085 - k * 0.006, 0.011, 0, Math.PI); g.lineWidth = 0.004; g.strokeStyle = INK; g.stroke(); } } };
        if (!side) petal(-1); petal(1);
        if (L.lace) { g.beginPath(); g.ellipse(cx + (side ? 0.03 : 0), top + 0.11, 0.022, 0.028, 0, 0, 7); fillInk(g, L.accent, 0.005); g.beginPath(); g.ellipse(cx + (side ? 0.03 : 0), top + 0.11, 0.011, 0.015, 0, 0, 7); g.fillStyle = '#fff6e0'; g.fill(); }
        else for (const y of [top + 0.13, top + 0.19, top + 0.25]) { g.beginPath(); g.arc(cx + (side ? 0.04 : 0), y, 0.009, 0, 7); fillInk(g, L.second, 0.004); }
      } else { g.beginPath(); g.ellipse(0, top + 0.02, 0.09, 0.04, 0, 0, Math.PI); fillInk(g, L.second, 0.006); }
    } else if (L.outfit === 'flannel') {
      // BEDUL: open plaid flannel (main + dark checks + light threads) over a dark tee (second), jeans (pants)
      if (L.leather) {   // TENDEAN preman: plain leather jacket (no plaid) - glossy vertical sheen, seams, a darker waist band
        g.fillStyle = 'rgba(255,255,255,.17)'; g.fillRect(-0.21, top + 0.03, 0.05, 0.42); g.fillRect(0.18, top + 0.03, 0.025, 0.42);
        g.fillStyle = 'rgba(0,0,0,.24)'; g.fillRect(-0.5, bot - 0.165, 1, 0.08);
        lineP([[-0.25, top + 0.12], [-0.25, bot - 0.165]], 0.0035, 'rgba(0,0,0,.38)'); lineP([[0.25, top + 0.12], [0.25, bot - 0.165]], 0.0035, 'rgba(0,0,0,.38)');
      } else if (L.utility) {   // OBOR guest C: plain olive utility jacket (no plaid) - soft vertical shading, side seams, a darker hem band
        g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(-0.5, top - 0.1, 0.2, 0.8); g.fillRect(0.3, top - 0.1, 0.2, 0.8);
        g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(-0.2, top + 0.03, 0.04, 0.4);
        g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(-0.5, bot - 0.165, 1, 0.08);
        lineP([[-0.26, top + 0.12], [-0.26, bot - 0.165]], 0.0035, 'rgba(0,0,0,.3)'); lineP([[0.26, top + 0.12], [0.26, bot - 0.165]], 0.0035, 'rgba(0,0,0,.3)');
      } else {
      g.fillStyle = 'rgba(20,10,22,.34)';
      for (let x = -0.33; x < 0.34; x += 0.075) g.fillRect(x, top - 0.1, 0.03, 0.8);
      for (let y = top + 0.02; y < 0.05; y += 0.075) g.fillRect(-0.5, y, 1, 0.03);
      for (let x = -0.3; x < 0.34; x += 0.075) lineP([[x, top - 0.1], [x, 0.2]], 0.0035, 'rgba(255,236,200,.4)');
      for (let y = top + 0.055; y < 0.05; y += 0.075) lineP([[-0.5, y], [0.5, y]], 0.0035, 'rgba(255,236,200,.4)');
      }
      band(bot - 0.085, bot + 0.1, L.pants!);
      lineP([[-0.5, bot - 0.062], [0.5, bot - 0.062]], 0.004, 'rgba(255,255,255,.22)');
      if (back) { lineP([[-0.3, top + 0.1], [0.3, top + 0.1]], 0.005, 'rgba(36,23,38,.45)'); }
      else {
        const cx = side ? 0.085 : 0, hw = side ? 0.035 : 0.062, ex = side ? 0.04 : 0;
        if (L.bare) {   // BAPAK ADE: "kemeja dibuka segini" - unbuttoned to mid-chest (V of bare skin), chest hair, buttons below
          const vx = cx + ex * 0.45, vy = top + 0.36, vw = side ? 0.085 : 0.15;
          g.beginPath(); g.moveTo(vx - vw, top - 0.01); g.lineTo(vx + vw + ex * 0.4, top - 0.01); g.lineTo(vx, vy); g.closePath(); g.fillStyle = L.second; g.fill();
          g.fillStyle = 'rgba(120,60,30,.22)'; g.beginPath(); g.moveTo(vx - vw * 0.5, top + 0.02); g.lineTo(vx + vw * 0.5, top + 0.02); g.lineTo(vx, vy - 0.02); g.closePath(); g.fill();
          for (const [dx, dy, a] of [[-0.045, 0.12, 0.4], [0.03, 0.11, -0.3], [-0.015, 0.16, 0.2], [0.045, 0.17, -0.5], [-0.05, 0.2, 0.6], [0.008, 0.22, -0.1], [-0.02, 0.26, 0.3], [0.025, 0.25, 0.5], [-0.004, 0.3, -0.4]] as [number, number, number][]) {
            if (side && dx < -0.02) continue; g.beginPath(); g.moveTo(vx + dx * (side ? 0.6 : 1), top + dy); g.quadraticCurveTo(vx + dx + 0.008 * Math.cos(a), top + dy + 0.008, vx + dx + 0.014 * Math.sin(a + 1), top + dy + 0.016);
            g.lineWidth = 0.004; g.strokeStyle = 'rgba(40,24,20,.75)'; g.stroke(); }
          lineP([[vx - vw, top - 0.01], [vx, vy]], 0.007); lineP([[vx + vw + ex * 0.4, top - 0.01], [vx, vy]], 0.007);
          lineP([[vx, vy], [vx + 0.008, bot - 0.085]], 0.005, 'rgba(10,8,14,.6)');
          for (const y of [vy + 0.05, vy + 0.115]) { g.beginPath(); g.arc(vx + 0.016, y, 0.0085, 0, 7); fillInk(g, '#f6f2e8', 0.004); }
        } else {
        g.beginPath(); g.moveTo(cx - hw, top); g.lineTo(cx + hw + ex, top); g.lineTo(cx + hw + 0.014 + ex, bot - 0.085); g.lineTo(cx - hw - 0.014, bot - 0.085); g.closePath();
        g.fillStyle = L.second; g.fill();
        if (L.utility) {   // OBOR guest C: the white tee shows a colourful print between the open jacket fronts (blocks + a sun, no lettering)
          g.save(); g.clip(); rawInk++;
          const bx = cx + ex * 0.5;
          g.fillStyle = '#ffd23a'; g.fillRect(bx - 0.06, top + 0.1, 0.12, 0.05);
          g.fillStyle = '#2f8fd0'; g.fillRect(bx - 0.06, top + 0.15, 0.12, 0.045);
          g.fillStyle = '#e2312b'; g.beginPath(); g.arc(bx + 0.012, top + 0.125, 0.02, 0, 7); g.fill();
          g.fillStyle = '#3fbf6a'; g.fillRect(bx - 0.06, top + 0.195, 0.12, 0.03);
          g.fillStyle = '#141018'; for (const y of [0.11, 0.165, 0.205]) g.fillRect(bx - 0.04, top + y, 0.03, 0.006);
          rawInk--; g.restore();
        }
        g.beginPath(); g.ellipse(cx + ex * 0.5, top + 0.004, side ? 0.032 : 0.05, 0.032, 0, 0, Math.PI); g.lineWidth = 0.006; g.strokeStyle = 'rgba(255,255,255,.28)'; g.stroke();
        lineP([[cx - hw, top + 0.02], [cx - hw - 0.014, bot - 0.085]], thin); if (!side) lineP([[cx + hw, top + 0.02], [cx + hw + 0.014, bot - 0.085]], thin);
        }
        const flap = (s: number) => { g.beginPath(); g.moveTo(cx + s * (hw + 0.004), top + 0.004); g.lineTo(cx + s * (hw + 0.078), top); g.lineTo(cx + s * (hw + 0.028), top + 0.105); g.closePath(); fillInk(g, L.main, 0.006); };
        flap(1); if (!side) flap(-1);
        const pocket = (x: number) => { g.beginPath(); g.rect(x - 0.034, top + 0.17, 0.068, 0.07); g.lineWidth = 0.0055; g.strokeStyle = INK; g.stroke(); lineP([[x - 0.034, top + 0.192], [x + 0.034, top + 0.192]], 0.0045); };
        if (side) pocket(0.02); else { pocket(-0.118); pocket(0.118); }
      }
    } else if (L.outfit === 'tee') {
      // BEDUL (revised): plain black crew-neck tee with an original punk-band print (skull with a mohawk on a starburst, hand-cut
      // "PUNK" letters on a black ribbon; second = mohawk colour, accent = starburst colour), jeans (pants)
      band(bot - 0.085, bot + 0.1, L.pants!);
      lineP([[-0.5, bot - 0.062], [0.5, bot - 0.062]], 0.004, 'rgba(255,255,255,.22)');
      const cx = side ? 0.085 : 0;
      g.beginPath(); g.ellipse(cx, top + 0.004, back ? 0.07 : side ? 0.042 : 0.066, back ? 0.022 : 0.036, 0, 0, Math.PI); g.lineWidth = 0.013; g.strokeStyle = '#45434f'; g.stroke();   // ribbed crew neck
      g.beginPath(); g.ellipse(cx, top + 0.004, back ? 0.07 : side ? 0.042 : 0.066, back ? 0.022 : 0.036, 0, 0, Math.PI); g.lineWidth = 0.005; g.strokeStyle = 'rgba(20,12,22,.7)'; g.stroke();
      if (L.hoodie && !back) {   // HAJI BOLOT: hoodie drawstrings with tips + a kangaroo pocket in the second colour
        rawInk++; const k = side ? 0.5 : 1;
        for (const s of side ? [1] : [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 0.03, top + 0.03); g.quadraticCurveTo(cx + s * 0.038, top + 0.1, cx + s * 0.028, top + 0.17); g.lineWidth = 0.006; g.strokeStyle = '#fbf7ef'; g.stroke();
          g.beginPath(); g.arc(cx + s * 0.028, top + 0.176, 0.0075, 0, 7); g.fillStyle = '#b8a890'; g.fill(); }
        g.beginPath(); g.moveTo(cx - 0.11 * k, bot - 0.215); g.lineTo(cx + 0.11 * k, bot - 0.215); g.lineTo(cx + 0.145 * k, bot - 0.105); g.lineTo(cx - 0.145 * k, bot - 0.105); g.closePath();
        g.fillStyle = L.second; g.fill(); g.lineWidth = 0.005; g.strokeStyle = 'rgba(70,50,36,.5)'; g.stroke();
        g.setLineDash([0.008, 0.006]); g.beginPath(); g.moveTo(cx - 0.1 * k, bot - 0.205); g.lineTo(cx + 0.1 * k, bot - 0.205); g.lineWidth = 0.002; g.strokeStyle = 'rgba(70,50,36,.45)'; g.stroke(); g.setLineDash([]);
        rawInk--;
      }
      if (L.zip && !back) {   // RONALDO TEBET: black zip jacket - stand collar, full metal zip, slanted chest zip, seams
        rawInk++; const zx = cx;
        g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(zx, top, 0.5, 0.7);
        for (const s of side ? [1] : [-1, 1]) { g.beginPath(); g.moveTo(zx, top + 0.085); g.lineTo(zx + s * 0.03, top - 0.01); g.lineTo(zx + s * 0.105, top + 0.012); g.lineTo(zx + s * 0.062, top + 0.105); g.closePath(); g.fillStyle = '#33323b'; g.fill(); g.lineWidth = 0.0055; g.strokeStyle = '#0f0e13'; g.stroke(); }
        g.beginPath(); g.moveTo(zx, top + 0.085); g.lineTo(zx, bot - 0.085); g.lineWidth = 0.011; g.strokeStyle = '#0f0e13'; g.stroke();
        g.setLineDash([0.005, 0.0035]); g.lineWidth = 0.0065; g.strokeStyle = L.accent; g.stroke(); g.setLineDash([]);
        g.beginPath(); g.roundRect(zx - 0.006, top + 0.088, 0.012, 0.03, 0.004); g.fillStyle = '#e8ecf4'; g.fill();
        if (!side) { g.beginPath(); g.moveTo(0.055, top + 0.25); g.lineTo(0.135, top + 0.215); g.lineWidth = 0.011; g.strokeStyle = '#0f0e13'; g.stroke(); g.setLineDash([0.005, 0.0035]); g.lineWidth = 0.006; g.strokeStyle = L.accent; g.stroke(); g.setLineDash([]);
          for (const s of [-1, 1]) lineP([[s * 0.1, bot - 0.2], [s * 0.145, bot - 0.11]], 0.005, 'rgba(255,255,255,.2)'); }
        rawInk--;
      }
      if (L.vestTxt) {   // RONALDO TEBET: medic vest - silver reflective bands and the word on chest and back
        rawInk++; for (const y of [top + 0.29, top + 0.385]) { g.fillStyle = '#ffe03a'; g.fillRect(-0.5, y - 0.006, 1, 0.045); g.fillStyle = L.second; g.fillRect(-0.5, y, 1, 0.033); }
        if (!side) { for (const s of [-1, 1]) { g.fillStyle = '#ffe03a'; g.fillRect(s * 0.105 - 0.02, top, 0.04, 0.29); g.fillStyle = L.second; g.fillRect(s * 0.105 - 0.014, top, 0.028, 0.29); }
          g.beginPath(); g.roundRect(-0.084, top + 0.15, 0.168, 0.062, 0.01); g.fillStyle = '#ffffff'; g.fill(); }
        rawInk--; if (!side) kitText(g, L.vestTxt, 0, top + 0.183, 0.046, 0.15, '#e2312b');
      }
      if (L.scarf && !back) {   // RONALDO TEBET: a striped fan scarf
        rawInk++; const S1 = (x: number, y: number, w: number, h: number, r: number) => { g.save(); g.translate(x, y); g.rotate(r); for (let k = 0; k < 7; k++) { g.fillStyle = L.scarf![k % 2]; g.fillRect(-w / 2, -h / 2 + (k * h) / 7, w, h / 7 + 0.001); } g.lineWidth = 0.006; g.strokeStyle = INK; g.strokeRect(-w / 2, -h / 2, w, h);
          for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(k * w / 5, h / 2); g.lineTo(k * w / 5, h / 2 + 0.014); g.lineWidth = 0.005; g.strokeStyle = L.scarf![1]; g.stroke(); } g.restore(); };
        S1(cx - 0.055, top + 0.2, 0.062, 0.26, 0.05); S1(cx + 0.055, top + 0.17, 0.062, 0.2, -0.06);
        g.beginPath(); g.roundRect(cx - 0.13, top - 0.012, 0.26, 0.062, 0.03); g.fillStyle = L.scarf[0]; g.fill(); g.lineWidth = 0.006; g.strokeStyle = INK; g.stroke();
        g.fillStyle = L.scarf[1]; for (const x of [-0.08, 0, 0.08]) g.fillRect(cx + x - 0.016, top - 0.008, 0.032, 0.054); rawInk--;
      }
      if (L.jersey) {   // RONALDO TEBET: football kits (own drawings: tonal waves, panels, a generic crest - no maker or federation logos)
        const J = L.jersey, k = J.kind; rawInk++;
        if (k === 'por') { g.lineWidth = 0.0042; for (let r = 0; r < 15; r++) { const y = top + 0.02 + r * 0.037; g.strokeStyle = r % 2 ? 'rgba(255,220,220,.3)' : 'rgba(90,6,20,.38)'; g.beginPath(); for (let x = -0.34; x <= 0.34; x += 0.012) g.lineTo(x, y + 0.008 * Math.sin(x * 42 + r * 1.7) + 0.004 * Math.sin(x * 90 + r)); g.stroke(); } }
        else if (k === 'fra') { g.fillStyle = 'rgba(255,255,255,.07)'; for (let y = top; y < bot; y += 0.03) g.fillRect(-0.5, y, 1, 0.012); g.fillStyle = '#e2312b'; g.fillRect(-0.5, top + 0.135, 1, 0.013); }
        else if (k === 'put') { g.fillStyle = 'rgba(47,111,208,.16)'; for (let x = -0.33; x < 0.34; x += 0.06) g.fillRect(x, top - 0.1, 0.028, 0.8); }
        else if (k === 'ref') { g.fillStyle = 'rgba(0,0,0,.09)'; for (let y = top; y < bot; y += 0.024) for (let x = -0.33; x < 0.33; x += 0.024) g.fillRect(x, y, 0.01, 0.01); }
        else if (k === 'pspt') { g.fillStyle = J.trim; for (const s of side ? [-1] : [-1, 1]) { g.beginPath(); g.moveTo(s * 0.34, top - 0.1); g.lineTo(s * 0.115, top - 0.1); g.quadraticCurveTo(s * 0.145, top + 0.2, s * 0.1, bot); g.lineTo(s * 0.34, bot); g.closePath(); g.fill(); }
          g.lineWidth = 0.003; g.strokeStyle = 'rgba(255,255,255,.3)'; for (let r = 0; r < 9; r++) { g.beginPath(); g.moveTo(-0.11, top + 0.05 + r * 0.055); g.lineTo(0.11, top + 0.02 + r * 0.055); g.stroke(); } }
        else { g.fillStyle = 'rgba(255,255,255,.09)'; for (let y = top; y < bot; y += 0.022) g.fillRect(-0.5, y, 1, 0.008); }
        // collar: a V in the trim colour (front), a band (back)
        if (back) { g.beginPath(); g.ellipse(0, top + 0.004, 0.085, 0.03, 0, 0, Math.PI); g.lineWidth = 0.018; g.strokeStyle = J.trim; g.stroke(); }
        else { const v = side ? 0.05 : 0.08; g.beginPath(); g.moveTo(cx - v, top - 0.02); g.lineTo(cx, top + 0.075); g.lineTo(cx + v, top - 0.02); g.closePath(); g.fillStyle = FACE; g.fill(); g.beginPath(); g.moveTo(cx - v, top - 0.02); g.lineTo(cx, top + 0.075); g.lineTo(cx + v, top - 0.02); g.lineWidth = 0.02; g.strokeStyle = J.trim; g.stroke(); g.lineWidth = 0.004; g.strokeStyle = 'rgba(20,12,22,.55)'; g.beginPath(); g.moveTo(cx - v - 0.012, top - 0.02); g.lineTo(cx, top + 0.09); g.lineTo(cx + v + 0.012, top - 0.02); g.stroke(); }
        if (k === 'por' && !back) {   // crest: a small cross-shaped badge with a shield
          const bx = cx + (side ? 0.05 : 0.088), by = top + 0.15; g.fillStyle = '#ffd23a'; g.fillRect(bx - 0.007, by - 0.034, 0.014, 0.068); g.fillRect(bx - 0.03, by - 0.012, 0.06, 0.014);
          g.beginPath(); g.moveTo(bx - 0.017, by - 0.02); g.lineTo(bx + 0.017, by - 0.02); g.lineTo(bx + 0.017, by + 0.005); g.quadraticCurveTo(bx + 0.013, by + 0.02, bx, by + 0.026); g.quadraticCurveTo(bx - 0.013, by + 0.02, bx - 0.017, by + 0.005); g.closePath(); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 0.0035; g.strokeStyle = '#8a1220'; g.stroke();
          g.fillStyle = '#2f5fd0'; for (const [dx, dy] of [[0, -0.01], [-0.008, 0], [0.008, 0], [0, 0], [0, 0.011]]) { g.beginPath(); g.arc(bx + dx, by + dy, 0.0032, 0, 7); g.fill(); }
        } else if (k === 'fra' && !back) { g.beginPath(); g.arc(cx + (side ? 0.05 : 0.088), top + 0.1, 0.02, 0, 7); g.fillStyle = '#ffd23a'; g.fill(); }
        else if (k === 'ref' && !back) { g.beginPath(); g.roundRect(cx + (side ? 0.02 : 0.05), top + 0.12, 0.07, 0.075, 0.008); g.lineWidth = 0.006; g.strokeStyle = '#16151b'; g.stroke(); g.fillStyle = '#e2312b'; g.fillRect(cx + (side ? 0.035 : 0.065), top + 0.108, 0.026, 0.03); }
        rawInk--;
        const nc = L.second, big2 = J.num.length > 1 ? 0.15 : 0.175;
        if (k === 'polo') { if (!side) { kitText(g, 'PSPT', back ? 0 : 0, top + 0.19, back ? 0.09 : 0.075, 0.24, '#ffd23a'); kitText(g, 'TEBET', 0, top + 0.27, 0.06, 0.24, '#ffffff'); } }
        else if (k === 'pspt' && !back) { if (!side) kitText(g, 'PSPT', 0, top + 0.18, 0.05, 0.17, nc); kitText(g, J.num, side ? cx - 0.02 : 0, top + 0.31, side ? 0.12 : 0.145, 0.17, nc); }
        else if (J.num) { if (back) { if (J.name) kitText(g, J.name, 0, top + 0.12, 0.052, 0.25, nc); kitText(g, J.num, 0, top + 0.27, 0.23, 0.24, nc); } else kitText(g, J.num, side ? cx - 0.03 : 0, top + 0.275, side ? 0.13 : big2, 0.19, nc); }
      }
      if (L.hd) { rawInk++; if (L.print === 'garis') for (let y = top + 0.12; y < bot - 0.1; y += 0.082) { g.fillStyle = L.second; g.fillRect(-0.5, y, 1, 0.03); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(-0.5, y + 0.03, 1, 0.003); }
        if (L.print === 'gulat') { g.fillStyle = FACE; g.beginPath(); g.moveTo(-0.5, top - 0.1); g.lineTo(-Math.max(wt, wb) * 0.36, top - 0.02); g.quadraticCurveTo(-Math.max(wt, wb) * 0.2, top + 0.25, 0, top + 0.26); g.quadraticCurveTo(Math.max(wt, wb) * 0.2, top + 0.25, Math.max(wt, wb) * 0.36, top - 0.02); g.lineTo(0.5, top - 0.1); g.closePath(); g.fill(); }
        teeHD(g, top + (L.print === 'gulat' ? 0.27 : 0), bot - 0.085, Math.max(wt, wb) * 0.5, view, lumOf(L.main) < 0.25, who.length + who.charCodeAt(who.length - 1)); rawInk--; }
      if (back) lineP([[-0.3, top + 0.1], [0.3, top + 0.1]], 0.004, 'rgba(255,255,255,.06)');
      else if ((L.print ?? 'punk') === 'punk') {
        g.save(); g.translate(cx + (side ? 0.012 : 0), top + 0.215); g.scale(side ? 0.6 : 1, 1); rawInk++;
        // starburst
        g.beginPath();
        for (let i = 0; i < 28; i++) { const a = -Math.PI / 2 + i * Math.PI / 14, r = i % 2 ? 0.062 : 0.086 + (i % 4 === 0 ? 0.008 : 0), x = Math.cos(a) * r, y = Math.sin(a) * r * 0.92; if (i) g.lineTo(x, y); else g.moveTo(x, y); }
        g.closePath(); g.fillStyle = L.accent; g.fill(); g.lineWidth = 0.006; g.strokeStyle = '#141018'; g.stroke();
        // mohawk (behind the skull)
        g.beginPath(); g.moveTo(-0.024, -0.03);
        for (const [x, y] of [[-0.027, -0.062], [-0.015, -0.046], [-0.012, -0.077], [-0.004, -0.048], [0, -0.086], [0.004, -0.048], [0.012, -0.077], [0.015, -0.046], [0.027, -0.062], [0.024, -0.03]]) g.lineTo(x, y);
        g.closePath(); g.fillStyle = L.second; g.fill(); g.lineWidth = 0.0045; g.strokeStyle = '#141018'; g.stroke();
        // skull: cranium + jaw, eye sockets, nose, teeth
        g.beginPath(); g.arc(0, -0.008, 0.038, Math.PI * 0.78, Math.PI * 2.22); g.lineTo(0.025, 0.03); g.quadraticCurveTo(0.025, 0.047, 0.011, 0.047); g.lineTo(-0.011, 0.047); g.quadraticCurveTo(-0.025, 0.047, -0.025, 0.03); g.closePath();
        g.fillStyle = '#f6f2e8'; g.fill(); g.lineWidth = 0.0045; g.strokeStyle = '#141018'; g.stroke();
        g.fillStyle = '#141018'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 0.015, -0.006, 0.0105, 0.0125, s * 0.3, 0, Math.PI * 2); g.fill(); }
        g.beginPath(); g.moveTo(-0.0055, 0.018); g.lineTo(0.0055, 0.018); g.lineTo(0, 0.008); g.closePath(); g.fill();
        g.lineWidth = 0.003; g.strokeStyle = '#141018'; g.beginPath(); g.moveTo(-0.02, 0.031); g.lineTo(0.02, 0.031); g.stroke();
        for (const x of [-0.011, 0, 0.011]) { g.beginPath(); g.moveTo(x, 0.031); g.lineTo(x, 0.045); g.stroke(); }
        // "PUNK": hand-cut letters on a slightly tilted black ribbon under the burst
        g.save(); g.translate(0, 0.098); g.rotate(-0.07);
        g.beginPath(); g.moveTo(-0.072, -0.02); g.lineTo(0.07, -0.022); g.lineTo(0.074, 0.019); g.lineTo(-0.069, 0.021); g.closePath(); g.fillStyle = '#141018'; g.fill();
        const LW = 0.022, LH = 0.026, GAP = 0.0095, x0 = -(4 * LW + 3 * GAP) / 2, y0 = -LH / 2;
        const LET: [number, number][][][] = [
          [[[0, 1], [0, 0], [0.75, 0], [0.95, 0.25], [0.75, 0.5], [0, 0.5]]],
          [[[0, 0], [0, 0.82], [0.2, 1], [0.8, 1], [1, 0.82], [1, 0]]],
          [[[0, 1], [0, 0], [1, 1], [1, 0]]],
          [[[0, 0], [0, 1]], [[1, 0], [0.05, 0.55], [1, 1]]]];
        g.lineWidth = 0.0058; g.strokeStyle = '#f6f2e8';
        LET.forEach((ls, k) => { const lx = x0 + k * (LW + GAP), jit = [0.06, -0.08, 0.05, -0.05][k];
          for (const l of ls) { g.beginPath(); l.forEach(([u, v], i) => { const x = lx + u * LW + jit * v * LW * 0.3, y = y0 + v * LH + (k % 2 ? 0.0015 : -0.0015); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke(); } });
        g.restore();
        rawInk--; g.restore();
      } else if (L.print === 'asik') {   // KEJAR SETORAN tbA: a round brushed badge with our own lettering (mir: the mirrored host keeps readable letters)
        rawInk++; g.save(); g.translate(cx + (side ? 0.02 : 0), top + 0.235); g.scale((mir ? -1 : 1) * (side ? 0.62 : 1), 1); badgeHD(g, 0, 0, 0.093, 'ASIK'); g.restore(); rawInk--;
      } else if (L.print === 'nanas') {   // KEJAR SETORAN tbB: three tiny embroidered pineapples on the chest
        rawInk++; pinesHD(g, side ? cx + 0.03 : mir ? -0.1 : 0.1, top + 0.13, 0.0165); rawInk--;
      } else if (L.print === 'garis' || L.print === 'gulat') { void 0;
      } else if (L.print === 'bird') {
        // WANCOY: an original white chest print - a pigeon with spread wings over a blank ribbon banner and two stripes (no lettering)
        g.save(); g.translate(cx + (side ? 0.012 : 0), top + 0.2); g.scale(side ? 0.6 : 1, 1); rawInk++;
        const WH = L.second, DK = '#141018';
        g.fillStyle = WH;
        g.beginPath(); g.moveTo(0, -0.012);
        g.quadraticCurveTo(-0.03, -0.052, -0.088, -0.054); g.lineTo(-0.072, -0.04); g.lineTo(-0.09, -0.033); g.lineTo(-0.07, -0.023); g.lineTo(-0.084, -0.012);
        g.quadraticCurveTo(-0.036, -0.006, -0.012, 0.012); g.lineTo(0.012, 0.012);
        g.quadraticCurveTo(0.036, -0.006, 0.084, -0.012); g.lineTo(0.07, -0.023); g.lineTo(0.09, -0.033); g.lineTo(0.072, -0.04); g.lineTo(0.088, -0.054);
        g.quadraticCurveTo(0.03, -0.052, 0, -0.012); g.closePath(); g.fill();
        g.beginPath(); g.ellipse(0, 0.004, 0.015, 0.025, 0, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(0, -0.027, 0.012, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.moveTo(-0.009, 0.025); g.lineTo(0, 0.044); g.lineTo(0.009, 0.025); g.closePath(); g.fill();
        g.fillStyle = DK; g.beginPath(); g.arc(0.004, -0.029, 0.003, 0, Math.PI * 2); g.fill();
        g.fillStyle = L.accent; g.beginPath(); g.moveTo(0.01, -0.028); g.lineTo(0.021, -0.025); g.lineTo(0.01, -0.021); g.closePath(); g.fill();
        g.fillStyle = WH; g.beginPath(); g.moveTo(-0.094, 0.05); g.quadraticCurveTo(0, 0.034, 0.094, 0.05); g.lineTo(0.094, 0.078); g.quadraticCurveTo(0, 0.062, -0.094, 0.078); g.closePath(); g.fill();
        g.fillStyle = DK; for (const x of [-0.06, 0.06]) { g.beginPath(); g.arc(x, 0.062, 0.004, 0, Math.PI * 2); g.fill(); }
        g.fillStyle = WH; g.fillRect(-0.062, 0.09, 0.124, 0.008); g.fillRect(-0.04, 0.104, 0.08, 0.005);
        rawInk--; g.restore();
      } else if (L.print === 'band') {
        // WANCOY (Ucus): an original rock-band chest print, no lettering - a red ring badge, a cream electric guitar slashed by a yellow
        // lightning bolt, two little stars, and a blank yellow ribbon with flame tips under it (main = shirt, second = guitar, accent = ring)
        g.save(); g.translate(cx + (side ? 0.012 : 0), top + 0.2); g.scale(side ? 0.6 : 1, 1); rawInk++;
        const DK = '#141018', YL = '#ffd23a';
        // flame tips behind the badge
        g.beginPath(); g.moveTo(-0.07, 0.03);
        for (const [x, y] of [[-0.084, -0.02], [-0.058, 0.0], [-0.062, -0.05], [-0.036, -0.02], [-0.03, -0.072], [-0.008, -0.04], [0, -0.084], [0.008, -0.04], [0.03, -0.072], [0.036, -0.02], [0.062, -0.05], [0.058, 0.0], [0.084, -0.02], [0.07, 0.03]] as [number, number][]) g.lineTo(x, y);
        g.closePath(); g.fillStyle = '#ff8a2a'; g.fill(); g.lineWidth = 0.004; g.strokeStyle = DK; g.stroke();
        // ring badge
        g.beginPath(); g.arc(0, 0.006, 0.064, 0, Math.PI * 2); g.fillStyle = L.accent; g.fill(); g.lineWidth = 0.005; g.strokeStyle = DK; g.stroke();
        g.beginPath(); g.arc(0, 0.006, 0.05, 0, Math.PI * 2); g.fillStyle = '#18171d'; g.fill();
        // guitar: double-cut body low-left, neck up to the right, small headstock
        g.save(); g.translate(-0.014, 0.022); g.rotate(-0.72);
        g.beginPath(); g.ellipse(0, 0.008, 0.024, 0.018, 0, 0, Math.PI * 2); g.ellipse(0, -0.012, 0.018, 0.014, 0, 0, Math.PI * 2); g.fillStyle = L.second; g.fill();
        g.fillRect(-0.0045, -0.07, 0.009, 0.06); g.fillRect(-0.007, -0.086, 0.014, 0.018);
        g.fillStyle = DK; g.beginPath(); g.arc(0, 0.004, 0.005, 0, Math.PI * 2); g.fill(); g.fillRect(-0.009, 0.012, 0.018, 0.003);
        g.restore();
        // lightning bolt across the guitar
        g.beginPath(); g.moveTo(0.022, -0.048); g.lineTo(-0.012, 0.004); g.lineTo(0.006, 0.004); g.lineTo(-0.016, 0.058); g.lineTo(0.03, -0.006); g.lineTo(0.012, -0.006); g.lineTo(0.034, -0.048); g.closePath();
        g.fillStyle = YL; g.fill(); g.lineWidth = 0.0035; g.strokeStyle = DK; g.stroke();
        // two little stars
        const star = (x: number, y: number, r: number) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fillStyle = YL; g.fill(); };
        star(-0.03, -0.022, 0.009); star(0.034, 0.032, 0.007);
        // blank ribbon under the badge
        g.beginPath(); g.moveTo(-0.088, 0.07); g.quadraticCurveTo(0, 0.056, 0.088, 0.07); g.lineTo(0.088, 0.094); g.quadraticCurveTo(0, 0.08, -0.088, 0.094); g.closePath();
        g.fillStyle = YL; g.fill(); g.lineWidth = 0.004; g.strokeStyle = DK; g.stroke();
        for (const x of [-0.098, 0.098]) { g.beginPath(); g.moveTo(x * 0.9, 0.072); g.lineTo(x * 1.12, 0.07); g.lineTo(x * 1.02, 0.082); g.lineTo(x * 1.12, 0.096); g.lineTo(x * 0.9, 0.092); g.closePath(); g.fillStyle = '#e8a81a'; g.fill(); g.stroke(); }
        g.fillStyle = DK; for (const x of [-0.05, 0, 0.05]) { g.beginPath(); g.arc(x, 0.0805 - Math.abs(x) * 0.08, 0.0035, 0, Math.PI * 2); g.fill(); }
        rawInk--; g.restore();
      } else if (L.print === 'retro') {
        // HAJI BOLOT (Awwe): an original colourful chest print, no lettering - a sunset disc with stripes, a little yellow car, palm leaves
        g.save(); g.translate(cx + (side ? 0.012 : 0), top + 0.2); g.scale(side ? 0.6 : 1, 1); rawInk++;
        const DK = '#141018';
        g.beginPath(); g.arc(0, 0, 0.07, 0, Math.PI * 2); g.fillStyle = '#ffb03a'; g.fill(); g.lineWidth = 0.005; g.strokeStyle = DK; g.stroke();
        g.save(); g.beginPath(); g.arc(0, 0, 0.066, 0, Math.PI * 2); g.clip();
        g.fillStyle = '#ff5a3c'; g.fillRect(-0.07, -0.07, 0.14, 0.05); g.fillStyle = '#ff3a7a'; for (const y of [-0.004, 0.012, 0.026]) g.fillRect(-0.07, y, 0.14, 0.007);
        g.fillStyle = '#2fb3c6'; g.fillRect(-0.07, 0.034, 0.14, 0.04); g.restore();
        for (const s of [-1, 1]) { g.save(); g.translate(s * 0.062, -0.02); g.scale(s, 1); g.fillStyle = '#3fbf5a';
          for (const a of [-0.9, -0.3, 0.3]) { g.beginPath(); g.ellipse(Math.cos(a) * 0.022, Math.sin(a) * 0.022, 0.024, 0.008, a, 0, Math.PI * 2); g.fill(); } g.restore(); }
        g.beginPath(); g.moveTo(-0.05, 0.04); g.lineTo(-0.046, 0.018); g.lineTo(-0.022, 0.004); g.lineTo(0.022, 0.004); g.lineTo(0.04, 0.02); g.lineTo(0.052, 0.024); g.lineTo(0.052, 0.042); g.closePath();
        g.fillStyle = '#ffd23a'; g.fill(); g.lineWidth = 0.004; g.strokeStyle = DK; g.stroke();
        g.fillStyle = '#bfe8ff'; g.fillRect(-0.016, 0.009, 0.014, 0.011); g.fillRect(0.002, 0.009, 0.016, 0.011);
        g.fillStyle = DK; for (const x of [-0.03, 0.032]) { g.beginPath(); g.arc(x, 0.044, 0.009, 0, Math.PI * 2); g.fill(); }
        g.fillStyle = '#f4f1ea'; for (const x of [-0.03, 0.032]) { g.beginPath(); g.arc(x, 0.044, 0.0035, 0, Math.PI * 2); g.fill(); }
        g.beginPath(); g.moveTo(-0.08, 0.075); g.quadraticCurveTo(0, 0.06, 0.08, 0.075); g.lineTo(0.08, 0.095); g.quadraticCurveTo(0, 0.08, -0.08, 0.095); g.closePath(); g.fillStyle = '#ff5a3c'; g.fill(); g.stroke();
        rawInk--; g.restore();
      } else if (L.print === 'logo') {
        // HAJI BOLOT (Pican): an original white chest logo, no real lettering - a bubbly tilted plate with three bold bars and a star
        g.save(); g.translate(cx + (side ? 0.012 : 0), top + 0.17); g.scale(side ? 0.6 : 1, 1); g.rotate(-0.08); rawInk++;
        g.beginPath(); g.roundRect(-0.068, -0.04, 0.136, 0.08, 0.02); g.fillStyle = L.second; g.fill();
        g.fillStyle = L.main; for (const [y, w] of [[-0.022, 0.1], [-0.003, 0.086], [0.016, 0.07]] as [number, number][]) { g.beginPath(); g.roundRect(-w / 2, y, w, 0.011, 0.005); g.fill(); }
        g.fillStyle = L.accent; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.006 : 0.014; g.lineTo(0.058 + Math.cos(a) * r, -0.038 + Math.sin(a) * r); } g.closePath(); g.fill();
            rawInk--; g.restore();
      } else if (L.print === 'rooster') {
        // SIRO podcast, the storyteller dad: an original colourful chest print, no lettering - a magenta rooster with a white wing and a
        // green/purple/red tail, a yellow sunburst behind it, two white flowers, a blank red ribbon banner under it
        g.save(); g.translate(cx + (side ? 0.012 : 0), top + 0.2); g.scale(side ? 0.6 : 1, 1); rawInk++;
        const DK = '#141018';
        g.beginPath(); for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, r = i % 2 ? 0.024 : 0.036; g.lineTo(0.044 + Math.cos(a) * r, -0.046 + Math.sin(a) * r); } g.closePath(); g.fillStyle = '#ffd23a'; g.fill(); g.lineWidth = 0.0035; g.strokeStyle = DK; g.stroke();
        const tail = (c: string, dy: number, k: number) => { g.beginPath(); g.moveTo(-0.03, -0.004 + dy); g.quadraticCurveTo(-0.085, -0.05 + dy * k, -0.076, 0.026 + dy); g.lineWidth = 0.012; g.lineCap = 'round'; g.strokeStyle = c; g.stroke(); };
        tail('#3fbf6a', -0.012, 1.6); tail('#7a3bd0', 0.0, 1.0); tail('#e2312b', 0.012, 0.4); g.lineCap = 'butt';
        g.beginPath(); g.ellipse(-0.004, 0.0, 0.042, 0.03, -0.15, 0, Math.PI * 2); g.fillStyle = '#c8327a'; g.fill(); g.lineWidth = 0.004; g.strokeStyle = DK; g.stroke();
        g.beginPath(); g.ellipse(-0.01, -0.002, 0.024, 0.013, -0.25, 0, Math.PI * 2); g.fillStyle = '#f6f2e8'; g.fill();
        g.beginPath(); g.moveTo(0.022, -0.012); g.quadraticCurveTo(0.03, -0.034, 0.034, -0.044); g.lineWidth = 0.014; g.strokeStyle = '#c8327a'; g.stroke();
        g.beginPath(); g.arc(0.036, -0.048, 0.014, 0, Math.PI * 2); g.fillStyle = '#c8327a'; g.fill(); g.lineWidth = 0.0035; g.strokeStyle = DK; g.stroke();
        g.beginPath(); g.moveTo(0.026, -0.058); g.lineTo(0.03, -0.072); g.lineTo(0.036, -0.062); g.lineTo(0.042, -0.074); g.lineTo(0.046, -0.058); g.closePath(); g.fillStyle = '#e2312b'; g.fill();
        g.beginPath(); g.moveTo(0.049, -0.05); g.lineTo(0.064, -0.046); g.lineTo(0.049, -0.041); g.closePath(); g.fillStyle = '#ffd23a'; g.fill();
        g.fillStyle = DK; g.beginPath(); g.arc(0.04, -0.051, 0.0028, 0, Math.PI * 2); g.fill();
        g.lineWidth = 0.004; g.strokeStyle = '#ffd23a'; for (const x of [-0.012, 0.008]) { g.beginPath(); g.moveTo(x, 0.028); g.lineTo(x, 0.046); g.lineTo(x + 0.008, 0.05); g.stroke(); }
        const flower = (x: number, y: number, r: number) => { for (let i = 0; i < 5; i++) { const a = i * 1.2566; g.beginPath(); g.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.8, 0, Math.PI * 2); g.fillStyle = '#f6f2e8'; g.fill(); } g.beginPath(); g.arc(x, y, r * 0.6, 0, Math.PI * 2); g.fillStyle = '#ffd23a'; g.fill(); };
        flower(-0.066, -0.046, 0.009); flower(0.07, 0.022, 0.008);
        g.beginPath(); g.moveTo(-0.09, 0.064); g.quadraticCurveTo(0, 0.052, 0.09, 0.064); g.lineTo(0.098, 0.078); g.lineTo(0.09, 0.094); g.quadraticCurveTo(0, 0.082, -0.09, 0.094); g.lineTo(-0.098, 0.078); g.closePath();
        g.fillStyle = '#e2312b'; g.fill(); g.lineWidth = 0.004; g.strokeStyle = DK; g.stroke();
        g.fillStyle = '#ffb0a8'; g.fillRect(-0.06, 0.07, 0.12, 0.005);
        rawInk--; g.restore();
      } else if (L.print === 'retro_r1') {
        // SIRO podcast, the grey-haired friend: an original retro print, no lettering - a curved row of chunky red-orange bubble blocks
        // with cream outlines and a drop shadow, a thin cream rule and a little cream skyline under it
        g.save(); g.translate(cx + (side ? 0.012 : 0), top + 0.19); g.scale(side ? 0.6 : 1, 1); rawInk++;
        const CR = '#f6e6c4';
        for (let i = 0; i < 7; i++) { const u = (i - 3) / 3, x = u * 0.084, y = -0.012 + 0.018 * u * u, h = 0.05 - 0.008 * Math.abs(u) + (i % 2 ? 0.006 : -0.004), w = 0.024;
          g.save(); g.translate(x, y); g.rotate(u * 0.28);
          rrectP(g, -w / 2 + 0.004, -h / 2 + 0.004, w, h, 0.008); g.fillStyle = '#5a1a14'; g.fill();
          rrectP(g, -w / 2, -h / 2, w, h, 0.008); g.fillStyle = i % 2 ? '#f07a2a' : '#e2452a'; g.fill(); g.lineWidth = 0.004; g.strokeStyle = CR; g.stroke();
          g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-w / 2 + 0.004, -h / 2 + 0.006, 0.004, h * 0.5);
          g.restore(); }
        g.fillStyle = CR; g.fillRect(-0.075, 0.046, 0.15, 0.004);
        g.beginPath(); g.moveTo(-0.05, 0.07); for (const [x, y] of [[-0.05, 0.058], [-0.036, 0.058], [-0.036, 0.052], [-0.022, 0.052], [-0.022, 0.06], [-0.006, 0.06], [-0.006, 0.048], [0.008, 0.048], [0.008, 0.056], [0.024, 0.056], [0.024, 0.062], [0.05, 0.062], [0.05, 0.07]] as [number, number][]) g.lineTo(x, y);
        g.closePath(); g.fill();
        rawInk--; g.restore();
      } else if (L.print === 'scrawl') {
        // SIRO podcast, the friend in the cap: an original white brush-scrawl print, no lettering - three rows of rough zigzag strokes
        // (like hand-painted graffiti, but not letters) with a small white cross in the middle row
        g.save(); g.translate(cx + (side ? 0.012 : 0), top + 0.19); g.scale(side ? 0.6 : 1, 1); rawInk++;
        g.strokeStyle = '#f4f1ea'; g.lineCap = 'round'; g.lineJoin = 'round';
        const zig = (x0: number, x1: number, y: number, a: number, n: number, lw: number, tilt: number) => { g.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + (x1 - x0) * u; g.lineTo(x, y + (i % 2 ? -a : a) + tilt * u + 0.002 * Math.sin(i * 2.7)); } g.lineWidth = lw; g.stroke(); };
        zig(-0.088, 0.07, -0.04, 0.016, 9, 0.0085, -0.01);
        zig(-0.03, 0.03, 0.006, 0.01, 4, 0.006, 0.0);
        g.beginPath(); g.moveTo(-0.01, -0.004); g.lineTo(0.01, 0.016); g.moveTo(0.01, -0.004); g.lineTo(-0.01, 0.016); g.lineWidth = 0.005; g.stroke();
        zig(-0.07, 0.086, 0.05, 0.014, 8, 0.0085, 0.008);
        g.lineCap = 'butt'; rawInk--; g.restore();
      } else if (L.print === 'jungle') {
        // SIRO podcast, the friend with glasses: an original print, no lettering - a blank white bar on top and a green panel with blue
        // leaves, yellow dots and a red-orange flower under it
        g.save(); g.translate(cx + (side ? 0.012 : 0), top + 0.19); g.scale(side ? 0.6 : 1, 1); rawInk++;
        const DK = '#141018';
        rrectP(g, -0.088, -0.07, 0.176, 0.022, 0.004); g.fillStyle = '#f4f1ea'; g.fill();
        g.fillStyle = '#26252c'; for (const [x, w] of [[-0.076, 0.03], [-0.04, 0.05], [0.016, 0.022], [0.044, 0.034]] as [number, number][]) g.fillRect(x, -0.061, w, 0.004);
        rrectP(g, -0.088, -0.04, 0.176, 0.13, 0.006); g.fillStyle = '#2fae5a'; g.fill(); g.lineWidth = 0.004; g.strokeStyle = DK; g.stroke();
        g.save(); rrectP(g, -0.088, -0.04, 0.176, 0.13, 0.006); g.clip();
        const leaf = (x: number, y: number, r: number, a: number, c: string) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(0, 0, r, r * 0.42, 0, 0, Math.PI * 2); g.fillStyle = c; g.fill(); g.beginPath(); g.moveTo(-r, 0); g.lineTo(r, 0); g.lineWidth = 0.0025; g.strokeStyle = DK; g.stroke(); g.restore(); };
        leaf(-0.06, -0.016, 0.03, 0.6, '#2f8fd0'); leaf(0.05, -0.02, 0.034, -0.5, '#3fc8e0'); leaf(-0.02, 0.04, 0.032, -0.3, '#2f6fd0'); leaf(0.066, 0.058, 0.03, 0.8, '#2f8fd0'); leaf(-0.07, 0.07, 0.028, -0.9, '#3fc8e0');
        g.fillStyle = '#ffd23a'; for (const [x, y] of [[-0.03, -0.024], [0.02, 0.01], [0.08, 0.02], [-0.06, 0.03], [0.03, 0.074]] as [number, number][]) { g.beginPath(); g.arc(x, y, 0.006, 0, Math.PI * 2); g.fill(); }
        for (let i = 0; i < 5; i++) { const a = i * 1.2566; g.beginPath(); g.arc(0.012 + Math.cos(a) * 0.01, 0.034 + Math.sin(a) * 0.01, 0.008, 0, Math.PI * 2); g.fillStyle = '#ff6a3a'; g.fill(); }
        g.beginPath(); g.arc(0.012, 0.034, 0.006, 0, Math.PI * 2); g.fillStyle = '#ffd23a'; g.fill();
        g.restore();
        rawInk--; g.restore();
      } else if (L.print === 'mark') {
        // OBOR host A: plain black tee with a small original yellow ribbon loop on the left chest (no lettering)
        g.save(); g.translate(side ? cx + 0.03 : 0.072, top + 0.135); g.scale(side ? 0.6 : 1, 1); rawInk++;
        g.beginPath(); g.moveTo(-0.004, 0.006); g.bezierCurveTo(-0.03, -0.012, -0.018, -0.042, 0.0, -0.026); g.bezierCurveTo(0.018, -0.042, 0.03, -0.012, 0.004, 0.006);
        g.moveTo(-0.003, 0.004); g.lineTo(-0.016, 0.036); g.moveTo(0.003, 0.004); g.lineTo(0.017, 0.034);
        g.lineCap = 'round'; g.lineWidth = 0.0095; g.strokeStyle = L.accent; g.stroke(); g.lineCap = 'butt';
        rawInk--; g.restore();
      } else if (L.print === 'psyche') {
        // OBOR host B: a big original psychedelic chest print, no lettering - two rows of bubbly cyan / green blobs on top (like a title,
        // but not letters), a rainbow mushroom dome with two eyes, a magenta stem on orange flames, pink dots and little stars
        g.save(); g.translate(cx + (side ? 0.012 : 0), top + 0.2); g.scale(side ? 0.6 : 1, 1); rawInk++;
        const DK = '#141018';
        const blobs = (y: number, n: number, w: number, c0: string, c1: string) => { for (let i = 0; i < n; i++) { const x = -w / 2 + (i + 0.5) * (w / n), h = 0.022 + 0.006 * Math.sin(i * 2.3 + y * 40);
          rrectP(g, x - w / n * 0.42, y - h / 2 + 0.003 * Math.sin(i * 1.7), w / n * 0.84, h, 0.008); g.fillStyle = i % 2 ? c1 : c0; g.fill(); g.lineWidth = 0.0035; g.strokeStyle = DK; g.stroke(); } };
        blobs(-0.088, 7, 0.17, '#5ff0a0', '#3fd0e8'); blobs(-0.06, 5, 0.12, '#3fd0e8', '#a6f060');
        const ring = ['#e2312b', '#ff8a2a', '#ffd23a', '#3fbf6a', '#2f8fd0', '#8a4ad0'];
        ring.forEach((c, i) => { const r = 0.082 - i * 0.011; g.beginPath(); g.ellipse(0, 0.012, r, r * 0.72, 0, Math.PI, 0); g.closePath(); g.fillStyle = c; g.fill(); });
        g.beginPath(); g.ellipse(0, 0.012, 0.082, 0.059, 0, Math.PI, 0); g.closePath(); g.lineWidth = 0.0045; g.strokeStyle = DK; g.stroke();
        g.fillStyle = '#f6f2e8'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 0.014, -0.006, 0.009, 0.011, 0, 0, 7); g.fill(); }
        g.fillStyle = DK; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 0.014 + 0.002, -0.004, 0.0045, 0, 7); g.fill(); }
        g.beginPath(); g.moveTo(-0.03, 0.06); for (const [x, y] of [[-0.044, 0.04], [-0.026, 0.046], [-0.024, 0.026], [-0.01, 0.04], [0, 0.022], [0.01, 0.04], [0.024, 0.026], [0.026, 0.046], [0.044, 0.04], [0.03, 0.06]] as [number, number][]) g.lineTo(x, y);
        g.closePath(); g.fillStyle = '#ff8a2a'; g.fill(); g.lineWidth = 0.0035; g.strokeStyle = DK; g.stroke();
        rrectP(g, -0.016, 0.012, 0.032, 0.05, 0.008); g.fillStyle = '#e0408a'; g.fill(); g.lineWidth = 0.004; g.strokeStyle = DK; g.stroke();
        g.fillStyle = '#ff9ad0'; for (const [x, y] of [[-0.07, 0.04], [0.068, 0.046], [-0.058, 0.072], [0.056, 0.074], [0.0, 0.082]] as [number, number][]) { g.beginPath(); g.arc(x, y, 0.0055, 0, 7); g.fill(); }
        const st = (x: number, y: number, r: number) => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * 0.35 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fillStyle = '#fff3a0'; g.fill(); };
        st(-0.08, -0.02, 0.01); st(0.082, -0.016, 0.009); st(0.06, 0.02, 0.007);
        rawInk--; g.restore();
      } else if (L.print === 'skull') {
        // MONYET podcast monT: an original big chest print, no lettering - a row of chunky white blocks on top (like a title, but not
        // letters), an orange-to-yellow sun disc with a white cartoon skull and two crossed bones
        g.save(); g.translate(cx + (side ? 0.012 : 0), top + 0.2); g.scale(side ? 0.6 : 1, 1); rawInk++;
        const DK = '#141018';
        for (let i = 0; i < 6; i++) { const w = 0.022 + 0.008 * ((i * 7) % 3), x = -0.085 + i * 0.03; rrectP(g, x, -0.098 + 0.003 * Math.sin(i * 2.1), w, 0.024, 0.004); g.fillStyle = '#f4f1ea'; g.fill(); }
        const sun = g.createRadialGradient(0, 0.012, 0.01, 0, 0.012, 0.08); sun.addColorStop(0, '#ffe14a'); sun.addColorStop(1, '#ff8a1a');
        g.beginPath(); g.ellipse(0, 0.012, 0.085, 0.07, 0, 0, Math.PI * 2); g.fillStyle = sun; g.fill(); g.lineWidth = 0.0045; g.strokeStyle = DK; g.stroke();
        for (const s of [-1, 1]) { g.beginPath(); g.moveTo(-0.06, 0.06 * s + 0.012); g.lineTo(0.06, -0.06 * s + 0.012); g.lineCap = 'round'; g.lineWidth = 0.012; g.strokeStyle = '#f6f2e8'; g.stroke(); g.lineCap = 'butt'; }
        g.beginPath(); g.arc(0, 0.0, 0.034, Math.PI * 0.8, Math.PI * 2.2); g.lineTo(0.022, 0.036); g.lineTo(-0.022, 0.036); g.closePath(); g.fillStyle = '#f6f2e8'; g.fill(); g.lineWidth = 0.004; g.strokeStyle = DK; g.stroke();
        g.fillStyle = DK; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 0.013, 0.002, 0.009, 0.011, s * 0.3, 0, Math.PI * 2); g.fill(); }
        g.beginPath(); g.moveTo(-0.005, 0.022); g.lineTo(0.005, 0.022); g.lineTo(0, 0.013); g.closePath(); g.fill();
        g.lineWidth = 0.0028; g.strokeStyle = DK; for (const x of [-0.01, 0, 0.01]) { g.beginPath(); g.moveTo(x, 0.027); g.lineTo(x, 0.036); g.stroke(); }
        rawInk--; g.restore();
      } else if (L.print === 'tag') {
        // SENTAUR snA: a tiny original white squiggle mark on the left chest (no lettering)
        g.save(); g.translate(side ? cx + 0.03 : L.markL ? -0.11 : 0.072, top + 0.13); g.scale(side ? 0.6 : L.markL ? -1 : 1, 1); rawInk++;   // markL: the hosts are drawn mirrored (flipF), so the mark lands on screen-right
        g.beginPath(); g.moveTo(-0.03, 0.004); g.quadraticCurveTo(-0.022, -0.014, -0.012, 0.0); g.quadraticCurveTo(-0.002, 0.014, 0.008, -0.004); g.quadraticCurveTo(0.016, -0.016, 0.03, -0.002);
        g.lineCap = 'round'; g.lineWidth = 0.0085; g.strokeStyle = L.accent; g.stroke(); g.beginPath(); g.moveTo(-0.026, 0.016); g.lineTo(0.02, 0.013); g.lineWidth = 0.0045; g.stroke(); g.lineCap = 'butt';
        rawInk--; g.restore();
      } else if (L.print === 'silks') {
        // SENTAUR jokik: jockey silks - big diamonds (second) across the chest and a white number cloth (accent) with a star, no lettering
        g.save(); g.translate(cx, top + 0.19); g.scale(side ? 0.7 : 1, 1); rawInk++;
        for (const [x, y] of [[-0.12, -0.06], [0, -0.06], [0.12, -0.06], [-0.18, 0.05], [-0.06, 0.05], [0.06, 0.05], [0.18, 0.05], [-0.12, 0.16], [0, 0.16], [0.12, 0.16]] as [number, number][]) {
          g.beginPath(); g.moveTo(x, y - 0.052); g.lineTo(x + 0.046, y); g.lineTo(x, y + 0.052); g.lineTo(x - 0.046, y); g.closePath(); g.fillStyle = L.second; g.fill(); g.lineWidth = 0.005; g.strokeStyle = 'rgba(20,12,22,.75)'; g.stroke(); }
        rawInk--; g.restore();
      } else if (L.print === 'box') {
        // MONYET podcast monG: a tiny original white box mark on the left chest (three bars in a rounded square, no lettering)
        g.save(); g.translate(side ? cx + 0.03 : L.markL ? -0.11 : 0.072, top + 0.14); g.scale(side ? 0.6 : 1, 1); rawInk++;
        rrectP(g, -0.022, -0.018, 0.044, 0.036, 0.005); g.lineWidth = 0.0045; g.strokeStyle = L.accent; g.stroke();
        g.fillStyle = L.accent; for (const x of [-0.012, -0.002, 0.008]) g.fillRect(x, -0.01, 0.0045, 0.02);
        rawInk--; g.restore();
      } else if (L.print === 'cat') {
        // RICO: a small original yellow cat-face badge on the left chest (no lettering)
        g.save(); g.translate(side ? cx + 0.03 : 0.075, top + 0.15); g.scale(side ? 0.6 : 1, 1); rawInk++;
        const DK = '#141018';
        g.beginPath(); g.moveTo(-0.03, 0.016); g.lineTo(-0.033, -0.03); g.lineTo(-0.013, -0.015); g.lineTo(0.013, -0.015); g.lineTo(0.033, -0.03); g.lineTo(0.03, 0.016);
        g.quadraticCurveTo(0, 0.036, -0.03, 0.016); g.closePath(); g.fillStyle = L.accent; g.fill(); g.lineWidth = 0.004; g.strokeStyle = DK; g.stroke();
        g.fillStyle = DK; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 0.012, -0.002, 0.005, 0.007, 0, 0, Math.PI * 2); g.fill(); }
        g.fillStyle = '#ff7aa8'; g.beginPath(); g.moveTo(-0.004, 0.008); g.lineTo(0.004, 0.008); g.lineTo(0, 0.013); g.closePath(); g.fill();
        g.lineWidth = 0.002; g.strokeStyle = DK; for (const s of [-1, 1]) for (const dy of [-0.003, 0.004]) { g.beginPath(); g.moveTo(s * 0.012, 0.011); g.lineTo(s * 0.03, 0.011 + dy); g.stroke(); }
        rawInk--; g.restore();
      }
    } else if (L.outfit === 'kid') {
      // striped shirt, shorts, suspenders
      for (let y = top + 0.04; y < -0.1; y += 0.07) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-0.5, y, 1, 0.025); }
      band(-0.12, bot + 0.1, L.second);
      const sus = (x0: number, x1: number) => { g.beginPath(); g.moveTo(x0, top); g.lineTo(x1, -0.12); g.lineWidth = 0.032; g.strokeStyle = INK; g.stroke(); g.lineWidth = 0.02; g.strokeStyle = L.accent; g.stroke(); };
      if (back) { sus(-0.12, 0.08); sus(0.12, -0.08); }
      else if (side) sus(0.0, 0.07);
      else { sus(-0.1, -0.085); sus(0.1, 0.085); for (const x of [-0.085, 0.085]) { g.beginPath(); g.arc(x, -0.12, 0.012, 0, 7); fillInk(g, '#f2e3c0', 0.004); } }
    }
    if (L.outfit === 'koko') {   // USTADZ: baju koko - stand (mandarin) collar, button placket, optional embroidery; trousers, a checked sarung, or a long gamis (pants = main)
      const cx = side ? 0.085 : 0, hem = bot - 0.085;
      if (L.pants !== L.main) {
        band(hem, bot + 0.1, L.pants!);
        if (L.sarung) { g.save(); g.beginPath(); g.rect(-0.5, hem, 1, 0.2); g.clip(); g.fillStyle = L.sarung;
          for (let x = -0.5; x < 0.5; x += 0.06) g.fillRect(x, hem, 0.024, 0.2); g.globalAlpha = 0.55; for (let y = hem + 0.012; y < bot + 0.1; y += 0.045) g.fillRect(-0.5, y, 1, 0.018); g.restore();
          lineP([[-0.5, hem], [0.5, hem]]); }
      } else for (const x of [-0.14, 0.14]) lineP([[x * 0.7, top + 0.32], [x, bot]], 0.004, 'rgba(36,23,38,.22)');   // gamis folds
      if (back) { g.beginPath(); g.ellipse(0, top + 0.012, 0.085, 0.034, 0, 0, Math.PI); g.lineWidth = 0.022; g.strokeStyle = L.second; g.stroke(); g.lineWidth = 0.005; g.strokeStyle = INK; g.stroke(); }
      else {
        // stand collar: a band round the neck
        g.beginPath(); g.ellipse(cx, top + 0.006, side ? 0.05 : 0.082, side ? 0.034 : 0.04, 0, 0, Math.PI); g.lineWidth = 0.024; g.strokeStyle = INK; g.stroke(); g.lineWidth = 0.016; g.strokeStyle = L.second; g.stroke();
        // placket + buttons
        const px = cx + (side ? 0.03 : 0);
        g.beginPath(); g.rect(px - 0.02, top + 0.035, 0.04, 0.24); fillInk(g, L.second, 0.005);
        for (const y of [top + 0.07, top + 0.13, top + 0.19, top + 0.25]) { g.beginPath(); g.arc(px, y, 0.0095, 0, 7); fillInk(g, L.accent, 0.0035); }
        if (L.embro) {   // embroidered panels either side of the placket (small diamonds + a stitched border)
          for (const s of side ? [1] : [-1, 1]) { const ex = px + s * 0.05;
            lineP([[ex - 0.022, top + 0.04], [ex - 0.022, top + 0.33]], 0.0035, L.embro); lineP([[ex + 0.022, top + 0.04], [ex + 0.022, top + 0.33]], 0.0035, L.embro);
            for (let y = top + 0.06; y < top + 0.33; y += 0.04) { g.beginPath(); g.moveTo(ex, y - 0.015); g.lineTo(ex + 0.014, y); g.lineTo(ex, y + 0.015); g.lineTo(ex - 0.014, y); g.closePath(); g.fillStyle = L.embro; g.fill(); } }
        }
        if (!side) { g.beginPath(); g.rect(-0.15, top + 0.14, 0.06, 0.006); g.fillStyle = 'rgba(36,23,38,.45)'; g.fill(); }   // chest pocket slit
      }
      if (L.pants !== L.main) lineP([[-0.5, hem - 0.002], [0.5, hem - 0.002]], 0.006);
    }
    if (L.kebet && !back) {   // KEBET: the shirt rolled up to the chest, a round bare belly with a navel over the sarung
      const hem = bot - 0.085, ry = L.bare ? top - 0.2 : top + (hem - top) * 0.42, cx = side ? 0.06 : 0;
      g.beginPath(); g.rect(-0.5, ry, 1, hem - ry); g.fillStyle = L.skin; g.fill();
      g.beginPath(); g.ellipse(cx + (side ? 0.05 : 0), (ry + hem) / 2 + 0.01, side ? 0.12 : 0.2, (hem - ry) * 0.42, 0, 0, 7); g.fillStyle = 'rgba(255,240,220,.28)'; g.fill();   // belly sheen
      g.beginPath(); g.ellipse(cx + (side ? 0.1 : 0), (ry + hem) / 2 + 0.025, 0.011, 0.016, 0, 0, 7); g.fillStyle = 'rgba(90,40,20,.7)'; g.fill();   // navel
      if (L.bare) {   // no shirt at all: a soft chest line and two nipples over the bare torso
        if (!side) { for (const x of [-0.1, 0.1]) { g.beginPath(); g.arc(x, top + 0.13, 0.011, 0, 7); g.fillStyle = 'rgba(150,80,60,.75)'; g.fill(); }
          g.beginPath(); g.moveTo(-0.17, top + 0.17); g.quadraticCurveTo(-0.08, top + 0.2, 0, top + 0.16); g.quadraticCurveTo(0.08, top + 0.2, 0.17, top + 0.17); g.lineWidth = 0.005; g.strokeStyle = 'rgba(36,23,38,.3)'; g.stroke(); }
      } else {
      g.beginPath(); g.moveTo(-0.5, ry + 0.006); g.bezierCurveTo(-0.2, ry + 0.03, 0.2, ry - 0.012, 0.5, ry + 0.012); g.lineTo(0.5, ry - 0.035); g.bezierCurveTo(0.2, ry - 0.055, -0.2, ry - 0.02, -0.5, ry - 0.04); g.closePath();
      g.fillStyle = L.main; g.fill(); g.lineWidth = thin; g.strokeStyle = INK; g.stroke();   // the rolled fabric
      for (const x of [-0.24, -0.1, 0.05, 0.19]) lineP([[x, ry - 0.03], [x + 0.025, ry + 0.012]], 0.004, 'rgba(36,23,38,.45)');
      }
      lineP([[-0.5, hem], [0.5, hem]], thin);
    }
    if (L.robe && !back) { // MONGOL: deel robe - a contrasting crossover trim from the shoulder to the sash
      const x0 = side ? 0.03 : -0.14, x1 = side ? 0.13 : 0.13;
      g.beginPath(); g.moveTo(x0 - 0.02, top + 0.01); g.lineTo(x0 + 0.03, top + 0.01); g.lineTo(x1 + 0.02, -0.215); g.lineTo(x1 - 0.035, -0.215); g.closePath(); fillInk(g, L.second, 0.005);
    }
    if (L.chain && !back) { // OPE: thick gold rope chain with a big round medallion, low on the chest
      const cx = side ? 0.085 : 0, wx = side ? 0.05 : 0.088;
      for (let i = 0; i <= 14; i++) { const a = Math.PI * (0.08 + 0.84 * i / 14); g.beginPath(); g.ellipse(cx + Math.cos(a) * wx, top + 0.02 + Math.sin(a) * 0.15, 0.011, 0.0075, a + 0.6, 0, 7); fillInk(g, i % 2 ? '#ffd84a' : '#e8a81a', 0.003); }
      g.beginPath(); g.arc(cx, top + 0.19, 0.03, 0, 7); fillInk(g, '#ffd23a', 0.005); g.beginPath(); g.arc(cx, top + 0.19, 0.017, 0, 7); g.lineWidth = 0.004; g.strokeStyle = '#b8801a'; g.stroke();
      g.beginPath(); g.ellipse(cx - 0.01, top + 0.18, 0.008, 0.005, -0.5, 0, 7); g.fillStyle = 'rgba(255,255,255,.8)'; g.fill();
    }
    if (L.pearls && !back) { // PACAR: pearl necklace over the collar
      const cx = side ? 0.085 : 0, wx = side ? 0.055 : 0.095;
      for (let i = 0; i <= 10; i++) { const a = Math.PI * (0.1 + 0.8 * i / 10); g.beginPath(); g.arc(cx + Math.cos(a) * wx, top + 0.022 + Math.sin(a) * 0.088, 0.0105, 0, 7); fillInk(g, '#fffaf0', 0.0035); }
      g.beginPath(); g.arc(cx, top + 0.122, 0.016, 0, 7); fillInk(g, L.accent, 0.004);
    }
    if (L.studs && !back) { // punk jacket: silver studs on the lapels and shoulders
      for (const [x, y] of [[-0.2, top + 0.05], [-0.15, top + 0.09], [-0.11, top + 0.14], [0.11, top + 0.14], [0.15, top + 0.09], [0.2, top + 0.05], [-0.18, -0.2], [0.18, -0.2], [-0.24, top + 0.2], [0.24, top + 0.2]])
        { g.beginPath(); g.moveTo(x - 0.016, y + 0.012); g.lineTo(x, y - 0.02); g.lineTo(x + 0.016, y + 0.012); g.closePath(); fillInk(g, '#d8dde6', 0.004); }
    }
    if (L.lux && !back && view !== 'side') { // WAPRES: state suit - gold pocket square, red-white pin on the right lapel, gold tie bar
      g.beginPath(); g.moveTo(-0.137, top + 0.166); g.lineTo(-0.118, top + 0.118); g.lineTo(-0.1, top + 0.142); g.lineTo(-0.084, top + 0.114); g.lineTo(-0.068, top + 0.166); g.closePath(); fillInk(g, '#ffd23a', 0.005);
      g.beginPath(); g.rect(0.092, top + 0.094, 0.036, 0.013); g.fillStyle = '#e8322a'; g.fill(); g.beginPath(); g.rect(0.092, top + 0.107, 0.036, 0.013); g.fillStyle = '#ffffff'; g.fill();
      g.beginPath(); g.rect(0.092, top + 0.094, 0.036, 0.026); g.lineWidth = 0.004; g.strokeStyle = INK; g.stroke();
      g.beginPath(); g.rect(-0.032, top + 0.128, 0.064, 0.011); fillInk(g, '#ffe27a', 0.003);
    }
    if (L.ear && !back) { // WAPRES: guard earpiece - a clear coiled cord running up from the collar on the right
      const x0 = view === 'side' ? 0.02 : 0.16; g.beginPath();
      for (let i = 0; i <= 30; i++) { const u = i / 30; const x = x0 + 0.014 * Math.sin(u * 22) + 0.02 * u, y = top + 0.13 - 0.17 * u; if (i) g.lineTo(x, y); else g.moveTo(x, y); }
      g.lineWidth = 0.0055; g.strokeStyle = 'rgba(214,228,244,.95)'; g.stroke();
    }
    g.restore();
    celBand(g, P, 0.035, -0.02);
    g.beginPath(); P(); inkS(g);
    if (L.jubah && view === 'back') { rawInk++; jubahSK(g, top, bot, wt, wb, view, L.jubah, INK, L.num); rawInk--; }   // SEKUT
  });
}

// ---------- head (anchor = head centre); hair painted into the head texture ----------
/** BEDUL / PACAR: long styles hang below the jaw ('gondrong' = shoulder-length mane, 'long' = long straight hair) */
const LONGH = (L: Look) => L.hairStyle === 'gondrong' || L.hairStyle === 'long' || L.hairStyle === 'mullet';
const hairLen = (L: Look) => L.hairStyle === 'long' ? 1.45 : L.hairStyle === 'mullet' ? 1.34 : 1.12;
/** BEDUL: full beard (front / side): a U band from the sideburns round the chin, the mouth area kept clear; over the face, under the hair */
function beardPaint(g: G, L: Look, rx: number, ry: number, view: View, P: () => void) {
  const B = () => {
    if (view === 'side') {
      g.moveTo(-rx * 0.06, -ry * 0.12); g.quadraticCurveTo(rx * 0.18, ry * 0.08, rx * 0.3, ry * 0.3);
      g.quadraticCurveTo(rx * 0.34, ry * 0.64, rx * 0.62, ry * 0.65); g.quadraticCurveTo(rx * 0.95, ry * 0.66, rx * 1.4, ry * 0.48);
      g.lineTo(rx * 1.4, ry * 1.6); g.lineTo(-rx * 1.4, ry * 1.6); g.lineTo(-rx * 1.4, -ry * 0.12);
    } else {
      g.moveTo(-rx * 1.3, -ry * 0.14); g.lineTo(-rx * 0.82, -ry * 0.06);
      g.quadraticCurveTo(-rx * 0.6, ry * 0.12, -rx * 0.34, ry * 0.24);
      g.quadraticCurveTo(-rx * 0.3, ry * 0.64, 0, ry * 0.67);
      g.quadraticCurveTo(rx * 0.3, ry * 0.64, rx * 0.34, ry * 0.24);
      g.quadraticCurveTo(rx * 0.6, ry * 0.12, rx * 0.82, -ry * 0.06); g.lineTo(rx * 1.3, -ry * 0.14);
      g.lineTo(rx * 1.3, ry * 1.6); g.lineTo(-rx * 1.3, ry * 1.6);
    }
    g.closePath();
  };
  g.save(); g.beginPath(); P(); g.clip();
  if (L.trim) { g.translate(0, ry * (view === 'side' ? 0.14 : 0.2)); g.scale(0.9, 0.82); }   // MESSI: a trimmed beard (jaw + chin, the cheeks stay clear)
  g.beginPath(); B(); g.fillStyle = L.hair; g.fill();
  g.beginPath(); B(); g.lineWidth = 0.0075; g.strokeStyle = INK; g.stroke();
  const HL = 'rgba(255,255,255,.2)';
  if (view === 'side') for (const [x, y] of [[0.1, 0.55], [0.3, 0.8], [0.55, 0.85], [0.8, 0.78]]) brush(g, [rx * x, ry * (y - 0.12)], [rx * (x + 0.04), ry * y], [rx * (x - 0.02), ry * (y + 0.1)], 0.002, 0.006, 0.001, HL);
  else for (const x of [-0.62, -0.36, -0.12, 0.12, 0.36, 0.62]) { const d = Math.abs(x) * 0.3; brush(g, [rx * x, ry * (0.7 - d)], [rx * x * 1.05, ry * (0.84 - d)], [rx * x * 0.95, ry * (0.96 - d)], 0.002, 0.006, 0.001, HL); }
  g.restore();
  g.beginPath(); P(); inkS(g);
}
/** USTADZ: thin chinstrap beard along the jaw + a small goatee tuft (front / side), clipped to the head */
function goateePaint(g: G, L: Look, rx: number, ry: number, view: View, P: () => void) {
  g.save(); g.beginPath(); P(); g.clip(); g.lineCap = 'round'; g.strokeStyle = L.hair; g.fillStyle = L.hair;
  if (L.chinTuft) {   // RONALDO TEBET: only a small goatee on the chin with a soul patch, no jaw line
    const x = view === 'side' ? rx * 0.6 : 0; g.beginPath(); g.moveTo(x - rx * 0.17, ry * 0.8); g.quadraticCurveTo(x, ry * 0.73, x + rx * 0.17, ry * 0.8); g.quadraticCurveTo(x + rx * 0.15, ry * 1.04, x, ry * 1.06); g.quadraticCurveTo(x - rx * 0.15, ry * 1.04, x - rx * 0.17, ry * 0.8); g.closePath(); g.fill();
    g.beginPath(); ell(g, x, ry * 0.67, rx * 0.045, ry * 0.045); g.fill(); g.restore(); g.beginPath(); P(); inkS(g); return; }
  if (view === 'side') { g.beginPath(); g.moveTo(-rx * 0.12, -ry * 0.06); g.quadraticCurveTo(rx * 0.12, ry * 0.86, rx * 0.72, ry * 0.76); g.lineWidth = 0.02; g.stroke();
    g.beginPath(); ell(g, rx * 0.6, ry * 0.86, rx * 0.15, ry * 0.15); g.fill(); }
  else if (L.trim) { g.beginPath(); g.moveTo(-rx * 0.2, ry * 0.74); g.quadraticCurveTo(0, ry * 0.66, rx * 0.2, ry * 0.74); g.quadraticCurveTo(rx * 0.24, ry * 1.02, 0, ry * 1.06); g.quadraticCurveTo(-rx * 0.24, ry * 1.02, -rx * 0.2, ry * 0.74); g.closePath(); g.fill(); }   // SENTAUR: only a chin tuft
  else { g.beginPath(); g.moveTo(-rx * 0.95, -ry * 0.04); g.quadraticCurveTo(-rx * 0.74, ry * 0.78, 0, ry * 0.93); g.quadraticCurveTo(rx * 0.74, ry * 0.78, rx * 0.95, -ry * 0.04); g.lineWidth = 0.02; g.stroke();
    g.beginPath(); ell(g, 0, ry * 0.88, rx * 0.19, ry * 0.16); g.fill(); }
  g.restore(); g.beginPath(); P(); inkS(g);
}
function hairFront(g: G, L: Look, rx: number, ry: number) {
  const st = L.hairStyle, col = L.hair;
  g.beginPath(); hairFront2(g, L, rx, ry); g.fillStyle = col; g.fill();
  const P = () => hairFront2(g, L, rx, ry);
  dynBand(g, P, 0.03, 0.02, '#c9bccc'); g.beginPath(); P(); inkS(g);   // FACE-AGENT: dynBand()
  // strands
  g.lineWidth = 0.0055; g.strokeStyle = 'rgba(36,23,38,.55)';
  const SC = 'rgba(36,23,38,.55)';   // SHAPE: strands are tapered brush strokes that follow the swoop
  if (st === 'part' || st === 'slick' || st === 'kid' || st === 'mullet') { brush(g, [-rx * 0.26, -ry * 0.86], [rx * 0.25, -ry * 0.82], [rx * 0.62, -ry * 0.48], 0.002, 0.009, 0.001, SC); brush(g, [-rx * 0.05, -ry * 1.0], [rx * 0.5, -ry * 0.92], [rx * 0.86, -ry * 0.55], 0.002, 0.007, 0.001, SC); }
  if (st === 'slick') { g.beginPath(); g.moveTo(-rx * 0.5, -ry * 0.85); g.quadraticCurveTo(0, -ry * 1.05, rx * 0.5, -ry * 0.88); g.lineWidth = 0.012; g.strokeStyle = 'rgba(255,255,255,.35)'; g.stroke(); }
  if (st === 'bob' || st === 'wave' || st === 'bun') { brush(g, [rx * 0.22, -ry * 0.82], [-rx * 0.35, -ry * 0.75], [-rx * 0.85, -ry * 0.2], 0.002, 0.008, 0.001, SC); brush(g, [rx * 0.32, -ry * 0.8], [rx * 0.8, -ry * 0.7], [rx * 0.98, -ry * 0.15], 0.002, 0.007, 0.001, SC); }
  if (st === 'wave') { g.lineWidth = 0.007; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * rx * 1.05, -ry * 0.1); g.quadraticCurveTo(s * rx * 0.92, ry * 0.05, s * rx * 1.08, ry * 0.2); g.quadraticCurveTo(s * rx * 1.2, ry * 0.32, s * rx * 1.0, ry * 0.45); g.stroke(); } }
  if (st === 'ikal') {   // SENTAUR snC: S-shaped wave strokes + a soft shine
    for (const [x0, y0, x1, y1, x2, y2] of [[0.18, -0.88, -0.2, -0.98, -0.5, -0.62], [0.1, -1.02, -0.5, -1.0, -0.82, -0.5], [0.26, -0.92, 0.62, -0.92, 0.82, -0.52], [0.34, -1.04, 0.86, -0.98, 1.0, -0.4], [-1.02, -0.34, -1.12, -0.1, -0.98, 0.14], [1.02, -0.3, 1.14, -0.06, 1.0, 0.16]] as number[][])
      brush(g, [rx * x0, ry * y0], [rx * x1, ry * y1], [rx * x2, ry * y2], 0.002, 0.009, 0.001, SC);
    brush(g, [-rx * 0.72, -ry * 0.9], [-rx * 0.4, -ry * 1.12], [-rx * 0.05, -ry * 1.06], 0.003, 0.014, 0.002, 'rgba(255,255,255,.26)'); }
  if (st === 'gondrong') { for (const s of [-1, 1]) { brush(g, [s * rx * 0.08, -ry * 0.82], [s * rx * 0.72, -ry * 0.62], [s * rx * 0.96, ry * 0.4], 0.002, 0.008, 0.001, SC); brush(g, [s * rx * 0.25, -ry * 0.92], [s * rx * 1.0, -ry * 0.72], [s * rx * 1.1, ry * 0.3], 0.002, 0.007, 0.001, SC); brush(g, [s * rx * 0.9, ry * 0.3], [s * rx * 0.96, ry * 0.75], [s * rx * 0.92, ry * 1.0], 0.002, 0.006, 0.001, SC); }
    brush(g, [-rx * 0.55, -ry * 0.82], [-rx * 0.25, -ry * 0.98], [-rx * 0.05, -ry * 0.9], 0.003, 0.012, 0.002, 'rgba(255,255,255,.25)'); }
  if (st === 'long') { brush(g, [rx * 0.2, -ry * 0.8], [-rx * 0.3, -ry * 0.62], [-rx * 0.7, -ry * 0.25], 0.002, 0.008, 0.001, SC); brush(g, [rx * 0.3, -ry * 0.78], [rx * 0.8, -ry * 0.62], [rx * 0.96, ry * 0.1], 0.002, 0.007, 0.001, SC);
    for (const s of [-1, 1]) { brush(g, [s * rx * 0.96, ry * 0.0], [s * rx * 1.02, ry * 0.7], [s * rx * 0.9, ry * 1.3], 0.002, 0.007, 0.001, SC); brush(g, [s * rx * 1.1, -ry * 0.2], [s * rx * 1.16, ry * 0.5], [s * rx * 0.98, ry * 1.2], 0.002, 0.006, 0.001, SC); }
    brush(g, [-rx * 0.62, -ry * 0.78], [-rx * 0.2, -ry * 1.0], [rx * 0.1, -ry * 0.98], 0.003, 0.014, 0.002, 'rgba(255,255,255,.28)'); }
  if (st === 'pompadour') {   // the rolled wave of the quiff, comb lines swept up and back, broad glossy shine ("klimis")
    brush(g, [-rx * 0.78, -ry * 0.66], [-rx * 0.05, -ry * 1.5], [rx * 0.86, -ry * 0.98], 0.002, 0.011, 0.001, SC);
    brush(g, [-rx * 0.9, -ry * 0.42], [-rx * 0.8, -ry * 1.05], [-rx * 0.3, -ry * 1.36], 0.002, 0.007, 0.001, SC);
    brush(g, [rx * 0.5, -ry * 0.7], [rx * 0.9, -ry * 0.82], [rx * 0.92, -ry * 1.1], 0.002, 0.007, 0.001, SC);
    brush(g, [-rx * 0.52, -ry * 1.24], [-rx * 0.05, -ry * 1.56], [rx * 0.55, -ry * 1.44], 0.003, 0.022, 0.003, 'rgba(255,255,255,.6)');
    brush(g, [-rx * 0.58, -ry * 0.86], [-rx * 0.2, -ry * 1.16], [rx * 0.3, -ry * 1.12], 0.002, 0.012, 0.002, 'rgba(255,255,255,.36)');
    brush(g, [-rx * 0.95, -ry * 0.08], [-rx * 1.0, -ry * 0.4], [-rx * 0.88, -ry * 0.7], 0.002, 0.007, 0.001, 'rgba(255,255,255,.32)');
    brush(g, [rx * 0.95, -ry * 0.08], [rx * 1.0, -ry * 0.4], [rx * 0.88, -ry * 0.7], 0.002, 0.006, 0.001, 'rgba(255,255,255,.22)'); }
  if (st === 'crop') {   // short upward flicks + a bleached shine, darker roots at the parting
    for (const x of [-0.6, -0.34, -0.08, 0.18, 0.44, 0.66]) brush(g, [rx * x, -ry * 0.62], [rx * (x + 0.03), -ry * 0.82], [rx * (x + 0.07), -ry * 1.0], 0.002, 0.007, 0.001, SC);
    brush(g, [-rx * 0.5, -ry * 0.92], [-rx * 0.1, -ry * 1.1], [rx * 0.4, -ry * 0.98], 0.003, 0.016, 0.002, 'rgba(255,255,255,.5)');
    brush(g, [-rx * 0.2, -ry * 0.66], [-rx * 0.05, -ry * 0.78], [rx * 0.12, -ry * 0.7], 0.002, 0.008, 0.001, 'rgba(120,80,30,.45)'); }
  if (st === 'kid') { for (const [x, a] of [[-0.3, -0.5], [0.0, 0], [0.32, 0.5]]) { g.save(); g.translate(rx * x, -ry * 1.04); g.rotate(a); g.beginPath(); g.moveTo(-0.025, 0.02); g.lineTo(0.0, -0.05); g.lineTo(0.025, 0.02); g.closePath(); fillInk(g, col, 0.009); g.restore(); } }
}
// path-only twin of hairFront (for the cel band + outline)
function hairFront2(g: G, L: Look, rx: number, ry: number) {
  const st = L.hairStyle;
  if (st === 'bob' || st === 'wave') {
    g.moveTo(-rx * 1.14, ry * 0.5); g.quadraticCurveTo(-rx * 1.24, -ry * 0.2, -rx * 1.06, -ry * 0.25);
    g.ellipse(0, -ry * 0.1, rx * 1.08, ry * 1.02, 0, Math.PI * 1.03, Math.PI * 1.97);
    g.quadraticCurveTo(rx * 1.24, -ry * 0.2, rx * 1.14, ry * 0.5); g.lineTo(rx * 1.24, ry * 0.66); g.quadraticCurveTo(rx * 0.98, ry * 0.6, rx * 0.8, ry * 0.46);
    g.quadraticCurveTo(rx * 0.84, -ry * 0.05, rx * 0.6, -ry * 0.48); g.lineTo(rx * 0.28, -ry * 0.74);   // SHAPE: side part notch + swept bang
    g.quadraticCurveTo(-rx * 0.1, -ry * 0.36, -rx * 0.68, -ry * 0.28); g.quadraticCurveTo(-rx * 0.86, -ry * 0.05, -rx * 0.8, ry * 0.46);
    g.quadraticCurveTo(-rx * 0.98, ry * 0.6, -rx * 1.24, ry * 0.66); g.lineTo(-rx * 1.14, ry * 0.5);
  } else if (st === 'ikal') {
    // SENTAUR snC: wavy medium hair - a bumpy, voluminous cloud down to the ears, an off-centre parting with two swept, wavy bangs
    const Q: [number, number][] = [[-1.0, 0.34], [-1.2, 0.2], [-1.12, -0.02], [-1.25, -0.24], [-1.13, -0.46], [-1.2, -0.72], [-0.98, -0.88], [-0.86, -1.1], [-0.56, -1.12], [-0.34, -1.3], [-0.04, -1.2], [0.24, -1.31], [0.48, -1.16], [0.78, -1.14], [0.94, -0.92], [1.16, -0.76], [1.14, -0.5], [1.26, -0.26], [1.12, -0.04], [1.2, 0.2], [1.0, 0.34],
      [0.88, 0.2], [0.93, -0.06], [0.8, -0.3], [0.64, -0.42], [0.5, -0.4], [0.32, -0.62], [0.2, -0.86], [0.08, -0.6], [-0.12, -0.42], [-0.34, -0.5], [-0.5, -0.32], [-0.68, -0.38], [-0.8, -0.18], [-0.92, -0.06], [-0.88, 0.2]];
    const n = Q.length, M = (i: number): [number, number] => [(Q[i % n][0] + Q[(i + 1) % n][0]) / 2 * rx, (Q[i % n][1] + Q[(i + 1) % n][1]) / 2 * ry];
    const [sx, sy] = M(n - 1); g.moveTo(sx, sy); for (let i = 0; i < n; i++) { const [x, y] = M(i); g.quadraticCurveTo(Q[i][0] * rx, Q[i][1] * ry, x, y); }
  } else if (st === 'gondrong') {
    // BEDUL: shoulder-length mane, middle part: two curtains frame the face and fall past the jaw into the beard
    const lb = 1.12;
    g.moveTo(-rx * 1.06, ry * lb); g.quadraticCurveTo(-rx * 1.26, ry * 0.45, -rx * 1.1, -ry * 0.16);
    g.ellipse(0, -ry * 0.08, rx * 1.1, ry * 1.06, 0, Math.PI * 1.03, Math.PI * 1.97);
    g.quadraticCurveTo(rx * 1.26, ry * 0.45, rx * 1.06, ry * lb);
    g.lineTo(rx * 0.94, ry * (lb - 0.12)); g.lineTo(rx * 0.86, ry * (lb - 0.02)); g.lineTo(rx * 0.8, ry * (lb - 0.16));
    g.quadraticCurveTo(rx * 0.84, ry * 0.4, rx * 0.8, ry * 0.05); g.quadraticCurveTo(rx * 0.72, -ry * 0.38, rx * 0.34, -ry * 0.56);
    g.quadraticCurveTo(rx * 0.1, -ry * 0.66, 0, -ry * 0.86); g.quadraticCurveTo(-rx * 0.1, -ry * 0.66, -rx * 0.34, -ry * 0.56);
    g.quadraticCurveTo(-rx * 0.72, -ry * 0.38, -rx * 0.8, ry * 0.05); g.quadraticCurveTo(-rx * 0.84, ry * 0.4, -rx * 0.8, ry * (lb - 0.16));
    g.lineTo(-rx * 0.86, ry * (lb - 0.02)); g.lineTo(-rx * 0.94, ry * (lb - 0.12)); g.lineTo(-rx * 1.06, ry * lb);
  } else if (st === 'long') {
    // PACAR: long straight hair over the shoulders, side part with a swept fringe
    const lb = 1.45;
    g.moveTo(-rx * 0.98, ry * lb); g.quadraticCurveTo(-rx * 1.3, ry * 0.45, -rx * 1.1, -ry * 0.16);
    g.ellipse(0, -ry * 0.08, rx * 1.1, ry * 1.06, 0, Math.PI * 1.03, Math.PI * 1.97);
    g.quadraticCurveTo(rx * 1.3, ry * 0.45, rx * 0.98, ry * lb);
    g.lineTo(rx * 0.88, ry * (lb - 0.1)); g.lineTo(rx * 0.8, ry * (lb - 0.02)); g.lineTo(rx * 0.72, ry * (lb - 0.13));
    g.quadraticCurveTo(rx * 0.82, ry * 0.5, rx * 0.8, ry * 0.02); g.quadraticCurveTo(rx * 0.7, -ry * 0.42, rx * 0.36, -ry * 0.62);
    g.lineTo(rx * 0.24, -ry * 0.86);
    g.quadraticCurveTo(rx * 0.0, -ry * 0.5, -rx * 0.56, -ry * 0.3); g.quadraticCurveTo(-rx * 0.8, -ry * 0.18, -rx * 0.8, ry * 0.12);
    g.quadraticCurveTo(-rx * 0.82, ry * 0.6, -rx * 0.72, ry * (lb - 0.13));
    g.lineTo(-rx * 0.8, ry * (lb - 0.02)); g.lineTo(-rx * 0.88, ry * (lb - 0.1)); g.lineTo(-rx * 0.98, ry * lb);
  } else if (st === 'pompadour') {
    // BEDUL (revised): slick rock'n'roll pompadour - sides combed tight to the head, a tall quiff rolled up and over, peaking front-centre
    g.moveTo(-rx * 0.99, ry * 0.02); g.lineTo(-rx * 1.02, -ry * 0.14);
    g.quadraticCurveTo(-rx * 1.07, -ry * 0.5, -rx * 0.92, -ry * 0.8);
    g.bezierCurveTo(-rx * 0.86, -ry * 1.26, -rx * 0.26, -ry * 1.66, rx * 0.3, -ry * 1.58);
    g.bezierCurveTo(rx * 0.86, -ry * 1.5, rx * 1.1, -ry * 1.16, rx * 0.93, -ry * 0.88);
    g.quadraticCurveTo(rx * 1.07, -ry * 0.5, rx * 0.99, ry * 0.02);
    g.lineTo(rx * 0.86, -ry * 0.18); g.quadraticCurveTo(rx * 0.84, -ry * 0.5, rx * 0.6, -ry * 0.64);
    g.quadraticCurveTo(rx * 0.2, -ry * 0.78, -rx * 0.3, -ry * 0.66);
    g.quadraticCurveTo(-rx * 0.8, -ry * 0.52, -rx * 0.86, -ry * 0.18); g.lineTo(-rx * 0.99, ry * 0.02);
  } else if (st === 'crop') {
    // WANCOY: short bleached crop - a textured top with small tufts and a jagged fringe; the sides are faded short (stubble painted in headTex)
    g.moveTo(-rx * 0.98, -ry * 0.3); g.quadraticCurveTo(-rx * 1.06, -ry * 0.62, -rx * 0.88, -ry * 0.86);
    for (const [x, y] of [[-0.72, -1.02], [-0.56, -1.0], [-0.46, -1.15], [-0.28, -1.07], [-0.12, -1.21], [0.04, -1.09], [0.22, -1.2], [0.36, -1.05], [0.54, -1.1], [0.7, -0.99]] as [number, number][]) g.lineTo(rx * x, ry * y);
    g.lineTo(rx * 0.88, -ry * 0.86); g.quadraticCurveTo(rx * 1.06, -ry * 0.62, rx * 0.98, -ry * 0.3);
    for (const [x, y] of [[0.8, -0.42], [0.62, -0.5], [0.46, -0.44], [0.3, -0.56], [0.12, -0.49], [-0.04, -0.6], [-0.2, -0.51], [-0.36, -0.6], [-0.52, -0.5], [-0.7, -0.53], [-0.84, -0.42]] as [number, number][]) g.lineTo(rx * x, ry * y);
    g.lineTo(-rx * 0.98, -ry * 0.3);
  } else if (st === 'bun') {
    g.moveTo(-rx * 1.0, -ry * 0.02); g.ellipse(0, -ry * 0.06, rx * 1.04, ry * 1.0, 0, Math.PI * 1.0, Math.PI * 2.0);
    g.quadraticCurveTo(rx * 0.95, -ry * 0.5, rx * 0.45, -ry * 0.55); g.quadraticCurveTo(rx * 0.12, -ry * 0.6, 0, -ry * 0.78);
    g.quadraticCurveTo(-rx * 0.12, -ry * 0.6, -rx * 0.45, -ry * 0.55); g.quadraticCurveTo(-rx * 0.95, -ry * 0.5, -rx * 1.0, -ry * 0.02);
  } else {
    // SHAPE: off-centre parting (x = -0.3 rx) with a sharp notch, a fringe that swoops to a pointed lock at the right temple,
    // a short pointed lock left of the part and pointed sideburns (was a symmetric rounded scallop)
    // FACES: under a hat the sides stop high (short pointed sideburn) -> no "wig / ear-muff" flaps below the brim
    const hi = st === 'slick' ? 0.08 : L.hat ? 0.24 : 0, k = st === 'kid' ? 1.06 : 1.03;
    g.moveTo(-rx * 1.0, ry * (0.06 - hi)); g.lineTo(-rx * k, -ry * 0.08); g.ellipse(0, -ry * 0.08, rx * k, ry * k, 0, Math.PI * 1.0, Math.PI * 2.0);
    g.lineTo(rx * 0.99, ry * (0.04 - hi)); g.quadraticCurveTo(rx * 0.9, -ry * (0.2 + hi), rx * 0.8, -ry * (0.36 + hi));
    g.quadraticCurveTo(rx * 0.35, -ry * (0.34 + hi), -rx * 0.14, -ry * (0.6 + hi));
    g.lineTo(-rx * 0.3, -ry * (0.76 + hi));
    g.quadraticCurveTo(-rx * 0.4, -ry * (0.6 + hi), -rx * 0.52, -ry * (0.47 + hi));
    g.quadraticCurveTo(-rx * 0.66, -ry * (0.62 + hi), -rx * 0.84, -ry * (0.5 + hi));
    g.quadraticCurveTo(-rx * 0.92, -ry * (0.25 + hi), -rx * 1.0, ry * (0.06 - hi));
  }
  g.closePath();
}
/** side view: hair covers top + back (face points +x); back view: hair covers everything but the nape */
function hairSideBack(g: G, L: Look, rx: number, ry: number, view: View) {
  const P = () => {
    if (view === 'back') {
      if (LONGH(L)) { const lb = hairLen(L); g.moveTo(-rx * 1.02, ry * lb); g.quadraticCurveTo(-rx * 1.28, ry * 0.45, -rx * 1.1, -ry * 0.12);
        g.ellipse(0, -ry * 0.08, rx * 1.1, ry * 1.05, 0, Math.PI * 1.01, Math.PI * 1.99); g.quadraticCurveTo(rx * 1.28, ry * 0.45, rx * 1.02, ry * lb);
        for (let i = 1; i < 8; i++) g.lineTo(rx * (1.02 - 2.04 * i / 8), ry * (lb - (i % 2 ? 0.1 : 0) + 0.03 * Math.sin(i * 1.7))); }
      else if (L.hairStyle === 'bob' || L.hairStyle === 'wave') { g.moveTo(-rx * 1.14, ry * 0.5); g.ellipse(0, -ry * 0.08, rx * 1.12, ry * 1.04, 0, Math.PI * 0.85, Math.PI * 2.15); g.lineTo(rx * 0.5, ry * 0.42); g.lineTo(0, ry * 0.56); g.lineTo(-rx * 0.5, ry * 0.42); g.closePath(); }
      else { // FACES: ref back of head = white ball under a dark hair CAP: lower edge at ear height with a pointed nape, crown whorl
        const lo = L.hat ? 0.36 : 0.4;   // rounded hairline below the equator, short point at the nape (no up-notch -> no "mask")
        const pq = L.hairStyle === 'pompadour'; g.moveTo(-rx * 1.0, ry * lo); g.ellipse(0, -ry * (pq ? 0.18 : 0.04), rx * 1.04, ry * (pq ? 1.2 : 1.0), 0, Math.PI * 0.97, Math.PI * 2.03);
        g.quadraticCurveTo(rx * 0.6, ry * (lo + 0.24), rx * 0.12, ry * (lo + 0.3)); g.lineTo(0, ry * (lo + 0.38)); g.lineTo(-rx * 0.12, ry * (lo + 0.3));
        g.quadraticCurveTo(-rx * 0.6, ry * (lo + 0.24), -rx * 1.0, ry * lo); }
    } else if (L.hairStyle === 'ikal') {   // SENTAUR snC: the wavy cloud from the side - bumpy crown + nape, a bang swept over the forehead, covers the ear
      const Q: [number, number][] = [[0.8, -0.6], [0.5, -0.5], [0.3, -0.24], [0.1, -0.1], [0.12, 0.2], [-0.06, 0.36], [-0.12, 0.6], [-0.36, 0.52], [-0.54, 0.72], [-0.76, 0.56], [-0.98, 0.6], [-1.02, 0.34], [-1.2, 0.18], [-1.1, -0.06], [-1.25, -0.28], [-1.12, -0.5], [-1.18, -0.76], [-0.92, -0.92], [-0.8, -1.14], [-0.5, -1.13], [-0.28, -1.31], [0.02, -1.2], [0.3, -1.32], [0.54, -1.15], [0.84, -1.14], [0.96, -0.9], [1.08, -0.74], [0.96, -0.56]];
      const n = Q.length, M = (i: number): [number, number] => [(Q[i % n][0] + Q[(i + 1) % n][0]) / 2 * rx, (Q[i % n][1] + Q[(i + 1) % n][1]) / 2 * ry];
      const [sx, sy] = M(n - 1); g.moveTo(sx, sy); for (let i = 0; i < n; i++) { const [x, y] = M(i); g.quadraticCurveTo(Q[i][0] * rx, Q[i][1] * ry, x, y); }
    } else if (L.hairStyle === 'pompadour') {   // BEDUL (revised): the quiff juts up and forward over the forehead; short slicked back and sides
      g.moveTo(rx * 0.66, -ry * 0.66);
      g.quadraticCurveTo(rx * 0.25, -ry * 0.42, -rx * 0.08, -ry * 0.22);
      g.quadraticCurveTo(-rx * 0.26, ry * 0.05, -rx * 0.42, ry * 0.5); g.lineTo(-rx * 0.86, ry * 0.52); g.quadraticCurveTo(-rx * 1.04, ry * 0.3, -rx * 1.08, -ry * 0.05);
      g.bezierCurveTo(-rx * 1.12, -ry * 0.75, -rx * 0.62, -ry * 1.22, -rx * 0.05, -ry * 1.3);
      g.bezierCurveTo(rx * 0.45, -ry * 1.5, rx * 1.05, -ry * 1.45, rx * 1.2, -ry * 1.08);
      g.quadraticCurveTo(rx * 1.27, -ry * 0.8, rx * 1.0, -ry * 0.73); g.quadraticCurveTo(rx * 0.84, -ry * 0.7, rx * 0.66, -ry * 0.66);
    } else {
      const long = L.hairStyle === 'bob' || L.hairStyle === 'wave' || L.hairStyle === 'ikal';
      g.moveTo(rx * 0.55, -ry * 0.82);
      g.quadraticCurveTo(rx * 0.1, -ry * 0.45, -rx * 0.12, -ry * 0.2);
      if (LONGH(L)) { const lb = hairLen(L);   // covers the ear, falls behind the jaw
        g.quadraticCurveTo(rx * 0.06, ry * 0.2, rx * 0.02, ry * 0.62); g.quadraticCurveTo(-rx * 0.02, ry * (lb * 0.8), -rx * 0.12, ry * lb);
        g.lineTo(-rx * 0.3, ry * (lb - 0.1)); g.lineTo(-rx * 0.48, ry * lb); g.lineTo(-rx * 0.66, ry * (lb - 0.12)); g.lineTo(-rx * 0.82, ry * (lb - 0.06));
        g.quadraticCurveTo(-rx * 1.24, ry * (lb * 0.45), -rx * 1.07, 0); }
      else { g.quadraticCurveTo(-rx * 0.3, long ? ry * 0.3 : ry * 0.05, long ? -rx * 0.3 : -rx * 0.45, long ? ry * 0.7 : ry * 0.6);
      if (long) g.quadraticCurveTo(-rx * 1.1, ry * 0.75, -rx * 1.07, 0);
      else { g.lineTo(-rx * 0.86, ry * 0.56); g.quadraticCurveTo(-rx * 1.02, ry * 0.3, -rx * 1.07, 0); } }   // SHAPE: pointed nape
      g.ellipse(0, -ry * 0.04, rx * 1.07, ry * 1.04, 0, Math.PI, Math.PI * 1.72);
      g.lineTo(rx * 0.9, -ry * 0.6); g.quadraticCurveTo(rx * 0.7, -ry * 0.72, rx * 0.55, -ry * 0.82);   // SHAPE: forelock tip
    }
    g.closePath();
  };
  g.beginPath(); P(); g.fillStyle = L.hair; g.fill(); dynBand(g, P, 0.03, 0.02, '#c9bccc'); g.beginPath(); P(); inkS(g);   // FACE-AGENT: dynBand()
  if (L.hairStyle === 'ikal' && view === 'side') { for (const [a, b, c2, d2, e2, f2] of [[0.6, -0.86, 0.2, -1.0, -0.2, -0.6], [0.3, -1.02, -0.3, -1.04, -0.62, -0.46], [-0.3, -0.98, -0.92, -0.8, -0.86, -0.1], [-0.5, -0.4, -0.62, 0.0, -0.4, 0.4], [-0.86, 0.0, -0.94, 0.3, -0.72, 0.5]]) brush(g, [rx * a, ry * b], [rx * c2, ry * d2], [rx * e2, ry * f2], 0.002, 0.009, 0.001, 'rgba(120,110,140,.55)'); brush(g, [-rx * 0.62, -ry * 0.86], [-rx * 0.3, -ry * 1.12], [rx * 0.08, -ry * 1.08], 0.003, 0.014, 0.002, 'rgba(255,255,255,.26)'); }
  g.lineWidth = 0.0055; g.strokeStyle = 'rgba(36,23,38,.5)';
  if (LONGH(L)) { const lb = hairLen(L); for (const x of view === 'back' ? [-0.6, -0.2, 0.2, 0.6] : [-0.35, -0.75]) brush(g, [rx * x, ry * 0.1], [rx * x * 1.08, ry * (lb * 0.6)], [rx * x * 1.02, ry * (lb - 0.12)], 0.002, 0.007, 0.001, 'rgba(36,23,38,.45)'); }
  if (L.hairStyle === 'pompadour' && view === 'side') { brush(g, [rx * 0.95, -ry * 0.8], [rx * 0.4, -ry * 1.28], [-rx * 0.55, -ry * 1.08], 0.002, 0.009, 0.001, 'rgba(36,23,38,.55)');
    brush(g, [rx * 0.92, -ry * 1.16], [rx * 0.3, -ry * 1.4], [-rx * 0.38, -ry * 1.22], 0.003, 0.015, 0.002, 'rgba(255,255,255,.5)');
    brush(g, [-rx * 0.3, -ry * 0.1], [-rx * 0.6, -ry * 0.6], [-rx * 0.5, -ry * 1.0], 0.002, 0.006, 0.001, 'rgba(255,255,255,.28)'); }
  if (view === 'back') { brush(g, [rx * 0.05, -ry * 0.75], [-rx * 0.2, -ry * 0.55], [-rx * 0.1, -ry * 0.3], 0.002, 0.008, 0.001, 'rgba(255,255,255,.22)'); return; }   // FACES: parting/whorl highlight
  g.beginPath(); g.moveTo(-rx * 0.2, -ry * 0.8); g.quadraticCurveTo(-rx * 0.7, -ry * 0.6, -rx * 0.8, -ry * 0.1); g.stroke();
}
/** FERRARI (2026-12-17): cornrows - light parting lines over the hair cap (front: fan up to the crown, side: lines running back) */
function rowsPaint(g: G, rx: number, ry: number, view: View) {
  g.save(); g.beginPath(); g.ellipse(0, -ry * 0.05, rx * 1.0, ry * 1.0, 0, Math.PI * 1.0, Math.PI * 2.0); g.closePath(); g.clip();
  g.lineWidth = 0.006; g.strokeStyle = 'rgba(255,255,255,.32)';
  if (view === 'side') for (const y of [-0.85, -0.68, -0.5, -0.32]) { g.beginPath(); g.moveTo(rx * 0.7, ry * y); g.quadraticCurveTo(0, ry * (y - 0.12), -rx * 0.95, ry * (y + 0.18)); g.stroke(); }
  else for (const x of [-0.75, -0.45, -0.15, 0.15, 0.45, 0.75]) { g.beginPath(); g.moveTo(rx * x, -ry * 0.5); g.quadraticCurveTo(rx * x * 0.9, -ry * 0.9, rx * x * 0.3, -ry * 1.05); g.stroke(); }
  g.restore();
}
/** punk mohawk: shaved sides (faint stubble) + a tall spiked crest (front/back: narrow fan, side: a row of spikes along the crown) */
function mohawk(g: G, L: Look, rx: number, ry: number, view: View) {
  g.save(); g.globalAlpha = 0.16; g.beginPath(); g.ellipse(0, -ry * 0.04, rx * 1.0, ry * 0.98, 0, Math.PI * 1.02, Math.PI * 1.98); g.closePath(); g.fillStyle = L.hair; g.fill(); g.restore();
  g.beginPath();
  if (view === 'side') {
    const n = 6, a0 = Math.PI * 1.18, a1 = Math.PI * 1.86;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * (i / n), bx = Math.cos(a) * rx * 0.98, by = Math.sin(a) * ry * 0.98;
      if (i === 0) g.moveTo(bx, by + ry * 0.06);
      if (i < n) { const am = a0 + (a1 - a0) * ((i + 0.5) / n), len = 0.55 + 0.25 * Math.sin(Math.PI * (i + 0.5) / n);
        g.lineTo(Math.cos(am) * rx * (0.98 + len * 0.55), Math.sin(am) * ry * (0.98 + len)); }
      g.lineTo(bx, by);
    }
    g.quadraticCurveTo(0, -ry * 0.82, Math.cos(a0) * rx * 0.98, Math.sin(a0) * ry * 0.98 + ry * 0.06);
  } else {
    const tips: [number, number][] = [[-0.3, -1.42], [-0.16, -1.72], [0.0, -1.86], [0.16, -1.72], [0.3, -1.42]];
    g.moveTo(-rx * 0.26, -ry * 0.82);
    tips.forEach(([x, y], i) => { g.lineTo(rx * x, ry * y); if (i < tips.length - 1) g.lineTo(rx * (x + 0.08), -ry * (1.12 + 0.06 * Math.sin(i))); });
    g.lineTo(rx * 0.26, -ry * 0.82); g.quadraticCurveTo(0, -ry * 0.94, -rx * 0.26, -ry * 0.82);
  }
  g.closePath(); g.fillStyle = L.hair; g.fill(); g.lineWidth = OUT; g.strokeStyle = INK; g.stroke();
  g.lineWidth = 0.006; g.strokeStyle = 'rgba(255,255,255,.35)';
  if (view !== 'side') for (const x of [-0.1, 0.06]) { g.beginPath(); g.moveTo(rx * x, -ry * 1.0); g.lineTo(rx * x * 1.6, -ry * 1.45); g.stroke(); }
}
const GBH = (L: Look) => L.hairStyle === 'belah' || L.hairStyle === 'cepak' || L.hairStyle === 'tekstur';
const NYH = (L: Look) => L.hairStyle === 'pirangB' || L.hairStyle === 'kribo' || L.hairStyle === 'wig' || L.hairStyle === 'kerudung' || L.hairStyle === 'botakNY';
const BPH = (L: Look) => L.hairStyle === 'jambul' || L.hairStyle === 'panjang' || L.hairStyle === 'panten' || L.hairStyle === 'klimis' || L.hairStyle === 'helm';   // BEDUL BALAPAN
const NYC = (L: Look) => L.hairStyle === 'panjang' || L.hairStyle === 'panten' || L.hairStyle === 'helm' || L.hairStyle === 'kribo' || L.hairStyle === 'wig' || L.hairStyle === 'kerudung' || L.hairStyle === 'ombreB' || L.hairStyle === 'lurusB' || L.hairStyle === 'ikalP' || L.hairStyle === 'ikalA';   // hair / cloth over the ears
const WLH = (L: Look) => L.hairStyle === 'ombak' || L.hairStyle === 'acak' || L.hairStyle === 'ponip' || L.hairStyle === 'cepaks';   // LIVE REACTION
const HDH = (L: Look) => L.hairStyle === 'lepas' || L.hairStyle === 'poni' || L.hairStyle === 'jabrik';
export function headTex(who: Who, view: View): PartTex {
  const L = LOOKS[who], k = L.headK ?? 1, rx = SK.RX * k, ry = SK.RY * k, mh = L.hairStyle === 'poniB' ? 0.12 : L.hairStyle === 'mohawk' ? 0.5 : L.hairStyle === 'pompadour' ? 0.15 : L.hairStyle === 'jambul' ? 0.3 : L.hairStyle === 'panten' || L.hairStyle === 'helm' ? 0.1 : L.hairStyle === 'pirangB' || L.hairStyle === 'ombak' ? 0.2 : L.hairStyle === 'wig' || L.hairStyle === 'kribo' ? 0.55 : L.hairStyle === 'ikalA' ? 0.4 : L.hairStyle === 'sanggul' ? 0.36 : isHTF(L.hairStyle) ? 0.24 : 0, bw = isHGM(L.hairStyle) ? 3.5 : L.hairStyle === 'wig' || L.hairStyle === 'kribo' ? 3.7 : L.hairStyle === 'panten' ? 3.6 : L.hairStyle === 'ombak' || L.hachi || BPH(L) || isHBH(L.hairStyle) ? 3.3 : 2.8;
  return mk(`head:${who}:${view}`, rx * bw, ry * (3.0 + mh + (L.hairStyle === 'long' || L.hairStyle === 'lepas' || L.hairStyle === 'kerudung' || L.hairStyle === 'panjang' || L.hairStyle === 'panten' || L.hairStyle === 'ombreB' || L.hairStyle === 'lurusB' ? 0.4 : L.hairStyle === 'ikalP' || L.hairStyle === 'ikalA' ? 0.5 : 0)), rx * bw / 2, ry * (1.6 + mh), L.hd ? 2000 : 1150, (g) => {
    if (isHGM(L.hairStyle)) { rawInk++; rambutBelakangGM(g, L.hairStyle, rx * SHAPES[who].w, ry * SHAPES[who].h, view, L.hair, INK, OUT); rawInk--; }   // MANGAH: long hair / the bun behind the head
    if (L.hairStyle === 'panten' && view !== 'back') { rawInk++; veilBP(g, rx * SHAPES[who].w, ry * SHAPES[who].h, view, INK); rawInk--; }   // BEDUL BALAPAN: the veil hangs behind the head
    // hair behind the head (bun, bob volume)
    if (L.hairStyle === 'bun') { const bx = view === 'side' ? -rx * 0.75 : 0, by = view === 'side' ? -ry * 0.75 : -ry * 1.02; g.beginPath(); g.arc(bx, by, 0.075 * k, 0, 7); fillInk(g, L.hair);
      g.beginPath(); g.arc(bx, by, 0.045 * k, 0.5, 2.6); g.lineWidth = 0.005; g.strokeStyle = 'rgba(36,23,38,.5)'; g.stroke(); }
    if (L.hairStyle === 'mullet' && view === 'front') {   // BAPAK ADE: mullet locks behind the neck, flicked out at the ends
      for (const sd of [-1, 1]) { const M = () => { g.moveTo(sd * rx * 0.62, ry * 0.05); g.quadraticCurveTo(sd * rx * 1.12, ry * 0.18, sd * rx * 1.16, ry * 0.62);
          g.quadraticCurveTo(sd * rx * 1.2, ry * 1.02, sd * rx * 1.36, ry * 1.3); g.lineTo(sd * rx * 1.1, ry * 1.2); g.lineTo(sd * rx * 1.08, ry * 1.36); g.lineTo(sd * rx * 0.9, ry * 1.16);
          g.lineTo(sd * rx * 0.78, ry * 1.3); g.quadraticCurveTo(sd * rx * 0.6, ry * 0.9, sd * rx * 0.5, ry * 0.5); g.closePath(); };
        g.beginPath(); M(); fillInk(g, L.hair);
        for (const o of [0.0, 0.12]) brush(g, [sd * rx * (1.02 - o), ry * 0.4], [sd * rx * (1.1 - o), ry * 0.85], [sd * rx * (1.2 - o * 1.4), ry * 1.22], 0.002, 0.006, 0.001, 'rgba(255,255,255,.22)'); } }
    if (L.cr && view === 'front') { rawInk++; telingaCR(g, rx * SHAPES[who].w, ry * SHAPES[who].h, INK); rawInk--; }   // CR7: ears + diamond studs behind the head
    const hp = headPts(who, view, rx, ry), P = () => poly(g, hp);
    inkUnder(g, P);
    g.beginPath(); P(); g.fillStyle = FACE; g.fill();   // FACES: near-white ball for everybody
    // SHADE v10: real light side / shadow side on the face (light from upper-right, same as body cel bands + ink weight)
    dynBand(g, P, FACE_SH.dx * k, FACE_SH.dy * k, FACE_SH.col);   // FACE-AGENT: off (dynamic face light)
    // FACE-AGENT: v10 brim band off (real brim shadow in the shader)
    if (!FACE_DYN && L.hat && view !== 'back' && FACE_SH.brim > 0) { g.save(); g.beginPath(); P(); g.clip(); g.globalCompositeOperation = 'multiply'; g.beginPath();
      g.moveTo(-rx * 1.2, -ry * 1.2); g.lineTo(rx * 1.2, -ry * 1.2); g.lineTo(rx * 1.2, -ry * FACE_SH.brim + ry * 0.06); g.quadraticCurveTo(0, -ry * FACE_SH.brim - ry * 0.05, -rx * 1.2, -ry * FACE_SH.brim + ry * 0.1); g.closePath();
      g.fillStyle = FACE_SH.col; g.fill(); g.restore(); }   // SHADE v10: hat-brim shadow across the forehead
    g.beginPath(); P(); inkS(g);
    if ((L.beard || L.stubble) && view !== 'back') { if (L.stubble) { g.save(); g.globalAlpha = 0.17; } beardPaint(g, L, rx, ry, view, P); if (L.stubble) g.restore(); }   // MESSI: stubble = a faint beard
    if (L.goatee && !L.trim && view !== 'back') goateePaint(g, L, rx, ry, view, P);
    if (L.hairStyle === 'crop' && !L.noFade && view !== 'back') {   // WANCOY: faded short sides under the bleached top (dark stubble, clipped to the head)
      g.save(); g.beginPath(); P(); g.clip(); g.globalAlpha = 0.3; g.fillStyle = '#3a2c22';
      const sides = view === 'side' ? [-1] : [-1, 1];
      for (const s of sides) { g.beginPath(); g.ellipse(s * rx * (view === 'side' ? 0.55 : 1.0), -ry * 0.26, rx * (view === 'side' ? 0.6 : 0.36), ry * 0.42, 0, 0, Math.PI * 2); g.fill(); }
      g.restore(); }
    { const sw = SHAPES[who].w, sh2 = SHAPES[who].h;   // LINE-AGENT: hair edges inside the head ball are interior lines (thin, no drop)
      inkSil = (x, y) => { const r = Math.hypot(x / (rx * sw), y / (ry * sh2)); return Math.min(L.hat ? 0.3 : 1, Math.max(0, (r - 0.9) / 0.1)); };   // v12: hair under a hat = thin even line (no black blob at the temple)
      try { if (L.mask) maskPaint(g, L, rx, ry, view, P); else if (L.hat === 'tfHelmM' || L.hat === 'tfHelmH') { /* under the helmet */ }
    else if (isHTF(L.hairStyle)) { rawInk++; g.save(); if (L.hat === 'tfKupluk') { g.beginPath(); g.rect(-1, -ry * 0.62, 2, 2); g.clip(); } rambutTF(g, L.hairStyle, rx * SHAPES[who].w, ry * SHAPES[who].h, view, L.hair, INK, (Pt) => { rawInk--; Pt(); inkS(g); rawInk++; }); g.restore(); rawInk--; }   // OLD TRAFFORD
      else if (isRTX(L.hairStyle)) { rawInk++; rambutTX(g, rx * SHAPES[who].w, ry * SHAPES[who].h, view, L.hair, INK, (Pt) => { rawInk--; Pt(); inkS(g); rawInk++; }); rawInk--; }   // TAKSI
 else if (isHGM(L.hairStyle)) { rawInk++; rambutGM(g, L.hairStyle, rx * SHAPES[who].w, ry * SHAPES[who].h, view, L.hair, INK, OUT, (Pt) => { rawInk--; Pt(); inkS(g); rawInk++; }); rawInk--; } else if (isHBH(L.hairStyle)) { rawInk++; const hx = rx * SHAPES[who].w, hy = ry * SHAPES[who].h; rambutBH(g, L.hairStyle, hx, hy, view, L.hair, INK, OUT, (Pt) => { rawInk--; Pt(); inkS(g); rawInk++; }, L.hat === 'peciHD'); rawInk--; } else if (BPH(L)) { rawInk++; const hx = rx * SHAPES[who].w, hy = ry * SHAPES[who].h; rambutBP(g, L.hairStyle as HairBP, hx, hy, view, L.hair, INK, OUT, (Pt) => { rawInk--; Pt(); inkS(g); rawInk++; }, L.accent); rawInk--; }   // BEDUL BALAPAN
    else if (L.hairStyle === 'plontos') { rawInk++; plontosMC(g, rx * SHAPES[who].w, ry * SHAPES[who].h, view, L.hair, INK, OUT, hp as [number, number][]); rawInk--; }   // WANCOY MC
    else if (NYH(L)) { rawInk++; const hx = rx * SHAPES[who].w, hy = ry * SHAPES[who].h; if (L.hairStyle === 'pirangB') pirangNY(g, hx, hy, view, L.hair, INK, OUT); else if (L.hairStyle === 'kerudung') kerudungNY(g, hx, hy, view, L.hair, INK, OUT); else if (L.hairStyle === 'botakNY') botakNY(g, hx, hy, view, L.hair, INK, OUT); else kriboNY(g, hx, hy, view, L.hair, INK, OUT, L.hairStyle === 'wig'); rawInk--; }
    else if (WLH(L)) { rawInk++; const hx = rx * SHAPES[who].w, hy = ry * SHAPES[who].h; rambutWL(g, L.hairStyle as HairWL, hx, hy, view, L.hair, INK, (Pt) => { rawInk--; Pt(); inkS(g); rawInk++; }); if (L.hachi) hachiWL(g, hx, hy, view, INK, OUT); rawInk--; }   // LIVE REACTION
    else if (L.hairStyle === 'cr7') { rawInk++; const hx = rx * SHAPES[who].w, hy = ry * SHAPES[who].h; rambutCR(g, hx, hy, view, (Pt) => { rawInk--; Pt(); inkS(g); rawInk++; }); if (view === 'side') { g.save(); g.translate(-hx * 0.2, hy * 0.12 + 0.043); berlian(g, INK); g.restore(); } rawInk--; } else if (GBH(L)) { rawInk++; const hx = rx * SHAPES[who].w, hy = ry * SHAPES[who].h; hairGB(g, L.hairStyle as HairGB, hx, hy, view, L.hair, (Pt) => { rawInk--; Pt(); inkS(g); rawInk++; }); if (L.kaca === 'atas') atasHD(g, view, hx, hy, INK); rawInk--; } else if (HDH(L)) { rawInk++; hairHD(g, L.hairStyle as HairHD, rx * SHAPES[who].w, ry * SHAPES[who].h, view, L.hair, (Pt) => { rawInk--; Pt(); inkS(g); rawInk++; }); rawInk--; } else if (L.hairStyle === 'curly') curlyHair(g, L, rx * SHAPES[who].w, ry * SHAPES[who].h, view); else if (L.hairStyle === 'mohawk') mohawk(g, L, rx, ry, view); else if (view === 'front') hairFront(g, L, rx, ry);
      else hairSideBack(g, L, rx, ry, view); if (L.rows && view !== 'back') rowsPaint(g, rx, ry, view); } finally { inkSil = null; } }
    if (L.quiff && view !== 'back') {   // RONALDO TEBET: a short lifted, wet-look quiff on the cropped cut
      const q = view === 'side' ? 0.35 : 0; g.beginPath(); g.moveTo(-rx * 0.62, -ry * 0.66); g.bezierCurveTo(-rx * 0.78, -ry * 1.08, -rx * 0.2, -ry * 1.3, rx * (0.3 + q * 0.4), -ry * 1.2); g.bezierCurveTo(rx * (0.72 + q * 0.4), -ry * 1.1, rx * (0.8 + q * 0.3), -ry * 0.82, rx * (0.66 + q * 0.3), -ry * 0.62);
      g.quadraticCurveTo(rx * 0.35, -ry * 0.82, 0, -ry * 0.74); g.quadraticCurveTo(-rx * 0.35, -ry * 0.68, -rx * 0.62, -ry * 0.66); g.closePath(); fillInk(g, L.hair, 0.011);
      rawInk++; for (const [a, b] of [[-0.42, 0.0], [-0.12, 0.28], [0.18, 0.5]]) { g.beginPath(); g.moveTo(rx * a, -ry * 0.84); g.quadraticCurveTo(rx * (a + 0.02), -ry * 1.1, rx * b, -ry * 1.14); g.lineWidth = 0.007; g.strokeStyle = 'rgba(150,140,170,.75)'; g.stroke(); } rawInk--; }
    if (L.headShades && view !== 'back') {   // RONALDO TEBET: sunglasses pushed up on the hair
      const ox = view === 'side' ? rx * 0.35 : 0, oy = -ry * 0.98; rawInk++;
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(ox + s * 0.02, oy - 0.03); g.lineTo(ox + s * 0.128, oy - 0.022); g.quadraticCurveTo(ox + s * 0.132, oy + 0.03, ox + s * 0.082, oy + 0.036); g.quadraticCurveTo(ox + s * 0.026, oy + 0.036, ox + s * 0.02, oy - 0.03); g.closePath(); const lg = g.createLinearGradient(0, oy - 0.03, 0, oy + 0.04); lg.addColorStop(0, '#16151b'); lg.addColorStop(1, '#4a5a8a'); g.fillStyle = lg; g.fill(); g.lineWidth = 0.01; g.strokeStyle = '#d8dce6'; g.stroke(); g.lineWidth = 0.005; g.strokeStyle = INK; g.stroke();
        g.beginPath(); g.moveTo(ox + s * 0.05 - 0.008, oy - 0.012); g.lineTo(ox + s * 0.05 + 0.014, oy + 0.01); g.lineWidth = 0.007; g.strokeStyle = 'rgba(255,255,255,.85)'; g.stroke(); }
      g.beginPath(); g.moveTo(ox - 0.02, oy - 0.02); g.quadraticCurveTo(ox, oy - 0.032, ox + 0.02, oy - 0.02); g.lineWidth = 0.011; g.strokeStyle = INK; g.stroke(); rawInk--; }
    if (view === 'side' && !LONGH(L) && L.hat !== 'joki' && !L.mask && L.hairStyle !== 'lepas' && !NYC(L)) { g.beginPath(); ell(g, -rx * 0.18, ry * 0.12, 0.03 * k, 0.042 * k); fillInk(g, L.limbs ? FACE : L.skin, 0.009); g.beginPath(); g.arc(-rx * 0.18, ry * 0.12, 0.016 * k, -1.2, 1.2); g.lineWidth = 0.005; g.stroke(); }
    if (view === 'back' && L.hairStyle !== 'bob' && L.hairStyle !== 'wave' && !LONGH(L) && !L.mask && L.hairStyle !== 'lepas' && !NYC(L)) for (const sx of [-1, 1]) { g.beginPath(); ell(g, sx * rx * 1.0, ry * 0.12, 0.028 * k, 0.04 * k); fillInk(g, FACE, 0.009); }   // FACES: ears = "back of the head" cue
    if (view === 'back' && !L.cr && !NYC(L)) { g.beginPath(); g.moveTo(-0.05, ry * 0.86); g.quadraticCurveTo(0, ry * 0.68, 0.05, ry * 0.75); g.lineWidth = 0.005; g.strokeStyle = 'rgba(36,23,38,.4)'; g.stroke(); }
  });
}
/** KEJAR SETORAN: a wrestler's full-face mask: stitched cloth with white eye holes, a flame over the brow, a mouth hole and a laced back */
function maskPaint(g: G, L: Look, rx: number, ry: number, view: View, P: () => void) {
  rawInk++; g.save(); g.beginPath(); P(); g.clip(); g.fillStyle = L.mask!; g.fillRect(-1, -1, 2, 2);
  g.lineWidth = 0.0016; for (let i = -90; i < 90; i++) { g.strokeStyle = i % 2 ? 'rgba(0,0,0,.16)' : 'rgba(255,255,255,.16)'; g.beginPath(); g.moveTo(i * 0.0062 - 0.3, -0.3); g.lineTo(i * 0.0062 + 0.3, 0.3); g.stroke(); }
  const B = L.maskB!, dx = view === 'side' ? rx * 0.42 : 0;
  if (view === 'back') { g.strokeStyle = B; g.lineWidth = 0.009; for (let i = 0; i < 6; i++) { const y = -ry * 0.5 + i * ry * 0.2; g.beginPath(); g.moveTo(-0.03, y); g.lineTo(0.03, y + ry * 0.16); g.moveTo(0.03, y); g.lineTo(-0.03, y + ry * 0.16); g.stroke(); } }
  else { g.fillStyle = B; g.beginPath(); g.moveTo(dx - rx * 0.62, -ry * 0.34); for (const [x, y] of [[-0.5, -0.78], [-0.34, -0.5], [-0.2, -0.98], [0, -0.6], [0.2, -0.98], [0.34, -0.5], [0.5, -0.78], [0.62, -0.34]]) g.lineTo(dx + rx * x, ry * y); g.quadraticCurveTo(dx, -ry * 0.1, dx - rx * 0.62, -ry * 0.34); g.closePath(); g.fill(); g.lineWidth = 0.006; g.strokeStyle = INK; g.stroke();
    g.fillStyle = '#ffffff'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(dx + s * rx * 0.3, ry * 0.02, rx * 0.24, ry * 0.22, s * 0.2, 0, 7); g.fill(); g.lineWidth = 0.014; g.strokeStyle = B; g.stroke(); g.lineWidth = 0.0045; g.strokeStyle = INK; g.stroke(); }
    g.beginPath(); g.ellipse(dx, ry * 0.47, rx * 0.36, ry * 0.24, 0, 0, 7); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 0.014; g.strokeStyle = B; g.stroke(); g.lineWidth = 0.0045; g.strokeStyle = INK; g.stroke(); }
  g.setLineDash([0.008, 0.006]); g.lineWidth = 0.0026; g.strokeStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.moveTo(dx, -ry); g.lineTo(dx, view === 'back' ? ry : -ry * 0.62); g.stroke(); g.setLineDash([]);
  g.beginPath(); g.ellipse(-rx * 0.42, -ry * 0.62, rx * 0.2, ry * 0.1, -0.7, 0, 7); g.fillStyle = 'rgba(255,255,255,.34)'; g.fill(); g.restore(); rawInk--; g.beginPath(); P(); inkS(g); }
/** hats: anchor = head centre (same frame as the head texture) */
const lineP2 = (g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineWidth = 0.004; g.strokeStyle = 'rgba(0,0,0,.35)'; g.stroke(); };
/** HAJI BOLOT HD: the hood worn up; tud 0 (open) .. 1 (pulled shut) in 8 steps */
export function hoodTex(who: Who, view: View, tud = 0): PartTex { const L = LOOKS[who], k = L.headK ?? 1, rx = SK.RX * k * SHAPES[who].w, ry = SK.RY * k * SHAPES[who].h, q = view === 'back' ? 0 : Math.round(Math.min(1, Math.max(0, tud)) * 8) / 8; return mk(`hat:${who}:${view}:t${q}`, rx * 3.0, ry * 3.1, rx * 1.55, ry * 1.55, 1900, (g) => { rawInk++; hoodHB(g, view, rx, ry, q, L.hatCol!, INK, OUT); rawInk--; }); }
export const taliTex = (k: 'tali' | 'ujung' | 'mata'): PartTex => mk('acc:hbtali:' + k, 0.05, k === 'tali' ? 0.2 : 0.06, 0.025, k === 'tali' ? 0 : k === 'ujung' ? 0.012 : 0.03, 3000, (g) => { rawInk++; taliHB(g, k, INK); rawInk--; });
export function hatTex(who: Who, view: View, tud = 0, mir = false): PartTex | null {
  const L = LOOKS[who]; if (L.hat === 'hoodHD') return hoodTex(who, view, tud); if (!L.hat && !L.phonesCol) return null;
  const k = L.headK ?? 1, rx = SK.RX * k, ry = SK.RY * k, col = L.hatCol!, band = L.hatBand ?? INK, by0 = -ry * 0.58;
  const sd = view === 'side' ? 1 : 0;
  // SHAPE: hats sit askew (front: per-character tilt; side: brim snapped down at the front), brims are lenses with pointed,
  // up-turned tips (was flat ellipses), crowns are tapered with a pinch (was rounded domes)
  const tilt = view === 'side' ? (L.hat === 'cloche' ? 0.04 : 0.07) : view === 'back' ? -SHAPES[who].tilt : SHAPES[who].tilt;
  const hdc = L.hat === 'topiHD' || L.hat === 'peciHD' || L.hat === 'detHD' || L.hat === 'topiMC' || L.hat === 'topiBK' || L.hat === 'topiBR' || isHTX(L.hat);
  if (isHatTF(L.hat)) { const hk = L.hat; return mk(`hat:${who}:${view}${mir ? ':m' : ''}`, rx * 4.5, ry * 3.7, rx * 2.25, ry * 2.2, 2200, (g) => { rawInk++; topiTF(g, hk, view, rx * SHAPES[who].w, ry * SHAPES[who].h, L.hatCol ?? '#ffffff', INK, OUT, L.num, mir); rawInk--; }); }   // OLD TRAFFORD
  if (isTDT(L.hat)) { const hk = L.hat; return mk(`hat:${who}:${view}`, rx * 4.5, ry * 3.3, rx * 2.25, ry * 2.1, 2200, (g) => { rawInk++; topiDT(g, hk, view, rx * SHAPES[who].w, ry * SHAPES[who].h, INK, OUT); rawInk--; }); }   // DUIT
  if (isTBL(L.hat)) { const hk = L.hat; return mk(`hat:${who}:${view}`, rx * 4.5, ry * 3.3, rx * 2.25, ry * 2.2, 2200, (g) => { rawInk++; topiBL(g, hk, view, rx * SHAPES[who].w, ry * SHAPES[who].h, INK, OUT); rawInk--; }); }   // BALI
  if (isTGM(L.hat)) { const hk = L.hat; return mk(`hat:${who}:${view}`, rx * 4.5, ry * 3.3, rx * 2.25, ry * 2.1, 2000, (g) => { rawInk++; topiGM(g, hk, view, rx * SHAPES[who].w, ry * SHAPES[who].h, INK, OUT); rawInk--; }); }   // MANGAH
  return mk(`hat:${who}:${view}`, rx * (hdc ? 3.9 : 3.2), ry * (L.hat === 'topiMC' ? 3.0 : L.hat === 'sorbanTX' ? 4.7 : 2.6), rx * (hdc ? 1.95 : 1.6), ry * 1.85, hdc ? 2000 : 1100, (g) => {
    if (L.hat === 'topiMC') { rawInk++; topiBalikMC(g, view, rx * SHAPES[who].w, ry * SHAPES[who].h, col, INK, OUT, headPts(who, view, rx, ry) as [number, number][]); rawInk--; return; }   // WANCOY MC
    if (L.hat === 'topiBK' || L.hat === 'topiBR') { rawInk++; topiBH(g, L.hat === 'topiBK' ? 'krem' : 'hitam', view, rx * SHAPES[who].w, ry * SHAPES[who].h, col, band, INK, OUT); rawInk--; return; }   // KELUARGA BHAP
    if (L.hat === 'detHD') { rawInk++; detektifHB(g, view, rx * SHAPES[who].w, ry * SHAPES[who].h, INK, OUT); rawInk--; return; }   // HAJI BOLOT HD
    if (isHTX(L.hat)) { rawInk++; topiTX(g, L.hat, view, rx * SHAPES[who].w, ry * SHAPES[who].h, INK, OUT); rawInk--; return; }   // TAKSI
    if (L.hat === 'peciHD' && L.miring) { const s0 = view === 'back' ? -1 : 1; g.translate(0, -0.36 * ry); g.rotate(L.miring * s0); g.translate(0, 0.36 * ry); }
    if (L.hat === 'peciHD') { rawInk++; peciRT(g, view, rx * SHAPES[who].w, ry * SHAPES[who].h, INK, OUT); rawInk--; return; }   // RONALDO TEBET HD
    if (hdc) { rawInk++; capHD(g, view, rx * SHAPES[who].w, ry * SHAPES[who].h, col, band, INK, OUT); rawInk--; return; }   // GRIND BOYS
    const by = L.hat === 'cloche' ? by0 - 0.025 : L.hat === 'cap' ? by0 + 0.01 : by0;
    g.translate(0, by); g.rotate(tilt); g.translate(0, -by);
    /** brim lens: pointed tips lifted by `up`; half = front (lower) half only */
    const lens = (cx: number, hw: number, th: number, up: number, half: boolean) => {
      g.beginPath(); g.moveTo(cx - hw, by - up);
      if (!half) g.quadraticCurveTo(cx, by - th * 1.9, cx + hw, by - up); else g.quadraticCurveTo(cx, by + th * 0.1, cx + hw, by - up);
      g.quadraticCurveTo(cx, by + th * 2.1, cx - hw, by - up); g.closePath(); fillInk(g, col);
    };
    if (L.hat === 'fedora') {
      lens(sd * 0.03, rx * 1.42, 0.036, 0.03, false);
      const C = () => { g.moveTo(-rx * 0.78, by); g.lineTo(-rx * 0.68, by - 0.15); g.quadraticCurveTo(-rx * 0.56, by - 0.205, -rx * 0.22, by - 0.19); g.lineTo(-rx * 0.02, by - 0.155);
        g.lineTo(rx * 0.2, by - 0.195); g.quadraticCurveTo(rx * 0.58, by - 0.205, rx * 0.7, by - 0.15); g.lineTo(rx * 0.8, by); g.closePath(); };
      inkUnder(g, C, 0.6);
      g.beginPath(); C(); g.fillStyle = col; g.fill(); dynBand(g, C, 0.04, 0.0, '#c8bccf');   // FACE-AGENT: dynBand()
      g.save(); g.beginPath(); C(); g.clip(); g.fillStyle = band; g.beginPath(); g.moveTo(-rx, by - 0.05); g.lineTo(rx, by - 0.058); g.lineTo(rx, by - 0.008); g.lineTo(-rx, by - 0.008); g.closePath(); g.fill(); g.restore();
      g.beginPath(); C(); inkS(g);
      brush(g, [-rx * 0.12, by - 0.17], [-rx * 0.06, by - 0.13], [-rx * 0.02, by - 0.11], 0.002, 0.007, 0.001);
      lens(sd * 0.03, rx * 1.42, 0.036, 0.03, true);
    } else if (L.hat === 'boater') {
      lens(sd * 0.02, rx * 1.34, 0.032, 0.012, false);
      const C = () => { g.moveTo(-rx * 0.74, by); g.lineTo(-rx * 0.66, by - 0.125); g.lineTo(rx * 0.66, by - 0.125); g.lineTo(rx * 0.74, by); g.closePath(); };
      inkUnder(g, C, 0.6);
      g.beginPath(); C(); g.fillStyle = col; g.fill(); g.save(); g.beginPath(); C(); g.clip(); g.fillStyle = band; g.fillRect(-rx, by - 0.062, rx * 2, 0.042);
      g.lineWidth = 0.004; g.strokeStyle = 'rgba(122,59,34,.45)'; for (let x = -rx * 0.7; x < rx * 0.7; x += 0.02) { g.beginPath(); g.moveTo(x, by - 0.125); g.lineTo(x + 0.01, by - 0.062); g.stroke(); } g.restore();
      g.beginPath(); C(); inkS(g); g.beginPath(); ell(g, 0, by - 0.125, rx * 0.66, 0.026); fillInk(g, col);
      lens(sd * 0.02, rx * 1.34, 0.032, 0.012, true);
    } else if (L.hat === 'cloche') {
      // bell pulled down on one side (asymmetric hem dipping toward the flower)
      const C = () => { g.moveTo(-rx * 1.12, by + 0.05); g.bezierCurveTo(-rx * 1.2, by - 0.24, rx * 1.14, by - 0.22, rx * 1.14, by + 0.09); g.lineTo(rx * 1.22, by + 0.13);
        g.quadraticCurveTo(rx * 0.3, by + 0.02, -rx * 1.0, by + 0.09); g.lineTo(-rx * 1.12, by + 0.05); g.closePath(); };
      inkUnder(g, C, 0.6);
      g.beginPath(); C(); g.fillStyle = col; g.fill(); dynBand(g, C, 0.04, 0.02, '#c8bccf');   // FACE-AGENT: dynBand()
      g.save(); g.beginPath(); C(); g.clip(); g.beginPath(); g.moveTo(-rx * 1.2, by + 0.01); g.quadraticCurveTo(0, by - 0.06, rx * 1.2, by + 0.05); g.lineWidth = 0.035; g.strokeStyle = band; g.stroke(); g.restore();
      g.beginPath(); C(); inkS(g);
      const fx = sd ? -rx * 0.45 : rx * 0.62; // flower
      for (let i = 0; i < 5; i++) { const a = i * 1.2566; g.beginPath(); g.arc(fx + Math.cos(a) * 0.022, by - 0.04 + Math.sin(a) * 0.022, 0.019, 0, 7); fillInk(g, '#f2e3c0', 0.005); }
      g.beginPath(); g.arc(fx, by - 0.04, 0.014, 0, 7); fillInk(g, '#f2b234', 0.005);
    } else if (L.hat === 'cap') {
      // crown puffs forward over a pointed peak (side) / a shield-shaped peak (front)
      const C = sd ? () => { g.moveTo(-rx * 1.06, by + 0.02); g.bezierCurveTo(-rx * 1.2, by - 0.2, rx * 1.0, by - 0.23, rx * 1.22, by - 0.01); g.quadraticCurveTo(0, by + 0.05, -rx * 1.06, by + 0.02); g.closePath(); }
        : () => { g.moveTo(-rx * 1.08, by + 0.02); g.bezierCurveTo(-rx * 1.24, by - 0.17, rx * 1.1, by - 0.21, rx * 1.14, by - 0.0); g.quadraticCurveTo(0, by + 0.05, -rx * 1.08, by + 0.02); g.closePath(); };
      inkUnder(g, C, 0.6);
      g.beginPath(); C(); g.fillStyle = col; g.fill(); dynBand(g, C, 0.04, 0.02, '#c8bccf');   // FACE-AGENT: dynBand()
      g.save(); g.beginPath(); C(); g.clip(); g.lineWidth = 0.004; g.strokeStyle = 'rgba(36,23,38,.35)';
      for (const a of [-0.6, -0.2, 0.2, 0.6]) { g.beginPath(); g.moveTo(sd * rx * 0.1, by - 0.13); g.lineTo(a * rx * 1.4, by + 0.03); g.stroke(); } g.restore();
      g.beginPath(); C(); inkS(g);
      g.beginPath(); g.arc(sd * rx * 0.1, by - 0.13, 0.016, 0, 7); fillInk(g, col, 0.006);
      if (L.capBack && view === 'front') {
        // SIRO podcast: cap worn backwards - the snapback opening over the forehead shows the hair, the strap is the band colour
        g.beginPath(); g.moveTo(-rx * 0.36, by + 0.035); g.quadraticCurveTo(-rx * 0.3, by - 0.07, 0, by - 0.075); g.quadraticCurveTo(rx * 0.3, by - 0.07, rx * 0.36, by + 0.035); g.closePath(); fillInk(g, L.hair, 0.006);
        g.beginPath(); g.moveTo(-rx * 0.4, by + 0.004); g.quadraticCurveTo(0, by - 0.012, rx * 0.4, by + 0.004); g.lineTo(rx * 0.4, by + 0.032); g.quadraticCurveTo(0, by + 0.018, -rx * 0.4, by + 0.032); g.closePath(); fillInk(g, band, 0.006);
        g.beginPath(); g.moveTo(-rx * 0.86, by + 0.03); g.quadraticCurveTo(0, by + 0.06, rx * 0.86, by + 0.03); g.lineWidth = 0.008; g.strokeStyle = INK; g.stroke();
      } else {
      g.beginPath();
      if (sd && L.capBack) { g.moveTo(-rx * 0.2, by + 0.015); g.lineTo(-rx * 1.5, by + 0.07); g.quadraticCurveTo(-rx * 1.0, by + 0.075, -rx * 0.25, by + 0.05); g.closePath(); }
      else if (sd) { g.moveTo(rx * 0.2, by + 0.015); g.lineTo(rx * 1.5, by + 0.07); g.quadraticCurveTo(rx * 1.0, by + 0.075, rx * 0.25, by + 0.05); g.closePath(); }
      else { g.moveTo(-rx * 0.8, by + 0.02); g.quadraticCurveTo(0, by - 0.005, rx * 0.8, by + 0.02); g.lineTo(rx * 0.66, by + 0.06); g.quadraticCurveTo(0, by + 0.09, -rx * 0.66, by + 0.06); g.closePath(); }
      fillInk(g, col);
      }
      if (L.capLogo && view !== 'back') { rawInk++; const lx = sd * rx * 0.55; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(lx - 0.022, by - 0.062, 0.012, 0, 7); g.fill(); g.fillRect(lx - 0.002, by - 0.073, 0.03, 0.007); g.fillRect(lx - 0.002, by - 0.061, 0.022, 0.007); g.fillRect(lx - 0.03, by - 0.044, 0.058, 0.006); rawInk--; }
    } else if (L.hat === 'khan') {
      // MONGOL khan hat: domed coloured crown, gold knob + red tassel, thick fur brim
      const C = () => { g.moveTo(-rx * 0.84, by); g.bezierCurveTo(-rx * 0.88, by - 0.27, rx * 0.88, by - 0.27, rx * 0.84, by); g.closePath(); };
      inkUnder(g, C, 0.6); g.beginPath(); C(); g.fillStyle = col; g.fill(); celBand(g, C, 0.04, 0.0, '#c8bccf'); g.beginPath(); C(); inkS(g);
      for (const a of [-0.45, 0, 0.45]) brush(g, [a * rx * 0.3, by - 0.19], [a * rx * 0.75, by - 0.12], [a * rx * 0.95, by - 0.05], 0.002, 0.006, 0.001, 'rgba(36,23,38,.35)');
      brush(g, [0, by - 0.2], [0.05 + sd * 0.02, by - 0.17], [0.075 + sd * 0.03, by - 0.1], 0.006, 0.022, 0.004, '#e2312b');
      g.beginPath(); g.arc(0, by - 0.215, 0.028, 0, 7); fillInk(g, '#ffd23a', 0.006);
      const F = () => { g.moveTo(-rx * 1.1, by + 0.03); g.quadraticCurveTo(-rx * 1.16, by - 0.07, -rx * 0.9, by - 0.065); g.quadraticCurveTo(0, by - 0.09, rx * 0.9, by - 0.065);
        g.quadraticCurveTo(rx * 1.16, by - 0.07, rx * 1.1, by + 0.03); g.quadraticCurveTo(0, by + 0.065, -rx * 1.1, by + 0.03); g.closePath(); };
      inkUnder(g, F, 0.6); g.beginPath(); F(); g.fillStyle = band; g.fill();
      g.save(); g.beginPath(); F(); g.clip(); g.lineWidth = 0.005; g.strokeStyle = 'rgba(255,240,210,.35)'; for (let x = -rx * 1.1; x < rx * 1.1; x += 0.03) { g.beginPath(); g.moveTo(x, by + 0.04); g.lineTo(x + 0.012, by - 0.06); g.stroke(); } g.restore();
      g.beginPath(); F(); inkS(g);
    } else if (L.hat === 'helm') {
      // MONGOL soldier helmet: pointed steel cone, leather band, spike with a red tuft, leather neck flaps
      const flap = (x: number) => { g.beginPath(); g.moveTo(x - 0.035, by); g.lineTo(x + 0.035, by); g.lineTo(x + 0.03, by + 0.2); g.quadraticCurveTo(x, by + 0.22, x - 0.03, by + 0.2); g.closePath(); fillInk(g, band, 0.006); };
      if (sd) flap(-rx * 0.86); else { flap(-rx * 0.96); flap(rx * 0.96); }
      const C = () => { g.moveTo(-rx * 0.9, by + 0.01); g.quadraticCurveTo(-rx * 0.86, by - 0.16, 0, by - 0.27); g.quadraticCurveTo(rx * 0.86, by - 0.16, rx * 0.9, by + 0.01); g.closePath(); };
      g.beginPath(); g.moveTo(0, by - 0.25); g.lineTo(0, by - 0.33); g.lineWidth = 0.014; g.strokeStyle = INK; g.stroke(); g.lineWidth = 0.008; g.strokeStyle = '#d8dde6'; g.stroke();
      brush(g, [0, by - 0.33], [-0.03, by - 0.37], [-0.07, by - 0.35], 0.012, 0.03, 0.006, '#e2312b');
      inkUnder(g, C, 0.6); g.beginPath(); C(); g.fillStyle = col; g.fill(); celBand(g, C, 0.04, 0.0, '#b8b4c8');
      g.save(); g.beginPath(); C(); g.clip(); g.fillStyle = band; g.fillRect(-rx, by - 0.045, rx * 2, 0.06); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(-rx * 0.35, by - 0.2, 0.02, 0.14); g.restore();
      g.beginPath(); C(); inkS(g);
      for (const x of [-0.6, -0.2, 0.2, 0.6]) { g.beginPath(); g.arc(x * rx, by - 0.015, 0.009, 0, 7); fillInk(g, '#ffd23a', 0.003); }
    } else if (L.hat === 'udeng') {
      // BALI udeng: batik head cloth wrapped round the forehead (hair shows on top), a tall pointed fold (jengger) rising at the front,
      // short knotted tails at the back
      const C = () => { g.moveTo(-rx * 1.02, by - 0.01); g.quadraticCurveTo(0, by - 0.075, rx * 1.02, by - 0.01); g.lineTo(rx * 1.0, by + 0.075); g.quadraticCurveTo(0, by + 0.025, -rx * 1.0, by + 0.075); g.closePath(); };
      const fx = sd ? rx * 0.62 : rx * 0.12;
      const J = () => { g.moveTo(fx - 0.06, by - 0.03); g.quadraticCurveTo(fx - 0.035, by - 0.16, fx + 0.035, by - 0.235); g.quadraticCurveTo(fx + 0.02, by - 0.13, fx + 0.06, by - 0.03); g.closePath(); };
      if (sd || view === 'back') { const tx = sd ? -rx * 0.95 : 0;
        brush(g, [tx, by + 0.03], [tx + (sd ? -0.05 : -0.04), by + 0.06], [tx + (sd ? -0.09 : -0.06), by + 0.13], 0.026, 0.03, 0.01, col);
        brush(g, [tx, by + 0.04], [tx + (sd ? -0.02 : 0.04), by + 0.08], [tx + (sd ? -0.04 : 0.06), by + 0.14], 0.024, 0.028, 0.01, col); }
      const pat = (P: () => void) => { g.save(); g.beginPath(); P(); g.clip(); g.fillStyle = band;
        for (let y = by - 0.24; y < by + 0.09; y += 0.032) for (let x = -rx * 1.1; x < rx * 1.1; x += 0.04) { g.beginPath(); g.arc(x + (Math.round(y * 60) % 2) * 0.02, y, 0.007, 0, 7); g.fill(); }
        g.restore(); };
      inkUnder(g, C, 0.6); g.beginPath(); C(); g.fillStyle = col; g.fill(); pat(C); celBand(g, C, 0.035, 0.0, '#c8bccf'); g.beginPath(); C(); inkS(g);
      if (view !== 'back') { inkUnder(g, J, 0.6); g.beginPath(); J(); g.fillStyle = col; g.fill(); pat(J);
        g.save(); g.beginPath(); J(); g.clip(); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(fx - 0.06, by - 0.25, 0.04, 0.25); g.restore();
        g.beginPath(); J(); inkS(g);
        g.beginPath(); g.moveTo(fx - 0.045, by + 0.0); g.quadraticCurveTo(fx, by + 0.03, fx + 0.05, by + 0.0); g.lineWidth = 0.005; g.strokeStyle = 'rgba(36,23,38,.45)'; g.stroke(); }
    } else if (L.hat === 'blangkon') {
      // JAVA blangkon: fitted batik head cloth, folds over the forehead, knot bump (mondolan) at the back
      const C = () => { g.moveTo(-rx * 1.0, by + 0.07); g.bezierCurveTo(-rx * 1.06, by - 0.2, rx * 1.06, by - 0.2, rx * 1.0, by + 0.07); g.quadraticCurveTo(0, by + 0.02, -rx * 1.0, by + 0.07); g.closePath(); };
      if (sd || view === 'back') { g.beginPath(); ell(g, sd ? -rx * 0.92 : 0, by + 0.04, 0.06, 0.05); fillInk(g, col); }
      inkUnder(g, C, 0.6); g.beginPath(); C(); g.fillStyle = col; g.fill();
      g.save(); g.beginPath(); C(); g.clip(); g.fillStyle = band; for (let y = by - 0.15; y < by + 0.08; y += 0.04) for (let x = -rx; x < rx; x += 0.045) { g.beginPath(); g.arc(x + (Math.round(y * 50) % 2) * 0.022, y, 0.008, 0, 7); g.fill(); }
      g.strokeStyle = band; g.lineWidth = 0.006; g.beginPath(); g.moveTo(-rx * 0.95, by + 0.035); g.quadraticCurveTo(0, by - 0.01, rx * 0.95, by + 0.035); g.stroke(); g.restore();
      celBand(g, C, 0.04, 0.0, '#c8bccf'); g.beginPath(); C(); inkS(g);
      if (!sd && view !== 'back') { brush(g, [-rx * 0.5, by + 0.04], [-rx * 0.2, by - 0.0], [0, by - 0.05], 0.002, 0.007, 0.001); brush(g, [rx * 0.5, by + 0.04], [rx * 0.2, by - 0.0], [0, by - 0.05], 0.002, 0.007, 0.001); }
    } else if (L.hat === 'straw') {
      // CHINA peasant: wide conical straw hat (caping) with radial weave
      const C = () => { g.moveTo(-rx * 1.55, by + 0.03); g.lineTo(0, by - 0.2); g.lineTo(rx * 1.55, by + 0.03); g.quadraticCurveTo(0, by + 0.08, -rx * 1.55, by + 0.03); g.closePath(); };
      inkUnder(g, C, 0.6); g.beginPath(); C(); g.fillStyle = col; g.fill();
      g.save(); g.beginPath(); C(); g.clip(); g.lineWidth = 0.005; g.strokeStyle = band; for (let k = -6; k <= 6; k++) { g.beginPath(); g.moveTo(0, by - 0.2); g.lineTo(k * rx * 0.26, by + 0.08); g.stroke(); }
      g.beginPath(); g.moveTo(-rx * 0.8, by - 0.09); g.lineTo(rx * 0.8, by - 0.09); g.stroke(); g.restore();
      celBand(g, C, 0.04, 0.0, '#c8bccf'); g.beginPath(); C(); inkS(g);
    } else if (L.hat === 'fur') {
      // RUSSIA: tall fur hat with a red velvet top
      const C = () => { g.moveTo(-rx * 0.96, by + 0.05); g.lineTo(-rx * 0.92, by - 0.2); g.quadraticCurveTo(0, by - 0.27, rx * 0.92, by - 0.2); g.lineTo(rx * 0.96, by + 0.05); g.quadraticCurveTo(0, by + 0.09, -rx * 0.96, by + 0.05); g.closePath(); };
      g.beginPath(); ell(g, 0, by - 0.22, rx * 0.7, 0.05); fillInk(g, band);
      inkUnder(g, C, 0.6); g.beginPath(); C(); g.fillStyle = col; g.fill();
      g.save(); g.beginPath(); C(); g.clip(); g.lineWidth = 0.006; g.strokeStyle = 'rgba(255,230,200,.3)'; for (let y = by - 0.22; y < by + 0.08; y += 0.035) for (let x = -rx; x < rx; x += 0.04) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 0.01, y - 0.02); g.stroke(); } g.restore();
      celBand(g, C, 0.045, 0.0, '#c8bccf'); g.beginPath(); C(); inkS(g);
    } else if (L.hat === 'band') {
      // red rebel headband with two flying tails
      const C = () => { g.moveTo(-rx * 1.0, by + 0.02); g.quadraticCurveTo(0, by - 0.03, rx * 1.0, by + 0.02); g.lineTo(rx * 1.0, by + 0.08); g.quadraticCurveTo(0, by + 0.03, -rx * 1.0, by + 0.08); g.closePath(); };
      const tx = sd ? -rx * 0.95 : rx * 0.95;
      brush(g, [tx, by + 0.05], [tx + (sd ? -0.08 : 0.08), by + 0.02], [tx + (sd ? -0.15 : 0.15), by + 0.1], 0.03, 0.035, 0.012, col);
      brush(g, [tx, by + 0.06], [tx + (sd ? -0.07 : 0.07), by + 0.1], [tx + (sd ? -0.12 : 0.12), by + 0.17], 0.03, 0.03, 0.01, col);
      inkUnder(g, C, 0.5); g.beginPath(); C(); g.fillStyle = col; g.fill(); g.beginPath(); C(); inkS(g);
    } else if (L.hat === 'phones') {
      // HILANG_BEAT: over-ear headphones - a padded band arching over the hair, round ear cups (front: both sides, side: one at the ear)
      const cup = (cx: number) => { rawInk++;
        g.beginPath(); g.roundRect(cx - 0.042, -0.05, 0.084, 0.115, 0.03); g.fillStyle = col; g.fill(); g.lineWidth = 0.011; g.strokeStyle = INK; g.stroke();
        g.beginPath(); g.roundRect(cx - 0.02, -0.03, 0.03, 0.07, 0.012); g.fillStyle = 'rgba(255,255,255,.18)'; g.fill(); rawInk--; };
      if (sd) { brush(g, [-rx * 0.15, -0.03], [-rx * 0.05, -ry * 2.45], [rx * 0.35, -ry * 0.95], 0.03, 0.03, 0.03, col); cup(-rx * 0.15); }
      else { brush(g, [-rx * 1.02, -0.03], [0, -ry * 2.45], [rx * 1.02, -0.03], 0.03, 0.03, 0.03, col); cup(-rx * 1.02); cup(rx * 1.02); }
    } else if (L.hat === 'aband') {
      // HILANG_BEAT: thin pastel alice band across the crown, a white stripe along it
      if (sd) { brush(g, [-rx * 0.2, -ry * 0.25], [rx * 0.1, -ry * 2.2], [rx * 0.55, -ry * 0.85], 0.022, 0.024, 0.02, col); }
      else { brush(g, [-rx * 1.02, -ry * 0.2], [0, -ry * 2.15], [rx * 1.02, -ry * 0.2], 0.022, 0.024, 0.022, col);
        g.beginPath(); g.moveTo(-rx * 0.85, -ry * 0.62); g.quadraticCurveTo(0, -ry * 1.52, rx * 0.85, -ry * 0.62); g.lineWidth = 0.005; g.strokeStyle = 'rgba(255,255,255,.85)'; g.stroke(); }
    } else if (L.hat === 'hood') {
      // KEBET: a deep monk's hood - a big cloth cowl round the head with an oval opening for the face (front), a peak at the back (side)
      rawInk++;
      const fy = 0.03, ox = sd ? -0.02 : 0, sn = sd ? 1 : 0;
      g.beginPath(); g.ellipse(ox - sn * 0.02, -0.01, rx * 1.28, ry * 1.32, 0, 0, Math.PI * 2);
      if (sd) { g.moveTo(-rx * 0.6, -ry * 1.1); g.quadraticCurveTo(-rx * 1.6, -ry * 0.6, -rx * 1.25, ry * 0.4); }
      g.ellipse(ox + sn * rx * 0.28, fy, rx * (sd ? 0.62 : 0.8), ry * 0.86, 0, 0, Math.PI * 2, true);
      g.fillStyle = col; g.fill('evenodd'); g.lineWidth = 0.012; g.strokeStyle = INK; g.stroke();
      g.beginPath(); g.ellipse(ox + sn * rx * 0.28, fy, rx * (sd ? 0.62 : 0.8), ry * 0.86, 0, Math.PI * 1.05, Math.PI * 1.95); g.lineWidth = 0.03; g.strokeStyle = 'rgba(20,10,8,.45)'; g.stroke();   // shadow under the brim
      rawInk--;
    } else if (L.hat === 'beanie') {
      // TENDEAN preman: knitted beanie - a snug dome pulled low over the brow, vertical knit ribs, a folded ribbed cuff (band colour)
      const C = () => { g.moveTo(-rx * 0.98, by + 0.065); g.bezierCurveTo(-rx * 1.02, by - 0.27, rx * 1.02, by - 0.27, rx * 0.98, by + 0.065); g.quadraticCurveTo(0, by + 0.035, -rx * 0.98, by + 0.065); g.closePath(); };
      inkUnder(g, C, 0.6); g.beginPath(); C(); g.fillStyle = col; g.fill();
      g.save(); g.beginPath(); C(); g.clip();
      g.lineWidth = 0.005; g.strokeStyle = 'rgba(255,255,255,.13)'; for (let x = -rx; x < rx; x += 0.026) { g.beginPath(); g.moveTo(x, by - 0.26); g.lineTo(x, by + 0.08); g.stroke(); }
      g.fillStyle = band; g.fillRect(-rx * 1.1, by - 0.005, rx * 2.2, 0.09);
      g.strokeStyle = 'rgba(0,0,0,.28)'; for (let x = -rx; x < rx; x += 0.019) { g.beginPath(); g.moveTo(x, by - 0.005); g.lineTo(x, by + 0.08); g.stroke(); }
      lineP2(g, -rx * 1.1, by - 0.005, rx * 1.1, by - 0.005);
      g.restore(); celBand(g, C, 0.045, 0.0, '#c8bccf'); g.beginPath(); C(); inkS(g);
    } else if (L.hat === 'joki') {
      // SENTAUR jokik: a jockey's helmet - a smooth coloured dome with a star, a short peak, white goggles pushed up on the front, a chin strap
      const C = () => { g.moveTo(-rx * 1.04, by + 0.075); g.bezierCurveTo(-rx * 1.12, by - 0.26, rx * 1.12, by - 0.26, rx * 1.04, by + 0.075); g.quadraticCurveTo(0, by + 0.02, -rx * 1.04, by + 0.075); g.closePath(); };
      if (sd) for (const [w, q] of [[0.034, INK], [0.015, band]] as [number, string][]) { g.lineWidth = w; g.strokeStyle = q; g.beginPath(); g.moveTo(-rx * 0.24, by + 0.05); g.quadraticCurveTo(-rx * 0.2, ry * 0.6, rx * 0.06, ry * 0.94); g.stroke(); }   // side view: strap from the ear down to the chin
      g.lineWidth = 0.016; g.strokeStyle = INK; for (const s of sd ? [] : [-1, 1]) { g.beginPath(); g.moveTo(s * rx * 0.98, by + 0.06); g.quadraticCurveTo(s * rx * 0.96, ry * 0.55, s * rx * 0.45, ry * 0.93); g.stroke(); }
      inkUnder(g, C, 0.6); g.beginPath(); C(); g.fillStyle = col; g.fill(); celBand(g, C, 0.045, 0.0, '#c8bccf');
      g.save(); g.beginPath(); C(); g.clip(); g.fillStyle = band; g.beginPath(); g.moveTo(-rx * 0.16, by - 0.3); g.lineTo(rx * 0.16, by - 0.3); g.lineTo(rx * 0.2, by + 0.1); g.lineTo(-rx * 0.2, by + 0.1); g.closePath(); if (!sd) g.fill(); g.restore();
      g.beginPath(); C(); inkS(g);
      if (view !== 'back') {
        const gx = sd ? rx * 0.5 : 0, gw = sd ? rx * 0.55 : rx * 0.86;
        g.beginPath(); g.moveTo(gx - gw, by - 0.045); g.lineTo(gx + gw, by - 0.045); g.quadraticCurveTo(gx + gw * 1.08, by + 0.0, gx + gw * 0.8, by + 0.025); g.quadraticCurveTo(gx, by - 0.008, gx - gw * 0.8, by + 0.025); g.quadraticCurveTo(gx - gw * 1.08, by, gx - gw, by - 0.045); g.closePath(); fillInk(g, '#bfe6ff', 0.012);
        g.beginPath(); g.moveTo(gx - gw * 0.6, by - 0.03); g.lineTo(gx - gw * 0.35, by - 0.03); g.lineWidth = 0.009; g.strokeStyle = 'rgba(255,255,255,.9)'; g.stroke();
        g.beginPath(); if (sd) { g.moveTo(rx * 0.35, by + 0.045); g.lineTo(rx * 1.42, by + 0.09); g.quadraticCurveTo(rx * 0.95, by + 0.1, rx * 0.4, by + 0.085); } else { g.moveTo(-rx * 0.74, by + 0.045); g.quadraticCurveTo(0, by + 0.0, rx * 0.74, by + 0.045); g.lineTo(rx * 0.6, by + 0.085); g.quadraticCurveTo(0, by + 0.115, -rx * 0.6, by + 0.085); } g.closePath(); fillInk(g, col);
      }
    } else if (L.hat === 'peci') {
      // INDONESIA: black velvet peci (songkok), flat-topped oval drum with a soft sheen
      const C = () => { g.moveTo(-rx * 0.9, by + 0.04); g.lineTo(-rx * 0.84, by - 0.13); g.quadraticCurveTo(0, by - 0.17, rx * 0.84, by - 0.13); g.lineTo(rx * 0.9, by + 0.04); g.quadraticCurveTo(0, by + 0.0, -rx * 0.9, by + 0.04); g.closePath(); };
      inkUnder(g, C, 0.6); g.beginPath(); C(); g.fillStyle = col; g.fill();
      g.save(); g.beginPath(); C(); g.clip(); g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(-rx * 0.6, by - 0.14, rx * 0.35, 0.16); g.restore();
      g.beginPath(); C(); inkS(g);
    } else if (L.hat === 'kopiah') {
      // USTADZ: white knitted haji cap (kopiah) - a soft dome hugging the top of the head, rows of knit holes, a ribbed rim
      const C = () => { g.moveTo(-rx * 0.94, by + 0.045); g.bezierCurveTo(-rx * 0.96, by - 0.2, rx * 0.96, by - 0.2, rx * 0.94, by + 0.045); g.quadraticCurveTo(0, by + 0.01, -rx * 0.94, by + 0.045); g.closePath(); };
      inkUnder(g, C, 0.6); g.beginPath(); C(); g.fillStyle = col; g.fill();
      g.save(); g.beginPath(); C(); g.clip();
      g.fillStyle = band; for (let r = 0; r < 4; r++) { const y = by - 0.11 + r * 0.035; for (let x = -rx + (r % 2) * 0.018; x < rx; x += 0.036) { g.beginPath(); ell(g, x, y, 0.0075, 0.0055); g.fill(); } }
      g.fillStyle = 'rgba(36,23,38,.10)'; g.fillRect(-rx, by + 0.0, rx * 2, 0.05);
      g.lineWidth = 0.004; g.strokeStyle = band; for (let x = -rx; x < rx; x += 0.02) { g.beginPath(); g.moveTo(x, by + 0.005); g.lineTo(x, by + 0.045); g.stroke(); }
      g.restore();
      g.beginPath(); C(); inkS(g);
    } else if (L.hat === 'turban') {
      // USTADZ: wrapped turban (imamah) - a broad soft crown of crossing wraps, a printed pattern in the band colour, a short tail at the side
      const C = () => { g.moveTo(-rx * 1.04, by + 0.06); g.bezierCurveTo(-rx * 1.16, by - 0.12, -rx * 0.7, by - 0.27, 0, by - 0.26); g.bezierCurveTo(rx * 0.7, by - 0.27, rx * 1.16, by - 0.12, rx * 1.04, by + 0.06);
        g.quadraticCurveTo(0, by + 0.02, -rx * 1.04, by + 0.06); g.closePath(); };
      const tx = sd ? -rx * 0.95 : rx * 0.98;
      g.beginPath(); g.moveTo(tx - 0.03, by + 0.02); g.quadraticCurveTo(tx + 0.03, by + 0.12, tx + 0.0, by + 0.2); g.lineTo(tx + 0.05, by + 0.19); g.quadraticCurveTo(tx + 0.06, by + 0.1, tx + 0.03, by + 0.0); g.closePath(); fillInk(g, col);
      inkUnder(g, C, 0.6); g.beginPath(); C(); g.fillStyle = col; g.fill();
      g.save(); g.beginPath(); C(); g.clip();
      g.fillStyle = band; for (let r = 0; r < 7; r++) for (let x = -rx * 1.1 + (r % 2) * 0.025; x < rx * 1.1; x += 0.05) { g.beginPath(); g.moveTo(x, by - 0.22 + r * 0.04 - 0.01); g.lineTo(x + 0.01, by - 0.22 + r * 0.04); g.lineTo(x, by - 0.22 + r * 0.04 + 0.01); g.lineTo(x - 0.01, by - 0.22 + r * 0.04); g.closePath(); g.fill(); }
      g.lineWidth = 0.007; g.strokeStyle = 'rgba(36,23,38,.55)';
      for (const [a, b, c] of [[-1.0, -0.02, 0.9], [-0.9, -0.1, 1.0], [-1.0, -0.17, 0.6]]) { g.beginPath(); g.moveTo(rx * a, by + (b + 0.08) * 0.9); g.quadraticCurveTo(0, by + b - 0.08, rx * c, by + b - 0.03); g.stroke(); }
      g.restore();
      g.beginPath(); C(); inkS(g);
    } else if (L.hat === 'lamp') {
      // night poacher: dark knit beanie with a head lamp on an elastic band
      const C = () => { g.moveTo(-rx * 1.0, by + 0.05); g.bezierCurveTo(-rx * 1.05, by - 0.22, rx * 1.05, by - 0.22, rx * 1.0, by + 0.05); g.quadraticCurveTo(0, by + 0.02, -rx * 1.0, by + 0.05); g.closePath(); };
      inkUnder(g, C, 0.6); g.beginPath(); C(); g.fillStyle = col; g.fill();
      g.save(); g.beginPath(); C(); g.clip(); g.lineWidth = 0.005; g.strokeStyle = 'rgba(255,255,255,.12)'; for (let x = -rx; x < rx; x += 0.025) { g.beginPath(); g.moveTo(x, by - 0.2); g.lineTo(x, by + 0.06); g.stroke(); }
      g.fillStyle = '#3a3a40'; g.fillRect(-rx, by - 0.01, rx * 2, 0.035); g.restore();
      g.beginPath(); C(); inkS(g);
      const lx = sd ? rx * 0.72 : 0;
      g.beginPath(); g.rect(lx - 0.045, by - 0.035, 0.09, 0.06); fillInk(g, '#4a4a52', 0.006);
      g.beginPath(); g.arc(lx + (sd ? 0.02 : 0), by - 0.005, 0.022, 0, 7); fillInk(g, band, 0.005);
    }
    if (L.phonesCol) {   // MONYET: podcast over-ear headphones worn OVER the hat / hair (same cups as hat 'phones', band arches higher over a hat)
      const pc = L.phonesCol, top = L.hat ? -ry * 2.8 : -ry * 2.45;
      const cup = (cx: number) => { rawInk++;
        g.beginPath(); g.roundRect(cx - 0.044, -0.05, 0.088, 0.12, 0.03); g.fillStyle = pc; g.fill(); g.lineWidth = 0.011; g.strokeStyle = INK; g.stroke();
        g.beginPath(); g.roundRect(cx - 0.02, -0.03, 0.03, 0.07, 0.012); g.fillStyle = 'rgba(255,255,255,.18)'; g.fill(); rawInk--; };
      if (sd) { brush(g, [-rx * 0.15, -0.03], [-rx * 0.05, top], [rx * 0.35, -ry * 0.95], 0.03, 0.03, 0.03, pc); cup(-rx * 0.15); }
      else { brush(g, [-rx * 1.04, -0.03], [0, top], [rx * 1.04, -0.03], 0.03, 0.03, 0.03, pc); cup(-rx * 1.04); cup(rx * 1.04); }
    }
  });
}

// ---------- face layers (shared by everybody; anchor = their own centre) ----------
export type Expr = 'mangap' | 'emut' | 'kunyah' | 'kunyahW' | 'juara' | 'seru' | 'neutral' | 'happy' | 'fake' | 'sad' | 'smirk' | 'worried' | 'surprised' | 'closed' | 'wink' | 'angry' | 'smug' | 'tired' | 'proud'
  | 'rage' | 'grin' | 'shock' | 'lol' | 'cry' | 'teriak' | 'bhap' | 'vhomb' | 'ngeden' | 'ngedenX' | 'mangah' | 'mangahW' | 'mangahX' | 'jutek' | 'manyun';   // FACES: peak-only expressions (teeth grid / big open mouth) - the defaults are small asymmetric mouths
type EyeK = 'dot' | 'happy' | 'wide' | 'half' | 'closed' | 'wink' | 'tired' | 'blink' | 'lid' | 'perih' | 'tajam';
type BrowK = 'flat' | 'up' | 'high' | 'worried' | 'angry' | 'smirk';
export type MouthK = 'line' | 'smile' | 'grin' | 'teeth' | 'frown' | 'smirk' | 'o' | 'wavy' | 'pant' | 'grit' | 'senyum' | 'seru' | 'teriak' | 'teriakK' | 'bhap' | 'vhomb' | MulutGM | MulutTX;
// FACES: ref default = lidded deadpan eye + thick angled brow + small (10-15 % HW) asymmetric mouth; teeth grids only for rage / fake / grin
export const EXPR: Record<Expr, {e: EyeK; b: BrowK; m: MouthK}> = {
  neutral: {e: 'lid', b: 'flat', m: 'line'}, happy: {e: 'happy', b: 'up', m: 'smile'}, fake: {e: 'wide', b: 'high', m: 'teeth'},
  sad: {e: 'dot', b: 'worried', m: 'frown'}, smirk: {e: 'half', b: 'smirk', m: 'smirk'}, worried: {e: 'wide', b: 'worried', m: 'wavy'},
  surprised: {e: 'wide', b: 'high', m: 'o'}, closed: {e: 'closed', b: 'flat', m: 'smile'}, wink: {e: 'wink', b: 'smirk', m: 'smirk'},
  angry: {e: 'lid', b: 'angry', m: 'frown'}, smug: {e: 'half', b: 'smirk', m: 'smile'}, tired: {e: 'tired', b: 'worried', m: 'pant'}, proud: {e: 'lid', b: 'up', m: 'smirk'},
  rage: {e: 'dot', b: 'angry', m: 'grit'}, grin: {e: 'wide', b: 'up', m: 'grin'}, shock: {e: 'wide', b: 'high', m: 'teeth'},
  juara: {e: 'dot', b: 'up', m: 'senyum'}, seru: {e: 'dot', b: 'angry', m: 'seru'},   // CR7
  lol: {e: 'happy', b: 'up', m: 'grin'},   // PODCAST: laughing out loud - happy arc eyes + wide open grin
  bhap: {e: 'wide', b: 'angry', m: 'bhap'}, vhomb: {e: 'half', b: 'smirk', m: 'vhomb'}, ngeden: {e: 'tajam', b: 'angry', m: 'ngeden'}, ngedenX: {e: 'perih', b: 'angry', m: 'ngeden'}, mangah: {e: 'tajam', b: 'angry', m: 'ngedenM'}, mangahW: {e: 'wide', b: 'angry', m: 'ngedenM'}, mangahX: {e: 'perih', b: 'angry', m: 'ngedenM'}, jutek: {e: 'tajam', b: 'angry', m: 'frown'}, manyun: {e: 'tajam', b: 'angry', m: 'manyun'},   // KELUARGA BHAP: the two catchwords
  mangap: {e: 'happy', b: 'up', m: 'mangap'}, emut: {e: 'happy', b: 'up', m: 'emut'}, kunyah: {e: 'happy', b: 'up', m: 'kunyah'}, kunyahW: {e: 'dot', b: 'up', m: 'kunyah'},   // SUAP: eating (set by the act itself)
  teriak: {e: 'wide', b: 'high', m: 'teriak'},   // screaming: a tall wide-open mouth (posters, big reactions)
  cry: {e: 'closed', b: 'worried', m: 'wavy'},   // ROBOT: sobbing - squeezed eyes, worried brows, wobbly mouth
};
export type Vis = 'M' | 'A' | 'E' | 'O';
const EX = 0.075;   // eye half spacing
/** q = pupil offset step (-2..2, toward the gaze target) for eyes that have whites; black-oval eyes move as a whole (rig) */
export function eyesTex(k: EyeK, q = 0, cantik = false): PartTex {
  q = Math.max(-2, Math.min(2, Math.round(q))); const px = q * 0.0085;
  return mk(`eyes:${k}:${q}${cantik ? ':c' : ''}`, 0.32, 0.16, 0.16, 0.08, 2400, (g) => {
    for (const s of [-1, 1]) {
      const x = s * EX; let kk = k;
      if (k === 'wink') kk = s > 0 ? 'happy' : 'dot';
      g.beginPath();
      if (kk === 'dot') { ell(g, x, 0, 0.019, 0.027); g.fillStyle = INK; g.fill(); g.beginPath(); g.arc(x - 0.006, -0.01, 0.0055, 0, 7); g.fillStyle = '#fff'; g.fill(); }
      else if (kk === 'wide') { ell(g, x, 0, 0.034, 0.038); fillInk(g, '#fff', 0.008); g.beginPath(); g.arc(x + px, 0.004, 0.014, 0, 7); g.fillStyle = INK; g.fill(); g.beginPath(); g.arc(x + px - 0.004, -0.001, 0.004, 0, 7); g.fillStyle = '#fff'; g.fill(); }
      else if (kk === 'lid') { // FACES: ref deadpan - tall black oval, flat upper lid cutting across the top third, lid bar tilts down toward the nose
        g.save(); g.beginPath(); g.moveTo(x - 0.05, -0.006 + s * 0.002); g.lineTo(x + 0.05, -0.006 - s * 0.002); g.lineTo(x + 0.05, 0.06); g.lineTo(x - 0.05, 0.06); g.closePath(); g.clip();
        g.beginPath(); ell(g, x, 0.004, 0.0205, 0.03); g.fillStyle = INK; g.fill(); g.restore();
        brush(g, [x - s * 0.031, -0.0075 - 0.0005], [x, -0.0075], [x + s * 0.031, -0.0055], 0.009, 0.0095, 0.004); }
      else if (kk === 'tajam') { // MANGAH: a glare: white eye, small pupil, a heavy lid slanting down to the nose
        g.save(); g.beginPath(); g.moveTo(x - 0.06, -0.022 + s * 0.013); g.lineTo(x + 0.06, -0.022 - s * 0.013); g.lineTo(x + 0.06, 0.07); g.lineTo(x - 0.06, 0.07); g.closePath(); g.clip(); g.beginPath(); ell(g, x, 0.003, 0.033, 0.034); fillInk(g, '#fff', 0.009); g.beginPath(); g.arc(x + px - s * 0.003, 0.003, 0.0128, 0, 7); g.fillStyle = INK; g.fill(); g.beginPath(); g.arc(x + px - s * 0.003 - 0.004, -0.0015, 0.0036, 0, 7); g.fillStyle = '#fff'; g.fill(); g.restore();
        brush(g, [x - s * 0.038, -0.0105], [x, -0.0215], [x + s * 0.038, -0.0305], 0.0135, 0.0125, 0.006); }
      else if (kk === 'perih') { brush(g, [x + s * 0.03, -0.02], [x + s * 0.004, -0.008], [x - s * 0.026, 0.002], 0.005, 0.0125, 0.0105); brush(g, [x + s * 0.03, 0.021], [x + s * 0.004, 0.012], [x - s * 0.026, 0.002], 0.005, 0.0125, 0.0105); }   // MANGAH: squeezed shut: > <
      else if (kk === 'happy') brush(g, [x - 0.026, 0.0075], [x, -0.0315], [x + 0.026, 0.0075], 0.004, 0.013, 0.004);   // SHAPE: tapered arcs
      else if (kk === 'closed') brush(g, [x - 0.0224, -0.003], [x, 0.027], [x + 0.0224, -0.003], 0.004, 0.012, 0.004);
      else if (kk === 'blink') { g.moveTo(x - 0.022, 0.004); g.quadraticCurveTo(x, 0.01, x + 0.022, 0.004); g.lineWidth = 0.01; g.strokeStyle = INK; g.stroke(); }
      else if (kk === 'half' || kk === 'tired') {
        g.ellipse(x, 0, 0.02, 0.026, 0, 0, Math.PI); g.closePath(); g.fillStyle = INK; g.fill();
        g.beginPath(); g.moveTo(x - 0.03, -0.001); g.lineTo(x + 0.03, -0.001); g.lineWidth = 0.009; g.strokeStyle = INK; g.stroke();
        if (kk === 'tired') { g.beginPath(); g.arc(x, 0.012, 0.026, Math.PI * 0.2, Math.PI * 0.8); g.lineWidth = 0.004; g.strokeStyle = 'rgba(36,23,38,.6)'; g.stroke(); }
      }
      if (cantik) { const [ax, ay, up] = kk === 'dot' ? [0.0155, -0.0165, 1] : kk === 'wide' ? [0.028, -0.024, 1] : kk === 'happy' ? [0.025, 0.004, 0.5] : kk === 'closed' ? [0.021, 0.0, -0.4] : kk === 'blink' ? [0.021, 0.004, -0.2] : [0.027, -0.006, 0.8];   // BEDUL BALAPAN: lashes
        for (const [dx, dy, u] of [[0.0215, 0.006, 0], [0.018, 0.0155, 0.35], [0.0095, 0.0215, 0.75]]) brush(g, [x + s * (ax - u * 0.011), ay - u * 0.0045 * up], [x + s * (ax + dx * 0.6 - u * 0.006), ay - dy * 0.42 * up], [x + s * (ax + dx), ay - dy * up], 0.0072, 0.0052, 0.002); }
    }
  });
}
/** SHAPE: brows are wedges - thick blunt inner end (24 mm), tapering to a point outside (was a uniform 15 mm stroke) */
export function browsTex(k: BrowK, tebal = false, tipis = false): PartTex {
  return mk(`brows3:${k}${tebal ? ':cr' : ''}${tipis ? ':t' : ''}`, 0.36, 0.15, 0.18, 0.075, 2400, (g) => {
    for (const s of [-1, 1]) {
      // FACES: ref brows are blunt dark slabs 4-6 % HW thick, ~23 % HW long, close to the eyes, always tilted
      const i = s * 0.022, o = s * 0.134, K = tipis ? 0.62 : 1, W0 = 0.021 * K, WM = 0.0195 * K, W1 = 0.008;   // LINE-AGENT: ref brows measure ~3 % HW thick (were 0.029/0.026/0.011 = 5-5.7 % rendered)
      const b = (y0: number, cy: number, y1: number, w0 = W0) => brush(g, [i, y0], [(i + o) / 2, cy], [o, y1], w0, WM, W1);
      if (k === 'flat') b(0.01, -0.004, -0.004);
      else if (k === 'up') b(0.002, -0.026, -0.002);
      else if (k === 'high') b(-0.016, -0.044, -0.018);
      else if (k === 'worried') b(-0.024, -0.008, 0.012);
      else if (k === 'angry') b(0.022, 0.002, -0.014, 0.028);
      else if (k === 'smirk') { if (s > 0) b(-0.012, -0.042, -0.014); else b(0.012, 0.008, 0.004); }
    }
  });
}
/** people with a drawn moustache (wajahTX) scream with a mouth that starts below it */
export const mulutK = (who: Who, m: MouthK): MouthK => (m === 'teriak' || m === 'mangap') && (LOOKS[who].wajahHB === 'mcB' || LOOKS[who].wajahTF === 'brewok' || LOOKS[who].wajahTF === 'brewokT' || LOOKS[who].wajahTF === 'jambang' || (!!LOOKS[who].wajahTX && LOOKS[who].wajahTX !== 'kacamataTX')) ? (m === 'mangap' ? 'mangapK' : 'teriakK') : m;
/** MANGAH: one joined brow in the character's own colour */
export const alisTex = (k: BrowK, col: string): PartTex => mk(`alisgm:${k}:${col}`, 0.36, 0.15, 0.18, 0.075, 2600, (g) => { rawInk++; alisGM(g, k, col, INK); rawInk--; });
/** MANGAH: soot over the whole head (behind the eyes) */
export const jelagaTex = (who: Who): PartTex => { const k = LOOKS[who].headK ?? 1, rx = SK.RX * k * SHAPES[who].w, ry = SK.RY * k * SHAPES[who].h; return mk(`acc:jelaga:${who}`, rx * 2.1, ry * 2.1, rx * 1.05, ry * 1.05, 2000, (g) => { rawInk++; jelagaGM(g, rx * 0.965, ry * 0.965); rawInk--; }); };
/** MANGAH: long skirts in front of the legs (daster, coat, songket); they run on from the body */
/** BALI: the bendy arm (chars/lentur) as straight pictures: ink behind the body, ink from the armpit down, bare skin (= the face colour), sleeve */
type RuasTex = {belakang: PartTex; tinta: PartTex; kulit: PartTex; kain?: PartTex};
export type LenturTex = {U: RuasTex; F: RuasTex; siku: PartTex; lipat: PartTex; panjang: boolean};
export function lenturTex(who: Who, kiri = false, mir = false): LenturTex { const L = LOOKS[who], k = L.lentur!, W = 0.16, H = LL + 0.09, ax = W / 2, ay = 0.07, C = {main: L.main, second: L.second, accent: L.accent}, cetak = k === 'tfMU' || k === 'tfMUp' || k === 'tfKip', id = `${k}:${L.main}:${L.second}:${L.accent}${cetak ? `:${kiri}:${mir}` : ''}`, pj = k === 'renda' || k === 'panjang' || panjangTF(k); const R = (r: Ruas): RuasTex => ({
  belakang: mk(`limb:lentur:${k}:${r}:b:ink`, W, H, ax, ay, 2200, (g) => { rawInk++; tintaL(g, k, false, INK, LIMB_INK, r); rawInk--; }), tinta: mk(`limb:lentur:${k}:${r}:d:ink`, W, H, ax, ay, 2200, (g) => { rawInk++; tintaL(g, k, true, INK, LIMB_INK, r); rawInk--; }),
  kulit: mk(`skin:lentur:${k}:${r}:fill`, W, H, ax, ay, 2600, (g) => { rawInk++; kulitL(g, k, INK, r); rawInk--; }), kain: r === 'U' || pj ? mk(`limb:lentur:${id}:${r}:fill`, W, H, ax, ay, 2600, (g) => { rawInk++; kainL(g, k, C, INK, r, {kiri, mir}); rawInk--; }) : undefined});
  const T = (dalam: boolean) => mk(`${pj ? 'limb' : 'skin'}:lentur:${pj ? id : 'kulit'}:${dalam ? 'lipat' : 'siku'}:fill`, 0.12, 0.12, 0.06, 0.06, 2600, (g) => { rawInk++; sikuL(g, k, L.main, dalam); rawInk--; });
  return {U: R('U'), F: R('F'), siku: T(false), lipat: T(true), panjang: pj}; }
/** BALI: a bendy leg: ink, then the trouser leg / the bare leg */
export function kakiTex(who: Who, view: View = 'front', s: 1 | -1 = 1, mir = false): {tinta: PartTex; isi: PartTex; kulit: boolean} { const L = LOOKS[who]; if (L.kakiTF) { const q = L.kakiTF, v = view === 'side' ? 1 : s; return {kulit: true, tinta: mk('limb:kakiTF:ink', 0.17, KT + 0.09, 0.085, 0.045, 2200, (g) => { rawInk++; tintaKakiTF(g, KT, INK, LIMB_INK); rawInk--; }), isi: mk(`limb:kakiTF:${q}:${view}:${v}:${mir}:fill`, 0.17, KT + 0.09, 0.085, 0.045, 2600, (g) => { rawInk++; isiKakiTF(g, q, KT, INK, {view, s: v as 1 | -1, mir}); rawInk--; })}; }
  const kulit = L.limbs?.shin === FACE, col = L.pants ?? L.main, k: KakiL = kulit ? (L.pendek ? 'pendek' : 'kulit') : L.sila === 'blLutut' ? 'kargo' : L.sila === 'blJeans' || L.sila === 'dtLutut' ? 'jeans' : 'kain'; return {kulit, tinta: mk(`limb:kakiL:${k}:ink`, 0.15, KT + 0.09, 0.075, 0.045, 2200, (g) => { rawInk++; tintaKaki(g, k, INK, LIMB_INK); rawInk--; }), isi: mk(kulit ? `skin:kakiL:${k}:${k === 'pendek' ? col : ''}:fill` : `limb:kakiL:${k}:${col}:fill`, 0.15, KT + 0.09, 0.075, 0.045, 2600, (g) => { rawInk++; isiKaki(g, k, col, INK); rawInk--; })}; }
/** the shoulder joint of a bendy arm (torso frame, y up) */
export const bahuL = (who: Who): [number, number] => { const {wt} = bodyDims(LOOKS[who], 'front'); return [wt / 2 - 0.05, 0.415]; };
/** hips of a floor sitter above the floor */
export const pinggulL = (L: Look) => isSilaBL(L.sila) ? DUDUK_BL[L.sila] + 0.012 : 0.17;   // + the ink under the soles, so the floor does not swallow it
export const lapBelakang = (L: Look) => L.sila === 'blSila' || L.sila === 'blJeans' || L.sila === 'dtPendek' || L.sila === 'dtHitam';
export const rokTex = (who: Who, side: boolean): PartTex => { const L = LOOKS[who], {wb} = bodyDims(L, side ? 'side' : 'front'), k = L.rokGM!; return mk(`rokgm:${who}:${side}`, 0.74, 0.62, 0.37, 0.2, 2000, (g) => { rawInk++; if (isRTF(k)) rokTF(g, k, side, wb / 2, 0.29, INK, OUT, [L.main, L.second, L.accent]); else if (isRBL(k)) rokBL(g, k, side, wb / 2, 0.29, INK, OUT, [L.main, L.pants ?? L.main, L.accent]); else rokGM(g, k, side, wb / 2, k === 'mantel' ? 0.3 : 0.29, INK, OUT, k === 'mantel' ? ['#b3214a', '#fff0e0', '#ffc62e'] : [L.main, L.second, L.accent]); rawInk--; }); };
export function mouthTex(m: MouthK, v: Vis): PartTex {
  return mk(`mouth2:${m}:${v}`, 0.28, 0.2, 0.14, 0.08, 2400, (g) => {
    if (m === 'senyum' || m === 'seru') { rawInk++; senyumCR(g, INK, m === 'seru' ? 1 : 0); rawInk--; return; }   // CR7: the wide white smile
    if (isMTX(m)) { rawInk++; mulutTX(g, m, v, INK); rawInk--; return; }   // SUAP: eating
    if (isMGM(m)) { rawInk++; mulutGM(g, m, v, INK); rawInk--; return; }   // MANGAH: clenched teeth / pushed-out lips
    if (m === 'bhap' || m === 'vhomb') { rawInk++; mulutBH(g, m, INK); rawInk--; return; }
    if (m === 'teriak' || m === 'teriakK') { if (m === 'teriakK') { g.translate(0, 0.0216); g.scale(0.96, 0.775); }   // teriakK: starts under a moustache
      const O = () => { g.beginPath(); g.ellipse(0, 0.016, 0.058, 0.08, 0, 0, Math.PI * 2); }; O(); g.fillStyle = '#3a0b18'; g.fill(); g.save(); O(); g.clip();
      g.beginPath(); g.ellipse(0, 0.084, 0.043, 0.04, 0, 0, Math.PI * 2); g.fillStyle = '#ee6a78'; g.fill(); g.beginPath(); g.ellipse(-0.012, 0.07, 0.016, 0.008, -0.2, 0, Math.PI * 2); g.fillStyle = '#ff9aa4'; g.fill(); g.beginPath(); g.moveTo(0, 0.052); g.lineTo(0, 0.1); g.lineWidth = 0.004; g.strokeStyle = '#b83a4c'; g.stroke();
      g.beginPath(); g.moveTo(-0.06, -0.08); g.lineTo(0.06, -0.08); g.lineTo(0.05, -0.036); g.quadraticCurveTo(0, -0.02, -0.05, -0.036); g.closePath(); g.fillStyle = '#ffffff'; g.fill(); g.restore(); O(); inkS(g, m === 'teriakK' ? 0.0132 : 0.0115); return; }
    const L = 0.0095; g.strokeStyle = INK; g.lineWidth = L;
    const openD = (w: number, h: number, teeth = true) => { // open "D" mouth with tongue + top teeth
      const P = () => { g.moveTo(-w, -0.012); g.quadraticCurveTo(0, -0.022, w, -0.012); g.quadraticCurveTo(w * 0.95, h, 0, h); g.quadraticCurveTo(-w * 0.95, h, -w, -0.012); g.closePath(); };
      g.beginPath(); P(); g.fillStyle = '#6a1e2a'; g.fill();
      g.save(); g.beginPath(); P(); g.clip(); g.beginPath(); ell(g, 0, h, w * 0.65, h * 0.5); g.fillStyle = '#e8737a'; g.fill();
      if (teeth) { g.fillStyle = '#fff'; g.fillRect(-w, -0.03, w * 2, 0.026); }
      g.restore(); g.beginPath(); P(); inkS(g, L);
    };
    const teethBox = (w: number, h: number, gap: number) => { // rounded box of teeth (reference "grin")
      const P = () => { const r = Math.min(h / 2, 0.02); g.moveTo(-w + r, -h / 2); g.lineTo(w - r, -h / 2); g.quadraticCurveTo(w, -h / 2, w, -h / 2 + r); g.lineTo(w, h / 2 - r); g.quadraticCurveTo(w, h / 2, w - r, h / 2); g.lineTo(-w + r, h / 2); g.quadraticCurveTo(-w, h / 2, -w, h / 2 - r); g.lineTo(-w, -h / 2 + r); g.quadraticCurveTo(-w, -h / 2, -w + r, -h / 2); g.closePath(); };
      g.beginPath(); P(); g.fillStyle = gap > 0 ? '#6a1e2a' : '#fff'; g.fill();
      g.save(); g.beginPath(); P(); g.clip(); g.fillStyle = '#fff';
      if (gap > 0) { g.fillRect(-w, -h / 2, w * 2, (h - gap) / 2); g.fillRect(-w, gap / 2, w * 2, (h - gap) / 2); }
      g.lineWidth = 0.005; g.strokeStyle = INK; const n = Math.round(w / 0.019);
      for (let i = -n + 1; i < n; i++) { g.beginPath(); g.moveTo(i * (w / n), -h / 2); g.lineTo(i * (w / n), h / 2); g.stroke(); }
      g.beginPath(); g.moveTo(-w, gap > 0 ? -gap / 2 : 0); g.lineTo(w, gap > 0 ? -gap / 2 : 0); if (gap > 0) { g.moveTo(-w, gap / 2); g.lineTo(w, gap / 2); } g.stroke();
      g.restore(); g.beginPath(); P(); inkS(g, L);
    };
    const talkOpen = v !== 'M';
    if (m === 'teeth' || m === 'grit') {
      const w = m === 'teeth' ? 0.06 : 0.048;   // FACES: peak-only (rage / fake / shock)
      teethBox(w, v === 'A' ? 0.06 : v === 'O' ? 0.055 : 0.042, v === 'A' ? 0.022 : v === 'O' ? 0.016 : v === 'E' ? 0.008 : 0);
      if (m === 'teeth') { g.beginPath(); g.moveTo(-w - 0.012, -0.016); g.quadraticCurveTo(-w - 0.004, -0.004, -w, 0.0); g.moveTo(w + 0.012, -0.016); g.quadraticCurveTo(w + 0.004, -0.004, w, 0.0); g.lineWidth = 0.007; g.stroke(); }
      return;
    }
    if (talkOpen) {
      // FACES: talking shapes stay small (A ~14 % HW); only 'grin' opens wide
      if (v === 'A') openD(m === 'grin' ? 0.058 : 0.036, m === 'grin' ? 0.065 : 0.045, m === 'grin');
      else if (v === 'E') openD(m === 'grin' ? 0.06 : 0.038, 0.026, m === 'grin');
      else { g.beginPath(); ell(g, 0.003, 0.01, 0.019, 0.025); g.fillStyle = '#6a1e2a'; g.fill(); inkS(g, L); }
      return;
    }
    g.beginPath();
    // FACES: ref mouths are SMALL (10-15 % HW = 50-75 mm) and asymmetric - one corner higher / off-centre
    if (m === 'line') brush(g, [-0.024, 0.005], [0.004, 0.008], [0.03, -0.005], 0.004, 0.0105, 0.005);
    else if (m === 'smile') brush(g, [-0.03, -0.002], [0.0, 0.024], [0.036, -0.016], 0.004, 0.0115, 0.005);
    else if (m === 'grin') openD(0.058, 0.065);
    else if (m === 'frown') brush(g, [-0.03, 0.01], [-0.004, -0.012], [0.028, 0.018], 0.005, 0.011, 0.004);
    else if (m === 'smirk') { brush(g, [-0.026, 0.008], [0.008, 0.014], [0.036, -0.012], 0.004, 0.0105, 0.006); g.beginPath(); g.moveTo(0.032, -0.02); g.quadraticCurveTo(0.043, -0.011, 0.038, -0.003); g.lineWidth = 0.0055; g.stroke(); }
    else if (m === 'o') { ell(g, 0.004, 0.008, 0.016, 0.021); g.fillStyle = '#6a1e2a'; g.fill(); inkS(g, L); }
    else if (m === 'wavy') { g.moveTo(-0.03, 0.006); for (let i = 1; i <= 5; i++) g.lineTo(-0.03 + i * 0.0125, (i % 2 ? -0.005 : 0.005) - i * 0.0015); g.lineWidth = 0.0094; g.stroke(); }   // LINE-AGENT: ref mouth strokes ~2 % HW (was 0.0075; <0.0095 keeps the taper)
    else if (m === 'pant') { ell(g, 0, 0.012, 0.03, 0.026); g.fillStyle = '#6a1e2a'; g.fill(); g.save(); g.clip(); g.beginPath(); ell(g, 0, 0.034, 0.02, 0.014); g.fillStyle = '#e8737a'; g.fill(); g.restore(); g.beginPath(); ell(g, 0, 0.012, 0.03, 0.026); inkS(g, L); }
  });
}
/** per-character face accessories that move with the face: glasses, mustache, blush (anchor = head centre) */
export function accTex(who: Who, sisi = false): PartTex {
  const L = LOOKS[who];
  return mk(`acc2:${who}${sisi && (L.cr || L.wajahTX === 'jenggotTX' || L.kacaGM || L.wajahTF) ? ':sisi' : ''}`, L.headset ? 0.54 : 0.44, (L.goatee && L.trim) || L.janggut || L.jgt || L.wajahHB || L.wajahBH || L.wajahTX || L.wajahGM || L.wajahBL || L.wajahTF || L.cr ? 0.42 : 0.32, L.headset ? 0.27 : 0.22, 0.16, L.hd ? 2000 : 1200, (g) => {
    if (L.cr) { rawInk++; wajahCR(g, sisi); rawInk--; }   // CR7: nose, cheekbones, smile lines, chin
    if (L.janggut) { rawInk++; janggutHD(g, L.hair); rawInk--; }   // GRIND BOYS: light moustache + chin tuft
    if (L.cat || L.plesterH || L.kumisNY) { rawInk++; if (L.cat) catPipi(g, L.cat[0], L.cat[1]); if (L.plesterH) plesterNY(g, INK); if (L.kumisNY) { g.save(); g.translate(0, 0.076); g.scale(0.86, 0.86); kumisNY(g, INK); g.restore(); } rawInk--; }   // PEMAIN NYAMAR
    if (L.headset) { rawInk++; headsetNY(g, INK, L.headset); rawInk--; }
    if (L.wajahTX) { rawInk++; if (sisi && L.wajahTX === 'jenggotTX') { g.save(); g.beginPath(); g.rect(-0.3, -0.3, 0.412, 0.8); g.clip(); wajahTX(g, L.wajahTX, EX, INK); g.restore(); } else wajahTX(g, L.wajahTX, EX, INK); rawInk--; }   // TAKSI
    if (L.wajahTF) { rawInk++; g.save(); if (sisi) { g.beginPath(); g.ellipse(-0.177, 0, SK.RX * SHAPES[who].w * 0.975 / 0.78, SK.RY * SHAPES[who].h * 0.985, 0, 0, 7); g.clip(); } wajahTF(g, L.wajahTF, EX, INK, L.hair); g.restore(); rawInk--; }   // OLD TRAFFORD
    if (L.wajahBL) { rawInk++; wajahBL(g, L.wajahBL, EX, INK); rawInk--; }   // BALI
    if (L.wajahGM) { rawInk++; wajahGM(g, L.wajahGM, EX, INK, L.hair); rawInk--; } if (L.kacaGM) { rawInk++; kacaGM(g, L.kacaGM, EX, sisi); rawInk--; }   // MANGAH
    if (L.wajahBH) { rawInk++; wajahBH(g, L.wajahBH, EX, INK); rawInk--; }   // KELUARGA BHAP
    if (L.wajahHB) { rawInk++; if (L.wajahHB === 'mcJ' || L.wajahHB === 'mcA' || L.wajahHB === 'mcS' || L.wajahHB === 'mcB') wajahMC(g, L.wajahHB); else wajahHB(g, L.wajahHB); rawInk--; }   // HAJI BOLOT HD
    if (L.jgt) { rawInk++; jenggotWL(g, L.jgt, L.hair); rawInk--; } if (L.kacaWL) { rawInk++; kacaWL(g, L.kacaWL, EX); rawInk--; }   // LIVE REACTION
    if (L.kaca && L.kaca !== 'atas') { rawInk++; kacaHD(g, L.kaca, EX); rawInk--; }
    if (L.goatee && L.trim) { g.beginPath(); g.moveTo(-0.027, 0.174); g.quadraticCurveTo(0, 0.165, 0.027, 0.174); g.quadraticCurveTo(0.033, 0.206, 0.013, 0.223); g.quadraticCurveTo(0, 0.23, -0.013, 0.223); g.quadraticCurveTo(-0.033, 0.206, -0.027, 0.174); g.closePath(); fillInk(g, L.hair, 0.006); }   // SENTAUR: a small chin tuft
    g.fillStyle = L.cantik ? 'rgba(255,92,128,.34)' : 'rgba(232,110,100,.14)'; for (const s of [-1, 1]) { g.beginPath(); ell(g, s * 0.128, L.wajahTX === 'kacamataTX' ? 0.092 : 0.058, 0.03, 0.018); g.fill(); }
    if (L.redEye) { rawInk++; for (const sd of [-1, 1]) { const x = sd * EX;   // BAPAK ADE: "mata udah merah aja"
        g.beginPath(); g.ellipse(x, 0.006, 0.041, 0.043, 0, 0, Math.PI * 2); g.lineWidth = 0.014; g.strokeStyle = 'rgba(232,36,52,.6)'; g.stroke();
        g.beginPath(); g.ellipse(x, 0.03, 0.036, 0.016, 0, 0.1, Math.PI - 0.1); g.lineWidth = 0.0085; g.strokeStyle = 'rgba(196,24,48,.85)'; g.stroke();
        for (const a of [0.3, 2.85, 3.5, 5.95, 4.7]) { g.beginPath(); g.moveTo(x + Math.cos(a) * 0.034, 0.006 + Math.sin(a) * 0.036); g.lineTo(x + Math.cos(a) * 0.056, 0.006 + Math.sin(a) * 0.056); g.lineWidth = 0.0045; g.strokeStyle = 'rgba(226,30,48,.85)'; g.stroke(); } }
      rawInk--; }
    if (L.kumis) { rawInk++; for (const sd of [-1, 1]) for (let i = 0; i < 17; i++) { const u = i / 16, x = sd * (0.006 + 0.05 * u), y = 0.052 + 0.012 * u * u; g.beginPath(); g.moveTo(x, y - 0.0075 * (1 - u * 0.6)); g.quadraticCurveTo(x + sd * 0.004, y, x + sd * 0.008, y + 0.0085 * (1 - u * 0.45)); g.lineWidth = 0.0052; g.strokeStyle = i % 3 ? L.hair : '#4a4456'; g.stroke(); } rawInk--; }
    if (L.topeng) { rawInk++; topengSK(g, INK, L.topeng, EX); rawInk--; }   // SEKUT
    if (L.kumisBP) { rawInk++; kumisBP(g, INK); rawInk--; }   // BEDUL BALAPAN
    if (L.mustache) { const P = () => { g.moveTo(0, 0.045); g.bezierCurveTo(-0.02, 0.03, -0.065, 0.03, -0.07, 0.065); g.quadraticCurveTo(-0.035, 0.062, 0, 0.07); g.quadraticCurveTo(0.035, 0.062, 0.07, 0.065); g.bezierCurveTo(0.065, 0.03, 0.02, 0.03, 0, 0.045); g.closePath(); };
      g.beginPath(); P(); fillInk(g, L.hair === '#dedbe4' ? '#bfbac6' : L.hair, 0.007); }
    if (L.pick) { // OPE: a wooden toothpick from the right mouth corner, tilted up (cool-guy quirk)
      g.beginPath(); g.moveTo(0.028, 0.113); g.lineTo(0.112, 0.094); g.lineCap = 'round'; g.lineWidth = 0.0125; g.strokeStyle = INK; g.stroke();
      g.lineWidth = 0.0062; g.strokeStyle = '#f2d8a0'; g.stroke(); g.lineCap = 'butt'; }
    if (L.shades) { // BEDUL (revised): black rock'n'roll shades - opaque dark lenses hide the eyes, brows stay above; glints from the upper right
      rawInk++;
      const lens = (s: number) => { const X = (u: number) => s * (EX + u * s);   // u > 0 = toward the outer edge of that lens
        g.moveTo(X(-0.055), -0.034); g.lineTo(X(0.062), -0.038);
        g.quadraticCurveTo(X(0.068), 0.002, X(0.049), 0.033); g.quadraticCurveTo(X(0.006), 0.055, X(-0.034), 0.041); g.quadraticCurveTo(X(-0.059), 0.029, X(-0.055), -0.034); g.closePath(); };
      for (const s of [-1, 1]) {
        g.beginPath(); lens(s); const gr = g.createLinearGradient(0, -0.038, 0, 0.054); gr.addColorStop(0, '#0f0d13'); gr.addColorStop(1, '#3b3548'); g.fillStyle = gr; g.fill();
        g.lineWidth = 0.0095; g.strokeStyle = INK; g.stroke();
        g.beginPath(); g.moveTo(s * EX + 0.012, -0.02); g.lineTo(s * EX + 0.03, -0.006); g.lineWidth = 0.0068; g.strokeStyle = 'rgba(255,255,255,.85)'; g.stroke();
        g.beginPath(); g.arc(s * EX - 0.002, -0.019, 0.0042, 0, Math.PI * 2); g.fillStyle = 'rgba(255,255,255,.85)'; g.fill();
        g.beginPath(); g.moveTo(s * (EX + 0.062), -0.036); g.lineTo(s * 0.172, -0.026); g.lineWidth = 0.0085; g.strokeStyle = INK; g.stroke();   // temple arm
      }
      g.beginPath(); g.moveTo(-EX + 0.055, -0.03); g.quadraticCurveTo(0, -0.042, EX - 0.055, -0.03); g.lineWidth = 0.0105; g.strokeStyle = INK; g.stroke();   // bridge
      rawInk--;
    }
    if (L.specs === 'bulat') { rawInk++; bulatNY(g, INK, EX, L.hairStyle === 'botakNY' ? '#7a4a22' : '#2a2833'); rawInk--; }   // PEMAIN NYAMAR
    else if (L.specs && L.hd) { rawInk++;   // KEJAR SETORAN: chunky acetate frames with a bevel, rivets, two glints per lens
      for (const s of [-1, 1]) { const x0 = s * EX - 0.055, y0 = -0.034, w = 0.11, h = 0.077, r = 0.024, F = () => { g.beginPath(); g.moveTo(x0 + r, y0); g.arcTo(x0 + w, y0, x0 + w, y0 + h, r * 0.8); g.arcTo(x0 + w, y0 + h, x0, y0 + h, r * 1.35); g.arcTo(x0, y0 + h, x0, y0, r * 1.35); g.arcTo(x0, y0, x0 + w, y0, r * 0.8); g.closePath(); };
        F(); g.fillStyle = 'rgba(190,225,255,.16)'; g.fill(); g.lineWidth = 0.0185; g.strokeStyle = '#100d14'; g.stroke(); F(); g.lineWidth = 0.0042; g.strokeStyle = '#5b576c'; g.stroke();
        g.save(); F(); g.clip(); g.lineCap = 'round'; for (const [o, lw] of [[0, 0.0066], [0.013, 0.0032]]) { g.beginPath(); g.moveTo(s * EX + 0.014 + o, -0.02); g.lineTo(s * EX + 0.034 + o, 0.004); g.lineWidth = lw; g.strokeStyle = 'rgba(255,255,255,.92)'; g.stroke(); } g.restore();
        g.beginPath(); g.moveTo(s * (EX + 0.058), -0.02); g.lineTo(s * 0.178, -0.013); g.lineWidth = 0.0135; g.strokeStyle = '#100d14'; g.stroke(); g.fillStyle = '#d9d6e6'; for (const o of [0, 0.007]) { g.beginPath(); g.arc(s * (EX + 0.052 - o), -0.028, 0.0019, 0, 7); g.fill(); } }
      g.beginPath(); g.moveTo(-EX + 0.056, -0.012); g.quadraticCurveTo(0, -0.028, EX - 0.056, -0.012); g.lineWidth = 0.0135; g.strokeStyle = '#100d14'; g.stroke(); rawInk--; }
    else if (L.specs) { // SIRO podcast: thick black rectangular frames (the friends with glasses), clear lenses with a glint
      rawInk++;
      for (const s of [-1, 1]) {
        const x0 = s * EX - 0.05, y0 = -0.028, w = 0.1, h = 0.066, r = 0.014;
        g.beginPath(); g.moveTo(x0 + r, y0); g.arcTo(x0 + w, y0, x0 + w, y0 + h, r); g.arcTo(x0 + w, y0 + h, x0, y0 + h, r); g.arcTo(x0, y0 + h, x0, y0, r); g.arcTo(x0, y0, x0 + w, y0, r); g.closePath();
        g.fillStyle = 'rgba(255,255,255,.14)'; g.fill(); g.lineWidth = 0.015; g.strokeStyle = '#141018'; g.stroke();
        g.beginPath(); g.moveTo(s * EX + 0.018, -0.016); g.lineTo(s * EX + 0.032, -0.004); g.lineWidth = 0.005; g.strokeStyle = 'rgba(255,255,255,.8)'; g.stroke();
        g.beginPath(); g.moveTo(s * (EX + 0.05), -0.018); g.lineTo(s * 0.172, -0.012); g.lineWidth = 0.011; g.strokeStyle = '#141018'; g.stroke();
      }
      g.beginPath(); g.moveTo(-EX + 0.05, -0.008); g.quadraticCurveTo(0, -0.02, EX - 0.05, -0.008); g.lineWidth = 0.012; g.strokeStyle = '#141018'; g.stroke();
      rawInk--;
    }
    if (L.glasses) { rawInk++; for (const s of [-1, 1]) {   /* v12: rawInk = plain solid ink rims (no ribbon/offset -> no grey double ring) */ g.beginPath(); g.arc(s * EX, 0.006, 0.043, 0, 7); g.lineWidth = 0.0105; g.strokeStyle = INK;   /* LINE-AGENT: ref rims ~12 % of rim diameter (was 0.0075) */ g.stroke(); g.fillStyle = 'rgba(255,255,255,.12)'; g.fill(); }
      g.beginPath(); g.moveTo(-EX + 0.043, 0.001); g.quadraticCurveTo(0, -0.011, EX - 0.043, 0.001); g.lineWidth = 0.009; g.stroke(); rawInk--; }   // LINE-AGENT: bridge (was 0.0065)
    if (L.sqGlasses) { rawInk++; for (const s of [-1, 1]) { g.beginPath(); g.roundRect(s * EX - 0.05, -0.03, 0.1, 0.07, 0.016); g.fillStyle = 'rgba(255,255,255,.14)'; g.fill(); g.lineWidth = 0.013; g.strokeStyle = INK; g.stroke(); }
      g.beginPath(); g.moveTo(-EX + 0.05, -0.006); g.lineTo(EX - 0.05, -0.006); g.lineWidth = 0.01; g.strokeStyle = INK; g.stroke(); rawInk--; }   // R-moveon: thick black square frames
  });
}
/** R-moveon: wrist watch strapped round a stick forearm (anchor = band centre): metal band + round face with a glint */
export function watchColTex(col: string): PartTex {
  return mk(`watch:${col}`, 0.09, 0.07, 0.045, 0.035, 1400, (g) => {
    g.beginPath(); g.roundRect(-0.024, -0.011, 0.048, 0.022, 0.006); fillInk(g, col, 0.005);
    g.beginPath(); g.arc(0.004, 0, 0.019, 0, 7); fillInk(g, col, 0.005);
    g.beginPath(); g.arc(0.004, 0, 0.012, 0, 7); g.fillStyle = '#1b2440'; g.fill();
    g.strokeStyle = '#f6e7b4'; g.lineWidth = 0.0025; g.beginPath(); g.moveTo(0.004, 0); g.lineTo(0.004, -0.008); g.moveTo(0.004, 0); g.lineTo(0.01, 0.003); g.stroke();
    g.beginPath(); g.arc(-0.002, -0.008, 0.004, 0, 7); g.fillStyle = 'rgba(255,255,255,.85)'; g.fill();
  });
}
/** R-moveon: shirt cuff peeking out at the wrist (anchor = cuff centre) */
export function cuffTex(col: string): PartTex {
  return mk(`cuff:${col}`, 0.07, 0.05, 0.035, 0.025, 1400, (g) => { g.beginPath(); g.roundRect(-0.021, -0.01, 0.042, 0.02, 0.005); fillInk(g, col, 0.005);
    g.beginPath(); g.arc(0.012, 0, 0.004, 0, 7); g.fillStyle = '#e6b84a'; g.fill(); });
}
/** R-moveon: patent-leather glint on a shoe (anchor = the foot pivot, same frame as footTex) */
export function shineTex(view: View): PartTex {
  return mk(`shine:${view}`, 0.2, 0.08, 0.08, 0.03, 1400, (g) => {
    g.fillStyle = 'rgba(255,255,255,.8)';
    if (view === 'side') { g.beginPath(); g.ellipse(0.055, 0.009, 0.018, 0.004, -0.25, 0, 7); g.fill(); g.beginPath(); g.arc(0.08, 0.012, 0.003, 0, 7); g.fill(); }
    else { g.beginPath(); g.ellipse(-0.012, 0.012, 0.012, 0.004, -0.4, 0, 7); g.fill(); }
  });
}
// ---------- props ----------
/** wicker basket hanging from the hand (anchor = top of the handle) */
/** KAKATUA (2026-12-20): the lap of a man sitting cross-legged (bersila) on the floor in a sarung: knees out wide, the cloth over the
 *  crossed shins, two bare soles peeking out in front. Anchor = top centre (at the hips); drawn in front of the body hem. */
export function lapTex(who: Who): PartTex {
  const L = LOOKS[who], [base, pat, kind] = L.lap ?? [L.sarung ?? L.pants, L.pants, 'plain'];
  return mk(`lap:${who}`, 0.74, 0.22, 0.37, 0.02, 900, (g) => {
    const P = () => { g.moveTo(-0.16, 0); g.bezierCurveTo(-0.24, 0.0, -0.33, 0.05, -0.335, 0.1); g.bezierCurveTo(-0.34, 0.15, -0.3, 0.18, -0.24, 0.185);
      g.quadraticCurveTo(0, 0.2, 0.24, 0.185); g.bezierCurveTo(0.3, 0.18, 0.34, 0.15, 0.335, 0.1); g.bezierCurveTo(0.33, 0.05, 0.24, 0.0, 0.16, 0); g.closePath(); };
    g.beginPath(); P(); g.fillStyle = base; g.fill();
    g.save(); g.beginPath(); P(); g.clip();
    if (kind === 'ikat') {   // rows of soft diamonds + dashes (tenun ikat)
      g.fillStyle = pat;
      for (let r = 0; r < 6; r++) for (let i = -9; i <= 9; i++) { const x = i * 0.042 + (r % 2) * 0.021, y = 0.012 + r * 0.034;
        g.beginPath(); g.moveTo(x, y - 0.012); g.lineTo(x + 0.014, y); g.lineTo(x, y + 0.012); g.lineTo(x - 0.014, y); g.closePath(); g.fill(); }
      g.strokeStyle = pat; g.lineWidth = 0.004; for (let y = 0.029; y < 0.2; y += 0.034) { g.setLineDash([0.012, 0.01]); g.beginPath(); g.moveTo(-0.36, y); g.lineTo(0.36, y); g.stroke(); } g.setLineDash([]);
    } else if (kind === 'bold') {   // big black-and-white batik: zigzag bands and round motifs
      g.fillStyle = pat;
      for (let b = 0; b < 3; b++) { const y0 = 0.02 + b * 0.065; g.beginPath(); g.moveTo(-0.36, y0);
        for (let x = -0.36; x <= 0.36; x += 0.05) { g.lineTo(x + 0.025, y0 + 0.028); g.lineTo(x + 0.05, y0); } g.lineTo(0.36, y0 + 0.012); g.lineTo(-0.36, y0 + 0.012); g.closePath(); g.fill(); }
      for (let i = -3; i <= 3; i++) { const x = i * 0.1, y = 0.115 + (i % 2) * 0.03; g.beginPath(); g.arc(x, y, 0.024, 0, 7); g.fill();
        g.beginPath(); g.arc(x, y, 0.011, 0, 7); g.fillStyle = base; g.fill(); g.fillStyle = pat; }
    } else {   // plain cloth: a few soft folds
      g.strokeStyle = pat; g.lineWidth = 0.006;
      for (const [x0, x1] of [[-0.2, -0.12], [0.2, 0.12], [-0.05, 0.02]]) { g.beginPath(); g.moveTo(x0, 0.05); g.quadraticCurveTo((x0 + x1) / 2, 0.12, x1, 0.17); g.stroke(); }
    }
    g.restore();
    celBand(g, P, 0.03, -0.012);
    g.beginPath(); P(); inkS(g, 0.009);
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 0.06, 0.178, 0.034, 0.016, s * 0.25, 0, 7); fillInk(g, L.skin, 0.007);   // bare soles
      g.beginPath(); g.moveTo(s * 0.035, 0.172); g.lineTo(s * 0.045, 0.184); g.lineWidth = 0.004; g.strokeStyle = 'rgba(36,23,38,.45)'; g.stroke(); }
  });
}
/** KEBET: a faded striped t-shirt held by one corner of its hem, hanging (and swung) from the hand; anchor = the grip */
export function clothTex(main: string, stripe: string): PartTex {
  return mk('cloth' + main + stripe, 0.36, 0.52, 0.18, 0.03, 900, (g) => {
    const S = () => { g.moveTo(-0.025, 0.0); g.quadraticCurveTo(-0.09, 0.1, -0.12, 0.24); g.lineTo(-0.17, 0.3); g.lineTo(-0.13, 0.37); g.lineTo(-0.1, 0.35);
      g.quadraticCurveTo(-0.1, 0.42, -0.08, 0.47); g.quadraticCurveTo(-0.02, 0.43, 0.03, 0.46); g.quadraticCurveTo(0.07, 0.49, 0.11, 0.45);
      g.lineTo(0.15, 0.4); g.lineTo(0.12, 0.33); g.quadraticCurveTo(0.12, 0.17, 0.03, 0.0); g.closePath(); };
    g.beginPath(); S(); g.fillStyle = main; g.fill();
    g.save(); g.beginPath(); S(); g.clip(); g.fillStyle = stripe;
    for (let y = 0.04; y < 0.5; y += 0.055) { g.beginPath(); g.moveTo(-0.2, y); g.quadraticCurveTo(0, y + 0.02, 0.2, y - 0.01); g.lineTo(0.2, y + 0.016); g.quadraticCurveTo(0, y + 0.04, -0.2, y + 0.018); g.closePath(); g.fill(); }
    g.lineWidth = 0.005; g.strokeStyle = 'rgba(36,23,38,.35)';
    for (const [x0, x1] of [[-0.01, -0.05], [0.02, 0.06], [-0.04, -0.02]]) { g.beginPath(); g.moveTo(x0, 0.03); g.quadraticCurveTo((x0 + x1) / 2 + 0.02, 0.2, x1, 0.38); g.stroke(); }
    g.restore();
    g.beginPath(); g.ellipse(0.0, 0.46, 0.04, 0.012, 0, 0, Math.PI * 2); g.fillStyle = 'rgba(36,23,38,.5)'; g.fill();   // the neck hole
    g.beginPath(); S(); inkS(g, 0.01);
  });
}
// ---------- WAPRES props (2026-12-09) ----------
/** small 4-string kentrung (cak): anchor = centre of the body, neck toward -x; the rig rotates it across the belly */
/** guitar strap over the shoulder (hips = 0,0); lies on the shirt, under the guitar neck */
export const strapTex = (): PartTex => mk('taliBP', 0.24, 0.4, 0.04, 0.56, 2200, (g) => { rawInk++; taliBP(g, INK); rawInk--; });
export function guitarTex(hd = false): PartTex {
  if (hd) return mk('gitarBP', 1.0, 0.46, 0.66, 0.23, 1900, (g) => { rawInk++; gitarBP(g, INK); rawInk--; });   // BEDUL BALAPAN
  return mk('kentrung', 0.7, 0.26, 0.5, 0.13, 900, (g) => {
    g.beginPath(); g.rect(-0.42, -0.021, 0.31, 0.042); fillInk(g, '#7a4a22', 0.008);
    for (let i = 0; i < 6; i++) { const x = -0.14 - i * 0.045; g.beginPath(); g.moveTo(x, -0.018); g.lineTo(x, 0.018); g.lineWidth = 0.004; g.strokeStyle = '#efe2b8'; g.stroke(); }
    g.beginPath(); g.moveTo(-0.418, -0.03); g.lineTo(-0.478, -0.04); g.lineTo(-0.478, 0.04); g.lineTo(-0.418, 0.03); g.closePath(); fillInk(g, '#5a3416', 0.008);
    for (const y of [-1, 1]) for (const x of [-0.462, -0.436]) { g.beginPath(); g.arc(x, y * 0.047, 0.009, 0, 7); fillInk(g, '#f0e6d2', 0.004); }
    const P = () => { g.moveTo(-0.125, 0); g.bezierCurveTo(-0.125, -0.078, -0.045, -0.09, -0.012, -0.062); g.bezierCurveTo(0.03, -0.104, 0.165, -0.104, 0.165, 0);
      g.bezierCurveTo(0.165, 0.104, 0.03, 0.104, -0.012, 0.062); g.bezierCurveTo(-0.045, 0.09, -0.125, 0.078, -0.125, 0); g.closePath(); };
    g.beginPath(); P(); g.fillStyle = '#f0a848'; g.fill();
    g.save(); g.beginPath(); P(); g.clip(); g.lineWidth = 0.004; g.strokeStyle = 'rgba(150,80,20,.35)';
    for (let k = -4; k <= 4; k++) { g.beginPath(); g.moveTo(-0.13, k * 0.022); g.bezierCurveTo(-0.02, k * 0.022 + 0.01, 0.05, k * 0.024 - 0.01, 0.17, k * 0.022); g.stroke(); } g.restore();
    g.beginPath(); g.arc(-0.03, 0, 0.032, 0, 7); fillInk(g, '#3a2210', 0.006);
    g.beginPath(); g.rect(0.088, -0.03, 0.024, 0.06); fillInk(g, '#5a3416', 0.005);
    for (const y of [-0.012, -0.004, 0.004, 0.012]) { g.beginPath(); g.moveTo(0.1, y); g.lineTo(-0.45, y * 0.9); g.lineWidth = 0.0022; g.strokeStyle = '#fff6dc'; g.stroke(); }
    g.save(); g.translate(0.11, 0.052); g.rotate(0.3); g.beginPath();   // punk sticker: pink star
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.011 : 0.025, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); fillInk(g, '#ff3d8b', 0.004); g.restore();
    celBand(g, P, 0.02, -0.016);
    g.beginPath(); P(); inkS(g, 0.011);
  });
}
/** chunky gold luxury watch across the forearm (anchor = dial centre) */
/** OBOR (2026-12-21): a mop of tight black curls - ink pass of every curl first, then the fills, so the cap reads as one bumpy shape */
function curlyHair(g: G, L: Look, rx: number, ry: number, view: View) {
  const side = view === 'side', back = view === 'back', C: [number, number, number][] = [];
  let s = 7; const r01 = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const a0 = side ? -Math.PI * 1.08 : back ? -Math.PI * 1.06 : -Math.PI * 0.97, a1 = side ? -Math.PI * 0.08 : back ? Math.PI * 0.06 : -Math.PI * 0.03;
  for (let i = 0; i <= 15; i++) { const a = a0 + (a1 - a0) * i / 15; C.push([Math.cos(a) * rx * 1.0 + (side ? -0.01 : 0), Math.sin(a) * ry * 1.02 - 0.012, 0.05 + 0.014 * r01()]); }
  for (let i = 0; i <= 9; i++) { const a = a0 + 0.2 + (a1 - a0 - 0.4) * i / 9; C.push([Math.cos(a) * rx * 0.72, Math.sin(a) * ry * 0.86 - 0.02, 0.055 + 0.01 * r01()]); }
  if (!back) { const n = side ? 4 : 7, x0 = side ? rx * 0.05 : -rx * 0.72, x1 = side ? rx * 0.72 : rx * 0.72;   // fringe of curls along the hairline
    for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (i + 0.5) / n; C.push([x, -ry * 0.56 - 0.012 * Math.abs(Math.sin(i * 1.9)) + (side ? 0.0 : 0.02 * Math.pow(Math.abs(x / rx), 2)), 0.04 + 0.008 * r01()]); } }
  else for (let i = 0; i < 7; i++) { const x = -rx * 0.8 + rx * 1.6 * (i + 0.5) / 7; C.push([x, -ry * 0.25 + 0.03 * Math.sin(i * 2.1), 0.05]); }
  const cap = () => { g.beginPath(); g.ellipse(0, -0.012, rx * 0.98, ry * 1.0, 0, Math.PI * 1.0, Math.PI * 2.0); g.lineTo(rx * 0.9, back ? ry * 0.05 : -ry * 0.5); g.lineTo(-rx * 0.9, back ? ry * 0.05 : -ry * 0.5); g.closePath(); };
  g.fillStyle = INK; for (const [x, y, r] of C) { g.beginPath(); g.arc(x, y, r + OUT * 0.55, 0, 7); g.fill(); }
  g.beginPath(); cap(); g.fillStyle = L.hair; g.fill();
  g.fillStyle = L.hair; for (const [x, y, r] of C) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.lineWidth = 0.004; g.strokeStyle = 'rgba(255,255,255,.2)'; for (const [x, y, r] of C) { g.beginPath(); g.arc(x - r * 0.15, y - r * 0.15, r * 0.55, Math.PI * 1.05, Math.PI * 1.6); g.stroke(); }
}
/** OBOR (2026-12-21): black over-ear podcast headphones in the head frame (anchor = head centre, like hats): a padded band over the top
 *  of the head and two cups over the ears (front / back: both cups at the head edge; side: one cup over the ear) */
export function phonesTex(who: Who, view: View): PartTex {
  const L = LOOKS[who], k = L.headK ?? 1, S = SHAPES[who], rx = SK.RX * k * S.w, ry = SK.RY * k * S.h, side = view === 'side';
  const top = L.hairStyle === 'curly' ? ry * 1.16 : L.hairStyle === 'pompadour' || L.hairStyle === 'ikal' ? ry * 1.2 : ry * 1.07;
  return mk(`phones:${who}:${view}`, rx * 3.0, ry * (L.hairStyle === 'jambul' ? 3.5 : 3.0), rx * 1.5, ry * (L.hairStyle === 'jambul' ? 2.1 : 1.6), L.hd ? 1900 : 1100, (g) => {
    if (L.hd) { rawInk++; phonesHD(g, side, rx, ry, L.hairStyle === 'jambul' ? ry * 1.72 : L.hairStyle === 'jabrik' ? ry * 1.17 : ry * 1.31, INK, L.phonesHB); rawInk--; return; }
    const BAND = '#2a2930', CUP = '#1f1e24', PAD = '#3e3c46';
    const cup = (x: number, y: number, w: number, h: number) => {
      g.beginPath(); ell(g, x, y, w, h); fillInk(g, CUP, 0.009);
      g.beginPath(); ell(g, x - w * 0.12, y - h * 0.1, w * 0.62, h * 0.66); g.fillStyle = PAD; g.fill();
      g.beginPath(); g.arc(x - w * 0.2, y - h * 0.35, w * 0.25, Math.PI * 1.1, Math.PI * 1.7); g.lineWidth = 0.005; g.strokeStyle = 'rgba(255,255,255,.35)'; g.stroke(); };
    if (side) {
      const ex = -rx * 0.18, ey = ry * 0.1;
      g.beginPath(); g.moveTo(ex - 0.01, ey - 0.05); g.quadraticCurveTo(ex - rx * 0.08, -top * 0.95, ex + rx * 0.06, -top);
      g.lineCap = 'round'; g.lineWidth = 0.038; g.strokeStyle = INK; g.stroke(); g.lineWidth = 0.024; g.strokeStyle = BAND; g.stroke(); g.lineCap = 'butt';
      cup(ex, ey, 0.062, 0.078);
    } else {
      const cx = rx * 0.99, cy = 0.012;
      g.beginPath(); g.moveTo(-cx + 0.004, cy - 0.06); g.bezierCurveTo(-cx - 0.01, -top * 1.0, cx + 0.01, -top * 1.0, cx - 0.004, cy - 0.06);
      g.lineCap = 'round'; g.lineWidth = 0.04; g.strokeStyle = INK; g.stroke(); g.lineWidth = 0.026; g.strokeStyle = BAND; g.stroke();
      g.beginPath(); g.moveTo(-cx * 0.55, -top * 0.86); g.quadraticCurveTo(0, -top * 0.99, cx * 0.55, -top * 0.86); g.lineWidth = 0.006; g.strokeStyle = 'rgba(255,255,255,.22)'; g.stroke(); g.lineCap = 'butt';
      for (const s of [-1, 1]) cup(s * cx, cy, 0.036, 0.074);
    }
  });
}
/** OBOR (2026-12-21): corded handheld dynamic mic held upright (anchor = the fist; the fist is redrawn over the handle so it reads gripped),
 *  black grille ball, a short cable hanging from the tail */
/** MONYET (2026-12-21): a woodcutter's axe held in the fist (PersonP.axe). Drawn in the hand frame WITHOUT compensation, so it follows the
 *  forearm: the handle continues past the fist (canvas +y = away from the elbow), the steel head at its tip with the blade toward +x */
export function axeTex(): PartTex {
  return mk('axe1', 0.36, 0.62, 0.12, 0.1, 1000, (g) => {
    g.beginPath(); g.moveTo(-0.014, -0.07); g.lineTo(0.014, -0.07); g.lineTo(0.017, 0.47); g.lineTo(-0.017, 0.47); g.closePath(); fillInk(g, '#b07a3a', 0.008);
    g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(-0.008, -0.06, 0.005, 0.5);
    g.beginPath(); g.moveTo(-0.03, 0.36); g.lineTo(0.05, 0.37); g.quadraticCurveTo(0.12, 0.33, 0.17, 0.3); g.quadraticCurveTo(0.2, 0.41, 0.17, 0.52); g.quadraticCurveTo(0.12, 0.49, 0.05, 0.46); g.lineTo(-0.03, 0.47); g.closePath();
    fillInk(g, '#9aa4b4', 0.009);
    g.beginPath(); g.moveTo(0.15, 0.31); g.quadraticCurveTo(0.18, 0.41, 0.15, 0.51); g.lineWidth = 0.014; g.strokeStyle = '#e8eef6'; g.stroke();
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(-0.028, 0.43, 0.08, 0.03);
  });
}
/** SENTAUR snC: the red round patch on the right elbow (k 0) / a red zig-zag print on the left upper sleeve (k 1). Anchor: the elbow / the shoulder */
export function patchTex(k: 0 | 1, col: string): PartTex {
  return mk(`patch:${k}:${col}`, 0.08, 0.2, 0.04, 0.03, 1500, (g) => {
    if (k === 0) { g.beginPath(); g.arc(0, 0, 0.0225, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = 0.004; g.strokeStyle = INK; g.stroke(); g.lineWidth = 0.0026; g.strokeStyle = 'rgba(20,12,22,.55)'; for (const a of [-0.7, 0, 0.7]) { g.beginPath(); g.moveTo(0, 0.016); g.lineTo(Math.sin(a) * 0.018, -Math.cos(a) * 0.016); g.stroke(); } }
    else { g.lineCap = 'round'; g.lineJoin = 'round'; for (const y of [0.05, 0.078, 0.106, 0.134]) { g.beginPath(); g.moveTo(-0.0095, y); g.lineTo(-0.0035, y + 0.011); g.lineTo(0.0035, y); g.lineTo(0.0095, y + 0.011); g.lineWidth = 0.0055; g.strokeStyle = col; g.stroke(); } g.lineCap = 'butt'; }
  });
}
/** SENTAUR: a bright yellow sofa cushion hugged in front of the belly (PersonP.bantal); anchor = its centre */
export function cushionTex(hd = false): PartTex {
  if (hd) return mk('bantalhd', 0.56, 0.48, 0.28, 0.24, 1900, (g) => { rawInk++; cushionHD(g, INK); rawInk--; });
  return mk('bantal', 0.5, 0.48, 0.25, 0.24, 1000, (g) => {
    const P = () => { g.moveTo(-0.2, -0.17); g.quadraticCurveTo(0, -0.125, 0.2, -0.17); g.quadraticCurveTo(0.225, -0.18, 0.21, -0.15); g.quadraticCurveTo(0.165, 0, 0.21, 0.15); g.quadraticCurveTo(0.22, 0.185, 0.185, 0.17); g.quadraticCurveTo(0, 0.13, -0.185, 0.17); g.quadraticCurveTo(-0.225, 0.185, -0.21, 0.15); g.quadraticCurveTo(-0.165, 0, -0.21, -0.15); g.quadraticCurveTo(-0.225, -0.18, -0.2, -0.17); g.closePath(); };
    inkUnder(g, P); g.beginPath(); P(); g.fillStyle = '#f7e436'; g.fill(); celBand(g, P, 0.03, -0.02, '#d2b80c');
    g.beginPath(); g.moveTo(-0.13, -0.09); g.quadraticCurveTo(-0.06, -0.04, -0.02, -0.06); g.moveTo(0.13, 0.08); g.quadraticCurveTo(0.07, 0.04, 0.02, 0.06); g.lineWidth = 0.006; g.strokeStyle = 'rgba(120,70,0,.45)'; g.stroke();
    g.beginPath(); P(); inkS(g);
  });
}
/** KELUARGA BHAP: the broadcast mic in the fist */
export const mikBHTex = (cord = true): PartTex => mk(`skin:mic:bh${cord ? '' : ':nocord'}:fill`, 0.18, 0.42, 0.09, 0.205, 2200, (g) => { rawInk++; mikBH(g, INK, cord); rawInk--; g.beginPath(); g.ellipse(0, 0.012, 0.041, 0.037, 0, 0, 7); fillInk(g, FACE, LIMB_INK); for (const y of [-0.007, 0.012, 0.031]) { g.beginPath(); g.moveTo(0.006, y); g.quadraticCurveTo(0.024, y - 0.003, 0.037, y + 0.002); g.lineWidth = 0.0042; g.strokeStyle = 'rgba(36,23,38,.75)'; g.stroke(); } });
export function micTex(white = false, cord = true, hd = false, fest = false): PartTex {   // white: SENTAUR, the fist in the face white; cord false = the cord runs behind a hugged cushion
  if (hd) return mk(`skin:mic:hd${fest ? ':mc' : cord ? '' : ':nocord'}:fill`, 0.16, fest ? 0.42 : 0.36, 0.08, fest ? 0.22 : 0.17, fest ? 2600 : 2000, (g) => { rawInk++; if (fest) micFestMC(g, INK); else micHD(g, INK, cord); rawInk--; g.beginPath(); g.arc(0, 0.012, 0.037, 0, 7); fillInk(g, FACE, LIMB_INK); for (const y of [-0.006, 0.012, 0.03]) { g.beginPath(); g.moveTo(0.006, y); g.quadraticCurveTo(0.022, y - 0.003, 0.033, y + 0.002); g.lineWidth = 0.0042; g.strokeStyle = 'rgba(36,23,38,.75)'; g.stroke(); } });
  return mk(white ? (cord ? 'skin:mic:fill' : 'skin:mic:nocord:fill') : cord ? 'mich' : 'mich:nocord', 0.16, 0.34, 0.08, 0.15, 1300, (g) => {
    if (cord) { g.beginPath(); g.moveTo(0, 0.05); g.bezierCurveTo(0.004, 0.11, 0.05, 0.12, 0.034, 0.18); g.lineWidth = 0.013; g.strokeStyle = INK; g.stroke(); g.lineWidth = 0.006; g.strokeStyle = '#2a2930'; g.stroke(); }
    g.beginPath(); g.moveTo(-0.011, 0.05); g.lineTo(-0.014, -0.075); g.lineTo(0.014, -0.075); g.lineTo(0.011, 0.05); g.closePath(); fillInk(g, '#26252c', 0.008);
    g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(-0.008, -0.07, 0.004, 0.11);
    g.beginPath(); g.rect(-0.017, -0.088, 0.034, 0.016); fillInk(g, '#4a4952', 0.007);
    g.beginPath(); g.arc(0, -0.112, 0.029, 0, 7); fillInk(g, '#34333b', 0.009);
    g.save(); g.beginPath(); g.arc(0, -0.112, 0.026, 0, 7); g.clip(); g.fillStyle = 'rgba(255,255,255,.22)';
    for (let x = -0.03; x < 0.03; x += 0.008) for (let y = -0.14; y < -0.08; y += 0.008) { g.beginPath(); g.arc(x + ((y * 125) % 2 ? 0.004 : 0), y, 0.0016, 0, 7); g.fill(); } g.restore();
    g.beginPath(); g.arc(-0.009, -0.122, 0.009, Math.PI * 1.0, Math.PI * 1.7); g.lineWidth = 0.004; g.strokeStyle = 'rgba(255,255,255,.5)'; g.stroke();
    g.beginPath(); g.arc(0, 0.008, white ? 0.036 : 0.03, 0, 7); fillInk(g, white ? FACE : LIMB, LIMB_INK);   // the fist over the handle
    if (white) { g.lineCap = 'round'; g.lineWidth = 0.0055; g.strokeStyle = INK; for (const y of [-0.004, 0.011]) { g.beginPath(); g.moveTo(-0.03, y); g.quadraticCurveTo(-0.014, y + 0.007, -0.003, y + 0.002); g.stroke(); } g.lineCap = 'butt'; }   // finger lines
  });
}
/** OBOR (2026-12-21): a bamboo torch (obor) held in the fist (anchor = fist): pole, a dark wick wrap at the top, a flame (fr 0..2 = three
 *  flicker shapes, swap per frame) */
export function oborTex(fr: number): PartTex {
  return mk(`obor2_${fr}`, 0.34, 1.06, 0.17, 0.86, 1000, (g) => {   // canvas spans 0.86 m above the fist (pole + cap + flame) to 0.2 m below
    const H = 0.44;
    g.beginPath(); g.moveTo(-0.015, 0.18); g.lineTo(-0.016, -H); g.lineTo(0.016, -H); g.lineTo(0.015, 0.18); g.closePath(); fillInk(g, '#d8b46a', 0.008);
    for (const y of [0.1, -0.12, -0.32]) { g.beginPath(); g.moveTo(-0.015, y); g.lineTo(0.015, y); g.lineWidth = 0.005; g.strokeStyle = '#8a6a32'; g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(-0.01, -H + 0.02, 0.005, H + 0.14);
    g.beginPath(); g.moveTo(-0.03, -H + 0.03); g.lineTo(-0.034, -H - 0.06); g.lineTo(0.034, -H - 0.06); g.lineTo(0.03, -H + 0.03); g.closePath(); fillInk(g, '#5a3a2a', 0.008);
    for (const y of [-H - 0.035, -H - 0.01]) { g.beginPath(); g.moveTo(-0.033, y); g.lineTo(0.033, y + 0.008); g.lineWidth = 0.004; g.strokeStyle = '#2a1a14'; g.stroke(); }
    const w = [[0.1, 0.29, -0.015], [0.11, 0.32, 0.017], [0.098, 0.28, 0.0]][fr % 3];
    const fl = (k: number, col: string) => { const fw = w[0] * k, fh = w[1] * k, b = -H - 0.06, tip = w[2] * k;
      g.beginPath(); g.moveTo(-fw, b); g.bezierCurveTo(-fw * 1.2, b - fh * 0.4, -fw * 0.2 + tip, b - fh * 0.62, tip, b - fh);
      g.bezierCurveTo(fw * 0.25 + tip, b - fh * 0.6, fw * 1.25, b - fh * 0.42, fw, b); g.quadraticCurveTo(0, b + fw * 0.5, -fw, b); g.closePath(); g.fillStyle = col; g.fill(); return () => { g.lineWidth = 0.008; g.strokeStyle = INK; g.stroke(); }; };
    fl(1, '#ff6a1a')(); fl(0.72, '#ffb020'); fl(0.42, '#fff2a0');
  });
}
export function watchTex(dark = false, kind?: Look['wrist']): PartTex {
  if (kind === 'hijau' || kind === 'perak' || kind === 'digital' || kind === 'emas') return mk('watch:' + kind, 0.1, 0.08, 0.05, 0.04, 2800, (g) => { rawInk++; g.scale(0.86, 0.86); jamHD(g, kind, INK); rawInk--; });   // GRIND BOYS
  if (kind === 'gelang') return mk('watch:gelang', 0.1, 0.06, 0.05, 0.03, 2200, (g) => { for (let i = -4; i <= 4; i++) { g.beginPath(); g.ellipse(i * 0.0078, 0.003 * Math.cos(i * 0.6), 0.0056, 0.0072, 0, 0, 7); fillInk(g, i % 3 ? '#fffdf6' : '#d8d2c2', 0.0034); g.beginPath(); g.arc(i * 0.0078 - 0.0015, -0.002, 0.0014, 0, 7); g.fillStyle = '#ffffff'; g.fill(); } });
  if (kind) return mk('watch:' + kind, 0.1, 0.08, 0.05, 0.04, 2200, (g) => { const c = kind === 'merah' ? ['#d8242c', '#8e1018', '#ff8a80'] : ['#2c2b35', '#121118', '#7a788c'];
    g.beginPath(); g.moveTo(-0.033, -0.014); g.lineTo(0.033, -0.014); g.quadraticCurveTo(0.037, 0, 0.033, 0.014); g.lineTo(-0.033, 0.014); g.quadraticCurveTo(-0.037, 0, -0.033, -0.014); g.closePath(); fillInk(g, c[0], 0.006); rawInk++;
    for (const x of [-0.028, -0.023, 0.023, 0.028]) { g.beginPath(); g.moveTo(x, -0.012); g.lineTo(x, 0.012); g.lineWidth = 0.0018; g.strokeStyle = c[1]; g.stroke(); } g.fillStyle = c[2]; g.fillRect(-0.03, -0.0105, 0.06, 0.0022);
    g.beginPath(); g.arc(0, 0, 0.0225, 0, 7); g.fillStyle = c[1]; g.fill(); g.lineWidth = 0.005; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(0, 0, 0.0175, 0, 7); g.lineWidth = 0.0024; g.strokeStyle = c[2]; g.stroke(); g.beginPath(); g.arc(0, 0, 0.0145, 0, 7); g.fillStyle = '#101820'; g.fill();
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.beginPath(); g.moveTo(Math.cos(a) * 0.0135, Math.sin(a) * 0.0135); g.lineTo(Math.cos(a) * 0.0112, Math.sin(a) * 0.0112); g.lineWidth = 0.0013; g.strokeStyle = '#ffffff'; g.stroke(); }
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -0.0095); g.moveTo(0, 0); g.lineTo(0.007, 0.003); g.lineWidth = 0.0021; g.strokeStyle = '#ffe9a8'; g.stroke(); g.beginPath(); g.arc(-0.006, -0.007, 0.0026, 0, 7); g.fillStyle = 'rgba(255,255,255,.9)'; g.fill(); rawInk--; });
  return mk(dark ? 'watchd' : 'watchg', 0.09, 0.07, 0.045, 0.035, 1600, (g) => {
    const band = () => { g.moveTo(-0.029, -0.013); g.lineTo(0.029, -0.013); g.quadraticCurveTo(0.033, 0, 0.029, 0.013); g.lineTo(-0.029, 0.013); g.quadraticCurveTo(-0.033, 0, -0.029, -0.013); g.closePath(); };
    g.beginPath(); band(); fillInk(g, dark ? '#25242d' : '#f2c040', 0.0055);
    for (const x of [-0.021, -0.013, 0.013, 0.021]) { g.beginPath(); g.moveTo(x, -0.012); g.lineTo(x, 0.012); g.lineWidth = 0.0022; g.strokeStyle = dark ? '#4a4956' : '#b8841a'; g.stroke(); }
    g.beginPath(); g.arc(0, 0, 0.0185, 0, 7); fillInk(g, dark ? '#3a3946' : '#ffd65a', 0.0055);
    g.beginPath(); g.arc(0, 0, 0.0125, 0, 7); g.fillStyle = dark ? '#121118' : '#163a6e'; g.fill();
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -0.009); g.moveTo(0, 0); g.lineTo(0.007, 0.002); g.lineWidth = 0.0022; g.strokeStyle = '#ffe9a8'; g.stroke();
    g.beginPath(); g.arc(-0.006, -0.008, 0.0035, 0, 7); g.fillStyle = 'rgba(255,255,255,.85)'; g.fill();
  });
}
/** smartphone held upright (anchor = bottom centre, sits on the hand) */
export function phoneTex(): PartTex {
  return mk('phoneh', 0.1, 0.18, 0.05, 0.16, 1200, (g) => {
    const P = () => { const x0 = -0.036, x1 = 0.036, y0 = -0.15, y1 = -0.004, r = 0.012; g.moveTo(x0 + r, y0); g.arcTo(x1, y0, x1, y1, r); g.arcTo(x1, y1, x0, y1, r); g.arcTo(x0, y1, x0, y0, r); g.arcTo(x0, y0, x1, y0, r); g.closePath(); };
    g.beginPath(); P(); fillInk(g, '#1d1c24', 0.007);
    const gr = g.createLinearGradient(0, -0.14, 0, -0.012); gr.addColorStop(0, '#9fe6ff'); gr.addColorStop(1, '#5f8cff'); g.fillStyle = gr; g.fillRect(-0.029, -0.139, 0.058, 0.124);
    g.beginPath(); g.arc(0, -0.03, 0.011, 0, 7); g.fillStyle = '#2fd05a'; g.fill();
    g.beginPath(); g.arc(0, -0.1, 0.014, 0, 7); g.fillStyle = '#ffffff'; g.fill();
  });
}
/** ROBOT (2026-12-14): a 600 ml mineral-water bottle (generic teal label with a white drop, blue cap). kind 1 = strapped along the forearm
 *  (anchor = the elbow end; the cap points down the forearm just past the fist, the peeled label wraps the arm as the glue strap);
 *  kind 2 = held upright in the hand (anchor = bottom centre on the hand) */
export function bottleTex(kind: 1 | 2): PartTex {
  const L = 0.3, R = 0.04;
  return mk(`bottle${kind}`, 0.16, L + 0.05, 0.08, kind === 1 ? 0.01 : L + 0.03, 1400, (g) => {
    if (kind === 2) g.scale(1, -1);
    const body = () => { g.moveTo(-R, 0.0); g.lineTo(R, 0.0); g.lineTo(R, L - 0.09); g.quadraticCurveTo(R, L - 0.05, 0.016, L - 0.04); g.lineTo(0.016, L - 0.02);
      g.lineTo(-0.016, L - 0.02); g.lineTo(-0.016, L - 0.04); g.quadraticCurveTo(-R, L - 0.05, -R, L - 0.09); g.closePath(); };
    g.beginPath(); body(); const gr = g.createLinearGradient(-R, 0, R, 0); gr.addColorStop(0, '#9fdcff'); gr.addColorStop(0.45, '#e8f8ff'); gr.addColorStop(1, '#7cc8f4');
    g.fillStyle = gr; g.fill(); g.lineWidth = 0.007; g.strokeStyle = INK; g.stroke();
    for (const y of [0.04, 0.075]) { g.beginPath(); g.moveTo(-R + 0.004, y); g.lineTo(R - 0.004, y); g.lineWidth = 0.003; g.strokeStyle = 'rgba(60,120,170,.55)'; g.stroke(); }
    const lw = kind === 1 ? 0.075 : R;     // kind 1: the label strip runs past the bottle edge round the forearm (the "lem" strap)
    g.beginPath(); g.rect(-lw, 0.1, lw + R, 0.075); g.fillStyle = '#1fa8b8'; g.fill(); g.lineWidth = 0.006; g.strokeStyle = INK; g.stroke();
    g.beginPath(); g.moveTo(-lw + 0.006, 0.168); g.quadraticCurveTo(-lw * 0.3, 0.155, R - 0.006, 0.168); g.lineWidth = 0.004; g.strokeStyle = '#ffffff'; g.stroke();
    g.beginPath(); g.moveTo(0.004, 0.118); g.quadraticCurveTo(0.018, 0.138, 0.004, 0.152); g.quadraticCurveTo(-0.01, 0.138, 0.004, 0.118); g.fillStyle = '#ffffff'; g.fill();
    g.beginPath(); g.rect(-0.02, L - 0.022, 0.04, 0.03); g.fillStyle = '#2f6fe0'; g.fill(); g.lineWidth = 0.006; g.strokeStyle = INK; g.stroke();
    g.beginPath(); g.moveTo(-R + 0.012, 0.015); g.lineTo(-R + 0.012, L - 0.11); g.lineWidth = 0.006; g.strokeStyle = 'rgba(255,255,255,.85)'; g.stroke();
  });
}
/** ROBOT (2026-12-14): the shades light up as robot eyes - the same lens shapes as the shades in accTex, glowing red with a hot white core */
export function roboTex(): PartTex {
  return mk('robo', 0.44, 0.32, 0.22, 0.16, 1200, (g) => {
    for (const s of [-1, 1]) {
      const X = (u: number) => s * (EX + u * s);
      g.beginPath(); g.moveTo(X(-0.055), -0.034); g.lineTo(X(0.062), -0.038);
      g.quadraticCurveTo(X(0.068), 0.002, X(0.049), 0.033); g.quadraticCurveTo(X(0.006), 0.055, X(-0.034), 0.041); g.quadraticCurveTo(X(-0.059), 0.029, X(-0.055), -0.034); g.closePath();
      const gr = g.createRadialGradient(s * EX, 0.004, 0.003, s * EX, 0.004, 0.062); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.28, '#ffd6cc'); gr.addColorStop(0.6, '#ff3a2a'); gr.addColorStop(1, '#c00c12');
      g.fillStyle = gr; g.fill(); g.lineWidth = 0.0095; g.strokeStyle = INK; g.stroke();
    }
  });
}
export function basketTex(): PartTex {
  return mk('basket', 0.4, 0.36, 0.2, 0.03, 900, (g) => {
    g.beginPath(); g.arc(0, 0.13, 0.12, Math.PI * 1.05, Math.PI * 1.95); g.lineWidth = 0.026; g.strokeStyle = INK; g.stroke(); g.lineWidth = 0.012; g.strokeStyle = '#a8703a'; g.stroke();
    for (const [x, y, r, c] of [[-0.07, 0.115, 0.045, '#e8483a'], [0.05, 0.1, 0.05, '#f2b234'], [-0.01, 0.1, 0.04, '#7aa04a'], [0.1, 0.12, 0.035, '#d0532f']] as [number, number, number, string][]) { g.beginPath(); g.arc(x, y, r, 0, 7); fillInk(g, c, 0.008); }
    g.beginPath(); g.moveTo(-0.07, 0.07); g.lineTo(-0.06, 0.045); g.lineWidth = 0.008; g.strokeStyle = INK; g.stroke();
    const P = () => { g.moveTo(-0.16, 0.13); g.lineTo(0.16, 0.13); g.lineTo(0.13, 0.3); g.quadraticCurveTo(0, 0.315, -0.13, 0.3); g.closePath(); };
    g.beginPath(); P(); g.fillStyle = '#c8914a'; g.fill();
    g.save(); g.beginPath(); P(); g.clip(); g.lineWidth = 0.006; g.strokeStyle = 'rgba(36,23,38,.45)';
    for (let y = 0.15; y < 0.31; y += 0.03) { g.beginPath(); for (let x = -0.16; x <= 0.16; x += 0.02) g.lineTo(x, y + Math.sin(x * 160) * 0.006); g.stroke(); }
    for (let x = -0.15; x < 0.16; x += 0.04) { g.beginPath(); g.moveTo(x, 0.13); g.lineTo(x * 0.85, 0.31); g.stroke(); } g.restore();
    celBand(g, P, 0.03, -0.01);
    g.beginPath(); P(); inkS(g, 0.01);
    g.beginPath(); g.rect(-0.17, 0.12, 0.34, 0.03); fillInk(g, '#a8703a', 0.008);
  });
}
/** HAJI BOLOT: things held in a hand, drawn upright (anchor = the fist): a black hand mic, a phone with a lit notes screen */
export function micHeldTex(): PartTex {
  return mk('mic', 0.08, 0.22, 0.04, 0.16, 1400, (g) => {
    g.beginPath(); g.moveTo(-0.011, -0.03); g.lineTo(-0.008, 0.04); g.lineTo(0.008, 0.04); g.lineTo(0.011, -0.03); g.closePath(); fillInk(g, '#1c1b21', 0.006);
    g.beginPath(); g.roundRect(-0.016, -0.05, 0.032, 0.026, 0.006); fillInk(g, '#2a2930', 0.006);
    g.beginPath(); g.arc(0, -0.088, 0.03, 0, 7); fillInk(g, '#3a3a42', 0.006);
    g.save(); g.beginPath(); g.arc(0, -0.088, 0.027, 0, 7); g.clip(); g.strokeStyle = 'rgba(200,200,210,.55)'; g.lineWidth = 0.002;
    for (let k = -0.03; k <= 0.03; k += 0.007) { g.beginPath(); g.moveTo(k, -0.12); g.lineTo(k + 0.02, -0.06); g.stroke(); g.beginPath(); g.moveTo(k, -0.12); g.lineTo(k - 0.02, -0.06); g.stroke(); }
    g.restore(); g.beginPath(); g.arc(-0.01, -0.1, 0.007, 0, 7); g.fillStyle = 'rgba(255,255,255,.7)'; g.fill();
  });
}
export function phoneHeldTex(): PartTex {
  return mk('phone', 0.1, 0.16, 0.05, 0.11, 1400, (g) => {
    g.beginPath(); g.roundRect(-0.03, -0.1, 0.06, 0.11, 0.01); fillInk(g, '#22212a', 0.006);
    g.beginPath(); g.roundRect(-0.025, -0.094, 0.05, 0.098, 0.006); g.fillStyle = '#fff6c8'; g.fill();
    g.fillStyle = '#e8a81a'; g.fillRect(-0.025, -0.094, 0.05, 0.014);
    g.fillStyle = '#6a6470'; for (const [y, w] of [[-0.07, 0.036], [-0.06, 0.03], [-0.05, 0.038], [-0.04, 0.024], [-0.03, 0.034]] as [number, number][]) g.fillRect(-0.019, y, w, 0.004);
  });
}
// ---- RONALDO TEBET hand props: red card, whistle, megaphone, flag; overhead cards: a golden cup, the substitution board
export type HeldK = 'mic' | 'phone' | 'card' | 'whistle' | 'toa' | 'flag' | 'ball';
export function heldTex(k: HeldK): PartTex {
  if (k === 'mic') return micHeldTex(); if (k === 'phone') return phoneHeldTex();
  if (k === 'card') return mk('h:card', 0.2, 0.26, 0.1, 0.22, 1400, (g) => { g.beginPath(); g.roundRect(-0.052, -0.19, 0.104, 0.15, 0.012); fillInk(g, '#f0202c', 0.009); rawInk++; g.beginPath(); g.moveTo(-0.04, -0.178); g.lineTo(0.01, -0.178); g.lineTo(-0.04, -0.1); g.closePath(); g.fillStyle = 'rgba(255,255,255,.28)'; g.fill(); rawInk--; });
  if (k === 'whistle') return mk('h:whistle', 0.16, 0.12, 0.08, 0.07, 1500, (g) => { g.beginPath(); g.roundRect(-0.01, -0.038, 0.06, 0.02, 0.004); fillInk(g, '#c8ccd6', 0.006); g.beginPath(); g.arc(-0.014, -0.014, 0.026, 0, 7); fillInk(g, '#dfe4ec', 0.006); g.beginPath(); g.arc(-0.014, -0.014, 0.01, 0, 7); g.fillStyle = '#26252e'; g.fill(); });
  if (k === 'ball') return mk('h:ball', 0.26, 0.26, 0.13, 0.13, 1300, (g) => { ballPaint(g, 0, 0, 0.1); });
  if (k === 'flag') return mk('h:flag', 0.52, 0.7, 0.06, 0.62, 1000, (g) => { g.beginPath(); g.rect(-0.008, -0.6, 0.016, 0.64); fillInk(g, '#c8904e', 0.006);
    g.beginPath(); g.moveTo(0.008, -0.59); g.quadraticCurveTo(0.12, -0.63, 0.22, -0.585); g.quadraticCurveTo(0.33, -0.55, 0.43, -0.59); g.lineTo(0.43, -0.35); g.quadraticCurveTo(0.33, -0.31, 0.22, -0.345); g.quadraticCurveTo(0.12, -0.39, 0.008, -0.35); g.closePath(); fillInk(g, '#7a3fd0', 0.008);
    rawInk++; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.03 : 0.07; g.lineTo(0.22 + r * Math.cos(a), -0.468 + r * Math.sin(a)); } g.closePath(); g.fillStyle = '#ffd23a'; g.fill(); rawInk--; });
  return mk('h:toa', 0.42, 0.3, 0.1, 0.15, 1300, (g) => {   // megaphone, horn to +x
    g.beginPath(); g.moveTo(-0.04, -0.028); g.lineTo(0.08, -0.045); g.lineTo(0.23, -0.115); g.lineTo(0.23, 0.115); g.lineTo(0.08, 0.045); g.lineTo(-0.04, 0.028); g.closePath(); fillInk(g, '#ffffff', 0.009);
    g.beginPath(); g.moveTo(0.08, -0.045); g.lineTo(0.115, -0.061); g.lineTo(0.115, 0.061); g.lineTo(0.08, 0.045); g.closePath(); fillInk(g, '#e2312b', 0.006);
    g.beginPath(); ell(g, 0.232, 0, 0.028, 0.118); fillInk(g, '#e2312b', 0.008); g.beginPath(); ell(g, 0.236, 0, 0.014, 0.08); g.fillStyle = '#3a0f16'; g.fill(); g.beginPath(); g.roundRect(-0.066, -0.034, 0.03, 0.068, 0.008); fillInk(g, '#26252e', 0.006); });
}
/** a classic football, painted crisp (white with dark pentagons and seams) */
export function ballPaint(g: G, x: number, y: number, r: number, rot = 0) {
  g.save(); g.translate(x, y); g.beginPath(); g.arc(0, 0, r, 0, 7); fillInk(g, '#ffffff', r * 0.1); rawInk++; g.beginPath(); g.arc(0, 0, r * 0.96, 0, 7); g.clip(); g.rotate(rot);
  const pent = (cx: number, cy: number, s: number, a0: number) => { g.beginPath(); for (let i = 0; i < 5; i++) g.lineTo(cx + s * Math.cos(a0 + i * 1.2566), cy + s * Math.sin(a0 + i * 1.2566)); g.closePath(); g.fillStyle = '#1c1b22'; g.fill(); };
  pent(0, 0, r * 0.36, -Math.PI / 2); g.lineWidth = r * 0.055; g.strokeStyle = '#1c1b22';
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 1.2566; g.beginPath(); g.moveTo(r * 0.36 * Math.cos(a), r * 0.36 * Math.sin(a)); g.lineTo(r * 0.68 * Math.cos(a), r * 0.68 * Math.sin(a)); g.stroke(); pent(r * 0.98 * Math.cos(a), r * 0.98 * Math.sin(a), r * 0.34, a + Math.PI);
    g.beginPath(); g.moveTo(r * 0.68 * Math.cos(a), r * 0.68 * Math.sin(a)); g.lineTo(r * 0.8 * Math.cos(a + 0.63), r * 0.8 * Math.sin(a + 0.63)); g.lineTo(r * 0.68 * Math.cos(a + 1.2566), r * 0.68 * Math.sin(a + 1.2566)); g.stroke(); }
  g.beginPath(); g.arc(-r * 0.35, -r * 0.45, r * 0.2, 0, 7); g.fillStyle = 'rgba(255,255,255,.55)'; g.fill(); g.beginPath(); g.arc(r * 0.35, r * 0.4, r * 1.1, 0, 7); g.arc(-r * 0.12, -r * 0.14, r * 1.12, 0, 7, true); g.fillStyle = 'rgba(60,50,90,.2)'; g.fill(); rawInk--; g.restore();
}
export type OverK = 'cup' | 'sub';
export function overTex(k: OverK): PartTex {
  if (k === 'sub') return mk('o:sub', 0.76, 0.42, 0.38, 0.36, 1300, (g) => {   // the fourth official's board: 7 off, 20 on
    g.beginPath(); g.roundRect(-0.34, -0.33, 0.68, 0.3, 0.03); fillInk(g, '#16151b', 0.011); rawInk++; g.fillStyle = '#0c2a18'; g.fillRect(-0.31, -0.3, 0.3, 0.24); g.fillStyle = '#2c0d12'; g.fillRect(0.01, -0.3, 0.3, 0.24);
    g.beginPath(); g.moveTo(-0.3, -0.12); g.lineTo(-0.272, -0.165); g.lineTo(-0.244, -0.12); g.closePath(); g.fillStyle = '#3aff6a'; g.fill(); g.beginPath(); g.moveTo(0.3, -0.24); g.lineTo(0.272, -0.195); g.lineTo(0.244, -0.24); g.closePath(); g.fillStyle = '#ff3a4a'; g.fill(); rawInk--;
    kitText(g, '20', -0.13, -0.18, 0.17, 0.22, '#3aff6a', 'rgba(20,80,40,.6)'); kitText(g, '7', 0.13, -0.18, 0.17, 0.2, '#ff3a4a', 'rgba(90,10,20,.6)'); });
  return mk('o:cup', 0.62, 0.62, 0.31, 0.56, 1300, (g) => {   // an own cup design: two big handles, a star, a dark plinth
    const gold = g.createLinearGradient(-0.16, 0, 0.16, 0); gold.addColorStop(0, '#c98512'); gold.addColorStop(0.28, '#ffe88a'); gold.addColorStop(0.5, '#ffc62e'); gold.addColorStop(0.78, '#e89a14'); gold.addColorStop(1, '#a86408');
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 0.13, -0.44); g.bezierCurveTo(s * 0.29, -0.5, s * 0.29, -0.24, s * 0.085, -0.2); g.lineWidth = 0.046; g.strokeStyle = INK; rawInk++; g.stroke(); g.lineWidth = 0.028; g.strokeStyle = '#ffc62e'; g.stroke(); g.lineWidth = 0.008; g.strokeStyle = '#fff2b0'; g.stroke(); rawInk--; }
    g.beginPath(); g.moveTo(-0.165, -0.5); g.lineTo(0.165, -0.5); g.bezierCurveTo(0.17, -0.3, 0.1, -0.19, 0.035, -0.165); g.lineTo(0.032, -0.1); g.lineTo(0.085, -0.07); g.lineTo(-0.085, -0.07); g.lineTo(-0.032, -0.1); g.lineTo(-0.035, -0.165); g.bezierCurveTo(-0.1, -0.19, -0.17, -0.3, -0.165, -0.5); g.closePath(); fillInk(g, '#ffc62e', 0.011); g.fillStyle = gold; g.fill();
    g.beginPath(); ell(g, 0, -0.5, 0.165, 0.026); fillInk(g, '#ffe88a', 0.009); g.beginPath(); ell(g, 0, -0.498, 0.135, 0.015); g.fillStyle = '#a86408'; g.fill();
    g.beginPath(); g.roundRect(-0.105, -0.072, 0.21, 0.07, 0.01); fillInk(g, '#1f7a4a', 0.009); rawInk++; g.fillStyle = '#ffd23a'; g.fillRect(-0.07, -0.05, 0.14, 0.024);
    g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.024 : 0.056; g.lineTo(r * Math.cos(a), -0.35 + r * Math.sin(a)); } g.closePath(); g.fillStyle = '#fff6c8'; g.fill(); g.lineWidth = 0.005; g.strokeStyle = '#a86408'; g.stroke();
    g.beginPath(); g.moveTo(-0.125, -0.46); g.quadraticCurveTo(-0.122, -0.32, -0.075, -0.24); g.lineWidth = 0.016; g.strokeStyle = 'rgba(255,255,255,.8)'; g.stroke(); rawInk--; });
}
export function armbandTex(c: [string, string]): PartTex {
  return mk(`armband:${c.join()}`, 0.1, 0.09, 0.05, 0.045, 1600, (g) => { g.beginPath(); g.roundRect(-0.03, -0.028, 0.06, 0.056, 0.008); fillInk(g, c[0], 0.0075); rawInk++; g.fillStyle = c[1]; g.fillRect(-0.028, -0.008, 0.056, 0.007); g.fillRect(-0.028, 0.004, 0.056, 0.007); rawInk--; });
}
export function sweatTex(): PartTex {
  return mk('sweat', 0.07, 0.1, 0.035, 0.02, 900, (g) => {
    g.beginPath(); g.moveTo(0, -0.008); g.quadraticCurveTo(0.03, 0.035, 0.018, 0.055); g.quadraticCurveTo(0, 0.07, -0.018, 0.055); g.quadraticCurveTo(-0.03, 0.035, 0, -0.008); g.closePath(); fillInk(g, '#9fd8f0', 0.007);
    g.beginPath(); ell(g, -0.007, 0.042, 0.005, 0.009); g.fillStyle = '#fff'; g.fill();
  });
}
