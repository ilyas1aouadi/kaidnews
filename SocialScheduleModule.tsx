import React, { useState, useEffect, FormEvent } from 'react';
import { collection, addDoc, updateDoc, deleteDoc, doc, onSnapshot, query, writeBatch, orderBy } from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { EquipmentItem, Checkout, ArchiveEntry } from '@/src/types';
import { Package, PlusCircle, RefreshCcw, History, Archive, CheckCircle2, AlertCircle, Printer, X, ClipboardCheck, ArrowUpRight, ArrowDownLeft, Clock, Radio, Plus, Minus } from 'lucide-react';
import { cn } from '@/src/lib/utils';

const CATEGORIES = ['كاميرات', 'عدسات', 'صوتيات', 'إضاءة', 'حوامل ومثبتات', 'طاقة وبطاريات', 'حقائب', 'ألبسة', 'ملحقات أخرى'];

const INITIAL_EQUIPMENT_SEED = [
  { name: 'Objectif 600', category: 'عدسات', totalQty: 1, availableQty: 1, lostQty: 0 },
  { name: 'Objectif 300', category: 'عدسات', totalQty: 1, availableQty: 1, lostQty: 0 },
  { name: 'Objectif 18/24', category: 'عدسات', totalQty: 2, availableQty: 2, lostQty: 0 },
  { name: 'Objectif 50', category: 'عدسات', totalQty: 1, availableQty: 1, lostQty: 0 },
  { name: 'Objectif Sigma', category: 'عدسات', totalQty: 1, availableQty: 1, lostQty: 0 },
  { name: 'ميكروفون Dja mini', category: 'صوتيات', totalQty: 1, availableQty: 1, lostQty: 0 },
  { name: 'ميكروفون Godox', category: 'صوتيات', totalQty: 1, availableQty: 1, lostQty: 0 },
  { name: 'ميكروفون Hollyland', category: 'صوتيات', totalQty: 1, availableQty: 1, lostQty: 0 },
  { name: 'ميكروفونات لتصريحات صغيرة', category: 'صوتيات', totalQty: 2, availableQty: 2, lostQty: 0 },
  { name: 'ميكروفون سنهيزر (غلاف مثلث)', category: 'صوتيات', totalQty: 2, availableQty: 2, lostQty: 0 },
  { name: 'ميكروفون عادي', category: 'صوتيات', totalQty: 2, availableQty: 2, lostQty: 0 },
  { name: 'ميكروفون ايكون عن بعد', category: 'صوتيات', totalQty: 2, availableQty: 2, lostQty: 0 },
  { name: 'كاسك الفريق', category: 'صوتيات', totalQty: 1, availableQty: 1, lostQty: 0 },
  { name: 'كاسك تاست الصوت', category: 'صوتيات', totalQty: 1, availableQty: 1, lostQty: 0 },
  { name: 'بوكيت (حقيبة مفتوحة)', category: 'كاميرات', totalQty: 1, availableQty: 1, lostQty: 0 },
  { name: 'بوكيت (حقيبة مغلقة)', category: 'كاميرات', totalQty: 1, availableQty: 1, lostQty: 0 },
  { name: 'بوكيت (جديدة)', category: 'كاميرات', totalQty: 1, availableQty: 1, lostQty: 0 },
  { name: 'كانون 750', category: 'كاميرات', totalQty: 1, availableQty: 1, lostQty: 0 },
  { name: 'كانون 650', category: 'كاميرات', totalQty: 1, availableQty: 1, lostQty: 0 },
  { name: 'كانون كبيرة', category: 'كاميرات', totalQty: 1, availableQty: 1, lostQty: 0 },
  { name: 'درون', category: 'كاميرات', totalQty: 1, availableQty: 1, lostQty: 0 },
  { name: 'حامل ثلاثي كبير', category: 'حوامل ومثبتات', totalQty: 3, availableQty: 3, lostQty: 0 },
  { name: 'حامل ثلاثي صغير', category: 'حوامل ومثبتات', totalQty: 2, availableQty: 2, lostQty: 0 },
  { name: 'مثبت هاتف', category: 'حوامل ومثبتات', totalQty: 1, availableQty: 1, lostQty: 0 },
  { name: 'مثبت كاميرا', category: 'حوامل ومثبتات', totalQty: 1, availableQty: 1, lostQty: 0 },
  { name: 'حامل ميكروفون يدوي كيير', category: 'حوامل ومثبتات', totalQty: 3, availableQty: 3, lostQty: 0 },
  { name: 'حامل ميكروفون مكتبي', category: 'حوامل ومثبتات', totalQty: 3, availableQty: 3, lostQty: 0 },
  { name: 'فلاش كاميرا', category: 'إضاءة', totalQty: 1, availableQty: 1, lostQty: 0 },
  { name: 'ضوء لمهمات ليلية', category: 'إضاءة', totalQty: 1, availableQty: 1, lostQty: 0 },
  { name: 'شاحن TPS', category: 'طاقة وبطاريات', totalQty: 1, availableQty: 1, lostQty: 0 },
  { name: 'شاحن عادي', category: 'طاقة وبطاريات', totalQty: 1, availableQty: 1, lostQty: 0 },
  { name: 'شاحن كاميرا', category: 'طاقة وبطاريات', totalQty: 2, availableQty: 2, lostQty: 0 },
  { name: 'شاحن كاميرا كبيرة', category: 'طاقة وبطاريات', totalQty: 1, availableQty: 1, lostQty: 0 },
  { name: 'شاحن بطاريات', category: 'طاقة وبطاريات', totalQty: 2, availableQty: 2, lostQty: 0 },
  { name: 'باور بانك', category: 'طاقة وبطاريات', totalQty: 1, availableQty: 1, lostQty: 0 },
  { name: 'شاحن Type C', category: 'طاقة وبطاريات', totalQty: 11, availableQty: 11, lostQty: 0 },
  { name: 'بطارية كاميرا', category: 'طاقة وبطاريات', totalQty: 3, availableQty: 3, lostQty: 0 },
  { name: 'بطارية كبيرة (لايف وإضاءة)', category: 'طاقة وبطاريات', totalQty: 4, availableQty: 4, lostQty: 0 },
  { name: 'حقيبة خضراء', category: 'حقائب', totalQty: 1, availableQty: 1, lostQty: 0 },
  { name: 'حقيبة كبيرة', category: 'حقائب', totalQty: 2, availableQty: 2, lostQty: 0 },
  { name: 'حقيبة متوسطة', category: 'حقائب', totalQty: 3, availableQty: 3, lostQty: 0 },
  { name: 'حقيبة صغيرة', category: 'حقائب', totalQty: 1, availableQty: 1, lostQty: 0 },
  { name: 'جيلي (سترة)', category: 'ألبسة', totalQty: 10, availableQty: 10, lostQty: 0 },
  { name: 'هودي', category: 'ألبسة', totalQty: 2, availableQty: 2, lostQty: 0 },
  { name: 'سيرفات', category: 'ألبسة', totalQty: 2, availableQty: 2, lostQty: 0 },
  { name: 'تريكو صيفي', category: 'ألبسة', totalQty: 4, availableQty: 4, lostQty: 0 },
  { name: 'أسلاك توصيل 1.5 م', category: 'ملحقات أخرى', totalQty: 2, availableQty: 2, lostQty: 0 },
  { name: 'سلك أنترنت', category: 'ملحقات أخرى', totalQty: 1, availableQty: 1, lostQty: 0 },
  { name: 'جهاز تحكم اوطكيو', category: 'ملحقات أخرى', totalQty: 1, availableQty: 1, lostQty: 0 },
  { name: 'مستشعر عن بعد للكاميرات', category: 'ملحقات أخرى', totalQty: 3, availableQty: 3, lostQty: 0 },
  { name: 'علبة HDMI', category: 'ملحقات أخرى', totalQty: 1, availableQty: 1, lostQty: 0 },
  { name: 'عدة تنظيف', category: 'ملحقات أخرى', totalQty: 1, availableQty: 1, lostQty: 0 },
  { name: 'علبة منافذ (رولونج)', category: 'ملحقات أخرى', totalQty: 1, availableQty: 1, lostQty: 0 },
  { name: 'علبة إتصال Wifi', category: 'ملحقات أخرى', totalQty: 1, availableQty: 1, lostQty: 0 },
  { name: 'كمبيوتر لايف', category: 'ملحقات أخرى', totalQty: 1, availableQty: 1, lostQty: 0 },
  { name: 'تابلات', category: 'ملحقات أخرى', totalQty: 1, availableQty: 1, lostQty: 0 },
  { name: 'مستشعر عادي هوليلاند', category: 'ملحقات أخرى', totalQty: 1, availableQty: 1, lostQty: 0 },
  { name: 'كابل HDMI', category: 'ملحقات أخرى', totalQty: 5, availableQty: 5, lostQty: 0 },
  { name: 'كابل Mini HDMI', category: 'ملحقات أخرى', totalQty: 4, availableQty: 4, lostQty: 0 },
];

