---
title: WorldForge — 技术实现计划
type: tech-plan
tags: [worldforge, 技术, 架构, 实现计划]
status: 待执行
version: 0.1
created: 2026-04-17
last_updated: 2026-04-17
version_notes: "0.2 — 部署方案从 Vercel 改为 Cloudflare Pages（全球覆盖更好，长期更便宜）"
---

# WorldForge — 技术实现计划

> 配套文档：[[worldforge-prd]]

---

## 技术栈选型

| 层 | 选型 | 选择理由 |
|----|------|----------|
| 框架 | Next.js 14+（App Router）+ TypeScript | 全栈一体，前后端共享类型，Cloudflare Pages 支持完整 |
| 数据库 + Auth + Storage | Supabase | PostgreSQL + 认证 + 文件存储一包搞定，自带 Row Level Security，未来接 AI 方便 |
| 富文本编辑器 | TipTap | 支持自定义节点和 Mention 扩展，内容存为 JSON（利于未来 AI 读取），TypeScript 原生支持 |
| 图谱可视化 | react-force-graph | 轻量，支持力导向图交互，适合 100–500 节点规模 |
| 样式 | Tailwind CSS | 快速迭代，避免样式命名负担 |
| 部署 | Cloudflare Pages | 全球 200+ 边缘节点覆盖（含中国友好），无限带宽免费额度，付费后比 Vercel 便宜 4x |

> **部署方案备注**：Supabase 免费套餐（500MB DB / 1GB Storage / 5万 MAU）在 MVP 阶段完全够用，无需付费。规模增长后再评估是否迁移或升级。Vercel 作为备选方案，若 Cloudflare Pages 出现兼容问题可随时切换。

---

## 数据库设计

### 表结构

```sql
-- ①故事 Vault
CREATE TABLE vaults (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id     UUID REFERENCES auth.users NOT NULL,
  name         TEXT NOT NULL,
  description  TEXT,
  cover_image_url TEXT,
  is_public    BOOLEAN DEFAULT false,
  created_at   TIMESTAMPTZ DEFAULT now(),
  updated_at   TIMESTAMPTZ DEFAULT now()
);

-- ②词条分类（支持无限层级，parent_id 自引用）
CREATE TABLE entry_types (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vault_id   UUID REFERENCES vaults NOT NULL,
  name       TEXT NOT NULL,
  parent_id  UUID REFERENCES entry_types,   -- null = 顶级类型
  color      TEXT,                           -- 十六进制色值，用于图谱节点颜色
  icon       TEXT,                           -- emoji 或图标名
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ③自定义属性定义（entry_type_id 为 null = 对 vault 内所有词条生效）
CREATE TABLE property_definitions (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vault_id       UUID REFERENCES vaults NOT NULL,
  entry_type_id  UUID REFERENCES entry_types,  -- null = 全局属性
  name           TEXT NOT NULL,
  field_type     TEXT NOT NULL,  -- text | number | date | url | select
  options        JSONB,          -- 仅 select 类型使用，存选项列表
  sort_order     INT DEFAULT 0,
  created_at     TIMESTAMPTZ DEFAULT now()
);

-- ④词条/卡片
CREATE TABLE entries (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vault_id          UUID REFERENCES vaults NOT NULL,
  entry_type_id     UUID REFERENCES entry_types,
  title             TEXT NOT NULL,
  profile_image_url TEXT,
  content           JSONB,   -- TipTap 的 JSON 格式内容
  created_at        TIMESTAMPTZ DEFAULT now(),
  updated_at        TIMESTAMPTZ DEFAULT now()
);

-- ⑤属性值（每个词条的具体属性数据）
CREATE TABLE property_values (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entry_id              UUID REFERENCES entries NOT NULL,
  property_definition_id UUID REFERENCES property_definitions NOT NULL,
  value                 JSONB NOT NULL,
  UNIQUE(entry_id, property_definition_id)
);

-- ⑥词条间连接（只存单向，查询时取双向）
CREATE TABLE entry_links (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vault_id         UUID REFERENCES vaults NOT NULL,
  source_entry_id  UUID REFERENCES entries NOT NULL,
  target_entry_id  UUID REFERENCES entries NOT NULL,
  label            TEXT,   -- 关系描述，如"盟友"、"父子"
  created_at       TIMESTAMPTZ DEFAULT now(),
  UNIQUE(source_entry_id, target_entry_id)
);
```

