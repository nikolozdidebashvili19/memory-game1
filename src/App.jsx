import React, { useState } from "react";
import Lobby from "./components/Lobby";
import GameBoard from "./components/GameBoard";

function App() {
  const [coins, setCoins] = useState(30);
  const [gameConfig, setGameConfig] = useState(null);

  const handleStartGame = (config) => {
    setGameConfig(config);
  };

  const handleNewGame = () => {
    setGameConfig(null);
  };

  const updateCoins = (amount) => {
    setCoins((prev) => prev + amount);
  };

  return (
    <div className="bg-[#152938] h-screen w-screen overflow-hidden font-sans flex flex-col">
      <div className="flex items-center justify-center p-4 shrink-0">
        <h1 className="text-2xl text-amber-50 font-bold tracking-wider">
          COINS: {coins}
        </h1>
      </div>

      <div className="flex-1 w-full min-h-0 flex items-center justify-center">
        {gameConfig ? (
          <GameBoard
            config={gameConfig}
            onNewGame={handleNewGame}
            updateCoins={updateCoins}
          />
        ) : (
          <Lobby onStartGame={handleStartGame} />
        )}
      </div>
    </div>
  );
}

export default App;
