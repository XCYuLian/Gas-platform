var database = require('./services/database')

App({
  onLaunch: function() {
    database.initMockData()
  }
})
