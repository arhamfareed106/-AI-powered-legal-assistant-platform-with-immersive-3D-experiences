// Mock service to provide data in demo mode
import {
  mockUser,
  mockConversations,
  mockMessages,
  mockDocuments,
  mockCases,
  mockConsultations,
  mockPayments,
  mockAnalytics,
  mockNotifications,
  isDemoMode,
} from '../data/mockData';

// Helper to simulate API delay
const delay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms));

// Mock Chat Service
export const mockChatService = {
  async getConversations() {
    await delay();
    return { conversations: mockConversations };
  },

  async getConversation(conversationId) {
    await delay();
    const conversation = mockConversations.find(c => c.id === conversationId);
    return { conversation };
  },

  async createConversation(title) {
    await delay();
    const newConv = {
      id: `conv-${Date.now()}`,
      title: title || 'New Conversation',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      status: 'active',
      message_count: 0,
      last_message: null,
    };
    return { conversation: newConv };
  },

  async getMessages(conversationId) {
    await delay();
    const messages = mockMessages[conversationId] || [];
    return { messages };
  },

  async sendMessage(conversationId, content) {
    await delay(1000); // Longer delay to simulate AI processing
    
    const userMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    };

    // Generate a simple AI response
    const aiResponse = {
      id: `msg-${Date.now() + 1}`,
      role: 'assistant',
      content: generateDemoResponse(content),
      timestamp: new Date(Date.now() + 2000).toISOString(),
      metadata: { confidence: 0.89, sources: ['Legal Database', 'Case Law'] },
    };

    return { message: userMessage, aiResponse };
  },

  async archiveConversation(conversationId) {
    await delay();
    return { success: true, message: 'Conversation archived' };
  },

  async deleteConversation(conversationId) {
    await delay();
    return { success: true, message: 'Conversation deleted' };
  },
};

// Mock Document Service
export const mockDocumentService = {
  async getDocuments() {
    await delay();
    return { documents: mockDocuments };
  },

  async getDocument(documentId) {
    await delay();
    const document = mockDocuments.find(d => d.id === documentId);
    return { document };
  },

  async uploadDocument(file) {
    await delay(1500);
    const newDoc = {
      id: `doc-${Date.now()}`,
      title: file.name,
      type: 'contract',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      size: file.size,
      status: 'processing',
      is_public: false,
      summary: 'Document uploaded successfully. Analysis in progress...',
      risk_level: 'unknown',
      tags: ['uploaded'],
    };
    return { document: newDoc };
  },

  async analyzeDocument(documentId) {
    await delay(2000);
    return {
      analysis: {
        summary: 'This document contains standard legal terms and conditions.',
        key_points: [
          'Payment terms are clearly defined',
          'Termination clause includes 30-day notice',
          'Liability is limited to contract value',
        ],
        risk_level: 'Low',
        recommendations: [
          'Review indemnification clause with legal counsel',
          'Verify insurance requirements',
        ],
      },
    };
  },

  async deleteDocument(documentId) {
    await delay();
    return { success: true, message: 'Document deleted' };
  },
};

// Mock Case Service
export const mockCaseService = {
  async getCases() {
    await delay();
    return { cases: mockCases };
  },

  async getCase(caseId) {
    await delay();
    const caseData = mockCases.find(c => c.id === caseId);
    return { case: caseData };
  },

  async createCase(caseData) {
    await delay();
    const newCase = {
      id: `case-${Date.now()}`,
      ...caseData,
      status: 'active',
      filing_date: new Date().toISOString(),
      probability_success: 0.65,
    };
    return { case: newCase };
  },

  async updateCase(caseId, updates) {
    await delay();
    return { success: true, case: { ...updates } };
  },
};

