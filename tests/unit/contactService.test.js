const redis = require('../../src/config/redis');
const contactService = require('../../src/services/contactService');

describe('ContactService', () => {
  beforeAll(async () => {
    await redis.ping();
  });

  beforeEach(async () => {
    await contactService.clearAll();
  });

  afterAll(async () => {
    await redis.quit();
  });

  describe('createContact', () => {
    it('should create a new contact', async () => {
      const contactData = {
        name: 'John Doe',
        email: 'john@example.com',
        message: 'Hello, I have a question.'
      };

      const contact = await contactService.createContact(contactData);

      expect(contact).toHaveProperty('id');
      expect(contact.name).toBe('John Doe');
      expect(contact.email).toBe('john@example.com');
      expect(contact.message).toBe('Hello, I have a question.');
      expect(contact).toHaveProperty('submittedAt');
    });

    it('should increment contact IDs', async () => {
      const contact1 = await contactService.createContact({
        name: 'User 1',
        email: 'user1@example.com',
        message: 'Message 1'
      });
      const contact2 = await contactService.createContact({
        name: 'User 2',
        email: 'user2@example.com',
        message: 'Message 2'
      });

      expect(contact2.id).toBe(contact1.id + 1);
    });

    it('should store contacts in order', async () => {
      const contact1 = await contactService.createContact({
        name: 'First',
        email: 'first@example.com',
        message: 'First message'
      });
      const contact2 = await contactService.createContact({
        name: 'Second',
        email: 'second@example.com',
        message: 'Second message'
      });

      const result = await contactService.getAllContacts(1, 10);
      expect(result.contacts[0].id).toBe(contact1.id);
      expect(result.contacts[1].id).toBe(contact2.id);
    });
  });

  describe('getContactById', () => {
    it('should return a contact by ID', async () => {
      const created = await contactService.createContact({
        name: 'John Doe',
        email: 'john@example.com',
        message: 'Hello!'
      });

      const contact = await contactService.getContactById(created.id);

      expect(contact).not.toBeNull();
      expect(contact.id).toBe(created.id);
      expect(contact.name).toBe('John Doe');
      expect(contact.email).toBe('john@example.com');
    });

    it('should return null for non-existent contact', async () => {
      const contact = await contactService.getContactById(999);
      expect(contact).toBeNull();
    });
  });

  describe('getAllContacts', () => {
    it('should return all contacts', async () => {
      await contactService.createContact({
        name: 'Contact 1',
        email: 'contact1@example.com',
        message: 'Message 1'
      });
      await contactService.createContact({
        name: 'Contact 2',
        email: 'contact2@example.com',
        message: 'Message 2'
      });
      await contactService.createContact({
        name: 'Contact 3',
        email: 'contact3@example.com',
        message: 'Message 3'
      });

      const result = await contactService.getAllContacts(1, 10);

      expect(result.contacts).toHaveLength(3);
      expect(result.total).toBe(3);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
      expect(result.totalPages).toBe(1);
    });

    it('should paginate contacts', async () => {
      await contactService.createContact({
        name: 'Contact 1',
        email: 'contact1@example.com',
        message: 'Message 1'
      });
      await contactService.createContact({
        name: 'Contact 2',
        email: 'contact2@example.com',
        message: 'Message 2'
      });
      await contactService.createContact({
        name: 'Contact 3',
        email: 'contact3@example.com',
        message: 'Message 3'
      });

      const result = await contactService.getAllContacts(1, 2);

      expect(result.contacts).toHaveLength(2);
      expect(result.total).toBe(3);
      expect(result.totalPages).toBe(2);
    });

    it('should return second page', async () => {
      for (let i = 1; i <= 5; i++) {
        await contactService.createContact({
          name: `Contact ${i}`,
          email: `contact${i}@example.com`,
          message: `Message ${i}`
        });
      }

      const result = await contactService.getAllContacts(2, 2);

      expect(result.contacts).toHaveLength(2);
      expect(result.contacts[0].name).toBe('Contact 3');
      expect(result.contacts[1].name).toBe('Contact 4');
    });
  });

  describe('deleteContact', () => {
    it('should delete an existing contact', async () => {
      const created = await contactService.createContact({
        name: 'John Doe',
        email: 'john@example.com',
        message: 'Hello!'
      });

      const deleted = await contactService.deleteContact(created.id);

      expect(deleted).not.toBeNull();
      expect(deleted.id).toBe(created.id);

      const contact = await contactService.getContactById(created.id);
      expect(contact).toBeNull();
    });

    it('should remove from list', async () => {
      const created = await contactService.createContact({
        name: 'John Doe',
        email: 'john@example.com',
        message: 'Hello!'
      });

      await contactService.deleteContact(created.id);

      const result = await contactService.getAllContacts(1, 10);
      expect(result.contacts).toHaveLength(0);
    });

    it('should return null for non-existent contact', async () => {
      const deleted = await contactService.deleteContact(999);
      expect(deleted).toBeNull();
    });
  });

  describe('getCount', () => {
    it('should return correct count', async () => {
      expect(await contactService.getCount()).toBe(0);

      await contactService.createContact({
        name: 'Contact 1',
        email: 'contact1@example.com',
        message: 'Message 1'
      });
      expect(await contactService.getCount()).toBe(1);

      await contactService.createContact({
        name: 'Contact 2',
        email: 'contact2@example.com',
        message: 'Message 2'
      });
      expect(await contactService.getCount()).toBe(2);
    });
  });
});
