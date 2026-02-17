
import React, { useState } from 'react';
import { SchemaInfo } from '../types';
import { Info, X } from 'lucide-react';

const SchemaCard: React.FC<{ schema: SchemaInfo }> = ({ schema }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <div 
        onClick={() => setIsOpen(true)}
        className="group relative bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer overflow-hidden"
      >
        <div className={`absolute top-0 right-0 w-2 h-full ${schema.color.split(' ')[0].replace('bg-', 'bg-')}`}></div>
        <h3 className="text-xl font-bold mb-3 text-slate-800 group-hover:text-indigo-600 transition-colors">{schema.title}</h3>
        <p className="text-slate-500 text-sm leading-relaxed mb-4">{schema.shortDesc}</p>
        <div className="flex items-center gap-2 text-indigo-500 text-xs font-semibold">
           <Info size={14} />
           مشاهده جزئیات
        </div>
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
            <div className={`h-2 w-full ${schema.color.split(' ')[0]}`}></div>
            <div className="p-8">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold mb-2 ${schema.color}`}>
                    {schema.domain}
                  </span>
                  <h2 className="text-3xl font-black text-slate-900">{schema.title}</h2>
                </div>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                >
                  <X size={24} className="text-slate-400" />
                </button>
              </div>
              
              <div className="prose prose-slate max-w-none">
                <h4 className="text-lg font-bold text-slate-800 mb-2">توضیحات کامل:</h4>
                <p className="text-slate-600 leading-loose text-lg">
                  {schema.fullDesc}
                </p>
                
                <div className="mt-8 p-6 bg-slate-50 rounded-2xl border border-slate-100">
                  <h4 className="font-bold text-slate-800 mb-2">نشانه‌های رفتاری:</h4>
                  <ul className="list-disc list-inside text-slate-500 space-y-2 text-sm">
                    <li>اجتناب از صمیمیت با دیگران</li>
                    <li>واکنش‌های هیجانی شدید به تغییرات کوچک</li>
                    <li>تلاش افراطی برای جلب رضایت اطرافیان</li>
                  </ul>
                </div>
              </div>

              <div className="mt-8 flex justify-end">
                <button 
                  onClick={() => setIsOpen(false)}
                  className="bg-slate-900 text-white px-8 py-3 rounded-xl font-bold hover:bg-slate-800 transition-all"
                >
                  فهمیدم، بازگشت
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default SchemaCard;
