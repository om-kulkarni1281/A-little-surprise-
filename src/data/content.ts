/**
 * Central editable content configuration for the Birthday Surprise Website.
 * Personalize any messages, captions, quiz questions, or asset paths here.
 */

export interface GiftItem {
  id: string;
  label: string;
  colorScheme: 'rose' | 'lavender' | 'gold';
  title: string;
  message: string;
  emoji: string;
}

export interface MemoryPhoto {
  id: string;
  src: string;
  caption: string;
  dateLabel: string;
  rotation: number;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: {
    id: string;
    label: string;
    text: string;
    isCorrect: boolean;
  }[];
  correctFeedback: string;
}

export const SITE_ASSETS = {
  background: '/assets/images/birthday-background.jpg',
  birthdayAudio: '/assets/audio/happy-birthday.wav',
  birthdayCake: '/assets/images/birthday-cake.png',
  luxuryBirthdayRoom: '/assets/images/luxury-birthday-room.jpg',
  birthdayPortrait: '/assets/images/memories/photo-6.jpeg',
  handwrittenLetter: '/assets/images/handwritten-letter.jpg',
  finalWishBg: '/assets/images/final-wish-bg.jpg',
};

export const SECRET_ENTRANCE_CONTENT = {
  eyebrow: 'Private Invitation',
  title: 'A Little Secret Before We Begin ✨',
  subtitle: 'Enter our special 4-digit date (DDMM) to unlock your surprise...',
  passcode: '2906',
  wrongCodeMessage: 'Not quite! Try our special date again 🤭',
};

export const PAGE_1_CONTENT = {
  heading: 'Happy Birthday, My Love! ❤️',
  message:
    "Today is all about you. I've created something special, filled with little surprises, memories, and all the happiness you deserve.",
  cta: 'OPEN YOUR SURPRISE ✨',
};

export const PAGE_2_CONTENT = {
  heading: 'Do You Love Me? ❤️',
  subtitle: "Be honest... there's only one right answer! 🤭",
  yesLabel: 'YES ❤️',
  noLabel: 'NO 🙈',
  popupMessage: "Awww! I knew it! You're my favourite person! 💗",
  continueLabel: 'Continue →',
};

export const PAGE_3_CONTENT = {
  heading: 'Pick a Gift for You 🎁',
  subtitle: 'Three little surprises are waiting for you...',
  continueLabel: 'Continue →',
  gifts: [
    {
      id: 'gift-1',
      label: 'Sweet Promise',
      colorScheme: 'rose',
      emoji: '🌹',
      title: 'A Little Promise for You',
      message:
        'I promise to always be your biggest cheerleader, your safe place on hard days, and the one who makes you smile even when you pretend to be grumpy. ❤️',
    },
    {
      id: 'gift-2',
      label: 'Warm Hug',
      colorScheme: 'lavender',
      emoji: '🧸',
      title: 'Unlimited Warm Hugs',
      message:
        'This voucher entitles you to unlimited tight hugs, forehead kisses, and late-night talks whenever you want — no expiration date ever! 💗',
    },
    {
      id: 'gift-3',
      label: 'Date Night',
      colorScheme: 'gold',
      emoji: '✨',
      title: 'A Special Birthday Date',
      message:
        'Pick your favourite restaurant, your favourite dessert, and your favourite movie — your birthday celebration with me is officially yours to plan! 🥂',
    },
  ] as GiftItem[],
};

