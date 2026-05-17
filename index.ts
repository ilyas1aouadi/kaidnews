import React, { useState, useEffect, FormEvent } from 'react';
import { collection, addDoc, updateDoc, deleteDoc, doc, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { Task, Priority, TaskStatus, ListData } from '@/src/types';
import { Plus, Search, Filter, Trash2, CheckCircle2, Clock, MapPin, User, AlertTriangle, Settings2, Bell, Layout, Radio, Check, X } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { format } from 'date-fns';
import { arDZ } from 'date-fns/locale';

export default function TaskModule({ role }: { role: 'admin' | 'employee' }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [journalists, setJournalists] = useState<ListData[]>([]);
  const [programs, setPrograms] = useState<ListData[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<TaskStatus | 'all'>('all');
  const [isManageModalOpen, setIsManageModalOpen] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    journalistName: '',
    title: '',
    departureTime: '',
    returnTime: '',
    deadline: '',
    priority: 'normal' as Priority
  });

  useEffect(() => {
    const qTasks = query(collection(db, 'tasks'), orderBy('createdAt', 'desc'));
    const unsubTasks = onSnapshot(qTasks, (snapshot) => {
      setTasks(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task)));
    });

    const unsubJournalists = onSnapshot(collection(db, 'journalists'), (snapshot) => {
      setJournalists(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ListData)));
    });

    const unsubPrograms = onSnapshot(collection(db, 'programs'), (snapshot) => {
      setPrograms(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ListData)));
    });

    return () => {
      unsubTasks();
      unsubJournalists();
      unsubPrograms();
    };
  }, []);

  const handleAddTask = async (e: FormEvent) => {
    e.preventDefault();
    if (role !== 'admin') return;
    
    try {
      await addDoc(collection(db, 'tasks'), {
        ...formData,
        status: 'pending',
        notified: false,
        createdAt: new Date().toISOString()
      });
      setFormData({ journalistName: '', title: '', departureTime: '', returnTime: '', deadline: '', priority: 'normal' });
    } catch (err) {
      console.error(err);
    }
  };

  const handleCompleteTask = async (id: string) => {
    if (role !== 'admin') return;
    await updateDoc(doc(db, 'tasks', id), {
      status: 'completed',
      completedAt: new Date().toISOString()
    });
  };

  const handleDeleteTask = async (id: string) => {
    if (role !== 'admin' || !confirm('حذف المهمة نهائياً؟')) return;
    await deleteDoc(doc(db, 'tasks', id));
  };

  const filteredTasks = tasks.filter(t => {
    const matchesSearch = t.journalistName.toLowerCase().includes(search.toLowerCase()) || 
                          t.title.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' || t.status === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-8 min-h-screen pb-20 animate-in fade-in duration-500">
      <header className="flex flex-wrap justify-between items-end gap-6">
        <div>
          <h2 className="text-3xl font-black tracking-tight">إدارة التكليفات الميدانية</h2>
          <p className="text-slate-400 font-bold mt-1">تنسيق حركة الطواقم الصحفية ومتابعة المنجزات</p>
        </div>
        {role === 'admin' && (
          <button 
            onClick={() => setIsManageModalOpen(true)}
            className="flex items-center gap-2 bg-brand/5 text-slate-500 px-6 py-3 rounded-2xl text-sm font-bold hover:bg-brand/10 hover:text-brand border border-brand/10 transition-all shadow-xl backdrop-blur-sm"
          >
            <Settings2 className="w-4 h-4" />
            تخصيص القوائم العامة
          </button>
        )}
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-10">
        {/* Form Panel (Admin Only) */}
        {role === 'admin' && (
          <div className="xl:col-span-1">
            <div className="glass-panel rounded-3xl p-8 sticky top-24">
              <h3 className="font-black text-lg mb-8 flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-brand/20 flex items-center justify-center text-brand">
                   <Plus className="w-4 h-4" />
                </div>
                إنشاء تكليف جديد
              </h3>
              <form onSubmit={handleAddTask} className="space-y-6">
                <div>
                  <label className="text-[10px] font-black text-slate-400 mb-2 block uppercase tracking-widest leading-none">الصحفي المسؤول</label>
                  <select 
                    required
                    value={formData.journalistName}
                    onChange={e => setFormData({...formData, journalistName: e.target.value})}
                    className="w-full bg-brand/5 border border-brand/10 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-4 focus:ring-brand/10 focus:border-brand/40 outline-none transition cursor-pointer"
                  >
                    <option value="" className="bg-brand-dark">اختر من القائمة...</option>
                    {journalists.map(j => <option key={j.id} value={j.name} className="bg-brand-dark">{j.name}</option>)}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-black text-slate-400 mb-2 block uppercase tracking-widest leading-none">المهمة / البرنامج</label>
                  <select 
                    required
                    value={formData.title}
                    onChange={e => setFormData({...formData, title: e.target.value})}
                    className="w-full bg-brand/5 border border-brand/10 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-4 focus:ring-brand/10 focus:border-brand/40 outline-none transition cursor-pointer"
                  >
                    <option value="" className="bg-brand-dark">اختر المهمة المكلف بها...</option>
                    {programs.map(p => <option key={p.id} value={p.name} className="bg-brand-dark">{p.name}</option>)}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[9px] font-black text-slate-500 mb-1.5 block uppercase">وقت الانطلاق</label>
                    <input 
                      type="time" 
                      value={formData.departureTime}
                      onChange={e => setFormData({...formData, departureTime: e.target.value})}
                      className="w-full bg-brand/5 border border-brand/10 rounded-xl px-4 py-3 text-xs font-bold outline-none focus:border-brand/40" 
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-black text-slate-500 mb-1.5 block uppercase">وقت العودة</label>
                    <input 
                      type="time" 
                      value={formData.returnTime}
                      onChange={e => setFormData({...formData, returnTime: e.target.value})}
                      className="w-full bg-brand/5 border border-brand/10 rounded-xl px-4 py-3 text-xs font-bold outline-none focus:border-brand/40" 
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-black text-brand mb-2 block uppercase tracking-widest leading-none">الموعد النهائي للتسليم</label>
                  <input 
                    type="datetime-local" 
                    required
                    value={formData.deadline}
                    onChange={e => setFormData({...formData, deadline: e.target.value})}
                    className="w-full bg-brand/5 border border-brand/10 rounded-2xl px-5 py-4 text-sm font-bold focus:border-brand/40 outline-none transition" 
                  />
                </div>

                <button type="submit" className="w-full bg-brand text-white font-black py-5 rounded-2xl shadow-2xl shadow-brand/20 hover:scale-[1.02] active:scale-95 transition-all text-sm tracking-widest uppercase">
                  تأكيد وإرسال التكليف
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Content Panel */}
        <div className={cn("space-y-8", role === 'admin' ? "xl:col-span-3" : "xl:col-span-4")}>
          {/* Filters */}
          <div className="glass-panel rounded-3xl p-6 flex flex-wrap items-center justify-between gap-6">
            <div className="relative flex-1 min-w-[280px]">
              <Search className="absolute right-5 top-1/2 -translate-y-1/2 opacity-20 w-4 h-4" />
              <input 
                type="text" 
                placeholder="ابحث عن صحفي، مهمة، أو برنامج..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pr-14 pl-6 py-4 bg-brand/5 border border-brand/5 rounded-2xl text-sm font-bold outline-none focus:border-brand/10 focus:bg-brand/10 transition"
              />
            </div>
            <div className="flex items-center gap-3">
              <Filter className="w-4 h-4 text-slate-500" />
              <select 
                value={filter}
                onChange={e => setFilter(e.target.value as any)}
                className="bg-brand/5 border border-brand/10 rounded-2xl px-6 py-4 text-sm font-bold outline-none cursor-pointer hover:bg-brand/10 transition-colors"
              >
                <option value="all" className="bg-brand-dark">عرض كل الحالات</option>
                <option value="pending" className="bg-brand-dark">قيد التنفيذ</option>
                <option value="overdue" className="bg-brand-dark">تجاوزت الموعد</option>
                <option value="completed" className="bg-brand-dark">المهام المكتملة</option>
              </select>
            </div>
          </div>

          {/* Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {filteredTasks.map(task => (
              <TaskCard 
                key={task.id} 
                task={task} 
                role={role}
                onComplete={() => handleCompleteTask(task.id)}
                onDelete={() => handleDeleteTask(task.id)}
              />
            ))}
            {filteredTasks.length === 0 && (
              <div className="col-span-full py-32 text-center text-white/5 italic">
                <Layout className="w-32 h-32 mx-auto mb-6 opacity-5" />
                <p className="text-2xl font-black tracking-widest uppercase">لا توجد بيانات مطابقة</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Lists Management Modal */}
      {isManageModalOpen && (
        <ManageListsModal 
          journalists={journalists}
          programs={programs}
          onClose={() => setIsManageModalOpen(false)}
        />
      )}
    </div>
  );
}

function TaskCard({ task, role, onComplete, onDelete }: { task: Task, role: "admin" | "employee", onComplete: () => Promise<void> | void, onDelete: () => Promise<void> | void, key?: any }) {
  const isOverdue = task.status === 'overdue' || (task.status === 'pending' && new Date() > new Date(task.deadline));
  const isDone = task.status === 'completed';

  return (
    <div className={cn(
      "glass-card p-8 group relative overflow-hidden transition-all duration-500 hover:scale-[1.01]",
      isDone && "opacity-60 grayscale-[0.5]",
      isOverdue && "border-red-500/30"
    )}>
      {isOverdue && !isDone && (
        <div className="absolute top-0 right-0 p-1.5 bg-red-500/20 text-red-400 text-[8px] font-black uppercase tracking-tighter rounded-bl-xl border-l border-b border-red-500/20 shadow-[0_0_10px_rgba(239,68,68,0.2)]">
          تجاوز الموعد
        </div>
      )}
      
      <div className="flex justify-between items-start mb-6">
        <div className="flex items-center gap-4">
          <div className={cn(
            "w-14 h-14 rounded-2xl flex items-center justify-center text-xl shadow-inner border border-brand/5",
            isDone ? "bg-green-500/10 text-green-500" : "bg-brand/5 opacity-50 text-slate-400"
          )}>
            {isDone ? <Check className="w-8 h-8 font-black" /> : <Clock className="w-8 h-8" />}
          </div>
          <div>
            <h4 className={cn("font-black text-xl tracking-tight leading-tight", isDone && "line-through opacity-50")}>{task.title}</h4>
            <div className="flex items-center gap-2 mt-1.5">
               <User className="w-3 h-3 text-brand" />
               <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">{task.journalistName}</p>
            </div>
          </div>
        </div>
        {!isDone && (
          <button 
            onClick={onComplete}
            className="w-12 h-12 bg-green-500/10 hover:bg-green-500 text-green-500 hover:text-white rounded-2xl flex items-center justify-center transition-all border border-green-500/20 shadow-lg shadow-green-500/10"
            title="علامة اكتمال"
          >
            <Check className="w-6 h-6 font-bold" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-6 bg-brand/5 p-5 rounded-2xl border border-brand/5 mb-6">
        <div className="flex flex-col">
          <span className="text-[10px] text-slate-500 font-black uppercase mb-1.5 tracking-widest">خروج</span>
          <span className="text-sm font-black flex items-center gap-2">
            <Radio className="w-3.5 h-3.5 text-brand" /> 
            {task.departureTime || '--:--'}
          </span>
        </div>
        <div className="flex flex-col border-r pr-6 border-brand/5">
          <span className="text-[10px] text-slate-500 font-black uppercase mb-1.5 tracking-widest">عودة</span>
          <span className="text-sm font-black flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-indigo-400" /> 
            {task.returnTime || '--:--'}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between pt-6 border-t border-white/5">
        <div>
          <span className="text-[10px] text-slate-500 font-black block mb-1.5 uppercase">الموعد النهائي للتسليم:</span>
          <span className={cn(
            "text-[11px] font-black px-3 py-1.5 rounded-lg border", 
            isOverdue && !isDone ? "text-red-500 bg-red-500/10 border-red-500/20 shadow-[0_0_10px_rgba(239,68,68,0.1)]" : "text-slate-400 bg-brand/5 border-brand/5"
          )}>
            {format(new Date(task.deadline), 'PP p', { locale: arDZ })}
          </span>
        </div>
        
        {isDone ? (
          <div className="flex items-center gap-2 text-green-400 font-black text-xs bg-green-500/10 px-4 py-2 rounded-xl border border-green-500/20">
            <CheckCircle2 className="w-4 h-4" />
            منجزة تماماً
          </div>
        ) : (
          role === 'admin' ? (
            <button 
              onClick={onDelete}
              className="p-3 text-slate-600 hover:text-red-500 bg-white/5 hover:bg-red-500/10 rounded-xl transition-all border border-white/5"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          ) : null
        )}
      </div>
    </div>
  );
}
function ManageListsModal({ journalists, programs, onClose }: { journalists: ListData[], programs: ListData[], onClose: () => void }) {
  const [newJournalist, setNewJournalist] = useState('');
  const [newProgram, setNewProgram] = useState('');

  const add = async (col: string, val: string) => {
    if (!val.trim()) return;
    await addDoc(collection(db, col), { name: val });
    if (col === 'journalists') setNewJournalist(''); else setNewProgram('');
  };

  const remove = async (col: string, id: string) => {
    if (!confirm('حذف نهائي؟')) return;
    await deleteDoc(doc(db, col, id));
  };

  return (
    <div className="fixed inset-0 bg-brand-dark/40 z-[100] flex items-center justify-center p-4 backdrop-blur-xl animate-in font-sans">
      <div className="glass-panel rounded-[3rem] shadow-2xl w-full max-w-4xl h-[80vh] flex flex-col overflow-hidden">
        <div className="p-8 border-b border-brand/5 flex justify-between items-center bg-brand/5">
          <h3 className="text-2xl font-black flex items-center gap-3">
            <Settings2 className="w-6 h-6 text-brand" />
            تخصيص القوائم العامة
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-brand/10 text-slate-400 hover:text-brand rounded-full transition-colors">
            <X />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-10 grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Journalists */}
          <div className="space-y-6">
            <h4 className="font-black opacity-70 flex justify-between items-center border-b border-brand/5 pb-2">
              الصحفيين
              <span className="bg-brand/10 text-brand text-xs px-2 py-1 rounded-lg">{journalists.length}</span>
            </h4>
            <div className="flex gap-2">
              <input 
                value={newJournalist} onChange={e => setNewJournalist(e.target.value)}
                className="flex-1 bg-brand/5 border-none rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-brand font-bold" 
                placeholder="اسم الصحفي الجديد..."
              />
              <button onClick={() => add('journalists', newJournalist)} className="bg-brand text-white px-6 py-3 rounded-2xl font-black shadow-lg shadow-brand/20">إضافة</button>
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
              {journalists.map(j => (
                <div key={j.id} className="flex justify-between items-center p-4 bg-brand/5 border border-brand/5 rounded-2xl hover:border-brand/40 transition-colors">
                  <span className="font-bold text-sm">{j.name}</span>
                  <button onClick={() => remove('journalists', j.id)} className="text-slate-300 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
          </div>

          {/* Programs */}
          <div className="space-y-6">
            <h4 className="font-black opacity-70 flex justify-between items-center border-b border-brand/5 pb-2">
              البرامج والمهمات
              <span className="bg-brand/10 text-brand text-xs px-2 py-1 rounded-lg">{programs.length}</span>
            </h4>
            <div className="flex gap-2">
              <input 
                value={newProgram} onChange={e => setNewProgram(e.target.value)}
                className="flex-1 bg-brand/5 border-none rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-brand font-bold" 
                placeholder="المهمة / البرنامج..."
              />
              <button onClick={() => add('programs', newProgram)} className="bg-brand text-white px-6 py-3 rounded-2xl font-black shadow-lg shadow-brand/20">إضافة</button>
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
              {programs.map(p => (
                <div key={p.id} className="flex justify-between items-center p-4 bg-brand/5 border border-brand/5 rounded-2xl hover:border-brand/40 transition-colors">
                  <span className="font-bold text-sm">{p.name}</span>
                  <button onClick={() => remove('programs', p.id)} className="text-slate-300 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
