# 三阶魔方还原工具 - Web MVP 系统架构

## 1. 项目目标

第一版先做一个纯 Web 前端应用，完成从手动录入魔方状态到自动求解、再到 3D 动画引导用户还原的完整闭环。

第一版不包含相机识别和图片上传，后续可以在当前架构上扩展图像识别能力。

核心流程：

```text
用户打开网页
  -> 手动录入当前魔方六面颜色
  -> 3D 魔方同步展示当前状态
  -> 点击求解
  -> 程序校验魔方状态
  -> JS 求解算法生成还原步骤
  -> 用户点击下一步
  -> 3D 魔方执行一步还原动画
  -> 直到完成还原
```

## 2. 技术选型

推荐第一版使用以下技术栈：

```text
构建工具：Vite
前端框架：React
开发语言：TypeScript
3D 渲染：Three.js / react-three-fiber
状态管理：Zustand
求解算法：JS Kociemba / cubejs 类求解库
部署方式：Vercel / Netlify / GitHub Pages
```

选择 Web 纯前端的原因：

- 用户打开网页即可使用，不需要安装客户端。
- 后续接入相机、图片上传、Canvas 图像处理比较自然。
- Three.js 生态适合做 3D 魔方和旋转动画。
- 三阶魔方求解计算量不大，可以直接在浏览器内完成。
- 第一版不需要后端服务，部署成本低。

## 3. 系统架构

整体采用前端单页应用架构：

```text
Browser SPA
|
|-- UI 交互层
|   |-- 页面布局
|   |-- 六面手动录入
|   |-- 颜色选择器
|   |-- 求解按钮
|   |-- 步骤列表
|   |-- 下一步 / 重置控制
|
|-- 3D 展示层
|   |-- 27 个 cubelet 小方块
|   |-- 魔方面贴纸颜色
|   |-- 当前步骤高亮
|   |-- 单步旋转动画
|
|-- 状态管理层
|   |-- 当前魔方状态
|   |-- 当前选中颜色
|   |-- 当前选中面
|   |-- 求解结果
|   |-- 当前执行到第几步
|   |-- 是否正在播放动画
|
|-- 魔方领域逻辑层
|   |-- 魔方类型定义
|   |-- 颜色和面的映射
|   |-- 状态合法性校验
|   |-- move 解析
|   |-- move 应用和状态更新
|
|-- 求解器适配层
|   |-- 将 CubeState 转成求解器字符串
|   |-- 调用 JS 求解库
|   |-- 将求解结果解析成结构化步骤
|   |-- 转成中文说明
```

## 4. 推荐目录结构

```text
src/
  app/
    App.tsx
    main.tsx

  components/
    layout/
      MainLayout.tsx

    cube-input/
      CubeNetEditor.tsx
      FaceEditor.tsx
      FaceSelector.tsx
      ColorPalette.tsx

    cube-3d/
      CubeScene.tsx
      Cubelet.tsx
      CubeSticker.tsx
      MoveAnimator.tsx

    solution/
      SolvePanel.tsx
      SolutionSteps.tsx
      StepControls.tsx

  store/
    cubeStore.ts

  domain/
    cubeTypes.ts
    cubeConstants.ts
    cubeValidation.ts
    cubeTransforms.ts
    cubeMoves.ts
    moveNotation.ts

  solver/
    kociembaAdapter.ts
    solutionParser.ts

  utils/
    color.ts
```

各模块职责：

- `components/`：只负责页面展示和用户交互。
- `store/`：管理全局应用状态。
- `domain/`：放魔方状态、旋转、校验等纯逻辑，不依赖 React。
- `solver/`：封装求解器库，避免业务代码直接依赖具体求解库。
- `cube-3d/`：负责 3D 魔方渲染、动画和当前步骤高亮。

## 5. 核心数据模型

内部状态优先使用颜色模型，方便用户录入和 3D 展示。

```ts
export type CubeFace = 'U' | 'R' | 'F' | 'D' | 'L' | 'B';

export type CubeColor =
  | 'white'
  | 'yellow'
  | 'red'
  | 'orange'
  | 'blue'
  | 'green';

export type CubeState = Record<CubeFace, CubeColor[]>;
```

每个面有 9 个格子，顺序固定：

```text
0 1 2
3 4 5
6 7 8
```

示例：

```ts
const solvedCubeState: CubeState = {
  U: ['white', 'white', 'white', 'white', 'white', 'white', 'white', 'white', 'white'],
  R: ['red', 'red', 'red', 'red', 'red', 'red', 'red', 'red', 'red'],
  F: ['green', 'green', 'green', 'green', 'green', 'green', 'green', 'green', 'green'],
  D: ['yellow', 'yellow', 'yellow', 'yellow', 'yellow', 'yellow', 'yellow', 'yellow', 'yellow'],
  L: ['orange', 'orange', 'orange', 'orange', 'orange', 'orange', 'orange', 'orange', 'orange'],
  B: ['blue', 'blue', 'blue', 'blue', 'blue', 'blue', 'blue', 'blue', 'blue'],
};
```

求解器通常不直接接受颜色，而是接受面字符串，例如：

```text
UUUUUUUUURRRRRRRRRFFFFFFFFFDDDDDDDDDLLLLLLLLLBBBBBBBBB
```

因此需要在求解前根据中心块建立颜色到面的映射。

## 6. 应用状态设计

全局状态可以放在 Zustand 中：

