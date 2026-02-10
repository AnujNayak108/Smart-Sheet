import type { Topic, Subtopic, Question } from './initialData';

interface RawQuestion {
  _id: string;
  questionId: {
    name: string;
    difficulty: string;
    problemUrl: string;
    platform: string;
  };
  topic: string;
  title: string;
  subTopic: string;
  resource: string;
  isSolved: boolean;
}

interface RawSheet {
  data: {
    sheet: {
      name: string;
      description: string;
    };
    questions: RawQuestion[];
  };
}

function slugify(str: string): string {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function mapDifficulty(d: string): 'Easy' | 'Medium' | 'Hard' {
  const lower = d.toLowerCase();
  if (lower === 'easy' || lower === 'basic' || lower === 'school') return 'Easy';
  if (lower === 'hard') return 'Hard';
  return 'Medium';
}

export function parseSheetData(raw: RawSheet): {
  topics: Topic[];
  subtopics: Subtopic[];
  questions: Question[];
} {
  const topicMap = new Map<string, Topic>();
  const subtopicMap = new Map<string, Subtopic>();
  const questions: Question[] = [];

  let topicOrder = 0;
  let subtopicOrder = 0;

  for (const rq of raw.data.questions) {
    const topicName = rq.topic || 'Uncategorized';
    const subtopicName = rq.subTopic || 'General';
    const topicId = slugify(topicName);
    const subtopicId = `${topicId}--${slugify(subtopicName)}`;

    if (!topicMap.has(topicId)) {
      topicMap.set(topicId, { id: topicId, name: topicName, order: topicOrder++ });
    }

    if (!subtopicMap.has(subtopicId)) {
      subtopicMap.set(subtopicId, {
        id: subtopicId,
        name: subtopicName,
        topicId,
        order: subtopicOrder++,
      });
    }

    const existingCount = questions.filter(q => q.subtopicId === subtopicId).length;

    questions.push({
      id: rq._id,
      title: rq.title || rq.questionId?.name || 'Untitled',
      difficulty: mapDifficulty(rq.questionId?.difficulty || 'Medium'),
      platform: rq.questionId?.platform || 'LeetCode',
      problemUrl: rq.questionId?.problemUrl || '',
      resourceUrl: rq.resource || '',
      isSolved: rq.isSolved || false,
      isStarred: false,
      notes: '',
      subtopicId,
      order: existingCount,
    });
  }

  return {
    topics: Array.from(topicMap.values()),
    subtopics: Array.from(subtopicMap.values()),
    questions,
  };
}
