import React, { useState, useEffect } from "react";
import WebApp from "@twa-dev/sdk"; // ← ПРАВИЛЬНЫЙ ИМПОРТ! Без фигурных скобок

const App = () => {
  // 🚀 Telegram WebApp Initialization
  useEffect(() => {
    WebApp.ready();
    document.body.style.backgroundColor = WebApp.backgroundColor;
    document.body.style.color = WebApp.textColor;
    WebApp.setHeaderColor("#121212");
    WebApp.disableVerticalSwipes();
  }, []);

  const [userProgress, setUserProgress] = useState({
    meditationStars: 0,
    fastingStars: 0,
    exerciseStars: 0,
    totalStars: 0,
    level: 1,
    currentStreak: 0,
    lastActive: null,
  });
  const [activeModule, setActiveModule] = useState("home");
  const [isFasting, setIsFasting] = useState(false);
  const [fastingStartTime, setFastingStartTime] = useState(null);
  const [meditationPlaying, setMeditationPlaying] = useState(false);
  const [currentMeditation, setCurrentMeditation] = useState(null);
  const [completedMeditations, setCompletedMeditations] = useState([]);
  const [completedExercises, setCompletedExercises] = useState([]);
  const [concurrentUsers, setConcurrentUsers] = useState(300);

  // Meditation library
  const meditationLibrary = [
    {
      id: 1,
      title: "Утреннее заземление",
      duration: "15 мин",
      description: "Медитация для подключения к земной энергии и установления намерения на день",
      isLive: true,
      energyType: "Заземление",
      participants: 300,
    },
    {
      id: 2,
      title: "Очищение ауры",
      duration: "20 мин",
      description: "Визуализация очищения энергетического поля от негативных влияний",
      isLive: true,
      energyType: "Очищение",
      participants: 287,
    },
    {
      id: 3,
      title: "Притяжение изобилия",
      duration: "12 мин",
      description: "Настройка на поток изобилия и благодарности",
      isLive: false,
      energyType: "Изобилие",
      participants: 0,
    },
  ];

  // Exercise library
  const exerciseLibrary = [
    {
      id: 1,
      title: "Энергетическая зарядка",
      duration: "7 мин",
      description: "Комплекс упражнений для пробуждения энергии в теле",
      videoUrl: "https://placehold.co/400x225/4F46E5/FFFFFF?text=Энергетическая+Зарядка",
    },
    {
      id: 2,
      title: "Йога для баланса",
      duration: "15 мин",
      description: "Последовательность асан для баланса энергии",
      videoUrl: "https://placehold.co/400x225/059669/FFFFFF?text=Йога+для+Баланса",
    },
    {
      id: 3,
      title: "Цигун пробуждение",
      duration: "10 мин",
      description: "Плавные движения для активации энергетических каналов",
      videoUrl: "https://placehold.co/400x225/DC2626/FFFFFF?text=Цигун+Пробуждение",
    },
  ];

  // Fasting energy phases
  const fastingPhases = [
    {
      hours: 12,
      title: "Режим жиросжигания",
      description: "Тело переходит в режим кетоза. Энергия, ранее тратившаяся на пищеварение, теперь доступна для умственной и духовной работы.",
      icon: "⚡",
    },
    {
      hours: 16,
      title: "Аутофагия",
      description: "Запускается процесс очищения на клеточном уровне. Повышается ясность ума и обостряется интуиция.",
      icon: "🌿",
    },
    {
      hours: 24,
      title: "Глубокая перезагрузка",
      description: "Серотонин и BDNF достигают пика. Состояние легкой эйфории и подключения к потокам вдохновения.",
      icon: "🌟",
    },
  ];

  // Calculate current fasting duration
  const getCurrentFastingDuration = () => {
    if (!isFasting || !fastingStartTime) return 0;
    const now = new Date();
    const start = new Date(fastingStartTime);
    return Math.floor((now - start) / (1000 * 60 * 60));
  };

  // Get current fasting phase
  const getCurrentFastingPhase = () => {
    const duration = getCurrentFastingDuration();
    return fastingPhases.find(phase => duration >= phase.hours) || fastingPhases[0];
  };

  // Start fasting
  const startFasting = () => {
    setIsFasting(true);
    setFastingStartTime(new Date());
  };

  // End fasting
  const endFasting = () => {
    const duration = getCurrentFastingDuration();
    if (duration >= 16) {
      setUserProgress(prev => ({
        ...prev,
        fastingStars: prev.fastingStars + 1,
        totalStars: prev.totalStars + 1,
      }));
      setCompletedMeditations(prev => [...prev, {
        id: Date.now(),
        title: "Завершено голодание",
        completedAt: new Date(),
        stars: 1,
        duration: `${duration} часов`
      }]);
    }
    setIsFasting(false);
    setFastingStartTime(null);
  };

  // Start meditation
  const startMeditation = (meditation) => {
    setCurrentMeditation(meditation);
    setMeditationPlaying(true);
    setConcurrentUsers(meditation.participants);
    // Simulate meditation completion after 5 seconds for demo
    setTimeout(() => {
      completeMeditation();
    }, 5000);
  };

  // Complete meditation
  const completeMeditation = () => {
    if (currentMeditation) {
      const starBonus = currentMeditation.isLive ? 1.5 : 1;
      const starsEarned = Math.floor(starBonus);
      setUserProgress(prev => ({
        ...prev,
        meditationStars: prev.meditationStars + starsEarned,
        totalStars: prev.totalStars + starsEarned,
      }));
      setCompletedMeditations(prev => [...prev, {
        ...currentMeditation,
        completedAt: new Date(),
        stars: starsEarned
      }]);
    }
    setMeditationPlaying(false);
    setCurrentMeditation(null);
  };

  // Complete exercise
  const completeExercise = (exercise) => {
    setUserProgress(prev => ({
      ...prev,
      exerciseStars: prev.exerciseStars + 1,
      totalStars: prev.totalStars + 1,
    }));
    setCompletedExercises(prev => [...prev, {
      ...exercise,
      completedAt: new Date()
    }]);
  };

  // Calculate level based on total stars
  useEffect(() => {
    const newLevel = Math.floor(userProgress.totalStars / 10) + 1;
    if (newLevel !== userProgress.level) {
      setUserProgress(prev => ({ ...prev, level: newLevel }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userProgress.totalStars]);

  // Update concurrent users periodically
  useEffect(() => {
    if (meditationPlaying && currentMeditation?.isLive) {
      const interval = setInterval(() => {
        setConcurrentUsers(prev => Math.max(50, prev + Math.floor(Math.random() * 20) - 10));
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [meditationPlaying, currentMeditation]);

  // Star component
  const Star = ({ color = "yellow", size = "w-6 h-6" }) => (
    <svg className={`${size} ${color === 'blue' ? 'text-blue-400' : color === 'green' ? 'text-green-400' : 'text-orange-400'} fill-current`} viewBox="0 0 24 24">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
    </svg>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 text-white">
      {/* Header */}
      <div className="bg-black bg-opacity-20 backdrop-blur-sm border-b border-purple-500 border-opacity-30">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                <span className="text-2xl font-bold">⚡</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold">Energy Floww</h1>
                <p className="text-purple-200 text-sm">Твой энергетический проводник</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-center">
                <div className="text-yellow-400 font-bold text-xl">{userProgress.totalStars}</div>
                <div className="text-xs text-purple-200">Звезд</div>
              </div>
              <div className="text-center">
                <div className="text-purple-300 font-bold text-xl">Уровень {userProgress.level}</div>
                <div className="text-xs text-purple-200">Мастер энергии</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="bg-black bg-opacity-20 backdrop-blur-sm border-b border-purple-500 border-opacity-30">
        <div className="container mx-auto px-4">
          <div className="flex overflow-x-auto py-2 space-x-2">
            <button
              onClick={() => setActiveModule("home")}
              className={`px-4 py-2 rounded-lg whitespace-nowrap transition-all ${
                activeModule === "home"
                  ? "bg-purple-600 text-white"
                  : "text-purple-200 hover:bg-purple-600 hover:bg-opacity-50"
              }`}
            >
              🏠 Главная
            </button>
            <button
              onClick={() => setActiveModule("meditation")}
              className={`px-4 py-2 rounded-lg whitespace-nowrap transition-all ${
                activeModule === "meditation"
                  ? "bg-purple-600 text-white"
                  : "text-purple-200 hover:bg-purple-600 hover:bg-opacity-50"
              }`}
            >
              🧘‍♀️ Медитация
            </button>
            <button
              onClick={() => setActiveModule("fasting")}
              className={`px-4 py-2 rounded-lg whitespace-nowrap transition-all ${
                activeModule === "fasting"
                  ? "bg-purple-600 text-white"
                  : "text-purple-200 hover:bg-purple-600 hover:bg-opacity-50"
              }`}
            >
              ⚡ ЭнергоГолод
            </button>
            <button
              onClick={() => setActiveModule("exercise")}
              className={`px-4 py-2 rounded-lg whitespace-nowrap transition-all ${
                activeModule === "exercise"
                  ? "bg-purple-600 text-white"
                  : "text-purple-200 hover:bg-purple-600 hover:bg-opacity-50"
              }`}
            >
              💪 Зарядка
            </button>
            <button
              onClick={() => setActiveModule("progress")}
              className={`px-4 py-2 rounded-lg whitespace-nowrap transition-all ${
                activeModule === "progress"
                  ? "bg-purple-600 text-white"
                  : "text-purple-200 hover:bg-purple-600 hover:bg-opacity-50"
              }`}
            >
              📊 Прогресс
            </button>
            <button
              onClick={() => setActiveModule("knowledge")}
              className={`px-4 py-2 rounded-lg whitespace-nowrap transition-all ${
                activeModule === "knowledge"
                  ? "bg-purple-600 text-white"
                  : "text-purple-200 hover:bg-purple-600 hover:bg-opacity-50"
              }`}
            >
              📚 База знаний
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {activeModule === "home" && (
          <div className="space-y-8">
            <div className="text-center">
              <h2 className="text-4xl font-bold mb-4">Добро пожаловать в Energy Floww</h2>
              <p className="text-xl text-purple-200 mb-8">Твой персональный проводник по энергии и намерению</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
                <div className="bg-gradient-to-br from-blue-600 to-blue-800 p-6 rounded-xl text-center">
                  <div className="text-4xl mb-4">🧘‍♀️</div>
                  <h3 className="text-xl font-bold mb-2">Медитации</h3>
                  <p className="text-blue-100 mb-4">Синхронные сессии с сотнями практикующих</p>
                  <div className="flex items-center justify-center space-x-1">
                    <Star color="blue" />
                    <span className="text-sm">Звезда Мудрости</span>
                  </div>
                </div>
                <div className="bg-gradient-to-br from-green-600 to-green-800 p-6 rounded-xl text-center">
                  <div className="text-4xl mb-4">⚡</div>
                  <h3 className="text-xl font-bold mb-2">ЭнергоГолод</h3>
                  <p className="text-green-100 mb-4">Очищение на клеточном уровне</p>
                  <div className="flex items-center justify-center space-x-1">
                    <Star color="green" />
                    <span className="text-sm">Звезда Очищения</span>
                  </div>
                </div>
                <div className="bg-gradient-to-br from-orange-600 to-orange-800 p-6 rounded-xl text-center">
                  <div className="text-4xl mb-4">💪</div>
                  <h3 className="text-xl font-bold mb-2">Зарядка</h3>
                  <p className="text-orange-100 mb-4">Пробуждение энергии тела</p>
                  <div className="flex items-center justify-center space-x-1">
                    <Star color="orange" />
                    <span className="text-sm">Звезда Силы</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-black bg-opacity-30 rounded-xl p-6">
              <h3 className="text-2xl font-bold mb-4">Сегодняшние рекомендации</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="bg-purple-800 bg-opacity-50 p-4 rounded-lg">
                    <h4 className="font-bold text-lg mb-2">🌅 Утренняя медитация</h4>
                    <p className="text-purple-200">9:00 МСК - Заземление и установление намерения</p>
                    <button 
                      onClick={() => setActiveModule("meditation")}
                      className="mt-3 bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-lg transition-colors"
                    >
                      Присоединиться
                    </button>
                  </div>
                  <div className="bg-purple-800 bg-opacity-50 p-4 rounded-lg">
                    <h4 className="font-bold text-lg mb-2">⚡ Энергетический прогноз</h4>
                    <p className="text-purple-200">Сегодня благоприятный день для работы с энергией изобилия. Сосредоточьтесь на благодарности.</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="bg-purple-800 bg-opacity-50 p-4 rounded-lg">
                    <h4 className="font-bold text-lg mb-2">🏆 Ваш прогресс</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span>Звезды Мудрости:</span>
                        <span className="text-blue-400 font-bold">{userProgress.meditationStars}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Звезды Очищения:</span>
                        <span className="text-green-400 font-bold">{userProgress.fastingStars}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Звезды Силы:</span>
                        <span className="text-orange-400 font-bold">{userProgress.exerciseStars}</span>
                      </div>
                    </div>
                  </div>
                  <div className="bg-purple-800 bg-opacity-50 p-4 rounded-lg">
                    <h4 className="font-bold text-lg mb-2">🎯 Недельный челлендж</h4>
                    <p className="text-purple-200">Соберите 5 Звезд Мудрости и 3 Звезды Силы до конца недели для получения бонусного гайда!</p>
                    <div className="mt-3 w-full bg-gray-700 rounded-full h-2">
                      <div className="bg-gradient-to-r from-yellow-400 to-orange-500 h-2 rounded-full" style={{width: `${Math.min((userProgress.meditationStars + userProgress.exerciseStars) / 8 * 100, 100)}%`}}></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeModule === "meditation" && (
          <div className="space-y-8">
            <div className="text-center">
              <h2 className="text-3xl font-bold mb-2">🧘‍♀️ Медитации</h2>
              <p className="text-purple-200">Синхронные сессии с сотнями практикующих по всему миру</p>
            </div>

            {meditationPlaying && currentMeditation && (
              <div className="bg-gradient-to-r from-purple-800 to-blue-800 p-6 rounded-xl">
                <div className="text-center">
                  <h3 className="text-2xl font-bold mb-2">{currentMeditation.title}</h3>
                  <p className="text-purple-200 mb-4">{currentMeditation.description}</p>
                  
                  {currentMeditation.isLive && (
                    <div className="mb-6">
                      <div className="text-3xl font-bold text-yellow-400 mb-2">⚡ LIVE</div>
                      <div className="text-lg">
                        С вами медитируют: <span className="text-2xl font-bold text-white">{concurrentUsers.toLocaleString()}</span> человек
                      </div>
                      <div className="mt-4 w-full bg-gray-700 rounded-full h-3">
                        <div className="bg-gradient-to-r from-yellow-400 to-orange-500 h-3 rounded-full animate-pulse" style={{width: '100%'}}></div>
                      </div>
                    </div>
                  )}
                  
                  <div className="mt-6">
                    <div className="text-lg mb-4">Медитация в процессе... Погрузитесь в поток энергии 🌊</div>
                    <div className="animate-pulse text-6xl mb-6">🌀</div>
                    <button
                      onClick={completeMeditation}
                      className="bg-green-600 hover:bg-green-700 px-6 py-3 rounded-lg font-bold transition-colors"
                    >
                      Завершить медитацию
                    </button>
                  </div>
                </div>
              </div>
            )}

            {!meditationPlaying && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {meditationLibrary.map((meditation) => (
                  <div key={meditation.id} className="bg-black bg-opacity-30 rounded-xl p-6 hover:bg-opacity-40 transition-all">
                    <div className="flex items-start justify-between mb-4">
                      <h3 className="text-xl font-bold">{meditation.title}</h3>
                      {meditation.isLive && (
                        <span className="bg-red-600 text-white px-2 py-1 rounded text-sm font-bold">LIVE</span>
                      )}
                    </div>
                    <p className="text-purple-200 mb-4">{meditation.description}</p>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm text-purple-300">{meditation.duration}</span>
                      <span className="text-sm text-purple-300">Энергия: {meditation.energyType}</span>
                    </div>
                    
                    {meditation.isLive && (
                      <div className="mb-4">
                        <div className="text-sm text-purple-300">Сейчас медитируют:</div>
                        <div className="text-lg font-bold text-white">{meditation.participants.toLocaleString()}</div>
                      </div>
                    )}
                    
                    <button
                      onClick={() => startMeditation(meditation)}
                      className="w-full bg-purple-600 hover:bg-purple-700 py-3 rounded-lg font-bold transition-colors"
                    >
                      {meditation.isLive ? 'Присоединиться сейчас' : 'Начать медитацию'}
                    </button>
                  </div>
                ))}
              </div>
            )}

            {completedMeditations.length > 0 && (
              <div className="bg-black bg-opacity-30 rounded-xl p-6">
                <h3 className="text-2xl font-bold mb-4">История медитаций</h3>
                <div className="space-y-3">
                  {completedMeditations.slice(0, 5).map((meditation, index) => (
                    <div key={index} className="bg-purple-800 bg-opacity-50 p-4 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-bold">{meditation.title}</h4>
                          <p className="text-sm text-purple-300">
                            {new Date(meditation.completedAt).toLocaleDateString()} в {new Date(meditation.completedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                          </p>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Star color="blue" />
                          <span>+{meditation.stars}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeModule === "fasting" && (
          <div className="space-y-8">
            <div className="text-center">
              <h2 className="text-3xl font-bold mb-2">⚡ ЭнергоГолод</h2>
              <p className="text-purple-200">Очищение на клеточном уровне через осознанное воздержание от пищи</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-6">
                {!isFasting ? (
                  <div className="bg-gradient-to-br from-green-800 to-blue-800 p-8 rounded-xl text-center">
                    <div className="text-6xl mb-4">🌿</div>
                    <h3 className="text-2xl font-bold mb-4">Готовы начать голодание?</h3>
                    <p className="text-green-100 mb-6">Нажмите кнопку ниже, чтобы начать энергетическое очищение. За 16+ часов вы получите Звезду Очищения!</p>
                    <button
                      onClick={startFasting}
                      className="bg-green-600 hover:bg-green-700 px-8 py-4 rounded-lg font-bold text-lg transition-colors"
                    >
                      Начать голодание
                    </button>
                  </div>
                ) : (
                  <div className="bg-gradient-to-br from-orange-800 to-red-800 p-8 rounded-xl">
                    <div className="text-center mb-6">
                      <div className="text-4xl mb-2">⏳</div>
                      <h3 className="text-2xl font-bold mb-2">Голодание в процессе</h3>
                      <div className="text-4xl font-bold text-white">
                        {getCurrentFastingDuration()} часов
                      </div>
                    </div>
                    
                    <div className="mb-6">
                      <div className="text-lg font-bold mb-2">Текущая фаза:</div>
                      <div className="bg-black bg-opacity-30 p-4 rounded-lg">
                        <div className="text-3xl mb-2">{getCurrentFastingPhase().icon}</div>
                        <h4 className="text-xl font-bold mb-2">{getCurrentFastingPhase().title}</h4>
                        <p className="text-purple-200">{getCurrentFastingPhase().description}</p>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      {fastingPhases.map((phase, index) => (
                        <div key={index} className={`p-4 rounded-lg ${
                          getCurrentFastingDuration() >= phase.hours 
                            ? 'bg-green-800 bg-opacity-50 border border-green-500' 
                            : 'bg-black bg-opacity-30'
                        }`}>
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="flex items-center space-x-2">
                                <span className="text-2xl">{phase.icon}</span>
                                <span className="font-bold">{phase.title}</span>
                              </div>
                              <div className="text-sm text-purple-300">От {phase.hours} часов</div>
                            </div>
                            {getCurrentFastingDuration() >= phase.hours && (
                              <div className="text-green-400 font-bold">✓ Достигнуто</div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    <div className="mt-6 text-center">
                      <button
                        onClick={endFasting}
                        className="bg-red-600 hover:bg-red-700 px-6 py-3 rounded-lg font-bold transition-colors"
                      >
                        Завершить голодание
                      </button>
                    </div>
                  </div>
                )}

                <div className="bg-black bg-opacity-30 rounded-xl p-6">
                  <h3 className="text-xl font-bold mb-4">Энергетические фазы голодания</h3>
                  <div className="space-y-4">
                    {fastingPhases.map((phase, index) => (
                      <div key={index} className="bg-purple-800 bg-opacity-50 p-4 rounded-lg">
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="flex items-center space-x-2 mb-2">
                              <span className="text-2xl">{phase.icon}</span>
                              <span className="font-bold">{phase.title} ({phase.hours} часов)</span>
                            </div>
                            <p className="text-purple-200 text-sm">{phase.description}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-black bg-opacity-30 rounded-xl p-6">
                  <h3 className="text-2xl font-bold mb-4">Философия ЭнергоГолода</h3>
                  <div className="space-y-4 text-purple-200">
                    <p>Голодание — это не просто отказ от пищи, это мощная энергетическая практика, позволяющая:</p>
                    <ul className="list-disc list-inside space-y-2">
                      <li>Освободить энергию, обычно тратящуюся на пищеварение</li>
                      <li>Активировать процессы клеточного обновления (аутофагию)</li>
                      <li>Повысить чувствительность к тонким энергиям</li>
                      <li>Усилить связь с внутренней мудростью</li>
                      <li>Очистить энергетические каналы</li>
                    </ul>
                    <p className="italic">Помните: голодание — это практика осознанности, а не наказание. Слушайте свое тело и прекращайте, если чувствуете дискомфорт.</p>
                  </div>
                </div>

                {completedMeditations.filter(m => m.title.includes('голод') || m.title.includes('Голод') || m.title.includes('Завершено')).length > 0 && (
                  <div className="bg-black bg-opacity-30 rounded-xl p-6">
                    <h3 className="text-2xl font-bold mb-4">История голоданий</h3>
                    <div className="space-y-3">
                      {completedMeditations.filter(m => m.title.includes('голод') || m.title.includes('Голод') || m.title.includes('Завершено')).slice(0, 5).map((fast, index) => (
                        <div key={index} className="bg-purple-800 bg-opacity-50 p-4 rounded-lg">
                          <div className="flex items-center justify-between">
                            <div>
                              <h4 className="font-bold">{fast.title}</h4>
                              <p className="text-sm text-purple-300">
                                {new Date(fast.completedAt).toLocaleDateString()} в {new Date(fast.completedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                              </p>
                              {fast.duration && <p className="text-xs text-purple-400">{fast.duration}</p>}
                            </div>
                            <div className="flex items-center space-x-1">
                              <Star color="green" />
                              <span>+{fast.stars || 1}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeModule === "exercise" && (
          <div className="space-y-8">
            <div className="text-center">
              <h2 className="text-3xl font-bold mb-2">💪 Зарядка</h2>
              <p className="text-purple-200">Пробуждение энергии тела через движение и осознанность</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {exerciseLibrary.map((exercise) => (
                <div key={exercise.id} className="bg-black bg-opacity-30 rounded-xl overflow-hidden hover:bg-opacity-40 transition-all">
                  <div className="h-48 bg-purple-800 flex items-center justify-center">
                    <img 
                      src={exercise.videoUrl} 
                      alt={exercise.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold mb-2">{exercise.title}</h3>
                    <p className="text-purple-200 mb-4">{exercise.description}</p>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm text-purple-300">{exercise.duration}</span>
                    </div>
                    <button
                      onClick={() => completeExercise(exercise)}
                      className="w-full bg-orange-600 hover:bg-orange-700 py-3 rounded-lg font-bold transition-colors"
                    >
                      Отметить выполнение
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {completedExercises.length > 0 && (
              <div className="bg-black bg-opacity-30 rounded-xl p-6">
                <h3 className="text-2xl font-bold mb-4">История зарядок</h3>
                <div className="space-y-3">
                  {completedExercises.slice(0, 5).map((exercise, index) => (
                    <div key={index} className="bg-purple-800 bg-opacity-50 p-4 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-bold">{exercise.title}</h4>
                          <p className="text-sm text-purple-300">
                            {new Date(exercise.completedAt).toLocaleDateString()} в {new Date(exercise.completedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                          </p>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Star color="orange" />
                          <span>+1</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-gradient-to-r from-orange-800 to-red-800 p-8 rounded-xl">
              <div className="text-center">
                <div className="text-6xl mb-4">⚡</div>
                <h3 className="text-2xl font-bold mb-4">Энергетическая зарядка</h3>
                <p className="text-orange-100 mb-6">Движение — это жизнь. Регулярная зарядка помогает:</p>
                <ul className="text-left text-orange-100 space-y-2 mb-6">
                  <li>• Пробудить застоявшуюся энергию в теле</li>
                  <li>• Улучшить циркуляцию жизненной силы (праны/ци)</li>
                  <li>• Поднять вибрации и настроение</li>
                  <li>• Подготовить тело к медитации</li>
                  <li>• Усилить связь с физическим телом</li>
                </ul>
                <p className="italic text-orange-200">Даже 5-7 минут в день могут творить чудеса!</p>
              </div>
            </div>
          </div>
        )}

        {activeModule === "progress" && (
          <div className="space-y-8">
            <div className="text-center">
              <h2 className="text-3xl font-bold mb-2">📊 Ваш прогресс</h2>
              <p className="text-purple-200">Отслеживайте свой путь к мастерству энергии</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gradient-to-br from-blue-800 to-purple-800 p-6 rounded-xl text-center">
                <div className="text-4xl mb-2">🧘‍♀️</div>
                <h3 className="text-xl font-bold mb-2">Медитации</h3>
                <div className="text-3xl font-bold text-blue-400 mb-2">{userProgress.meditationStars}</div>
                <p className="text-blue-200">Звезд Мудрости</p>
                <div className="mt-4 w-full bg-gray-700 rounded-full h-3">
                  <div className="bg-blue-500 h-3 rounded-full" style={{width: `${Math.min(userProgress.meditationStars / 50 * 100, 100)}%`}}></div>
                </div>
                <p className="text-sm text-blue-300 mt-2">До следующего уровня: {Math.max(0, 50 - userProgress.meditationStars)} звезд</p>
              </div>
              <div className="bg-gradient-to-br from-green-800 to-teal-800 p-6 rounded-xl text-center">
                <div className="text-4xl mb-2">⚡</div>
                <h3 className="text-xl font-bold mb-2">ЭнергоГолод</h3>
                <div className="text-3xl font-bold text-green-400 mb-2">{userProgress.fastingStars}</div>
                <p className="text-green-200">Звезд Очищения</p>
                <div className="mt-4 w-full bg-gray-700 rounded-full h-3">
                  <div className="bg-green-500 h-3 rounded-full" style={{width: `${Math.min(userProgress.fastingStars / 30 * 100, 100)}%`}}></div>
                </div>
                <p className="text-sm text-green-300 mt-2">До следующего уровня: {Math.max(0, 30 - userProgress.fastingStars)} звезд</p>
              </div>
              <div className="bg-gradient-to-br from-orange-800 to-red-800 p-6 rounded-xl text-center">
                <div className="text-4xl mb-2">💪</div>
                <h3 className="text-xl font-bold mb-2">Зарядка</h3>
                <div className="text-3xl font-bold text-orange-400 mb-2">{userProgress.exerciseStars}</div>
                <p className="text-orange-200">Звезд Силы</p>
                <div className="mt-4 w-full bg-gray-700 rounded-full h-3">
                  <div className="bg-orange-500 h-3 rounded-full" style={{width: `${Math.min(userProgress.exerciseStars / 40 * 100, 100)}%`}}></div>
                </div>
                <p className="text-sm text-orange-300 mt-2">До следующего уровня: {Math.max(0, 40 - userProgress.exerciseStars)} звезд</p>
              </div>
            </div>
            <div className="bg-gradient-to-r from-yellow-800 to-orange-800 p-8 rounded-xl">
              <div className="text-center">
                <h3 className="text-2xl font-bold mb-4">🏆 Ваш уровень: {userProgress.level}</h3>
                <div className="text-6xl mb-4">🌟</div>
                <p className="text-yellow-100 mb-6">
                  {userProgress.level === 1 && "Новичок потока - вы только начинаете свое энергетическое путешествие!"}
                  {userProgress.level === 2 && "Практик энергии - вы регулярно практикуете и чувствуете первые результаты!"}
                  {userProgress.level === 3 && "Мастер энергии - ваша энергетическая дисциплина впечатляет!"}
                  {userProgress.level >= 4 && "Проводник света - вы стали примером для других искателей!"}
                </p>
                <div className="text-2xl font-bold text-white">
                  Всего звезд: {userProgress.totalStars}
                </div>
                <div className="mt-4 w-full bg-gray-700 rounded-full h-4">
                  <div className="bg-gradient-to-r from-yellow-400 to-orange-500 h-4 rounded-full" style={{width: `${Math.min(userProgress.totalStars / (userProgress.level * 10) * 100, 100)}%`}}></div>
                </div>
                <p className="text-sm text-yellow-300 mt-2">
                  До уровня {userProgress.level + 1}: {Math.max(0, (userProgress.level + 1) * 10 - userProgress.totalStars)} звезд
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-black bg-opacity-30 rounded-xl p-6">
                <h3 className="text-2xl font-bold mb-4">Недельные достижения</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-purple-800 bg-opacity-50 rounded-lg">
                    <span>Медитации на этой неделе</span>
                    <span className="text-blue-400 font-bold">
                      {completedMeditations.filter(m => {
                        const date = new Date(m.completedAt);
                        const today = new Date();
                        const diffTime = Math.abs(today - date);
                        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                        return diffDays <= 7;
                      }).length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-purple-800 bg-opacity-50 rounded-lg">
                    <span>Голодания на этой неделе</span>
                    <span className="text-green-400 font-bold">
                      {completedMeditations.filter(m => {
                        const date = new Date(m.completedAt);
                        const today = new Date();
                        const diffTime = Math.abs(today - date);
                        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                        return diffDays <= 7 && (m.title.includes('голод') || m.title.includes('Голод') || m.title.includes('Завершено'));
                      }).length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-purple-800 bg-opacity-50 rounded-lg">
                    <span>Зарядки на этой неделе</span>
                    <span className="text-orange-400 font-bold">
                      {completedExercises.filter(e => {
                        const date = new Date(e.completedAt);
                        const today = new Date();
                        const diffTime = Math.abs(today - date);
                        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                        return diffDays <= 7;
                      }).length}
                    </span>
                  </div>
                </div>
              </div>
              <div className="bg-black bg-opacity-30 rounded-xl p-6">
                <h3 className="text-2xl font-bold mb-4">Текущие челленджи</h3>
                <div className="space-y-4">
                  <div className="p-4 bg-blue-800 bg-opacity-50 rounded-lg">
                    <h4 className="font-bold">🌟 Медитационный марафон</h4>
                    <p className="text-sm text-purple-300 mb-2">Практикуйте медитацию 5 дней подряд</p>
                    <div className="flex items-center justify-between">
                      <div className="w-full bg-gray-700 rounded-full h-2 mr-2">
                        <div className="bg-blue-500 h-2 rounded-full" style={{width: '60%'}}></div>
                      </div>
                      <span className="text-sm">3/5</span>
                    </div>
                  </div>
                  <div className="p-4 bg-green-800 bg-opacity-50 rounded-lg">
                    <h4 className="font-bold">🌿 Энергетическая чистка</h4>
                    <p className="text-sm text-purple-300 mb-2">Завершите 3 голодания по 16+ часов</p>
                    <div className="flex items-center justify-between">
                      <div className="w-full bg-gray-700 rounded-full h-2 mr-2">
                        <div className="bg-green-500 h-2 rounded-full" style={{width: '33%'}}></div>
                      </div>
                      <span className="text-sm">1/3</span>
                    </div>
                  </div>
                  <div className="p-4 bg-orange-800 bg-opacity-50 rounded-lg">
                    <h4 className="font-bold">💪 Энергетический импульс</h4>
                    <p className="text-sm text-purple-300 mb-2">Выполните 7 зарядок за неделю</p>
                    <div className="flex items-center justify-between">
                      <div className="w-full bg-gray-700 rounded-full h-2 mr-2">
                        <div className="bg-orange-500 h-2 rounded-full" style={{width: '43%'}}></div>
                      </div>
                      <span className="text-sm">3/7</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeModule === "knowledge" && (
          <div className="space-y-8">
            <div className="text-center">
              <h2 className="text-3xl font-bold mb-2">📚 База знаний</h2>
              <p className="text-purple-200">Глубокие знания о работе с энергией, намерением и сознанием</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gradient-to-br from-purple-800 to-blue-800 p-6 rounded-xl">
                <h3 className="text-2xl font-bold mb-4">Энергетические принципы</h3>
                <div className="space-y-4 text-purple-100">
                  <div>
                    <h4 className="font-bold text-lg mb-2">Что такое энергетический поток?</h4>
                    <p>Энергетический поток — это естественное состояние, когда жизненная сила свободно циркулирует через ваше тело и сознание, принося ясность, радость и изобилие.</p>
                  </div>
                  <div>
                    <h4 className="font-bold text-lg mb-2">Заземление</h4>
                    <p>Подключение к энергии Земли помогает стабилизировать эмоции, снизить тревожность и повысить физическую выносливость.</p>
                  </div>
                  <div>
                    <h4 className="font-bold text-lg mb-2">Энергетическое очищение</h4>
                    <p>Регулярное очищение энергетического поля от негативных влияний позволяет поддерживать высокие вибрации и притягивать позитивные события.</p>
                  </div>
                </div>
              </div>
              <div className="bg-gradient-to-br from-green-800 to-teal-800 p-6 rounded-xl">
                <h3 className="text-2xl font-bold mb-4">Практики голодания</h3>
                <div className="space-y-4 text-green-100">
                  <div>
                    <h4 className="font-bold text-lg mb-2">Почему 16 часов?</h4>
                    <p>16 часов — это минимальный порог для запуска аутофагии, процесса клеточного обновления, который приносит максимальную пользу для здоровья и энергетики.</p>
                  </div>
                  <div>
                    <h4 className="font-bold text-lg mb-2">Подготовка к голоданию</h4>
                    <p>За день до начала голодания рекомендуется перейти на легкую растительную пищу, пить больше воды и снизить физическую активность.</p>
                  </div>
                  <div>
                    <h4 className="font-bold text-lg mb-2">Выход из голодания</h4>
                    <p>Начинайте с легких продуктов: бульонов, смузи, овощей. Постепенно возвращайтесь к обычному рациону в течение 1-2 дней.</p>
                  </div>
                </div>
              </div>
              <div className="bg-gradient-to-br from-orange-800 to-red-800 p-6 rounded-xl">
                <h3 className="text-2xl font-bold mb-4">Движение и энергия</h3>
                <div className="space-y-4 text-orange-100">
                  <div>
                    <h4 className="font-bold text-lg mb-2">Энергетические каналы</h4>
                    <p>Движение помогает раскрыть энергетические каналы (меридианы) в теле, через которые циркулирует жизненная сила.</p>
                  </div>
                  <div>
                    <h4 className="font-bold text-lg mb-2">Утренняя зарядка</h4>
                    <p>Утренняя практика движения устанавливает тонус на весь день, пробуждает тело и подготавливает к медитации.</p>
                  </div>
                  <div>
                    <h4 className="font-bold text-lg mb-2">Вечерняя растяжка</h4>
                    <p>Вечерняя практика помогает снять напряжение, успокоить ум и подготовиться к глубокому сну и восстановлению.</p>
                  </div>
                </div>
              </div>
              <div className="bg-gradient-to-br from-yellow-800 to-orange-800 p-6 rounded-xl">
                <h3 className="text-2xl font-bold mb-4">Медитация и намерение</h3>
                <div className="space-y-4 text-yellow-100">
                  <div>
                    <h4 className="font-bold text-lg mb-2">Сила коллективной медитации</h4>
                    <p>Когда сотни людей медитируют с одним намерением, энергия усиливается экспоненциально, создавая мощное поле, которое влияет на всех участников.</p>
                  </div>
                  <div>
                    <h4 className="font-bold text-lg mb-2">Установка намерения</h4>
                    <p>Четкое формулирование намерения перед медитацией направляет энергию в нужное русло и усиливает эффект практики.</p>
                  </div>
                  <div>
                    <h4 className="font-bold text-lg mb-2">Регулярность vs Интенсивность</h4>
                    <p>Лучше медитировать по 10 минут ежедневно, чем 1 час раз в неделю. Регулярность создает устойчивые изменения в энергетике.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-black bg-opacity-30 rounded-xl p-6">
              <h3 className="text-2xl font-bold mb-4">Энергетический календарь</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-purple-800 bg-opacity-50 p-4 rounded-lg">
                  <h4 className="font-bold mb-2">Полнолуние</h4>
                  <p className="text-purple-200 text-sm">Время максимальной энергии. Идеально для медитаций на изобилие и проявление.</p>
                </div>
                <div className="bg-purple-800 bg-opacity-50 p-4 rounded-lg">
                  <h4 className="font-bold mb-2">Новолуние</h4>
                  <p className="text-purple-200 text-sm">Время очищения и освобождения. Идеально для голодания и медитаций на отпускание.</p>
                </div>
                <div className="bg-purple-800 bg-opacity-50 p-4 rounded-lg">
                  <h4 className="font-bold mb-2">Равноденствие</h4>
                  <p className="text-purple-200 text-sm">Время баланса. Идеально для практик гармонизации и зарядки тела.</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="bg-black bg-opacity-30 mt-12 py-6">
        <div className="container mx-auto px-4 text-center">
          <p className="text-purple-300">Energy Floww — ваш персональный проводник по энергии и намерению</p>
          <p className="text-sm text-purple-400 mt-2">© 2024 Energy Floww. Все права защищены.</p>
        </div>
      </div>
    </div>
  );
};

export default App;