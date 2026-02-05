
import React from 'react';
import { Account } from '../types';
import { Button } from './Button';

interface AccountCardProps {
  account: Account;
  onDelete: (id: string) => void;
}

export const AccountCard: React.FC<AccountCardProps> = ({ account, onDelete }) => {
  return (
    <div className="bg-[#fdfcf0] border-2 border-[#2b3a67] rounded-lg p-4 relative group shadow-[6px_6px_0px_rgba(43,58,103,0.3)] hover:shadow-[8px_8px_0px_rgba(43,58,103,0.4)] transition-all">
      <div className="flex justify-between items-start mb-2">
        <div>
          <a 
            href={`https://instagram.com/${account.handle.replace('@', '')}`} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-xl font-retro text-[#8e9af5] hover:text-[#7a88e0] transition-colors leading-tight"
          >
            {account.handle}
          </a>
          <div className="flex items-center gap-2 mt-1">
             <span className="text-[10px] font-black uppercase tracking-widest bg-[#2b3a67] text-[#fdfcf0] px-2 py-0.5 rounded">
              {account.category.split(' ')[0]}
            </span>
          </div>
        </div>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => onDelete(account.id)}
          className="text-[#2b3a67]/30 hover:text-rose-500 !p-1"
        >
          <i className="fas fa-times text-lg"></i>
        </Button>
      </div>

      <div className="flex flex-wrap gap-1 mb-3">
        {account.tags.map((tag, i) => (
          <span key={i} className="text-[9px] font-bold text-[#8e9af5] italic">
            #{tag}
          </span>
        ))}
      </div>

      {account.notes && (
        <div className="border-t border-[#2b3a67]/10 pt-2 mt-2">
          <p className="text-xs text-[#2b3a67]/70 font-medium">
            {account.notes}
          </p>
        </div>
      )}
    </div>
  );
};
