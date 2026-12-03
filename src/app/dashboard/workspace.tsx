"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { LogOut, RefreshCw, Plus, Search, School, Users, Wallet, ClipboardList, Printer, MessageSquare, Settings, FileText, CalendarDays, CheckCircle2, AlertCircle } from "lucide-react";

type Field = { name: string; label: string; type?: string; required?: boolean; options?: { value: string; label: string }[] };
type Module = { key: string; title: string; table: string; description: string; fields?: Field[]; columns: string[]; actions?: { label: string; field: string; value: string }[]; readOnly?: boolean };

const modules: Record<string, Module[]> = {
  super_admin: [
    { key:"students", title:"Students", table:"students", description:"Admission records and parent linking.", columns:["admission_no","full_name","roll_no","guardian_name","active"], fields:[{name:"admission_no",label:"Admission number",required:true},{name:"full_name",label:"Student full name",required:true},{name:"roll_no",label:"Roll number"},{name:"guardian_name",label:"Guardian name"},{name:"class_id",label:"Class",type:"class"},{name:"parent_user_id",label:"Linked parent account",type:"parent"}] },
    { key:"classes", title:"Classes", table:"classes", description:"Create classes and sections.", columns:["name","section","academic_year"], fields:[{name:"name",label:"Class name",required:true},{name:"section",label:"Section"},{name:"academic_year",label:"Academic year"}] },
    { key:"fees", title:"Fee records", table:"fee_records", description:"Monthly fee records and payment status.", columns:["student_id","fee_month","amount","paid_amount","status","due_date"], fields:[{name:"student_id",label:"Student",type:"student",required:true},{name:"fee_month",label:"Fee month",type:"date",required:true},{name:"amount",label:"Amount (PKR)",type:"number",required:true},{name:"paid_amount",label:"Paid amount",type:"number"},{name:"status",label:"Status",type:"select",options:[{value:"unpaid",label:"Unpaid"},{value:"partial",label:"Partial"},{value:"paid",label:"Paid"}]},{name:"due_date",label:"Due date",type:"date"}], actions:[{label:"Mark paid",field:"status",value:"paid"}] },
    { key:"staff", title:"Staff approvals", table:"profiles", description:"Approve teacher accounts or assign parent/printer roles. Only the two configured super-admin emails should be super admins.", columns:["email","full_name","role","status"], fields:[{name:"full_name",label:"Full name"},{name:"role",label:"Role",type:"select",options:[{value:"teacher",label:"Teacher"},{value:"parent",label:"Parent"},{value:"printer",label:"Printer"}]},{name:"status",label:"Status",type:"select",options:[{value:"active",label:"Active"},{value:"pending",label:"Pending"},{value:"blocked",label:"Blocked"}]}], actions:[{label:"Approve teacher",field:"status",value:"active"},{label:"Set teacher role",field:"role",value:"teacher"},{label:"Set parent role",field:"role",value:"parent"},{label:"Set printer role",field:"role",value:"printer"},{label:"Block account",field:"status",value:"blocked"}] },
    { key:"reports", title:"Student reports", table:"student_reports", description:"Academic progress and test records.", columns:["student_id","report_date","report_type","test_label","marks","total_marks","performance","remarks"], fields:[{name:"student_id",label:"Student",type:"student",required:true},{name:"report_date",label:"Date",type:"date",required:true},{name:"report_type",label:"Report type",type:"select",options:[{value:"Weekly",label:"Weekly"},{value:"Monthly",label:"Monthly"},{value:"Test",label:"Test"}]},{name:"test_label",label:"Test label (Paper 1 etc.)"},{name:"book",label:"Book / chapter"},{name:"marks",label:"Marks",type:"number"},{name:"total_marks",label:"Total marks",type:"number"},{name:"performance",label:"Performance",type:"select",options:["Avg","Excellent","Good","Very Good","Bad"].map(x=>({value:x,label:x}))},{name:"remarks",label:"Remarks"}] },
    { key:"attendance", title:"Staff attendance", table:"staff_attendance", description:"Record staff attendance.", columns:["staff_id","attendance_date","status"], fields:[{name:"staff_id",label:"Staff profile ID",required:true},{name:"attendance_date",label:"Date",type:"date",required:true},{name:"status",label:"Status",type:"select",options:["present","absent","leave","late"].map(x=>({value:x,label:x}))}] },
    { key:"leave", title:"Leave requests", table:"leave_requests", description:"Review staff leave requests.", columns:["staff_id","start_date","end_date","reason","paid","status"], fields:[{name:"staff_id",label:"Staff profile ID",required:true},{name:"start_date",label:"Start date",type:"date",required:true},{name:"end_date",label:"End date",type:"date",required:true},{name:"reason",label:"Reason"},{name:"paid",label:"Paid leave",type:"checkbox"},{name:"status",label:"Status",type:"select",options:["pending","approved","rejected"].map(x=>({value:x,label:x}))}], actions:[{label:"Approve",field:"status",value:"approved"},{label:"Reject",field:"status",value:"rejected"}] },
    { key:"payroll", title:"Payroll", table:"salary_records", description:"Monthly salary, allowances and deductions.", columns:["staff_id","month","base_salary","allowances","deductions"], fields:[{name:"staff_id",label:"Staff profile ID",required:true},{name:"month",label:"Month",type:"date",required:true},{name:"base_salary",label:"Base salary",type:"number"},{name:"allowances",label:"Allowances",type:"number"},{name:"deductions",label:"Deductions",type:"number"}] },
    { key:"banks", title:"Bank accounts", table:"bank_accounts", description:"Bank details printed on challans.", columns:["bank_name","account_title","account_number","iban","active"], fields:[{name:"bank_name",label:"Bank name",required:true},{name:"account_title",label:"Account title",required:true},{name:"account_number",label:"Account number",required:true},{name:"iban",label:"IBAN"},{name:"active",label:"Active",type:"checkbox"}] },
    { key:"complaints", title:"Complaints", table:"complaints", description:"Parent complaints and follow-up.", columns:["subject","message","student_id","assigned_teacher_id","status"], fields:[{name:"status",label:"Status",type:"select",options:["open","assigned","resolved"].map(x=>({value:x,label:x}))}], actions:[{label:"Resolve",field:"status",value:"resolved"}] },
    { key:"printing", title:"Print desk", table:"print_jobs", description:"Monitor teacher-submitted print jobs.", columns:["file_name","storage_path","teacher_id","copies","status"], actions:[{label:"Mark printing",field:"status",value:"printing"},{label:"Complete",field:"status",value:"done"},{label:"Reject",field:"status",value:"rejected"}] }
  ],
  teacher: [
    { key:"assignments",title:"My classes",table:"teacher_assignments",description:"Classes and subjects assigned by the school.",columns:["class_id","subject"],readOnly:true },
    { key:"reports",title:"Student reports",table:"student_reports",description:"Add dated weekly, monthly and test reports. Existing history is preserved.",columns:["student_id","report_date","report_type","test_label","marks","total_marks","performance","remarks"],fields:[{name:"student_id",label:"Student ID",required:true},{name:"report_date",label:"Date",type:"date",required:true},{name:"report_type",label:"Report type",type:"select",options:["Weekly","Monthly","Test"].map(x=>({value:x,label:x}))},{name:"test_label",label:"Test label"},{name:"book",label:"Book / chapter"},{name:"marks",label:"Marks",type:"number"},{name:"total_marks",label:"Total marks",type:"number"},{name:"performance",label:"Performance",type:"select",options:["Avg","Excellent","Good","Very Good","Bad"].map(x=>({value:x,label:x}))},{name:"remarks",label:"Remarks"}] },
    { key:"leave",title:"My leave requests",table:"leave_requests",description:"Submit leave requests for administrator review.",columns:["start_date","end_date","reason","paid","status"],fields:[{name:"start_date",label:"Start date",type:"date",required:true},{name:"end_date",label:"End date",type:"date",required:true},{name:"reason",label:"Reason"},{name:"paid",label:"Paid leave",type:"checkbox"}] },
    { key:"complaints",title:"Assigned parent messages",table:"complaints",description:"Messages assigned to you by the school administrator.",columns:["subject","message","student_id","status"],readOnly:true },
    { key:"printing",title:"Print requests",table:"print_jobs",description:"Submit documents to the restricted school print queue. Storage bucket must be configured by the administrator.",columns:["file_name","copies","status"],fields:[{name:"file_name",label:"Document name",required:true},{name:"storage_path",label:"Upload document",type:"file",required:true},{name:"copies",label:"Copies",type:"number"}] }
  ],
  parent: [
    { key:"children",title:"My child",table:"students",description:"Only children linked to your approved parent account appear here.",columns:["admission_no","full_name","roll_no","class_id","guardian_name"],readOnly:true },
    { key:"fees",title:"Fees & challans",table:"fee_records",description:"Fee records for your linked child only.",columns:["student_id","fee_month","amount","paid_amount","status","due_date"],readOnly:true },
    { key:"reports",title:"Progress reports",table:"student_reports",description:"Weekly, monthly and test progress shared by teachers.",columns:["student_id","report_date","report_type","test_label","marks","total_marks","performance","remarks"],readOnly:true },
    { key:"complaints",title:"Contact school",table:"complaints",description:"Send a message to the school. Personal student records are never sent to the FAQ bot.",columns:["subject","message","status","created_at"],fields:[{name:"subject",label:"Subject",required:true},{name:"message",label:"Your message",type:"textarea",required:true}] }
  ],
  printer: [
    { key:"printing",title:"Print queue",table:"print_jobs",description:"Restricted view: only submitted print jobs are available.",columns:["file_name","storage_path","teacher_id","copies","status","created_at"],readOnly:true,actions:[{label:"Start",field:"status",value:"printing"},{label:"Completed",field:"status",value:"done"},{label:"Reject",field:"status",value:"rejected"}] }
  ]
};