// Mock Consultation Service
export const mockConsultationService = {
  async getConsultations() {
    await delay();
    return { consultations: mockConsultations };
  },

  async getConsultation(consultationId) {
    await delay();
    const consultation = mockConsultations.find(c => c.id === consultationId);
    return { consultation };
  },

  async bookConsultation(consultationData) {
    await delay();
    const newConsultation = {
      id: `consult-${Date.now()}`,
      ...consultationData,
      status: 'scheduled',
      lawyer: {
        id: 'lawyer-demo',
        name: 'Jane Doe',
        specialty: 'General Practice',
        rating: 4.9,
        experience_years: 10,
      },
      meeting_link: 'https://meet.ailawyer.com/demo-meeting',
      cost: 0,
    };
    return { consultation: newConsultation };
  },

  async cancelConsultation(consultationId) {
    await delay();
    return { success: true, message: 'Consultation cancelled' };
  },
};

// Mock Payment Service
export const mockPaymentService = {
  async getPayments() {
    await delay();
    return { payments: mockPayments };
  },

  async createPaymentIntent(amount) {
    await delay();
    return {
      clientSecret: 'demo_secret_' + Date.now(),
      paymentIntentId: 'pi_demo_' + Date.now(),
    };
  },

  async getSubscription() {
    await delay();
    return {
      subscription: {
        id: 'sub-demo',
        plan: 'premium',
        status: 'active',
        current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        cancel_at_period_end: false,
      },
    };
  },
};

// Mock Analytics Service
export const mockAnalyticsService = {
  async getAnalytics() {
    await delay();
    return { analytics: mockAnalytics };
  },

  async getDashboardStats() {
    await delay();
    return {
      stats: {
        totalCases: mockAnalytics.totalCases,
        activeCases: mockAnalytics.activeCases,
        totalDocuments: mockAnalytics.totalDocuments,
        upcomingConsultations: mockAnalytics.upcomingConsultations,
      },
    };
  },
};

// Mock Notification Service
export const mockNotificationService = {
  async getNotifications() {
    await delay();
    return { notifications: mockNotifications };
  },

  async markAsRead(notificationId) {
    await delay();
    return { success: true };
  },

  async markAllAsRead() {
    await delay();
    return { success: true };
  },
};

