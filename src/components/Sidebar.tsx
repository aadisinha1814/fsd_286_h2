import { Home, BarChart2, CheckSquare, Settings, Users, Layers, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { USER_PROFILE } from '@/src/constants';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  const menuItems = [
    { id: 'overview', label: 'Overview', icon: Home },
    { id: 'projects', label: 'Projects', icon: Layers },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare },
    { id: 'team', label: 'Team', icon: Users },
    { id: 'analytics', label: 'Analytics', icon: BarChart2 },
  ];

  return (
    <div className="flex h-full w-64 flex-col border-r bg-card text-card-foreground">
      <div className="flex h-16 items-center px-6">
        <div className="flex items-center gap-2 font-bold text-xl tracking-tight">
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground">
            N
          </div>
          Nexus
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto px-3 py-4">
        <div className="space-y-1">
          {menuItems.map((item) => (
            <Button
              key={item.id}
              variant={activeTab === item.id ? 'secondary' : 'ghost'}
              className={cn(
                "w-full justify-start gap-3 px-3 py-2 text-sm font-medium transition-all",
                activeTab === item.id ? "bg-secondary text-secondary-foreground" : "text-muted-foreground hover:text-foreground"
              )}
              onClick={() => setActiveTab(item.id)}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Button>
          ))}
        </div>
      </div>

      <div className="mt-auto p-4">
        <Separator className="mb-4" />
        <div className="flex items-center gap-3 px-2">
          <Avatar className="h-9 w-9 border">
            <AvatarImage src={USER_PROFILE.avatar} alt={USER_PROFILE.name} />
            <AvatarFallback>{USER_PROFILE.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col overflow-hidden">
            <span className="truncate text-sm font-semibold">{USER_PROFILE.name}</span>
            <span className="truncate text-xs text-muted-foreground">{USER_PROFILE.role}</span>
          </div>
        </div>
        <Button variant="ghost" className="mt-4 w-full justify-start gap-3 px-2 text-muted-foreground hover:text-destructive">
          <LogOut className="h-4 w-4" />
          Logout
        </Button>
      </div>
    </div>
  );
}
