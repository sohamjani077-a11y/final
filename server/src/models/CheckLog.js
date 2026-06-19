const { createModel } = require('../services/createModel');

module.exports = createModel('checkLogs', 'CheckLog', {
  relations: {
    pass: { model: 'Pass' },
    visitor: { model: 'Visitor' },
    operator: { model: 'User' }
  }
});
