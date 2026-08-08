const redis = require('../config/redis');

const CONTACT_PREFIX = 'contact:';
const CONTACTS_IDS_KEY = 'contacts:ids';
const CONTACTS_COUNTER_KEY = 'contacts:counter';

const contactService = {
  async getAllContacts(page = 1, limit = 10) {
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;

    const contactIds = await redis.lrange(CONTACTS_IDS_KEY, 0, -1);
    const total = contactIds.length;

    const slicedIds = contactIds.slice(startIndex, endIndex);
    const contacts = [];

    for (const id of slicedIds) {
      const contact = await redis.hgetall(`${CONTACT_PREFIX}${id}`);
      if (contact && contact.id) {
        contact.id = parseInt(contact.id, 10);
        contacts.push(contact);
      }
    }

    return {
      contacts,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  },

  async getContactById(id) {
    const contact = await redis.hgetall(`${CONTACT_PREFIX}${id}`);
    if (!contact || !contact.id) {
      return null;
    }
    contact.id = parseInt(contact.id, 10);
    return contact;
  },

  async createContact(contactData) {
    const id = await redis.incr(CONTACTS_COUNTER_KEY);

    const contact = {
      id,
      name: contactData.name,
      email: contactData.email,
      message: contactData.message,
      submittedAt: new Date().toISOString()
    };

    await redis.hmset(`${CONTACT_PREFIX}${id}`, contact);
    await redis.rpush(CONTACTS_IDS_KEY, id.toString());

    contact.id = parseInt(contact.id, 10);
    return contact;
  },

  async deleteContact(id) {
    const existingContact = await redis.hgetall(`${CONTACT_PREFIX}${id}`);
    if (!existingContact || !existingContact.id) {
      return null;
    }

    await redis.del(`${CONTACT_PREFIX}${id}`);
    await redis.lrem(CONTACTS_IDS_KEY, 0, id.toString());

    existingContact.id = parseInt(existingContact.id, 10);
    return existingContact;
  },

  async getCount() {
    return await redis.llen(CONTACTS_IDS_KEY);
  },

  async clearAll() {
    const contactIds = await redis.lrange(CONTACTS_IDS_KEY, 0, -1);
    for (const id of contactIds) {
      await redis.del(`${CONTACT_PREFIX}${id}`);
    }
    await redis.del(CONTACTS_IDS_KEY);
    await redis.del(CONTACTS_COUNTER_KEY);
  }
};

module.exports = contactService;
