import React, { useState, useEffect } from "react";

// ბარათებისთვის გამოსაყენებელი სიმბოლოების ნაკრები (თუ თემა "Icons"-ია)
const ICON_SET = [
  "A",
  "B",
  "C",
  "D",
  "E",
  "F",
  "G",
  "H",
  "I",
  "J",
  "K",
  "L",
  "M",
  "N",
  "O",
  "P",
  "Q",
  "R",
];

function GameBoard({ config, onNewGame, updateCoins }) {
 
  const [cards, setCards] = useState([]); // ბარათების მასივი
  const [flippedIndices, setFlippedIndices] = useState([]); // გადმოტრიალებული ბარათების ინდექსები (მაქსიმუმ 2)
  const [isLocked, setIsLocked] = useState(false); // ბლოკავს დაწკაპუნებას, როცა ორი ბარათი შედარების პროცესშია
  const [scores, setScores] = useState([]); // მოთამაშეების ქულების მასივი
  const [currentPlayer, setCurrentPlayer] = useState(0); // მიმდინარე მოთამაშის ინდექსი
  const [lives, setLives] = useState(10); // დარჩენილი სიცოცხლეები (Gamble რეჟიმისთვის)
  const [gameOver, setGameOver] = useState(false); // თამაშის დასრულების სტატუსი
  const [gameWon, setGameWon] = useState(false); // მოგების სტატუსი

  
  useEffect(() => {
    initializeGame();
  }, [config]);

  // თამაშის საწყის მდგომარეობაში მოყვანის ფუნქცია
  const initializeGame = () => {
    const is4x4 = config.gridSize === "4x4";
    const totalCards = is4x4 ? 16 : 36;
    const pairsCount = totalCards / 2;

    let values = [];
    // წყვილების შექმნა არჩეული თემის მიხედვით (რიცხვები ან ასოები/ხატულები)
    for (let i = 0; i < pairsCount; i++) {
      const val = config.theme === "Numbers" ? i + 1 : ICON_SET[i];
      values.push(val, val); // თითოეულ მნიშვნელობას ვამატებთ ორჯერ
    }

    // ბარათების არევა და ობიექტებად გარდაქმნა
    const shuffledCards = values
      .sort(() => Math.random() - 0.5)
      .map((value, index) => ({
        id: index,
        value: value,
        isFlipped: false,
        isMatched: false, 
      }));

    // მდგომარეობების განულება ახალი თამაშისთვის
    setCards(shuffledCards);
    setFlippedIndices([]);
    setIsLocked(false);
    setScores(Array(config.players).fill(0));
    setCurrentPlayer(0);
    setLives(10);
    setGameOver(false);
    setGameWon(false);
  };

  // ბარათზე დაწკაპუნების ლოგიკა
  const handleCardClick = (index) => {
    // ვაიგნორებთ დაწკაპუნებას, თუ თამაში დაბლოკილია ან ბარათი უკვე გადმოტრიალებულია
    if (
      isLocked ||
      cards[index].isFlipped ||
      cards[index].isMatched ||
      gameOver
    )
      return;

    // ბარათის გადმოტრიალება
    const updatedCards = [...cards];
    updatedCards[index].isFlipped = true;
    setCards(updatedCards);

    const newFlippedIndices = [...flippedIndices, index];
    setFlippedIndices(newFlippedIndices);

    // თუ ორი ბარათი გადმოტრიალდა, ვიწყებთ შედარებას
    if (newFlippedIndices.length === 2) {
      setIsLocked(true); // ვბლოკავთ სხვა ბარათებზე დაწკაპუნებას
      const firstIndex = newFlippedIndices[0];
      const secondIndex = newFlippedIndices[1];

      // თუ მნიშვნელობები დაემთხვა (წყვილი ვიპოვეთ)
      if (updatedCards[firstIndex].value === updatedCards[secondIndex].value) {
        updatedCards[firstIndex].isMatched = true;
        updatedCards[secondIndex].isMatched = true;
        setCards(updatedCards);
        setFlippedIndices([]);
        setIsLocked(false);

        // თუ არაა Gamble რეჟიმი, მოთამაშეს ვუმატებთ ქულას
        if (!config.isGambleMode) {
          const newScores = [...scores];
          newScores[currentPlayer] += 1;
          setScores(newScores);
        }

        checkGameEnd(updatedCards);
      } else {
        // თუ არ დაემთხვა, 1 წამში ისევ ვაბრუნებთ ბარათებს
        setTimeout(() => {
          const resetCards = [...updatedCards];
          resetCards[firstIndex].isFlipped = false;
          resetCards[secondIndex].isFlipped = false;
          setCards(resetCards);
          setFlippedIndices([]);
          setIsLocked(false);

          // შეცდომის შემთხვევაში Gamble რეჟიმში ვაკლებთ სიცოცხლეს, სხვა შემთხვევაში გადავდივართ შემდეგ მოთამაშეზე
          if (config.isGambleMode) {
            const newLives = lives - 1;
            setLives(newLives);
            if (newLives === 0) {
              setGameOver(true);
              setGameWon(false);
              updateCoins(-10); // ვაკლებთ მონეტებს წაგებისას
            }
          } else {
            setCurrentPlayer((prev) => (prev + 1) % config.players);
          }
        }, 1000);
      }
    }
  };

  // თამაშის დასრულების შემოწმება
  const checkGameEnd = (currentCards) => {
    if (currentCards.every((c) => c.isMatched)) {
      setGameOver(true);
      if (config.isGambleMode) {
        setGameWon(true);
        updateCoins(20); // ვამატებთ მონეტებს მოგებისას
      }
    }
  };

  // დინამიური კლასები ბადის ზომის მიხედვით
  const gridClass = config.gridSize === "4x4" ? "grid-cols-4" : "grid-cols-6";
  const cardSizeClass =
    config.gridSize === "4x4"
      ? "h-20 w-20 sm:h-24 sm:w-24 text-4xl"
      : "h-12 w-12 sm:h-16 sm:w-16 text-2xl";

  // ქულების დალაგება გამარჯვებულის გამოსავლენად
  const sortedScores = scores
    .map((score, index) => ({ player: index, score }))
    .sort((a, b) => b.score - a.score);

  return (
    <div className="w-full bg-[#FCFCFC] h-full rounded-t-3xl flex flex-col items-center py-6 px-4 sm:px-10">
      {/* ზედა პანელი: სათაური და კონტროლის ღილაკები */}
      <div className="w-full max-w-[800px] flex justify-between items-center shrink-0">
        <h1 className="text-[#152938] text-3xl font-extrabold tracking-wide">
          memory
        </h1>
        <div className="flex gap-4">
          <button
            onClick={initializeGame}
            className="bg-[#FDA214] hover:bg-[#FFB84A] text-white font-bold py-2 px-6 rounded-full transition-all"
          >
            Restart
          </button>
          <button
            onClick={onNewGame}
            className="bg-[#DFE7EC] hover:bg-[#BCCED9] text-[#304859] font-bold py-2 px-6 rounded-full transition-all"
          >
            New Game
          </button>
        </div>
      </div>

    
      <div className="flex-1 flex flex-col items-center justify-center w-full min-h-0">
        <div className={`grid ${gridClass} gap-3 sm:gap-4`}>
          {cards.map((card, index) => {
            // ბარათის ფერის განსაზღვრა მისი მდგომარეობის მიხედვით
            let bgColor = "bg-[#304859] hover:bg-[#6395B8]";
            if (card.isFlipped && !card.isMatched) bgColor = "bg-[#FDA214]";
            if (card.isMatched) bgColor = "bg-[#BCCED9]";

            return (
              <button
                key={card.id}
                onClick={() => handleCardClick(index)}
                className={`${cardSizeClass} rounded-full flex items-center justify-center font-bold text-white transition-colors duration-300 ${bgColor}`}
              >
                {/* ვაჩვენებთ მნიშვნელობას მხოლოდ თუ ბარათი გადმოტრიალებულია */}
                {card.isFlipped || card.isMatched ? card.value : ""}
              </button>
            );
          })}
        </div>
      </div>

      {/* ქვედა პანელი: სტატისტიკა (სიცოცხლეები ან მოთამაშეების ქულები) */}
      <div className="w-full max-w-[800px] flex justify-center gap-4 sm:gap-6 shrink-0">
        {config.isGambleMode ? (
          <div className="bg-[#DFE7EC] px-8 py-3 rounded-xl flex flex-col items-center">
            <span className="text-[#7191A5] font-bold text-sm sm:text-lg">
              Lives Remaining
            </span>
            <span className="text-[#304859] text-2xl sm:text-4xl font-bold">
              {lives}
            </span>
          </div>
        ) : (
          scores.map((score, index) => {
            const isCurrent = currentPlayer === index;
            return (
              <div
                key={index}
                className={`relative px-4 py-3 sm:px-5 sm:py-4 rounded-xl flex-1 flex flex-col sm:flex-row justify-between items-center transition-all ${
                  isCurrent ? "bg-[#FDA214]" : "bg-[#DFE7EC]"
                }`}
              >
               
                {isCurrent && (
                  <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-[#FDA214] rotate-45"></div>
                )}
                <span
                  className={`font-bold text-sm sm:text-lg ${
                    isCurrent ? "text-white" : "text-[#7191A5]"
                  }`}
                >
                  <span className="hidden sm:inline">Player </span>
                  {index + 1}
                </span>
                <span
                  className={`font-bold text-2xl sm:text-3xl ${
                    isCurrent ? "text-white" : "text-[#304859]"
                  }`}
                >
                  {score}
                </span>
                {isCurrent && (
                  <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] sm:text-xs tracking-[0.2em] text-[#152938] font-bold whitespace-nowrap">
                    CURRENT TURN
                  </span>
                )}
              </div>
            );
          })
        )}
      </div>

      {/*  თამაშის დასრულება */}
      {gameOver && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-[#F2F2F2] rounded-2xl p-8 sm:p-10 w-full max-w-[500px] text-center">
            <h2 className="text-4xl sm:text-5xl font-extrabold text-[#152938] mb-4">
              {config.isGambleMode
                ? gameWon
                  ? "You Won!"
                  : "Game Over!"
                : `Player ${sortedScores[0].player + 1} Wins!`}
            </h2>
            <p className="text-[#7191A5] font-bold mb-8 text-sm sm:text-base">
              {config.isGambleMode
                ? gameWon
                  ? "+20 Coins added to your balance."
                  : "-10 Coins lost."
                : "Game over! Here are the results..."}
            </p>

            {/* შედეგების სია (Multiplayer რეჟიმისთვის) */}
            {!config.isGambleMode && (
              <div className="flex flex-col gap-4 mb-8">
                {sortedScores.map((scoreObj, idx) => (
                  <div
                    key={idx}
                    className={`flex justify-between items-center px-6 py-4 rounded-xl font-bold ${
                      idx === 0
                        ? "bg-[#152938] text-white"
                        : "bg-[#DFE7EC] text-[#304859]"
                    }`}
                  >
                    <span className="text-sm sm:text-lg">
                      Player {scoreObj.player + 1} {idx === 0 && "(Winner!)"}
                    </span>
                    <span className="text-xl sm:text-2xl">
                      {scoreObj.score} Pairs
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* რესტარტი და ახალი თამაშის ღილაკები */}
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={initializeGame}
                className="flex-1 bg-[#FDA214] hover:bg-[#FFB84A] text-white py-4 rounded-full font-bold text-lg transition-all"
              >
                Restart
              </button>
              <button
                onClick={onNewGame}
                className="flex-1 bg-[#DFE7EC] hover:bg-[#BCCED9] text-[#304859] py-4 rounded-full font-bold text-lg transition-all"
              >
                Setup New Game
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default GameBoard;
