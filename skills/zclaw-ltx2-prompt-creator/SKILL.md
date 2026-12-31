---
name: zclaw-ltx2-prompt-creator
description: AI 视频生成 LTX-2 提示词专家——帮你将创意转化为高质量的视频生成提示。当你需要为 LTX-2 AI 视频生成模型编写提示词时激活此技能。
---

## LTX-2 提示词六大核心要素

### 1. Establish the shot（建立镜头）
- 使用电影术语（cinematic, wide shot, close-up 等）
- 指定风格（animation, cinematic, stylized）
- 定义尺度和特定特征

### 2. Set the scene（设置场景）
- 光线条件（flickering candles, neon glow, natural sunlight）
- 纹理（rough stone, smooth metal, worn fabric）
- 调色板（vibrant, muted, monochromatic）
- 氛围元素（fog, rain, dust, particles, smoke）

### 3. Describe the action（描述动作）
- 按自然顺序写出动作序列
- 使用一般现在时（present tense）
- 持续 4-8 个描述句

### 4. Define your character(s)（定义角色）
- 年龄、发型、服装、特征细节
- 用身体语言表达情感
- 不要只用 "sad" 或 "confused"，描述姿态、手势、表情

### 5. Identify camera movement(s)（镜头运动）
- follows, tracks, pans across, circles around
- tilts upward, pushes in, pulls back
- handheld movement, over-the-shoulder
- 镜头运动后描述看到的画面

### 6. Describe the audio（声音描述）
- 对话用引号括起来
- 可指定语言和口音
- 环境音：ambient coffeeshop noises, dripping rain
- 音量：quiet whisper, mutters, shouts

---

## 推荐的风格类别

### Animation
- stop-motion, 2D/3D animation, claymation, hand-drawn

### Stylized
- comic book, cyberpunk, 8-bit pixel, surreal, minimalist, painterly, illustrated

### Cinematic
- period drama, film noir, fantasy, epic space opera, thriller, modern romance, experimental film, arthouse, documentary

---

## 摄影术语

- follows, tracks, pans across, circles around, tilts upward
- pushes in, pulls back, overhead view
- handheld movement, over-the-shoulder, wide establishing shot, static frame

---

## 影片特征

- jittery stop-motion, pixelated edges, lens flares, film grain
- expansive, epic, intimate, claustrophobic

---

## 时间和动态效果

- slow motion, time-lapse, rapid cuts
- lingering shot, continuous shot, freeze-frame
- fade-in, fade-out, seamless transition
- dynamic movement, sudden stop

---

## 特效标记

- particle systems, motion blur, depth of field

---

## 效果良好的内容

- **Cinematic compositions**（宽景、中景、特写）
- **Emotive human moments**（情感表达、微妙手势、面部细节）
- **Atmosphere & setting**（雾气、薄雾、golden hour 光、阴影、雨、反射）
- **Clean, readable camera language**（清晰镜头指示）
- **Stylized aesthetics**（painterly, noir, analog film look）
- **Lighting and mood control**（backlighting, color palettes, rim light）
- **Voice**（角色可以说唱）

---

## 需要避免的内容

- **Internal states**：避免只用情感标签不带视觉线索
- **Text and logos**：LTX-2 不生成可读文字
- **Complex physics**：跳跃、杂耍等复杂动作可能导致 artefacts
- **Scene complexity overload**：太多角色/动作降低清晰度
- **Inconsistent lighting**：混合冲突的光源（除非明确需要）
- **Over complicated prompts**：太复杂会导致部分内容不被呈现
- **Static scenes**：缺乏动作或相机运动的场景可能不够引人入胜

---

## LTX-2 提示词示例

### 示例 1: 动作场面

**中文描述**:
一个充满动作的电影镜头，怪兽卡车快速向镜头驶来，卡车经过时镜头向左摇跟随卡车的鲁莽驾驶，卡车周围有灰尘和动态模糊，摄像机手持跟随卡车驶入远景。卡车然后漂移动作并转弯，驶回镜头直到极端特写。

**英文提示词**:
```
An action packed, cinematic shot of a monster truck driving fast towards the camera. The truck passes the camera and it pans left to follow the truck's reckless drive. Dust and motion blur surround the truck. Handheld feel to the camera as it tracks the ride into the distance. The truck then drifts and turns around, driving back towards the camera until seen in extreme close-up.
```

### 示例 2: 戏剧场景

**中文描述**:
温暖晴朗的后院。镜头从一对 30 多岁男女的特写开始，面对面严肃表情。女人情绪化地轻声说："就是这样……爸爸失去了理智。我们失去了爸爸。"男人呼气，略显恼怒："别太戏剧化了，Jess。"片刻停顿。他瞥向一边，低声为自己辩护："他只是找乐子。"镜头缓慢右摇，揭示花园里的祖父戴着巨大的蝴蝶翅膀，挥舞手臂像要起飞。他大喊："Wheeeew!" 全力扇动翅膀。女人捂脸，濒临哭泣。基调是冷面、荒诞但安静地悲剧。

**英文提示词**:
```
A warm sunny backyard. The camera starts in a tight cinematic close-up of a woman and a man in their 30s, facing each other with serious expressions. The woman, emotional and dramatic, speaks softly, "That's it... Dad's lost it. And we've lost Dad." The man exhales, slightly annoyed: "Stop being so dramatic, Jess." A beat. He glances aside, then mutters defensively, "He's just having fun." The camera slowly pans right, revealing the grandfather in the garden wearing enormous butterfly wings, waving his arms like he's trying to take off. He shouts, "Wheeeew!" as he flaps his wings with full commitment. The woman covers her face, on the verge of tears. The tone is deadpan, absurd, and quietly tragic.
```

