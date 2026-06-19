const fs = require('fs');
const path = require('path');
const Pass = require('../models/Pass');
const Appointment = require('../models/Appointment');
const Visitor = require('../models/Visitor');
const CheckLog = require('../models/CheckLog');
const User = require('../models/User');
const { buildPassCode, generatePassArtifacts } = require('../services/badgeService');
const { notifyVisitor } = require('../services/notificationService');
const QRCode = require('qrcode');

async function issuePass(req, res, next) {
  try {
    const { appointmentId, visitorId, validHours = 8 } = req.body;
    let appointment = null;
    let visitor = null;

    if (appointmentId) {
      appointment = await Appointment.findById(appointmentId).populate('host', 'name email organization');
      if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
      visitor = await Visitor.findById(appointment.visitor);
    } else if (visitorId) {
      visitor = await Visitor.findById(visitorId);
    }

    if (!visitor) {
      return res.status(404).json({ message: 'Visitor not found' });
    }

    const passCode = buildPassCode();
    const validUntil = new Date(Date.now() + Number(validHours) * 60 * 60 * 1000);
    const qrPayload = JSON.stringify({ passCode, visitorId: visitor._id.toString(), validUntil });

    const pass = await Pass.create({
      visitor: visitor._id,
      appointment: appointment?._id,
      passCode,
      qrPayload,
      issuedBy: req.user._id,
      validUntil
    });

    const artifacts = await generatePassArtifacts(pass, visitor, appointment || { organization: visitor.company || req.user.organization, host: req.user });
    pass.pdfPath = artifacts.pdfUrl;
    await pass.save();

    await notifyVisitor(visitor, 'Visitor pass issued', `Your pass code is ${passCode}. It is valid until ${validUntil.toLocaleString()}.`);

    res.status(201).json({
      pass: {
        ...pass.toObject(),
        qrDataUrl: artifacts.qrDataUrl,
        pdfUrl: artifacts.pdfUrl
      }
    });
  } catch (error) {
    next(error);
  }
}

async function listPasses(req, res, next) {
  try {
    const passes = await Pass.find()
      .populate('visitor')
      .populate('appointment')
      .populate('issuedBy', 'name email role')
      .sort({ createdAt: -1 })
      .limit(200);

    const enriched = await Promise.all(
      passes.map(async (pass) => ({
        ...pass.toObject(),
        qrDataUrl: await QRCode.toDataURL(pass.qrPayload, { width: 240, margin: 1 }),
        pdfUrl: pass.pdfPath
      }))
    );

    res.json({ passes: enriched });
  } catch (error) {
    next(error);
  }
}

async function scanPass(req, res, next) {
  try {
    const { qrPayload, action, location } = req.body;
    const payload = typeof qrPayload === 'string' ? JSON.parse(qrPayload) : qrPayload;
    const pass = await Pass.findOne({ passCode: payload.passCode }).populate('visitor');
    if (!pass) return res.status(404).json({ message: 'Pass not found' });

    if (new Date(pass.validUntil) < new Date()) {
      pass.status = 'expired';
      await pass.save();
      return res.status(400).json({ message: 'Pass expired' });
    }

    if (action === 'checkout') {
      pass.checkOutAt = new Date();
      pass.status = 'used';
    } else {
      pass.checkInAt = pass.checkInAt || new Date();
      pass.status = 'active';
    }

    await pass.save();

    await CheckLog.create({
      pass: pass._id,
      visitor: pass.visitor._id,
      operator: req.user._id,
      action: action === 'checkout' ? 'checkout' : 'checkin',
      location: location || 'Main Gate',
      scanData: JSON.stringify(payload)
    });

    res.json({ pass });
  } catch (error) {
    next(error);
  }
}

async function downloadPdf(req, res, next) {
  try {
    const pass = await Pass.findById(req.params.id);
    if (!pass || !pass.pdfPath) {
      return res.status(404).json({ message: 'PDF not available' });
    }

    const filePath = path.join(process.cwd(), pass.pdfPath.replace(/^\//, ''));
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'PDF file missing' });
    }

    res.download(filePath, `${pass.passCode}.pdf`);
  } catch (error) {
    next(error);
  }
}

module.exports = { issuePass, listPasses, scanPass, downloadPdf };
