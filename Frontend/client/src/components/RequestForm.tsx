import { useState, useEffect } from "react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/lib/auth"; // Import the auth context

const RequestForm = () => {
  // Get the current authenticated user
  const { user } = useAuth();
  
  // Debug info
  console.log("Current user:", user);
  
  const [formData, setFormData] = useState({
    requestorId: 1, // Default to 1 if user ID not available
    requestorName: user?.name || "",
    hospitalId: 1, // Default to 1 if hospital ID not available
    hospitalName: "",
    resourceType: "",
    quantity: 0,
    urgency: "",
    notes: "",
  });
  
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const validateForm = () => {
    console.log("Validating form data:", formData);
    const newErrors = {};
    
    // Modified validation to accept default hospitalId and requestorId
    if (!formData.requestorName.trim()) {
      newErrors.requestorName = "Your name is required";
    }
    
    if (!formData.hospitalName.trim()) {
      newErrors.hospitalName = "Hospital name is required";
    }
    
    if (!formData.resourceType) {
      newErrors.resourceType = "Resource type is required";
    }
    
    if (formData.quantity <= 0) {
      newErrors.quantity = "Valid quantity is required";
    }
    
    if (!formData.urgency) {
      newErrors.urgency = "Urgency level is required";
    }
    
    setErrors(newErrors);
    const isValid = Object.keys(newErrors).length === 0;
    console.log("Form validation result:", isValid ? "Valid" : "Invalid", newErrors);
    return isValid;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    console.log(`Field changed: ${name} = ${value}`);
    setFormData(prev => ({
      ...prev,
      [name]: name === "quantity" ? (value ? parseInt(value) : 0) : value
    }));
  };

  const handleSubmit = async (e) => {
    console.log("Submit button clicked!");
    e.preventDefault();
    
    if (!validateForm()) {
      console.log("Form validation failed, not submitting");
      return;
    }
    
    setIsSubmitting(true);
    setSubmitSuccess(false);
    setSubmitError("");
    
    console.log("About to submit form data:", formData);
    
    try {
      // Using proper apiRequest function with correct parameters
      const result = await apiRequest("/api/resource-requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });
      
      console.log("Request submitted successfully:", result);
      setSubmitSuccess(true);
      queryClient.invalidateQueries({ queryKey: ['/api/resource-requests'] });
      handleClear();
    } catch (error) {
      console.error("Error submitting form:", error);
      setSubmitError(error.message || "Failed to submit request");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClear = () => {
    console.log("Clearing form");
    setFormData({
      requestorId: 1, // Keep default value
      requestorName: user?.name || "",
      hospitalId: 1, // Keep default value
      hospitalName: "",
      resourceType: "",
      quantity: 0,
      urgency: "",
      notes: "",
    });
    setErrors({});
  };

  return (
    <div className="bg-white border border-gray-200 shadow rounded-md">
      <div className="px-4 py-5 sm:p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Request Resources</h3>
        
        {submitSuccess && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-md">
            <p className="text-green-700 text-sm">Your resource request has been submitted successfully.</p>
          </div>
        )}
        
        {submitError && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-red-700 text-sm">Error: {submitError}</p>
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {/* Requestor Name Field */}
            <div>
              <label htmlFor="requestorName" className="block text-sm font-medium text-gray-700 mb-1">
                Your Name *
              </label>
              <input
                type="text"
                id="requestorName"
                name="requestorName"
                value={formData.requestorName}
                onChange={handleInputChange}
                className={`block w-full p-2 border ${errors.requestorName ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
              />
              {errors.requestorName && (
                <p className="mt-1 text-sm text-red-600">{errors.requestorName}</p>
              )}
            </div>

            {/* Hospital Name Field */}
            <div>
              <label htmlFor="hospitalName" className="block text-sm font-medium text-gray-700 mb-1">
                Hospital Name *
              </label>
              <input
                type="text"
                id="hospitalName"
                name="hospitalName"
                value={formData.hospitalName}
                onChange={handleInputChange}
                className={`block w-full p-2 border ${errors.hospitalName ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
              />
              {errors.hospitalName && (
                <p className="mt-1 text-sm text-red-600">{errors.hospitalName}</p>
              )}
            </div>

            {/* Resource Type Field */}
            <div>
              <label htmlFor="resourceType" className="block text-sm font-medium text-gray-700 mb-1">
                Resource Type *
              </label>
              <select
                id="resourceType"
                name="resourceType"
                value={formData.resourceType}
                onChange={handleInputChange}
                className={`block w-full p-2 border ${errors.resourceType ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
              >
                <option value="" disabled>Select a resource</option>
                <option value="hospitalBeds">Hospital Beds</option>
                <option value="icuBeds">ICU Beds</option>
                <option value="ambulances">Ambulances</option>
                <option value="oxygen">Oxygen Supplies</option>
                <option value="ventilators">Ventilators</option>
                <option value="ppe">PPE</option>
              </select>
              {errors.resourceType && (
                <p className="mt-1 text-sm text-red-600">{errors.resourceType}</p>
              )}
            </div>

            {/* Quantity Field */}
            <div>
              <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 mb-1">
                Quantity Needed *
              </label>
              <input
                type="number"
                id="quantity"
                name="quantity"
                value={formData.quantity || ""}
                onChange={handleInputChange}
                className={`block w-full p-2 border ${errors.quantity ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
                min="1"
              />
              {errors.quantity && (
                <p className="mt-1 text-sm text-red-600">{errors.quantity}</p>
              )}
            </div>

            {/* Urgency Level Field */}
            <div className="sm:col-span-2">
              <label htmlFor="urgency" className="block text-sm font-medium text-gray-700 mb-1">
                Urgency Level *
              </label>
              <select
                id="urgency"
                name="urgency"
                value={formData.urgency}
                onChange={handleInputChange}
                className={`block w-full p-2 border ${errors.urgency ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
              >
                <option value="" disabled>Select urgency level</option>
                <option value="low">Low - Within 72 hours</option>
                <option value="medium">Medium - Within 24 hours</option>
                <option value="high">High - Within 12 hours</option>
                <option value="critical">Critical - Immediate</option>
              </select>
              {errors.urgency && (
                <p className="mt-1 text-sm text-red-600">{errors.urgency}</p>
              )}
            </div>

            {/* Notes Field */}
            <div className="sm:col-span-2">
              <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
                Additional Notes
              </label>
              <textarea
                id="notes"
                name="notes"
                rows={3}
                value={formData.notes}
                onChange={handleInputChange}
                className={`block w-full p-2 border ${errors.notes ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
              />
              {errors.notes && (
                <p className="mt-1 text-sm text-red-600">{errors.notes}</p>
              )}
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={handleClear}
              className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Clear
            </button>
            <button 
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {isSubmitting ? "Submitting..." : "Submit Request"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RequestForm;