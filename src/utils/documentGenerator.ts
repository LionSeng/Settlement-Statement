import html2pdf from 'html2pdf.js';
import * as XLSX from 'xlsx';

// 生成PDF文档
export const generatePDF = async (content: string, filename: string): Promise<void> => {
  const element = document.createElement('div');
  element.innerHTML = content;
  element.style.padding = '20px';
  
  const opt = {
    margin: 10,
    filename: `${filename}.pdf`,
    image: { type: 'jpeg' as const, quality: 0.98 },
    html2canvas: { scale: 2 },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' as const }
  };
  
  await html2pdf().set(opt).from(element).save();
};

// 生成Excel文档
export const generateExcel = (data: Record<string, any>, filename: string): void => {
  const worksheet = XLSX.utils.json_to_sheet([data]);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
  XLSX.writeFile(workbook, `${filename}.xlsx`);
};

// 生成Word文档
export const generateWord = (content: string, filename: string): void => {
  const blob = new Blob(['<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>Document</title></head><body>', content, '</body></html>'], {
    type: 'application/msword'
  });
  
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}.doc`;
  link.click();
  URL.revokeObjectURL(url);
};

// 根据模板和数据生成文档内容
export const generateDocumentContent = (templateId: string, data: Record<string, any>): string => {
  switch (templateId) {
    case 'invoice':
      // 格式化日期
      const formatDate = (dateString: string) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return `${date.getFullYear()} 年 ${date.getMonth() + 1} 月 ${date.getDate()} 日`;
      };
      
      return `
        <div style="max-width: 800px; margin: 0 auto; padding: 20px; border: 1px solid #000;">
          <h1 style="text-align: center; margin-bottom: 30px;">验收结算单</h1>
          
          <div style="display: flex; justify-content: space-between; margin-bottom: 20px;">
            <div>
              <p><strong>甲方：</strong>${data.companyName}</p>
              <p><strong>验收负责人：</strong>${data['甲方验收负责人']}</p>
              <p><strong>联系电话：</strong>${data['甲方联系电话']}</p>
            </div>
            <div>
              <p><strong>乙方：</strong>${data.clientName}</p>
              <p><strong>法定代表人或项目负责人：</strong>${data['乙方负责人']}</p>
              <p><strong>联系电话：</strong>${data['乙方联系电话']}</p>
            </div>
          </div>
          
          <h2 style="margin-top: 30px; margin-bottom: 15px;">一、结算信息</h2>
          <h3 style="margin-top: 15px; margin-bottom: 10px;">(一) 合同/订单完成情况：</h3>
          
          <table border="1" style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
            <tr>
              <td style="width: 20%; padding: 8px;"><strong>项目名称：</strong></td>
              <td style="width: 80%; padding: 8px;">${data['项目名称']}</td>
            </tr>
            <tr>
              <td style="padding: 8px;"><strong>项目编号：</strong></td>
              <td style="padding: 8px;">${data['项目编号']}</td>
            </tr>
            <tr>
              <td style="padding: 8px;"><strong>合同/订单金额：</strong></td>
              <td style="padding: 8px;">${data['合同金额']}</td>
            </tr>
            <tr>
              <td style="padding: 8px;"><strong>执行地点：</strong></td>
              <td style="padding: 8px;">${data['执行地点']}</td>
            </tr>
            <tr>
              <td style="padding: 8px;"><strong>实际执行时间：</strong></td>
              <td style="padding: 8px;">${formatDate(data['开始时间'])} 至 ${formatDate(data['结束时间'])}</td>
            </tr>
            <tr>
              <td style="padding: 8px;"><strong>验收完成日期：</strong></td>
              <td style="padding: 8px;">${formatDate(data['验收完成日期'])}</td>
            </tr>
          </table>
          
          <h3 style="margin-top: 20px; margin-bottom: 10px;">(二) 本次验收内容及金额</h3>
          <table border="1" style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
            <tr style="background-color: #f0f0f0;">
              <th style="padding: 8px;">交付内容/服务</th>
              <th style="padding: 8px;">提交数量</th>
              <th style="padding: 8px;">验收合格数量</th>
              <th style="padding: 8px;">单价 (元/含税)</th>
              <th style="padding: 8px;">验收金额 (元)</th>
            </tr>
            ${(data.items || []).map((item: any) => `
              <tr>
                <td style="padding: 8px;">${item.description}</td>
                <td style="padding: 8px; text-align: center;">${item['提交数量']}</td>
                <td style="padding: 8px; text-align: center;">${item['验收合格数量']}</td>
                <td style="padding: 8px; text-align: center;">${item['单价']}</td>
                <td style="padding: 8px; text-align: center;">${item['验收金额']}</td>
              </tr>
            `).join('')}
            <tr style="font-weight: bold;">
              <td style="padding: 8px;">合计</td>
              <td style="padding: 8px; text-align: center;"></td>
              <td style="padding: 8px; text-align: center;"></td>
              <td style="padding: 8px; text-align: center;"></td>
              <td style="padding: 8px; text-align: center;">${data['总计']}</td>
            </tr>
          </table>
          
          <h3 style="margin-top: 20px; margin-bottom: 10px;">(三) 验收结论</h3>
          <p style="margin-bottom: 20px;">${data['验收结论'] || '按照合同/采购订单价及实际执行情况已完成验收确认。本《验收结算单》作为合同/订单结算依据，甲乙双方签字并加盖公章或合同章后生效，乙方随合同约定的合法有效的增值税专用发票一同提交至甲方。'}</p>
          
          <table border="1" style="width: 100%; border-collapse: collapse; margin-top: 30px;">
            <tr>
              <td style="width: 50%; padding: 20px; vertical-align: top;">
                <p><strong>甲方验收负责人签字：</strong></p>
                <p style="height: 50px;">${data['甲方签字'] || ''}</p>
                <p><strong>盖章：</strong></p>
                <p style="height: 50px;">${data['甲方盖章'] || ''}</p>
                <p><strong>日期：</strong>${formatDate(data['签字日期'])}</p>
              </td>
              <td style="width: 50%; padding: 20px; vertical-align: top;">
                <p><strong>乙方法定代表人或项目负责人签字：</strong></p>
                <p style="height: 50px;">${data['乙方签字'] || ''}</p>
                <p><strong>盖章：</strong></p>
                <p style="height: 50px;">${data['乙方盖章'] || ''}</p>
                <p><strong>日期：</strong>${formatDate(data['签字日期'])}</p>
              </td>
            </tr>
          </table>
        </div>
      `;
    
    case 'contract':
      return `
        <h1>合同</h1>
        <p><strong>甲方:</strong> ${data.partyA}</p>
        <p><strong>乙方:</strong> ${data.partyB}</p>
        <p><strong>生效日期:</strong> ${data.effectiveDate}</p>
        <h2>合同条款</h2>
        <p>${data.terms.replace(/\n/g, '<br>')}</p>
      `;
    
    case 'report':
      return `
        <h1>${data.title}</h1>
        <p><strong>作者:</strong> ${data.author}</p>
        <p><strong>日期:</strong> ${data.date}</p>
        <h2>内容</h2>
        <p>${data.content.replace(/\n/g, '<br>')}</p>
      `;
    
    default:
      return '<h1>文档</h1><p>内容生成失败</p>';
  }
};