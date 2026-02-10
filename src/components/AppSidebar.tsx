import { useStore } from '@/store/useStore';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Flame, ChevronLeft, ChevronRight, Plus, Download, Upload,
  BookOpen, RotateCcw, Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { useState, useRef } from 'react';
import { cn } from '@/lib/utils';

export function AppSidebar() {
  const {
    topics, subtopics, questions, sidebarCollapsed, toggleSidebar,
    addTopic, getTopicProgress, exportData, importData,
    revisionMode, toggleRevisionMode, expandedTopics, toggleTopicExpanded,
  } = useStore();
  const [addingTopic, setAddingTopic] = useState(false);
  const [newTopicName, setNewTopicName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const totalQuestions = questions.length;
  const solvedQuestions = questions.filter(q => q.isSolved).length;
  const overallProgress = totalQuestions > 0 ? (solvedQuestions / totalQuestions) * 100 : 0;

  const handleAddTopic = () => {
    if (newTopicName.trim()) {
      addTopic(newTopicName.trim());
      setNewTopicName('');
      setAddingTopic(false);
    }
  };

  const handleExport = () => {
    const data = exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'smartsheet-progress.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === 'string') {
        importData(ev.target.result);
      }
    };
    reader.readAsText(file);
  };

  return (
    <motion.aside
      animate={{ width: sidebarCollapsed ? 56 : 280 }}
      transition={{ duration: 0.2, ease: 'easeInOut' }}
      className="h-screen border-r border-border bg-sidebar flex flex-col shrink-0 overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-sidebar-border min-h-[56px]">
        {!sidebarCollapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2"
          >
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Flame className="w-4 h-4 text-primary" />
            </div>
            <span className="font-semibold text-sm tracking-tight">SmartSheet</span>
          </motion.div>
        )}
        {sidebarCollapsed && (
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center mx-auto">
            <Flame className="w-4 h-4 text-primary" />
          </div>
        )}
        {!sidebarCollapsed && (
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={toggleSidebar}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
        )}
      </div>

      {sidebarCollapsed ? (
        <div className="flex flex-col items-center py-3 gap-2">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={toggleSidebar}>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      ) : (
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Overall Progress */}
          <div className="p-4 border-b border-sidebar-border">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Overall Progress</span>
              <span className="text-xs font-mono font-semibold text-primary">{Math.round(overallProgress)}%</span>
            </div>
            <Progress value={overallProgress} className="h-1.5" />
            <p className="text-xs text-muted-foreground mt-1.5">
              {solvedQuestions} / {totalQuestions} solved
            </p>
          </div>

          {/* Revision Mode Toggle */}
          <div className="px-4 py-3 border-b border-sidebar-border">
            <Button
              variant={revisionMode ? "default" : "ghost"}
              size="sm"
              className={cn("w-full justify-start gap-2 text-xs", revisionMode && "glow-primary")}
              onClick={toggleRevisionMode}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Revision Mode
              {revisionMode && <Sparkles className="w-3 h-3 ml-auto" />}
            </Button>
          </div>

          {/* Topics List */}
          <div className="flex-1 overflow-y-auto scrollbar-thin">
            <div className="px-3 py-2 flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Topics</span>
              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setAddingTopic(true)}>
                <Plus className="w-3.5 h-3.5" />
              </Button>
            </div>

            <AnimatePresence>
              {addingTopic && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="px-3 mb-1 overflow-hidden"
                >
                  <Input
                    value={newTopicName}
                    onChange={(e) => setNewTopicName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddTopic();
                      if (e.key === 'Escape') setAddingTopic(false);
                    }}
                    placeholder="Topic name..."
                    className="h-8 text-xs"
                    autoFocus
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <nav className="px-2 space-y-0.5 pb-3">
              {topics.sort((a, b) => a.order - b.order).map((topic) => {
                const progress = getTopicProgress(topic.id);
                const pct = progress.total > 0 ? (progress.solved / progress.total) * 100 : 0;
                const isExpanded = expandedTopics.includes(topic.id);

                return (
                  <button
                    key={topic.id}
                    onClick={() => toggleTopicExpanded(topic.id)}
                    className={cn(
                      "w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-sm transition-colors",
                      "hover:bg-sidebar-accent text-sidebar-foreground",
                      isExpanded && "bg-sidebar-accent"
                    )}
                  >
                    <BookOpen className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                    <span className="flex-1 text-left text-xs font-medium truncate">{topic.name}</span>
                    <span className="text-[10px] font-mono text-muted-foreground">
                      {progress.solved}/{progress.total}
                    </span>
                    <div className="w-8 h-1 bg-secondary rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Footer Actions */}
          <div className="p-3 border-t border-sidebar-border space-y-1">
            <Button variant="ghost" size="sm" className="w-full justify-start gap-2 text-xs" onClick={handleExport}>
              <Download className="w-3.5 h-3.5" />
              Export Progress
            </Button>
            <Button variant="ghost" size="sm" className="w-full justify-start gap-2 text-xs" onClick={() => fileInputRef.current?.click()}>
              <Upload className="w-3.5 h-3.5" />
              Import Data
            </Button>
            <input ref={fileInputRef} type="file" accept=".json" className="hidden" onChange={handleImport} />
          </div>
        </div>
      )}
    </motion.aside>
  );
}
