import { useQuery } from "@tanstack/react-query";
import FeedbackForm from "@/components/FeedbackForm";
import { fetchFeedback } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";

// For simplicity, define the feedback type here to avoid import issues
interface FeedbackItem {
  id: number;
  name: string;
  email: string;
  type: string;
  message: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

// Function to determine badge color based on feedback status
const getStatusBadge = (status: string) => {
  switch (status) {
    case "new":
      return <Badge className="bg-blue-500 hover:bg-blue-600">New</Badge>;
    case "reviewed":
      return <Badge className="bg-yellow-500 hover:bg-yellow-600">Reviewed</Badge>;
    case "implemented":
      return <Badge className="bg-green-500 hover:bg-green-600">Implemented</Badge>;
    case "rejected":
      return <Badge className="bg-red-500 hover:bg-red-600">Rejected</Badge>;
    default:
      return <Badge>Unknown</Badge>;
  }
};

// Function to determine badge for feedback type
const getTypeBadge = (type: string) => {
  switch (type) {
    case "suggestion":
      return <Badge variant="outline" className="border-blue-300 text-blue-700">Suggestion</Badge>;
    case "bug":
      return <Badge variant="outline" className="border-red-300 text-red-700">Bug Report</Badge>;
    case "feature":
      return <Badge variant="outline" className="border-green-300 text-green-700">Feature Request</Badge>;
    case "other":
      return <Badge variant="outline" className="border-gray-300 text-gray-700">Other</Badge>;
    default:
      return <Badge variant="outline">Unknown</Badge>;
  }
};

const FeedbackPage: React.FC = () => {
  // Fetch feedback list (admin only view)
  const { data: feedbackItems, isLoading, error } = useQuery<FeedbackItem[]>({
    queryKey: ['/api/feedback'],
    enabled: false, // Disable for now, enable only for admins after authentication is implemented
  });

  // For now, we'll only show the feedback submission form
  // The feedback list can be shown to admins once authentication is implemented
  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex flex-col space-y-8">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 mb-2">Feedback</h1>
          <p className="text-gray-600 max-w-3xl">
            Your feedback is valuable to us! Help us improve HealthMap by sharing your thoughts, 
            reporting issues, or suggesting new features that could enhance healthcare resource management.
          </p>
        </div>

        {/* Feedback Form */}
        <FeedbackForm />
        
        {/* Admin Only Section - To be enabled after authentication */}
        {false && (
          <div className="mt-12">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Feedback</h2>
            
            {isLoading ? (
              <p className="text-gray-500">Loading feedback...</p>
            ) : error ? (
              <p className="text-red-500">Error loading feedback</p>
            ) : feedbackItems && feedbackItems.length > 0 ? (
              <div className="bg-white shadow rounded-lg overflow-hidden">
                <ScrollArea className="h-[500px]">
                  <div className="space-y-4 p-4">
                    {feedbackItems.map((item: FeedbackItem) => (
                      <Card key={item.id} className="shadow-sm">
                        <CardHeader className="pb-2">
                          <div className="flex justify-between items-start">
                            <div>
                              <CardTitle className="text-md font-medium">{item.name}</CardTitle>
                              <CardDescription>{item.email}</CardDescription>
                            </div>
                            {getStatusBadge(item.status)}
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="mb-2">
                            {getTypeBadge(item.type)}
                            <span className="ml-2 text-xs text-gray-500">
                              {new Date(item.createdAt).toLocaleString()}
                            </span>
                          </div>
                          <p className="text-gray-700 text-sm whitespace-pre-line">{item.message}</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            ) : (
              <p className="text-gray-500">No feedback submitted yet.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default FeedbackPage;