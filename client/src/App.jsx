import { useState } from 'react';
import { Sparkles, Palette, Clock, Shield } from 'lucide-react';
import TitleGenerator from './components/TitleGenerator';

const TABS = [
  { id: 'titles', label: '爆款标题', icon: Sparkles, desc: '一键生成高互动标题' },
  { id: 'covers', label: '封面编辑', icon: Palette, desc: '即将上线', disabled: true },
  { id: 'schedule', label: '发布时间', icon: Clock, desc: '即将上线', disabled: true },
  { id: 'check', label: '敏感词', icon: Shield, desc: '即将上线', disabled: true },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('titles');

  return (
    <div className="min-h-screen bg-[#0d0d0d]">
      {/* Header */}
      <header className="border-b border-[#1a1a2e] bg-[#0a0a14]/90 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">🔥</span>
            <h1 className="text-base font-bold text-white">小红书创作工具箱</h1>
            <span className="text-xs text-gray-600 bg-[#1a1a2e] px-2 py-0.5 rounded-full">Beta</span>
          </div>
          <a
            href="https://afdian.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs px-3 py-1.5 rounded-full bg-gradient-to-r from-[#ff2442] to-[#d81b35] text-white font-medium hover:shadow-lg hover:shadow-red-500/20 transition"
          >
            ✨ 升级高级会员
          </a>
        </div>
      </header>

      {/* Tool Tabs */}
      <div className="max-w-4xl mx-auto px-4 pt-6 pb-2">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {TABS.map(tab => (
            <button
              key={tab.id}
              disabled={tab.disabled}
              onClick={() => !tab.disabled && setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all flex-shrink-0 ${
                tab.disabled
                  ? 'text-gray-700 cursor-not-allowed bg-[#0a0a14]'
                  : activeTab === tab.id
                    ? 'bg-[#ff2442]/15 text-[#ff2442] border border-[#ff2442]/30'
                    : 'text-gray-400 hover:text-gray-200 bg-[#0a0a14] border border-[#1a1a2e] hover:border-[#2a2a4a]'
              }`}
            >
              <tab.icon size={16} />
              {tab.label}
              {tab.disabled && <span className="text-xs text-gray-700">开发中</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 pb-12">
        {activeTab === 'titles' && <TitleGenerator />}
      </main>

      {/* Footer */}
      <footer className="text-center py-8 text-xs text-gray-700 border-t border-[#1a1a2e]">
        <p>小红书创作工具箱 · 让创作更简单</p>
      </footer>
    </div>
  );
}
