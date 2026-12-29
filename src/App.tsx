import { useMemo, useState } from 'react'
import {
  LayoutDashboard, CalendarCheck, Wallet, CalendarDays, BriefcaseBusiness,
  Clock3, ChartNoAxesCombined, Bell, DatabaseBackup, Settings, Menu, Moon,
  Sun, Plus, Search, ChevronDown, Download, Upload, Printer, Mail, Filter,
  CircleHelp, X, CheckCircle2, AlertTriangle, Clock, FileText, ArrowUpRight,
  ArrowDownRight, CalendarRange, MapPin, ClipboardList, Save, ShieldCheck,
  SlidersHorizontal, History, RefreshCw, Cloud, Smartphone, Monitor, MoonStar
} from 'lucide-react'

type Page = 'home'|'leaves'|'balances'|'calendar'|'missions'|'overtime'|'reports'|'alerts'|'backup'|'settings'
const nav: {id:Page; label:string; icon:any}[] = [
  {id:'home',label:'الرئيسية',icon:LayoutDashboard},
  {id:'leaves',label:'الإجازات',icon:CalendarCheck},
  {id:'balances',label:'الأرصدة',icon:Wallet},
  {id:'calendar',label:'التقويم',icon:CalendarDays},
  {id:'missions',label:'المأموريات',icon:BriefcaseBusiness},
  {id:'overtime',label:'الأعمال الإضافية',icon:Clock3},
  {id:'reports',label:'التقارير والإحصائيات',icon:ChartNoAxesCombined},
  {id:'alerts',label:'التنبيهات',icon:Bell},
  {id:'backup',label:'النسخ الاحتياطي والمزامنة',icon:DatabaseBackup},
  {id:'settings',label:'الإعدادات',icon:Settings},
]
const titles: Record<Page,string> = {
  home:'الرئيسية', leaves:'إدارة الإجازات', balances:'الأرصدة والحركات المالية',
  calendar:'التقويم', missions:'المأموريات', overtime:'الأعمال الإضافية',
  reports:'التقارير والإحصائيات', alerts:'التنبيهات', backup:'النسخ الاحتياطي والمزامنة', settings:'الإعدادات'
}
const fmt = (n:number) => new Intl.NumberFormat('en-US').format(n)

function IslamicClock(){
  const now = new Date()
  const time = now.toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:true,timeZone:'Africa/Cairo'})
  const greg = new Intl.DateTimeFormat('ar-EG-u-nu-latn',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'Africa/Cairo'}).format(now)
  const hijri = new Intl.DateTimeFormat('ar-EG-u-ca-islamic-umalqura',{day:'numeric',month:'long',year:'numeric',timeZone:'Africa/Cairo'}).format(now)
  return <div className="islamic-clock">
    <div className="ornament top-ornament">۞　☾　۞</div>
    <div className="clock-caption">الوقت الآن</div>
    <div className="clock-time" dir="ltr">{time}</div>
    <div className="gold-line"/>
    <div className="clock-caption">التاريخ الميلادي</div>
    <div className="greg-date">{greg}</div>
    <div className="gold-line"/>
    <div className="clock-caption">التاريخ الهجري</div>
    <div className="hijri-date">{hijri} هـ</div>
    <div className="ornament bottom-ornament">✦　۞　✦</div>
  </div>
}

function StatCard({label,value,sub,color,icon:Icon}:any){
  return <div className="stat-card">
    <div className={`stat-icon ${color}`}><Icon size={19}/></div>
    <div className="stat-copy"><span>{label}</span><strong>{value}</strong><small>{sub}</small></div>
  </div>
}
function SectionTitle({title,desc,action}:any){
  return <div className="section-title"><div><h2>{title}</h2>{desc&&<p>{desc}</p>}</div>{action}</div>
}
function EmptyState({icon:Icon=FileText,title,desc}:any){
  return <div className="empty-state"><div className="empty-icon"><Icon size={26}/></div><b>{title}</b><span>{desc}</span></div>
}