// Generate contextual demo responses
function generateDemoResponse(userMessage) {
  const lowerMessage = userMessage.toLowerCase();

  // Contract-related
  if (lowerMessage.includes('contract') || lowerMessage.includes('agreement')) {
    return `**Contract Analysis**\n\nBased on your question about contracts, here's what you should know:\n\n1. **Key Elements**: Every valid contract requires offer, acceptance, consideration, and mutual intent\n2. **Common Pitfalls**: Watch for ambiguous terms, missing signatures, and unclear termination clauses\n3. **Protection Tips**: Always review before signing, understand all terms, and keep copies\n\n📋 **Recommended Actions:**\n- Have the contract reviewed by legal counsel\n- Verify all parties have capacity to contract\n- Ensure consideration is clearly defined\n\n*This is demo mode. For real legal advice, consult with a licensed attorney.*`;
  }

  // Employment-related
  if (lowerMessage.includes('employ') || lowerMessage.includes('job') || lowerMessage.includes('work')) {
    return `**Employment Law Guidance**\n\nRegarding your employment question:\n\n✅ **Your Rights:**\n- Fair compensation for all hours worked\n- Safe working environment\n- Protection from discrimination\n- Reasonable accommodations if needed\n\n⚠️ **Common Issues:**\n- Non-compete agreements (review carefully)\n- Overtime eligibility\n- At-will employment vs. contract\n- Benefits and leave entitlements\n\n🎯 **Next Steps:**\n1. Review your employment agreement\n2. Document any concerns in writing\n3. Consult with an employment attorney if needed\n\n*Demo response - seek professional legal counsel for specific situations.*`;
  }

  // Intellectual Property
  if (lowerMessage.includes('trademark') || lowerMessage.includes('patent') || lowerMessage.includes('copyright') || lowerMessage.includes('ip')) {
    return `**Intellectual Property Protection**\n\n🎨 **IP Protection Overview:**\n\n**Trademarks** (™ / ®)\n- Protects brand names, logos, slogans\n- Registration provides nationwide rights\n- File with USPTO ($250-350 per class)\n\n**Copyrights** (©)\n- Protects original works of authorship\n- Automatic upon creation\n- Registration recommended for enforcement\n\n**Patents**\n- Protects inventions and processes\n- Requires formal application and examination\n- Duration: 20 years from filing\n\n💡 **Recommendations:**\n1. Conduct comprehensive search first\n2. Document creation/invention dates\n3. Consider provisional applications\n4. Work with IP attorney for complex matters\n\n*This is educational information in demo mode. Consult an IP attorney for specific guidance.*`;
  }

  // Real Estate
  if (lowerMessage.includes('real estate') || lowerMessage.includes('property') || lowerMessage.includes('house') || lowerMessage.includes('lease')) {
    return `**Real Estate Legal Guidance**\n\n🏠 **Property Transaction Essentials:**\n\n**For Buyers:**\n- Title search and insurance mandatory\n- Home inspection highly recommended\n- Review all disclosure documents\n- Understand contingencies\n\n**For Sellers:**\n- Full disclosure of known defects\n- Clear title required\n- Prepare necessary documents\n- Understand tax implications\n\n**For Tenants/Landlords:**\n- Written lease agreement essential\n- Know local landlord-tenant laws\n- Document property condition\n- Understand eviction procedures\n\n📝 **Critical Documents:**\n- Purchase agreement\n- Deed\n- Closing statement\n- Lease agreement\n\n*Demo guidance only. Real estate transactions require professional legal review.*`;
  }

  // Business Formation
  if (lowerMessage.includes('business') || lowerMessage.includes('startup') || lowerMessage.includes('llc') || lowerMessage.includes('corporation')) {
    return `**Business Formation Guide**\n\n🚀 **Entity Selection:**\n\n**LLC (Limited Liability Company)**\n✅ Pass-through taxation\n✅ Flexible management\n✅ Liability protection\n❌ Harder to raise VC funding\n\n**C-Corporation**\n✅ Preferred for investors\n✅ Unlimited shareholders\n✅ Stock options\n❌ Double taxation\n\n**S-Corporation**\n✅ Pass-through taxation\n✅ Corporate structure\n❌ Shareholder restrictions\n\n📊 **Formation Steps:**\n1. Choose entity type\n2. Select state of formation (consider Delaware)\n3. File formation documents\n4. Obtain EIN\n5. Create operating agreement/bylaws\n6. Open business bank account\n\n💼 **Don't Forget:**\n- Founder agreements\n- IP assignment\n- Vesting schedules\n- Banking and accounting setup\n\n*This is demo information. Consult a business attorney for your specific situation.*`;
  }

  // Default general response
  return `**Legal Guidance**\n\nThank you for your question. In demo mode, I can provide general information:\n\n📚 **General Legal Principles:**\n1. Always get agreements in writing\n2. Understand before you sign\n3. Keep detailed records\n4. Seek professional advice for important matters\n\n💡 **Resources:**\n- Review relevant laws in your jurisdiction\n- Consult with licensed attorneys\n- Document everything\n- Know your rights and obligations\n\n🎯 **Next Steps:**\n- For specific legal advice, schedule a consultation with a licensed attorney\n- Review any relevant documents carefully\n- Research applicable laws in your area\n\n*This is a demo response. For actual legal matters, please:*\n1. Sign up for full access\n2. Book a consultation with a real attorney\n3. Get personalized legal advice for your situation\n\n**Try asking about:**\n- Contract review\n- Employment issues\n- Business formation\n- Intellectual property\n- Real estate matters`;
}

// Check if demo mode is active
export const checkDemoMode = () => isDemoMode();
