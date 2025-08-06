import React from 'react';

const Card = ({ suit, rank, isVisible, canPlay, isSelected }) => {
  // スートに応じて色を決定
  const colorClass = suit === '♥' || suit === '♦' ? 'text-red-500' : 'text-black';

  // 状態に応じたスタイルクラス
  const baseStyle = 'w-20 h-28 bg-white rounded-lg p-1 flex flex-col justify-between items-center font-bold transition-all duration-200';
  const borderStyle = isSelected ? 'border-4 border-blue-500' : 'border-2 border-gray-400';
  const shadowStyle = canPlay ? 'shadow-lg shadow-yellow-400/50 ring-2 ring-yellow-400' : 'shadow-md';

  // カードの裏面
  if (!isVisible) {
    return (
      <div className={`${baseStyle} ${borderStyle} bg-blue-600`}>
        <div className="w-full h-full flex items-center justify-center">
          <div className="w-12 h-12 bg-blue-800 rounded-full opacity-50"></div>
        </div>
      </div>
    );
  }

  // カードの表面
  return (
    <div className={`${baseStyle} ${borderStyle} ${shadowStyle}`}>
      <div className={`text-xl self-start ${colorClass}`}>{rank}</div>
      <div className={`text-3xl ${colorClass}`}>{suit}</div>
      <div className={`text-xl self-end transform rotate-180 ${colorClass}`}>{rank}</div>
    </div>
  );
};

// React.memoでコンポーネントをメモ化し、不要な再レンダリングを防ぐ
export default React.memo(Card);
