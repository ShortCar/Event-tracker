
import React, { useState, useEffect, useMemo } from 'react';
import { Category, Account, VibeEvent, Recommendation } from './types';
import { discoverEvents, getRecommendations } from './geminiService';
import { Button } from './components/Button';
import { AccountCard } from './components/AccountCard';
import { EventCard } from './components/EventCard';
import { CalendarView } from './components/CalendarView';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'tracker' | 'events' | 'discovery'>('tracker');
  const [eventMode, setEventMode] = useState<'list' | 'calendar'>('calendar');
  const [accounts, setAccounts] = useState<Account[]>(() => {
    const saved = localStorage.getItem('vibe_accounts');
    return saved ? JSON.parse(saved) : [];
  });
  const [events, setEvents] = useState<VibeEvent[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  
  // Form State
  const [newHandle, setNewHandle] = useState('');
  const [newCategory, setNewCategory] = useState<Category>(Category.CAFE);
  const [newTags, setNewTags] = useState('');
  const [newNotes, setNewNotes] = useState('');

  useEffect(() => {
    localStorage.setItem('vibe_accounts', JSON.stringify(accounts));
  }, [accounts]);

  const addAccount = () => {
    if (!newHandle) return;
    const handle = newHandle.startsWith('@') ? newHandle : `@${newHandle}`;
    const account: Account = {
      id: Date.now().toString(),
      handle: handle.toLowerCase(),
      category: newCategory,
      tags: newTags.split(',').map(t => t.trim()).filter(t => t !== ''),
      notes: newNotes,
    };
    setAccounts([account, ...accounts]);
    setNewHandle('');
    setNewTags('');
    setNewNotes('');
  };

  const deleteAccount = (id: string) => {
    setAccounts(prev => prev.filter(a => a.id !== id));
  };

  const handleTrackVibe = (rec: Recommendation) => {
    const handle = rec.handle.startsWith('@') ? rec.handle : `@${rec.handle}`;
    if (accounts.some(a => a.handle.toLowerCase() === handle.toLowerCase())) return;

    const account: Account = {
      id: Date.now().toString(),
      handle: handle.toLowerCase(),
      category: rec.category as Category || Category.OTHER,
      tags: rec.tags,
      notes: rec.reason,
    };
    setAccounts([account, ...accounts]);
  };

  const handleDiscoverEvents = async () => {
    if (accounts.length === 0) return;
    setIsLoading(true);
    const foundEvents = await discoverEvents(accounts);
    setEvents(foundEvents);
    setIsLoading(false);
    setActiveTab('events');
  };

  const handleGetRecs = async (useLocation: boolean = false) => {
    setIsLoading(true);
    let location: { lat: number; lng: number } | undefined;

    if (useLocation) {
      try {
        setIsLocating(true);
        const position = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 });
        });
        location = { lat: position.coords.latitude, lng: position.coords.longitude };
      } catch (err) {
        console.warn("Geolocation failed, falling back to seed accounts.", err);
      } finally {
        setIsLocating(false);
      }
    }

    const seeds = accounts.slice(0, 5).map(a => a.handle);
    const recs = await getRecommendations(seeds, location);
    setRecommendations(recs);
    setIsLoading(false);
    setActiveTab('discovery');
  };

  const categorizedEvents = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const sunday = new Date(today);
    sunday.setDate(today.getDate() + (7 - today.getDay()) % 7);
    sunday.setHours(23, 59, 59, 999);

    const tonight: VibeEvent[] = [];
    const thisWeekend: VibeEvent[] = [];
    const later: VibeEvent[] = [];

    events.forEach(event => {
      const eventDate = new Date(event.date);
      const dateStr = event.date.toLowerCase();
      const isTonight = dateStr.includes('tonight') || dateStr.includes(today.toISOString().split('T')[0]);
      
      if (isTonight || (eventDate >= today && eventDate < tomorrow)) {
        tonight.push(event);
      } else if (eventDate >= today && eventDate <= sunday) {
        thisWeekend.push(event);
      } else {
        later.push(event);
      }
    });

    return { tonight, thisWeekend, later };
  }, [events]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 relative text-[#2b3a67]">
      <div className="fixed top-10 left-10 text-[#fdfcf0]/20 text-4xl hidden lg:block">★</div>
      <div className="fixed bottom-10 right-10 text-[#fdfcf0]/20 text-4xl hidden lg:block">★</div>

      <header className="mb-16 text-center space-y-4">
        <h1 className="text-6xl md:text-8xl font-retro text-[#fdfcf0] drop-shadow-[0_8px_0px_#2b3a67] tracking-tighter uppercase mb-4">
          Vibe Tracker
        </h1>
        <div className="flex flex-col items-center">
          <p className="text-[#fdfcf0] font-black uppercase tracking-[0.3em] text-sm md:text-lg mb-8 bg-[#2b3a67] px-6 py-1 inline-block rounded-full">
            Hoedown of Happenings
          </p>
          
          <nav className="flex bg-[#2b3a67] p-2 rounded-full border-4 border-[#fdfcf0] shadow-[8px_8px_0px_rgba(0,0,0,0.1)]">
            {(['tracker', 'events', 'discovery'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 md:px-10 py-2.5 rounded-full text-sm font-bungee transition-all ${
                  activeTab === tab 
                    ? 'bg-[#fdfcf0] text-[#8e9af5] scale-105' 
                    : 'text-[#fdfcf0]/60 hover:text-[#fdfcf0]'
                }`}
              >
                {tab === 'discovery' ? 'Expanded Radar' : tab}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main>
        {activeTab === 'tracker' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4">
              <div className="bg-[#fdfcf0] border-4 border-[#2b3a67] rounded-3xl p-8 shadow-[12px_12px_0px_#2b3a67]">
                <h2 className="text-3xl font-retro text-[#8e9af5] mb-8 uppercase leading-none">Add to Roundup</h2>
                <div className="space-y-6">
                  <div>
                    <label className="text-[10px] font-black text-[#2b3a67] uppercase tracking-[0.2em] mb-2 block">The Handle</label>
                    <input 
                      type="text" value={newHandle} onChange={(e) => setNewHandle(e.target.value)}
                      placeholder="@vibe_owner"
                      className="w-full bg-white border-2 border-[#2b3a67] rounded-xl px-4 py-3 text-sm outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-[#2b3a67] uppercase tracking-[0.2em] mb-2 block">The Vibe</label>
                    <select 
                      value={newCategory} onChange={(e) => setNewCategory(e.target.value as Category)}
                      className="w-full bg-white border-2 border-[#2b3a67] rounded-xl px-4 py-3 text-sm outline-none"
                    >
                      {Object.values(Category).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-[#2b3a67] uppercase tracking-[0.2em] mb-2 block">Vibe Tags</label>
                    <input 
                      type="text" value={newTags} onChange={(e) => setNewTags(e.target.value)}
                      placeholder="minimal, disco, neon"
                      className="w-full bg-white border-2 border-[#2b3a67] rounded-xl px-4 py-3 text-sm outline-none"
                    />
                  </div>
                  <Button onClick={addAccount} size="lg" className="w-full">Mount Up!</Button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-8">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-4xl font-retro text-[#fdfcf0] uppercase drop-shadow-[0_4px_0px_#2b3a67]">The Posse</h2>
                <div className="flex gap-4">
                  <Button variant="secondary" size="sm" onClick={handleDiscoverEvents} loading={isLoading}>
                    Get My Events
                  </Button>
                </div>
              </div>

              {accounts.length === 0 ? (
                <div className="bg-[#fdfcf0]/10 border-4 border-dashed border-[#fdfcf0]/40 rounded-3xl p-20 text-center">
                  <p className="text-[#fdfcf0] font-black text-2xl uppercase opacity-40">No vibes in the corral yet...</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {accounts.map(acc => <AccountCard key={acc.id} account={acc} onDelete={deleteAccount} />)}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'events' && (
          <div className="max-w-6xl mx-auto space-y-12">
             <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <h2 className="text-5xl font-retro text-[#fdfcf0] uppercase drop-shadow-[0_6px_0px_#2b3a67]">Hoedown Feed</h2>
              <div className="flex items-center gap-4">
                <div className="flex bg-[#2b3a67] p-1.5 rounded-full border-2 border-[#fdfcf0]">
                  <button onClick={() => setEventMode('calendar')} className={`px-6 py-2 rounded-full text-xs font-bungee transition-all ${eventMode === 'calendar' ? 'bg-[#fdfcf0] text-[#8e9af5]' : 'text-[#fdfcf0]/50'}`}>Calendar View</button>
                  <button onClick={() => setEventMode('list')} className={`px-6 py-2 rounded-full text-xs font-bungee transition-all ${eventMode === 'list' ? 'bg-[#fdfcf0] text-[#8e9af5]' : 'text-[#fdfcf0]/50'}`}>Live Showbill</button>
                </div>
              </div>
            </div>

            {isLoading && (
              <div className="text-center py-20 bg-[#2b3a67]/10 rounded-3xl border-4 border-dashed border-[#fdfcf0]/20 animate-pulse">
                <div className="inline-block relative mb-8">
                   <div className="w-32 h-32 border-[12px] border-dashed border-[#fdfcf0] rounded-full animate-spin-slow"></div>
                   <div className="absolute inset-0 flex items-center justify-center">
                      <i className="fas fa-satellite-dish text-[#fdfcf0] text-4xl"></i>
                   </div>
                </div>
                <h3 className="font-retro text-[#fdfcf0] text-3xl uppercase">Scanning the Frontier...</h3>
                <p className="font-bungee text-[#fdfcf0]/60 text-xs mt-2 tracking-[0.3em]">Checking Link-in-Bios & IG Stories</p>
              </div>
            )}

            {!isLoading && (
              eventMode === 'calendar' ? (
                <CalendarView events={events} />
              ) : (
                <div className="space-y-12">
                  {categorizedEvents.tonight.length > 0 && (
                    <section>
                      <h3 className="text-3xl font-retro text-[#fdfcf0] mb-6 flex items-center gap-4">
                        <span className="bg-[#2b3a67] px-4 py-1 rounded-full text-lg">TONIGHT'S SHOWBILL</span>
                        <div className="flex-grow h-1 border-b-4 border-dashed border-[#fdfcf0]/20"></div>
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {categorizedEvents.tonight.map(ev => <EventCard key={ev.id} event={ev} />)}
                      </div>
                    </section>
                  )}

                  {categorizedEvents.thisWeekend.length > 0 && (
                    <section>
                      <h3 className="text-3xl font-retro text-[#fdfcf0] mb-6 flex items-center gap-4">
                        <span className="bg-[#2b3a67] px-4 py-1 rounded-full text-lg">WEEKEND ROUNDUP</span>
                        <div className="flex-grow h-1 border-b-4 border-dashed border-[#fdfcf0]/20"></div>
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {categorizedEvents.thisWeekend.map(ev => <EventCard key={ev.id} event={ev} />)}
                      </div>
                    </section>
                  )}

                  <section>
                    <h3 className="text-3xl font-retro text-[#fdfcf0] mb-6 flex items-center gap-4">
                      <span className="bg-[#2b3a67] px-4 py-1 rounded-full text-lg">THE FULL HORIZON</span>
                      <div className="flex-grow h-1 border-b-4 border-dashed border-[#fdfcf0]/20"></div>
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {categorizedEvents.later.length > 0 ? (
                        categorizedEvents.later.map(ev => <EventCard key={ev.id} event={ev} />)
                      ) : (
                        events.length === 0 && (
                          <div className="col-span-full text-center py-20 bg-[#fdfcf0]/5 rounded-3xl border-4 border-dashed border-[#fdfcf0]/20">
                            <p className="font-bungee text-[#fdfcf0] text-2xl uppercase opacity-40">The trail is quiet... Go track some vibes!</p>
                          </div>
                        )
                      )}
                    </div>
                  </section>
                </div>
              )
            )}
          </div>
        )}

        {activeTab === 'discovery' && (
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-6xl font-retro text-[#fdfcf0] uppercase drop-shadow-[0_6px_0px_#2b3a67] mb-8 tracking-tighter">Expanded Radar</h2>
              
              <div className="flex flex-col md:flex-row items-center justify-center gap-6 mb-12">
                <Button variant="secondary" onClick={() => handleGetRecs(false)} loading={isLoading && !isLocating} size="lg" className="w-full md:w-auto">
                  Find Based on Posse
                </Button>
                <div className="text-[#fdfcf0] font-retro text-xl uppercase opacity-50">OR</div>
                <Button variant="primary" onClick={() => handleGetRecs(true)} loading={isLocating || (isLoading && isLocating)} size="lg" className="w-full md:w-auto !bg-[#fdfcf0] !text-[#8e9af5]">
                  <i className="fas fa-location-crosshairs mr-2"></i> Scan Nearby My City
                </Button>
              </div>
            </div>

            {isLoading ? (
               <div className="flex flex-col items-center justify-center py-20">
                  <div className="relative">
                    <div className="w-48 h-48 border-[16px] border-[#2b3a67] rounded-full border-t-[#fdfcf0] animate-spin"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-32 h-32 border-4 border-dashed border-[#fdfcf0]/40 rounded-full animate-ping"></div>
                    </div>
                  </div>
                  <h3 className="font-retro text-[#fdfcf0] text-3xl mt-12 animate-pulse uppercase">Syncing City Pulse...</h3>
                  <p className="font-bungee text-[#fdfcf0]/60 mt-4 tracking-widest text-xs">DISCOVERING HIDDEN GEMS & LINK-IN-BIOS</p>
               </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {recommendations.length === 0 ? (
                  <div className="col-span-full text-center py-20 bg-[#fdfcf0]/5 rounded-3xl border-4 border-dashed border-[#fdfcf0]/20">
                    <p className="font-bungee text-[#fdfcf0] text-2xl uppercase opacity-40">Radar is clear. Initiate a scan!</p>
                  </div>
                ) : (
                  recommendations.map((rec, i) => {
                    const tracked = accounts.some(a => a.handle.toLowerCase() === (rec.handle.startsWith('@') ? rec.handle.toLowerCase() : `@${rec.handle.toLowerCase()}`));
                    return (
                      <div key={i} className={`bg-[#fdfcf0] border-2 border-[#2b3a67] rounded-2xl p-6 shadow-[8px_8px_0px_#2b3a67] relative transition-transform hover:-translate-y-2 ${tracked ? 'opacity-50' : ''}`}>
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h4 className="text-[#8e9af5] font-retro text-xl leading-none">{rec.handle}</h4>
                            <span className="text-[10px] font-black text-[#2b3a67] uppercase tracking-widest">{rec.city}</span>
                          </div>
                        </div>
                        <div className="bg-[#2b3a67]/5 p-4 rounded-xl mb-4 italic text-sm text-[#2b3a67]">"{rec.reason}"</div>
                        <Button variant={tracked ? 'outline' : 'primary'} size="sm" className="w-full" disabled={tracked} onClick={() => handleTrackVibe(rec)}>
                          {tracked ? 'Tracked' : 'Track This Vibe'}
                        </Button>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="mt-32 pb-12 text-center">
        <div className="flex justify-center gap-8 mb-6 text-[#fdfcf0]">
          <i className="fab fa-instagram text-3xl hover:scale-125 transition-transform cursor-pointer"></i>
          <i className="fas fa-hat-cowboy text-3xl hover:scale-125 transition-transform cursor-pointer"></i>
        </div>
        <p className="font-bungee text-[#2b3a67] uppercase tracking-[0.4em] text-xs">Roundin' up the best vibes for a hoedown of ha-has</p>
      </footer>
      
      <style>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 8s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default App;
