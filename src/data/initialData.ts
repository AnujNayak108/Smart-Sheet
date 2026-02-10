export interface Topic {
  id: string;
  name: string;
  order: number;
}

export interface Subtopic {
  id: string;
  name: string;
  topicId: string;
  order: number;
}

export interface Question {
  id: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  platform: string;
  problemUrl: string;
  resourceUrl: string;
  isSolved: boolean;
  isStarred: boolean;
  notes: string;
  subtopicId: string;
  order: number;
}

// Fallback data if JSON fails to load
export const fallbackTopics: Topic[] = [
  { id: 'arrays', name: 'Arrays & Hashing', order: 0 },
];
export const fallbackSubtopics: Subtopic[] = [
  { id: 'arr-basics', name: 'Basic Operations', topicId: 'arrays', order: 0 },
];
export const fallbackQuestions: Question[] = [
  { id: 'q1', title: 'Two Sum', difficulty: 'Easy', platform: 'LeetCode', problemUrl: 'https://leetcode.com/problems/two-sum/', resourceUrl: '', isSolved: false, isStarred: false, notes: '', subtopicId: 'arr-basics', order: 0 },
];
