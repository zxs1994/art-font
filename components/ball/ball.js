// components/ball.js
import { combined } from '../../utils/fonts'
Component({

  /**
   * 组件的属性列表
   */
  properties: {

  },

  /**
   * 组件的初始数据
   */
  data: {
    characters: [],
    transforms: [],
  },

  lifetimes: {
    async attached() {
      const deviceInfo = wx.getDeviceInfo()
      const isAndroid = deviceInfo.platform === 'android'
    
      // 初始化去重和随机排序后的字符数组
      let arr = Array.from(new Set(combined.split(' '))).sort(() => 0.5 - Math.random())
    
      // 初始化模型级别的处理函数
      const updateCharacters = (divisor, level) => {
        const length = Math.ceil(arr.length / divisor)
        this.setData({
          characters: divisor > 1 ? arr.slice(0, length) : arr
        })
        this.initSpherePositions(level)
      }
      // updateCharacters(5, 2)
      // return
      try {
        const res = wx.getDeviceBenchmarkInfo
          ? await new Promise((resolve, reject) => {
              wx.getDeviceBenchmarkInfo({
                success: resolve,
                fail: reject
              })
            })
          : { modelLevel: isAndroid ? 3 : 1 }
    
        // 根据设备性能级别调整显示内容
        if (res.modelLevel === 3) {
          updateCharacters(20, 2)
        } else if (res.modelLevel === 2 && isAndroid) {
          updateCharacters(5, 2)
        } else {
          updateCharacters(1, 1)
        }
      } catch (e) {
        // 如果发生错误，根据设备平台选择默认模型级别
        isAndroid ? updateCharacters(20, 3) : updateCharacters(1, 1)
      }
    }
  },
  /**
   * 组件的方法列表
   */
  methods: {
    initSpherePositions(modelLevel = 1) {
      const transforms = []
      const total = this.data.characters.length
      // 球体半径
      const radius = 140 / (modelLevel === 1 ? 1 : modelLevel === 2 ? 1.5 : 2)
      this.data.characters.forEach((_, index) => {
        const offset = 2 / total
        const y = (index * offset - 1 + offset / 2).toFixed(2)
        const r = Math.sqrt(1 - y * y).toFixed(2)
    
        const phi = index * ((1 + Math.sqrt(5)) / 2) * Math.PI
        const x = (Math.cos(phi) * r * radius).toFixed(2)
        const z = (Math.sin(phi) * r * radius).toFixed(2)
    
        // 计算字符贴合球面所需的旋转角度
        const rotateY = (Math.atan2(x, z) * (180 / Math.PI)).toFixed(2)
        const rotateX = (-Math.asin(y) * (180 / Math.PI)).toFixed(2) // 使用负值确保字符朝向正确
        const rotateZ = 0 // 确保字符不会倾斜
    
        // 设置字符的位置和旋转，使其贴合在球面上
        transforms.push(`transform: translate3d(${x}px, ${(y * radius).toFixed(2)}px, ${z}px) rotateY(${rotateY}deg) rotateX(${rotateX}deg) rotateZ(${rotateZ}deg)`)
      })
    
      this.setData({ transforms })
      // console.log(this.data)
    },
  }
})