const titles: Record<string,string> = { overview:"Overview", students:"Students", classes:"Classes", fees:"Fee records", staff:"Staff approvals", reports:"Student reports", attendance:"Staff attendance", leave:"Leave requests", payroll:"Payroll", banks:"Bank accounts", complaints:"Complaints", printing:"Print desk", assignments:"My classes", children:"My child" };

export default function Workspace({profile,userEmail}:{profile:{full_name:string|null;role:string;status:string};userEmail:string}) {
  const sb = useMemo(()=>createClient(),[]);
  const role = profile.role;
  const available = modules[role] ?? [];
  const [active,setActive] = useState("overview");
  const [rows,setRows] = useState<any[]>([]);
  const [lookups,setLookups] = useState<{students:any[];classes:any[];parents:any[]}>({students:[],classes:[],parents:[]});
  const [loading,setLoading] = useState(false);
  const [saving,setSaving] = useState(false);
  const [notice,setNotice] = useState("");
  const [search,setSearch] = useState("");
  const [form,setForm] = useState<Record<string,string|boolean>>({});
  const [selectedFile,setSelectedFile] = useState<File|null>(null);
  const current = available.find(m=>m.key===active);

  const load = useCallback(async()=>{
    if(!current){setRows([]);return}
    setLoading(true);setNotice("");
    const db:any=sb;
    const {data,error}=await db.from(current.table).select("*").order("created_at",{ascending:false}).limit(100);
    if(error){setRows([]);setNotice(error.message)}else setRows(data??[]);
    setLoading(false);
  },[sb,current]);

  useEffect(()=>{load()},[load]);
  useEffect(()=>{
    const db:any=sb;
    Promise.all([db.from("students").select("id,full_name,admission_no").limit(500),db.from("classes").select("id,name,section").limit(200),db.from("profiles").select("id,email,full_name").eq("role","parent").eq("status","active").limit(300)])
      .then(([s,c,p])=>setLookups({students:s.data??[],classes:c.data??[],parents:p.data??[]}));
  },[sb]);

  const submit = async(e:React.FormEvent)=>{
    e.preventDefault();if(!current?.fields)return;
    setSaving(true);setNotice("");
    const payload:Record<string,any>={};
    if(active==="printing" && role==="teacher"){
      if(!selectedFile){setNotice("Select a document to upload.");setSaving(false);return;}
      const user=(await sb.auth.getUser()).data.user;
      if(!user){setNotice("Session expired. Please sign in again.");setSaving(false);return;}
      const safeName=selectedFile.name.replace(/[^a-zA-Z0-9._-]/g,"_");
      const storagePath=user.id+"/"+Date.now()+"-"+safeName;
      const uploaded=await sb.storage.from("school-documents").upload(storagePath,selectedFile,{upsert:false});
      if(uploaded.error){setNotice(uploaded.error.message);setSaving(false);return;}
      payload.storage_path=storagePath;
      payload.file_name=selectedFile.name;
      payload.teacher_id=user.id;
    }
    for(const f of current.fields){const v=form[f.name];if(f.type==="file")continue;if(v!==undefined&&v!==""&&v!==false)payload[f.name]=f.type==="number"?Number(v):v}
    if(role==="teacher"&&["reports","leave","printing"].includes(active))payload[active==="reports"?"teacher_id":active==="leave"?"staff_id":"teacher_id"]=(await sb.auth.getUser()).data.user?.id;
    if(role==="parent"&&active==="complaints")payload.parent_id=(await sb.auth.getUser()).data.user?.id;
    const {error}=await (sb as any).from(current.table).insert(payload);
    if(error)setNotice(error.message);else{setNotice("Saved successfully.");setForm({});setSelectedFile(null);await load()}
    setSaving(false);
  };

  const downloadPrintFile = async(path:string)=>{const {data,error}=await sb.storage.from("school-documents").createSignedUrl(path,60);if(error){setNotice(error.message);return;}if(data?.signedUrl)window.open(data.signedUrl,"_blank","noopener,noreferrer");};

  const update = async(id:string,field:string,value:string)=>{
    const {error}=await (sb as any).from(current!.table).update({[field]:value}).eq("id",id);
    if(error)setNotice(error.message);else{setNotice("Record updated.");await load()}
  };

  const filtered=rows.filter(r=>JSON.stringify(r).toLowerCase().includes(search.toLowerCase()));
  const stats = [
    {label:"Available modules",value:available.length,icon:School},
    {label:"Records in current view",value:rows.length,icon:ClipboardList},
    {label:"Your access",value:role.replace("_"," "),icon:Users}
  ];
  const display=(value:any,key:string)=>{
    if(value===null||value===undefined||value==="")return "—";
    if(key==="student_id"){const s=lookups.students.find(x=>x.id===value);return s? s.full_name+" ("+s.admission_no+")":String(value).slice(0,8)}
    if(key==="class_id"){const c=lookups.classes.find(x=>x.id===value);return c?c.name+" "+c.section:String(value).slice(0,8)}
    if(typeof value==="boolean")return value?"Yes":"No";
    return String(value);
  };

  return <main className="min-h-screen bg-[#f5f8f6]">
    <header className="sticky top-0 z-20 border-b border-emerald-950/10 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1500px] items-center justify-between px-4 py-3 sm:px-7">
        <a href="/" className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-800 font-black text-white">N</span><span><b className="block">NHIS</b><small className="text-xs text-slate-500">School Management Portal</small></span></a>
        <div className="flex items-center gap-3"><div className="hidden text-right sm:block"><b className="block text-sm">{profile.full_name||userEmail}</b><span className="text-xs capitalize text-slate-500">{role.replace("_"," ")}</span></div><form action="/auth/signout" method="post"><button className="flex items-center gap-2 rounded-xl border px-3 py-2 text-sm hover:bg-slate-50"><LogOut size={16}/> <span className="hidden sm:inline">Sign out</span></button></form></div>
      </div>
    </header>
    <div className="mx-auto grid max-w-[1500px] gap-6 px-4 py-6 sm:px-7 lg:grid-cols-[250px_1fr]">
      <aside className="h-fit rounded-2xl border bg-white p-3 shadow-sm">
        <button onClick={()=>setActive("overview")} className={`mb-2 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold ${active==="overview"?"bg-emerald-50 text-emerald-900":"hover:bg-slate-50"}`}><School size={17}/> Overview</button>
        <p className="px-3 pb-2 pt-3 text-[10px] font-bold uppercase tracking-[.18em] text-slate-400">Workspace</p>
        {available.map(m=><button key={m.key} onClick={()=>{setActive(m.key);setSearch("");setForm({})}} className={`mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium ${active===m.key?"bg-emerald-800 text-white":"text-slate-700 hover:bg-slate-50"}`}><FileText size={16}/>{m.title}</button>)}
        <div className="mt-4 rounded-xl bg-emerald-50 p-3 text-xs leading-5 text-emerald-900"><b>Secure workspace</b><p className="mt-1">Data visibility is enforced by Supabase row-level security. Role selection alone never grants access.</p></div>
      </aside>
      <section className="min-w-0">
        {active==="overview"?<>
          <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-emerald-800">School workspace</p><h1 className="mt-2 text-3xl font-bold tracking-tight">Welcome, {profile.full_name||"User"}</h1><p className="mt-2 text-sm text-slate-500">Choose a module from the left to manage authorized school records.</p></div><span className="rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-semibold capitalize text-emerald-900">{role.replace("_"," ")}</span></div>
          <div className="mt-7 grid gap-4 sm:grid-cols-3">{stats.map(s=><article key={s.label} className="rounded-2xl border bg-white p-5 shadow-sm"><s.icon className="text-emerald-800" size={20}/><p className="mt-4 text-sm text-slate-500">{s.label}</p><p className="mt-1 text-2xl font-bold capitalize">{s.value}</p></article>)}</div>
          <div className="mt-6 rounded-2xl border bg-white p-5"><h2 className="font-bold">Your modules</h2><div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{available.map(m=><button key={m.key} onClick={()=>setActive(m.key)} className="rounded-xl border p-4 text-left transition hover:border-emerald-600 hover:bg-emerald-50/40"><span className="font-semibold">{m.title}</span><p className="mt-1 text-xs leading-5 text-slate-500">{m.description}</p><span className="mt-3 inline-block text-xs font-bold text-emerald-800">Open module →</span></button>)}</div></div>
        </>:current?<div className="rounded-2xl border bg-white shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b p-5 sm:p-6"><div><p className="text-xs font-bold uppercase tracking-[.15em] text-emerald-800">NHIS module</p><h1 className="mt-2 text-2xl font-bold">{current.title}</h1><p className="mt-1 max-w-2xl text-sm text-slate-500">{current.description}</p></div><button onClick={load} className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm hover:bg-slate-50"><RefreshCw size={15}/> Refresh</button></div>
          {current.fields&&<form onSubmit={submit} className="grid gap-3 border-b bg-slate-50/70 p-5 sm:grid-cols-2 sm:p-6">
            <div className="sm:col-span-2"><h2 className="flex items-center gap-2 font-semibold"><Plus size={17}/> Add record</h2></div>
            {current.fields.map(f=><label key={f.name} className={`block text-xs font-semibold text-slate-600 ${f.type==="textarea"?"sm:col-span-2":""}`}>{f.label}{f.type==="file"?<input type="file" required={f.required} onChange={e=>setSelectedFile(e.target.files?.[0]??null)} className="mt-1.5 block w-full rounded-lg border bg-white px-3 py-2.5 text-sm font-normal"/>:f.type==="checkbox"?<input type="checkbox" checked={!!form[f.name]} onChange={e=>setForm(v=>({...v,[f.name]:e.target.checked}))} className="ml-2"/>:f.type==="select"||f.type==="student"||f.type==="class"||f.type==="parent"?<select required={f.required} value={String(form[f.name]??"")} onChange={e=>setForm(v=>({...v,[f.name]:e.target.value}))} className="mt-1.5 block w-full rounded-lg border bg-white px-3 py-2.5 text-sm font-normal"><option value="">Select…</option>{(f.options??(f.type==="student"?lookups.students.map(x=>({value:x.id,label:x.full_name+" · "+x.admission_no})):f.type==="class"?lookups.classes.map(x=>({value:x.id,label:x.name+" "+x.section})):f.type==="parent"?lookups.parents.map(x=>({value:x.id,label:(x.full_name||x.email)})):[])).map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select>:f.type==="textarea"?<textarea required={f.required} value={String(form[f.name]??"")} onChange={e=>setForm(v=>({...v,[f.name]:e.target.value}))} rows={3} className="mt-1.5 block w-full rounded-lg border bg-white px-3 py-2.5 text-sm font-normal"/>:<input required={f.required} type={f.type??"text"} value={String(form[f.name]??"")} onChange={e=>setForm(v=>({...v,[f.name]:e.target.value}))} className="mt-1.5 block w-full rounded-lg border bg-white px-3 py-2.5 text-sm font-normal"/>}</label>)}
            <div className="sm:col-span-2"><button disabled={saving} className="flex items-center justify-center gap-2 rounded-lg bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-50">{saving?"Saving…": "Save record"}</button></div>
          </form>}
          {notice&&<p className="mx-5 mt-4 flex items-center gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-900"><AlertCircle size={16}/>{notice}</p>}
          <div className="flex flex-wrap items-center justify-between gap-3 p-5"><div className="font-semibold">Records <span className="ml-1 text-xs font-normal text-slate-400">({filtered.length})</span></div><label className="flex items-center gap-2 rounded-lg border px-3 py-2"><Search size={15} className="text-slate-400"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search records…" className="w-40 text-sm outline-none sm:w-56"/></label></div>
          {loading?<div className="p-10 text-center text-sm text-slate-500">Loading records…</div>:filtered.length===0?<div className="p-10 text-center text-sm text-slate-500">No records found, or database access is not configured yet.</div>:<div className="overflow-x-auto"><table className="w-full min-w-[700px] border-t text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr>{current.columns.map(c=><th key={c} className="px-4 py-3 font-semibold">{c.replaceAll("_"," ")}</th>)}{current.actions&&<th className="px-4 py-3">Actions</th>}</tr></thead><tbody>{filtered.map((r,i)=><tr key={r.id??i} className="border-t align-top hover:bg-slate-50/70">{current.columns.map(c=><td key={c} className="max-w-[260px] px-4 py-3 text-slate-700">{c==="storage_path"&&role==="printer"?<button onClick={()=>downloadPrintFile(r[c])} className="font-semibold text-emerald-800 underline">Download file</button>:display(r[c],c)}</td>)}{current.actions&&<td className="px-4 py-3"><div className="flex flex-wrap gap-2">{current.actions.map(a=><button key={a.label} onClick={()=>r.id&&update(r.id,a.field,a.value)} className="rounded-md border border-emerald-200 px-2 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-50">{a.label}</button>)}</div></td>}</tr>)}</tbody></table></div>}
          <div className="border-t p-4 text-xs leading-5 text-slate-400">Records shown are limited by your account permissions and database policies. Historical reports are not deleted by this workspace.</div>
        </div>:<div className="rounded-2xl border bg-white p-8 text-center text-slate-500">Module unavailable for this account role.</div>}
      </section>
    </div>
  </main>;
}
