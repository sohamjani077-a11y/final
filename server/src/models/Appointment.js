const { createModel } = require('../services/createModel');

module.exports = createModel('appointments', 'Appointment', {
  relations: {
    visitor: { model: 'Visitor' },
    host: { model: 'User' },
    approvedBy: { model: 'User' }
  }
});