### Row Level Security（RLS）策略

- **私密 vault**：只有 `owner_id = auth.uid()` 才能读写
- **公开 vault**：任何人可读（包括未登录），只有 owner 可写
- **词条/属性/链接**：继承 vault 的访问控制

---

## 项目目录结构

```
worldforge/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── signup/page.tsx
│   ├── dashboard/
│   │   └── page.tsx                  # 用户的 vault 列表
│   └── vault/[vaultId]/
│       ├── page.tsx                  # Vault 首页（词条网格 + 类型导航）
│       ├── entries/
│       │   ├── new/page.tsx          # 新建词条
│       │   └── [entryId]/
│       │       ├── page.tsx          # Reader mode（只读）
│       │       └── edit/page.tsx     # Editor mode（编辑）
│       ├── graph/page.tsx            # 关系图谱
│       └── settings/page.tsx         # Vault 设置、词条类型管理
├── app/api/
│   ├── vaults/route.ts
│   ├── vaults/[id]/route.ts
│   ├── entries/route.ts
│   ├── entries/[id]/route.ts
│   ├── entry-types/route.ts
│   ├── property-definitions/route.ts
│   └── entry-links/route.ts
├── components/
│   ├── editor/
│   │   ├── TipTapEditor.tsx           # 主编辑器组件
│   │   ├── EntryMentionExtension.ts   # 词条内联跳转扩展
│   │   └── Toolbar.tsx
│   ├── entry/
│   │   ├── EntryCard.tsx             # 词条卡片（列表视图）
│   │   ├── EntryProfileImage.tsx     # Profile 图片上传/展示
│   │   ├── PropertyForm.tsx          # 属性表单
│   │   └── RelatedEntries.tsx        # 底部相关词条列表
│   ├── graph/
│   │   └── VaultGraph.tsx            # react-force-graph 封装
│   └── vault/
│       ├── VaultCard.tsx
│       ├── EntryTypeTree.tsx          # 左侧类型树形导航（递归组件）
│       └── EntryGrid.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts                 # 浏览器端 Supabase client
│   │   ├── server.ts                 # 服务端 Supabase client（Server Components）
│   │   └── middleware.ts             # Auth session 刷新
│   └── db/
│       ├── vaults.ts                 # vault 相关查询函数
│       ├── entries.ts                # 词条相关查询函数
│       ├── entry-types.ts
│       └── entry-links.ts            # 链接查询（含双向合并逻辑）
├── types/
│   └── index.ts                      # 所有 TypeScript 类型定义
└── middleware.ts                     # Next.js Auth 中间件
```

---

## 分阶段实现计划

### Phase 1 — 基础骨架（前置条件）

1. `npx create-next-app@latest worldforge --typescript --tailwind --eslint --app`
2. 安装依赖：`@supabase/supabase-js @supabase/ssr`
3. 配置 Supabase 项目：创建数据库表 + RLS 策略
4. 实现 Auth 流程：注册、登录、登出、Session 持久化
5. `middleware.ts`：未登录用户重定向到 `/login`
6. Dashboard 页面：列出用户的 vault，支持创建新 vault

**产出验证：** 能注册 → 登录 → 看到空的 Dashboard → 创建第一个 vault

---

### Phase 2 — 词条系统核心

5. 词条类型（EntryType）管理 UI：
   - Vault settings 页面里创建类型
   - 支持设置父类型（下拉选择已有类型）
   - 支持设置颜色
6. 自定义属性定义（PropertyDefinition）管理：
   - 在 EntryType 管理界面里，为每个类型添加属性字段
   - 支持字段类型：文本、数字、日期、URL
7. 词条 CRUD：
   - 新建词条：选类型 → 填标题 → 保存
   - Vault 首页展示词条网格
   - EntryTypeTree 左侧导航（递归组件按层级展示类型）
8. Profile 图片上传：
   - 使用 Supabase Storage
   - 上传后更新 `entries.profile_image_url`
9. 属性值填写和展示：
   - PropertyForm 组件根据该词条类型的属性定义动态渲染表单
   - Reader mode 展示属性键值对

**产出验证：** 创建"角色"类型 → 定义"生日/身高"属性 → 创建带图片的角色词条 → 填写属性值 → 切换到 reader mode 查看

---

### Phase 3 — 富文本编辑器

