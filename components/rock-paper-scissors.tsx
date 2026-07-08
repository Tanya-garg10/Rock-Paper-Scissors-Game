'use client'

import { useState, useEffect } from 'react'

type Choice = 'rock' | 'paper' | 'scissors' | null
type Result = 'win' | 'loss' | 'draw' | null

interface GameState {
  playerChoice: Choice
  computerChoice: Choice
  result: Result
  playerScore: number
  computerScore: number
  totalRounds: number
}

const CHOICES = ['rock', 'paper', 'scissors'] as const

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

export default function RockPaperScissors() {
  const [gameState, setGameState] = useState<GameState>({
    playerChoice: null,
    computerChoice: null,
    result: null,
    playerScore: 0,
    computerScore: 0,
    totalRounds: 0,
  })

  const [isAnimating, setIsAnimating] = useState(false)

  // Load saved game state from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('rockPaperScissorsGame')
    if (saved) {
      try {
        setGameState(JSON.parse(saved))
      } catch (error) {
        console.error('Failed to load saved game:', error)
      }
    }
  }, [])

  // Save game state to localStorage
  useEffect(() => {
    localStorage.setItem('rockPaperScissorsGame', JSON.stringify(gameState))
  }, [gameState])

  const getComputerChoice = (): Choice => {
    const randomIndex = Math.floor(Math.random() * CHOICES.length)
    return CHOICES[randomIndex]
  }

  const determineWinner = (player: Choice, computer: Choice): Result => {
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

  const playRound = (playerChoice: Choice) => {
    if (isAnimating) return

    setIsAnimating(true)

    const computerChoice = getComputerChoice()
    const result = determineWinner(playerChoice, computerChoice)

    let newPlayerScore = gameState.playerScore
    let newComputerScore = gameState.computerScore

    if (result === 'win') {
      newPlayerScore += 1
    } else if (result === 'loss') {
      newComputerScore += 1
    }

    setTimeout(() => {
      setGameState({
        playerChoice,
        computerChoice,
        result,
        playerScore: newPlayerScore,
        computerScore: newComputerScore,
        totalRounds: gameState.totalRounds + 1,
      })
      setIsAnimating(false)
    }, 800)
  }

  const resetGame = () => {
    setGameState({
      playerChoice: null,
      computerChoice: null,
      result: null,
      playerScore: 0,
      computerScore: 0,
      totalRounds: 0,
    })
    setIsAnimating(false)
  }

  const getResultMessage = () => {
    if (gameState.result === null) return "Make your move!"
    if (gameState.result === 'win') return "🎉 You Win!"
    if (gameState.result === 'loss') return "🤖 Computer Wins!"
    return "🤝 It's a Draw!"
  }

  const getResultColor = () => {
    if (gameState.result === null) return 'text-muted-foreground'
    if (gameState.result === 'win') return 'text-green-600 dark:text-green-400'
    if (gameState.result === 'loss') return 'text-orange-600 dark:text-orange-400'
    return 'text-blue-600 dark:text-blue-400'
  }

  const winPercentage =
    gameState.totalRounds > 0
      ? Math.round((gameState.playerScore / gameState.totalRounds) * 100)
      : 0

  return (
    <main className="min-h-screen bg-gradient-to-br from-background via-background to-background flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-primary mb-2">
            Rock Paper Scissors
          </h1>
          <p className="text-muted-foreground text-lg">
            Challenge the computer and prove your skills
          </p>
        </div>

        {/* Score Cards */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          {/* Player Score */}
          <div className="bg-card border border-border rounded-xl p-6 shadow-lg">
            <div className="text-center">
              <p className="text-muted-foreground text-sm font-medium mb-2">
                Your Score
              </p>
              <p className="text-5xl font-bold text-primary">
                {gameState.playerScore}
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                {gameState.totalRounds > 0
                  ? `${winPercentage}% Win Rate`
                  : 'No rounds yet'}
              </p>
            </div>
          </div>

          {/* Computer Score */}
          <div className="bg-card border border-border rounded-xl p-6 shadow-lg">
            <div className="text-center">
              <p className="text-muted-foreground text-sm font-medium mb-2">
                Computer Score
              </p>
              <p className="text-5xl font-bold text-accent">
                {gameState.computerScore}
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                {gameState.totalRounds > 0
                  ? `${100 - winPercentage}% Win Rate`
                  : 'No rounds yet'}
              </p>
            </div>
          </div>
        </div>

        {/* Game Result Display */}
        <div className="bg-card border border-border rounded-xl p-8 mb-8 shadow-lg">
          <div className="text-center mb-8">
            <p className={`text-2xl font-bold ${getResultColor()} transition-all duration-300`}>
              {getResultMessage()}
            </p>
          </div>

          {/* Choice Display */}
          {gameState.playerChoice !== null && (
            <div className="grid grid-cols-3 gap-4 items-center mb-8">
              {/* Player Choice */}
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-2 font-medium">
                  Your Choice
                </p>
                <div className={`text-7xl transition-transform duration-500 ${
                  isAnimating ? 'animate-bounce' : ''
                }`}>
                  {choiceEmojis[gameState.playerChoice]}
                </div>
                <p className="text-sm font-semibold mt-2 text-foreground">
                  {choiceLabels[gameState.playerChoice]}
                </p>
              </div>

              {/* VS */}
              <div className="text-center">
                <p className="text-2xl font-bold text-primary">VS</p>
              </div>

              {/* Computer Choice */}
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-2 font-medium">
                  Computer
                </p>
                <div className={`text-7xl transition-transform duration-500 ${
                  isAnimating ? 'animate-bounce' : ''
                }`}>
                  {gameState.computerChoice ? (
                    choiceEmojis[gameState.computerChoice]
                  ) : (
                    <span className="text-4xl">?</span>
                  )}
                </div>
                <p className="text-sm font-semibold mt-2 text-foreground">
                  {gameState.computerChoice
                    ? choiceLabels[gameState.computerChoice]
                    : 'Waiting'}
                </p>
              </div>
            </div>
          )}

          {/* Game Stats */}
          {gameState.totalRounds > 0 && (
            <div className="text-center text-sm text-muted-foreground mb-6">
              <p>Total Rounds: {gameState.totalRounds}</p>
            </div>
          )}
        </div>

        {/* Game Choices */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {(['rock', 'paper', 'scissors'] as const).map((choice) => (
            <button
              key={choice}
              onClick={() => playRound(choice)}
              disabled={isAnimating}
              className={`group relative px-6 py-8 rounded-xl font-semibold text-lg transition-all duration-300 transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${
                gameState.playerChoice === choice
                  ? 'bg-primary text-primary-foreground shadow-lg scale-105'
                  : 'bg-card border border-border text-foreground hover:border-primary hover:shadow-lg'
              }`}
              title={`Play ${choiceLabels[choice]}`}
            >
              <div className="flex flex-col items-center gap-2">
                <span className="text-4xl">{choiceEmojis[choice]}</span>
                <span className="text-sm">{choiceLabels[choice]}</span>
              </div>
            </button>
          ))}
        </div>

        {/* Reset Button */}
        <button
          onClick={resetGame}
          className="w-full px-6 py-3 rounded-xl bg-destructive text-destructive-foreground font-semibold transition-all duration-300 hover:shadow-lg active:scale-95 disabled:opacity-50"
          title="Clear all scores and start fresh"
        >
          Reset Game
        </button>

        {/* Stats Section */}
        {gameState.totalRounds > 0 && (
          <div className="mt-8 bg-card border border-border rounded-xl p-6 text-center">
            <p className="text-sm text-muted-foreground mb-3">
              Game Statistics
            </p>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-2xl font-bold text-primary">
                  {gameState.playerScore}
                </p>
                <p className="text-xs text-muted-foreground">Wins</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                  {gameState.totalRounds - gameState.playerScore - gameState.computerScore}
                </p>
                <p className="text-xs text-muted-foreground">Draws</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-accent">
                  {gameState.computerScore}
                </p>
                <p className="text-xs text-muted-foreground">Losses</p>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 text-center text-sm text-muted-foreground">
          <p>Your scores are automatically saved</p>
        </div>
      </div>
    </main>
  )
}
