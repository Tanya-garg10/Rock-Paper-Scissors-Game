'use client'

import { useState, useEffect } from 'react'
import { Confetti } from './confetti'
import {
  Choice,
  Result,
  DifficultyLevel,
  GameMode,
  getMotivationalMessage,
  ACHIEVEMENT_BADGES,
  getComputerChoiceByDifficulty,
  determineWinner,
} from '@/lib/game-utils'
import { soundEffects } from '@/lib/sound-effects'

type GameChoice = 'rock' | 'paper' | 'scissors'

interface GameHistory {
  playerChoice: GameChoice
  computerChoice: GameChoice
  result: Result
  timestamp: number
}

interface AchievementUnlocked {
  id: string
  name: string
  icon: string
}

interface ExtendedGameState {
  playerChoice: Choice
  computerChoice: Choice
  result: Result
  playerScore: number
  computerScore: number
  drawScore: number
  totalRounds: number
  winStreak: number
  maxWinStreak: number
  playerName: string
  gameMode: GameMode
  difficulty: DifficultyLevel
  soundEnabled: boolean
  darkMode: boolean
  history: GameHistory[]
  achievements: AchievementUnlocked[]
  playerHistory: GameChoice[]
  matchWins: number
  timerEnabled: boolean
  timeRemaining: number
  bestOf: 3 | 5
  matchComplete: boolean
}

const CHOICES: GameChoice[] = ['rock', 'paper', 'scissors']

const choiceEmojis = {
  rock: '✊',
  paper: '✋',
  scissors: '✌️',
}

const choiceLabels = {
  rock: 'Rock',
  paper: 'Paper',
  scissors: 'Scissors',
}

