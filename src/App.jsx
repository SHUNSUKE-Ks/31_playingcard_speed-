import Card from './components/Card';

function App() {
  return (
    <div className="min-h-screen bg-gray-800 flex flex-col items-center justify-center p-4">
      <h1 className="text-3xl font-bold text-white mb-8">Card Component Test</h1>
      <div className="flex space-x-4">
        {/* 通常のカード */}
        <Card suit="♠" rank="A" isVisible={true} />

        {/* 選択されているカード */}
        <Card suit="♥" rank="K" isVisible={true} isSelected={true} />

        {/* プレイ可能なカード */}
        <Card suit="♦" rank="10" isVisible={true} canPlay={true} />

        {/* 裏面のカード */}
        <Card suit="♣" rank="Q" isVisible={false} />
      </div>
    </div>
  );
}

export default App;
