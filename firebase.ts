import React, { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, limit, orderBy } from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { Task, EquipmentItem, Checkout } from '@/src/types';
import { Radio, Package, AlertCircle, CheckCircle2, Clock, Users } from 'lucide-react';
import { cn } from '@/src/lib/utils';

export default function Dashboard({ role }: { role: 'admin' | 'employee' }) {
  const [stats, setStats] = useState({
    pendingTasks: 0,
    overdueTasks: 0,
    activeCheckouts: 0,
    lowInventory: 0
  });

  useEffect(() => {
    // Listen for tasks
    const tasksQuery = query(collection(db, 'tasks'));
    const unsubscribeTasks = onSnapshot(tasksQuery, (snapshot) => {
      const data = snapshot.docs.map(doc => doc.data() as Task);
      setStats(prev => ({
        ...prev,
        pendingTasks: data.filter(t => t.status === 'pending').length,
        overdueTasks: data.filter(t => t.status === 'overdue').length
      }));
    });

    // Listen for inventory
    const inventoryQuery = query(collection(db, 'inventory'));
    const unsubscribeInventory = onSnapshot(inventoryQuery, (snapshot) => {
      const data = snapshot.docs.map(doc => doc.data() as EquipmentItem);
      setStats(prev => ({
        ...prev,
        lowInventory: data.filter(i => i.availableQty <= 2).length
      }));
    });

    // Listen for checkouts
    const checkoutsQuery = query(collection(db, 'checkouts'));
    const unsubscribeCheckouts = onSnapshot(checkoutsQuery, (snapshot) => {
      setStats(prev => ({
        ...prev,
        activeCheckouts: snapshot.size
      }));
    });

    return () => {
      unsubscribeTasks();
      unsubscribeInventory();
      unsubscribeCheckouts();
    };
  }, []);

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black tracking-tight">نظرة عامة على المؤسسة</h2>
          <p className="text-slate-400 font-bold mt-1">متابعة الأداء التشغيلي في الوقت الفعلي</p>
        </div>
        <div className="hidden md:flex items-center gap-2 bg-brand/5 border border-brand/10 px-4 py-2 rounded-xl text-xs font-bold text-slate-400 backdrop-blur-sm">
           <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.5)]" />
           بث حي للنظام
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          icon={<Clock />}
          label="مهام قيد التنفيذ"
          value={stats.pendingTasks}
          color="blue"
        />
        <StatCard 
          icon={<AlertCircle />}
          label="مهام متأخرة"
          value={stats.overdueTasks}
          color="red"
          pulse={stats.overdueTasks > 0}
        />
        <StatCard 
          icon={<Package />}
          label="طلبيات عتاد نشطة"
          value={stats.activeCheckouts}
          color="orange"
        />
        <StatCard 
          icon={<Radio />}
          label="عتاد منخفض المخزن"
          value={stats.lowInventory}
          color="purple"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Tasks */}
        <section className="glass-panel rounded-3xl p-8">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-black text-lg flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-brand/20 flex items-center justify-center text-brand">
                 <Clock className="w-4 h-4" />
              </div>
              آخر التكليفات الميدانية
            </h3>
          </div>
          <RecentTasksList />
        </section>

        {/* System Info */}
        <section className="glass-panel rounded-3xl p-8">
          <h3 className="font-black text-lg mb-8 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-400">
               <Users className="w-4 h-4" />
            </div>
            حالة اتصال النظام
          </h3>
          <div className="space-y-4">
            <div className="p-5 bg-brand/5 rounded-2xl flex items-center justify-between border border-brand/5">
              <span className="text-sm font-bold text-slate-400">مستوى الوصول الحالي</span>
              <span className={cn(
                "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider border",
                role === 'admin' ? "bg-green-500/10 text-green-400 border-green-500/20 shadow-[0_0_10px_rgba(34,197,94,0.1)]" : "bg-blue-500/10 text-blue-400 border-blue-500/20"
              )}>
                {role === 'admin' ? "مدير التحرير" : "فريق العمل"}
              </span>
            </div>
            <div className="p-5 bg-brand/5 rounded-2xl flex items-center justify-between border border-brand/5">
              <span className="text-sm font-bold text-slate-400">تزامن السحابة</span>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
                <span className="text-xs font-black text-green-400 uppercase">نشط جداً</span>
              </div>
            </div>
            <div className="p-5 bg-indigo-500/5 rounded-2xl border border-indigo-500/10 mt-6">
               <p className="text-xs font-black text-indigo-300 uppercase tracking-widest mb-1 italic">إشعار أمني</p>
               <p className="text-[11px] opacity-70 leading-relaxed font-bold">كل العمليات على هذه المنصة مشفرة ومؤمنة عبر بروتوكولات Google Cloud.</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color, pulse }: any) {
  const colors: any = {
    blue: "text-blue-400 border-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.1)]",
    red: "text-red-400 border-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.1)]",
    orange: "text-orange-400 border-orange-500/20 shadow-[0_0_15px_rgba(249,115,22,0.1)]",
    purple: "text-purple-400 border-purple-500/20 shadow-[0_0_15px_rgba(168,85,247,0.1)]"
  };

  return (
    <div className={cn(
      "glass-card p-6 flex flex-col justify-between h-[160px] group border-brand/5 shadow-lg",
      colors[color],
      pulse && "animate-pulse border-red-500/40"
    )}>
      <div className="flex items-center justify-between">
        <div className="p-3 bg-brand/5 rounded-2xl border border-brand/10 group-hover:bg-brand/10 transition-colors">
          {icon}
        </div>
        <span className="text-4xl font-black">{value}</span>
      </div>
      <div>
        <p className="font-bold text-xs opacity-50 uppercase tracking-widest">{label}</p>
        <div className="w-full h-1 bg-brand/5 rounded-full mt-3 overflow-hidden">
           <div className={cn(
             "h-full rounded-full w-[40%] transition-all duration-1000",
             color === 'blue' ? 'bg-blue-500' : color === 'red' ? 'bg-red-500' : color === 'orange' ? 'bg-orange-500' : 'bg-purple-500'
           )} />
        </div>
      </div>
    </div>
  );
}

