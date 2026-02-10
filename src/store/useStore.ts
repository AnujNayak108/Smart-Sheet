import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { fallbackTopics, fallbackSubtopics, fallbackQuestions } from '@/data/initialData';
import type { Topic, Subtopic, Question } from '@/data/initialData';
import { parseSheetData } from '@/data/parseSheet';

interface DailyTarget {
  goal: number;
  solvedToday: number;
  lastResetDate: string;
}

interface AppState {
  topics: Topic[];
  subtopics: Subtopic[];
  questions: Question[];
  dailyTarget: DailyTarget;
  searchQuery: string;
  activeFilter: string;
  revisionMode: boolean;
  sidebarCollapsed: boolean;
  expandedTopics: string[];

  // Topic actions
  addTopic: (name: string) => void;
  updateTopic: (id: string, name: string) => void;
  deleteTopic: (id: string) => void;
  reorderTopics: (topics: Topic[]) => void;

  // Subtopic actions
  addSubtopic: (topicId: string, name: string) => void;
  updateSubtopic: (id: string, name: string) => void;
  deleteSubtopic: (id: string) => void;

  // Question actions
  addQuestion: (subtopicId: string, question: Partial<Question>) => void;
  updateQuestion: (id: string, updates: Partial<Question>) => void;
  deleteQuestion: (id: string) => void;
  reorderQuestions: (subtopicId: string, orderedIds: string[]) => void;
  toggleSolved: (id: string) => void;
  toggleStarred: (id: string) => void;
  updateNotes: (id: string, notes: string) => void;

  // Daily target
  setDailyGoal: (goal: number) => void;
  checkDailyReset: () => void;

  // UI state
  setSearchQuery: (query: string) => void;
  setActiveFilter: (filter: string) => void;
  toggleRevisionMode: () => void;
  toggleSidebar: () => void;
  toggleTopicExpanded: (topicId: string) => void;

  // Import/Export
  exportData: () => string;
  importData: (json: string) => void;

  // Computed helpers
  getTopicProgress: (topicId: string) => { total: number; solved: number };
  getFilteredQuestions: () => Question[];
}

// Load and parse the sheet data - use fallback initially
let _initialTopics: Topic[] = fallbackTopics;
let _initialSubtopics: Subtopic[] = fallbackSubtopics;
let _initialQuestions: Question[] = fallbackQuestions;

// Check if we already have persisted data
const persisted = localStorage.getItem('smart-question-sheet');
const hasPersistedData = persisted && JSON.parse(persisted)?.state?.topics?.length > 1;

