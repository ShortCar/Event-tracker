
import React from 'react';
import { VibeEvent } from '../types';

interface EventCardProps {
  event: VibeEvent;
}

export const EventCard: React.FC<EventCardProps> = ({ event }) => {
  return (
    <div className="bg-[#fdfcf0] border-2 border-[#2b3a67] rounded-xl overflow-hidden shadow-[6px_6px_0px_#2b3a67] hover:shadow-[10px_10px_0px_#2b3a67] transition-all group">
      <div className="bg-[#2b3a67] p-2 flex justify-between items-center">
        <span className="text-[10px] font-bungee text-[#fdfcf0] tracking-widest uppercase">
          {event.handle}
        </span>
        {event.isSmallScale && (
          <div className="flex gap-1">
            <i className="fas fa-sparkles text-[#fdfcf0] text-[8px]"></i>
            <span className="text-[8px] font-black text-[#fdfcf0] uppercase tracking-tighter">Niche Circle</span>
          </div>
        )}
      </div>
      
      <div className="p-5">
        <h3 className="text-2xl font-retro text-[#8e9af5] leading-none mb-3 uppercase group-hover:tracking-wider transition-all">
          {event.title}
        </h3>
        
        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-3 text-[#2b3a67] font-bold text-[11px] uppercase tracking-wider">
            <i className="fas fa-calendar-star text-[#8e9af5] w-4"></i>
            {event.date}
          </div>
          <div className="flex items-center gap-3 text-[#2b3a67] font-bold text-[11px] uppercase tracking-wider">
            <i className="fas fa-map-pin text-[#8e9af5] w-4"></i>
            {event.location}
          </div>
          <div className="flex items-center gap-3 text-[#2b3a67] font-bold text-[11px] uppercase tracking-wider">
            <i className="fas fa-wind text-[#8e9af5] w-4"></i>
            Vibe: {event.vibe}
          </div>
        </div>

        <div className="bg-[#2b3a67]/5 border-2 border-dashed border-[#2b3a67]/10 p-4 rounded-lg mb-4">
          <p className="text-xs text-[#2b3a67]/80 leading-relaxed italic">
            {event.description}
          </p>
        </div>

        {event.sourceUrl && (
          <a 
            href={event.sourceUrl} 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full py-2 bg-[#8e9af5] text-[#fdfcf0] font-bungee text-[10px] rounded-full hover:bg-[#2b3a67] transition-colors shadow-[3px_3px_0px_#2b3a67] active:shadow-none active:translate-y-1"
          >
            SADDLE UP (DETAILS) <i className="fas fa-external-link-alt text-[8px]"></i>
          </a>
        )}
      </div>
    </div>
  );
};
