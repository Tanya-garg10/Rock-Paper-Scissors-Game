export type Choice = 'rock' | 'paper' | 'scissors' | null
export type Result = 'win' | 'loss' | 'draw' | null
export type DifficultyLevel = 'easy' | 'medium' | 'hard'
export type GameMode = 'casual' | 'bestOf3' | 'bestOf5'

export const MOTIVATIONAL_MESSAGES = {
  win: [
    'Excellent move! 🎯',
    'You got this! 💪',
    'Nice win! 🏆',
    'Two can play at this game! 🔥',
    'You\'re on fire! 🌟',
  ],
  loss: [
    'Better luck next time! 🎲',
    'The computer was smarter this round. 🧠',
    'Try again! 💪',
    'Close one! ⚡',
    'Keep playing! 🎮',
  ],
  draw: [
    'Great minds think alike! 🧩',
    'We chose the same! 🎯',
    'Tied it up! 🤝',
    'Same choice, different luck! ✨',
  ],
}

export const ACHIEVEMENT_BADGES = {
  firstWin: { name: 'First Victory', icon: '🥇', description: 'Win your first round' },
  fiveWins: { name: 'On Fire', icon: '🔥', description: 'Win 5 times in a row' },
  tenWins: { name: 'Unstoppable', icon: '⚡', description: 'Win 10 times in a row' },
  masterPlayer: { name: 'Master Player', icon: '👑', description: 'Win 50 rounds total' },
  undefeated: { name: 'Undefeated', icon: '🏆', description: 'Win a full Best of 5' },
  allChoices: { name: 'Well Rounded', icon: '🎪', description: 'Win with all choices' },
}

export const getMotivationalMessage = (result: Result): string => {
  if (!result || result === 'draw') {
    return MOTIVATIONAL_MESSAGES.draw[
      Math.floor(Math.random() * MOTIVATIONAL_MESSAGES.draw.length)
    ]
  }
  const messages = MOTIVATIONAL_MESSAGES[result]
  return messages[Math.floor(Math.random() * messages.length)]
}

export const getComputerChoiceByDifficulty = (
  difficulty: DifficultyLevel,
  playerHistory: Choice[]
): Choice => {
  const CHOICES: Choice[] = ['rock', 'paper', 'scissors']

  if (difficulty === 'easy') {
    return CHOICES[Math.floor(Math.random() * 3)]
  }

  if (difficulty === 'medium') {
    // 70% random, 30% counter player's last choice
    if (Math.random() < 0.3 && playerHistory.length > 0) {
      const lastChoice = playerHistory[playerHistory.length - 1]
      if (lastChoice === 'rock') return 'paper'
      if (lastChoice === 'paper') return 'scissors'
      if (lastChoice === 'scissors') return 'rock'
    }
    return CHOICES[Math.floor(Math.random() * 3)]
  }

  // Hard mode: 50% counter player's last choice, 50% random
  if (playerHistory.length > 0 && Math.random() < 0.5) {
    const lastChoice = playerHistory[playerHistory.length - 1]
    if (lastChoice === 'rock') return 'paper'
    if (lastChoice === 'paper') return 'scissors'
    if (lastChoice === 'scissors') return 'rock'
  }
  return CHOICES[Math.floor(Math.random() * 3)]
}

export const determineWinner = (player: Choice, computer: Choice): Result => {
  if (player === computer) return 'draw'
  if (
    (player === 'rock' && computer === 'scissors') ||
    (player === 'paper' && computer === 'rock') ||
    (player === 'scissors' && computer === 'paper')
  ) {
    return 'win'
  }
  return 'loss'
}
