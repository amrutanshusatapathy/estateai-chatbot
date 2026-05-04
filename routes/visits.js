/**
 * Property Visit Scheduling Routes
 * Endpoints for booking and managing property visits
 */

const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { v4: uuidv4 } = require('uuid');

/**
 * POST /api/visits/schedule
 * Schedule a property visit
 * 
 * Body Parameters:
 * - propertyId: Property ID (required)
 * - visitorName: Name of visitor (required)
 * - visitorEmail: Email address (required)
 * - visitorPhone: Phone number (required)
 * - preferredDate: Preferred date (YYYY-MM-DD) (required)
 * - preferredTime: Preferred time (HH:MM) (required)
 * - numberOfPeople: Number of people visiting (default 2)
 * - specialRequests: Any special requests (optional)
 */
router.post('/schedule', (req, res) => {
  try {
    const {
      propertyId,
      visitorName,
      visitorEmail,
      visitorPhone,
      preferredDate,
      preferredTime,
      numberOfPeople = 2,
      specialRequests
    } = req.body;

    // Validate required fields
    if (!propertyId || !visitorName || !visitorEmail || !visitorPhone || !preferredDate || !preferredTime) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields'
      });
    }

    // Verify property exists
    const property = db.getPropertyById(propertyId);
    if (!property) {
      return res.status(404).json({
        success: false,
        error: 'Property not found'
      });
    }

    // Create visit record
    const visit = {
      id: `visit_${uuidv4()}`,
      propertyId,
      propertyTitle: property.title,
      propertyLocation: property.location,
      visitorName,
      visitorEmail,
      visitorPhone,
      preferredDate,
      preferredTime,
      numberOfPeople,
      specialRequests,
      status: 'scheduled',
      createdAt: new Date(),
      confirmedAt: null,
      cancelledAt: null
    };

    const scheduledVisit = db.scheduleVisit(visit);

    res.status(201).json({
      success: true,
      message: 'Visit scheduled successfully',
      data: scheduledVisit,
      confirmationMessage: `Your visit to ${property.title} has been scheduled for ${preferredDate} at ${preferredTime}. \n\nConfirmation has been sent to ${visitorEmail}.`,
      agentContact: property.agent
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/visits
 * Get all visits (admin)
 * 
 * Query Parameters:
 * - status: Filter by status (scheduled, confirmed, cancelled)
 * - propertyId: Filter by property
 * - date: Filter by date (YYYY-MM-DD)
 */
router.get('/', (req, res) => {
  try {
    const { status, propertyId, date } = req.query;

    let visits = db.getAllVisits();

    if (status) visits = visits.filter(v => v.status === status);
    if (propertyId) visits = visits.filter(v => v.propertyId === propertyId);
    if (date) visits = visits.filter(v => v.preferredDate === date);

    res.json({
      success: true,
      data: visits,
      count: visits.length
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/visits/user/:userId
 * Get visits for a specific user
 * 
 * Parameters:
 * - userId: User ID
 */
router.get('/user/:userId', (req, res) => {
  try {
    const visits = db.getVisitsByUser(req.params.userId);

    res.json({
      success: true,
      data: visits,
      count: visits.length
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/visits/:visitId
 * Get specific visit details
 * 
 * Parameters:
 * - visitId: Visit ID
 */
router.get('/:visitId', (req, res) => {
  try {
    const visits = db.getAllVisits();
    const visit = visits.find(v => v.id === req.params.visitId);

    if (!visit) {
      return res.status(404).json({
        success: false,
        error: 'Visit not found'
      });
    }

    res.json({
      success: true,
      data: visit
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * PUT /api/visits/:visitId/confirm
 * Confirm a scheduled visit
 * 
 * Parameters:
 * - visitId: Visit ID (required)
 */
router.put('/:visitId/confirm', (req, res) => {
  try {
    const visits = db.getAllVisits();
    const visit = visits.find(v => v.id === req.params.visitId);

    if (!visit) {
      return res.status(404).json({
        success: false,
        error: 'Visit not found'
      });
    }

    visit.status = 'confirmed';
    visit.confirmedAt = new Date();

    res.json({
      success: true,
      message: 'Visit confirmed successfully',
      data: visit
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * PUT /api/visits/:visitId/cancel
 * Cancel a visit
 * 
 * Parameters:
 * - visitId: Visit ID (required)
 * 
 * Body Parameters:
 * - cancelReason: Reason for cancellation (optional)
 */
router.put('/:visitId/cancel', (req, res) => {
  try {
    const { cancelReason } = req.body;
    const visits = db.getAllVisits();
    const visit = visits.find(v => v.id === req.params.visitId);

    if (!visit) {
      return res.status(404).json({
        success: false,
        error: 'Visit not found'
      });
    }

    if (visit.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        error: 'Visit is already cancelled'
      });
    }

    visit.status = 'cancelled';
    visit.cancelledAt = new Date();
    visit.cancelReason = cancelReason || 'User cancelled';

    res.json({
      success: true,
      message: 'Visit cancelled successfully',
      data: visit
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/visits/availability/:propertyId
 * Get available time slots for a property
 * 
 * Parameters:
 * - propertyId: Property ID (required)
 * 
 * Query Parameters:
 * - date: Date to check availability (YYYY-MM-DD)
 */
router.get('/availability/:propertyId', (req, res) => {
  try {
    const { date } = req.query;
    const propertyId = req.params.propertyId;

    // Verify property exists
    const property = db.getPropertyById(propertyId);
    if (!property) {
      return res.status(404).json({
        success: false,
        error: 'Property not found'
      });
    }

    // Generate available time slots (9 AM to 6 PM, 1-hour slots)
    const slots = [];
    for (let hour = 9; hour < 18; hour++) {
      slots.push({
        time: `${hour.toString().padStart(2, '0')}:00`,
        available: true,
        propertyId
      });
    }

    res.json({
      success: true,
      propertyId,
      date: date || new Date().toISOString().split('T')[0],
      availableSlots: slots,
      message: 'Select any available time slot to schedule a visit'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/visits/bulk-schedule
 * Schedule multiple visits (for admin/agent)
 * 
 * Body Parameters:
 * - visits: Array of visit objects
 */
router.post('/bulk-schedule', (req, res) => {
  try {
    const { visits: visitsToSchedule } = req.body;

    if (!Array.isArray(visitsToSchedule)) {
      return res.status(400).json({
        success: false,
        error: 'Visits should be an array'
      });
    }

    const scheduled = [];
    const failed = [];

    visitsToSchedule.forEach((visit, index) => {
      try {
        const scheduledVisit = db.scheduleVisit({
          ...visit,
          id: `visit_${uuidv4()}`,
          status: 'scheduled',
          createdAt: new Date()
        });
        scheduled.push(scheduledVisit);
      } catch (error) {
        failed.push({ index, error: error.message });
      }
    });

    res.json({
      success: failed.length === 0,
      scheduled: scheduled.length,
      failed: failed.length,
      data: {
        scheduledVisits: scheduled,
        failedAttempts: failed
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;