10. 集成 TipTap：
    - 安装 `@tiptap/react @tiptap/pm @tiptap/starter-kit`
    - 基础工具栏：标题1/2、粗体、斜体、列表、分割线
    - 内容存为 TipTap JSON 格式保存到 `entries.content`
11. EntryMention 扩展：
    - 输入 `[[` 触发搜索弹窗，搜索同 vault 的词条
    - 选中后在编辑器中插入 `EntryMention` 节点
    - Reader mode 渲染为可点击跳转链接
12. Editor / Reader mode 切换：
    - URL 区分：`/vault/[id]/entries/[id]`（reader）vs `/vault/[id]/entries/[id]/edit`（editor）
    - 或同一页面通过 state 切换（更流畅，推荐）

**产出验证：** 在词条内容里写 `[[` 搜索另一个词条 → 选中 → 保存 → reader mode 看到可点击链接 → 跳转成功

---

### Phase 4 — 词条链接 + 图谱

13. 手动建立词条链接：
    - 在词条编辑页有"添加关联"按钮
    - 搜索同 vault 词条，选中后写入 `entry_links`
    - 可填写关系描述（label）
14. 相关词条列表：
    - 词条底部展示 RelatedEntries 组件
    - 查询：`source_entry_id = id OR target_entry_id = id`
15. 图谱页面 `/vault/[id]/graph`：
    - 安装 `react-force-graph`
    - 查询 vault 的所有 entries 和 entry_links
    - 渲染 force graph，节点颜色用 entry_type 的 color
    - 节点点击跳转到词条 reader mode
16. （P1）自动 mention 检测：
    - 富文本保存时，扫描纯文本内容是否包含已有词条名
    - 有匹配则提示"是否添加链接到 [词条名]？"

**产出验证：** 创建 3 个词条 → 建立链接 → 打开图谱看到节点和边 → 点击节点跳转 → 词条底部看到相关词条

---

### Phase 5 — 分享与搜索

17. 公开 vault 分享：
    - Vault 设置里切换 is_public
    - Supabase RLS：public vault 的 entries 对未登录用户可读
    - 未登录访问公开 vault 时显示 reader-only 视图，隐藏编辑按钮
18. 词条搜索与筛选：
    - Vault 首页顶部搜索框（按标题模糊搜索）
    - 点击左侧 EntryTypeTree 按类型筛选

**产出验证：** 将 vault 设为公开 → 复制链接 → 无痕窗口打开 → 可以浏览词条但无法编辑

---

## 关键技术实现细节

### TipTap EntryMention 扩展

- 监听 `[[` 字符触发 suggestion 弹窗
- 弹窗调用 `/api/entries?vault_id=xxx&search=query` 实时搜索
- 选中后插入自定义节点：`{type: "entryMention", attrs: {entryId, title}}`
- Reader mode 渲染：`<a href="/vault/[vaultId]/entries/[entryId]">[title]</a>`

### 词条链接的双向查询

```typescript
// lib/db/entry-links.ts
async function getRelatedEntries(entryId: string) {
  const { data } = await supabase
    .from('entry_links')
    .select('*, source:entries!source_entry_id(*), target:entries!target_entry_id(*)')
    .or(`source_entry_id.eq.${entryId},target_entry_id.eq.${entryId}`)
  // 合并 source 和 target，过滤掉自身
  return data.map(link =>
    link.source_entry_id === entryId ? link.target : link.source
  )
}
```

### EntryTypeTree 递归组件

```typescript
// 递归渲染树形结构
function EntryTypeNode({ type, allTypes, depth }) {
  const children = allTypes.filter(t => t.parent_id === type.id)
  return (
    <div style={{ paddingLeft: depth * 12 }}>
      <TypeLabel type={type} />
      {children.map(child => (
        <EntryTypeNode key={child.id} type={child} allTypes={allTypes} depth={depth + 1} />
      ))}
    </div>
  )
}
```

---

## 环境配置

```bash
# .env.local
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

Supabase Storage bucket：`entry-images`（公开读取权限）

---

## 待决定的技术问题

| # | 问题 | 倾向方案 |
|---|------|----------|
| 1 | 词条属性定义是"每个 EntryType 独立"还是"vault 全局共用"？ | 每个 EntryType 独立定义，更灵活 |
| 2 | Editor/Reader mode 用 URL 区分还是同一页面 state？ | 同一页面 state（体验更流畅，URL 不变） |
| 3 | 图谱节点点击是弹出侧边栏预览还是直接跳转？ | 直接跳转（MVP 先简单） |
