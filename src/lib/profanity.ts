const BANNED_STEMS = [
  'лох',
  'пидор',
  'пидр',
  'хуй',
  'хуе',
  'елда',
  'пизд',
  'манд',
  'вагин',
  'еблан',
  'ебанут',
  'чмо',
  'уебок',
  'уебищ',
  'хуесос',
  'ебанат',
  'петушар',
  'шлюх',
  'гандон',
  'презерв',
  'дроч',
  'проститут',
  'солев',
  'наркот',
  'наркоман',
  'нарик',
  'лсд',
  'гашиш',
  'пиздюк',
  'пиздализ',
  'героин',
  'кокаин',
  'мефедрон',
  'амфетамин',
  'метамфетамин',
  'экстази',
  'мдма',
  'трамадол',
  'кодеин',
  'морфин',
  'опиум',
  'каннабис',
  'марихуан',
  'спайс',
  'фентанил',
  'метадон',
  'бупренорфин',
  'психоделик',
  'loh',
  'pidor',
  'pidr',
  'hui',
  'huy',
  'elda',
  'pizd',
  'mand',
  'vagin',
  'eblan',
  'ebanut',
  'chmo',
  'uebok',
  'uebische',
  'huesos',
  'ebanat',
  'petushar',
  'shlyuh',
  'gandon',
  'prezerv',
  'droch',
  'prostitut',
  'solev',
  'narkot',
  'narkoman',
  'narik',
  'lsd',
  'gashish',
  'pizdyuk',
  'pizdaliz',
  'heroin',
  'cocaine',
  'methamphetamine',
  'amphetamine',
  'ecstasy',
  'mdma',
  'tramadol',
  'codeine',
  'morphine',
  'opium',
  'cannabis',
  'marijuana',
  'hashish',
  'spice',
  'fentanyl',
  'methadone',
  'buprenorphine',
] as const

function normalize(value: string): string {
  return value
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[013457@$]/g, (char) => {
      const map: Record<string, string> = {
        '0': 'o',
        '1': 'i',
        '3': 'e',
        '4': 'a',
        '5': 's',
        '7': 't',
        '@': 'a',
        $: 's',
      }
      return map[char] ?? char
    })
}

function tokens(value: string): string[] {
  return normalize(value)
    .split(/[^a-zа-я0-9]+/)
    .filter(Boolean)
}

export function validateUsername(username: string): string | null {
  const trimmed = username.trim()
  if (trimmed.length < 2 || trimmed.length > 15) {
    return 'Никнейм должен быть от 2 до 15 символов.'
  }
  for (const token of tokens(trimmed)) {
    if (BANNED_STEMS.some((stem) => token.startsWith(stem))) {
      return 'Такой никнейм запрещён. Выбери другой.'
    }
  }
  return null
}

const maskPattern = new RegExp(
  `(?<![a-zа-я0-9])(${BANNED_STEMS.join('|')})[a-zа-я0-9]*`,
  'gi',
)

export function maskProfanity(value: string): string {
  return value.replace(maskPattern, (match) => '*'.repeat(match.length))
}
