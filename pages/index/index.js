// index.js
import replaceArr from '../../utils/fonts'
import textArr from '../../utils/text'
const app = getApp()

Page({
  data: {
    text: '',
    zh: '',
    zhShow: false,
    replacedText: [],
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
  onInputChange(e) {
    const value = e.detail.value
    this.setData({
      text: value,
      replacedText: replaceArr.map(i => i.fn(value))
    })
  },
  handleTextareaFocus() {
    this.setData({
      zhShow: false,
    })
  },
  onShareAppMessage() {
    console.log('onShareAppMessage')
    return {
      title: 'ꍏꋪ꓄ ꎇꂦꈤ꓄', // 自定义标题
      // path: '/pages/index/index', // 分享的路径
      // imageUrl: '/assets/share-image.png' // 可选，自定义分享的图片
    }
  },
  onLoad(options) {
    this.init(options)
    const that = this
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
      text = options.en.replace(/nbsp;/g, ' ')
      if (options.zh) {
        zh = options.zh
      }
    } else {
      text = textArr[randomIndex].en
      zh = textArr[randomIndex].zh
    }

    this.setData({
      zh,
    })

    const flip = text.split('').reverse().join('')
    // console.log(text, flip)
    const length = text.length
    let index = 0
    
    let replacedText = []
    const timer = setInterval(() => {
      if (index >= length) {
        that.setData({
          text,
          zhShow: true,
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
        clearInterval(timer)
        return
      }

      replacedText = replaceArr.map((i, ind) => {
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
      
  },
  onShow() {
    app.setNavigationBarColor(app.globalData.theme)
  }
})
