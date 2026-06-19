const bcrypt = require('bcryptjs');
const { createModel } = require('../services/createModel');

const User = createModel('users', 'User', {
  methods: {
    comparePassword(password) {
      return bcrypt.compare(password, this.password);
    }
  },
  beforeSave(document) {
    if (document.password && !String(document.password).startsWith('$2')) {
      document.password = bcrypt.hashSync(document.password, 10);
    }
    return document;
  }
});

module.exports = User;