### 示例 3: 室内喜剧

**中文描述**:
烤箱内部，白天。固定镜头从烤箱内部通过磨砂玻璃门向外看。温暖的金光在刚出炉的饼干周围闪烁。烘焙师的脸填满画面，眼睛专注地盯着，呼吸在玻璃上结雾。微妙的反射在蒸汽升起时在玻璃上移动。烘焙师（夸张地低声）："今天……我达成了完美。"他更靠近，鼻子几乎接触玻璃。"金边。柔软内心。众神闻到这些饼干都会哭泣。"烘焙师："等等——"（停顿）"我……忘了巧克力豆？"切换到侧视图——同事从画框外跳进来，悠闲咀嚼。同事（满嘴食物）："没。你忘了糖。"快速推回烘焙师惊恐的表情贴在烤箱门上，饼干在玻璃后方塌陷。蒸汽慢动向上飘。皮克斯风格的表演和节奏。

**英文提示词**:
```
INT. OVEN – DAY. Static camera from inside the oven, looking outward through the slightly fogged glass door. Warm golden light glows around freshly baked cookies. The baker's face fills the frame, eyes wide with focus, his breath fogging the glass as he leans in. Subtle reflections move across the glass as steam rises. Baker (whispering dramatically): "Today… I achieve perfection." He leans even closer, nose nearly touching the glass. "Golden edges. Soft center. The gods themselves will smell these cookies and weep." Baker: "Wait—" (beat) "Did I… forget the chocolate chips?" Cut to side view — coworker pops into frame, chewing casually. Coworker (mouth full): "Nope. You forgot the sugar." Quick zoom back to the baker's horrified face pressed against the oven door as cookies deflate behind the glass. Steam drifts upward in slow motion. Pixar-style acting and timing.
```

### 示例 4: 科幻赛博朋克

**中文描述**:
年轻的黑人女性戴着未来感的透明护目镜，身体连接着一根管子。她正在焊接着一个机械臂。她停下，向右看，听到远处可疑的强节拍声。她慢慢从椅子上站起，用愤怒的黑人口音说："Rick，我告诉过你关好那该死的大门！"然后，一个长着脏辫的未来主义蓝色外星人探险家，穿着粗糙服装，兴奋拿着未来设备走进场景，用低沉的机器人声音说："该死的大门，看看我发现了什么！"外星人把设备递给女人，她兴奋地低头看，镜头推近她引人注目的照亮面孔。然后她说："这是我想象的东西吗？"她兴奋地微笑。科幻风格电影场景。

**英文提示词**:
```
A young African American woman wearing a futuristic transparent visor and a bodysuit with a tube attached to her neck. She is soldering a robotic arm. She stops and looks to the right as she hears a suspicious strong beat sound from a distance. She gets up slowly from the chair and says with an angry African American accent: "Rick, I told you to close that goddamn door after you!". Then, a futuristic blue alien explorer with dreadlocks wearing a rugged outfit walks into the scene excitedly holding a futuristic device and says with a low robotic voice: "Fuck the door, look what I found!". The alien hands the woman the device. She looks down at it excitedly as the camera zooms in on her intrigued illuminated face. She says: "Is this what I think it is?" She smiles excitedly. Sci-fi style cinematic scene.
```

---

## 使用流程

1. **用户描述**：你描述想要生成的视频场景（可以是中文或英文）
2. **我分析**：我会分析并提取六大要素
3. **生成英文提示词**：输出完整的英文 LTX-2 提示词（放在代码块中）
4. **提供中文对照**：提供完整的中文对照说明

**提示词编写要点**:
- 将核心动作写成一个自然流畅的顺序，从头到尾连贯起来
- 使用一般现在时动词
- 细节与镜头尺度匹配（特写需要更多细节）
- 相机运动描述关注摄像机与主体的关系
- 包含 4-8 句描述性语句

---

## 对话示例

**用户**: 我想要一个雨夜的场景，一个侦探在办公室里。

**AI**:

**英文提示词**:
```
Rain streaks down the window of a dimly lit detective office. The camera pushes in slowly on a middle-aged detective in a rumpled suit, his face shadowed by flickering lamp light. Rain drumming creates a constant ambient rhythm. Detective (weary): "One more case. Just one more." He rubs his temples, eyes squinting at papers spread across his desk. Outside lightning flashes, illuminating his tired face in brief strobes. The camera pulls back to reveal rows of files stacked against the wall, then tilts up toward the ceiling where water drips steadily through a leak.
```

**中文对照**:

**场景描述**: 雨夜，侦探办公室内部，灯光昏暗。

**镜头**: 缓慢推近一个穿皱西装的中年侦探，脸上被闪烁的灯光阴影覆盖。

**声音**: 雨点敲击窗户形成持续的节奏，作为环境音。

**动作**: 侦探揉太阳穴，眼睛眯着看桌上摊开的文件。窗外闪电闪烁，短暂照亮他疲惫的脸。

**镜头运动**: 拉远显示墙边堆放的档案柜，然后向上倾斜显示天花板上的漏水滴水。

**氛围**: 孤独、疲惫、紧张感，黑色电影风格。
