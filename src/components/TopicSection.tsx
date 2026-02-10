import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DndContext, closestCenter, DragEndEvent, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import {
  ChevronDown, ChevronRight, Plus, Trash2, Edit2, Check, X, MoreHorizontal,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { useStore } from '@/store/useStore';
import { QuestionCard } from '@/components/QuestionCard';
import { cn } from '@/lib/utils';
import type { Topic, Question } from '@/data/initialData';

interface TopicSectionProps {
  topic: Topic;
  isExpanded: boolean;
}

export function TopicSection({ topic, isExpanded }: TopicSectionProps) {
  const {
    subtopics, getTopicProgress, toggleTopicExpanded,
    updateTopic, deleteTopic, addSubtopic, updateSubtopic, deleteSubtopic,
    addQuestion, reorderQuestions, getFilteredQuestions,
  } = useStore();

  const [editingTopic, setEditingTopic] = useState(false);
  const [topicName, setTopicName] = useState(topic.name);
  const [addingSubtopic, setAddingSubtopic] = useState(false);
  const [newSubtopicName, setNewSubtopicName] = useState('');
  const [addingQuestionFor, setAddingQuestionFor] = useState<string | null>(null);
  const [newQuestion, setNewQuestion] = useState({ title: '', difficulty: 'Medium' as const, platform: 'LeetCode', problemUrl: '', resourceUrl: '' });

  const progress = getTopicProgress(topic.id);
  const pct = progress.total > 0 ? Math.round((progress.solved / progress.total) * 100) : 0;
  const topicSubtopics = subtopics.filter(st => st.topicId === topic.id).sort((a, b) => a.order - b.order);
  const filteredQuestions = getFilteredQuestions();

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const handleSaveTopic = () => {
    if (topicName.trim()) updateTopic(topic.id, topicName.trim());
    setEditingTopic(false);
  };

  const handleAddSubtopic = () => {
    if (newSubtopicName.trim()) {
      addSubtopic(topic.id, newSubtopicName.trim());
      setNewSubtopicName('');
      setAddingSubtopic(false);
    }
  };

  const handleAddQuestion = () => {
    if (addingQuestionFor && newQuestion.title.trim()) {
      addQuestion(addingQuestionFor, newQuestion);
      setNewQuestion({ title: '', difficulty: 'Medium', platform: 'LeetCode', problemUrl: '', resourceUrl: '' });
      setAddingQuestionFor(null);
    }
  };

  const handleDragEnd = (subtopicId: string) => (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const subQs = filteredQuestions
      .filter(q => q.subtopicId === subtopicId)
      .sort((a, b) => a.order - b.order);
    const oldIndex = subQs.findIndex(q => q.id === active.id);
    const newIndex = subQs.findIndex(q => q.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    const reordered = [...subQs];
    const [moved] = reordered.splice(oldIndex, 1);
    reordered.splice(newIndex, 0, moved);
    reorderQuestions(subtopicId, reordered.map(q => q.id));
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-strong rounded-xl overflow-hidden"
    >
      {/* Topic Header */}
      <div
        className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-accent/30 transition-colors"
        onClick={() => toggleTopicExpanded(topic.id)}
      >
        {isExpanded ? (
          <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
        ) : (
          <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
        )}

        {editingTopic ? (
          <div className="flex items-center gap-2 flex-1" onClick={e => e.stopPropagation()}>
            <Input
              value={topicName}
              onChange={(e) => setTopicName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveTopic();
                if (e.key === 'Escape') setEditingTopic(false);
              }}
              className="h-7 text-sm"
              autoFocus
            />
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={handleSaveTopic}>
              <Check className="w-3.5 h-3.5" />
            </Button>
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setEditingTopic(false)}>
              <X className="w-3.5 h-3.5" />
            </Button>
          </div>
        ) : (
          <>
            <h2 className="text-sm font-semibold flex-1">{topic.name}</h2>
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono text-muted-foreground">
                {progress.solved}/{progress.total}
              </span>
              <div className="w-20 hidden sm:block">
                <Progress value={pct} className="h-1.5" />
              </div>
              <span className="text-xs font-semibold text-primary">{pct}%</span>
              <DropdownMenu>
                <DropdownMenuTrigger asChild onClick={e => e.stopPropagation()}>
                  <Button variant="ghost" size="icon" className="h-7 w-7">
                    <MoreHorizontal className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setEditingTopic(true); }}>
                    <Edit2 className="w-3.5 h-3.5 mr-2" /> Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setAddingSubtopic(true); }}>
                    <Plus className="w-3.5 h-3.5 mr-2" /> Add Subtopic
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="text-destructive"
                    onClick={(e) => { e.stopPropagation(); deleteTopic(topic.id); }}
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </>
        )}
      </div>

      {/* Content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 space-y-4">
              {/* Add Subtopic Input */}
              {addingSubtopic && (
                <div className="flex items-center gap-2">
                  <Input
                    value={newSubtopicName}
                    onChange={(e) => setNewSubtopicName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddSubtopic();
                      if (e.key === 'Escape') setAddingSubtopic(false);
                    }}
                    placeholder="Subtopic name..."
                    className="h-8 text-xs"
                    autoFocus
                  />
                  <Button size="sm" variant="ghost" onClick={handleAddSubtopic}>Add</Button>
                </div>
              )}

              {topicSubtopics.length === 0 && (
                <p className="text-xs text-muted-foreground text-center py-4">
                  No subtopics yet. Add one to get started.
                </p>
              )}

              {topicSubtopics.map((subtopic) => {
                const subQuestions = filteredQuestions
                  .filter(q => q.subtopicId === subtopic.id)
                  .sort((a, b) => a.order - b.order);

                return (
                  <div key={subtopic.id} className="space-y-2">
                    {/* Subtopic Header */}
                    <div className="flex items-center gap-2">
                      <div className="w-1 h-4 bg-primary/40 rounded-full" />
                      <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex-1">
                        {subtopic.name}
                      </h3>
                      <span className="text-[10px] text-muted-foreground">
                        {subQuestions.filter(q => q.isSolved).length}/{subQuestions.length}
                      </span>
                      <Button
                        variant="ghost" size="icon" className="h-6 w-6"
                        onClick={() => setAddingQuestionFor(subtopic.id)}
                      >
                        <Plus className="w-3 h-3" />
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-6 w-6">
                            <MoreHorizontal className="w-3 h-3" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => {
                              const name = prompt('New subtopic name:', subtopic.name);
                              if (name) updateSubtopic(subtopic.id, name);
                            }}
                          >
                            <Edit2 className="w-3.5 h-3.5 mr-2" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => deleteSubtopic(subtopic.id)}
                          >
                            <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    {/* Questions List */}
                    <DndContext
                      sensors={sensors}
                      collisionDetection={closestCenter}
                      onDragEnd={handleDragEnd(subtopic.id)}
                    >
                      <SortableContext
                        items={subQuestions.map(q => q.id)}
                        strategy={verticalListSortingStrategy}
                      >
                        <div className="space-y-1 ml-3">
                          <AnimatePresence>
                            {subQuestions.map((q) => (
                              <QuestionCard key={q.id} question={q} />
                            ))}
                          </AnimatePresence>
                          {subQuestions.length === 0 && (
                            <p className="text-xs text-muted-foreground/60 py-2 pl-2">No matching questions</p>
                          )}
                        </div>
                      </SortableContext>
                    </DndContext>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Question Dialog */}
      <Dialog open={!!addingQuestionFor} onOpenChange={(open) => !open && setAddingQuestionFor(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-sm">Add Question</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label className="text-xs">Title</Label>
              <Input
                value={newQuestion.title}
                onChange={(e) => setNewQuestion({ ...newQuestion, title: e.target.value })}
                placeholder="e.g. Two Sum"
                className="mt-1"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Difficulty</Label>
                <Select
                  value={newQuestion.difficulty}
                  onValueChange={(v) => setNewQuestion({ ...newQuestion, difficulty: v as any })}
                >
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Easy">Easy</SelectItem>
                    <SelectItem value="Medium">Medium</SelectItem>
                    <SelectItem value="Hard">Hard</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Platform</Label>
                <Input
                  value={newQuestion.platform}
                  onChange={(e) => setNewQuestion({ ...newQuestion, platform: e.target.value })}
                  placeholder="LeetCode"
                  className="mt-1"
                />
              </div>
            </div>
            <div>
              <Label className="text-xs">Problem URL</Label>
              <Input
                value={newQuestion.problemUrl}
                onChange={(e) => setNewQuestion({ ...newQuestion, problemUrl: e.target.value })}
                placeholder="https://..."
                className="mt-1"
              />
            </div>
            <div>
              <Label className="text-xs">Resource URL</Label>
              <Input
                value={newQuestion.resourceUrl}
                onChange={(e) => setNewQuestion({ ...newQuestion, resourceUrl: e.target.value })}
                placeholder="https://..."
                className="mt-1"
              />
            </div>
            <Button className="w-full" onClick={handleAddQuestion}>Add Question</Button>
          </div>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
