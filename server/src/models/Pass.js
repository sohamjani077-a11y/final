const { createModel } = require('../services/createModel');

module.exports = createModel('passes', 'Pass', {
  relations: {
    visitor: { model: 'Visitor' },
    appointment: { model: 'Appointment' },
    issuedBy: { model: 'User' }
  }
});
