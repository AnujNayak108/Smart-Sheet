import { useEffect, useState, useCallback } from 'react';
import { useStore } from '@/store/useStore';
import { Search, X } from 'lucide-react';
import {
  CommandDialog, CommandInput, CommandList, CommandEmpty,
  CommandGroup, CommandItem,
} from '@/components/ui/command';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export function SearchDialog() {
  const [open, setOpen] = useState(false);
  const { questions, subtopics, topics, setSearchQuery, toggleTopicExpanded, expandedTopics } = useStore();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen(prev => !prev);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  const handleSelect = useCallback((questionId: string) => {
    const q = questions.find(q => q.id === questionId);
    if (!q) return;
    const sub = subtopics.find(s => s.id === q.subtopicId);
    if (sub && !expandedTopics.includes(sub.topicId)) {
      toggleTopicExpanded(sub.topicId);
    }
    setSearchQuery(q.title);
    setOpen(false);
    // Clear search after a moment so user can see the result
    setTimeout(() => setSearchQuery(''), 3000);
  }, [questions, subtopics, expandedTopics, toggleTopicExpanded, setSearchQuery]);

  const getSubtopicName = (subtopicId: string) => subtopics.find(s => s.id === subtopicId)?.name || '';
  const getTopicName = (subtopicId: string) => {
    const sub = subtopics.find(s => s.id === subtopicId);
    return sub ? topics.find(t => t.id === sub.topicId)?.name || '' : '';
  };

  const difficultyClass = (d: string) =>
    d === 'Easy' ? 'difficulty-easy' : d === 'Medium' ? 'difficulty-medium' : 'difficulty-hard';

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Search questions, topics, subtopics..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Questions">
          {questions.slice(0, 20).map((q) => (
            <CommandItem
              key={q.id}
              value={`${q.title} ${getSubtopicName(q.subtopicId)} ${getTopicName(q.subtopicId)}`}
              onSelect={() => handleSelect(q.id)}
              className="flex items-center gap-2"
            >
              <span className="flex-1 text-sm">{q.title}</span>
              <Badge variant="outline" className={cn("text-[10px]", difficultyClass(q.difficulty))}>
                {q.difficulty}
              </Badge>
              <span className="text-[10px] text-muted-foreground">{getTopicName(q.subtopicId)}</span>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}

export function SearchBar() {
  const { searchQuery, setSearchQuery } = useStore();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen(true);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
      <input
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder="Search... ⌘K"
        className="w-full h-9 pl-9 pr-8 rounded-lg bg-secondary/50 border border-border/50 text-sm placeholder:text-muted-foreground/60 outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all"
      />
      {searchQuery && (
        <button
          onClick={() => setSearchQuery('')}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
