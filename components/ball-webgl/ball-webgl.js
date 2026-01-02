const { mat4 } = require('../../utils/gl-matrix-min.js') // 引入 gl-matrix
import { combined } from '../../utils/fonts'

Component({
  // properties: {
  //   characters: {
  //     type: Array,
  //     value: []
  //   }
  // },
  data: {
    characters: Array.from(new Set(combined.split(' '))).sort(() => 0.5 - Math.random()), // 去重并转为数组
    gl: null,
    program: null,
  },
  lifetimes: {
    ready() {
      this.initWebGL()
    },
    detached() {
      this.cleanupWebGL()
    }
  },
  methods: {
    // 初始化 WebGL
    initWebGL() {
      const query = wx.createSelectorQuery().in(this)
      query.select('#sphereCanvas')
        .node()
        .exec((res) => {
          console.log(res)
          const canvas = res[0].node
          const gl = canvas.getContext('webgl')
          this.setData({ gl })

          if (!gl) {
            console.error('WebGL not supported')
            return
          }

          // 初始化着色器和矩阵
          this.initShaders(gl)
          this.initSphere(gl)
          this.animate(canvas)
        })
    },

    // 初始化着色器
    initShaders(gl) {
      // 顶点和片段着色器代码
      const vertexShaderSource = `
        attribute vec3 position;
        uniform mat4 uModelViewMatrix;
        void main() {
          gl_Position = uModelViewMatrix * vec4(position, 1.0);
          gl_PointSize = 5.0; // 控制点大小
        }
      `

      const fragmentShaderSource = `
        precision mediump float;
        uniform vec4 uColor;
        void main() {
          gl_FragColor = uColor;
        }
      `

      const vertexShader = this.compileShader(gl, gl.VERTEX_SHADER, vertexShaderSource)
      const fragmentShader = this.compileShader(gl, gl.FRAGMENT_SHADER, fragmentShaderSource)
      
      const program = gl.createProgram()
      gl.attachShader(program, vertexShader)
      gl.attachShader(program, fragmentShader)
      gl.linkProgram(program)
      gl.useProgram(program)

      this.setData({ program })
    },

    // 编译着色器
    compileShader(gl, type, source) {
      const shader = gl.createShader(type)
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error(gl.getShaderInfoLog(shader))
        gl.deleteShader(shader)
        return null
      }
      return shader
    },

    // 初始化球面位置
    initSphere(gl) {
      const total = this.data.characters.length
      const radius = 150
      const positions = []

      this.data.characters.forEach((_, index) => {
        const offset = 2 / total
        const y = index * offset - 1 + offset / 2
        const r = Math.sqrt(1 - y * y)
        const phi = index * ((1 + Math.sqrt(5)) / 2) * Math.PI
        const x = Math.cos(phi) * r * radius
        const z = Math.sin(phi) * r * radius
        positions.push(x, y * radius, z)
      })

      const positionBuffer = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer)
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW)

      const positionLocation = gl.getAttribLocation(this.data.program, 'position')
      gl.vertexAttribPointer(positionLocation, 3, gl.FLOAT, false, 0, 0)
      gl.enableVertexAttribArray(positionLocation)

      this.setData({ positionBuffer })
    },

    // 动画循环
    animate(canvas) {
      const gl = this.data.gl
      const program = this.data.program

      const uModelViewMatrix = gl.getUniformLocation(program, 'uModelViewMatrix')
      const uColor = gl.getUniformLocation(program, 'uColor')

      const modelViewMatrix = mat4.create()
      let rotationAngle = 0

      const render = () => {
        rotationAngle += 0.01
        mat4.identity(modelViewMatrix)
        mat4.rotateY(modelViewMatrix, modelViewMatrix, rotationAngle)

        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
        gl.uniformMatrix4fv(uModelViewMatrix, false, modelViewMatrix)
        gl.uniform4f(uColor, 0.3, 0.6, 0.9, 1.0)

        gl.drawArrays(gl.POINTS, 0, this.data.characters.length)

        canvas.requestAnimationFrame(render)
      }

      gl.clearColor(0, 0, 0, 1)
      gl.enable(gl.DEPTH_TEST)
      render()
    },

    // 清理 WebGL
    cleanupWebGL() {
      const gl = this.data.gl
      if (gl) {
        gl.deleteBuffer(this.data.positionBuffer)
        gl.deleteProgram(this.data.program)
      }
    }
  }
})