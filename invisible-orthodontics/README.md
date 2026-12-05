# 隐形矫正科普视频项目

一句话说明：面向 B 站的隐形矫正科普讲解视频（16:9 横屏，约 3 分钟），讲清原理、流程与避坑要点；画面由 Remotion 工程代码合成，旁白为 AI 配音分段生成。

## 技术栈

- Remotion 4 + React + Three.js（合成与渲染在配套的 video-toolkit-app 工程中完成）
- AI 配音（分段 MP3 + 时间轴对齐）
- 字幕为软字幕（.srt 边车文件，不烧录进画面）

## 目录结构

- `storyboard.md` — 分镜脚本：8 段旁白全文与画面说明
- `audio/` — 旁白音频：8 段 MP3（seg1–seg8）与 `timing.md` 时长表
- `assets/dundee/` — 逐颗牙齿 3D 模型（GLB），来源为 Dundee 大学牙科学院开放模型（CC BY，商用须署名）
- `final-v4-*.srt` — 第四版软字幕文件
- `v4-build-notes.md`、`v3-notes.md` — 各版本制作记录
- `v4-verdict-checklist-2026-12-04.md`、`sensory-homework-2026-11-29.md` — 验收清单与感官打磨笔记

## 备注

成品视频（final-*.mp4）体积较大，不入库；需要时用 video-toolkit-app 工程本地渲染生成。
