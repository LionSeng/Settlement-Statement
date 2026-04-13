import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { ArrowLeft, Eye } from 'lucide-react';
import { useFormStore, TemplateField, Company, Customer } from '../store';
import { generateDocumentContent } from '../utils/documentGenerator';

interface FormData {
  [key: string]: any;
}

const FormPage: React.FC = () => {
  const { templateId } = useParams<{ templateId: string }>();
  const navigate = useNavigate();
  const { templates, currentTemplate, setCurrentTemplate, setFormData, formData, companies, customers } = useFormStore();

  // 找到当前模板
  const template = currentTemplate || templates.find(t => t.id === templateId);

  useEffect(() => {
    if (!template && templateId) {
      const foundTemplate = templates.find(t => t.id === templateId);
      if (foundTemplate) {
        setCurrentTemplate(foundTemplate);
      } else {
        navigate('/');
      }
    }
  }, [templateId, templates, currentTemplate, setCurrentTemplate, navigate]);

  if (!template) {
    return <div className="min-h-screen flex items-center justify-center">加载中...</div>;
  }

  // 生成验证规则
  const generateValidationSchema = (fields: TemplateField[]) => {
    const schema: any = {};
    
    fields.forEach(field => {
      if (field.required) {
        if (field.type === 'text' || field.type === 'textarea') {
          schema[field.name] = yup.string().required(`${field.label}不能为空`);
        } else if (field.type === 'number') {
          schema[field.name] = yup.number().required(`${field.label}不能为空`).positive(`${field.label}必须为正数`);
        } else if (field.type === 'date') {
          schema[field.name] = yup.date().required(`${field.label}不能为空`);
        } else if (field.type === 'array' && field.items) {
          schema[field.name] = yup.array().of(
            yup.object().shape(
              field.items.reduce((acc: any, item) => {
                if (item.required) {
                  acc[item.name] = yup.string().required(`${item.label}不能为空`);
                }
                return acc;
              }, {})
            )
          ).required(`${field.label}不能为空`);
        }
      }
    });
    
    return yup.object().shape(schema);
  };

  const validationSchema = generateValidationSchema(template.fields);

  const { control, handleSubmit, formState: { errors }, watch, setValue } = useForm<FormData>({
    resolver: yupResolver(validationSchema),
    defaultValues: formData || {
      items: [{ description: '', '提交数量': '', '验收合格数量': '', '单价': '', '验收金额': '' }],
      '验收结论': '按照合同/采购订单价及实际执行情况已完成验收确认。本《验收结算单》作为合同/订单结算依据，甲乙双方签字并加盖公章或合同章后生效，乙方随合同约定的合法有效的增值税专用发票一同提交至甲方。'
    }
  });

  const watchedData = watch();

  // 处理数组字段的添加和删除
  const addItem = (fieldName: string) => {
    const currentItems = watchedData[fieldName] || [];
    setValue(fieldName, [...currentItems, { description: '', '提交数量': '', '验收合格数量': '', '单价': '', '验收金额': '' }]);
  };

  const removeItem = (fieldName: string, index: number) => {
    const currentItems = watchedData[fieldName] || [];
    if (currentItems.length > 1) {
      const newItems = currentItems.filter((_, i) => i !== index);
      setValue(fieldName, newItems);
    }
  };

  // 生成文档预览
  const documentContent = generateDocumentContent(template.id, watchedData);

  const onSubmit = (data: FormData) => {
    setFormData(data);
    navigate('/download');
  };

  // 渲染表单字段
  const renderField = (field: TemplateField, index?: number) => {
    const fieldName = index !== undefined ? `${field.name}.${index}` : field.name;
    
    // 检查是否是公司或客户字段
    const isCompanyField = field.name === 'companyName';
    const isCustomerField = field.name === 'clientName' || field.name === 'partyA' || field.name === 'partyB';
    
    switch (field.type) {
      case 'text':
        // 公司选择字段
        if (isCompanyField && companies.length > 0) {
          return (
            <div key={fieldName} className="mb-4">
              <label htmlFor={fieldName} className="block text-sm font-medium text-gray-700 mb-1">
                {field.label}{field.required && <span className="text-red-500"> *</span>}
              </label>
              <Controller
                name={fieldName}
                control={control}
                render={({ field }) => (
                  <div className="flex flex-col space-y-2">
                    <select
                      id={fieldName}
                      value={field.value || ''}
                      onChange={(e) => {
                        field.onChange(e.target.value);
                      }}
                      className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    >
                      <option value="">选择公司</option>
                      {companies.map(company => (
                        <option key={company.id} value={company.name}>
                          {company.name}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      {...field}
                      placeholder="或手动输入"
                      className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    />
                  </div>
                )}
              />
              {errors[field.name] && (
                <p className="mt-1 text-sm text-red-600">{errors[field.name]?.message as string}</p>
              )}
            </div>
          );
        }
        
        // 客户选择字段
        if (isCustomerField && customers.length > 0) {
          return (
            <div key={fieldName} className="mb-4">
              <label htmlFor={fieldName} className="block text-sm font-medium text-gray-700 mb-1">
                {field.label}{field.required && <span className="text-red-500"> *</span>}
              </label>
              <Controller
                name={fieldName}
                control={control}
                render={({ field }) => (
                  <div className="flex flex-col space-y-2">
                    <select
                      id={fieldName}
                      value={field.value || ''}
                      onChange={(e) => {
                        field.onChange(e.target.value);
                      }}
                      className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    >
                      <option value="">选择客户</option>
                      {customers.map(customer => (
                        <option key={customer.id} value={customer.name}>
                          {customer.name}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      {...field}
                      placeholder="或手动输入"
                      className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    />
                  </div>
                )}
              />
              {errors[field.name] && (
                <p className="mt-1 text-sm text-red-600">{errors[field.name]?.message as string}</p>
              )}
            </div>
          );
        }
        
        // 普通文本字段
        return (
          <div key={fieldName} className="mb-4">
            <label htmlFor={fieldName} className="block text-sm font-medium text-gray-700 mb-1">
              {field.label}{field.required && <span className="text-red-500"> *</span>}
            </label>
            <Controller
              name={fieldName}
              control={control}
              render={({ field }) => (
                <input
                  id={fieldName}
                  type="text"
                  {...field}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              )}
            />
            {errors[field.name] && (
              <p className="mt-1 text-sm text-red-600">{errors[field.name]?.message as string}</p>
            )}
          </div>
        );
      
      case 'number':
        return (
          <div key={fieldName} className="mb-4">
            <label htmlFor={fieldName} className="block text-sm font-medium text-gray-700 mb-1">
              {field.label}{field.required && <span className="text-red-500"> *</span>}
            </label>
            <Controller
              name={fieldName}
              control={control}
              render={({ field }) => (
                <input
                  id={fieldName}
                  type="number"
                  step="0.01"
                  {...field}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              )}
            />
            {errors[field.name] && (
              <p className="mt-1 text-sm text-red-600">{errors[field.name]?.message as string}</p>
            )}
          </div>
        );
      
      case 'date':
        return (
          <div key={fieldName} className="mb-4">
            <label htmlFor={fieldName} className="block text-sm font-medium text-gray-700 mb-1">
              {field.label}{field.required && <span className="text-red-500"> *</span>}
            </label>
            <Controller
              name={fieldName}
              control={control}
              render={({ field }) => (
                <input
                  id={fieldName}
                  type="date"
                  {...field}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              )}
            />
            {errors[field.name] && (
              <p className="mt-1 text-sm text-red-600">{errors[field.name]?.message as string}</p>
            )}
          </div>
        );
      
      case 'textarea':
        return (
          <div key={fieldName} className="mb-4">
            <label htmlFor={fieldName} className="block text-sm font-medium text-gray-700 mb-1">
              {field.label}{field.required && <span className="text-red-500"> *</span>}
            </label>
            <Controller
              name={fieldName}
              control={control}
              render={({ field }) => (
                <textarea
                  id={fieldName}
                  rows={4}
                  {...field}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              )}
            />
            {errors[field.name] && (
              <p className="mt-1 text-sm text-red-600">{errors[field.name]?.message as string}</p>
            )}
          </div>
        );
      
      case 'array':
        if (field.items) {
          const items = watchedData[field.name] || [{ description: '', '提交数量': '', '验收合格数量': '', '单价': '', '验收金额': '' }];
          return (
            <div key={field.name} className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {field.label}{field.required && <span className="text-red-500"> *</span>}
              </label>
              <div className="space-y-4">
                {items.map((_, index) => (
                  <div key={index} className="bg-white p-4 rounded-md border border-gray-200">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium text-gray-700">项目 {index + 1}</span>
                      {items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeItem(field.name, index)}
                          className="text-red-600 hover:text-red-800"
                        >
                          删除
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                      {field.items.map((itemField) => renderField(itemField, index))}
                    </div>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => addItem(field.name)}
                className="mt-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
              >
                添加项目
              </button>
              {errors[field.name] && (
                <p className="mt-1 text-sm text-red-600">{errors[field.name]?.message as string}</p>
              )}
            </div>
          );
        }
        return null;
      
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 导航栏 */}
      <nav className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <button
                onClick={() => navigate('/')}
                className="flex items-center text-gray-600 hover:text-gray-900 mr-4"
              >
                <ArrowLeft className="h-5 w-5 mr-1" />
                <span>返回</span>
              </button>
              <h1 className="text-xl font-bold text-blue-600">{template.name}</h1>
            </div>
          </div>
        </div>
      </nav>

      {/* 主要内容 */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* 表单填写区域 */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">填写表单</h2>
            <form onSubmit={handleSubmit(onSubmit)}>
              {template.fields.map(field => renderField(field))}
              <div className="mt-6">
                <button
                  type="submit"
                  className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  预览并下载
                </button>
              </div>
            </form>
          </div>

          {/* 实时预览区域 */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-900">实时预览</h2>
              <Eye className="h-5 w-5 text-gray-400" />
            </div>
            <div className="border border-gray-200 rounded-md p-4 min-h-[400px] overflow-auto">
              <div dangerouslySetInnerHTML={{ __html: documentContent }} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default FormPage;