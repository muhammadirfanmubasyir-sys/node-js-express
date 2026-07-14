const express = require('express');
const router = express.Router();
const { validate, schemas } = require('../middleware/validate');
const { asyncHandler, ApiError } = require('../middleware/error');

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
  const { name, email, message } = req.body;

  // In production, you would:
  // 1. Save to database
  // 2. Send email notification
  // 3. Add to CRM system

  // Log the contact form submission
  console.log('Contact form submission:', { name, email, message });

  res.status(201).json({
    success: true,
    message: 'Thank you for your message! We will get back to you soon.',
    data: {
      name,
      email,
      submittedAt: new Date().toISOString()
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