function RecentTasksList() {
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'tasks'), orderBy('createdAt', 'desc'), limit(5));
    return onSnapshot(q, (snapshot) => {
      setTasks(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task)));
    });
  }, []);

  if (tasks.length === 0) {
    return <p className="text-center py-12 text-slate-500 font-black italic text-sm tracking-widest opacity-30">لا توجد تكليفات نشطة حالياً</p>;
  }

  return (
    <div className="space-y-3">
      {tasks.map(task => (
        <div key={task.id} className="p-5 bg-brand/5 rounded-2xl border border-brand/5 flex items-center justify-between hover:bg-brand/10 transition-all group">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-brand/5 rounded-xl flex items-center justify-center text-xl shadow-inner group-hover:scale-105 transition-transform">
               {task.status === 'completed' ? '✅' : '🕒'}
            </div>
            <div>
              <h4 className="font-black text-sm tracking-tight">{task.title}</h4>
              <p className="text-[10px] text-slate-400 font-bold mt-1 uppercase tracking-wider">{task.journalistName}</p>
            </div>
          </div>
          <span className={cn(
            "text-[9px] font-black px-3 py-1 rounded-lg border uppercase tracking-tighter",
            task.status === 'completed' ? "bg-green-500/10 text-green-400 border-green-500/20" : 
            task.status === 'overdue' ? "bg-red-500/10 text-red-400 border-red-500/20" : "bg-blue-500/10 text-blue-400 border-blue-500/20"
          )}>
            {task.status === 'completed' ? "منجزة" : task.status === 'overdue' ? "متأخرة" : "جارية"}
          </span>
        </div>
      ))}
    </div>
  );
}
