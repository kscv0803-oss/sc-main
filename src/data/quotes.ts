// "오늘의 한 줄" 문장 모음. 영어는 쉬운 단어로 10단어 이내, 한글은 자연스러운 해석.
// 직접 쓴 문장이거나 오래된 속담·격언이며, 출처가 알려진 것만 source 에 적는다.
// (문장을 더 넣고 싶으면 배열 끝에 추가하면 된다. 개수는 몇 개든 괜찮고, 60과 서로소가 아니어도 동작한다.)
export interface Quote {
  en: string
  ko: string
  /** 작은 글씨로 보여줄 출처 (없으면 생략) */
  source?: string
}

export const QUOTES: Quote[] = [
  // 응원
  { en: 'You are doing better than you think.', ko: '당신은 생각보다 잘하고 있어요.' },
  { en: 'Today is a fresh start.', ko: '오늘은 새로운 시작이에요.' },
  { en: 'Small steps still move you forward.', ko: '작은 걸음도 앞으로 나아가는 거예요.' },
  { en: 'Believe in yourself a little more.', ko: '자신을 조금만 더 믿어 보세요.' },
  { en: "You've got this.", ko: '당신이라면 할 수 있어요.' },
  { en: 'Every day is a new chance.', ko: '매일이 새로운 기회예요.' },
  { en: "Be proud of how far you've come.", ko: '여기까지 온 자신을 자랑스러워해도 돼요.' },
  { en: "Where there's a will, there's a way.", ko: '뜻이 있는 곳에 길이 있어요.', source: 'Proverb' },
  { en: 'Every cloud has a silver lining.', ko: '모든 먹구름 뒤에는 한 줄기 빛이 있어요.', source: 'Proverb' },
  { en: 'Good things take time.', ko: '좋은 일에는 시간이 걸려요.' },

  // 꾸준함
  { en: 'Slow and steady wins the race.', ko: '느려도 꾸준한 사람이 이겨요.', source: "Aesop's Fables" },
  { en: "Rome wasn't built in a day.", ko: '로마는 하루아침에 이뤄지지 않았어요.', source: 'Proverb' },
  { en: 'Practice makes perfect.', ko: '연습이 완벽을 만들어요.', source: 'Proverb' },
  { en: 'Every journey begins with a single step.', ko: '모든 여정은 한 걸음에서 시작돼요.', source: 'Proverb' },
  { en: 'Keep going, one day at a time.', ko: '하루씩, 계속 나아가요.' },
  { en: 'A little progress each day adds up.', ko: '매일의 작은 진전이 차곡차곡 쌓여요.' },
  { en: 'Well begun is half done.', ko: '시작이 반이에요.', source: 'Proverb' },
  { en: 'Take a break, but never give up.', ko: '쉬어 가도 좋지만, 포기하지는 마세요.' },
  { en: 'Consistency beats intensity.', ko: '꾸준함이 강렬함을 이겨요.' },
  { en: 'Good habits shape your future.', ko: '좋은 습관이 당신의 미래를 만들어요.' },

  // 휴식
  { en: 'Rest is part of the plan.', ko: '쉼도 계획의 일부예요.' },
  { en: 'Take a deep breath.', ko: '숨을 깊게 들이쉬어 보세요.' },
  { en: "It's okay to slow down today.", ko: '오늘은 천천히 가도 괜찮아요.' },
  { en: "A good night's sleep fixes a lot.", ko: '푹 자고 나면 많은 게 풀려요.' },
  { en: 'Drink some water and stretch.', ko: '물 한 잔 마시고 기지개를 켜 보세요.' },
  { en: 'Give your mind a little quiet.', ko: '마음에 잠깐의 고요를 주세요.' },
  { en: "Rest well, you've earned it.", ko: '푹 쉬세요, 그럴 자격이 있어요.' },
  { en: 'A short walk clears the mind.', ko: '짧은 산책이 머리를 맑게 해요.' },

  // 감사
  { en: 'Be thankful for little things.', ko: '작은 것들에 감사해 보세요.' },
  { en: 'Thank someone today.', ko: '오늘 누군가에게 고맙다고 말해 보세요.' },
  { en: 'A kind word costs nothing.', ko: '따뜻한 말 한마디는 돈이 들지 않아요.' },
  { en: 'Count your blessings, not your worries.', ko: '걱정 말고 감사한 일을 세어 보세요.' },
  { en: "Today's meal is a gift.", ko: '오늘의 한 끼도 선물이에요.' },
  { en: 'Say thank you more often.', ko: '고맙다는 말을 더 자주 해 보세요.' },
  { en: 'Home is where your heart rests.', ko: '집은 마음이 쉬는 곳이에요.' },

  // 돈 관리
  { en: 'A penny saved is a penny earned.', ko: '아낀 돈 한 푼은 번 돈 한 푼이에요.', source: 'Benjamin Franklin' },
  { en: 'Time is money.', ko: '시간은 돈이에요.', source: 'Benjamin Franklin' },
  { en: 'Waste not, want not.', ko: '낭비하지 않으면 부족하지도 않아요.', source: 'Proverb' },
  { en: 'Spend wisely, save steadily.', ko: '현명하게 쓰고, 꾸준히 모아요.' },
  { en: 'Track your spending to know your habits.', ko: '지출을 기록하면 내 습관이 보여요.' },
  {
    en: 'An investment in knowledge pays the best interest.',
    ko: '배움에 투자하면 가장 큰 이자가 돌아와요.',
    source: 'Benjamin Franklin',
  },
  { en: 'Needs first, wants later.', ko: '필요한 것이 먼저, 갖고 싶은 건 나중에.' },
  { en: 'Small savings grow into big ones.', ko: '작은 저축이 큰 돈이 돼요.' },
  { en: 'Lost time is never found again.', ko: '잃어버린 시간은 다시 찾을 수 없어요.', source: 'Benjamin Franklin' },
  { en: 'Look before you leap.', ko: '뛰기 전에 먼저 살펴보세요.', source: 'Proverb' },

  // 건강
  { en: 'Health is wealth.', ko: '건강이 곧 재산이에요.', source: 'Proverb' },
  { en: 'A sound mind in a sound body.', ko: '건강한 몸에 건강한 정신이 깃들어요.', source: 'Juvenal' },
  { en: 'Eat well, move a little, smile.', ko: '잘 먹고, 조금 움직이고, 웃어 보세요.' },
  { en: 'An apple a day keeps the doctor away.', ko: '하루 한 개의 사과는 의사를 멀리해요.', source: 'Proverb' },
  { en: 'Your body thanks you for moving.', ko: '움직이면 몸이 고마워해요.' },
  { en: 'Early to bed and early to rise.', ko: '일찍 자고 일찍 일어나요.', source: 'Proverb' },
  { en: 'Walk a little every day.', ko: '매일 조금씩 걸어 보세요.' },

  // 일상
  { en: 'Better late than never.', ko: '늦더라도 하는 게 안 하는 것보다 나아요.', source: 'Proverb' },
  { en: 'Actions speak louder than words.', ko: '행동이 말보다 더 크게 말해요.', source: 'Proverb' },
  { en: 'Well done is better than well said.', ko: '잘 말하는 것보다 잘 해내는 게 나아요.', source: 'Benjamin Franklin' },
  { en: 'Make today a little better.', ko: '오늘을 조금만 더 낫게 만들어 봐요.' },
  { en: 'Enjoy a warm cup of tea today.', ko: '오늘은 따뜻한 차 한 잔을 즐겨 보세요.' },
  { en: 'Simple days make a happy life.', ko: '소박한 날들이 행복한 삶을 만들어요.' },
  { en: "Smile, it's free.", ko: '웃어 보세요, 공짜예요.' },
  { en: 'Tomorrow is another day.', ko: '내일은 또 다른 하루예요.', source: 'Proverb' },
]

/** 며칠이 지나도 같은 날은 같은 문장, 이웃한 날은 서로 다른 주제가 나오게 7칸씩 건너뛴다. */
export function quoteIndexFor(dayNumber: number, shift: number): number {
  const n = QUOTES.length
  return (((dayNumber * 7 + shift * 13) % n) + n) % n
}
