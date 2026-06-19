const User = require('../models/User');
const Visitor = require('../models/Visitor');
const Appointment = require('../models/Appointment');
const Pass = require('../models/Pass');
const CheckLog = require('../models/CheckLog');
const { buildPassCode, generatePassArtifacts } = require('./badgeService');

async function seedDemoData() {
  await Promise.all([
    User.deleteMany({}),
    Visitor.deleteMany({}),
    Appointment.deleteMany({}),
    Pass.deleteMany({}),
    CheckLog.deleteMany({})
  ]);

  const admin = await User.create({
    name: 'Ava Admin',
    email: 'admin@acme.com',
    password: 'Password123!',
    role: 'admin',
    organization: 'Acme Towers',
    phone: '+15550000001'
  });

  const security = await User.create({
    name: 'Sam Security',
    email: 'security@acme.com',
    password: 'Password123!',
    role: 'security',
    organization: 'Acme Towers',
    phone: '+15550000002'
  });

  const employee = await User.create({
    name: 'Eli Employee',
    email: 'employee@acme.com',
    password: 'Password123!',
    role: 'employee',
    organization: 'Acme Towers',
    phone: '+15550000003'
  });

  const visitor = await Visitor.create({
    fullName: 'Jordan Visitor',
    email: 'jordan@example.com',
    phone: '+15550000004',
    company: 'Northwind Labs',
    purpose: 'Project review',
    photoUrl: '',
    createdBy: admin._id
  });

  const appointment = await Appointment.create({
    visitor: visitor._id,
    host: employee._id,
    organization: 'Acme Towers',
    scheduledAt: new Date(Date.now() + 2 * 60 * 60 * 1000),
    status: 'approved',
    note: 'Bring ID badge',
    approvedBy: admin._id
  });

  const passCode = buildPassCode();
  const pass = await Pass.create({
    visitor: visitor._id,
    appointment: appointment._id,
    passCode,
    qrPayload: JSON.stringify({ passCode, visitorId: visitor._id.toString() }),
    issuedBy: security._id,
    validUntil: new Date(Date.now() + 8 * 60 * 60 * 1000)
  });

  const artifacts = await generatePassArtifacts(pass, visitor, { organization: 'Acme Towers', host: employee });
  pass.pdfPath = artifacts.pdfUrl;
  await pass.save();

  await CheckLog.create({
    pass: pass._id,
    visitor: visitor._id,
    operator: security._id,
    action: 'checkin',
    location: 'Lobby Gate',
    scanData: pass.qrPayload
  });

  return {
    admin,
    security,
    employee,
    visitor,
    appointment,
    pass
  };
}

module.exports = { seedDemoData };
