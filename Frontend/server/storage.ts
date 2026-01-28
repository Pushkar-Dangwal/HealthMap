import { 
  users, 
  hospitals, 
  resourceRequests, 
  statistics,
  feedback,
  UserRole,
  type User, 
  type InsertUser, 
  type Hospital, 
  type InsertHospital,
  type ResourceRequestType,
  type ResourceRequest,
  type Statistics,
  type InsertStatistics,
  type FeedbackType,
  type Feedback
} from "@shared/schema";

// Define the storage interface
export interface IStorage {
  // User methods (kept from base code)
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Hospital methods
  getAllHospitals(): Promise<Hospital[]>;
  getHospital(id: number): Promise<Hospital | undefined>;
  createHospital(hospital: InsertHospital): Promise<Hospital>;
  updateHospital(id: number, data: Partial<Hospital>): Promise<Hospital | undefined>;
  
  // Resource request methods
  getAllResourceRequests(): Promise<ResourceRequestType[]>;
  getResourceRequest(id: number): Promise<ResourceRequestType | undefined>;
  createResourceRequest(request: ResourceRequest): Promise<ResourceRequestType>;
  
  // Statistics methods
  getStatistics(): Promise<Statistics>;
  updateStatistics(data: Partial<InsertStatistics>): Promise<Statistics>;
  
  // Feedback methods
  getAllFeedback(): Promise<FeedbackType[]>;
  getFeedback(id: number): Promise<FeedbackType | undefined>;
  createFeedback(feedback: Feedback): Promise<FeedbackType>;
  updateFeedbackStatus(id: number, status: string): Promise<FeedbackType | undefined>;
}