```ts
type CubeAppState = {
  cubeState: CubeState;
  selectedFace: CubeFace;
  selectedColor: CubeColor;

  solutionMoves: Move[];
  currentStepIndex: number;
  isAnimating: boolean;

  setStickerColor: (face: CubeFace, index: number, color: CubeColor) => void;
  setSelectedFace: (face: CubeFace) => void;
  setSelectedColor: (color: CubeColor) => void;
  setSolutionMoves: (moves: Move[]) => void;
  goToNextStep: () => void;
  resetCube: () => void;
};
```

状态流转：

```text
用户选择颜色
  -> 更新 selectedColor
用户点击某个格子
  -> 更新 cubeState
  -> 2D 编辑器和 3D 魔方同步刷新
用户点击求解
  -> validateCubeState()
  -> cubeStateToSolverString()
  -> solveCube()
  -> parseSolution()
  -> 更新 solutionMoves
用户点击下一步
  -> 执行当前 move 动画
  -> 动画结束后更新 currentStepIndex
```

## 7. 求解器适配层

求解器适配层负责三件事：

1. 将内部颜色状态转换成求解器需要的字符串。
2. 调用 JS 求解库。
3. 将求解器输出的公式转成结构化步骤。

求解器输出通常类似：

```text
R U R' U' F2
```

解析后的结构建议如下：

```ts
export type MoveFace = 'U' | 'R' | 'F' | 'D' | 'L' | 'B';

export type Move = {
  raw: string;
  face: MoveFace;
  turns: 1 | 2;
  direction: 'clockwise' | 'counterclockwise';
  label: string;
};
```

中文说明示例：

```text
R   -> 右面顺时针转 90°
R'  -> 右面逆时针转 90°
R2  -> 右面旋转 180°
U   -> 上面顺时针转 90°
F2  -> 前面旋转 180°
```

说明中的顺时针和逆时针，统一约定为：正对着要转动的那个面来看。

## 8. 3D 魔方设计

因为第一版需要支持“用户点击一下，执行一步还原动画”，建议 3D 模型直接采用 27 个小方块的结构，而不是只渲染 6 个平面。

每个 cubelet 使用坐标表示位置：

```ts
type CubeletPosition = {
  x: -1 | 0 | 1;
  y: -1 | 0 | 1;
  z: -1 | 0 | 1;
};
```

坐标约定：

```text
x = -1 左层，x = 1 右层
y = -1 下层，y = 1 上层
z = -1 后层，z = 1 前层
```

move 到层的映射：

```text
R -> x = 1 的 9 个 cubelet，绕 x 轴旋转
L -> x = -1 的 9 个 cubelet，绕 x 轴旋转
U -> y = 1 的 9 个 cubelet，绕 y 轴旋转
D -> y = -1 的 9 个 cubelet，绕 y 轴旋转
F -> z = 1 的 9 个 cubelet，绕 z 轴旋转
B -> z = -1 的 9 个 cubelet，绕 z 轴旋转
```

动画执行流程：

```text
用户点击下一步
  -> 如果 isAnimating 为 true，忽略点击
  -> 读取 solutionMoves[currentStepIndex]
  -> 找到这一步要转动的 9 个 cubelet
  -> 临时放入一个 Three.js Group
  -> 对 Group 做 90° 或 180° 旋转动画
  -> 动画结束后更新 cubelet 坐标和朝向
  -> currentStepIndex + 1
```

第一版只需要支持向前播放。`上一步`、`自动播放`、`播放速度` 可以后续再加。

## 9. 状态合法性校验

第一版至少做基础校验：

- 每个面必须有 9 个格子。
- 六个中心块颜色不能重复。
- 每种颜色必须正好出现 9 次。
- 求解器返回错误时，提示用户检查录入状态。

更细的合法性校验可以后续加入：

- 检查角块颜色组合是否合法。
- 检查棱块颜色组合是否合法。
- 检查是否存在不可能的魔方状态。
- 尽量定位可能录错的格子。

## 10. MVP 功能范围

第一版必须包含：

- 六面手动录入。
- 颜色选择器。
- 3D 魔方展示。
- 基础状态校验。
- JS 求解算法接入。
- 还原步骤列表。
- 中文步骤说明。
- 点击“下一步”执行一步 3D 旋转动画。
- 重置为复原状态。

第一版暂不包含：

- 相机拍照识别。
- 图片上传识别。
- OpenCV 图像处理。
- 用户账号。
- 云端保存历史。
- 分享链接。
- 高级非法状态定位。

## 11. 推荐实现顺序

```text
1. 初始化 Vite + React + TypeScript 项目
2. 定义 cubeTypes 和 cubeConstants
3. 实现 solvedCubeState 和基础颜色配置
4. 实现 Zustand 全局状态
5. 实现六面 2D 手动录入界面
6. 实现 3D 静态魔方展示
7. 接入求解器并输出公式
8. 实现公式解析和中文步骤说明
9. 实现 27 cubelets 的 move 动画
10. 接入“下一步”按钮执行单步动画
11. 增加基础状态校验和错误提示
12. 优化 UI 和移动端适配
```

## 12. 后续扩展方向

当前架构可以自然扩展到拍照识别：

```text
相机 / 图片上传
  -> Canvas / OpenCV 识别六面颜色
  -> 生成 CubeState
  -> 用户确认和修正
  -> 复用现有校验、求解、3D 动画引导
```

后续可以新增模块：

```text
src/
  vision/
    imageLoader.ts
    gridDetector.ts
    colorSampler.ts
    colorClassifier.ts
```

因为核心数据结构是 `CubeState`，无论状态来自手动录入还是图像识别，都可以复用同一套求解和动画引导逻辑。
