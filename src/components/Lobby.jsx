import React, { useState } from "react";

function Lobby({ onStartGame }) {
  const [theme, setTheme] = useState("Numbers");
  const [players, setPlayers] = useState(1);
  const [gridSize, setGridSize] = useState("4x4");
  const [isGambleMode, setIsGambleMode] = useState(false);

  const getBtnClass = (isActive) => {
    const baseClass =
      "transition-all duration-300 py-3 rounded-full font-bold text-white ";
    return (
      baseClass +
      (isActive ? "bg-[#304859]" : "bg-[#BCCED9] hover:bg-[#6395B8]")
    );
  };

  const handleStart = () => {
    if (onStartGame) {
      onStartGame({
        theme,
        players: isGambleMode ? 1 : players,
        gridSize,
        isGambleMode,
      });
    }
  };

  return (
    <div className="w-full max-w-[500px] px-6 h-full flex flex-col justify-center pb-4">
      <h1 className="text-white text-4xl font-bold mb-6 text-center tracking-wide shrink-0">
        memory
      </h1>

      <div className="bg-[#F2F2F2] rounded-3xl p-6 sm:p-8 w-full text-left shrink-0">
        <p className="text-[#7191A5] mb-2 font-bold text-sm">Select Theme</p>
        <div className="flex gap-4 mb-4">
          <button
            onClick={() => setTheme("Numbers")}
            className={`flex-1 ${getBtnClass(theme === "Numbers")}`}
          >
            Numbers
          </button>
          <button
            onClick={() => setTheme("Icons")}
            className={`flex-1 ${getBtnClass(theme === "Icons")}`}
          >
            Icons
          </button>
        </div>

        {!isGambleMode && (
          <div className="mb-4">
            <p className="text-[#7191A5] mb-2 font-bold text-sm">
              Numbers of Players
            </p>
            <div className="flex gap-4">
              {[1, 2, 3, 4].map((num) => (
                <button
                  key={num}
                  onClick={() => setPlayers(num)}
                  className={`flex-1 ${getBtnClass(players === num)}`}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>
        )}

        <p className="text-[#7191A5] mb-2 font-bold text-sm">Grid Size</p>
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setGridSize("4x4")}
            className={`flex-1 ${getBtnClass(gridSize === "4x4")}`}
          >
            4x4
          </button>
          <button
            onClick={() => setGridSize("6x6")}
            className={`flex-1 ${getBtnClass(gridSize === "6x6")}`}
          >
            6x6
          </button>
        </div>
        <div className="flex items-center justify-between mb-6 bg-[#DFE7EC] p-4 rounded-xl">
          <span className="text-[#304859] font-bold text-lg">Gamble Mode</span>
          <input
            type="checkbox"
            checked={isGambleMode}
            onChange={(e) => setIsGambleMode(e.target.checked)}
            className="w-6 h-6 accent-[#FDA214] cursor-pointer"
          />
        </div>

        <button
          onClick={handleStart}
          className="w-full bg-[#FDA214] hover:bg-[#FFB84A] transition-all duration-300 text-white py-4 rounded-full font-bold text-lg"
        >
          Start Game
        </button>
      </div>
    </div>
  );
}

export default Lobby;
