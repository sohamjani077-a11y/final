const User = require('../models/User');
const Visitor = require('../models/Visitor');
const Appointment = require('../models/Appointment');
const Pass = require('../models/Pass');
const CheckLog = require('../models/CheckLog');

async function summary(req, res, next) {
  try {
    const [users, visitors, appointments, passes, checkins, checkouts] = await Promise.all([
      User.countDocuments({ organization: req.user.organization }),
      Visitor.countDocuments(),
      Appointment.countDocuments(),
      Pass.countDocuments(),
      CheckLog.countDocuments({ action: 'checkin' }),
      CheckLog.countDocuments({ action: 'checkout' })
    ]);

    const recentLogs = await CheckLog.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('visitor', 'fullName email')
      .populate('operator', 'name role');

    res.json({
      summary: { users, visitors, appointments, passes, checkins, checkouts },
      recentLogs
    });
  } catch (error) {
    next(error);
  }
}

async function exportCsv(req, res, next) {
  try {
    const logs = await CheckLog.find().populate('visitor').populate('operator');
    const rows = ['action,visitor,operator,location,createdAt'];
    for (const log of logs) {
      rows.push([
        log.action,
        JSON.stringify(log.visitor?.fullName || ''),
        JSON.stringify(log.operator?.name || ''),
        JSON.stringify(log.location || ''),
        JSON.stringify(log.createdAt.toISOString())
      ].join(','));
    }

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="check-logs.csv"');
    res.send(rows.join('\n'));
  } catch (error) {
    next(error);
  }
}

module.exports = { summary, exportCsv };