// Implement in-memory storage
export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private hospitals: Map<number, Hospital>;
  private resourceRequests: Map<number, ResourceRequestType>;
  private feedbackItems: Map<number, FeedbackType>;
  private stats: Statistics;
  
  currentUserId: number;
  currentHospitalId: number;
  currentRequestId: number;
  currentFeedbackId: number;
  
  constructor() {
    this.users = new Map();
    this.hospitals = new Map();
    this.resourceRequests = new Map();
    this.feedbackItems = new Map();
    
    this.currentUserId = 1;
    this.currentHospitalId = 1;
    this.currentRequestId = 1;
    this.currentFeedbackId = 1;
    
    // Initialize stats
    this.stats = {
      id: 1,
      totalHospitals: 0,
      totalBeds: 0,
      availableBeds: 0,
      totalIcuBeds: 0,
      availableIcuBeds: 0,
      totalVentilators: 0,
      availableVentilators: 0,
      totalOxygenTanks: 0,
      availableOxygenTanks: 0,
      totalAmbulances: 0,
      availableAmbulances: 0,
      pendingRequests: 0,
      acceptedRequests: 0,
      declinedRequests: 0,
      lastUpdated: new Date()
    };
    
    // Initialize with sample data
    this.initSampleData();
  }
  
  // User methods (kept from base code)
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === username, // Using email as username for now
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { 
      ...insertUser, 
      id,
      role: insertUser.role || UserRole.USER,
      hospitalId: insertUser.hospitalId || null,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.users.set(id, user);
    return user;
  }
  
  // Hospital methods
  async getAllHospitals(): Promise<Hospital[]> {
    return Array.from(this.hospitals.values());
  }
  
  async getHospital(id: number): Promise<Hospital | undefined> {
    return this.hospitals.get(id);
  }
  
  async createHospital(hospitalData: InsertHospital): Promise<Hospital> {
    const id = this.currentHospitalId++;
    const hospital: Hospital = {
      id,
      name: hospitalData.name,
      status: hospitalData.status || null,
      address: hospitalData.address || null,
      city: hospitalData.city || null,
      state: hospitalData.state || null,
      phone: hospitalData.phone || null,
      email: hospitalData.email || null,
      totalBeds: hospitalData.totalBeds || 0,
      availableBeds: hospitalData.availableBeds || 0,
      totalIcuBeds: hospitalData.totalIcuBeds || 0,
      availableIcuBeds: hospitalData.availableIcuBeds || 0,
      totalVentilators: hospitalData.totalVentilators || 0,
      availableVentilators: hospitalData.availableVentilators || 0,
      totalOxygenTanks: hospitalData.totalOxygenTanks || 0,
      availableOxygenTanks: hospitalData.availableOxygenTanks || 0,
      totalAmbulances: hospitalData.totalAmbulances || 0,
      availableAmbulances: hospitalData.availableAmbulances || 0,
      hasOxygenSupply: hospitalData.hasOxygenSupply || false,
      latitude: hospitalData.latitude || null,
      longitude: hospitalData.longitude || null,
      distance: hospitalData.distance || null,
      image: hospitalData.image || null,
      website: hospitalData.website || null,
      description: hospitalData.description || null,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.hospitals.set(id, hospital);
    
    // Update stats
    this.updateStats();
    
    return hospital;
  }
  
  async updateHospital(id: number, data: Partial<Hospital>): Promise<Hospital | undefined> {
    const hospital = this.hospitals.get(id);
    if (!hospital) return undefined;
    
    const updatedHospital: Hospital = {
      ...hospital,
      ...data,
      updatedAt: new Date()
    };
    
    this.hospitals.set(id, updatedHospital);
    
    // Update stats
    this.updateStats();
    
    return updatedHospital;
  }
  
  // Resource request methods
  async getAllResourceRequests(): Promise<ResourceRequestType[]> {
    return Array.from(this.resourceRequests.values());
  }
  
  async getResourceRequest(id: number): Promise<ResourceRequestType | undefined> {
    return this.resourceRequests.get(id);
  }
  
  async createResourceRequest(requestData: ResourceRequest): Promise<ResourceRequestType> {
    const id = this.currentRequestId++;
    const request: ResourceRequestType = {
      ...requestData,
      id,
      notes: requestData.notes || null,
      status: "pending",
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    this.resourceRequests.set(id, request);
    return request;
  }
  
  // Statistics methods
  async getStatistics(): Promise<Statistics> {
    return this.stats;
  }
  
  async updateStatistics(data: Partial<InsertStatistics>): Promise<Statistics> {
    this.stats = {
      ...this.stats,
      ...data,
      lastUpdated: new Date()
    };
    
    return this.stats;
  }
  
  // Feedback methods
  async getAllFeedback(): Promise<FeedbackType[]> {
    return Array.from(this.feedbackItems.values());
  }
  
  async getFeedback(id: number): Promise<FeedbackType | undefined> {
    return this.feedbackItems.get(id);
  }
  
  async createFeedback(feedbackData: Feedback): Promise<FeedbackType> {
    const id = this.currentFeedbackId++;
    const feedbackItem: FeedbackType = {
      ...feedbackData,
      id,
      status: "new",
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    this.feedbackItems.set(id, feedbackItem);
    return feedbackItem;
  }
  
  async updateFeedbackStatus(id: number, status: string): Promise<FeedbackType | undefined> {
    const feedback = this.feedbackItems.get(id);
    if (!feedback) return undefined;
    
    const updatedFeedback: FeedbackType = {
      ...feedback,
      status,
      updatedAt: new Date()
    };
    
    this.feedbackItems.set(id, updatedFeedback);
    return updatedFeedback;
  }
  
  // Helper method to recalculate statistics based on hospital data
  private updateStats() {
    const hospitals = Array.from(this.hospitals.values());
    const requests = Array.from(this.resourceRequests.values());
    
    this.stats = {
      ...this.stats,
      totalHospitals: hospitals.length,
      totalBeds: hospitals.reduce((sum, h) => sum + (h.totalBeds || 0), 0),
      availableBeds: hospitals.reduce((sum, h) => sum + h.availableBeds, 0),
      totalIcuBeds: hospitals.reduce((sum, h) => sum + (h.totalIcuBeds || 0), 0),
      availableIcuBeds: hospitals.reduce((sum, h) => sum + h.availableIcuBeds, 0),
      totalVentilators: hospitals.reduce((sum, h) => sum + (h.totalVentilators || 0), 0),
      availableVentilators: hospitals.reduce((sum, h) => sum + (h.availableVentilators || 0), 0),
      totalOxygenTanks: hospitals.reduce((sum, h) => sum + (h.totalOxygenTanks || 0), 0),
      availableOxygenTanks: hospitals.reduce((sum, h) => sum + (h.availableOxygenTanks || 0), 0),
      totalAmbulances: hospitals.reduce((sum, h) => sum + (h.totalAmbulances || 0), 0),
      availableAmbulances: hospitals.reduce((sum, h) => sum + (h.availableAmbulances || 0), 0),
      pendingRequests: requests.filter(r => r.status === 'pending').length,
      acceptedRequests: requests.filter(r => r.status === 'accepted').length,
      declinedRequests: requests.filter(r => r.status === 'declined').length,
      lastUpdated: new Date()
    };
  }
  
  // Initialize with sample data
  private initSampleData() {
    // Sample users with different roles
    const adminUser: InsertUser = {
      name: "Admin User",
      email: "admin@healthmap.org",
      password: "password123",
      role: UserRole.ADMIN,
      hospitalId: null
    };
    this.createUser(adminUser);
    
    // Hospital staff user (for hospital ID 1)
    const hospitalStaffUser: InsertUser = {
      name: "Hospital Staff",
      email: "staff@hospital.org",
      password: "password123",
      role: UserRole.HOSPITAL_STAFF,
      hospitalId: 1
    };
    this.createUser(hospitalStaffUser);
    
    // Regular user
    const regularUser: InsertUser = {
      name: "Regular User",
      email: "user@example.com",
      password: "password123",
      role: UserRole.USER,
      hospitalId: null
    };
    this.createUser(regularUser);
    
    // Sample hospitals
    const sampleHospitals: InsertHospital[] = [
      {
        name: "City General Hospital",
        address: "123 Main St, City Center",
        phone: "555-123-4567",
        email: "info@citygeneral.org",
        totalBeds: 120,
        availableBeds: 45,
        totalIcuBeds: 30,
        availableIcuBeds: 12,
        availableAmbulances: 5,
        hasOxygenSupply: true,
        latitude: 37.7849,
        longitude: -122.4294,
        status: "available",
        distance: 2.3
      },
      {
        name: "Westside Medical Center",
        address: "456 West Ave, Westside",
        phone: "555-987-6543",
        email: "contact@westsidemed.org",
        totalBeds: 80,
        availableBeds: 12,
        totalIcuBeds: 20,
        availableIcuBeds: 3,
        availableAmbulances: 3,
        hasOxygenSupply: true,
        latitude: 37.7649,
        longitude: -122.4394,
        status: "limited",
        distance: 3.8
      },
      {
        name: "North County Hospital",
        address: "789 North Blvd, Northside",
        phone: "555-456-7890",
        email: "info@northcounty.org",
        totalBeds: 50,
        availableBeds: 0,
        totalIcuBeds: 15,
        availableIcuBeds: 0,
        availableAmbulances: 1,
        hasOxygenSupply: false,
        latitude: 37.7949,
        longitude: -122.3994,
        status: "full",
        distance: 5.2
      },
      {
        name: "East Bay Medical",
        address: "321 East St, Eastside",
        phone: "555-789-0123",
        email: "contact@eastbaymed.org",
        totalBeds: 65,
        availableBeds: 28,
        totalIcuBeds: 18,
        availableIcuBeds: 8,
        availableAmbulances: 4,
        hasOxygenSupply: true,
        latitude: 37.8049,
        longitude: -122.2694,
        status: "available",
        distance: 4.7
      },
      {
        name: "South Community Hospital",
        address: "654 South Ave, Southside",
        phone: "555-321-6549",
        email: "info@southcomm.org",
        totalBeds: 75,
        availableBeds: 5,
        totalIcuBeds: 22,
        availableIcuBeds: 2,
        availableAmbulances: 2,
        hasOxygenSupply: true,
        latitude: 37.7349,
        longitude: -122.4094,
        status: "limited",
        distance: 6.1
      }
    ];
    
    // Add sample hospitals
    sampleHospitals.forEach(hospital => {
      this.createHospital(hospital);
    });
    
    // Sample resource requests
    const sampleRequests: ResourceRequest[] = [
      {
        requestorId: 1,
        requestorName: "Dr. Sarah Johnson",
        hospitalId: 1,
        hospitalName: "City General Hospital",
        resourceType: "ventilators",
        quantity: 5,
        urgency: "high",
        notes: "Needed for COVID-19 wing expansion"
      },
      {
        requestorId: 1,
        requestorName: "James Wilson",
        hospitalId: 2,
        hospitalName: "Westside Medical Center",
        resourceType: "ppe",
        quantity: 100,
        urgency: "medium",
        notes: "Current supplies running low"
      },
      {
        requestorId: 1,
        requestorName: "Dr. Michael Chen",
        hospitalId: 3,
        hospitalName: "North County Hospital",
        resourceType: "icuBeds",
        quantity: 10,
        urgency: "critical",
        notes: "Emergency situation - at capacity"
      }
    ];
    
    // Add sample resource requests
    sampleRequests.forEach(request => {
      this.createResourceRequest(request);
    });
  }
}

// Export storage instance
export const storage = new MemStorage();