export default function InventoryModule({ role }: { role: 'admin' | 'employee' }) {
  const [activeTab, setActiveTab] = useState<'inventory' | 'checkouts' | 'archive' | 'checkout-form'>('checkout-form');
  const [inventory, setInventory] = useState<EquipmentItem[]>([]);
  const [checkouts, setCheckouts] = useState<Checkout[]>([]);
  const [archive, setArchive] = useState<ArchiveEntry[]>([]);

  // Selection state for new checkout
  const [selectedItems, setSelectedItems] = useState<Record<string, number>>({});
  const [checkoutMeta, setCheckoutMeta] = useState({ teamName: '', destination: '' });

  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  const [currentReturnId, setCurrentReturnId] = useState<string | null>(null);

  useEffect(() => {
    const unsubInv = onSnapshot(collection(db, 'inventory'), (snap) => {
      setInventory(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as EquipmentItem)));
    });
    const unsubCheck = onSnapshot(collection(db, 'checkouts'), (snap) => {
      setCheckouts(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Checkout)));
    });
    const unsubArch = onSnapshot(query(collection(db, 'archive'), orderBy('date', 'desc')), (snap) => {
      setArchive(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as ArchiveEntry)));
    });

    return () => { unsubInv(); unsubCheck(); unsubArch(); };
  }, []);

  const handleSeedData = async () => {
    if (role !== 'admin' || inventory.length > 0) return;
    if (!confirm('هل تريد تهيئة المخزن بالقائمة الأساسية؟')) return;

    try {
      const batch = writeBatch(db);
      INITIAL_EQUIPMENT_SEED.forEach(item => {
        const docRef = doc(collection(db, 'inventory'));
        batch.set(docRef, item);
      });
      await batch.commit();
      alert('تمت تهيئة المخزن بنجاح');
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateQty = (id: string, delta: number) => {
    const item = inventory.find(i => i.id === id);
    if (!item) return;
    const current = selectedItems[id] || 0;
    const next = current + delta;
    if (next < 0 || next > item.availableQty) return;
    setSelectedItems({ ...selectedItems, [id]: next });
  };

  const handleCheckoutSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (role !== 'admin' || Object.keys(selectedItems).length === 0) return;
    
    const itemsArray = Object.entries(selectedItems).filter(([_, q]) => (q as number) > 0).map(([id, q]) => ({
      id,
      qty: q as number,
      name: inventory.find(i => i.id === id)?.name || ''
    }));

    const date = new Date().toLocaleString('ar-DZ');
    const newCheckout = {
      ...checkoutMeta,
      date,
      items: itemsArray
    };

    try {
      const batch = writeBatch(db);
      // Create checkout
      const checkDoc = doc(collection(db, 'checkouts'));
      batch.set(checkDoc, newCheckout);

      // Create archive
      const archDoc = doc(collection(db, 'archive'));
      batch.set(archDoc, { ...newCheckout, type: 'checkout' });

      // Update inventory
      itemsArray.forEach(item => {
        const invRef = doc(db, 'inventory', item.id);
        const invItem = inventory.find(i => i.id === item.id);
        if (invItem) {
          batch.update(invRef, { availableQty: invItem.availableQty - item.qty });
        }
      });

      await batch.commit();
      setSelectedItems({});
      setCheckoutMeta({ teamName: '', destination: '' });
      setActiveTab('checkouts');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8 min-h-screen pb-20 animate-in fade-in duration-500">
      <header className="flex flex-wrap justify-between items-end gap-6 mb-8">
        <div>
          <h2 className="text-3xl font-black tracking-tight leading-none">إدارة العتاد والمخزون التقني</h2>
          <p className="text-slate-400 font-bold mt-2 uppercase tracking-widest text-[10px]">Al-Qaid News Technology Depot</p>
        </div>
        <div className="flex bg-brand/5 border border-brand/10 p-1.5 rounded-[1.5rem] backdrop-blur-md shadow-2xl">
          <TabButton active={activeTab === 'checkout-form'} onClick={() => setActiveTab('checkout-form')} icon={<PlusCircle />} label="توريد جديد" />
          <TabButton active={activeTab === 'checkouts'} onClick={() => setActiveTab('checkouts')} icon={<Clock />} label="العهد الحالية" />
          <TabButton active={activeTab === 'inventory'} onClick={() => setActiveTab('inventory')} icon={<Package />} label="حالة المخزن" />
          <TabButton active={activeTab === 'archive'} onClick={() => setActiveTab('archive')} icon={<Archive />} label="أرشيف المهام" />
        </div>
      </header>

      {activeTab === 'checkout-form' && (
        <section className="glass-panel rounded-[2.5rem] p-10 relative overflow-hidden animate-in slide-in-from-bottom-4 duration-500">
          <div className="absolute top-0 left-0 w-full h-1 bg-brand/30 shadow-[0_0_20px_rgba(220,38,38,0.3)]" />
          <h3 className="text-2xl font-black mb-10 pb-6 border-b border-brand/5 flex items-center gap-4">
             <div className="w-10 h-10 bg-brand/20 rounded-xl flex items-center justify-center text-brand">
               <Radio className="w-5 h-5" />
             </div>
             تسجيل عهدة لمهمة ميدانية
          </h3>
          <form onSubmit={handleCheckoutSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
              <div>
                <label className="text-[10px] font-black text-slate-400 mb-2.5 block uppercase tracking-widest leading-none">اسم الصحفي / قائد الفريق</label>
                <input 
                  required
                  value={checkoutMeta.teamName}
                  onChange={e => setCheckoutMeta({...checkoutMeta, teamName: e.target.value})}
                  className="w-full px-6 py-5 bg-brand/5 border border-brand/10 rounded-2xl outline-none focus:border-brand/50 font-bold transition-all" 
                  placeholder="مثال: المصور محمد..." 
                />
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-400 mb-2.5 block uppercase tracking-widest leading-none">موقع التغطية / المهمة</label>
                <input 
                   value={checkoutMeta.destination}
                   onChange={e => setCheckoutMeta({...checkoutMeta, destination: e.target.value})}
                   className="w-full px-6 py-5 bg-brand/5 border border-brand/10 rounded-2xl outline-none focus:border-brand/50 font-bold transition-all" 
                   placeholder="الوجهة الميدانية..." 
                />
              </div>
            </div>

            <div className="bg-brand/5 p-8 rounded-3xl border border-brand/5 relative">
              <div className="flex justify-between items-center mb-8">
                <h4 className="font-black text-lg flex items-center gap-3">
                   <Package className="w-5 h-5 text-indigo-400" />
                   تحديد العتاد المطلوب
                </h4>
                <div className="px-5 py-2 bg-brand text-white rounded-xl text-xs font-black shadow-lg shadow-brand/20 animate-pulse">
                   تم اختيار: {Object.values(selectedItems).reduce((a, b) => (a as number) + (b as number), 0)} قطعة
                </div>
              </div>

              <div className="space-y-12">
                {CATEGORIES.map(cat => (
                  <div key={cat} className="space-y-6">
                    <div className="flex items-center gap-3 font-black border-b border-brand/5 pb-3">
                       <div className="w-1.5 h-6 bg-brand rounded-full" />
                       <h5 className="tracking-tight">{cat}</h5>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                      {inventory.filter(i => i.category === cat).map(item => (
                        <InventorySelectionCard 
                           key={item.id} 
                           item={item} 
                           selected={selectedItems[item.id] || 0}
                           onUpdate={handleUpdateQty}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-12 flex justify-end">
              <button 
                type="submit" 
                disabled={role !== 'admin' || Object.keys(selectedItems).length === 0}
                className="bg-brand text-white px-12 py-5 rounded-2xl font-black shadow-2xl shadow-brand/40 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-30 disabled:scale-100 uppercase tracking-widest"
              >
                تأكيد العملية وإصدار التوريد
              </button>
            </div>
          </form>
        </section>
      )}

      {activeTab === 'checkouts' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in">
          {checkouts.map(checkout => (
            <CheckoutCard 
              key={checkout.id} 
              checkout={checkout} 
              onReturn={() => { setCurrentReturnId(checkout.id); setIsReturnModalOpen(true); }}
            />
          ))}
          {checkouts.length === 0 && (
             <div className="col-span-full py-20 text-center text-slate-300">
                <History className="w-16 h-16 mx-auto mb-4 opacity-10" />
                <p className="text-xl font-bold italic">كل العتاد متوفر حالياً في المخزن</p>
             </div>
          )}
        </div>
      )}

      {activeTab === 'inventory' && (
        <div className="bg-glass rounded-[2.5rem] shadow-sm border border-brand/5 overflow-hidden animate-in fade-in">
          <div className="p-8 border-b border-brand/5 flex justify-between items-center bg-brand/5">
             <h3 className="text-xl font-black">حالة المخزن العامة</h3>
             {role === 'admin' && (
               <div className="flex gap-2">
                 {inventory.length === 0 && (
                   <button onClick={handleSeedData} className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-2xl text-xs font-black shadow-lg shadow-indigo-500/20">
                     <RefreshCcw className="w-4 h-4" />
                     تهيئة البيانات الأساسية
                   </button>
                 )}
                 <button onClick={() => setIsAddModalOpen(true)} className="flex items-center gap-2 bg-brand text-white px-5 py-2.5 rounded-2xl text-xs font-black shadow-lg shadow-brand/20">
                   <PlusCircle className="w-4 h-4" />
                   إضافة عتاد جديد
                 </button>
               </div>
             )}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-brand/5 text-slate-400 font-black uppercase text-[10px]">
                <tr>
                  <th className="px-8 py-5">الصنف</th>
                  <th className="px-8 py-5">الكمية الكلية</th>
                  <th className="px-8 py-5">المتوفر</th>
                  <th className="px-8 py-5">ضائع/تالف</th>
                  <th className="px-8 py-5">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand/5 italic">
                {inventory.map(item => (
                  <tr key={item.id} className="hover:bg-brand/5">
                    <td className="px-8 py-5">
                      <div className="font-bold opacity-90">{item.name}</div>
                      <div className="text-[10px] text-slate-400 uppercase font-black">{item.category}</div>
                    </td>
                    <td className="px-8 py-5 font-bold">{item.totalQty}</td>
                    <td className={cn("px-8 py-5 font-black text-lg", item.availableQty <= 2 ? "text-red-500" : "text-green-600")}>{item.availableQty}</td>
                    <td className="px-8 py-5 font-bold text-red-400">{item.lostQty}</td>
                    <td className="px-8 py-5">
                      {item.availableQty === 0 
                        ? <span className="bg-red-500/10 text-red-500 px-3 py-1 rounded-full text-[10px] font-black">نفد</span> 
                        : <span className="bg-green-500/10 text-green-500 px-3 py-1 rounded-full text-[10px] font-black">متوفر</span>
                      }
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'archive' && (
        <div className="bg-glass rounded-[2.5rem] shadow-sm border border-brand/5 overflow-hidden animate-in fade-in">
           <div className="p-8 border-b bg-brand/5 border-brand/5">
              <h3 className="text-xl font-black">سجل الحركة الكامل</h3>
           </div>
           <div className="overflow-x-auto">
             <table className="w-full text-right text-sm">
               <thead className="bg-brand/5 text-slate-400 font-black uppercase text-[10px]">
                 <tr>
                    <th className="px-8 py-5">التاريخ</th>
                    <th className="px-8 py-5">العملية</th>
                    <th className="px-8 py-5">المعني</th>
                    <th className="px-8 py-5">التفاصيل</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-brand/5 italic">
                 {archive.map(entry => (
                   <tr key={entry.id} className="hover:bg-brand/5 text-[11px] font-bold">
                     <td className="px-8 py-5 text-slate-400" dir="ltr">{entry.date}</td>
                     <td className="px-8 py-5">
                        {entry.type === 'checkout' 
                          ? <span className="flex items-center gap-1 text-orange-600"><ArrowUpRight className="w-3 h-3" /> خروج</span>
                          : <span className="flex items-center gap-1 text-green-600"><ArrowDownLeft className="w-3 h-3" /> استرجاع</span>
                        }
                     </td>
                     <td className="px-8 py-5 opacity-90">{entry.teamName}</td>
                     <td className="px-8 py-5 text-slate-500 max-w-md">
                        {entry.items.map((i:any) => i.name + ' (' + (i.qty || i.returned) + ')').join('، ')}
                     </td>
                   </tr>
                 ))}
               </tbody>
             </table>
           </div>
        </div>
      )}

      {/* Modals Implementation... */}
      {isAddModalOpen && <AddEquipmentModal onClose={() => setIsAddModalOpen(false)} inventory={inventory} />}
      {isReturnModalOpen && currentReturnId && (
        <ReturnModal 
           checkout={checkouts.find(c => c.id === currentReturnId)!} 
           inventory={inventory}
           onClose={() => setIsReturnModalOpen(false)} 
        />
      )}
    </div>
  );
}

function TabButton({ active, onClick, icon, label, badge }: any) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex-1 flex items-center justify-center gap-3 py-4 px-8 rounded-2xl font-black text-sm transition-all duration-500 relative group",
        active 
          ? "bg-brand text-white shadow-2xl shadow-brand/40 border border-brand/20 scale-105 z-10" 
          : "text-slate-400 hover:text-brand hover:bg-brand/5"
      )}
    >
      {active && <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-white rounded-full shadow-[0_0_12px_white] animate-pulse" />}
      <span className={cn("transition-colors", active ? "text-white" : "group-hover:text-brand")}>{icon}</span>
      <span className="tracking-tight">{label}</span>
      {badge > 0 && (
        <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-600 text-[10px] rounded-full flex items-center justify-center border-2 border-brand-dark shadow-lg ring-1 ring-red-500/50">
          {badge}
        </span>
      )}
    </button>
  );
}

function InventorySelectionCard({ item, selected, onUpdate }: { item: EquipmentItem, selected: number, onUpdate: (id: string, d: number) => void, key?: any }) {
  const isAvailable = (item.availableQty - selected) > 0;

  return (
    <div className={cn(
      "glass-card p-6 border transition-all duration-500 group relative overflow-hidden flex items-center justify-between",
      selected > 0 ? "border-brand/40 bg-brand/5 shadow-[0_0_30px_rgba(220,38,38,0.1)]" : "border-brand/5 hover:border-brand/10"
    )}>
      <div className="flex-1 min-w-0 pr-2">
        <p className="font-black text-sm truncate leading-tight group-hover:text-brand transition-all">{item.name}</p>
        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">المتوفر: {item.availableQty}</p>
      </div>
      <div className="flex items-center gap-3 bg-brand/5 p-1 rounded-xl shrink-0 border border-brand/5 shadow-inner">
        <button 
          type="button" 
          onClick={() => onUpdate(item.id, 1)} 
          disabled={!isAvailable}
          className="w-10 h-10 flex items-center justify-center bg-brand/5 rounded-lg shadow-sm text-brand hover:bg-brand hover:text-white transition-all font-black border border-brand/10 disabled:opacity-30"
        >
          <Plus className="w-4 h-4" />
        </button>
        <span className="w-5 text-center text-xs font-black font-mono">{selected}</span>
        <button 
          type="button" 
          onClick={() => onUpdate(item.id, -1)} 
          disabled={selected === 0}
          className="w-10 h-10 flex items-center justify-center bg-brand/5 rounded-lg shadow-sm text-brand hover:bg-brand hover:text-white transition-all font-black border border-brand/10 disabled:opacity-30"
        >
          <Minus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

function CheckoutCard({ checkout, onReturn }: { checkout: Checkout, onReturn: () => void, key?: any }) {
  return (
    <div className="glass-card rounded-[2.5rem] border border-brand/5 shadow-2xl overflow-hidden flex flex-col group hover:scale-[1.02] transition-all duration-500">
       <div className="p-8 bg-brand/5 border-b border-brand/5 relative overflow-hidden">
          <div className="mesh-blob top-[-50px] right-[-50px] w-[100px] h-[100px] bg-brand/20 group-hover:bg-brand/30 transition-all duration-700" />
          <div className="flex justify-between items-start mb-6 relative z-10">
             <h4 className="font-black text-xl tracking-tight leading-tight">مع: {checkout.teamName}</h4>
             <span className="bg-brand text-white text-[10px] font-black px-4 py-1.5 rounded-xl shadow-lg shadow-brand/20 border border-brand/20 ring-2 ring-brand-dark">
                {checkout.items.reduce((a, b) => a + b.qty, 0)} قطع
             </span>
          </div>
          <p className="text-xs font-bold text-slate-400 mb-4 truncate italic leading-relaxed">{checkout.destination || 'بدون وجهة محددة'}</p>
          <div className="text-[10px] text-slate-500 font-black flex items-center gap-2 font-mono" dir="ltr">
             <Clock className="w-3.5 h-3.5 text-brand" /> 
             {checkout.date}
          </div>
       </div>
       <div className="p-8 flex-1 space-y-3 bg-brand/10 relative overflow-hidden">
          {checkout.items.map(i => (
             <div key={i.id} className="flex justify-between text-xs font-black p-4 bg-brand/5 rounded-2xl border border-brand/5 hover:bg-brand/10 transition-colors">
               <span className="opacity-70">{i.name}</span>
               <span className="text-brand font-black bg-brand/10 px-2 py-0.5 rounded-lg border border-brand/20">{i.qty} x</span>
             </div>
          ))}
       </div>
       <div className="p-6 bg-brand/5 border-t border-brand/5 flex gap-4">
         <button className="flex-1 bg-brand/5 border border-brand/10 text-slate-500 p-4 rounded-2xl font-black text-xs hover:bg-brand/10 hover:text-brand transition-all flex items-center justify-center gap-2 active:scale-95 group/btn">
            <Printer className="w-4 h-4 opacity-50 group-hover/btn:opacity-100" /> طباعة
         </button>
         <button onClick={onReturn} className="flex-[2] bg-indigo-600 text-white p-4 rounded-2xl font-black text-xs hover:bg-indigo-500 transition-all flex items-center justify-center gap-2 shadow-xl shadow-indigo-500/20 active:scale-95 group/btn">
            <CheckCircle2 className="w-4 h-4 group-hover/btn:scale-110 transition-transform" /> تأكيد الاستلام
         </button>
       </div>
    </div>
  );
}

function AddEquipmentModal({ onClose, inventory }: { onClose: () => void, inventory: EquipmentItem[] }) {
  const [data, setData] = useState({ name: '', category: CATEGORIES[0], qty: '1' });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const qtyNum = parseInt(data.qty);
    await addDoc(collection(db, 'inventory'), {
      name: data.name,
      category: data.category,
      totalQty: qtyNum,
      availableQty: qtyNum,
      lostQty: 0
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-brand-dark/40 z-[100] flex items-center justify-center p-4 backdrop-blur-xl animate-in fade-in duration-500" dir="rtl">
       <div className="glass-panel rounded-[2.5rem] shadow-2xl w-full max-w-md overflow-hidden relative border border-white/10">
          <div className="absolute top-0 left-0 w-full h-1 bg-brand/50" />
          <div className="p-8 border-b border-brand/5 flex justify-between items-center bg-brand/5">
             <h3 className="text-xl font-black tracking-tight leading-none italic">توسعة أسطول العتاد</h3>
             <button onClick={onClose} className="p-3 hover:bg-brand/10 text-slate-400 hover:text-brand rounded-2xl transition-all"><X /></button>
          </div>
          <form onSubmit={submit} className="p-10 space-y-6">
             <div>
               <label className="text-[10px] font-black text-slate-400 mb-2 block uppercase tracking-widest leading-none">تسمية المعدة / الموديل</label>
               <input 
                required 
                value={data.name} 
                onChange={e => setData({...data, name: e.target.value})} 
                className="w-full bg-brand/5 border border-brand/10 rounded-2xl px-6 py-5 font-bold outline-none focus:border-brand/50 transition-all placeholder:opacity-20" 
                placeholder="Sony A7iv..."
               />
             </div>
             <div>
               <label className="text-[10px] font-black text-slate-400 mb-2 block uppercase tracking-widest leading-none">التصنيف الفني</label>
               <select 
                value={data.category} 
                onChange={e => setData({...data, category: e.target.value})} 
                className="w-full bg-brand/5 border border-brand/10 rounded-2xl px-6 py-5 font-bold outline-none focus:border-brand/50 transition-all cursor-pointer"
               >
                 {CATEGORIES.map(c => <option key={c} value={c} className="bg-brand-dark">{c}</option>)}
               </select>
             </div>
             <div>
               <label className="text-[10px] font-black text-slate-400 mb-2 block uppercase tracking-widest leading-none">عدد الوحدات المضافة</label>
               <input 
                type="number" 
                required 
                value={data.qty} 
                onChange={e => setData({...data, qty: e.target.value})} 
                className="w-full bg-brand/5 border border-brand/10 rounded-2xl px-6 py-5 font-bold outline-none focus:border-brand/50 transition-all" 
               />
             </div>
             <button type="submit" className="w-full bg-brand text-white py-5 rounded-2xl font-black shadow-2xl shadow-brand/20 active:scale-95 transition-all text-lg tracking-widest uppercase">
                إيداع القطع في المخزن
             </button>
          </form>
       </div>
    </div>
  );
}

function ReturnModal({ checkout, inventory, onClose }: { checkout: Checkout, inventory: EquipmentItem[], onClose: () => void }) {
  const [returnValues, setReturnValues] = useState<Record<string, { returned: number, lost: number }>>(() => {
    const initial: any = {};
    checkout.items.forEach(i => {
      initial[i.id] = { returned: i.qty, lost: 0 };
    });
    return initial;
  });

  const handleConfirm = async () => {
    const itemsArray = checkout.items.map(i => ({
      id: i.id,
      name: i.name,
      ...returnValues[i.id]
    }));

    const batch = writeBatch(db);
    
    // Archive
    const archDoc = doc(collection(db, 'archive'));
    batch.set(archDoc, { 
      type: 'return', 
      date: new Date().toLocaleString('ar-DZ'),
      teamName: checkout.teamName,
      items: itemsArray
    });

    // Update inventory
    itemsArray.forEach(item => {
      const invRef = doc(db, 'inventory', item.id);
      const invItem = inventory.find(i => i.id === item.id);
      if (invItem) {
        batch.update(invRef, {
          availableQty: invItem.availableQty + item.returned,
          lostQty: invItem.lostQty + item.lost
        });
      }
    });

    // Delete checkout
    batch.delete(doc(db, 'checkouts', checkout.id));

    await batch.commit();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-brand-dark/40 z-[100] flex items-center justify-center p-4 backdrop-blur-xl animate-in fade-in duration-500" dir="rtl">
       <div className="glass-panel rounded-[3rem] shadow-2xl w-full max-w-2xl flex flex-col max-h-[85vh] border border-brand/10 overflow-hidden relative">
          <div className="absolute top-0 left-0 w-full h-1 bg-green-500/50" />
          <div className="p-8 md:p-12 border-b border-brand/5 bg-brand/5 flex justify-between items-center">
             <h3 className="text-2xl font-black flex items-center gap-4 tracking-tight">
                <div className="w-12 h-12 bg-green-500/20 rounded-2xl flex items-center justify-center text-green-400">
                   <ClipboardCheck className="w-7 h-7" />
                 </div>
                مراجعة واعتماد استلام العتاد
             </h3>
             <button onClick={onClose} className="p-3 hover:bg-brand/10 text-slate-400 hover:text-brand rounded-2xl transition-all"><X /></button>
          </div>
          <div className="flex-1 overflow-y-auto p-10 space-y-6">
             {checkout.items.map(item => (
               <div key={item.id} className="p-6 bg-brand/5 rounded-[2rem] border border-brand/10 flex flex-col md:flex-row items-center gap-6">
                  <div className="flex-1 w-full">
                    <div className="font-black text-lg italic">{item.name}</div>
                    <div className="text-[10px] text-slate-400 font-bold uppercase mt-1">العهدة الأساسية: {item.qty} قطع</div>
                  </div>
                  <div className="flex gap-4 w-full md:w-auto">
                    <div className="flex-1">
                      <label className="block text-[9px] font-black text-green-500 mb-1">✔️ سليم</label>
                      <input 
                        type="number" 
                        value={returnValues[item.id].returned}
                        onChange={e => {
                          const val = Math.min(item.qty, Math.max(0, parseInt(e.target.value) || 0));
                          setReturnValues({...returnValues, [item.id]: { returned: val, lost: item.qty - val }});
                        }}
                        className="w-20 bg-brand/5 border border-green-500/20 rounded-xl px-2 py-2 text-center font-black text-green-500" 
                      />
                    </div>
                    <div className="flex-1">
                      <label className="block text-[9px] font-black text-red-500 mb-1">❌ ضائع</label>
                      <input 
                        type="number" 
                        value={returnValues[item.id].lost}
                        onChange={e => {
                          const val = Math.min(item.qty, Math.max(0, parseInt(e.target.value) || 0));
                          setReturnValues({...returnValues, [item.id]: { lost: val, returned: item.qty - val }});
                        }}
                        className="w-20 bg-brand/5 border border-red-500/20 rounded-xl px-2 py-2 text-center font-black text-red-500" 
                      />
                    </div>
                  </div>
               </div>
             ))}
          </div>
          <div className="p-10 border-t border-brand/5 bg-brand/5 flex justify-end">
             <button onClick={handleConfirm} className="bg-green-600 text-white px-12 py-5 rounded-2xl font-black shadow-2xl shadow-green-500/40 hover:scale-[1.05] active:scale-95 transition-all text-sm tracking-widest uppercase">
                إغلاق العهدة وحفظ التقرير
             </button>
          </div>
       </div>
    </div>
  );
}