export default function RockPaperScissorsEnhanced() {
  const [gameState, setGameState] = useState<ExtendedGameState>({
    playerChoice: null,
    computerChoice: null,
    result: null,
    playerScore: 0,
    computerScore: 0,
    drawScore: 0,
    totalRounds: 0,
    winStreak: 0,
    maxWinStreak: 0,
    playerName: 'Player',
    gameMode: 'casual',
    difficulty: 'easy',
    soundEnabled: true,
    darkMode: false,
    history: [],
    achievements: [],
    playerHistory: [],
    matchWins: 0,
    timerEnabled: false,
    timeRemaining: 10,
    bestOf: 3,
    matchComplete: false,
  })

  const [isAnimating, setIsAnimating] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [nameInput, setNameInput] = useState(gameState.playerName)
  const [timerCountdown, setTimerCountdown] = useState(gameState.timeRemaining)
  const [showMatchSummary, setShowMatchSummary] = useState(false)
  const [showTimeoutPopup, setShowTimeoutPopup] = useState(false)

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('rockPaperScissorsEnhanced')
    if (saved) {
      try {
        const data = JSON.parse(saved)
        setGameState(data)
        setNameInput(data.playerName)
      } catch (error) {
        console.error('Failed to load saved game:', error)
      }
    }
  }, [])

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('rockPaperScissorsEnhanced', JSON.stringify(gameState))
  }, [gameState])

  // Keyboard shortcuts: R, P, S
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState.matchComplete || isAnimating) return
      const tag = (e.target as HTMLElement).tagName
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return

      if (e.key === 'r' || e.key === 'R') playRound('rock')
      if (e.key === 'p' || e.key === 'P') playRound('paper')
      if (e.key === 's' || e.key === 'S') playRound('scissors')
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [gameState.matchComplete, isAnimating, gameState])

  // Timer countdown
  useEffect(() => {
    if (!gameState.timerEnabled || gameState.matchComplete || isAnimating || showTimeoutPopup) return
    if (timerCountdown <= 0) return

    const interval = setInterval(() => {
      setTimerCountdown((prev) => prev - 1)
    }, 1000)

    return () => clearInterval(interval)
  }, [timerCountdown, gameState.timerEnabled, gameState.matchComplete, isAnimating, showTimeoutPopup])

  // When timer hits 0 — show popup then auto-play
  useEffect(() => {
    if (!gameState.timerEnabled || gameState.matchComplete || isAnimating) return
    if (timerCountdown !== 0) return

    setShowTimeoutPopup(true)
    soundEffects.play('loss')

    const t = setTimeout(() => {
      setShowTimeoutPopup(false)
      const randomChoice = CHOICES[Math.floor(Math.random() * 3)]
      playRound(randomChoice)
    }, 1500)

    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timerCountdown])

  const checkAchievements = (newState: ExtendedGameState) => {
    const newAchievements: AchievementUnlocked[] = [...newState.achievements]

    // First win achievement
    if (newState.playerScore === 1 && newState.playerScore > newState.computerScore) {
      if (!newAchievements.find((a) => a.id === 'firstWin')) {
        newAchievements.push({
          id: 'firstWin',
          name: ACHIEVEMENT_BADGES.firstWin.name,
          icon: ACHIEVEMENT_BADGES.firstWin.icon,
        })
      }
    }

    // Win streak achievements
    if (newState.winStreak >= 5 && !newAchievements.find((a) => a.id === 'fiveWins')) {
      newAchievements.push({
        id: 'fiveWins',
        name: ACHIEVEMENT_BADGES.fiveWins.name,
        icon: ACHIEVEMENT_BADGES.fiveWins.icon,
      })
    }

    if (newState.winStreak >= 10 && !newAchievements.find((a) => a.id === 'tenWins')) {
      newAchievements.push({
        id: 'tenWins',
        name: ACHIEVEMENT_BADGES.tenWins.name,
        icon: ACHIEVEMENT_BADGES.tenWins.icon,
      })
    }

    // Master player achievement
    if (newState.playerScore >= 50 && !newAchievements.find((a) => a.id === 'masterPlayer')) {
      newAchievements.push({
        id: 'masterPlayer',
        name: ACHIEVEMENT_BADGES.masterPlayer.name,
        icon: ACHIEVEMENT_BADGES.masterPlayer.icon,
      })
    }

    // Undefeated achievement (win full Best of series)
    if (
      newState.gameMode !== 'casual' &&
      newState.matchComplete &&
      newState.matchWins > newState.computerScore
    ) {
      if (!newAchievements.find((a) => a.id === 'undefeated')) {
        newAchievements.push({
          id: 'undefeated',
          name: ACHIEVEMENT_BADGES.undefeated.name,
          icon: ACHIEVEMENT_BADGES.undefeated.icon,
        })
      }
    }

    return newAchievements
  }

  const playRound = (playerChoice: GameChoice) => {
    if (isAnimating || gameState.matchComplete) return

    setIsAnimating(true)

    const computerChoice = getComputerChoiceByDifficulty(
      gameState.difficulty,
      gameState.playerHistory
    ) as GameChoice

    const result = determineWinner(playerChoice, computerChoice)

    let newPlayerScore = gameState.playerScore
    let newComputerScore = gameState.computerScore
    let newDrawScore = gameState.drawScore
    let newWinStreak = gameState.winStreak
    let newMatchWins = gameState.matchWins

    if (result === 'win') {
      newPlayerScore += 1
      newWinStreak += 1
      newMatchWins += 1
      soundEffects.play('win')
    } else if (result === 'loss') {
      newComputerScore += 1
      newWinStreak = 0
      soundEffects.play('loss')
    } else {
      newDrawScore += 1
      soundEffects.play('draw')
    }

    const newPlayerHistory = [...gameState.playerHistory, playerChoice]
    const newHistory: GameHistory = {
      playerChoice,
      computerChoice,
      result,
      timestamp: Date.now(),
    }

    let newState: ExtendedGameState = {
      ...gameState,
      playerChoice,
      computerChoice,
      result,
      playerScore: newPlayerScore,
      computerScore: newComputerScore,
      drawScore: newDrawScore,
      totalRounds: gameState.totalRounds + 1,
      winStreak: newWinStreak,
      maxWinStreak: Math.max(newWinStreak, gameState.maxWinStreak),
      history: [newHistory, ...gameState.history].slice(0, 20),
      playerHistory: newPlayerHistory,
      matchWins: newMatchWins,
    }

    // Check for match completion in Best Of mode
    if (gameState.gameMode !== 'casual') {
      const roundsNeeded = gameState.bestOf === 3 ? 2 : 3
      if (newPlayerScore > roundsNeeded || newComputerScore > roundsNeeded) {
        newState.matchComplete = true
        if (result === 'win') {
          setShowConfetti(true)
          soundEffects.play('complete')
        }
        setTimeout(() => setShowMatchSummary(true), 1200)
      }
    } else if (result === 'win') {
      setShowConfetti(true)
    }

    // Check achievements
    newState.achievements = checkAchievements(newState)

    setTimeout(() => {
      setGameState(newState)
      setTimerCountdown(10)
      setIsAnimating(false)
    }, 1000)
  }

  const resetGame = () => {
    setGameState({
      ...gameState,
      playerChoice: null,
      computerChoice: null,
      result: null,
      playerScore: 0,
      computerScore: 0,
      drawScore: 0,
      totalRounds: 0,
      winStreak: 0,
      history: [],
      playerHistory: [],
      matchWins: 0,
      matchComplete: false,
    })
    setShowConfetti(false)
    setTimerCountdown(10)
  }

  const resetMatch = () => {
    setGameState({
      ...gameState,
      playerChoice: null,
      computerChoice: null,
      result: null,
      playerScore: 0,
      computerScore: 0,
      drawScore: 0,
      totalRounds: 0,
      winStreak: 0,
      matchWins: 0,
      history: [],
      playerHistory: [],
      matchComplete: false,
    })
    setShowConfetti(false)
    setShowMatchSummary(false)
    setTimerCountdown(10)
  }

  const updatePlayerName = (newName: string) => {
    setNameInput(newName)
    setGameState({ ...gameState, playerName: newName })
  }

  const toggleDarkMode = () => {
    const newDarkMode = !gameState.darkMode
    setGameState({ ...gameState, darkMode: newDarkMode })
    if (newDarkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }

  const winRate = gameState.totalRounds > 0 ? ((gameState.playerScore / gameState.totalRounds) * 100).toFixed(1) : '0'
  const computerWinRate =
    gameState.totalRounds > 0
      ? ((gameState.computerScore / gameState.totalRounds) * 100).toFixed(1)
      : '0'

  const matchWinsNeeded = gameState.bestOf === 3 ? 2 : 3

  return (
    <div className={gameState.darkMode ? 'dark' : ''}>
      <Confetti trigger={showConfetti} />

      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 transition-colors">
        {/* Header */}
        <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 sticky top-0 z-10 shadow-sm">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-primary dark:text-blue-400">Rock Paper Scissors</h1>
                <p className="text-muted-foreground dark:text-slate-400 mt-1">Challenge the computer</p>
              </div>
              <div className="flex gap-2 items-center flex-wrap">
                <button
                  onClick={toggleDarkMode}
                  className="p-2 rounded-lg bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
                  title="Toggle dark mode"
                >
                  {gameState.darkMode ? '☀️' : '🌙'}
                </button>
                <button
                  onClick={() => setSettingsOpen(!settingsOpen)}
                  className="px-4 py-2 rounded-lg bg-primary text-white hover:bg-primary/90 transition-colors"
                >
                  ⚙️ Settings
                </button>
                <button
                  onClick={() => setHistoryOpen(!historyOpen)}
                  className="px-4 py-2 rounded-lg bg-primary text-white hover:bg-primary/90 transition-colors"
                >
                  📜 History
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Settings Panel */}
        {settingsOpen && (
          <div className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-4 sm:px-6 lg:px-8 py-6">
            <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground dark:text-slate-200 mb-2">
                  Player Name
                </label>
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => updatePlayerName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-foreground dark:text-white"
                  placeholder="Enter your name"
                  maxLength={20}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground dark:text-slate-200 mb-2">
                  Game Mode
                </label>
                <select
                  value={gameState.gameMode}
                  onChange={(e) =>
                    setGameState({
                      ...gameState,
                      gameMode: e.target.value as GameMode,
                      matchComplete: false,
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-foreground dark:text-white"
                >
                  <option value="casual">Casual</option>
                  <option value="bestOf3">Best of 3</option>
                  <option value="bestOf5">Best of 5</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground dark:text-slate-200 mb-2">
                  Difficulty
                </label>
                <select
                  value={gameState.difficulty}
                  onChange={(e) =>
                    setGameState({
                      ...gameState,
                      difficulty: e.target.value as DifficultyLevel,
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-foreground dark:text-white"
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>

              <div className="flex items-end">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={gameState.soundEnabled}
                    onChange={(e) =>
                      setGameState({ ...gameState, soundEnabled: e.target.checked })
                    }
                    className="w-4 h-4"
                  />
                  <span className="text-sm font-medium text-foreground dark:text-slate-200">
                    🔊 Sound Effects
                  </span>
                </label>
              </div>
              <div className="flex items-end">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={gameState.timerEnabled}
                    onChange={(e) => {
                      setGameState({ ...gameState, timerEnabled: e.target.checked })
                      setTimerCountdown(10)
                    }}
                    className="w-4 h-4"
                  />
                  <span className="text-sm font-medium text-foreground dark:text-slate-200">
                    ⏱️ Timer Mode (10s)
                  </span>
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Game History Panel */}
        {historyOpen && (
          <div className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-4 sm:px-6 lg:px-8 py-6">
            <div className="max-w-6xl mx-auto">
              <h3 className="text-lg font-bold text-foreground dark:text-white mb-4">
                Recent Rounds
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 max-h-48 overflow-y-auto">
                {gameState.history.length === 0 ? (
                  <p className="text-muted-foreground dark:text-slate-400 col-span-full">
                    No games played yet
                  </p>
                ) : (
                  gameState.history.map((round, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-lg bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600"
                    >
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">
                          {choiceEmojis[round.playerChoice]}
                        </span>
                        <span className="text-xs text-muted-foreground dark:text-slate-400">
                          vs
                        </span>
                        <span className="text-sm font-medium">
                          {choiceEmojis[round.computerChoice]}
                        </span>
                      </div>
                      <div
                        className={`text-sm font-semibold text-center ${round.result === 'win'
                          ? 'text-green-600 dark:text-green-400'
                          : round.result === 'loss'
                            ? 'text-red-600 dark:text-red-400'
                            : 'text-blue-600 dark:text-blue-400'
                          }`}
                      >
                        {round.result === 'win' ? 'Win' : round.result === 'loss' ? 'Loss' : 'Draw'}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Score Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            {/* Player Score Card */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 border-2 border-primary dark:border-blue-400">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-2xl font-bold text-primary dark:text-blue-400">
                    {gameState.playerName}
                  </h2>
                  <p className="text-muted-foreground dark:text-slate-400 text-sm">You</p>
                </div>
                <span className="text-3xl">{gameState.playerScore}</span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center text-sm">
                <div>
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                    {gameState.playerScore}
                  </p>
                  <p className="text-muted-foreground dark:text-slate-400 text-xs">Wins</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                    {gameState.drawScore}
                  </p>
                  <p className="text-muted-foreground dark:text-slate-400 text-xs">Draws</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                    {gameState.computerScore}
                  </p>
                  <p className="text-muted-foreground dark:text-slate-400 text-xs">Losses</p>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                <p className="text-sm text-muted-foreground dark:text-slate-400">Win Rate</p>
                <p className="text-2xl font-bold text-primary dark:text-blue-400">{winRate}%</p>
              </div>

              {gameState.maxWinStreak > 0 && (
                <div className="mt-3 p-2 bg-yellow-50 dark:bg-yellow-900/30 rounded-lg">
                  <p className="text-xs text-muted-foreground dark:text-slate-400">
                    Max Win Streak
                  </p>
                  <p className="text-lg font-bold text-yellow-600 dark:text-yellow-400">
                    🔥 {gameState.maxWinStreak}
                  </p>
                </div>
              )}
            </div>

            {/* Computer Score Card */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 border-2 border-orange-500 dark:border-orange-400">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                    Computer
                  </h2>
                  <p className="text-muted-foreground dark:text-slate-400 text-sm">
                    {gameState.difficulty.charAt(0).toUpperCase() +
                      gameState.difficulty.slice(1)}
                  </p>
                </div>
                <span className="text-3xl">{gameState.computerScore}</span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center text-sm">
                <div>
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                    {gameState.computerScore}
                  </p>
                  <p className="text-muted-foreground dark:text-slate-400 text-xs">Wins</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                    {gameState.drawScore}
                  </p>
                  <p className="text-muted-foreground dark:text-slate-400 text-xs">Draws</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                    {gameState.playerScore}
                  </p>
                  <p className="text-muted-foreground dark:text-slate-400 text-xs">Losses</p>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                <p className="text-sm text-muted-foreground dark:text-slate-400">Win Rate</p>
                <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                  {computerWinRate}%
                </p>
              </div>

              <div className="mt-3 p-2 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
                <p className="text-xs text-muted-foreground dark:text-slate-400">
                  Total Rounds
                </p>
                <p className="text-lg font-bold text-blue-600 dark:text-blue-400">
                  {gameState.totalRounds}
                </p>
              </div>
            </div>
          </div>

          {/* Match Info (Best of mode) */}
          {gameState.gameMode !== 'casual' && (
            <div className="bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-6">
              <p className="text-sm text-blue-900 dark:text-blue-300">
                Best of {gameState.bestOf}: {gameState.matchWins} / {matchWinsNeeded} wins needed
                {gameState.matchComplete && (
                  <span className="font-bold ml-2">
                    {gameState.matchWins > gameState.computerScore ? '✅ You won!' : '❌ Computer won!'}
                  </span>
                )}
              </p>
            </div>
          )}

          {/* Result Display */}
          {gameState.totalRounds > 0 && (
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-8 mb-8 border-2 border-slate-200 dark:border-slate-700">
              <div className="flex flex-col items-center gap-4">
                <div className="flex gap-8 items-center justify-center text-6xl sm:text-7xl">
                  <span className="animate-bounce">{choiceEmojis[gameState.playerChoice!]}</span>
                  <span className="text-2xl text-muted-foreground dark:text-slate-400">VS</span>
                  <span className="animate-bounce">{choiceEmojis[gameState.computerChoice!]}</span>
                </div>

                <div className="text-center">
                  {gameState.result === 'win' && (
                    <>
                      <h3 className="text-3xl font-bold text-green-600 dark:text-green-400 mb-2">
                        You Won! 🎉
                      </h3>
                      <p className="text-muted-foreground dark:text-slate-400">
                        {getMotivationalMessage('win')}
                      </p>
                    </>
                  )}
                  {gameState.result === 'loss' && (
                    <>
                      <h3 className="text-3xl font-bold text-red-600 dark:text-red-400 mb-2">
                        You Lost! 😢
                      </h3>
                      <p className="text-muted-foreground dark:text-slate-400">
                        {getMotivationalMessage('loss')}
                      </p>
                    </>
                  )}
                  {gameState.result === 'draw' && (
                    <>
                      <h3 className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-2">
                        It's a Draw! 🤝
                      </h3>
                      <p className="text-muted-foreground dark:text-slate-400">
                        {getMotivationalMessage('draw')}
                      </p>
                    </>
                  )}
                </div>

                {gameState.winStreak > 2 && (
                  <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900/30 rounded-lg text-center">
                    <p className="text-yellow-800 dark:text-yellow-300 font-bold">
                      🔥 Win Streak: {gameState.winStreak}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {gameState.matchComplete && gameState.gameMode !== 'casual' && (
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/30 dark:to-pink-900/30 border-2 border-purple-300 dark:border-purple-700 rounded-xl shadow-lg p-8 mb-8 text-center">
              <h2 className="text-4xl font-bold text-purple-900 dark:text-purple-300 mb-4">
                Match Complete! 🏆
              </h2>
              <p className="text-2xl font-bold text-purple-800 dark:text-purple-200 mb-6">
                {gameState.matchWins > gameState.computerScore
                  ? 'You won the match!'
                  : 'Computer won the match!'}
              </p>
              <button
                onClick={resetMatch}
                className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-bold hover:from-purple-700 hover:to-pink-700 transition-all"
              >
                Play Another Match
              </button>
            </div>
          )}

          {gameState.totalRounds === 0 && (
            <div className="bg-gradient-to-br from-primary/10 to-orange-100/10 dark:from-blue-900/20 dark:to-orange-900/20 rounded-xl p-8 text-center mb-8 border-2 border-dashed border-primary/30 dark:border-blue-700/30">
              <h3 className="text-2xl font-bold text-foreground dark:text-white mb-2">
                Ready to Play?
              </h3>
              <p className="text-muted-foreground dark:text-slate-400">
                Make your move: Rock, Paper, or Scissors!
              </p>
            </div>
          )}

          {/* Game Buttons */}
          {!gameState.matchComplete && (
            <div className="mb-8">
              <div className="flex gap-2 justify-between items-center mb-4">
                <h2 className="text-lg font-bold text-foreground dark:text-white">Your Move</h2>
                {gameState.timerEnabled && (
                  <div
                    className={`text-lg font-bold ${timerCountdown < 3 ? 'text-red-600 dark:text-red-400' : 'text-primary'
                      }`}
                  >
                    ⏱️ {timerCountdown}s
                  </div>
                )}
              </div>
              <div className="grid grid-cols-3 gap-4">
                {CHOICES.map((choice) => (
                  <button
                    key={choice}
                    onClick={() => {
                      playRound(choice)
                      soundEffects.play('click')
                    }}
                    disabled={isAnimating}
                    className={`py-6 px-4 rounded-xl font-bold text-lg sm:text-xl transition-all ${gameState.playerChoice === choice && gameState.totalRounds > 0
                      ? 'bg-green-600 dark:bg-green-500 text-white ring-4 ring-green-300 dark:ring-green-400 scale-110'
                      : 'bg-white dark:bg-slate-700 text-foreground dark:text-white border-2 border-slate-300 dark:border-slate-600 hover:border-primary dark:hover:border-blue-400 hover:shadow-lg'
                      } ${isAnimating ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <div className="text-4xl mb-2">{choiceEmojis[choice]}</div>
                    {choiceLabels[choice]}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Keyboard Shortcuts Hint */}
          <div className="text-center text-sm text-muted-foreground dark:text-slate-400 mb-4">
            💡 Keyboard: R for Rock, P for Paper, S for Scissors
          </div>

          {/* Achievements */}
          {gameState.achievements.length > 0 && (
            <div className="mb-8">
              <h3 className="text-lg font-bold text-foreground dark:text-white mb-4">
                Achievements Unlocked ({gameState.achievements.length})
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                {gameState.achievements.map((achievement) => (
                  <div
                    key={achievement.id}
                    className="p-3 bg-gradient-to-br from-yellow-100 to-orange-100 dark:from-yellow-900/30 dark:to-orange-900/30 rounded-lg text-center border-2 border-yellow-400 dark:border-yellow-600"
                  >
                    <div className="text-3xl mb-1">{achievement.icon}</div>
                    <p className="text-xs font-bold text-yellow-900 dark:text-yellow-300">
                      {achievement.name}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reset Button */}
          {gameState.totalRounds > 0 && (
            <div className="flex gap-4 justify-center">
              <button
                onClick={resetGame}
                className="px-8 py-3 bg-red-600 dark:bg-red-700 text-white rounded-lg font-bold hover:bg-red-700 dark:hover:bg-red-600 transition-all shadow-lg hover:shadow-xl"
              >
                Reset Game
              </button>
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-700 text-center text-sm text-muted-foreground dark:text-slate-400">
          <p>Your scores are automatically saved</p>
        </footer>
      </div>

      {/* Keyboard Shortcuts */}
      <style>{`
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .animate-bounce { animation: bounce 0.6s infinite; }
      `}</style>

      {/* Time's Up Popup */}
      {showTimeoutPopup && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-8 max-w-xs w-full text-center border-4 border-red-400 dark:border-red-600 animate-bounce">
            <div className="text-6xl mb-3">⏰</div>
            <h2 className="text-3xl font-bold text-red-600 dark:text-red-400 mb-2">Time's Up!</h2>
            <p className="text-muted-foreground dark:text-slate-400">Computer is playing for you...</p>
          </div>
        </div>
      )}

      {/* Match Summary Modal */}
      {showMatchSummary && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-8 max-w-md w-full text-center border-2 border-purple-400 dark:border-purple-600">
            <div className="text-6xl mb-4">
              {gameState.matchWins > gameState.computerScore ? '🏆' : '🤖'}
            </div>
            <h2 className="text-3xl font-bold text-foreground dark:text-white mb-2">
              Match Over!
            </h2>
            <p className="text-xl font-semibold mb-6 text-purple-600 dark:text-purple-300">
              {gameState.matchWins > gameState.computerScore
                ? `${gameState.playerName} wins the match!`
                : 'Computer wins the match!'}
            </p>

            <div className="grid grid-cols-3 gap-4 mb-6 bg-slate-50 dark:bg-slate-700 rounded-xl p-4">
              <div>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">{gameState.playerScore}</p>
                <p className="text-xs text-muted-foreground dark:text-slate-400">Your Wins</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{gameState.drawScore}</p>
                <p className="text-xs text-muted-foreground dark:text-slate-400">Draws</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-red-600 dark:text-red-400">{gameState.computerScore}</p>
                <p className="text-xs text-muted-foreground dark:text-slate-400">Computer Wins</p>
              </div>
            </div>

            <div className="mb-6 text-sm text-muted-foreground dark:text-slate-400 space-y-1">
              <p>Total Rounds: <span className="font-bold text-foreground dark:text-white">{gameState.totalRounds}</span></p>
              <p>Win Rate: <span className="font-bold text-foreground dark:text-white">{gameState.totalRounds > 0 ? ((gameState.playerScore / gameState.totalRounds) * 100).toFixed(1) : 0}%</span></p>
              <p>Best Win Streak: <span className="font-bold text-yellow-600 dark:text-yellow-400">🔥 {gameState.maxWinStreak}</span></p>
            </div>

            <div className="flex gap-3 justify-center">
              <button
                onClick={() => { resetMatch(); }}
                className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-bold hover:from-purple-700 hover:to-pink-700 transition-all"
              >
                Play Again
              </button>
              <button
                onClick={() => setShowMatchSummary(false)}
                className="px-6 py-3 bg-slate-200 dark:bg-slate-600 text-foreground dark:text-white rounded-lg font-bold hover:bg-slate-300 dark:hover:bg-slate-500 transition-all"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
