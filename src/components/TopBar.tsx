import { useTheme } from 'next-themes';
import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SearchBar, SearchDialog } from '@/components/SearchDialog';
import { FilterBar } from '@/components/FilterBar';
import { useStore } from '@/store/useStore';

export function TopBar() {
  const { theme, setTheme } = useTheme();
  const { questions, revisionMode } = useStore();
  const solved = questions.filter(q => q.isSolved).length;

  return (
    <>
      <SearchDialog />
      <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="flex items-center gap-4 px-6 py-3">
          <div className="flex-1 max-w-md">
            <SearchBar />
          </div>

          <FilterBar />

          <div className="flex items-center gap-2 ml-auto">
            {revisionMode && (
              <span className="text-[10px] font-semibold uppercase tracking-wider text-primary bg-primary/10 px-2 py-1 rounded-full">
                Revision Mode
              </span>
            )}
            <span className="text-xs text-muted-foreground hidden md:block">
              {solved}/{questions.length} solved
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </header>
    </>
  );
}
