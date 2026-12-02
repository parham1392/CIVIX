import React, { useMemo, useState } from 'react'
import {
  Activity, AlertTriangle, ArrowUpLeft, Award, Bell, BriefcaseBusiness, Check,
  CheckCircle2, ChevronDown, ChevronLeft, CircleHelp, ClipboardList, Clock3,
  FileText, Filter, Flag, Gauge, Globe2, LayoutDashboard, LifeBuoy, LockKeyhole,
  MapPin, Menu, MessageSquare, Plus, Search, Settings, ShieldCheck, Sparkles,
  Users, X, Zap
} from 'lucide-react'
import { ResponsiveContainer, AreaChart, Area, XAxis, Tooltip, CartesianGrid, BarChart, Bar } from 'recharts'
import { supabase, isConfigured } from './supabaseClient'

const initialReports = [
  { id:'CV-2048', title:'خرابی چراغ‌های خیابان', category:'روشنایی معابر', area:'منطقه ۶ · یوسف‌آباد', priority:'زیاد', status:'در حال رسیدگی', date:'امروز، ۱۰:۲۴', owner:'تیم برق شهری', color:'amber' },
  { id:'CV-2047', title:'نشتی آب در پیاده‌رو', category:'آب و فاضلاب', area:'منطقه ۳ · ونک', priority:'متوسط', status:'ارجاع‌شده', date:'امروز، ۰۹:۱۰', owner:'واحد تأسیسات', color:'blue' },
  { id:'CV-2046', title:'انباشت زباله در پارک', category:'نظافت شهری', area:'منطقه ۲ · سعادت‌آباد', priority:'متوسط', status:'حل‌شده', date:'دیروز، ۱۸:۴۰', owner:'خدمات شهری', color:'green' },
  { id:'CV-2045', title:'آسیب‌دیدگی تابلو راهنمایی', category:'تجهیزات شهری', area:'منطقه ۷ · سهروردی', priority:'کم', status:'ثبت‌شده', date:'دیروز، ۱۶:۱۵', owner:'در انتظار ارجاع', color:'purple' },
]
const chartData = [
  { day:'ش', reports:18, solved:12 }, { day:'ی', reports:25, solved:17 },
  { day:'د', reports:21, solved:15 }, { day:'س', reports:32, solved:23 },
  { day:'چ', reports:28, solved:20 }, { day:'پ', reports:39, solved:29 },
  { day:'ج', reports:34, solved:27 },
]
const nav = [
  ['نمای کلی',LayoutDashboard], ['گزارش‌های شهری',ClipboardList], ['نقشه مشکلات',MapPin],
  ['مأموریت‌ها',BriefcaseBusiness], ['امتیاز و دستاوردها',Award], ['پیام‌ها',MessageSquare]
]
const statusClass = s => s==='حل‌شده'?'green':s==='در حال رسیدگی'?'amber':s==='ارجاع‌شده'?'blue':'purple'

