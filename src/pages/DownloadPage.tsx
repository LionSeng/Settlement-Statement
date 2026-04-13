import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, FileText, FileSpreadsheet, File } from 'lucide-react';
import { useFormStore } from '../store';
import { generatePDF, generateExcel, generateWord, generateDocumentContent } from '../utils/documentGenerator';

const DownloadPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentTemplate, formData } = useFormStore();
  const [downloading, setDownloading] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState('pdf');

  if (!currentTemplate || !formData) {
    navigate('/');
    return null;
  }

  // 生成文档内容
  const documentContent = generateDocumentContent(currentTemplate.id, formData);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const filename = `${currentTemplate.name}_${new Date().toISOString().slice(0, 10)}`;
      
      switch (selectedFormat) {
        case 'pdf':
          await generatePDF(documentContent, filename);
          break;
        case 'excel':
          generateExcel(formData, filename);
          break;
        case 'word':
          generateWord(documentContent, filename);
          break;
        default:
          break;
      }
    } catch (error) {
      console.error('下载失败:', error);
    } finally {
      setDownloading(false);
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
                onClick={() => navigate(-1)}
                className="flex items-center text-gray-600 hover:text-gray-900 mr-4"
              >
                <ArrowLeft className="h-5 w-5 mr-1" />
                <span>返回</span>
              </button>
              <h1 className="text-xl font-bold text-blue-600">{currentTemplate.name} - 下载</h1>
            </div>
          </div>
        </div>
      </nav>

      {/* 主要内容 */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 文档预览 */}
          <div className="lg:col-span-2 bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">文档预览</h2>
            <div className="border border-gray-200 rounded-md p-6 min-h-[500px] overflow-auto">
              <div dangerouslySetInnerHTML={{ __html: documentContent }} />
            </div>
          </div>

          {/* 下载选项 */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">下载选项</h2>
            
            {/* 格式选择 */}
            <div className="mb-6">
              <h3 className="text-sm font-medium text-gray-700 mb-2">选择格式</h3>
              <div className="grid grid-cols-3 gap-3">
                <button
                  className={`flex flex-col items-center p-3 border rounded-md transition-colors ${selectedFormat === 'pdf' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}
                  onClick={() => setSelectedFormat('pdf')}
                >
                  <FileText className={`h-8 w-8 mb-2 ${selectedFormat === 'pdf' ? 'text-red-500' : 'text-gray-400'}`} />
                  <span className="text-xs font-medium">PDF</span>
                </button>
                <button
                  className={`flex flex-col items-center p-3 border rounded-md transition-colors ${selectedFormat === 'excel' ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-gray-300'}`}
                  onClick={() => setSelectedFormat('excel')}
                >
                  <FileSpreadsheet className={`h-8 w-8 mb-2 ${selectedFormat === 'excel' ? 'text-green-500' : 'text-gray-400'}`} />
                  <span className="text-xs font-medium">Excel</span>
                </button>
                <button
                  className={`flex flex-col items-center p-3 border rounded-md transition-colors ${selectedFormat === 'word' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}
                  onClick={() => setSelectedFormat('word')}
                >
                  <File className={`h-8 w-8 mb-2 ${selectedFormat === 'word' ? 'text-blue-500' : 'text-gray-400'}`} />
                  <span className="text-xs font-medium">Word</span>
                </button>
              </div>
            </div>

            {/* 下载按钮 */}
            <button
              onClick={handleDownload}
              disabled={downloading}
              className="w-full flex items-center justify-center px-4 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {downloading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  下载中...
                </>
              ) : (
                <>
                  <Download className="h-5 w-5 mr-2" />
                  下载文档
                </>
              )}
            </button>

            {/* 操作提示 */}
            <div className="mt-6 p-4 bg-gray-50 rounded-md">
              <h3 className="text-sm font-medium text-gray-700 mb-2">操作提示</h3>
              <ul className="text-xs text-gray-600 space-y-1">
                <li>• 选择所需的文档格式</li>
                <li>• 点击下载按钮生成并下载文档</li>
                <li>• 下载完成后可以返回修改表单</li>
              </ul>
            </div>

            {/* 返回按钮 */}
            <button
              onClick={() => navigate(-1)}
              className="mt-4 w-full px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
            >
              返回修改
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default DownloadPage;