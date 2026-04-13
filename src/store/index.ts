import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// 模板类型定义
export interface TemplateField {
  name: string;
  label: string;
  type: string;
  required?: boolean;
  items?: TemplateField[];
}

export interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  preview: string;
  fields: TemplateField[];
}

export interface FormData {
  templateId: string;
  data: Record<string, any>;
  createdAt: string;
}

// 公司和客户类型定义
export interface Company {
  id: string;
  userId: string;
  name: string;
  address?: string;
  contact?: string;
  phone?: string;
  email?: string;
  taxId?: string;
  bankName?: string;
  bankAccount?: string;
}

export interface Customer {
  id: string;
  userId: string;
  name: string;
  address?: string;
  contact?: string;
  phone?: string;
  email?: string;
}

interface FormStore {
  templates: Template[];
  currentTemplate: Template | null;
  formData: Record<string, any>;
  companies: Company[];
  customers: Customer[];
  setCurrentTemplate: (template: Template) => void;
  setFormData: (data: Record<string, any>) => void;
  resetFormData: () => void;
  addCompany: (company: Omit<Company, 'id' | 'userId'>, userId: string) => void;
  updateCompany: (company: Company) => void;
  deleteCompany: (id: string, userId: string) => void;
  getCompaniesByUser: (userId: string) => Company[];
  addCustomer: (customer: Omit<Customer, 'id' | 'userId'>, userId: string) => void;
  updateCustomer: (customer: Customer) => void;
  deleteCustomer: (id: string, userId: string) => void;
  getCustomersByUser: (userId: string) => Customer[];
  extractCompanyInfo: (text: string) => Omit<Company, 'id' | 'userId'>;
}

// 初始模板数据
const initialTemplates: Template[] = [
  {
      id: "invoice",
      name: "验收结算单",
      description: "用于项目验收的结算单模板",
      category: "财务",
      preview: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=invoice%20template%20preview&image_size=square",
      fields: [
        { name: "companyName", label: "甲方", type: "text", required: true },
        { name: "clientName", label: "乙方", type: "text", required: true },
        { name: "甲方验收负责人", label: "验收负责人", type: "text", required: true },
        { name: "甲方联系电话", label: "联系电话", type: "text", required: true },
        { name: "乙方负责人", label: "法定代表人或项目负责人", type: "text", required: true },
        { name: "乙方联系电话", label: "联系电话", type: "text", required: true },
        { name: "项目名称", label: "项目名称", type: "text", required: true },
        { name: "项目编号", label: "项目编号", type: "text", required: true },
        { name: "合同金额", label: "合同/订单金额", type: "text", required: true },
        { name: "执行地点", label: "执行地点", type: "text", required: true },
        { name: "开始时间", label: "实际执行开始时间", type: "date", required: true },
        { name: "结束时间", label: "实际执行结束时间", type: "date", required: true },
        { name: "验收完成日期", label: "验收完成日期", type: "date", required: true },
        { 
          name: "items", 
          label: "本次验收内容及金额", 
          type: "array", 
          required: true, 
          items: [
            { name: "description", label: "交付内容/服务", type: "text" },
            { name: "提交数量", label: "提交数量", type: "text" },
            { name: "验收合格数量", label: "验收合格数量", type: "text" },
            { name: "单价", label: "单价 (元/含税)", type: "text" },
            { name: "验收金额", label: "验收金额 (元)", type: "text" }
          ]
        },
        { name: "总计", label: "合计", type: "text", required: true },
        { name: "验收结论", label: "验收结论", type: "textarea", required: true },
        { name: "甲方签字", label: "甲方验收负责人签字", type: "text" },
        { name: "乙方签字", label: "乙方法定代表人或项目负责人签字", type: "text" },
        { name: "甲方盖章", label: "甲方盖章", type: "text" },
        { name: "乙方盖章", label: "乙方盖章", type: "text" },
        { name: "签字日期", label: "日期", type: "date", required: true }
      ]
    },
  {
    id: "contract",
    name: "合同模板",
    description: "标准合同模板",
    category: "法律",
    preview: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=contract%20template%20preview&image_size=square",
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
    preview: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=report%20template%20preview&image_size=square",
    fields: [
      { name: "title", label: "标题", type: "text", required: true },
      { name: "author", label: "作者", type: "text", required: true },
      { name: "date", label: "日期", type: "date", required: true },
      { name: "content", label: "内容", type: "textarea", required: true }
    ]
  }
];

