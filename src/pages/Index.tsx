import { useStore } from '@/store/useStore';
import { AppSidebar } from '@/components/AppSidebar';
import { TopBar } from '@/components/TopBar';
import { Dashboard } from '@/components/Dashboard';
import { TopicSection } from '@/components/TopicSection';

const Index = () => {
  const { topics, expandedTopics } = useStore();

  return (
    <div className="flex h-screen w-full overflow-hidden">
      <AppSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar />
        <main className="flex-1 overflow-y-auto scrollbar-thin p-6 space-y-6">
          <Dashboard />
          <div className="space-y-3">
            {topics.sort((a, b) => a.order - b.order).map((topic) => (
              <TopicSection
                key={topic.id}
                topic={topic}
                isExpanded={expandedTopics.includes(topic.id)}
              />
            ))}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Index;
