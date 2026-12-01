import React, { useState } from 'react';
import { MessageSquare, Plus, Send, Users } from 'lucide-react';

interface CommentPin {
  id: string;
  author: string;
  text: string;
  createdAt: number;
}

export const CollaborationPanel: React.FC = () => {
  const [comments, setComments] = useState<CommentPin[]>([
    { id: 'c1', author: 'Alex M.', text: 'Ensure mobile responsive padding matches design spec.', createdAt: Date.now() - 3600000 },
    { id: 'c2', author: 'Sarah K.', text: 'Hero typography looks fantastic with Plus Jakarta Sans!', createdAt: Date.now() - 1800000 },
  ]);
  const [draft, setDraft] = useState('');

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    setComments((prev) => [
      ...prev,
      { id: `c_${Date.now()}`, author: 'You (Studio Editor)', text: draft.trim(), createdAt: Date.now() },
    ]);
    setDraft('');
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--studio-surface)]" data-testid="collaboration-panel">
      <div className="px-4 py-3 border-b border-[var(--studio-border)] flex items-center justify-between shrink-0">
        <div className="min-w-0">
          <h2 className="studio-section-header">Live Collaboration</h2>
          <p className="text-[12px] text-[var(--studio-muted)] truncate mt-0.5">
            Team presence &amp; canvas annotations
          </p>
        </div>
        <Users className="w-4 h-4 text-emerald-500 shrink-0" strokeWidth={1.5} />
      </div>

      <div className="p-3 border-b border-[var(--studio-border)] bg-[var(--studio-elevated)] flex items-center justify-between shrink-0 text-xs">
        <span className="flex items-center gap-2 font-medium text-[var(--studio-text)]">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          2 Active Collaborators
        </span>
        <span className="font-mono text-[var(--studio-muted)]">Room: framecraft-live</span>
      </div>

      <div className="flex-1 overflow-y-auto builder-scroll p-3.5 space-y-3">
        {comments.map((c) => (
          <div key={c.id} className="p-2.5 rounded-lg border border-[var(--studio-border)] bg-[var(--studio-elevated)] space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-[var(--studio-text-strong)]">{c.author}</span>
              <span className="text-[var(--studio-muted-soft)]">
                {new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            <p className="text-[12px] text-[var(--studio-text)] leading-relaxed">{c.text}</p>
          </div>
        ))}
      </div>

      <form onSubmit={handleAddComment} className="p-3 border-t border-[var(--studio-border)] bg-[var(--studio-surface)] flex items-center gap-2 shrink-0">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Leave a canvas comment..."
          className="flex-1 h-8 px-2.5 rounded-lg bg-[var(--studio-input)] border border-[var(--studio-border)] text-[12px] text-[var(--studio-text)] focus:outline-none focus:border-indigo-500"
        />
        <button
          type="submit"
          className="h-8 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11.5px] font-medium flex items-center gap-1 cursor-pointer"
        >
          <Send className="w-3 h-3" />
          Send
        </button>
      </form>
    </div>
  );
};
