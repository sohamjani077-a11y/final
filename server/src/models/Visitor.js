const { createModel } = require('../services/createModel');

module.exports = createModel('visitors', 'Visitor', {
  relations: {
    createdBy: { model: 'User' }
  }
});