export const PAGE_4_CONTENT = {
  heading: 'Our Memory Lane',
  introQuote: 'Every Picture Holds a Little Piece of Us ❤️',
  subtitle: 'Scroll slowly through our favourite moments...',
  finalQuote: 'Some moments become memories, but some memories stay forever. ❤️',
  nextLabel: 'Next Surprise →',
  photos: [
    {
      id: 'photo-1',
      src: '/assets/images/memories/photo-1.jpeg',
      caption: 'That smile & the little flower in your hair ✨',
      dateLabel: 'Memory 01',
      rotation: -3,
    },
    {
      id: 'photo-2',
      src: '/assets/images/memories/photo-2.jpeg',
      caption: 'My favourite place to be is right next to you ❤️',
      dateLabel: 'Memory 02',
      rotation: 2.5,
    },
    {
      id: 'photo-3',
      src: '/assets/images/memories/photo-3.jpeg',
      caption: 'Our sweetest ice cream date 🤭',
      dateLabel: 'Memory 03',
      rotation: -2,
    },
    {
      id: 'photo-4',
      src: '/assets/images/memories/photo-4.jpeg',
      caption: 'Holding your hand feels like home 💗',
      dateLabel: 'Memory 04',
      rotation: 3,
    },
    {
      id: 'photo-5',
      src: '/assets/images/memories/photo-5.jpeg',
      caption: 'Little rides and big smiles with you 🛵❤️',
      dateLabel: 'Memory 05',
      rotation: -2.5,
    },
    {
      id: 'photo-6',
      src: '/assets/images/memories/photo-6.jpeg',
      caption: 'Always my favourite person to be silly with 🌸',
      dateLabel: 'Memory 06',
      rotation: 2,
    },
    {
      id: 'photo-7',
      src: '/assets/images/memories/photo-7.jpeg',
      caption: 'Pretty little blooms for the prettiest soul 💐',
      dateLabel: 'Memory 07',
      rotation: -1.5,
    },
  ] as MemoryPhoto[],
};

export const PAGE_5_CONTENT = {
  heading: 'A Little Love Quiz ❤️',
  subtitle: "Let's see how well you know us...",
  completedMessage: 'Quiz Completed! You know us so well! ❤️',
  continueLabel: 'Continue →',
  questions: [
    {
      id: 1,
      question: 'Who fell in love first?',
      options: [
        { id: 'q1-a', label: 'A', text: 'You', isCorrect: false },
        { id: 'q1-b', label: 'B', text: 'Me', isCorrect: false },
        { id: 'q1-c', label: 'C', text: 'Both at the same time ❤️', isCorrect: true },
        { id: 'q1-d', label: 'D', text: 'Still a mystery', isCorrect: false },
      ],
      correctFeedback: 'Yesss! Our hearts knew right away! ❤️',
    },
    {
      id: 2,
      question: 'Who is more stubborn?',
      options: [
        { id: 'q2-a', label: 'A', text: 'You', isCorrect: false },
        { id: 'q2-b', label: 'B', text: 'Me 😂', isCorrect: true },
        { id: 'q2-c', label: 'C', text: 'Both equally', isCorrect: false },
        { id: 'q2-d', label: 'D', text: 'Neither', isCorrect: false },
      ],
      correctFeedback: 'Haha okay, I admit it! 😂💗',
    },
    {
      id: 3,
      question: 'Who misses the other more?',
      options: [
        { id: 'q3-a', label: 'A', text: 'Both equally 🥹', isCorrect: true },
        { id: 'q3-b', label: 'B', text: 'You', isCorrect: false },
        { id: 'q3-c', label: 'C', text: 'Me', isCorrect: false },
        { id: 'q3-d', label: 'D', text: 'Impossible to measure', isCorrect: false },
      ],
      correctFeedback: 'Always counting the moments until we talk again 🥹',
    },
    {
      id: 4,
      question: 'What makes our bond special?',
      options: [
        { id: 'q4-a', label: 'A', text: 'Understanding each other ❤️', isCorrect: true },
        { id: 'q4-b', label: 'B', text: 'Expensive gifts', isCorrect: false },
        { id: 'q4-c', label: 'C', text: 'Perfect moments', isCorrect: false },
        { id: 'q4-d', label: 'D', text: 'Never having disagreements', isCorrect: false },
      ],
      correctFeedback: 'Truly understanding each other is everything ❤️',
    },
    {
      id: 5,
      question: "What's my favourite place?",
      options: [
        { id: 'q5-a', label: 'A', text: 'Mountains', isCorrect: false },
        { id: 'q5-b', label: 'B', text: 'Beaches', isCorrect: false },
        { id: 'q5-c', label: 'C', text: 'My room', isCorrect: false },
        { id: 'q5-d', label: 'D', text: 'Wherever you are ❤️', isCorrect: true },
      ],
      correctFeedback: 'Home is always wherever you are ❤️',
    },
  ] as QuizQuestion[],
};

