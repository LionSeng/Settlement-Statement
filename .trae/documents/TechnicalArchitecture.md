## 1. Architecture Design
```mermaid
graph TD
  A[前端 React] --> B[Vite 构建工具]
  A --> C[Tailwind CSS]
  A --> D[Zustand 状态管理]
  A --> E[表单处理库]
  A --> F[下载功能]
  A --> G[本地存储]
  E --> H[表单验证]
  F --> I[PDF 生成]
  F --> J[Excel 生成]
  F --> K[Word 生成]
```

## 2. Technology Description
- 前端：React@18 + tailwindcss@3 + vite
- 初始化工具：vite-init
- 后端：无（使用本地存储和客户端生成）
- 状态管理：Zustand
- 表单处理：React Hook Form
- 验证：Yup
- 文档生成：html2pdf.js（PDF）、SheetJS（Excel）
- 图标：lucide-react

## 3. Route Definitions
| 路由 | 用途 |
|------|------|
| / | 首页，展示模板列表 |
| /form/:templateId | 表单填写页面 |
| /download | 下载页面，预览和下载生成的文档 |

## 4. API Definitions
- 无后端API，所有数据存储在本地

## 5. Server Architecture Diagram
- 无后端服务

## 6. Data Model
### 6.1 Data Model Definition
```mermaid
erDiagram
  TEMPLATE ||--o{ FORM_DATA : contains
  TEMPLATE { 
    string id
    string name
    string description
    string category
    string preview
    object fields
  }
  FORM_DATA {
    string templateId
    object data
    string createdAt
  }
```

### 6.2 Data Definition Language
- 本地存储结构：
  - templates: 存储模板信息
  - formData: 存储用户填写的表单数据

- 初始模板数据：
  ```javascript
  const initialTemplates = [
    {
      id: "invoice",
      name: "结算单",
      description: "用于向客户发送的结算单模板",
      category: "财务",
      preview: "invoice-preview.png",
      fields: [
        { name: "companyName", label: "公司名称", type: "text", required: true },
        { name: "clientName", label: "客户名称", type: "text", required: true },
        { name: "invoiceNumber", label: "发票编号", type: "text", required: true },
        { name: "date", label: "日期", type: "date", required: true },
        { name: "items", label: "项目", type: "array", required: true, items: [
          { name: "description", label: "描述", type: "text" },
          { name: "quantity", label: "数量", type: "number" },
          { name: "price", label: "单价", type: "number" }
        ]},
        { name: "total", label: "总计", type: "number", required: true }
      ]
    },
    {
      id: "contract",
      name: "合同模板",
      description: "标准合同模板",
      category: "法律",
      preview: "contract-preview.png",
      fields: [
        { name: "partyA", label: "甲方", type: "text", required: true },
        { name: "partyB", label: "乙方", type: "text", required: true },
        { name: "effectiveDate", label: "生效日期", type: "date", required: true },
        { name: "terms", label: "条款", type: "textarea", required: true }
      ]
    },
    {
      id: "report",
      name: "报告模板",
      description: "公司报告模板",
      category: "办公",
      preview: "report-preview.png",
      fields: [
        { name: "title", label: "标题", type: "text", required: true },
        { name: "author", label: "作者", type: "text", required: true },
        { name: "date", label: "日期", type: "date", required: true },
        { name: "content", label: "内容", type: "textarea", required: true }
      ]
    }
  ]
  ```