export const useFormStore = create<FormStore>()(
  persist(
    (set, get) => ({
      templates: initialTemplates,
      currentTemplate: null,
      formData: {},
      companies: [],
      customers: [],
      setCurrentTemplate: (template) => set({ currentTemplate: template, formData: {} }),
      setFormData: (data) => set({ formData: data }),
      resetFormData: () => set({ formData: {} }),
      addCompany: (company, userId) => set((state) => ({
        companies: [...state.companies, { ...company, id: Date.now().toString(), userId }]
      })),
      updateCompany: (updatedCompany) => set((state) => ({
        companies: state.companies.map(company => 
          company.id === updatedCompany.id ? updatedCompany : company
        )
      })),
      deleteCompany: (id, userId) => set((state) => ({
        companies: state.companies.filter(company => company.id !== id || company.userId !== userId)
      })),
      getCompaniesByUser: (userId) => {
        const state = get();
        return state.companies.filter(company => company.userId === userId);
      },
      addCustomer: (customer, userId) => set((state) => ({
        customers: [...state.customers, { ...customer, id: Date.now().toString(), userId }]
      })),
      updateCustomer: (updatedCustomer) => set((state) => ({
        customers: state.customers.map(customer => 
          customer.id === updatedCustomer.id ? updatedCustomer : customer
        )
      })),
      deleteCustomer: (id, userId) => set((state) => ({
        customers: state.customers.filter(customer => customer.id !== id || customer.userId !== userId)
      })),
      getCustomersByUser: (userId) => {
        const state = get();
        return state.customers.filter(customer => customer.userId === userId);
      },
      extractCompanyInfo: (text) => {
        const companyInfo: Omit<Company, 'id' | 'userId'> = {};
        
        // 提取公司名称
        const nameMatch = text.match(/(开户名称|公司名称|名称)[:：]\s*([^\n]+)/);
        if (nameMatch) {
          companyInfo.name = nameMatch[2].trim();
        }
        
        // 提取纳税人识别号
        const taxIdMatch = text.match(/(纳税人识别号|税号)[:：]\s*([^\n]+)/);
        if (taxIdMatch) {
          companyInfo.taxId = taxIdMatch[2].trim();
        }
        
        // 提取地址和电话
        const addressPhoneMatch = text.match(/(地址及电话|地址和电话|地址)[:：]\s*([^\n]+)/);
        if (addressPhoneMatch) {
          const addressPhone = addressPhoneMatch[2].trim();
          // 尝试分离地址和电话
          const phoneMatch = addressPhone.match(/([0-9\-]+)$/);
          if (phoneMatch) {
            companyInfo.phone = phoneMatch[1].trim();
            companyInfo.address = addressPhone.replace(phoneMatch[1], '').trim();
          } else {
            companyInfo.address = addressPhone;
          }
        }
        
        // 提取开户银行和账号
        const bankMatch = text.match(/(开户银行及账号|开户行及账号|开户银行|开户行)[:：]\s*([^\n]+)/);
        if (bankMatch) {
          const bankInfo = bankMatch[2].trim();
          // 尝试分离银行名称和账号
          const accountMatch = bankInfo.match(/([0-9]+)$/);
          if (accountMatch) {
            companyInfo.bankAccount = accountMatch[1].trim();
            companyInfo.bankName = bankInfo.replace(accountMatch[1], '').trim();
          } else {
            companyInfo.bankName = bankInfo;
          }
        }
        
        return companyInfo;
      }
    }),
    {
      name: 'form-storage'
    }
  )
);