export default function App() {
  const [page,setPage] = useState('نمای کلی')
  const [reports,setReports] = useState(initialReports)
  const [showNew,setShowNew] = useState(false)
  const [showProfile,setShowProfile] = useState(false)
  const [query,setQuery] = useState('')
  const [filter,setFilter] = useState('همه')
  const [notice,setNotice] = useState('')
  const [form,setForm] = useState({title:'',category:'نظافت شهری',area:'',description:''})
  const [aiReady,setAiReady] = useState(false)
  const [mobileNav,setMobileNav] = useState(false)
  const [adminMode,setAdminMode] = useState(false)
  const [missionDone,setMissionDone] = useState(false)

  const filtered = useMemo(()=>reports.filter(r=>(filter==='همه'||r.status===filter) && (r.title+r.id+r.area+r.category).includes(query)),[reports,filter,query])
  const toast = msg => { setNotice(msg); setTimeout(()=>setNotice(''),2800) }

  async function submitReport(e) {
    e.preventDefault()
    if(!form.title.trim() || !form.area.trim()) return toast('عنوان و محدوده مکانی را وارد کن.')
    const row = { ...form, id:`CV-${2050+reports.length}`, priority:'متوسط', status:'ثبت‌شده', date:'همین الان', owner:'در انتظار ارجاع', color:'purple' }
    if (isConfigured && supabase) {
      const { error } = await supabase.from('reports').insert({
        title: form.title, category: form.category, area: form.area,
        description: form.description, status: 'ثبت‌شده', priority: 'متوسط'
      })
      if(error) return toast('ذخیره در سرور ناموفق بود؛ تنظیمات اتصال را بررسی کن.')
    }
    setReports([row,...reports]); setShowNew(false); setForm({title:'',category:'نظافت شهری',area:'',description:''}); setAiReady(false)
    toast(isConfigured?'گزارش در سرور ثبت شد.':'گزارش در حالت نمایشی ثبت شد.')
  }
  const go = name => { setPage(name); setMobileNav(false) }

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav?'open':''}`}>
      <div className="brand"><div className="brand-mark">C</div><div><b>CIVIX</b><small>شهر بهتر، با مشارکت همه</small></div><button className="close-nav" onClick={()=>setMobileNav(false)}><X size={18}/></button></div>
      <div className="workspace"><span className="workspace-dot"/><span>تهران، ایران</span><ChevronDown size={14}/></div>
      <div className="nav-label">فضای کاری</div>
      <nav>{nav.map(([name,Icon])=><button key={name} className={`nav-item ${page===name?'active':''}`} onClick={()=>go(name)}><Icon size={18}/><span>{name}</span>{name==='گزارش‌های شهری'&&<em>{reports.length}</em>}</button>)}</nav>
      <div className="nav-label admin-label">مدیریت سامانه</div>
      <button className={`nav-item ${page==='پنل مدیریت'?'active':''}`} onClick={()=>go('پنل مدیریت')}><ShieldCheck size={18}/><span>پنل مدیر ارشد</span><span className="tiny-lock"><LockKeyhole size={12}/></span></button>
      <div className="sidebar-bottom">
        <div className="help-card"><div className="help-icon"><LifeBuoy size={18}/></div><b>به کمک نیاز داری؟</b><p>راهنمای استفاده از CIVIX</p><button onClick={()=>toast('راهنمای کامل در نسخه بعدی اضافه می‌شود.')}>مشاهده راهنما <ArrowUpLeft size={14}/></button></div>
        <div className="user-mini" onClick={()=>setShowProfile(!showProfile)}><div className="avatar">پ</div><div><b>پرهام اروجی</b><small>شهروند · حساب آزمایشی</small></div><ChevronDown size={16}/></div>
      </div>
    </aside>

    <main className="main">
      <header className="topbar">
        <div className="top-left"><button className="mobile-menu" onClick={()=>setMobileNav(true)}><Menu/></button><div className="crumb">فضای کاری <ChevronLeft size={14}/> <b>{page}</b></div></div>
        <div className="top-actions"><div className="demo-pill"><span/> حالت نمایشی</div><button className="icon-btn" onClick={()=>toast('فعلاً اعلان جدیدی نداری.')}><Bell size={18}/><i/></button><button className="top-avatar" onClick={()=>setShowProfile(!showProfile)}>پ</button></div>
      </header>

      {showProfile&&<div className="profile-pop"><b>پرهام اروجی</b><small>حساب کاربری آزمایشی</small><button onClick={()=>{setShowProfile(false);toast('برای ورود واقعی، اتصال Supabase را فعال کن.')}}>مدیریت حساب</button></div>}
      <div className="content">
        {page==='نمای کلی' ? <Dashboard reports={reports} go={go} openNew={()=>setShowNew(true)} missionDone={missionDone} setMissionDone={setMissionDone}/> :
         page==='گزارش‌های شهری' ? <Reports reports={filtered} query={query} setQuery={setQuery} filter={filter} setFilter={setFilter} openNew={()=>setShowNew(true)}/> :
         page==='نقشه مشکلات' ? <MapPage reports={reports}/> :
         page==='مأموریت‌ها' ? <Missions missionDone={missionDone} setMissionDone={setMissionDone}/> :
         page==='امتیاز و دستاوردها' ? <Awards/> :
         page==='پیام‌ها' ? <Messages/> : <Admin reports={reports} adminMode={adminMode} setAdminMode={setAdminMode} toast={toast}/>}
      </div>
      <footer className="footer"><span>© ۱۴۰۵ CIVIX · نسخه آزمایشی محصول</span><span><span className="online-dot"/> سامانه آماده نمایش <b>v1.0.0</b></span></footer>
    </main>

    {showNew&&<div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setShowNew(false)}><div className="modal">
      <div className="modal-head"><div><span className="eyebrow">ثبت مورد جدید</span><h2>گزارش مشکل شهری</h2><p>اطلاعات مشکل را وارد کن تا به واحد مرتبط ارجاع شود.</p></div><button className="icon-btn" onClick={()=>setShowNew(false)}><X/></button></div>
      <form onSubmit={submitReport} className="report-form">
        <label>عنوان گزارش<input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="مثلاً خرابی چراغ خیابان..." required/></label>
        <div className="form-grid"><label>دسته‌بندی<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{['نظافت شهری','روشنایی معابر','آب و فاضلاب','تجهیزات شهری','فضای سبز','حمل‌ونقل'].map(x=><option>{x}</option>)}</select></label><label>محدوده مکانی<input value={form.area} onChange={e=>setForm({...form,area:e.target.value})} placeholder="منطقه و محله" required/></label></div>
        <label>شرح مشکل<textarea rows="3" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="چه اتفاقی افتاده؟ جزئیات را بنویس..."/></label>
        <div className="ai-suggest"><div className="ai-icon"><Sparkles size={17}/></div><div><b>دستیار هوشمند CIVIX</b><p>{aiReady?'پیشنهاد: اولویت متوسط · ارجاع احتمالی به واحد خدمات شهری. پیشنهادها نیازمند تأیید تو هستند.':'می‌توانی از هوش مصنوعی برای مرتب‌سازی و پیشنهاد دسته‌بندی گزارش کمک بگیری.'}</p></div><button type="button" onClick={()=>setAiReady(true)}><Sparkles size={14}/> تحلیل گزارش</button></div>
        <div className="form-note"><ShieldCheck size={15}/> پیش از ثبت نهایی، اطلاعات را بررسی کن. موقعیت مکانی بدون اجازه تو حدس زده نمی‌شود.</div>
        <div className="modal-actions"><button type="button" className="btn-ghost" onClick={()=>setShowNew(false)}>انصراف</button><button className="btn-primary" type="submit"><Plus size={17}/> ثبت گزارش</button></div>
      </form>
    </div></div>}
    {notice&&<div className="toast"><CheckCircle2 size={18}/>{notice}</div>}
  </div>
}

function PageTitle({eyebrow,title,desc,action}) { return <div className="page-title"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{desc}</p></div>{action}</div> }
function Dashboard({reports,go,openNew,missionDone,setMissionDone}) {
  const stats=[['گزارش‌های ثبت‌شده','۱٬۲۸۴','12.8%','blue',ClipboardList],['گزارش‌های حل‌شده','۹۶۸','8.4%','green',CheckCircle2],['در حال رسیدگی','۲۱۴','5.2%','amber',Activity],['میانگین زمان رسیدگی','۲٫۴ روز','0.6 روز','purple',Clock3]]
  return <>
    <PageTitle eyebrow="دوشنبه، ۲ آذر ۱۴۰۵" title="سلام، پرهام!" desc="نمایی از وضعیت گزارش‌ها و فعالیت‌های شهری امروز." action={<button className="btn-primary" onClick={openNew}><Plus size={17}/> ثبت گزارش جدید</button>}/>
    <div className="hero-banner"><div className="hero-copy"><span className="hero-tag"><Zap size={13}/> قدرت مشارکت شهروندی</span><h2>هر گزارش، یک قدم به سوی<br/><strong>شهر بهتر.</strong></h2><p>مشکلات را ثبت کن، به افراد متخصص وصل شو و نتیجه را تا حل کامل دنبال کن.</p><button onClick={openNew}>شروع گزارش جدید <ArrowUpLeft size={16}/></button></div><div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="city-icon"><Globe2 size={76}/><span><MapPin size={22}/></span></div><div className="float-card fc-one"><CheckCircle2 size={16}/> ۹۶۸ مشکل حل‌شده</div><div className="float-card fc-two"><Activity size={16}/> مشارکت فعال شهروندان</div></div></div>
    <div className="stats-grid">{stats.map(([label,value,delta,color,Icon])=><div className="stat-card" key={label}><div className={`stat-icon ${color}`}><Icon size={19}/></div><span>{label}</span><div className="stat-bottom"><b>{value}</b><small className={color==='amber'?'down':'up'}>{delta}</small></div></div>)}</div>
    <div className="dashboard-grid">
      <section className="panel chart-panel"><div className="panel-head"><div><h3>روند گزارش‌ها</h3><p>مقایسه گزارش‌های ثبت‌شده و حل‌شده در هفته اخیر</p></div><button className="select-small">۷ روز اخیر <ChevronDown size={14}/></button></div><div className="chart-legend"><span><i className="dot-blue"/> ثبت‌شده</span><span><i className="dot-mint"/> حل‌شده</span></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData}><defs><linearGradient id="blueFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#5488f5" stopOpacity={.2}/><stop offset="100%" stopColor="#5488f5" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#edf1f6" vertical={false}/><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill:'#8995a8',fontSize:12}}/><Tooltip/><Area type="monotone" dataKey="reports" stroke="#5488f5" strokeWidth={2.5} fill="url(#blueFill)"/><Area type="monotone" dataKey="solved" stroke="#3cc9a5" strokeWidth={2.5} fill="transparent"/></AreaChart></ResponsiveContainer></div></section>
      <section className="panel mission-panel"><div className="panel-head"><div><h3>ماموریت پیشنهادی</h3><p>متناسب با حوزه فعالیت شما</p></div><span className="new-tag">جدید</span></div><div className="mission-type"><div className="mission-symbol"><BriefcaseBusiness size={22}/></div><div><b>بررسی روشنایی معابر</b><small>منطقه ۶ · یوسف‌آباد</small></div></div><p className="mission-desc">بررسی گزارش خرابی چراغ‌های خیابان و ثبت نتیجه بازدید میدانی.</p><div className="mission-meta"><span><Flag size={14}/> اولویت زیاد</span><span><Clock3 size={14}/> حدود ۳۰ دقیقه</span></div><button className={`mission-accept ${missionDone?'done':''}`} onClick={()=>setMissionDone(!missionDone)}>{missionDone?<><Check size={16}/> مأموریت پذیرفته شد</>:<>پذیرش مأموریت <ArrowUpLeft size={15}/></>}</button></section>
    </div>
    <section className="panel recent-panel"><div className="panel-head"><div><h3>آخرین گزارش‌های شهری</h3><p>آخرین موارد ثبت‌شده در سامانه</p></div><button className="text-link" onClick={()=>go('گزارش‌های شهری')}>مشاهده همه <ArrowUpLeft size={15}/></button></div><ReportTable reports={reports.slice(0,4)}/></section>
  </>
}
function ReportTable({reports}) { return <div className="table-scroll"><table><thead><tr><th>شناسه / عنوان</th><th>دسته‌بندی</th><th>محدوده</th><th>وضعیت</th><th>زمان ثبت</th></tr></thead><tbody>{reports.map(r=><tr key={r.id}><td><b>{r.title}</b><small>{r.id}</small></td><td>{r.category}</td><td>{r.area}</td><td><span className={`status ${statusClass(r.status)}`}>{r.status}</span></td><td>{r.date}</td></tr>)}</tbody></table></div> }
function Reports({reports,query,setQuery,filter,setFilter,openNew}) { return <><PageTitle eyebrow="مرکز گزارش‌ها" title="گزارش‌های شهری" desc="گزارش‌ها را جست‌وجو، فیلتر و وضعیت رسیدگی آن‌ها را دنبال کن." action={<button className="btn-primary" onClick={openNew}><Plus size={17}/> گزارش جدید</button>}/><div className="panel list-panel"><div className="list-tools"><div className="searchbox"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="جست‌وجو در گزارش‌ها..."/></div><div className="filterbox"><Filter size={16}/><select value={filter} onChange={e=>setFilter(e.target.value)}>{['همه','ثبت‌شده','ارجاع‌شده','در حال رسیدگی','حل‌شده'].map(x=><option>{x}</option>)}</select></div></div><ReportTable reports={reports}/>{reports.length===0&&<div className="empty"><Search size={28}/><b>گزارشی پیدا نشد</b><span>عبارت جست‌وجو یا فیلتر را تغییر بده.</span></div>}</div></> }
function MapPage({reports}) { return <><PageTitle eyebrow="نمای جغرافیایی" title="نقشه مشکلات شهری" desc="پراکندگی گزارش‌های نمونه در مناطق مختلف تهران."/><div className="map-layout"><div className="map-visual"><div className="map-grid"/><div className="road road-a"/><div className="road road-b"/><div className="road road-c"/><div className="river"/>{[[22,27,'blue'],[54,42,'amber'],[72,22,'green'],[39,70,'purple'],[81,67,'blue'],[16,78,'amber']].map(([x,y,c],i)=><span key={i} className={`map-pin ${c}`} style={{left:x+'%',top:y+'%'}}><MapPin size={18}/></span>)}<div className="map-label label-a">منطقه ۶</div><div className="map-label label-b">منطقه ۳</div><div className="map-label label-c">منطقه ۲</div><div className="map-credit">نمای شماتیک نقشه · داده‌های آزمایشی</div></div><div className="panel map-side"><h3>گزارش‌های نزدیک</h3><p>موارد نمونه روی نقشه</p>{reports.slice(0,4).map(r=><div className="map-report" key={r.id}><span className={`pin-mini ${statusClass(r.status)}`}/><div><b>{r.title}</b><small>{r.area}</small></div><ChevronLeft size={15}/></div>)}</div></div></> }
function Missions({missionDone,setMissionDone}) { return <><PageTitle eyebrow="مرکز عملیات" title="مأموریت‌های من" desc="مأموریت‌های ارجاع‌شده را بررسی و نتیجه را ثبت کن."/><div className="mission-cards"><div className="panel mission-detail"><span className="status amber">اولویت زیاد</span><h2>بررسی روشنایی معابر</h2><p>خرابی چراغ‌های خیابان در محدوده یوسف‌آباد</p><div className="detail-grid"><span>شناسه گزارش<strong>CV-2048</strong></span><span>واحد مرتبط<strong>تیم برق شهری</strong></span><span>زمان تخمینی<strong>۳۰ دقیقه</strong></span><span>وضعیت<strong>{missionDone?'پذیرفته‌شده':'در انتظار پذیرش'}</strong></span></div><button className="btn-primary" onClick={()=>setMissionDone(!missionDone)}>{missionDone?'لغو پذیرش آزمایشی':'پذیرش مأموریت'}</button></div><div className="panel rules-card"><ShieldCheck size={25}/><h3>یادآوری مسئولیت</h3><p>فقط مأموریت‌های مرتبط با صلاحیت تأییدشده خود را بپذیر. پس از بررسی، نتیجه و مستندات را ثبت کن.</p><small>در نسخه واقعی، صلاحیت‌ها توسط مدیر ارشد تأیید می‌شوند.</small></div></div></> }
function Awards() { return <><PageTitle eyebrow="مشارکت شهروندی" title="امتیاز و دستاوردها" desc="مشارکت مؤثر تو به بهتر شدن شهر کمک می‌کند."/><div className="award-hero"><div className="award-medal"><Award size={42}/></div><div><span>امتیاز کل شما</span><h2>۱٬۲۴۰ <small>XP</small></h2><p>فقط مشارکت‌های بررسی‌شده امتیاز نهایی دریافت می‌کنند.</p></div><div className="level-box"><b>سطح ۴</b><span>شهروند فعال</span><div className="progress"><i/></div><small>۲۶۰ امتیاز تا سطح بعدی</small></div></div><div className="stats-grid award-stats"><div className="stat-card"><div className="stat-icon blue"><FileText/></div><span>گزارش‌های مفید</span><div className="stat-bottom"><b>۱۸</b><small>ثبت‌شده</small></div></div><div className="stat-card"><div className="stat-icon green"><CheckCircle2/></div><span>گزارش‌های تأییدشده</span><div className="stat-bottom"><b>۱۴</b><small>حل‌شده</small></div></div><div className="stat-card"><div className="stat-icon amber"><Award/></div><span>نشان‌های دریافت‌شده</span><div className="stat-bottom"><b>۵</b><small>دستاورد</small></div></div></div><div className="panel badges-panel"><h3>نشان‌های من</h3><div className="badge-list">{[['گزارشگر دقیق','ثبت ۱۰ گزارش مفید','blue'],['همراه شهر','مشارکت در حل مشکل','green'],['شروع قدرتمند','اولین گزارش تأییدشده','amber'],['پیگیر مسئول','پیگیری تا نتیجه','purple']].map(([a,b,c])=><div className="achievement"><div className={`achievement-icon ${c}`}><Award/></div><div><b>{a}</b><small>{b}</small></div><CheckCircle2 size={17} className="earned"/></div>)}</div></div></> }
function Messages() { return <><PageTitle eyebrow="ارتباطات" title="پیام‌ها" desc="گفت‌وگوهای مرتبط با گزارش‌ها و مأموریت‌ها."/><div className="panel empty-message"><div className="empty-icon"><MessageSquare size={28}/></div><h3>صندوق پیام‌ها آماده است</h3><p>در نسخه نمایشی گفت‌وگوی واقعی فعال نیست. پس از اتصال حساب‌ها و سرویس آنلاین، پیام‌ها به‌صورت امن ذخیره و همگام‌سازی می‌شوند.</p></div></> }
function Admin({reports,adminMode,setAdminMode,toast}) { return <><PageTitle eyebrow="دسترسی ویژه" title="پنل مدیر ارشد" desc="مدیریت درخواست‌ها، گزارش‌ها و سلامت کلی سامانه." action={<span className="admin-badge"><ShieldCheck size={15}/> سطح دسترسی: مدیر ارشد</span>}/><div className="security-note"><LockKeyhole size={18}/><div><b>محیط نمایشی مدیریت</b><p>این صفحه برای نمایش طراحی شده است. در نسخه عملیاتی، ورود مدیر فقط با حساب امن تعریف‌شده در سرور و کنترل دسترسی سمت سرور انجام می‌شود.</p></div></div><div className="stats-grid"><div className="stat-card"><div className="stat-icon amber"><Users/></div><span>درخواست صلاحیت شغلی</span><div className="stat-bottom"><b>۱۲</b><small>در انتظار بررسی</small></div></div><div className="stat-card"><div className="stat-icon blue"><ClipboardList/></div><span>کل گزارش‌ها</span><div className="stat-bottom"><b>{reports.length.toLocaleString('fa-IR')}</b><small>در داده نمایشی</small></div></div><div className="stat-card"><div className="stat-icon green"><ShieldCheck/></div><span>رویدادهای ثبت‌شده</span><div className="stat-bottom"><b>۳۸۶</b><small>گزارش فعالیت</small></div></div><div className="stat-card"><div className="stat-icon purple"><Gauge/></div><span>وضعیت سامانه</span><div className="stat-bottom"><b>فعال</b><small>نسخه آزمایشی</small></div></div></div><div className="admin-grid"><div className="panel"><div className="panel-head"><div><h3>درخواست‌های صلاحیت شغلی</h3><p>نمونه درخواست‌های نیازمند بررسی</p></div><span className="status amber">۱۲ مورد</span></div>{[['مریم احمدی','پرستار','مدارک هویتی و شغلی'],['علی رضایی','تکنسین برق','گواهی مهارت'],['سارا کریمی','مهندس عمران','مدرک تحصیلی']].map(([n,r,d])=><div className="approval-row"><div className="avatar soft">{n[0]}</div><div className="approval-info"><b>{n}</b><small>{r} · {d}</small></div><button onClick={()=>toast('در نسخه نمایشی، تصمیم مدیریتی ذخیره نمی‌شود.')} className="approve-btn">بررسی</button></div>)}</div><div className="panel"><div className="panel-head"><div><h3>رویدادهای اخیر</h3><p>نمونه گزارش فعالیت سامانه</p></div><Activity size={18}/></div>{[['گزارش جدید ثبت شد','CV-2048 · ۱۰:۲۴'],['درخواست صلاحیت ارسال شد','کاربر #U-091 · ۱۰:۰۸'],['وضعیت گزارش تغییر کرد','CV-2046 · دیروز']].map(([a,b])=><div className="log-row"><span className="log-dot"/><div><b>{a}</b><small>{b}</small></div></div>)}</div></div></> }