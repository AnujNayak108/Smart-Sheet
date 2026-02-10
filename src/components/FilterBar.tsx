import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const filters = [
  { key: 'all', label: 'All' },
  { key: 'easy', label: 'Easy' },
  { key: 'medium', label: 'Medium' },
  { key: 'hard', label: 'Hard' },
  { key: 'solved', label: 'Solved' },
  { key: 'unsolved', label: 'Unsolved' },
  { key: 'starred', label: 'Starred' },
];

export function FilterBar() {
  const { activeFilter, setActiveFilter } = useStore();

  return (
    <div className="flex items-center gap-1 flex-wrap">
      {filters.map((f) => (
        <Button
          key={f.key}
          variant={activeFilter === f.key ? 'default' : 'ghost'}
          size="sm"
          className={cn(
            "h-7 text-xs px-3 rounded-full",
            activeFilter === f.key && "glow-primary"
          )}
          onClick={() => setActiveFilter(f.key)}
        >
          {f.label}
        </Button>
      ))}
    </div>
  );
}
