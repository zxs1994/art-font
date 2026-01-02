// index.js
import replaceArr from '../../utils/fonts'
import textArr from '../../utils/text'
// const app = getApp()
Page({
  data: {
    text: '',
    zh: '',
    zhCopy: '',
    zhShow: false,
    replacedText: [],
    timer: null,
    statusBarHeight: 0,
    showNav: true,
    options: {},
    rotateClass: ''
  },
  gotoLuck() {
    // 添加旋转类，触发动画
    this.setData({ rotateClass: 'rotate' })

    // 设置一个定时器，在动画完成后清除旋转类
    setTimeout(() => {
      this.setData({ rotateClass: '' })
    }, 500) // 动画持续 0.5 秒，与 CSS 动画时长保持一致

    wx.navigateToMiniProgram({
      appId: 'wx33f44f51ea5ac286', // 替换成目标小程序的 AppID
      path: 'pages/detail/detail',  // 目标小程序的页面路径（可选）
      // extraData: {
      //   foo: 'bar' // 向目标小程序传递的参数（可选）
      // },
      envVersion: 'release', // 目标小程序版本： 'release'（正式版），'trial'（体验版），'develop'（开发版）
      success(res) {
        // 跳转成功的回调
        console.log('跳转成功')
      },
      fail(err) {
        // 跳转失败的回调
        console.error('跳转失败', err)
      }
    })
  },
  copyText(event) {
    wx.setClipboardData({
      data: this.data.replacedText[event.currentTarget.dataset.index],
      success() {
        wx.showToast({
          title: '复制成功',
          icon: 'success'
        })
      },
      fail() {
        wx.showToast({
          title: '复制失败',
          icon: 'error'
        })
      }
    })
  },
  isFirstCharChinese(input) {
    return /^[\u4e00-\u9fff]/.test(input)
  },
  onTextareaChange(e) {
    const value = e.detail.value
    let arr = replaceArr
    if (this.isFirstCharChinese(value[0])) {
      // 自定义排序
      arr = replaceArr.filter(i => i.fn.displayName)
    }
    this.setData({
      text: value,
      replacedText: arr.map(i => i.fn(value))
    })
  },
  onInputChange(e) {
    const value = e.detail.value
    this.setData({
      zh: value,
    })
  },
  handleTextareaFocus() {
    if (this.data.timer) {
      clearInterval(this.data.timer)
      this.data.timer = null
      this.setData({
        text: '',
        zh: this.data.zhCopy === this.data.zh ? '' : this.data.zh,
        zhShow: true,
        replacedText: [],
      })
    }
  },
  onShareAppMessage() {
    console.log('onShareAppMessage')
    let path = '/pages/index/index'
    let title = '英文艺术字体 ꍏꋪ꓄ ꎇꂦꈤ꓄ 𖧥𖦪𖢧 𖨨𖥕ꛘ𖢧 𝔄𝔯𝔱 𝔣𝔬𝔫𝔱 𝒜𝓇𝓉 𝒻ℴ𝓃𝓉'
    if (this.data.text) {
      path = path + `?en=${encodeURIComponent(this.data.text)}`
      if (this.data.zh) {
        path = path + `&zh=${encodeURIComponent(this.data.zh)}`
        title = this.data.zh
      }
    }
    console.log(path)
    return {
      title, // 自定义标题
      path, // 分享的路径
      imageUrl: '../../img/share.png' // 可选，自定义分享的图片
    }
  },
  onReady() {
    this.init(this.data.options)
  },
  onLoad(options) {
    this.data.options = options
    const deviceInfo = wx.getDeviceInfo()
    const windowInfo = wx.getWindowInfo()

    const rect = wx.getMenuButtonBoundingClientRect()
    const safeAreaTop = windowInfo.safeArea.top

    const isAndroid = deviceInfo.platform === 'android'
    const isDevtools = deviceInfo.platform === 'devtools'
    const isIos = deviceInfo.platform === 'ios'

    const showNav =  isAndroid || isDevtools || isIos
    let height = '0px'
    if (showNav) {
      height = (rect.top - safeAreaTop) * 2 + rect.height + 'px'
    }
    console.log(height)
    console.log(deviceInfo, windowInfo)
    let bottomHeight = windowInfo.screenHeight - windowInfo.safeArea.bottom
    if (bottomHeight <= 0) {
      bottomHeight = '40rpx'
    } else {
      bottomHeight += 'px'
    }
    console.log(bottomHeight)
    this.setData({
      showNav,
      scrollViewHeight: `height: calc(100vh - ${height} - 240rpx - ${windowInfo.safeArea.top}px - ${bottomHeight});`
    })
    // console.log(deviceInfo)
  },
  onUnload(){
    console.log('onUnload')
    if (this.data.timer) {
      clearInterval(this.data.timer)
    }
  },
  onPullDownRefresh() {
    wx.stopPullDownRefresh() // 停止下拉刷新
    wx.redirectTo({
      url: '/pages/index/index' // 替换为当前页面的路径
    })
  },
  init(options) {
    console.log(options)

    const that = this
    let text
    let zh
    const randomIndex = Math.floor(Math.random() * textArr.length)
    // const randomIndex = 0
    if (options && options.en) {
      text = decodeURIComponent(options.en).replace(/nbsp;/g, " ")
      if (options.zh) {
        zh = decodeURIComponent(options.zh).replace(/nbsp;/g, " ")
      }
    } else {
      text = textArr[randomIndex].en
      zh = textArr[randomIndex].zh
    }
    if (zh) {

      this.setData({
        zh,
        zhCopy: zh
      })
    }

    const flip = text.split('').reverse().join('')
    // console.log(text, flip)
    const length = text.length
    let index = 0
    
    let replacedText = []
    this.data.timer = setInterval(() => {
      if (!this.data.timer) return
      if (index >= length) {
        that.setData({
          text,
          zhShow: zh ? true : false,
        })
        setTimeout(() => {
          that.setData({
            text: text.substr(0, index) + '│',
          }, () => {
            setTimeout(() => {
              that.setData({
                text,
              })
            }, 150)
          })
        }, 150)
        clearInterval(this.data.timer)
        return
      }
      let arr = replaceArr
      if (this.isFirstCharChinese(text[0])) {
        // 自定义排序
        arr = replaceArr.filter(i => i.fn.displayName)
      }
      replacedText = arr.map((i, ind) => {
        // console.log(text[index])
        if (i.fn.displayName === 'flipText') {
          return (replacedText[ind] || '') + i.fn(flip[index])
        } else {
          return (replacedText[ind] || '') + i.fn(text[index])
        }
      })
      index++
      that.setData({
        text: text.substr(0, index) + '│',
        replacedText,
      })

    }, 100)
    // console.log(this.data.timer)
  },
  // onShow() {
  //   app.setNavigationBarColor(app.globalData.theme)
  // }
})

  //   wx.getClipboardData({
  //     success(res) {
  //       console.log("粘贴板内容：", res)
  //       // 这里可以对 res.data（粘贴板内容）进行进一步处理
  //       that.setData({
  //         text: res.data
  //       })
  //       that.onInputChange({
  //         detail: {
  //           value: that.data.text
  //         }
  //       })
  //     },
  //     fail(err) {
  //       console.error("获取粘贴板失败：", err)
        
  //     }
  //   })