// We'll load sheet.json after store creation below

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      topics: _initialTopics,
      subtopics: _initialSubtopics,
      questions: _initialQuestions,
      dailyTarget: { goal: 5, solvedToday: 0, lastResetDate: new Date().toDateString() },
      searchQuery: '',
      activeFilter: 'all',
      revisionMode: false,
      sidebarCollapsed: false,
      expandedTopics: _initialTopics.map(t => t.id),

      addTopic: (name) => set((s) => ({
        topics: [...s.topics, { id: crypto.randomUUID(), name, order: s.topics.length }],
      })),

      updateTopic: (id, name) => set((s) => ({
        topics: s.topics.map(t => t.id === id ? { ...t, name } : t),
      })),

      deleteTopic: (id) => set((s) => {
        const subIds = s.subtopics.filter(st => st.topicId === id).map(st => st.id);
        return {
          topics: s.topics.filter(t => t.id !== id),
          subtopics: s.subtopics.filter(st => st.topicId !== id),
          questions: s.questions.filter(q => !subIds.includes(q.subtopicId)),
        };
      }),

      reorderTopics: (topics) => set({ topics }),

      addSubtopic: (topicId, name) => set((s) => ({
        subtopics: [...s.subtopics, {
          id: crypto.randomUUID(), name, topicId,
          order: s.subtopics.filter(st => st.topicId === topicId).length,
        }],
      })),

      updateSubtopic: (id, name) => set((s) => ({
        subtopics: s.subtopics.map(st => st.id === id ? { ...st, name } : st),
      })),

      deleteSubtopic: (id) => set((s) => ({
        subtopics: s.subtopics.filter(st => st.id !== id),
        questions: s.questions.filter(q => q.subtopicId !== id),
      })),

      addQuestion: (subtopicId, question) => set((s) => ({
        questions: [...s.questions, {
          id: crypto.randomUUID(),
          title: question.title || 'New Question',
          difficulty: question.difficulty || 'Medium',
          platform: question.platform || 'LeetCode',
          problemUrl: question.problemUrl || '',
          resourceUrl: question.resourceUrl || '',
          isSolved: false,
          isStarred: false,
          notes: '',
          subtopicId,
          order: s.questions.filter(q => q.subtopicId === subtopicId).length,
        }],
      })),

      updateQuestion: (id, updates) => set((s) => ({
        questions: s.questions.map(q => q.id === id ? { ...q, ...updates } : q),
      })),

      deleteQuestion: (id) => set((s) => ({
        questions: s.questions.filter(q => q.id !== id),
      })),

      reorderQuestions: (subtopicId, orderedIds) => set((s) => ({
        questions: s.questions.map(q => {
          if (q.subtopicId !== subtopicId) return q;
          const newOrder = orderedIds.indexOf(q.id);
          return newOrder >= 0 ? { ...q, order: newOrder } : q;
        }),
      })),

      toggleSolved: (id) => set((s) => {
        const q = s.questions.find(q => q.id === id);
        if (!q) return s;
        const wasSolved = q.isSolved;
        const today = new Date().toDateString();
        const dt = s.dailyTarget;
        return {
          questions: s.questions.map(q => q.id === id ? { ...q, isSolved: !q.isSolved } : q),
          dailyTarget: {
            ...dt,
            lastResetDate: dt.lastResetDate === today ? today : today,
            solvedToday: dt.lastResetDate === today
              ? dt.solvedToday + (wasSolved ? -1 : 1)
              : (wasSolved ? 0 : 1),
          },
        };
      }),

      toggleStarred: (id) => set((s) => ({
        questions: s.questions.map(q => q.id === id ? { ...q, isStarred: !q.isStarred } : q),
      })),

      updateNotes: (id, notes) => set((s) => ({
        questions: s.questions.map(q => q.id === id ? { ...q, notes } : q),
      })),

      setDailyGoal: (goal) => set((s) => ({
        dailyTarget: { ...s.dailyTarget, goal },
      })),

      checkDailyReset: () => set((s) => {
        const today = new Date().toDateString();
        if (s.dailyTarget.lastResetDate !== today) {
          return { dailyTarget: { ...s.dailyTarget, solvedToday: 0, lastResetDate: today } };
        }
        return s;
      }),

      setSearchQuery: (searchQuery) => set({ searchQuery }),
      setActiveFilter: (activeFilter) => set({ activeFilter }),
      toggleRevisionMode: () => set((s) => ({ revisionMode: !s.revisionMode })),
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      toggleTopicExpanded: (topicId) => set((s) => ({
        expandedTopics: s.expandedTopics.includes(topicId)
          ? s.expandedTopics.filter(id => id !== topicId)
          : [...s.expandedTopics, topicId],
      })),

      exportData: () => {
        const s = get();
        return JSON.stringify({ topics: s.topics, subtopics: s.subtopics, questions: s.questions, dailyTarget: s.dailyTarget }, null, 2);
      },

      importData: (json) => {
        try {
          const data = JSON.parse(json);
          set({
            topics: data.topics || [],
            subtopics: data.subtopics || [],
            questions: data.questions || [],
            dailyTarget: data.dailyTarget || { goal: 5, solvedToday: 0, lastResetDate: new Date().toDateString() },
          });
        } catch (e) {
          console.error('Import failed:', e);
        }
      },

      getTopicProgress: (topicId) => {
        const s = get();
        const subIds = s.subtopics.filter(st => st.topicId === topicId).map(st => st.id);
        const qs = s.questions.filter(q => subIds.includes(q.subtopicId));
        return { total: qs.length, solved: qs.filter(q => q.isSolved).length };
      },

      getFilteredQuestions: () => {
        const s = get();
        let qs = s.questions;

        if (s.revisionMode) {
          qs = qs.filter(q => q.isStarred || !q.isSolved);
        }

        if (s.searchQuery) {
          const query = s.searchQuery.toLowerCase();
          const matchingSubIds = s.subtopics
            .filter(st => st.name.toLowerCase().includes(query))
            .map(st => st.id);
          const matchingTopicSubIds = s.subtopics
            .filter(st => s.topics.find(t => t.id === st.topicId)?.name.toLowerCase().includes(query))
            .map(st => st.id);
          qs = qs.filter(q =>
            q.title.toLowerCase().includes(query) ||
            matchingSubIds.includes(q.subtopicId) ||
            matchingTopicSubIds.includes(q.subtopicId)
          );
        }

        switch (s.activeFilter) {
          case 'easy': return qs.filter(q => q.difficulty === 'Easy');
          case 'medium': return qs.filter(q => q.difficulty === 'Medium');
          case 'hard': return qs.filter(q => q.difficulty === 'Hard');
          case 'solved': return qs.filter(q => q.isSolved);
          case 'unsolved': return qs.filter(q => !q.isSolved);
          case 'starred': return qs.filter(q => q.isStarred);
          default: return qs;
        }
      },
    }),
    {
      name: 'smart-question-sheet',
      partialize: (state) => ({
        topics: state.topics,
        subtopics: state.subtopics,
        questions: state.questions,
        dailyTarget: state.dailyTarget,
        expandedTopics: state.expandedTopics,
        sidebarCollapsed: state.sidebarCollapsed,
        revisionMode: state.revisionMode,
      }),
    }
  )
);

// Async load the full dataset if no persisted data exists
if (!hasPersistedData) {
  fetch('/data/sheet.json')
    .then(res => res.json())
    .then(raw => {
      const parsed = parseSheetData(raw);
      useStore.setState({
        topics: parsed.topics,
        subtopics: parsed.subtopics,
        questions: parsed.questions,
        expandedTopics: parsed.topics.slice(0, 3).map(t => t.id),
      });
    })
    .catch(err => console.error('Failed to load sheet data:', err));
}
