import { useQuery } from "@tanstack/react-query";
import RequestForm from "@/components/RequestForm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const ResourceRequestsPage: React.FC = () => {
  const { data: requests, isLoading } = useQuery<any[]>({
    queryKey: ['/api/resource-requests'],
  });

  // Get urgency badge color
  const getUrgencyBadge = (urgency: string) => {
    switch (urgency) {
      case 'critical':
        return <Badge className="bg-red-500 hover:bg-red-600">Critical</Badge>;
      case 'high':
        return <Badge className="bg-orange-500 hover:bg-orange-600">High</Badge>;
      case 'medium':
        return <Badge className="bg-yellow-500 hover:bg-yellow-600">Medium</Badge>;
      case 'low':
        return <Badge className="bg-green-500 hover:bg-green-600">Low</Badge>;
      default:
        return <Badge>Unknown</Badge>;
    }
  };

  // Get resource type display name
  const getResourceTypeDisplay = (type: string) => {
    switch (type) {
      case 'hospitalBeds': return 'Hospital Beds';
      case 'icuBeds': return 'ICU Beds';
      case 'ambulances': return 'Ambulances';
      case 'oxygen': return 'Oxygen Supplies';
      case 'ventilators': return 'Ventilators';
      case 'ppe': return 'PPE';
      default: return type;
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Resource Requests</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Request Form */}
        <div>
          <RequestForm />
        </div>
        
        {/* Request List */}
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Recent Requests</h3>
            
            {isLoading ? (
              <p className="text-gray-500">Loading requests...</p>
            ) : requests && requests.length > 0 ? (
              <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                {requests.map((request: any) => (
                  <Card key={request.id}>
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-start">
                        <CardTitle className="text-md font-medium">{request.hospitalName}</CardTitle>
                        {getUrgencyBadge(request.urgency)}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="text-gray-500">Requestor:</div>
                        <div>{request.requestorName}</div>
                        
                        <div className="text-gray-500">Resource:</div>
                        <div>{getResourceTypeDisplay(request.resourceType)}</div>
                        
                        <div className="text-gray-500">Quantity:</div>
                        <div>{request.quantity}</div>
                        
                        {request.notes && (
                          <>
                            <div className="text-gray-500">Notes:</div>
                            <div className="col-span-2 text-gray-700 text-xs italic">{request.notes}</div>
                          </>
                        )}
                        
                        <div className="text-gray-500">Requested:</div>
                        <div className="text-xs text-gray-500">
                          {new Date(request.createdAt).toLocaleString()}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 text-gray-500">
                No resource requests found. Submit a new request to see it here.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResourceRequestsPage;
