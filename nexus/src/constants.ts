import { Project, UserProfile } from './types';

export const USER_PROFILE: UserProfile = {
  name: "Aditya Sinha",
  role: "Lead Product Designer",
  avatar: "https://picsum.photos/seed/aditya/100/100",
};

export const PROJECTS: Project[] = [
  {
    id: "p1",
    name: "Nexus Mobile App",
    description: "Developing a cross-platform mobile application for real-time collaboration.",
    progress: 65,
    tasks: [
      {
        id: "t1",
        title: "Design System Implementation",
        description: "Standardize UI components across the app.",
        status: "in-progress",
        priority: "high",
        dueDate: "2026-04-15",
        assignee: { name: "Sarah Chen", avatar: "https://picsum.photos/seed/sarah/100/100" },
      },
      {
        id: "t2",
        title: "Onboarding Flow",
        description: "Create a seamless user onboarding experience.",
        status: "todo",
        priority: "medium",
        dueDate: "2026-04-20",
        assignee: { name: "Mike Ross", avatar: "https://picsum.photos/seed/mike/100/100" },
      },
      {
        id: "t3",
        title: "Push Notifications",
        description: "Integrate Firebase Cloud Messaging.",
        status: "done",
        priority: "low",
        dueDate: "2026-04-01",
        assignee: { name: "Alex Kim", avatar: "https://picsum.photos/seed/alex/100/100" },
      },
    ],
  },
  {
    id: "p2",
    name: "Web Dashboard Redesign",
    description: "Modernizing the existing web dashboard for better performance and UX.",
    progress: 40,
    tasks: [
      {
        id: "t4",
        title: "Performance Optimization",
        description: "Reduce initial bundle size and improve LCP.",
        status: "in-progress",
        priority: "high",
        dueDate: "2026-04-10",
        assignee: { name: "Aditya Sinha", avatar: "https://picsum.photos/seed/aditya/100/100" },
      },
      {
        id: "t5",
        title: "Accessibility Audit",
        description: "Ensure WCAG 2.1 compliance.",
        status: "todo",
        priority: "medium",
        dueDate: "2026-04-25",
        assignee: { name: "Elena Gilbert", avatar: "https://picsum.photos/seed/elena/100/100" },
      },
    ],
  },
];

export const ACTIVITY_DATA = [
  { name: 'Mon', tasks: 4 },
  { name: 'Tue', tasks: 7 },
  { name: 'Wed', tasks: 5 },
  { name: 'Thu', tasks: 9 },
  { name: 'Fri', tasks: 6 },
  { name: 'Sat', tasks: 3 },
  { name: 'Sun', tasks: 2 },
];
