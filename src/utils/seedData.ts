import {
  userService,
  franchiseService,
  clinicService,
  branchService,
  subscriptionService,
  agentService,
  customerService,
  conversationService,
  messageService,
} from '../services/firestore';
import { auth } from '../config/firebase';
import type { UserRole } from '../types';

// Seed data function
export const seedData = async () => {
  console.log('🌱 Starting to seed data...');

  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('ต้อง login ก่อนถึงจะ seed data ได้');
  }

  try {
    // 1. Update current user to Super Admin (if not already)
    const existingUser = await userService.getById(currentUser.uid);
    if (!existingUser) {
      await userService.create(currentUser.uid, {
        email: currentUser.email || '',
        displayName: currentUser.displayName || undefined,
        role: 'super_admin' as UserRole,
      });
    } else {
      await userService.update(currentUser.uid, {
        role: 'super_admin' as UserRole,
      });
    }
    console.log('✅ Updated current user to Super Admin');

    // 2. Create Franchise (using current user as owner)
    const franchise = await franchiseService.create({
      name: 'Beauty Clinic Group',
      ownerId: currentUser.uid,
      status: 'active',
    });
    console.log('✅ Created Franchise:', franchise.id);

    // Update current user with franchiseId
    await userService.update(currentUser.uid, {
      franchiseId: franchise.id,
      role: 'franchise_owner' as UserRole, // Change to franchise_owner
    });

    // 3. Create Clinic
    const clinic = await clinicService.create({
      franchiseId: franchise.id,
      name: 'คลินิคความงาม ABC สาขาเซ็นทรัล',
      address: '123 ถนนสุขุมวิท กรุงเทพฯ 10110',
      phone: '02-234-5678',
      email: 'info@beautyclinic.com',
      status: 'active',
    });
    console.log('✅ Created Clinic:', clinic.id);

    // 4. Create Branch
    const branch = await branchService.create({
      clinicId: clinic.id,
      name: 'สาขาสีลม',
      address: '123 ถนนสีลม กรุงเทพฯ 10500',
      phone: '02-123-4567',
      email: 'silom@beautyclinic.com',
      officeHours: {
        monday: { open: '09:00', close: '18:00' },
        tuesday: { open: '09:00', close: '18:00' },
        wednesday: { open: '09:00', close: '18:00' },
        thursday: { open: '09:00', close: '18:00' },
        friday: { open: '09:00', close: '18:00' },
        saturday: { open: '09:00', close: '17:00' },
        sunday: { open: '10:00', close: '16:00', closed: false },
      },
      services: [
        {
          id: 'service-1',
          name: 'ทำเล็บ',
          description: 'ทำเล็บมือและเท้า',
          price: 500,
          duration: 60,
          category: 'nail',
        },
        {
          id: 'service-2',
          name: 'ทำหน้า',
          description: 'ทำความสะอาดหน้าและบำรุง',
          price: 1500,
          duration: 90,
          category: 'facial',
        },
        {
          id: 'service-3',
          name: 'นวดตัว',
          description: 'นวดผ่อนคลาย',
          price: 1200,
          duration: 60,
          category: 'massage',
        },
      ],
      status: 'active',
    });
    console.log('✅ Created Branch:', branch.id);

    // Update current user with franchiseId, clinicId and branchId (for testing)
    // Keep role as super_admin but add IDs for testing
    await userService.update(currentUser.uid, {
      franchiseId: franchise.id,
      clinicId: clinic.id,
      branchId: branch.id,
      // Keep role as super_admin to see all data
    });

    // 5. Create Subscription (Pro Plan)
    await subscriptionService.create({
      franchiseId: franchise.id,
      planId: 'pro',
      status: 'active',
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days
    });
    console.log('✅ Created Subscription');

    // 6. Create AI Agents
    const agentTypes = ['general', 'followup', 'postcare', 'promotion', 'summary', 'insight'] as const;
    
    for (const agentType of agentTypes) {
      await agentService.create({
        branchId: branch.id,
        agentType,
        enabled: agentType === 'general' || agentType === 'followup',
        tone: 'friendly',
        officeHours: branch.officeHours,
        settings: {
          autoReply: true,
          followUpDelay: agentType === 'followup' ? 48 : 24,
        },
      });
    }
    console.log('✅ Created AI Agents');

    // 7. Create Customers
    const customers = [
      {
        name: 'สมหญิง ใจดี',
        phone: '081-234-5678',
        email: 'somying@example.com',
        channel: 'line' as const,
      },
      {
        name: 'สมชาย รักสวย',
        phone: '082-345-6789',
        email: 'somchai@example.com',
        channel: 'facebook' as const,
      },
      {
        name: 'มานี สวยงาม',
        phone: '083-456-7890',
        channel: 'web' as const,
      },
    ];

    const createdCustomers = [];
    for (const customerData of customers) {
      const customer = await customerService.create({
        branchId: branch.id,
        ...customerData,
      });
      createdCustomers.push(customer);
    }
    console.log('✅ Created Customers');

    // 8. Create Conversations
    const conversations = [];
    for (let i = 0; i < createdCustomers.length; i++) {
      const customer = createdCustomers[i];
      const statuses: Array<'new' | 'following' | 'booked' | 'done'> = ['new', 'following', 'booked'];
      const channels: Array<'web' | 'line' | 'facebook' | 'instagram' | 'tiktok'> = ['line', 'facebook', 'web'];
      
      const conversation = await conversationService.create({
        branchId: branch.id,
        customerId: customer.id,
        status: statuses[i] || 'new',
        channel: channels[i] || 'web',
        lastMessageAt: new Date(Date.now() - i * 3600000).toISOString(),
      });
      conversations.push(conversation);

      // Create messages for each conversation
      const messages = [
        {
          sender: 'user' as const,
          content: 'สวัสดีครับ อยากทราบราคาทำเล็บ',
        },
        {
          sender: 'ai' as const,
          content: 'สวัสดีค่ะ ขอบคุณที่สนใจบริการทำเล็บของเราค่ะ ราคาเริ่มต้นที่ 500 บาทค่ะ',
          agentType: 'general' as const,
        },
        {
          sender: 'user' as const,
          content: 'ใช้เวลานานแค่ไหนคะ',
        },
        {
          sender: 'ai' as const,
          content: 'ใช้เวลาประมาณ 60 นาทีค่ะ คุณต้องการจองนัดไหมคะ?',
          agentType: 'general' as const,
        },
      ];

      for (let j = 0; j < messages.length; j++) {
        const messageData: any = {
          conversationId: conversation.id,
          sender: messages[j].sender,
          content: messages[j].content,
        };
        
        // Only add agentType if sender is 'ai'
        if (messages[j].sender === 'ai' && 'agentType' in messages[j]) {
          messageData.agentType = messages[j].agentType;
        }
        
        await messageService.create(messageData);
      }
    }
    console.log('✅ Created Conversations and Messages');

    console.log('🎉 Seed data completed successfully!');
    console.log('\n📋 Summary:');
    console.log(`- Current User (Super Admin): ${currentUser.uid}`);
    console.log(`- Franchise: ${franchise.id}`);
    console.log(`- Clinic: ${clinic.id}`);
    console.log(`- Branch: ${branch.id}`);
    console.log(`- Customers: ${createdCustomers.length}`);
    console.log(`- Conversations: ${conversations.length}`);

    return {
      userId: currentUser.uid,
      franchiseId: franchise.id,
      clinicId: clinic.id,
      branchId: branch.id,
    };
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    throw error;
  }
};
