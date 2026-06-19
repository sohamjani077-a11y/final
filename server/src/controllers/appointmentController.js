const Appointment = require('../models/Appointment');
const Visitor = require('../models/Visitor');
const User = require('../models/User');
const { notifyVisitor } = require('../services/notificationService');

async function createPublicRequest(req, res, next) {
  try {
    const { visitor, hostEmail, scheduledAt, organization, note } = req.body;
    const host = await User.findOne({ email: hostEmail, role: { $in: ['admin', 'employee'] } });
    if (!host) {
      return res.status(404).json({ message: 'Host not found' });
    }

    const visitorDoc = await Visitor.create({
      fullName: visitor.fullName,
      email: visitor.email,
      phone: visitor.phone,
      company: visitor.company,
      purpose: visitor.purpose,
      photoUrl: visitor.photoUrl || '',
      idNumber: visitor.idNumber || '',
      createdBy: req.user?._id
    });

    const appointment = await Appointment.create({
      visitor: visitorDoc._id,
      host: host._id,
      organization: organization || host.organization,
      scheduledAt,
      note: note || '',
      status: 'pending'
    });

    await notifyVisitor(visitorDoc, 'Visitor request created', `Your request for ${new Date(scheduledAt).toLocaleString()} has been recorded.`);
    res.status(201).json({ appointment, visitor: visitorDoc });
  } catch (error) {
    next(error);
  }
}

async function createAppointment(req, res, next) {
  try {
    const { visitorId, hostId, organization, scheduledAt, note } = req.body;
    const appointment = await Appointment.create({
      visitor: visitorId,
      host: hostId,
      organization,
      scheduledAt,
      note,
      status: 'approved',
      approvedBy: req.user._id
    });

    res.status(201).json({ appointment });
  } catch (error) {
    next(error);
  }
}

async function listAppointments(req, res, next) {
  try {
    const appointments = await Appointment.find()
      .populate('visitor')
      .populate('host', 'name email role organization')
      .sort({ createdAt: -1 })
      .limit(200);
    res.json({ appointments });
  } catch (error) {
    next(error);
  }
}

async function updateStatus(req, res, next) {
  try {
    const { status } = req.body;
    const appointment = await Appointment.findById(req.params.id).populate('visitor');
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

    appointment.status = status;
    appointment.approvedBy = req.user._id;
    await appointment.save();

    if (appointment.visitor?.email) {
      await notifyVisitor(appointment.visitor, `Appointment ${status}`, `Your appointment has been ${status}.`);
    }

    res.json({ appointment });
  } catch (error) {
    next(error);
  }
}

module.exports = { createPublicRequest, createAppointment, listAppointments, updateStatus };
