# 上汽通用五菱发展史（1958—2026）· 手绘造车日志

> 基于 [`ConardLi/garden-skills`](https://github.com/ConardLi/garden-skills/tree/main/skills/motion-showreel) 的 `motion-showreel` Skill，使用纯代码（HTML5 Canvas 2D 确定性逐帧渲染 + Node.js 合成音频）制作的 9:16 抖音竖屏历史纪实动效视频源码工程。

![成片 24 格抽帧总览](./qa/final/qa-sheet.png)

## 作品规格

| 项目 | 参数 |
| --- | --- |
| **主题** | 上汽通用五菱发展史（1958 柳州动力机械厂 → 2026 全球出海成果 & 华境S 旗舰上市） |
| **视觉风格** | **手绘造车日志**（暖棉纸底纹 + 铜版随形排线 + 局部放大细节圆框 + 透明手工淡彩） |
| **画幅与帧率** | `1080×1920`（9:16 抖音竖屏安全区优化），`30fps` |
| **时长与节拍** | `120.00 秒`（`120 BPM`，60 小节，1 拍 = 0.50s，1 小节 = 2.00s） |
| **声音方案** | AI 自主合成 120 BPM 原创 BGM（`score.bgm.mjs`）+ 同步手绘工业音效（`score.sfx.mjs`），中频为人声留白 |
| **口播与字幕** | 画面干净不烧录底部台词，配套交付时间轴精确对齐的 [`out/subtitles.srt`](./out/subtitles.srt) 与 [`voiceover-script.md`](./voiceover-script.md) 供后期自行配音 |

---

## 7 幕结构一览

| 幕次 | 时间区间 | 核心内容 |
| --- | --- | --- |
| **第 1 幕 · 起点** | `00:00 – 00:14` | 1958 柳州动力机械厂 → 1961 丰收 37 型拖拉机 → 1966 柳州拖拉机厂（全国八大） |
| **第 2 幕 · 破局** | `00:14 – 00:28` | 70 年代末农机滞销 → 1981 样车测绘 → 1982 首辆五菱微车试制 → 1985 柳州微型汽车厂 |
| **第 3 幕 · 淬炼与合资** | `00:28 – 00:44` | 1998 年产销 10 万辆 → 1999 承压与精益改革 → **2002.11.18 上汽通用五菱正式挂牌**（Drop 1 @ 38.0s） |
| **第 4 幕 · 万家灯火** | `00:44 – 01:02` | 2009 国内首家年产销破 100 万辆 → 2010 宝骏发布 & 五菱宏光上市 → 2015 破 200 万辆 |
| **第 5 幕 · 阵痛新物种** | `01:02 – 01:22` | 2017 宝骏 E100 & 印尼工厂 → 2019–2020 承压转型 → 76 小时全自动口罩机 → 宏光 MINIEV & 2022 智能岛 |
| **第 6 幕 · 乘风出海（升华一）** | `01:22 – 01:42` | 印尼建厂 + Air ev G20 + 2024 神炼电池 → 全球 300 万辆新能源 & 年销破百万 → 2025 出口 `266,868 台/套`、新能源 `+128.6%`、累计超 `142 万台/套` 覆盖 `104 个国家和地区`、2026 年 1–10 月海外破 `32 万台/套` |
| **第 7 幕 · 华境S 与终章（升华二）** | `01:42 – 02:00` | 1 拍呼吸静音后爆发（Drop 2 @ 102.0s）→ **2026.5.8 华境S 六座版上市**（携手华为乾崑、5235mm 车长 / 3105mm 轴距、乾崑辅助驾驶 + 鸿蒙座舱 5、11.25 五座版开启预订）→ **1958—2026 终章落版** |

---

## 目录说明

```text
.
├── index.html              # 120s 主渲染入口（暴露 window.DUR / window.render(t) / window.READY）
├── acts.js                 # 全部 7 幕确定性动画渲染逻辑
├── artwork.js              # 暖棉纸、铜版排线、手工淡彩、放大细节圈及各代车型矢量绘制引擎
├── timeline.js             # 120 BPM 音画共享时间表（SHOTS / T / CUES / HOLDS / DROPS）
├── motion.js               # 缓动、闭式弹簧、确定性噪声与画布工具
├── score.bgm.mjs           # 120 BPM 原创 BGM 合成器源码（D Dorian → Mixolydian → Lydian/Major）
├── score.sfx.mjs           # 同步手绘与工业拟音源码
├── editor.json             # 剪辑工作区双音轨配置
├── build.sh                # 一键重建与技术验收脚本
├── brief.md                # 结构化制作 Brief、风格规范与确认记录
├── voiceover-script.md     # 逐段后期配音脚本（约 470 字，含时间码与语气提示）
├── fonts/                  # 自托管 SIL OFL 开源思源宋体 / 思源黑体可变字体
├── out/
│   ├── poster.png          # 1080×1920 抖音封面图
│   └── subtitles.srt       # 25 句精确对齐的 SRT 字幕文件（MP4 大文件未入库，可按下方命令一键生成）
└── qa/
    ├── directions.png      # 前期 3 个风格方向对比图（最终选定方向 B）
    ├── review_log.md       # 技术检查（9/9 PASS）与人工审片记录
    ├── text.json           # 240 帧抖音竖屏文字框景检查结果（0 问题）
    └── final/              # 成片 24 格抽帧、手机尺寸抽帧、音频波形与频谱图
```

---

## 本地重建音轨与导出 MP4

本仓库不含 `.wav` 与高码率 `.mp4` 生成产物， clone 后配合 [`motion-showreel`](https://github.com/ConardLi/garden-skills/tree/main/skills/motion-showreel) 脚本即可完整重建（依赖 **Node.js 18+**、**ffmpeg**，并先在 `motion-showreel/scripts` 中跑一次 `sh setup.sh`）：

```bash
# 指向你本地的 motion-showreel Skill 路径
SKILL=/path/to/garden-skills/skills/motion-showreel

# 1. 合成 120 BPM 独立 BGM / SFX 分轨并混音至 audio/final.wav
node "$SKILL/scripts/audio.mjs" build score.bgm.mjs --out audio/bgm.wav
node "$SKILL/scripts/audio.mjs" build score.sfx.mjs --raw --out audio/sfx.wav
node "$SKILL/scripts/narration.mjs" mix . \
  --bgm audio/bgm.wav --bgm-source ai --bgm-gain 0.52 \
  --sfx audio/sfx.wav --sfx-source ai --sfx-gain 0.34 \
  --narration none --duration 120

# 2. 打开可视化剪辑工作区（可实时播放、独立调节 BGM/音效并一键导出 MP4）
node "$SKILL/scripts/editor.mjs" . --size 1080x1920 --fps 30 --grain 5 --workers 4

# 3. 或直接一键构建并执行全部 9 项技术验收
SKILL="$SKILL" sh build.sh --grain 5 --workers 4
```

---

## 风格探索与验收预览

<details>
<summary>点击展开：三方向风格对比与最终音频波形</summary>

### 前期三方向对比（最终选定方向 B）
![三方向风格对比](./qa/directions.png)

### 最终成片音频波形（含 38.0s 合资与 102.0s 华境S 两处呼吸静音与 Drop）
![最终成片音频波形](./qa/final/qa-audio-wave.png)

</details>

## 字体与致谢

- 字体使用 SIL Open Font License 1.1 开源字体 `Noto Serif SC` 与 `Noto Sans SC`。
- 渲染与验收工具链来自 [ConardLi/garden-skills (`motion-showreel`)](https://github.com/ConardLi/garden-skills/tree/main/skills/motion-showreel)。