export default function App(){
  const [page,setPage] = useState<Page>('home')
  const [dark,setDark] = useState(false)
  const [mobileOpen,setMobileOpen] = useState(false)
  const [showLeaveForm,setShowLeaveForm] = useState(false)
  const [leaveType,setLeaveType] = useState('اعتيادي')
  const [leaveStatus,setLeaveStatus] = useState('مخطط')
  const [startDate,setStartDate] = useState('')
  const [endDate,setEndDate] = useState('')
  const [reason,setReason] = useState('')
  const [search,setSearch] = useState('')
  const [toast,setToast] = useState('')
  const [hijriOffset,setHijriOffset] = useState(0)
  const [annualBalance,setAnnualBalance] = useState('30')
  const [carriedBalance,setCarriedBalance] = useState('0')
  const [groupBalance,setGroupBalance] = useState('0')
  const [themeMode,setThemeMode] = useState('فاتح')
  const [holidays,setHolidays] = useState('استبعاد العطلات الرسمية المؤكدة')
  const [records,setRecords] = useState<any[]>([])
  const [missions,setMissions] = useState<any[]>([])
  const [missionName,setMissionName] = useState('')
  const [missionDate,setMissionDate] = useState('')
  const [overtimeHours,setOvertimeHours] = useState('')
  const [overtimeDate,setOvertimeDate] = useState('')
  const [showMissionForm,setShowMissionForm] = useState(false)
  const [showOvertimeForm,setShowOvertimeForm] = useState(false)

  const currentYear = new Date().getFullYear()
  const todayLabel = new Intl.DateTimeFormat('ar-EG',{dateStyle:'full',timeZone:'Africa/Cairo'}).format(new Date())
  const executed = records.filter(r=>r.status==='منفذ').reduce((s,r)=>s+r.days,0)
  const planned = records.filter(r=>r.status==='مخطط').reduce((s,r)=>s+r.days,0)
  const annualAvailable = Math.max(0,Number(annualBalance||0)-executed)
  const filteredRecords = records.filter(r=>(r.type+r.reason+r.status).includes(search))
  const notify = (msg:string)=>{setToast(msg);window.setTimeout(()=>setToast(''),2800)}
  const calcDays = (a:string,b:string) => {
    if(!a||!b||b<a) return 0
    let count=0
    const d=new Date(a+'T12:00:00'), end=new Date(b+'T12:00:00')
    while(d<=end){const day=d.getDay();if(day!==5&&day!==6)count++;d.setDate(d.getDate()+1)}
    return count
  }
  const draftDays = calcDays(startDate,endDate)
  const addLeave = () => {
    if(!startDate||!endDate||endDate<startDate){notify('يرجى إدخال فترة صحيحة للإجازة');return}
    const days=draftDays
    if(leaveStatus==='منفذ' && leaveType==='اعتيادي' && days>annualAvailable){notify('الرصيد الاعتيادي غير كافٍ');return}
    if(leaveStatus==='منفذ' && leaveType==='مرضي' && days>3){notify('مراجعة رصيد المرضي للربع الحالي مطلوبة قبل التنفيذ');return}
    setRecords(prev=>[{id:Date.now(),type:leaveType,status:leaveStatus,start:startDate,end:endDate,days,reason},...prev])
    setShowLeaveForm(false);setStartDate('');setEndDate('');setReason('')
    notify(leaveStatus==='منفذ'?'تم تسجيل الإجازة المنفذة في النموذج الأولي':'تم حفظ الإجازة دون خصم من الرصيد')
  }
  const addMission=()=>{if(!missionName||!missionDate){notify('أدخل بيانات المأمورية');return}setMissions(p=>[{id:Date.now(),name:missionName,date:missionDate},...p]);setMissionName('');setMissionDate('');setShowMissionForm(false);notify('تمت إضافة المأمورية')}
  const addOvertime=()=>{if(!overtimeDate||!overtimeHours){notify('أدخل التاريخ وعدد الساعات');return}notify('تم تسجيل الإضافي في واجهة النموذج');setOvertimeDate('');setOvertimeHours('');setShowOvertimeForm(false)}
  const changeStatus=(id:number,status:string)=>{setRecords(p=>p.map(r=>r.id===id?{...r,status}:r));notify(status==='منفذ'?'تم تحديث الحالة؛ راجع الرصيد قبل الاعتماد النهائي':'تم تحديث حالة السجل')}
  const exportJson=()=>{const data={version:'0.1.0-ui-prototype',year:currentYear,records,missions,balances:{annualBalance,carriedBalance,groupBalance},exportedAt:new Date().toISOString()};const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='my-leave-manager-backup.json';a.click();URL.revokeObjectURL(a.href);notify('تم إنشاء ملف JSON')}
  const shellClass = dark?'app-shell dark':'app-shell'

  return <div className={shellClass}>
    <aside className={`sidebar ${mobileOpen?'open':''}`}>
      <div className="brand"><div className="brand-mark"><MoonStar size={23}/></div><div><b>إجازاتي 2027</b><small>MY LEAVE MANAGER</small></div><button className="mobile-close" onClick={()=>setMobileOpen(false)}><X size={19}/></button></div>
      <div className="nav-label">القائمة الرئيسية</div>
      <nav>{nav.map(item=>{const Icon=item.icon;return <button key={item.id} className={`nav-item ${page===item.id?'active':''}`} onClick={()=>{setPage(item.id);setMobileOpen(false)}}><Icon size={18}/><span>{item.label}</span>{page===item.id&&<i/>}</button>})}</nav>
      <div className="sidebar-bottom"><div className="local-status"><span className="pulse"/> يعمل محليًا على هذا الجهاز</div><small>الإصدار الأولي 0.1.0</small></div>
    </aside>
    {mobileOpen&&<div className="scrim" onClick={()=>setMobileOpen(false)}/>}
    <main className="main-area">
      <header className="topbar">
        <div className="topbar-start"><button className="icon-button menu-button" onClick={()=>setMobileOpen(true)}><Menu/></button><div><div className="breadcrumb">إجازاتي <span>/</span> {titles[page]}</div><h1>{titles[page]}</h1></div></div>
        <div className="topbar-actions"><span className="today-chip"><CalendarDays size={15}/>{todayLabel}</span><button className="icon-button" title="تبديل المظهر" onClick={()=>setDark(!dark)}>{dark?<Sun size={19}/>:<Moon size={19}/>}</button><button className="icon-button notification-button" onClick={()=>setPage('alerts')}><Bell size={19}/><i/></button><div className="avatar">م</div></div>
      </header>

      {page==='home'&&<div className="page-content">
        <div className="welcome-row"><div><h2>أهلاً بك في إجازاتي <span>✦</span></h2><p>تابع أرصدتك وإجازاتك ومواعيدك من مكان واحد.</p></div><button className="primary-btn" onClick={()=>setShowLeaveForm(true)}><Plus size={18}/> إضافة إجازة</button></div>
        <IslamicClock/>
        <div className="section-heading"><h3>ملخص الأرصدة</h3><button className="text-link" onClick={()=>setPage('balances')}>إدارة الأرصدة <ArrowUpRight size={15}/></button></div>
        <div className="stats-grid">
          <StatCard label="الاعتيادي المتاح" value={`${fmt(annualAvailable)} يوم`} sub={`من أصل ${annualBalance} يوم`} color="green" icon={CalendarCheck}/>
          <StatCard label="المرحل المتاح" value={`${carriedBalance} يوم`} sub="إدخال يدوي مستقل" color="blue" icon={History}/>
          <StatCard label="الجماعي المتاح" value={`${groupBalance} يوم`} sub="رصيد جماعي مستقل" color="purple" icon={UsersIcon}/>
          <StatCard label="المرضي – الربع الحالي" value="3 أيام" sub="قبل الاستخدام · لا يرحّل" color="amber" icon={ShieldCheck}/>
        </div>
        <div className="dashboard-grid">
          <section className="panel">
            <SectionTitle title="ملخص الإجازات" desc="حالة الإجازات المسجلة في التطبيق"/>
            <div className="summary-line"><span><i className="dot green-dot"/> منفذة</span><b>{executed} يوم</b></div>
            <div className="summary-line"><span><i className="dot blue-dot"/> مخططة</span><b>{planned} يوم</b></div>
            <div className="summary-line"><span><i className="dot gray-dot"/> ملغاة</span><b>{records.filter(r=>r.status==='ملغى').length} سجل</b></div>
            <div className="balance-progress"><div style={{width:`${Math.min(100,Number(annualBalance)?executed/Number(annualBalance)*100:0)}%`}}/></div>
            <small className="muted">المخطط لا يخصم من الرصيد الفعلي.</small>
          </section>
          <section className="panel holiday-panel">
            <SectionTitle title="العطلة الرسمية القادمة" desc="العطلات المؤكدة فقط"/>
            <div className="holiday-empty"><div className="holiday-icon"><CalendarRange size={23}/></div><div><b>لم يتم تحميل قائمة العطلات بعد</b><p>يمكن إضافة العطلات المؤكدة أو تعديلها من الإعدادات.</p></div></div>
            <button className="outline-btn" onClick={()=>setPage('settings')}>إدارة العطلات</button>
          </section>
        </div>
        <section className="panel quick-panel"><SectionTitle title="الوصول السريع" desc="أهم الوظائف اليومية"/><div className="quick-actions">
          <button onClick={()=>setShowLeaveForm(true)}><span className="quick-icon blue"><Plus/></span><b>إضافة إجازة</b></button>
          <button onClick={()=>setPage('missions')}><span className="quick-icon purple"><BriefcaseBusiness/></span><b>تسجيل مأمورية</b></button>
          <button onClick={()=>setPage('overtime')}><span className="quick-icon amber"><Clock3/></span><b>إضافة عمل إضافي</b></button>
          <button onClick={()=>setPage('reports')}><span className="quick-icon green"><ChartNoAxesCombined/></span><b>عرض التقارير</b></button>
        </div></section>
      </div>}

      {page==='leaves'&&<div className="page-content">
        <SectionTitle title="سجل الإجازات" desc="إضافة ومتابعة الإجازات حسب النوع والحالة" action={<button className="primary-btn" onClick={()=>setShowLeaveForm(true)}><Plus size={18}/> إجازة جديدة</button>}/>
        <div className="filter-row"><div className="search-box"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="ابحث بالنوع أو السبب أو الحالة"/></div><button className="outline-btn"><Filter size={16}/> تصفية</button></div>
        <div className="panel table-panel"><div className="table-wrap"><table><thead><tr><th>النوع</th><th>الفترة</th><th>الأيام</th><th>الحالة</th><th>السبب</th><th>الإجراء</th></tr></thead><tbody>
          {filteredRecords.map(r=><tr key={r.id}><td><b>{r.type}</b></td><td dir="ltr">{r.start} — {r.end}</td><td>{r.days}</td><td><span className={`status ${r.status==='منفذ'?'done':r.status==='مخطط'?'planned':'cancelled'}`}>{r.status}</span></td><td>{r.reason||'—'}</td><td><select value={r.status} onChange={e=>changeStatus(r.id,e.target.value)}><option>مخطط</option><option>منفذ</option><option>ملغى</option></select></td></tr>)}
          {!filteredRecords.length&&<tr><td colSpan={6}><EmptyState icon={CalendarCheck} title="لا توجد إجازات مسجلة" desc="ابدأ بإضافة أول إجازة لك."/></td></tr>}
        </tbody></table></div></div>
        <div className="notice"><AlertTriangle size={17}/> هذه نسخة واجهات أولية. محرك احتساب العطلات الرسمية والمرضية والتعامل مع التعديلات العكسية سيُستكمل ويُختبر قبل اعتماد البيانات الفعلية.</div>
      </div>}

      {page==='balances'&&<div className="page-content">
        <SectionTitle title="إدارة الأرصدة" desc="الأرصدة مستقلة، والتجديد والترحيل يدويان."/>
        <div className="balance-settings-grid">
          <div className="panel balance-edit"><div className="panel-heading"><div className="stat-icon green"><CalendarCheck/></div><div><b>الاعتيادي</b><small>رصيد افتتاحي سنوي</small></div></div><label>الرصيد الافتتاحي (يوم)</label><input type="number" min="0" value={annualBalance} onChange={e=>setAnnualBalance(e.target.value)}/><div className="balance-facts"><span>المستخدم: <b>{executed}</b></span><span>المتبقي: <b>{annualAvailable}</b></span></div></div>
          <div className="panel balance-edit"><div className="panel-heading"><div className="stat-icon blue"><History/></div><div><b>المرحل</b><small>إدخال يدوي مع سنة المصدر</small></div></div><label>الرصيد المرحل (يوم)</label><input type="number" min="0" value={carriedBalance} onChange={e=>setCarriedBalance(e.target.value)}/><label>سنة المصدر</label><input placeholder="مثال: 2026"/><div className="muted small">لا يُدمج مع رصيد الاعتيادي.</div></div>
          <div className="panel balance-edit"><div className="panel-heading"><div className="stat-icon purple"><UsersIcon/></div><div><b>الجماعي</b><small>رصيد مستقل</small></div></div><label>الرصيد الجماعي (يوم)</label><input type="number" min="0" value={groupBalance} onChange={e=>setGroupBalance(e.target.value)}/><div className="muted small">يُخصم فقط من الإجازات الجماعية المنفذة.</div></div>
          <div className="panel balance-edit"><div className="panel-heading"><div className="stat-icon amber"><ShieldCheck/></div><div><b>المرضي</b><small>استحقاق ربع سنوي</small></div></div><div className="sick-quarters">{['الربع الأول','الربع الثاني','الربع الثالث','الربع الرابع'].map((q,i)=><div key={q}><span>{q}</span><b>3 أيام</b><small>المستخدم: —</small></div>)}</div><div className="muted small">لا يرحّل المتبقي إلى الربع التالي.</div></div>
        </div>
        <div className="panel"><SectionTitle title="سجل حركة الأرصدة" desc="كل خصم أو إعادة رصيد يجب أن يكون موثقًا."/><EmptyState icon={History} title="لا توجد حركات بعد" desc="ستظهر هنا الحركات بعد اكتمال محرك الأرصدة."/></div>
      </div>}

      {page==='calendar'&&<div className="page-content"><SectionTitle title="التقويم" desc="عرض الإجازات والمأموريات والعطلات في مكان واحد."/><div className="panel"><div className="calendar-toolbar"><b>{new Intl.DateTimeFormat('ar-EG',{month:'long',year:'numeric'}).format(new Date())}</b><div><button className="outline-btn" onClick={()=>setHijriOffset(v=>v-1)}>الهجري −</button><button className="outline-btn" onClick={()=>setHijriOffset(v=>v+1)}>الهجري +</button></div></div><div className="calendar-grid">{['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'].map(d=><b className="weekday" key={d}>{d}</b>)}{Array.from({length:35},(_,i)=><div key={i} className={`calendar-day ${i%7===5||i%7===6?'weekend':''}`}>{i<31?i+1:''}</div>)}</div><small className="muted">ضبط الهجري الحالي في النموذج: {hijriOffset>0?'+':''}{hijriOffset} يوم. هذا الضبط تجريبي في الواجهة.</small></div></div>}

      {page==='missions'&&<div className="page-content"><SectionTitle title="المأموريات" desc="متابعة المأموريات دون التأثير على أرصدة الإجازات." action={<button className="primary-btn" onClick={()=>setShowMissionForm(true)}><Plus size={18}/> مأمورية جديدة</button>}/>{showMissionForm&&<div className="panel form-panel"><h3>إضافة مأمورية</h3><label>الوجهة أو الغرض</label><input value={missionName} onChange={e=>setMissionName(e.target.value)} placeholder="اكتب الوجهة أو الغرض"/><label>التاريخ</label><input type="date" value={missionDate} onChange={e=>setMissionDate(e.target.value)}/><div className="form-actions"><button className="primary-btn" onClick={addMission}><Save size={16}/> حفظ</button><button className="outline-btn" onClick={()=>setShowMissionForm(false)}>إلغاء</button></div></div>}<div className="panel">{missions.length?missions.map(m=><div className="list-row" key={m.id}><MapPin/><div><b>{m.name}</b><small>{m.date}</small></div><span className="status planned">مسجلة</span></div>):<EmptyState icon={BriefcaseBusiness} title="لا توجد مأموريات" desc="أضف مأموريتك الأولى لتظهر هنا."/ >}</div></div>}

      {page==='overtime'&&<div className="page-content"><SectionTitle title="الأعمال الإضافية" desc="تسجيل الساعات ومتابعة الاعتماد." action={<button className="primary-btn" onClick={()=>setShowOvertimeForm(true)}><Plus size={18}/> تسجيل إضافي</button>}/>{showOvertimeForm&&<div className="panel form-panel"><h3>تسجيل عمل إضافي</h3><label>التاريخ</label><input type="date" value={overtimeDate} onChange={e=>setOvertimeDate(e.target.value)}/><label>عدد الساعات</label><input type="number" min="0" step=".25" value={overtimeHours} onChange={e=>setOvertimeHours(e.target.value)} placeholder="مثال: 2.5"/><div className="form-actions"><button className="primary-btn" onClick={addOvertime}>حفظ</button><button className="outline-btn" onClick={()=>setShowOvertimeForm(false)}>إلغاء</button></div></div>}<div className="panel"><EmptyState icon={Clock3} title="لا توجد أعمال إضافية مسجلة" desc="سجّل ساعات العمل الإضافية لمتابعتها في التقارير."/></div><div className="notice"><ShieldCheck size={17}/> لا تتحول ساعات الإضافي إلى رصيد إجازات تلقائيًا.</div></div>}

      {page==='reports'&&<div className="page-content"><SectionTitle title="التقارير والإحصائيات" desc="تقارير دورية للأرصدة والإجازات والمأموريات."/><div className="report-grid">{[{icon:CalendarCheck,title:'تقرير الإجازات',desc:'حسب السنة والشهر والنوع والحالة'},{icon:Wallet,title:'تقرير الأرصدة',desc:'افتتاحي ومستخدم ومتبقٍ وحركات'},{icon:ShieldCheck,title:'تقرير المرضي',desc:'الاستخدام حسب كل ربع سنوي'},{icon:BriefcaseBusiness,title:'تقرير المأموريات',desc:'المخطط والمنفذ والملغى'},{icon:Clock3,title:'تقرير الإضافي',desc:'ساعات العمل حسب الفترة'},{icon:ChartNoAxesCombined,title:'مقارنة سنوية',desc:'مقارنة الاستخدام والأرصدة بين السنوات'}].map((r,i)=><button className="report-card" key={i} onClick={()=>notify('سيتم تفعيل مولّد التقرير في مرحلة التقارير')}><r.icon size={22}/><b>{r.title}</b><small>{r.desc}</small><ArrowUpRight size={16}/></button>)}</div><div className="panel export-panel"><b>إخراج التقارير</b><div className="button-row"><button className="outline-btn" onClick={()=>notify('سيتم تفعيل PDF بعد بناء مولّد التقارير')}><Download size={16}/> PDF</button><button className="outline-btn" onClick={()=>notify('سيتم تفعيل Excel بعد بناء مولّد التقارير')}><Download size={16}/> Excel</button><button className="outline-btn" onClick={()=>window.print()}><Printer size={16}/> طباعة</button><button className="outline-btn" onClick={()=>notify('إرسال Gmail يحتاج إعداد OAuth وخدمة إرسال آمنة')}><Mail size={16}/> Gmail</button></div></div></div>}

      {page==='alerts'&&<div className="page-content"><SectionTitle title="التنبيهات" desc="متابعة التنبيهات المهمة المتعلقة بالإجازات والأرصدة."/><div className="panel"><EmptyState icon={Bell} title="لا توجد تنبيهات حاليًا" desc="ستظهر هنا تنبيهات الإجازات القادمة ونفاد الرصيد والعطلات والمزامنة."/></div></div>}

      {page==='backup'&&<div className="page-content"><SectionTitle title="النسخ الاحتياطي والمزامنة" desc="حماية بياناتك وإمكانية نقلها واستعادتها."/><div className="backup-grid"><div className="panel"><div className="panel-heading"><div className="stat-icon blue"><DatabaseBackup/></div><div><b>نسخة احتياطية محلية</b><small>JSON – نسخة أولية من البيانات الحالية</small></div></div><p className="muted">يمكنك تنزيل ملف يحتوي على السجلات التي أُدخلت في جلسة النموذج الحالية.</p><button className="primary-btn" onClick={exportJson}><Download size={17}/> تنزيل نسخة JSON</button></div><div className="panel"><div className="panel-heading"><div className="stat-icon green"><Cloud/></div><div><b>المزامنة السحابية</b><small>اختيارية – لم يتم ربط الخادم بعد</small></div></div><p className="muted">سيتم تنفيذ المزامنة بعد إعداد قاعدة البيانات والمصادقة ومعالجة التعارضات.</p><span className="status planned">غير مفعّلة</span></div></div><div className="notice"><AlertTriangle size={17}/> لا تعتبر نسخة JSON الحالية بديلًا عن النسخ الاحتياطي النهائي؛ التخزين الدائم عبر IndexedDB لم يُنفذ بعد.</div></div>}

      {page==='settings'&&<div className="page-content"><SectionTitle title="الإعدادات" desc="تخصيص طريقة عمل التطبيق والتقويم والأرصدة."/><div className="settings-list">
        <div className="panel settings-card"><div className="settings-head"><CalendarDays/><div><b>السنة وإعدادات الحساب</b><small>السنة الحالية وإدارة الأرشيف</small></div></div><label>سنة الإدارة</label><input value={currentYear} readOnly/></div>
        <div className="panel settings-card"><div className="settings-head"><CalendarRange/><div><b>العطلات الرسمية</b><small>استبعاد العطلات المؤكدة من الخصم</small></div></div><select value={holidays} onChange={e=>setHolidays(e.target.value)}><option>استبعاد العطلات الرسمية المؤكدة</option><option>عدم استبعاد العطلات</option></select><p className="muted small">التواريخ التقديرية لا تُعامل كعطلات مؤكدة.</p></div>
        <div className="panel settings-card"><div className="settings-head"><MoonStar/><div><b>التقويم الهجري</b><small>تعديل العرض دون تغيير التاريخ الميلادي</small></div></div><div className="button-row"><button className="outline-btn" onClick={()=>setHijriOffset(v=>v-1)}>− يوم</button><b>{hijriOffset>0?'+':''}{hijriOffset} يوم</b><button className="outline-btn" onClick={()=>setHijriOffset(v=>v+1)}>+ يوم</button></div></div>
        <div className="panel settings-card"><div className="settings-head"><Sun/><div><b>المظهر</b><small>اختيار الواجهة الفاتحة أو الداكنة</small></div></div><select value={themeMode} onChange={e=>{setThemeMode(e.target.value);setDark(e.target.value==='داكن')}}><option>فاتح</option><option>داكن</option></select></div>
        <div className="panel settings-card"><div className="settings-head"><Mail/><div><b>البريد الإلكتروني</b><small>Gmail – يتطلب OAuth آمنًا</small></div></div><span className="status planned">غير مربوط</span></div>
        <div className="panel settings-card"><div className="settings-head"><Cloud/><div><b>التخزين والمزامنة</b><small>محلي أولًا مع مزامنة اختيارية</small></div></div><span className="status planned">إعداد الخادم مطلوب</span></div>
      </div></div>}

      <footer className="app-footer"><span>إجازاتي 2027</span><span>نموذج الواجهة الأولي · {currentYear}</span><span><ShieldCheck size={13}/> بياناتك لا تُرسل إلى خادم في هذه النسخة</span></footer>
    </main>

    {showLeaveForm&&<div className="modal-backdrop" onClick={()=>setShowLeaveForm(false)}><div className="modal" onClick={e=>e.stopPropagation()}><div className="modal-head"><div><h2>إضافة إجازة جديدة</h2><p>أدخل البيانات الأساسية للإجازة.</p></div><button className="icon-button" onClick={()=>setShowLeaveForm(false)}><X/></button></div><div className="modal-body"><label>نوع الإجازة</label><select value={leaveType} onChange={e=>setLeaveType(e.target.value)}>{['اعتيادي','عارضة','جماعي','مرحل','مرضي'].map(t=><option key={t}>{t}</option>)}</select><div className="two-fields"><div><label>من تاريخ</label><input type="date" value={startDate} onChange={e=>setStartDate(e.target.value)}/></div><div><label>إلى تاريخ</label><input type="date" value={endDate} onChange={e=>setEndDate(e.target.value)}/></div></div><label>الحالة</label><select value={leaveStatus} onChange={e=>setLeaveStatus(e.target.value)}><option>مخطط</option><option>منفذ</option><option>ملغى</option></select><label>سبب الإجازة</label><textarea value={reason} onChange={e=>setReason(e.target.value)} rows={3} placeholder="اكتب سبب الإجازة (اختياري)"/><div className="calculation-box"><div><span>أيام العمل التقديرية</span><b>{draftDays} يوم</b></div><small>يستبعد النموذج الحالي الجمعة والسبت. يلزم استكمال محرك العطلات الرسمية وقواعد الأرصدة قبل الاستخدام الفعلي.</small></div></div><div className="modal-actions"><button className="outline-btn" onClick={()=>setShowLeaveForm(false)}>إلغاء</button><button className="primary-btn" onClick={addLeave}><Save size={17}/> حفظ الإجازة</button></div></div></div>}
    {toast&&<div className="toast"><CheckCircle2 size={18}/>{toast}</div>}
  </div>
}

function UsersIcon({size=19}:any){return <span style={{display:'inline-flex',alignItems:'center',justifyContent:'center',fontSize:size}}>👥</span>}
