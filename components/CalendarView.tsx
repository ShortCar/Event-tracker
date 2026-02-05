
import React, { useState } from 'react';
import { VibeEvent } from '../types';

interface CalendarViewProps {
  events: VibeEvent[];
}

export const CalendarView: React.FC<CalendarViewProps> = ({ events }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDayEvents, setSelectedDayEvents] = useState<VibeEvent[]>([]);

  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const totalDays = daysInMonth(year, month);
  const startOffset = firstDayOfMonth(year, month);

  const monthNames = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const getEventsForDay = (day: number) => {
    const dayStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return events.filter(e => {
      return e.date.includes(dayStr) || 
             e.date.includes(`${monthNames[month]} ${day}`) ||
             e.date.includes(`${monthNames[month].slice(0, 3)} ${day}`);
    });
  };

  const days = [];
  for (let i = 0; i < startOffset; i++) {
    days.push(<div key={`empty-${i}`} className="h-20 md:h-28 bg-[#2b3a67]/5 border border-[#fdfcf0]/20"></div>);
  }

  for (let d = 1; d <= totalDays; d++) {
    const dayEvents = getEventsForDay(d);
    const isToday = d === new Date().getDate() && month === new Date().getMonth();

    days.push(
      <div 
        key={d} 
        onClick={() => setSelectedDayEvents(dayEvents)}
        className={`h-20 md:h-28 border border-[#fdfcf0]/20 p-2 transition-all cursor-pointer relative group ${
          dayEvents.length > 0 ? 'bg-[#fdfcf0]/90 hover:bg-white' : 'bg-transparent hover:bg-[#fdfcf0]/10'
        }`}
      >
        <span className={`text-xs font-black ${isToday ? 'text-white bg-[#2b3a67] px-1.5 py-0.5 rounded' : (dayEvents.length > 0 ? 'text-[#8e9af5]' : 'text-[#fdfcf0]/40')}`}>
          {d}
        </span>
        
        <div className="mt-1 space-y-1">
          {dayEvents.slice(0, 2).map((e, idx) => (
            <div key={idx} className="text-[9px] font-black uppercase text-[#2b3a67] truncate leading-tight">
              {e.title}
            </div>
          ))}
        </div>

        {dayEvents.length > 0 && (
          <div className="absolute bottom-2 right-2 text-[#2b3a67]">
            <i className="fas fa-sparkles text-[10px] animate-pulse"></i>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="poster-frame bg-[#8e9af5] relative p-1">
      <div className="bg-[#8e9af5] border-2 border-[#fdfcf0] rounded-sm overflow-hidden shadow-2xl">
        <div className="p-4 md:p-8 flex items-center justify-between text-[#fdfcf0]">
          <h3 className="text-3xl md:text-5xl font-retro uppercase tracking-tighter">
            {monthNames[month]}
          </h3>
          <div className="flex gap-4">
            <button onClick={() => setCurrentDate(new Date(year, month - 1))} className="hover:scale-125 transition-transform"><i className="fas fa-arrow-left"></i></button>
            <button onClick={() => setCurrentDate(new Date(year, month + 1))} className="hover:scale-125 transition-transform"><i className="fas fa-arrow-right"></i></button>
          </div>
        </div>

        <div className="grid grid-cols-7 text-center bg-[#fdfcf0] text-[#8e9af5] py-2 border-y-2 border-[#fdfcf0]">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
            <div key={d} className="text-[10px] font-black uppercase tracking-[0.2em]">{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 bg-[#2b3a67]/10">
          {days}
        </div>

        {selectedDayEvents.length > 0 && (
          <div className="p-6 bg-[#fdfcf0] border-t-4 border-[#2b3a67] animate-in fade-in slide-in-from-bottom-4">
            <h4 className="font-retro text-[#8e9af5] text-2xl mb-4 uppercase">Roundup of Events</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {selectedDayEvents.map(e => (
                <div key={e.id} className="border-2 border-dashed border-[#8e9af5] p-4 rounded-xl">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-[#2b3a67] font-black uppercase text-sm">{e.title}</span>
                    <span className="text-[10px] text-[#8e9af5] font-bold">{e.handle}</span>
                  </div>
                  <p className="text-xs text-[#2b3a67]/70 leading-relaxed mb-3">{e.description}</p>
                  <div className="flex justify-between items-center pt-2 border-t border-[#8e9af5]/20">
                    <span className="text-[10px] font-black uppercase tracking-widest bg-[#8e9af5] text-white px-2 py-0.5 rounded-full">{e.location}</span>
                    {e.sourceUrl && <a href={e.sourceUrl} target="_blank" rel="noreferrer" className="text-[10px] font-black text-[#2b3a67] underline">LINK IN BIO</a>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
