import { Link, useLocation } from "wouter";
import { 
  BarChart3, 
  MapPin, 
  Search, 
  ClipboardList, 
  Brain, 
  UserCircle,
  MessageCircle,
  LogOut,
  Settings
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { UserRole } from "@shared/schema";

interface SidebarProps {
  currentPath: string;
}

const Sidebar: React.FC<SidebarProps> = ({ currentPath }) => {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  
  const handleLogout = async () => {
    try {
      await logout();
      toast({
        title: "Logged out",
        description: "You have been successfully logged out",
      });
      setLocation('/login');
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to log out. Please try again.",
      });
    }
  };
  
  const navItems = [
    { path: '/', icon: <BarChart3 className="mr-3" size={20} />, label: 'Dashboard' },
    { path: '/map', icon: <MapPin className="mr-3" size={20} />, label: 'Map View' },
    { path: '/search', icon: <Search className="mr-3" size={20} />, label: 'Search Hospitals' },
    { path: '/requests', icon: <ClipboardList className="mr-3" size={20} />, label: 'Resource Requests' },
    { path: '/predictions', icon: <Brain className="mr-3" size={20} />, label: 'Predictions' },
    { path: '/feedback', icon: <MessageCircle className="mr-3" size={20} />, label: 'Feedback' },
  ];
  
  // Only show the settings page link for admin users
  if (user && user.role === UserRole.ADMIN) {
    navItems.push({ 
      path: '/settings', 
      icon: <Settings className="mr-3" size={20} />, 
      label: 'Settings' 
    });
  }

  return (
    <div className="flex flex-col w-64 bg-white border-r border-gray-200">
      <div className="flex flex-col flex-grow pt-5 pb-4 overflow-y-auto">
        <div className="flex items-center flex-shrink-0 px-4">
          <h1 className="text-xl font-semibold text-primary">HealthMap</h1>
        </div>
        <div className="mt-5 flex-grow flex flex-col">
          <nav className="flex-1 px-2 space-y-1">
            {navItems.map((item) => (
              <div key={item.path} className="w-full">
                <Link
                  href={item.path}
                  className={`${
                    currentPath === item.path
                      ? 'bg-primary-50 text-primary-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  } group flex items-center px-2 py-2 text-sm font-medium rounded-md w-full`}
                >
                  {item.icon}
                  {item.label}
                </Link>
              </div>
            ))}
          </nav>
        </div>
        <div className="flex-shrink-0 flex flex-col border-t border-gray-200 p-4">
          {user ? (
            <>
              <div className="flex items-center mb-4">
                <div>
                  <UserCircle className="text-primary" size={24} />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-700">
                    {user.name}
                  </p>
                  <p className="text-xs font-medium text-gray-500">
                    {user.role}
                  </p>
                </div>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                className="flex items-center justify-center"
                onClick={handleLogout}
              >
                <LogOut className="mr-2" size={16} />
                Logout
              </Button>
            </>
          ) : (
            <Link href="/login">
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full flex items-center justify-center"
              >
                <UserCircle className="mr-2" size={16} />
                Login
              </Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
