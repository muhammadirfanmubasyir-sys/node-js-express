const express = require('express');
const router = express.Router();
const { validate, schemas } = require('../middleware/validate');
const { asyncHandler } = require('../middleware/error');
const contactService = require('../services/contactService');
const { logger } = require('../utils/logger');

/**
 * @swagger
 * /api/contact:
 *   post:
 *     summary: Submit contact form
 *     tags: [Contact]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ContactInput'
 *     responses:
 *       201:
 *         description: Contact form submitted successfully
 *       400:
 *         description: Validation error
 */
router.post('/', validate(schemas.contact), asyncHandler(async (req, res) => {
  logger.info('Contact POST: Submitting contact form', { name: req.body.name, email: req.body.email });
  const { name, email, message } = req.body;

  const contact = await contactService.createContact({ name, email, message });

  logger.info('Contact POST: Contact form submitted successfully', { id: contact.id, name, email });
  res.status(201).json({
    success: true,
    message: 'Thank you for your message! We will get back to you soon.',
    data: {
      id: contact.id,
      name,
      email,
      submittedAt: contact.submittedAt
    }
  });
}));

/**
 * @swagger
 * /api/contact:
 *   get:
 *     summary: Get contact information
 *     tags: [Contact]
 *     responses:
 *       200:
 *         description: Successful response
 */
router.get('/', asyncHandler(async (req, res) => {
  logger.info('Contact GET: Fetching contact information');
  res.json({
    success: true,
    data: {
      company: 'Node.js Express App',
      email: 'contact@example.com',
      phone: '+1 (555) 123-4567',
      address: {
        street: '123 Main Street',
        city: 'New York',
        state: 'NY',
        zipCode: '10001',
        country: 'USA'
      },
      social: {
        twitter: '@nodeexpress',
        github: 'node-express-app'
      },
      workingHours: {
        monday: '9:00 AM - 5:00 PM',
        tuesday: '9:00 AM - 5:00 PM',
        wednesday: '9:00 AM - 5:00 PM',
        thursday: '9:00 AM - 5:00 PM',
        friday: '9:00 AM - 5:00 PM',
        saturday: 'Closed',
        sunday: 'Closed'
      }
    }
  });
}));

module.exports = router;