export const PAGE_6_CONTENT = {
  heading: 'A Special Message for You ❤️',
  subtitle: 'You have a little letter waiting for you...',
  readButtonLabel: 'Read My Letter ❤️',
  nextLabel: 'Continue →',
};

export const PAGE_7_CONTENT = {
  heading: 'Happy Birthday ❤️',
  subtitle: 'Make a Wish...',
  blowButtonLabel: 'Blow the Candle 🎂',
  revealButtonLabel: 'Reveal Your Surprise →',
  wishMessage: 'May all your wishes come true! ❤️',
};

export const PAGE_8_CONTENT = {
  heading: 'Your Birthday Surprise ❤️',
  subtitle: 'A Few Things I Made Just For You...',
  ctaLabel: 'OPEN YOUR SURPRISE ❤️',
  step1Title: 'A Letter From My Heart 💌',
  step1Message: [
    'Every day with you feels like a gift I never take for granted.',
    'Thank you for filling my life with warmth, laughter, and the sweetest memories.',
    'I hope this little journey made you smile as brightly as you make me smile every single day.',
    '❤️',
  ],
  step2Title: 'Our Little Gallery 📸',
  constellationTitle: 'Our Little Constellation ✨',
  constellationStars: [
    {
      id: 'star-1',
      x: 18,
      y: 34,
      label: 'Your Smile',
      note: 'The way your smile instantly makes even the longest day feel light and warm. ✨',
    },
    {
      id: 'star-2',
      x: 36,
      y: 20,
      label: 'Little Talks',
      note: 'Our random late-night conversations that somehow turn into my favourite memories. 🌙',
    },
    {
      id: 'star-3',
      x: 54,
      y: 42,
      label: 'Your Care',
      note: 'How deeply you care about the smallest details and always check in on me. 💗',
    },
    {
      id: 'star-4',
      x: 70,
      y: 22,
      label: 'Silly Moments',
      note: 'Laughing together over silly jokes when nobody else would even get it. 🤭',
    },
    {
      id: 'star-5',
      x: 84,
      y: 48,
      label: 'Holding Hands',
      note: 'That quiet peace I feel every single time our fingers intertwine. 🤝❤️',
    },
    {
      id: 'star-6',
      x: 48,
      y: 74,
      label: 'Just You',
      note: 'Never having to pretend — you are truly special just the way you are. 🌸',
    },
  ],
  galleryPhotos: [
    {
      id: 'gal-1',
      src: '/assets/images/memories/photo-12.jpeg',
      caption: 'Even busy days are better with you around ✨',
    },
    {
      id: 'gal-2',
      src: '/assets/images/memories/photo-13.jpeg',
      caption: 'Every little walk together turns into a memory ❤️',
    },
    {
      id: 'gal-3',
      src: '/assets/images/memories/photo-14.jpeg',
      caption: 'Counting every minute until we meet again ⌚💗',
    },
    {
      id: 'gal-4',
      src: '/assets/images/memories/photo-9.jpeg',
      caption: 'Never letting go of this hand 🤝❤️',
    },
    {
      id: 'gal-5',
      src: '/assets/images/memories/photo-8.jpeg',
      caption: 'Pretty in pink, always brightening my day 🌸',
    },
    {
      id: 'gal-6',
      src: '/assets/images/memories/photo-11.jpeg',
      caption: 'Our cutest, silliest little moments 😂💗',
    },
  ],
  finalMessage: [
    'No matter how many birthdays come, I hope I get to celebrate many more with you.',
    'You deserve all the happiness in the world.',
    'Happy Birthday, once again! ❤️',
  ],
};
