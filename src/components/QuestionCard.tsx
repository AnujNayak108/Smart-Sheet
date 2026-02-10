import { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { motion } from 'framer-motion';
import {
  GripVertical, Star, ExternalLink, PlayCircle, StickyNote,
  Trash2, Edit2, Check
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog';
import { useStore } from '@/store/useStore';
import { cn } from '@/lib/utils';
import type { Question } from '@/data/initialData';

interface QuestionCardProps {
  question: Question;
}

export function QuestionCard({ question }: QuestionCardProps) {
  const { toggleSolved, toggleStarred, updateNotes, deleteQuestion, updateQuestion } = useStore();
  const [notesOpen, setNotesOpen] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleValue, setTitleValue] = useState(question.title);
  const [notesValue, setNotesValue] = useState(question.notes);

  const {
    attributes, listeners, setNodeRef, transform, transition, isDragging,
  } = useSortable({ id: question.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const difficultyClass = question.difficulty === 'Easy' ? 'difficulty-easy'
    : question.difficulty === 'Medium' ? 'difficulty-medium' : 'difficulty-hard';

  const handleSaveTitle = () => {
    if (titleValue.trim()) {
      updateQuestion(question.id, { title: titleValue.trim() });
    }
    setEditingTitle(false);
  };

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: isDragging ? 0.5 : 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className={cn(
        "group flex items-center gap-3 px-3 py-2.5 rounded-lg border border-border/50 bg-card/40",
        "hover:bg-card/80 hover:border-border transition-all duration-150",
        question.isSolved && "opacity-60",
        isDragging && "shadow-lg z-50"
      )}
    >
      {/* Drag Handle */}
      <button
        {...attributes}
        {...listeners}
        className="touch-none text-muted-foreground/40 hover:text-muted-foreground transition-colors cursor-grab active:cursor-grabbing"
      >
        <GripVertical className="w-4 h-4" />
      </button>

      {/* Solved Checkbox */}
      <Checkbox
        checked={question.isSolved}
        onCheckedChange={() => toggleSolved(question.id)}
        className="data-[state=checked]:bg-easy data-[state=checked]:border-easy"
      />

      {/* Title */}
      <div className="flex-1 min-w-0">
        {editingTitle ? (
          <div className="flex items-center gap-1">
            <input
              value={titleValue}
              onChange={(e) => setTitleValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveTitle();
                if (e.key === 'Escape') { setEditingTitle(false); setTitleValue(question.title); }
              }}
              className="flex-1 bg-transparent border-b border-primary text-sm font-medium outline-none"
              autoFocus
            />
            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={handleSaveTitle}>
              <Check className="w-3 h-3" />
            </Button>
          </div>
        ) : (
          <p className={cn(
            "text-sm font-medium truncate",
            question.isSolved && "line-through text-muted-foreground"
          )}>
            {question.title}
          </p>
        )}
      </div>

      {/* Difficulty Badge */}
      <Badge variant="outline" className={cn("text-[10px] font-semibold px-2 py-0.5 border", difficultyClass)}>
        {question.difficulty}
      </Badge>

      {/* Platform */}
      <span className="text-[10px] font-mono text-muted-foreground hidden sm:block">
        {question.platform}
      </span>

      {/* Actions */}
      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
        {question.problemUrl && (
          <Button variant="ghost" size="icon" className="h-7 w-7" asChild>
            <a href={question.problemUrl} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </Button>
        )}

        {question.resourceUrl && (
          <Button variant="ghost" size="icon" className="h-7 w-7" asChild>
            <a href={question.resourceUrl} target="_blank" rel="noopener noreferrer">
              <PlayCircle className="w-3.5 h-3.5" />
            </a>
          </Button>
        )}

        <Button
          variant="ghost" size="icon" className="h-7 w-7"
          onClick={() => toggleStarred(question.id)}
        >
          <Star className={cn(
            "w-3.5 h-3.5",
            question.isStarred ? "fill-primary text-primary" : "text-muted-foreground"
          )} />
        </Button>

        {/* Notes Dialog */}
        <Dialog open={notesOpen} onOpenChange={setNotesOpen}>
          <DialogTrigger asChild>
            <Button variant="ghost" size="icon" className="h-7 w-7">
              <StickyNote className={cn(
                "w-3.5 h-3.5",
                question.notes ? "text-primary" : "text-muted-foreground"
              )} />
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-sm">Notes — {question.title}</DialogTitle>
            </DialogHeader>
            <Textarea
              value={notesValue}
              onChange={(e) => setNotesValue(e.target.value)}
              placeholder="Add your notes here..."
              className="min-h-[120px] text-sm"
            />
            <Button size="sm" onClick={() => { updateNotes(question.id, notesValue); setNotesOpen(false); }}>
              Save Notes
            </Button>
          </DialogContent>
        </Dialog>

        <Button
          variant="ghost" size="icon" className="h-7 w-7"
          onClick={() => setEditingTitle(true)}
        >
          <Edit2 className="w-3 h-3 text-muted-foreground" />
        </Button>

        <Button
          variant="ghost" size="icon" className="h-7 w-7 text-destructive/60 hover:text-destructive"
          onClick={() => deleteQuestion(question.id)}
        >
          <Trash2 className="w-3 h-3" />
        </Button>
      </div>
    </motion.div>
  );
}
