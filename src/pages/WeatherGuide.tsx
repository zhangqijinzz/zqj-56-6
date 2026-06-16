import { useState } from 'react';
import { Bookmark, BookmarkCheck, Lightbulb, Backpack, ChevronRight } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import { useAppStore } from '@/store/useAppStore';
import { weatherData, getWeatherTipsByIds } from '@/data/weatherData';
import { weatherTypeLabels, type WeatherTypeKey, type WeatherTip } from '@/types';

type ViewMode = 'select' | 'detail' | 'favorites';

export default function WeatherGuide() {
  const [viewMode, setViewMode] = useState<ViewMode>('select');
  const [selectedWeather, setSelectedWeather] = useState<WeatherTypeKey | null>(null);
  const { favoriteWeatherTips, toggleFavoriteWeatherTip } = useAppStore();

  const currentWeather = weatherData.find((w) => w.key === selectedWeather);
  const favoriteTips = getWeatherTipsByIds(favoriteWeatherTips);

  const groupedFavorites = favoriteTips.reduce<Record<WeatherTypeKey, WeatherTip[]>>(
    (acc, tip) => {
      if (!acc[tip.weatherType]) {
        acc[tip.weatherType] = [];
      }
      acc[tip.weatherType].push(tip);
      return acc;
    },
    {} as Record<WeatherTypeKey, WeatherTip[]>
  );

  const handleSelectWeather = (key: WeatherTypeKey) => {
    setSelectedWeather(key);
    setViewMode('detail');
  };

  const handleBack = () => {
    if (viewMode === 'detail') {
      setViewMode('select');
      setSelectedWeather(null);
    } else {
      setViewMode('select');
    }
  };

  const renderWeatherSelector = () => (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h3 className="hand-title text-lg mb-2">选择天气类型</h3>
        <p className="text-sm text-amber-700/70">
          点击对应天气卡片，查看出行建议和装备提醒
        </p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {weatherData.map((weather, index) => (
          <button
            key={weather.key}
            onClick={() => handleSelectWeather(weather.key)}
            className={`card-paper p-4 flex flex-col items-center text-center transition-all duration-200 active:scale-95 hover:shadow-md animate-slide-up`}
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div className={`w-14 h-14 rounded-2xl ${weather.bgColor} flex items-center justify-center text-3xl mb-2`}>
              {weather.emoji}
            </div>
            <p className={`hand-title text-base ${weather.color}`}>{weather.name}</p>
            <p className="text-xs text-amber-700/50 mt-1 line-clamp-2">{weather.description}</p>
          </button>
        ))}
      </div>

      <div className="mt-8 card-paper p-5 bg-gradient-to-br from-amber-50 to-orange-50">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
            <Lightbulb className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <h4 className="hand-title text-base text-amber-800 mb-1">小贴士</h4>
            <p className="text-sm text-amber-700/80 leading-relaxed">
              遇到实用的建议和装备提醒，点击右侧书签图标收藏，出发前可以在"我的收藏"里快速回顾，让准备更有条理。
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderWeatherDetail = () => {
    if (!currentWeather) return null;

    const suggestions = currentWeather.tips.filter((t) => t.category === 'suggestion');
    const gears = currentWeather.tips.filter((t) => t.category === 'gear');

    return (
      <div className="animate-fade-in">
        <div
          className={`card-paper p-6 mb-6 ${currentWeather.bgColor} border-0`}
        >
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-3xl bg-white/60 flex items-center justify-center text-5xl shadow-sm">
              {currentWeather.emoji}
            </div>
            <div className="flex-1">
              <h2 className={`hand-title text-3xl ${currentWeather.color} mb-1`}>
                {currentWeather.name}
              </h2>
              <p className="text-sm text-amber-800/70">{currentWeather.description}</p>
              <div className="flex items-center gap-4 mt-3">
                <span className="inline-flex items-center gap-1 text-xs text-amber-700/80">
                  <Lightbulb className="w-3.5 h-3.5" />
                  {suggestions.length} 条建议
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-amber-700/80">
                  <Backpack className="w-3.5 h-3.5" />
                  {gears.length} 件装备
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-6 animate-slide-up">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center">
              <Lightbulb className="w-4 h-4 text-green-600" />
            </div>
            <h3 className="hand-title text-lg">出行建议</h3>
          </div>
          <div className="space-y-3">
            {suggestions.map((tip, index) => (
              <TipCard
                key={tip.id}
                tip={tip}
                index={index}
                isFavorited={favoriteWeatherTips.includes(tip.id)}
                onToggle={() => toggleFavoriteWeatherTip(tip.id)}
                categoryBg="bg-green-50"
                categoryBorder="border-green-100"
              />
            ))}
          </div>
        </div>

        <div className="mb-4 animate-slide-up" style={{ animationDelay: '100ms' }}>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
              <Backpack className="w-4 h-4 text-blue-600" />
            </div>
            <h3 className="hand-title text-lg">装备提醒</h3>
          </div>
          <div className="space-y-3">
            {gears.map((tip, index) => (
              <TipCard
                key={tip.id}
                tip={tip}
                index={index}
                isFavorited={favoriteWeatherTips.includes(tip.id)}
                onToggle={() => toggleFavoriteWeatherTip(tip.id)}
                categoryBg="bg-blue-50"
                categoryBorder="border-blue-100"
              />
            ))}
          </div>
        </div>

        <div className="mt-8 pt-4 animate-slide-up" style={{ animationDelay: '200ms' }}>
          <button
            onClick={handleBack}
            className="w-full card-paper p-4 flex items-center justify-between group hover:shadow-md transition-all duration-200"
          >
            <span className="text-amber-700/70 text-sm">查看其他天气</span>
            <div className="flex items-center gap-1 text-amber-600">
              <span className="text-sm">返回选择</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>
        </div>
      </div>
    );
  };

  const renderFavorites = () => (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h3 className="hand-title text-lg mb-2">
          我的收藏 ({favoriteTips.length})
        </h3>
        <p className="text-sm text-amber-700/70">
          出发前快速回顾，勾选这些重要提醒
        </p>
      </div>

      {favoriteTips.length === 0 ? (
        <div className="card-paper p-8 text-center animate-fade-in">
          <div className="text-5xl mb-4">📋</div>
          <p className="text-amber-800 mb-2">还没有收藏的条目</p>
          <p className="text-sm text-amber-700/60 leading-relaxed">
            在天气详情页中，点击条目右侧的书签图标<br />
            即可收藏对你有用的建议和装备提醒
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {(Object.keys(groupedFavorites) as WeatherTypeKey[]).map((weatherKey) => {
            const weather = weatherData.find((w) => w.key === weatherKey);
            if (!weather) return null;
            const tips = groupedFavorites[weatherKey];
            const favSuggestions = tips.filter((t) => t.category === 'suggestion');
            const favGears = tips.filter((t) => t.category === 'gear');

            return (
              <div key={weatherKey} className="animate-slide-up">
                <div className={`flex items-center gap-3 mb-4 p-3 rounded-xl ${weather.bgColor}`}>
                  <span className="text-2xl">{weather.emoji}</span>
                  <div>
                    <h4 className={`hand-title text-base ${weather.color}`}>
                      {weatherTypeLabels[weatherKey]}
                    </h4>
                    <p className="text-xs text-amber-700/60">
                      {tips.length} 条收藏
                    </p>
                  </div>
                </div>

                {favSuggestions.length > 0 && (
                  <div className="mb-4">
                    <p className="text-xs text-amber-700/60 mb-2 px-1 flex items-center gap-1">
                      <Lightbulb className="w-3 h-3" />
                      出行建议 ({favSuggestions.length})
                    </p>
                    <div className="space-y-2">
                      {favSuggestions.map((tip, index) => (
                        <FavoriteTipCard
                          key={tip.id}
                          tip={tip}
                          index={index}
                          onToggle={() => toggleFavoriteWeatherTip(tip.id)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {favGears.length > 0 && (
                  <div>
                    <p className="text-xs text-amber-700/60 mb-2 px-1 flex items-center gap-1">
                      <Backpack className="w-3 h-3" />
                      装备提醒 ({favGears.length})
                    </p>
                    <div className="space-y-2">
                      {favGears.map((tip, index) => (
                        <FavoriteTipCard
                          key={tip.id}
                          tip={tip}
                          index={index}
                          onToggle={() => toggleFavoriteWeatherTip(tip.id)}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen">
      <PageHeader
        title="天气应对参考"
        subtitle="出行无忧，准备有方"
        emoji="🌤️"
        showBack={viewMode !== 'select'}
        rightAction={
          <button
            onClick={() => {
              if (viewMode === 'favorites') {
                setViewMode('select');
                setSelectedWeather(null);
              } else {
                setViewMode('favorites');
                setSelectedWeather(null);
              }
            }}
            className="w-10 h-10 flex items-center justify-center rounded-xl transition-all duration-200 active:scale-95"
          >
            {viewMode === 'favorites' ? (
              <BookmarkCheck className="w-5 h-5 text-amber-600" />
            ) : (
              <Bookmark className="w-5 h-5 text-amber-700/60" />
            )}
          </button>
        }
        onBack={viewMode !== 'select' ? handleBack : undefined}
      />

      <div className="container max-w-lg mx-auto px-4 py-6">
        {viewMode === 'select' && renderWeatherSelector()}
        {viewMode === 'detail' && renderWeatherDetail()}
        {viewMode === 'favorites' && renderFavorites()}
      </div>
    </div>
  );
}

interface TipCardProps {
  tip: WeatherTip;
  index: number;
  isFavorited: boolean;
  onToggle: () => void;
  categoryBg: string;
  categoryBorder: string;
}

function TipCard({ tip, index, isFavorited, onToggle, categoryBg, categoryBorder }: TipCardProps) {
  return (
    <div
      className={`card-paper p-4 flex items-start gap-3 border ${categoryBorder} ${categoryBg} animate-slide-up`}
      style={{ animationDelay: `${index * 40}ms` }}
    >
      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-white/80 flex items-center justify-center mt-0.5 shadow-sm">
        <span className="text-xs text-amber-600 font-medium">{index + 1}</span>
      </div>
      <p className="flex-1 text-amber-900 text-sm leading-relaxed pt-0.5">
        {tip.content}
      </p>
      <button
        onClick={onToggle}
        className="flex-shrink-0 w-9 h-9 flex items-center justify-center rounded-lg bg-white/80 hover:bg-white transition-all duration-200 active:scale-90 ml-1"
      >
        {isFavorited ? (
          <BookmarkCheck className="w-4.5 h-4.5 text-amber-600" />
        ) : (
          <Bookmark className="w-4.5 h-4.5 text-amber-700/40" />
        )}
      </button>
    </div>
  );
}

interface FavoriteTipCardProps {
  tip: WeatherTip;
  index: number;
  onToggle: () => void;
}

function FavoriteTipCard({ tip, index, onToggle }: FavoriteTipCardProps) {
  const [checked, setChecked] = useState(false);

  return (
    <div
      className={`card-paper p-3.5 flex items-start gap-3 transition-all duration-200 animate-slide-up ${
        checked ? 'opacity-60 bg-amber-50/50' : ''
      }`}
      style={{ animationDelay: `${index * 30}ms` }}
    >
      <button
        onClick={() => setChecked(!checked)}
        className={`flex-shrink-0 w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all duration-200 mt-0.5 ${
          checked
            ? 'bg-green-500 border-green-500'
            : 'border-amber-300 hover:border-amber-500'
        }`}
      >
        {checked && (
          <svg
            className="w-3 h-3 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={3}
              d="M5 13l4 4L19 7"
            />
          </svg>
        )}
      </button>
      <p
        className={`flex-1 text-sm leading-relaxed pt-0.5 ${
          checked ? 'line-through text-amber-700/50' : 'text-amber-900'
        }`}
      >
        {tip.content}
      </p>
      <button
        onClick={onToggle}
        className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-amber-100 transition-all duration-200 active:scale-90"
      >
        <BookmarkCheck className="w-4 h-4 text-amber-600" />
      </button>
    </div>
  );
}
