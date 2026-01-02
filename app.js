// app.js
App({
  onLaunch() {
    const systemInfo = wx.getAppBaseInfo()
    const theme = systemInfo.theme
    this.globalData.theme = theme // 存储当前主题
    this.setNavigationBarColor(theme)
    wx.onThemeChange((res) => {
      this.globalData.theme = res.theme
    })
  },
  globalData: {
    theme: 'light'
  },
  setNavigationBarColor(theme) {
    const isDarkMode = theme === 'dark'
    wx.setNavigationBarColor({
      frontColor: isDarkMode ? '#ffffff' : '#000000',
      backgroundColor: isDarkMode ? '#1A1A1A' : '#ffffff',
    })
  }
})
