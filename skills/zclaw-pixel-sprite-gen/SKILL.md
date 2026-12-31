---
name: zclaw-pixel-sprite-gen
description: Generate, iterate, and deliver pixel-art game sprites as program-generated SVG + PNG (RPG character sheets: 8-direction sets, walk cycles, tiles, icons). Use whenever the user asks for pixel art, game sprites, sprite sheets, character sets for a game, 8-direction or top-down characters, chibi RPG sprites, retro-style game assets, or asks whether SVG/canvas can draw pixel art — even when the request is vague ("draw me a character for my game", "I need walking animation sprites"). Prefer this skill for any retro/pixel/sprite-sheet game-art request.
---

# Pixel Sprite Gen — 程序化像素图游戏素材

核心方法：**不要徒手描像素，写生成器脚本**。几何以数据（坐标/矩形/线）形式活在脚本里，改一个数字重新生成即可修正造型；八方向/多帧的一致性由共享函数 + 镜像保证；同一脚本同时产出 SVG（矢量、任意缩放清晰）与 PNG（引擎真正吃的位图）。

捆绑引擎 `scripts/spritekit.js`（零依赖 Node）：索引色画布类 `Cv`（rect/col/row/line/mirrorX/outline/bbox/centerH）、手写 PNG 编码器（zlib，无外部依赖）、SVG run-length 写入、ASCII 预览、放大网格预览。**永远不要重写这些管道代码。**

## 工作流程

1. **捕捉意图**（只问缺的）：单格尺寸（如 64×64）、方向/帧数、角色设定与调色板、输出格式（SVG/PNG/sheet）、目标引擎与显示倍率。用户给过参考图或旧 sheet 时沿用其约定（方向顺序、接地行、手性）。
2. **搭生成器**：复制 `examples/swordsman_8dir.js` 的结构——索引调色板 `PAL` → 每朝向一个视图函数 → 组装（镜像得相反方向）→ 写盘。视图函数内只写几何坐标；所有管道调用 spritekit。
3. **可视化迭代，绝不盲改**：跑脚本 → 用 read 工具看 3x `preview_grid.png`（**深色底**，否则白袍隐形）与 `preview_ascii.txt` → 改坐标 → 重跑。每个几何改动至少过一轮"看图"。没看过渲染结果不要交付。
4. **按目标倍率验收**：出 1x 横条或引擎内 mock，检查真实游戏尺寸下的可读性。3x 下清楚的 cue 在 1x 可能消失——斜向视图的区分度尤其要这样验。
5. **交付一套**：每方向 svg + png（透明底）、sheet（横条 + 网格）、README（方向顺序、接地行、手性约定、用法）。生成器留在仓库里作为唯一真相源：**改素材永远改脚本重新生成，不要手改导出文件**。

## 设计规则（速览）

完整清单与原因见 `references/design-rules.md`。最省迭代时间的几条：

- **有限索引调色板**；衣物用三调（亮/中/暗）做体积，不用抖动；一个饱和强调色（如剑穗红）提升可读性。
- **剪影优先**：方向区分 cue 必须在 silhouette 层面（见 design-rules 的斜向 cue 栈），特征级 1~2px 的差别在游戏尺寸下等于没有。
- **接地行统一**：所有朝向的靴底固定同一行，引擎翻转/切换时角色不会跳。
- **光学居中**：`centerH()` 按含描边包围盒水平居中，抵消武器等非对称质量。
- **镜像对**：只画唯一视图（如 S/SW/W/NW/N），镜像得 E/SE/NE；手性约定（武器在面朝侧 vs 真实右手）要选定并写进 README，因为镜像会悄悄翻转向 cues。
- **武器可读性**：3px 刃 + 可见 guard + 手.wrap 握柄 + 强调物；2px 细刃会读成手杖。
- **分离技巧**：相邻同质量色会视觉合并；用暗色内缘列或 1px 间隙分离（如刃的暗列贴白衣）；`outline()` 4-邻域自动描边免费给贴纸感。

## 踩坑清单（每条都换过真实迭代）

- 斜向与正向/背向"没有区别" → cue 太弱；按 design-rules 的 cue 栈补到剪影级。
- 细刃读成手杖 → 加宽到 3px 并加 guard/手/穗。
- 镜像悄悄翻转手性与不对称 cue → 约定写进文档，交付前逐对检查。
- 手改导出的 SVG/PNG → 回到脚本重新生成。
- 孪生视图函数（如斜正/斜背）有逐字相同的行：批量替换（replaceAll）会同时命中两者，逐函数编辑时先确认唯一性。
- 跨文件抄视图函数会手抄漂移（1px 偏移）：用"与已知正确输出逐字节比对"来验证提取/复制是否无损。

## 捆绑资源

- `scripts/spritekit.js` — 引擎（Cv / PNG 编码 / SVG 写入 / 预览工具）
- `examples/swordsman_8dir.js` — 完整 worked example：八方向 64×64 白衣剑客（输出已与交付素材逐字节一致，可作对照基准）
- `references/design-rules.md` — 设计规则全清单（比例/调色板/八向约定/斜向 cue/输出格式/迭代纪律）
- `evals/evals.json` — 测试 prompts（供后续改进本技能时复跑）
