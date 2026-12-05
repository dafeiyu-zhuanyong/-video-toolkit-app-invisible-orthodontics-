# 视频工具箱 · Remotion 工程

一句话说明：用代码做视频的 Remotion 工程项目，承载科普讲解视频的动画合成、3D 演示与渲染流水线。

## 技术栈

- Remotion 4（@remotion/cli、@remotion/three）
- React 19 + TypeScript
- Three.js 生态：@react-three/fiber、@react-three/drei、@react-three/postprocessing、three.quarks
- Motion、Lottie（lottie-web）、Tweakpane

## 目录结构

- `src/` — 视频合成源码
  - 顶层组件：全片合成（FullVideo）、分段场景（segments）、原理演示（PrincipleScene）、字幕（captions）等
  - `src/v4/` — 第四版合成：手绘风 / 拼贴风分段、音画提示表（cues.json）、混音与渲染脚本
  - `src/shotcraft-trial/` — 镜头卡试渲染示例
- `public/` — 静态素材：牙齿 3D 模型（teeth）、纹理（textures）、音频素材（audio）
- `render-all.sh` — 批量渲染脚本
- `package.json` / `package-lock.json` — 依赖清单（`npm install` 还原）

## 备注

渲染产物（out/ 等目录与成品视频）不入库，由脚本本地生成。
