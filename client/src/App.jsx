import React,{useEffect,useMemo,useState} from 'react';
import {api, getDemoPreview, loadDemoData, removeDemoData} from './api';
const ASSET_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');
import {LayoutDashboard,Search,Bookmark,BriefcaseBusiness,ChartNoAxesCombined,Brain,MessageSquareText,FileText,Map,Settings,LogOut,Plus,ChevronRight,Bell,ArrowUpRight,Clock3,MapPin,Building2,CheckCircle2,AlertCircle,Upload,Trash2,Menu,X,Target,GraduationCap,BookOpen,Play,Send,Save,Building,Star,RefreshCw,Check,ChevronDown} from 'lucide-react';
import {ResponsiveContainer,BarChart,Bar,XAxis,YAxis,Tooltip,CartesianGrid} from 'recharts';

const nav=[['Overview',LayoutDashboard],['My Profile',GraduationCap],['Discover Jobs',Search],['Applications',BriefcaseBusiness],['Eligibility Checker',CheckCircle2],['Career Analytics',ChartNoAxesCombined],['Skill Gap Analyzer',Brain],['Interview Prep',MessageSquareText],['ResumeIQ',FileText],['Career Roadmap',Map]];
const statuses=['Saved','Applied','Shortlisted','Interview','Rejected','Selected'];
const resumeRoles = [
  'Junior Python Developer',
  'Full Stack Developer',
  'Frontend Developer',
  'Backend Developer',
  'Java Developer',
  'Data Analyst',
  'AI/ML Engineer',
  'Software Tester / QA Engineer'
];
const initialForm={title:'',company:'',location:'',employmentType:'Full-time',experience:'Fresher',salary:'',description:'',requirements:''};

// Roadmap form defaults
const emptyRoadmapForm = {
  title: '',
  category: 'Learning',
  dueDate: '',
  status: 'Not started'
};

function AuthScreen({ auth, setAuth, mode, setMode, onSubmit, authError }) {
  const emailRef = React.useRef(null);
  const passwordRef = React.useRef(null);
  const nameRef = React.useRef(null);

  // Clear browser-restored values whenever the auth screen is mounted.
  useEffect(() => {
    setAuth({ name: '', email: '', password: '' });

    const clearDomFields = () => {
      if (nameRef.current) nameRef.current.value = '';
      if (emailRef.current) emailRef.current.value = '';
      if (passwordRef.current) passwordRef.current.value = '';
    };

    clearDomFields();
    window.addEventListener('pageshow', clearDomFields);
    return () => window.removeEventListener('pageshow', clearDomFields);
  }, [setAuth]);

  const switchMode = () => {
    setAuth({ name: '', email: '', password: '' });
    setMode(mode === 'login' ? 'register' : 'login');
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="brand auth-brand">
          <div className="brand-mark"><TrendingMark /></div>
          <div>
            <b>growvia</b>
            <small>Discover. Develop. Grow.</small>
          </div>
        </div>

        <span className="eyebrow">YOUR CAREER WORKSPACE</span>
        <h1>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
        <p>Bring your job search, skills and career goals together.</p>

        <form
          key={mode}
          onSubmit={onSubmit}
          className="form-stack"
          autoComplete="off"
        >
          {mode === 'register' && (
            <label>
              Full name
              <input
                ref={nameRef}
                name="growvia-new-name"
                type="text"
                autoComplete="off"
                autoCorrect="off"
                spellCheck="false"
                required
                value={auth.name}
                onChange={e => setAuth({ ...auth, name: e.target.value })}
                placeholder="Your name"
              />
            </label>
          )}

          <label>
            Email address
            <input
              ref={emailRef}
              name="growvia-email-field"
              type="email"
              autoComplete="off"
              autoCorrect="off"
              spellCheck="false"
              required
              value={auth.email}
              onChange={e => setAuth({ ...auth, email: e.target.value })}
              placeholder="you@example.com"
            />
          </label>

          <label>
            Password
            <input
              ref={passwordRef}
              name="growvia-password-field"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={auth.password}
              onChange={e => setAuth({ ...auth, password: e.target.value })}
              placeholder="At least 8 characters"
            />
          </label>

          {authError && (
            <div className="auth-error" role="alert">
              {authError}
            </div>
          )}

          <button className="primary full" type="submit">
            {mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <p className="switch-auth">
          {mode === 'login' ? 'New to Growvia?' : 'Already have an account?'}
          <button type="button" onClick={switchMode}>
            {mode === 'login' ? 'Create account' : 'Sign in'}
          </button>
        </p>
      </div>

      <div className="auth-aside">
        <div className="orb orb1" />
        <div className="orb orb2" />
        <span className="eyebrow">A SMARTER WAY FORWARD</span>
        <h2>Your next chapter<br />starts here.</h2>
        <p>
          Discover opportunities. Understand your strengths. Make every
          application count.
        </p>
        <div className="aside-mini">
          <div><b>01</b><span>Find opportunities</span></div>
          <div><b>02</b><span>Build your profile</span></div>
          <div><b>03</b><span>Grow with purpose</span></div>
        </div>
      </div>
    </div>
  );
}

function App(){
 // Always show the login screen on a fresh app load. A token is created only after the user signs in.
 const [token, setToken] = useState(() =>
  localStorage.getItem('growvia_token')
);
 const [user,setUser]=useState(null),[page,setPage]=useState('Overview'),[collapsed,setCollapsed]=useState(false);
 const [showUserMenu,setShowUserMenu]=useState(false);
 const [data,setData]=useState({jobs:[],applications:[],skills:[],interviews:[],roadmap:[],dashboard:null});
 const [savedJobs,setSavedJobs]=useState(()=>{
  try{return JSON.parse(localStorage.getItem('growvia_saved_jobs')||'[]');}
  catch{return [];}
 });

 const [loading,setLoading]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('');
 const [search,setSearch]=useState(''),[type,setType]=useState('All'),[indiaLocation,setIndiaLocation]=useState('All India'),[modal,setModal]=useState(''),[editing,setEditing]=useState(null);
 const [authMode,setAuthMode]=useState('login');
 const [auth,setAuth]=useState({name:'',email:'',password:''});
 const [authError, setAuthError] = useState('');
 const [jobForm,setJobForm]=useState(initialForm),[appForm,setAppForm]=useState({jobTitle:'',company:'',status:'Applied',location:'',notes:''});
 const [skillForm,setSkillForm]=useState({name:'',level:'Beginner',targetRole:'',priority:'Medium',status:'Learning'});
 const [interviewForm,setInterviewForm]=useState({company:'',role:'',round:'Technical',scheduledAt:'',questions:'',experience:'',feedback:'',outcome:''});
const [roadmapForm,setRoadmapForm]=useState({...emptyRoadmapForm});
const [eligibility,setEligibility]=useState(null),[resumeResult,setResumeResult]=useState(null);
const [resumeFile,setResumeFile]=useState(null);
const [targetRole,setTargetRole]=useState('');
const [resumeAnalyzing,setResumeAnalyzing]=useState(false);
const [demoLoading,setDemoLoading]=useState(false);
const [demoPreview,setDemoPreview]=useState(null);
const [demoPanelOpen,setDemoPanelOpen]=useState(false);
const [selectedDemoSections,setSelectedDemoSections]=useState([
  'jobs',
  'applications',
  'skills',
  'interviews',
  'roadmap'
]);

const demoSectionLabels = {
  jobs: 'Jobs',
  applications: 'Applications',
  skills: 'Skills',
  interviews: 'Interviews',
  roadmap: 'Career roadmap'
};

 const [toast,setToast]=useState('');
 const flash=(s)=>{setToast(s);setTimeout(()=>setToast(''),2800)};

 async function load(){
  setLoading(true);setError('');
  try{
   const [me,jobs,applications,skills,interviews,roadmap,dashboard]=await Promise.all([
    api('/me'),api('/jobs'),api('/applications'),api('/skills'),api('/interviews'),api('/roadmap'),api('/dashboard')
   ]);
   setUser(me);setData({jobs,applications,skills,interviews,roadmap,dashboard});
  }catch(e){setError(e.message);if(e.message.toLowerCase().includes('session'))logout();}
  finally{setLoading(false);}
 }

useEffect(() => {
  if (token) {
    load();
    refreshDemoPreview();
  } else {
    setDemoPreview(null);
  }
}, [token]);

useEffect(()=>{
  localStorage.setItem('growvia_saved_jobs',JSON.stringify(savedJobs));
 },[savedJobs]);


function logout() {
  localStorage.removeItem('growvia_token');
  setToken(null);
  setUser(null);

  setAuth({
    name: '',
    email: '',
    password: ''
  });

  setAuthError('');
  setAuthMode('login');
}

async function submitAuth(e) {
  e.preventDefault();
  setAuthError('');

  try {
    const r = await api(`/auth/${authMode}`, {
      method: 'POST',
      body: JSON.stringify(auth)
    });

    localStorage.setItem('growvia_token', r.token);
    setToken(r.token);
    setUser(r.user);

    setAuth({
      name: '',
      email: '',
      password: ''
      });
      setAuthError('');

    if (authMode === 'register') {
      flash('Account created successfully!');
    } else {
      flash('Welcome back!');
    }

  } catch (e) {
    const message = String(e.message || '');

    if (
      authMode === 'register' &&
      /already exists|already registered|duplicate|email.*taken/i.test(message)
    ) {
      setAuthError(
        'An account with this email already exists. Please sign in.'
      );
    } else if (authMode === 'login') {
      setAuthError('Invalid email or password');
    } else {
      setAuthError(message || 'Unable to create your account. Please try again.');
    }
  }
}

 async function refresh(){await load();}

 async function refreshDemoPreview() {
  try {
    const result = await getDemoPreview();
    setDemoPreview(result);
    return result;
  } catch (error) {
    flash(`Unable to check demo data: ${error.message}`);
    return null;
  }
}

function toggleDemoSection(section) {
  setSelectedDemoSections(current =>
    current.includes(section)
      ? current.filter(item => item !== section)
      : [...current, section]
  );
}

function selectAllDemoSections() {
  setSelectedDemoSections([
    'jobs',
    'applications',
    'skills',
    'interviews',
    'roadmap'
  ]);
}

function clearDemoSelection() {
  setSelectedDemoSections([]);
}

 async function saveJob(e){
  e.preventDefault();
  try{
   await api('/jobs',{method:'POST',body:JSON.stringify({...jobForm,requirements:jobForm.requirements.split(',').map(x=>x.trim()).filter(Boolean)})});
   setModal('');
   setJobForm(initialForm);
   await refresh();
   flash('Job added');
  }catch(e){flash(e.message);}
 }

 async function saveApplication(e){
  e.preventDefault();
  try{
   await api('/applications',{method:'POST',body:JSON.stringify(appForm)});
   setModal('');
   setAppForm({jobTitle:'',company:'',status:'Applied',location:'',notes:''});
   await refresh();
   flash('Application saved');
  }catch(e){flash(e.message);}
 }

 async function updateStatus(id,status){
  try{
   await api(`/applications/${id}`,{method:'PATCH',body:JSON.stringify({status})});
   await refresh();
  }catch(e){flash(e.message);}
 }

 async function applyToJob(job){
  const jobTitle=job.title||'Untitled role';
  const company=job.company||'Company not specified';
  const existing=data.applications.find(item=>
   String(item.jobTitle||'').trim().toLowerCase()===jobTitle.trim().toLowerCase() &&
   String(item.company||'').trim().toLowerCase()===company.trim().toLowerCase()
  );

  if(existing){
   flash(`This job is already in your tracker (${existing.status}).`);
   return;
  }

  try{
   await api('/applications',{
    method:'POST',
    body:JSON.stringify({
     jobTitle,
     company,
     status:'Applied',
     location:job.location||'',
     notes:job.sourceUrl
      ? `Application started from Growvia. Listing: ${job.sourceUrl}`
      : 'Application started from Growvia. Find the official application page from the job search link.'
    })
   });
   await refresh();
   flash('Added to your application tracker as Applied');
  }catch(e){
   flash(`Could not add this job to your tracker: ${e.message}`);
  }
 }

 async function addSkill(e){
  e.preventDefault();
  try{
   await api('/skills',{method:'POST',body:JSON.stringify(skillForm)});
   setSkillForm({name:'',level:'Beginner',targetRole:'',priority:'Medium',status:'Learning'});
   setModal('');
   await refresh();
  }catch(e){flash(e.message);}
 }

 async function addInterview(e){
  e.preventDefault();
  try{
   await api('/interviews',{method:'POST',body:JSON.stringify({...interviewForm,questions:interviewForm.questions.split('\n').filter(Boolean)})});
   setModal('');
   await refresh();
  }catch(e){flash(e.message);}
 }

async function addRoadmap(e) {
  e.preventDefault();

  try {
    await api('/roadmap', {
      method: 'POST',
      body: JSON.stringify(roadmapForm)
    });

    // Clear the previous milestone values
    setRoadmapForm({ ...emptyRoadmapForm });

    setModal('');
    await refresh();

    flash('Milestone added successfully');
  } catch (e) {
    flash(e.message);
  }
}

 async function deleteItem(path,id){
  if(!confirm('Delete this item?'))return;
  try{
   await api(`${path}/${id}`,{method:'DELETE'});
   await refresh();
   flash('Deleted');
  }catch(e){flash(e.message);}
 }

 function toggleSavedJob(job){
  const alreadySaved=savedJobs.some(item=>item._id===job._id);
  setSavedJobs(current=>alreadySaved
   ? current.filter(item=>item._id!==job._id)
   : [...current,job]
  );
  flash(alreadySaved?'Job removed from saved jobs':'Job saved');
 }

 function normalizeText(value){
  return String(value||'').toLowerCase().replace(/[^a-z0-9+#.]+/g,' ').trim();
 }

 function evaluateJobAgainstProfile(job){
  const profile=user||{};
  const profileSkills=(profile.skills||[]).map(skill=>typeof skill==='string'?skill:skill?.name||'').filter(Boolean);
  const education=(profile.education||[]).filter(item=>item.degree||item.specialization||item.institution);
  const projects=(profile.projects||[]).filter(item=>item.name||item.description||(item.technologies||[]).length);
  const experience=(profile.experience||[]).filter(item=>item.role||item.company||item.description);
  const certifications=(profile.certifications||[]).filter(item=>item.name||item.issuer);
  const targetRoles=profile.targetRoles||[];
  const requirements=(job.requirements||[]).map(String).filter(Boolean);
  const jobText=normalizeText([job.title,job.description,job.experience,...requirements].join(' '));

  const matches=(candidate,requirement)=>{
   const a=normalizeText(candidate),b=normalizeText(requirement);
   if(!a||!b)return false;
   if(a===b||a.includes(b)||b.includes(a))return true;
   const tokens=b.split(' ').filter(token=>token.length>2);
   return tokens.length>0&&tokens.every(token=>a.includes(token));
  };

  const matched=[],missing=[];
  requirements.forEach(requirement=>{
   const found=profileSkills.some(skill=>matches(skill,requirement))||
    projects.some(item=>matches(`${item.name||''} ${item.description||''} ${(item.technologies||[]).join(' ')}`,requirement))||
    experience.some(item=>matches(`${item.role||''} ${item.description||''}`,requirement))||
    certifications.some(item=>matches(`${item.name||''} ${item.issuer||''}`,requirement));
   (found?matched:missing).push(requirement);
  });

  const educationText=education.map(item=>`${item.degree||''} ${item.specialization||''}`).join(' ');
  const mentionsDegree=/bachelor|b\.sc|bca|b\.tech|engineering|master|mba|graduate|degree/.test(jobText);
  const educationMatched=education.length>0&&(!mentionsDegree||matches(jobText,educationText)||
   education.some(item=>matches(jobText,`${item.degree||''} ${item.specialization||''}`)));
  const projectText=projects.map(item=>`${item.name||''} ${item.description||''} ${(item.technologies||[]).join(' ')}`).join(' ');
  const projectMatches=requirements.filter(requirement=>matches(projectText,requirement));
  const experienceText=experience.map(item=>`${item.role||''} ${item.description||''}`).join(' ');
  const experienceMatched=!!experienceText&&matches(experienceText,job.title||'');
  const targetRoleMatched=targetRoles.some(role=>matches(job.title,role)||matches(role,job.title));

  const skillCoverage=requirements.length?matched.length/requirements.length:0;
  const score=Math.min(100,Math.round(skillCoverage*65+(educationMatched?10:0)+(projectMatches.length?10:0)+(experienceMatched?10:0)+(targetRoleMatched?5:0)));
  return {
   status:score>=70?'Strong Match':score>=45?'Potential Match':'Low Match',
   score,matched,missing,educationMatched,educationCount:education.length,
   projectMatches,projectCount:projects.length,experienceMatched,experienceCount:experience.length,
   certificationCount:certifications.length,targetRoleMatched,
   explanation:`Your profile matches ${matched.length} of ${requirements.length} listed job skills. The estimate also considers education, projects, experience, certifications and target roles.`,
   profileSnapshot:{skills:profileSkills.length,education:education.length,projects:projects.length,experience:experience.length,certifications:certifications.length}
  };
 }

 async function checkEligibility(job){
  setEligibility({job,loading:true});
  setPage('Eligibility Checker');
  try{
   const result=evaluateJobAgainstProfile(job);
   setEligibility({job,result});
  }catch(error){
   setEligibility({job,error:error.message});
   flash('Could not evaluate this job against your profile.');
  }
 }

async function analyzeResume(e) {
  e.preventDefault();

  if (!targetRole) {
    flash('Please select a target job role.');
    return;
  }

  if (!resumeFile) {
    flash('Please upload your resume.');
    return;
  }

  const form = new FormData();

  form.append('resume', resumeFile);
  form.append('targetRole', targetRole);

  setResumeAnalyzing(true);
  setResumeResult(null);

  try {
    const result = await api('/resumes/analyze', {
      method: 'POST',
      body: form
    });

    setResumeResult(result);
    flash('Role-based resume analysis completed.');
  } catch (error) {
    flash(error.message);
  } finally {
    setResumeAnalyzing(false);
  }
}

async function demo(action = 'load') {
  if (demoLoading) return;

  if (!selectedDemoSections.length) {
    flash('Please select at least one section.');
    return;
  }

  const selectedLabels = selectedDemoSections
    .map(section => demoSectionLabels[section])
    .join(', ');

  const isRemoving = action === 'remove';

  const confirmed = window.confirm(
    isRemoving
      ? `Remove demo data from these sections?\n\n${selectedLabels}\n\nYour real records will not be deleted.`
      : `Load demo data into these sections?\n\n${selectedLabels}\n\nExisting records will be preserved.`
  );

  if (!confirmed) return;

  setDemoLoading(true);

  try {
    const result = isRemoving
      ? await removeDemoData(selectedDemoSections)
      : await loadDemoData(selectedDemoSections);

    // Refresh all workspace sections and dashboard.
    await refresh();

    // Refresh demo loading status.
    const preview = await getDemoPreview();
    setDemoPreview(preview);

    const sectionResults = result.sections || {};

    const summary = selectedDemoSections
      .map(section => {
        const item = sectionResults[section] || {};

        return isRemoving
          ? `${item.removed || 0} ${demoSectionLabels[section].toLowerCase()} removed`
          : `${item.added || 0} added, ${item.skipped || 0} skipped in ${demoSectionLabels[section].toLowerCase()}`;
      })
      .join('; ');

    flash(
      `${result.message || 'Demo operation completed.'} ${summary}`
    );

  } catch (error) {
    flash(
      `Could not ${isRemoving ? 'remove' : 'load'} demo data: ${error.message}`
    );
  } finally {
    setDemoLoading(false);
  }
}

 const filteredJobs=useMemo(
  ()=>data.jobs.filter(j=>
   (`${j.title} ${j.company} ${j.location}`.toLowerCase().includes(search.toLowerCase()))&&
   (type==='All'||j.employmentType===type)&&
   (indiaLocation==='All India'||(j.location||'').toLowerCase().includes(indiaLocation.toLowerCase()))
  ),
  [data.jobs,search,type,indiaLocation]
 );

if (!token) {
  return (
    <AuthScreen
      auth={auth}
      setAuth={setAuth}
      mode={authMode}
      setMode={setAuthMode}
      onSubmit={submitAuth}
      authError={authError}
    />
  );
}
 const stats=data.dashboard||{};

 return <div className="app-shell">
  <aside className={`sidebar ${collapsed?'collapsed':''}`}>
   <div className="brand">
    <div className="brand-mark"><TrendingMark/></div>
    {!collapsed&&<div><b>growvia</b><small>Discover. Develop. Grow.</small></div>}
    <button className="icon-btn mobile-close" onClick={()=>setCollapsed(true)}><X size={18}/></button>
   </div>

   <div className="nav-label">{!collapsed&&'WORKSPACE'}</div>

   <nav>
    {nav.map(([label,Icon])=>
     <button key={label} className={`nav-item ${page===label?'active':''}`} onClick={()=>setPage(label)} title={label}>
      <Icon size={18}/>
      {!collapsed&&<span>{label}</span>}
      {!collapsed&&label==='ResumeIQ'&&<span className="new-tag">AI</span>}
     </button>
    )}
   </nav>

<div className="sidebar-bottom">
  <button
    className={`nav-item ${demoPanelOpen ? 'active' : ''}`}
    onClick={async () => {
      const next = !demoPanelOpen;
      setDemoPanelOpen(next);

      if (next) {
        await refreshDemoPreview();
      }
    }}
    disabled={demoLoading}
    title="Manage sample data in Growvia sections"
    aria-label="Manage demo data"
  >
    {demoLoading ? <RefreshCw size={18} /> : <Play size={18} />}

    {!collapsed && (
      <span>
        {demoLoading ? 'Processing demo data…' : 'Demo data manager'}
      </span>
    )}
  </button>

{demoPanelOpen && !collapsed && (
  <div
style={{
  position: 'fixed',
  left: 28,
  bottom: 16,
  width: 'min(244px, calc(100vw - 56px))',
  maxHeight: 'calc(100vh - 32px)',
  overflowY: 'auto',
  boxSizing: 'border-box',
  zIndex: 1000,
  margin: 0,
  padding: 14,
  borderRadius: 12,
  background: '#f4f8f8',
  border: '1px solid #e1ebea',
  color: '#18343a',
  boxShadow: '0 8px 30px rgba(0,0,0,0.16)'
}}
  >
    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8
    }}>
      <strong style={{ fontSize: 13 }}>Demo data manager</strong>

      <button
        type="button"
        className="icon-btn"
        onClick={() => setDemoPanelOpen(false)}
        aria-label="Close demo manager"
      >
        <X size={15} />
      </button>
    </div>

    <p style={{
      fontSize: 11,
      lineHeight: 1.5,
      color: '#718488',
      margin: '0 0 12px'
    }}>
      Load sample records to explore Growvia. Your personal records will
      remain separate.
    </p>

    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 9
    }}>
      <span style={{ fontSize: 11, fontWeight: 700 }}>
        SELECT SECTIONS
      </span>

      <button
        type="button"
        onClick={selectAllDemoSections}
        style={{
          border: 0,
          background: 'transparent',
          color: '#108f83',
          fontSize: 11,
          fontWeight: 700,
          cursor: 'pointer'
        }}
      >
        Select all
      </button>
    </div>

    {Object.entries(demoSectionLabels).map(([section, label]) => {
      const sectionInfo = demoPreview?.sections?.[section];
      const count = sectionInfo?.count ?? 0;
      const isLoaded = sectionInfo?.loaded ?? count > 0;

      return (
        <label
          key={section}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            padding: '8px 0',
            borderBottom: '1px solid #e4eceb',
            cursor: 'pointer'
          }}
        >
          <span style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 12
          }}>
            <input
              type="checkbox"
              checked={selectedDemoSections.includes(section)}
              onChange={() => toggleDemoSection(section)}
              disabled={demoLoading}
            />
            {label}
          </span>

          <span style={{
            fontSize: 10,
            color: isLoaded ? '#108f83' : '#829196',
            fontWeight: 700
          }}>
            {isLoaded ? `${count} loaded` : 'Not loaded'}
          </span>
        </label>
      );
    })}

    <div style={{
      display: 'flex',
      gap: 6,
      marginTop: 10,
      marginBottom: 12
    }}>
      <button
        type="button"
        onClick={clearDemoSelection}
        disabled={demoLoading || selectedDemoSections.length === 0}
        style={{
          flex: 1,
          padding: '7px 5px',
          border: '1px solid #dce6e5',
          borderRadius: 7,
          background: '#fff',
          color: '#52656a',
          fontSize: 10,
          cursor: 'pointer'
        }}
      >
        Clear selection
      </button>

      <button
        type="button"
        onClick={refreshDemoPreview}
        disabled={demoLoading}
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 5,
          padding: '7px 5px',
          border: '1px solid #dce6e5',
          borderRadius: 7,
          background: '#fff',
          color: '#52656a',
          fontSize: 10,
          cursor: 'pointer'
        }}
      >
        <RefreshCw size={12} />
        Refresh
      </button>
    </div>

    <button
      type="button"
      className="primary full"
      onClick={() => demo('load')}
      disabled={demoLoading || selectedDemoSections.length === 0}
      style={{ marginBottom: 7, fontSize: 12 }}
    >
      {demoLoading ? 'Processing...' : 'Load selected data'}
    </button>

    <button
      type="button"
      onClick={() => demo('remove')}
      disabled={demoLoading || selectedDemoSections.length === 0}
      style={{
        width: '100%',
        padding: 9,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        border: '1px solid #f0dada',
        borderRadius: 8,
        background: '#fff',
        color: '#c34d4d',
        fontSize: 12,
        fontWeight: 700,
        cursor: 'pointer'
      }}
    >
      <Trash2 size={14} />
      Remove selected demo data
    </button>

    <p style={{
      fontSize: 10,
      lineHeight: 1.5,
      color: '#829196',
      margin: '10px 0 0'
    }}>
      Removing demo data only affects records created by the demo manager.
      Your own records are preserved.
    </p>
  </div>
)}

  <button className="nav-item" onClick={logout}>
    <LogOut size={18} />
    {!collapsed && <span>Sign out</span>}
  </button>
</div>
  </aside>

  <main className="main">
   <header className="topbar">
    <div className="top-left">
     <button className="icon-btn menu-toggle" onClick={()=>setCollapsed(!collapsed)}><Menu size={19}/></button>
     <span className="breadcrumb">Workspace <ChevronRight size={14}/><b>{page}</b></span>
    </div>
    <div className="top-actions">
     <button className="icon-btn" onClick={()=>flash('You are all caught up')}><Bell size={18}/></button>
     <div className="user-menu-wrap" style={{ position: 'relative' }}>
      <button
       type="button"
       className="user-menu-trigger"
       onClick={() => setShowUserMenu(open => !open)}
       aria-expanded={showUserMenu}
       aria-label="Open your account details"
       style={{ display: 'flex', alignItems: 'center', gap: 12, border: 0, background: 'transparent', padding: 0, cursor: 'pointer', color: 'inherit', textAlign: 'left' }}
      >
       <div className="avatar">
        {user?.profilePhoto?<img src={`${ASSET_BASE}${user.profilePhoto}`} alt="Profile"/>:(user?.name||'U').slice(0,1).toUpperCase()}
       </div>
       <div className="user-mini"><b>{user?.name}</b><small>Personal workspace</small></div>
      </button>

      {showUserMenu && (
       <div
        className="account-popover"
        style={{
         position: 'absolute', top: 'calc(100% + 16px)', right: 0, zIndex: 1000,
         width: 320, maxWidth: 'calc(100vw - 32px)', padding: 20,
         background: '#ffffff', color: '#18343a', border: '1px solid #e5ecee',
         borderRadius: 16, boxShadow: '0 18px 50px rgba(16,46,53,0.18)'
        }}
       >

            <button
      type="button"
      onClick={() => setShowUserMenu(false)}
      aria-label="Close profile popup"
      style={{
        position: 'absolute',
        top: 10,
        right: 12,
        border: 'none',
        background: 'transparent',
        color: '#64748b',
        fontSize: 24,
        cursor: 'pointer',
        lineHeight: 1
      }}
    >
      &times;
    </button>
    
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingBottom: 16, borderBottom: '1px solid #edf1f2' }}>
         <div className="avatar" style={{ width: 48, height: 48, flexShrink: 0 }}>
          {user?.profilePhoto
           ? <img src={`${ASSET_BASE}${user.profilePhoto}`} alt="Profile"/>
           : (user?.name || 'U').slice(0, 1).toUpperCase()}
         </div>
         <div style={{ minWidth: 0 }}>
          <b style={{ display: 'block', fontSize: 15 }}>{user?.name || 'Your name'}</b>
          <span style={{ display: 'block', color: '#829196', fontSize: 12, overflowWrap: 'anywhere' }}>{user?.email || 'Email not added'}</span>
         </div>
        </div>

        <div style={{ display: 'grid', gap: 12, padding: '16px 0' }}>
         <div>
          <small style={{ color: '#829196', display: 'block', marginBottom: 4 }}>PROFESSIONAL HEADLINE</small>
          <span style={{ fontSize: 13 }}>{user?.headline || 'Add a headline to your profile'}</span>
         </div>
         <div>
          <small style={{ color: '#829196', display: 'block', marginBottom: 4 }}>PHONE</small>
          <span style={{ fontSize: 13 }}>{user?.phone || 'Not added'}</span>
         </div>
         <div>
          <small style={{ color: '#829196', display: 'block', marginBottom: 4 }}>LOCATION</small>
          <span style={{ fontSize: 13 }}>
           {[user?.address?.city, user?.address?.state].filter(Boolean).join(', ') || 'Not added'}
          </span>
         </div>
         <div>
          <small style={{ color: '#829196', display: 'block', marginBottom: 6 }}>TARGET ROLES</small>
          <span style={{ fontSize: 13 }}>
           {(user?.targetRoles || []).length ? user.targetRoles.join(' · ') : 'Not added'}
          </span>
         </div>
         <div>
          <small style={{ color: '#829196', display: 'block', marginBottom: 6 }}>SKILLS</small>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
           {(user?.skills || []).slice(0, 6).map((skill, index) => (
            <span key={skill?._id || skill?.name || index} style={{ background: '#edf7f5', color: '#147f75', padding: '5px 8px', borderRadius: 20, fontSize: 11 }}>
             {typeof skill === 'string' ? skill : skill?.name}
            </span>
           ))}
           {!(user?.skills || []).length && <span style={{ fontSize: 13, color: '#829196' }}>No skills added yet</span>}
          </div>
         </div>
        </div>

        <button
         type="button"
         onClick={() => { setPage('My Profile'); setShowUserMenu(false); }}
         style={{ width: '100%', border: 0, borderRadius: 9, padding: '11px 12px', background: '#108f83', color: '#fff', fontWeight: 700, cursor: 'pointer' }}
        >
         View full profile
        </button>
        <button
         type="button"
         onClick={() => { setShowUserMenu(false); logout(); }}
         style={{ width: '100%', marginTop: 8, border: '1px solid #e5ecee', borderRadius: 9, padding: '10px 12px', background: '#fff', color: '#52656a', fontWeight: 600, cursor: 'pointer' }}
        >
         Sign out
        </button>
       </div>
      )}
     </div>
    </div>
   </header>

   <section className="content">
    {error&&<div className="alert"><AlertCircle size={16}/>{error}<button onClick={refresh}>Retry</button></div>}
    {loading&&<div className="loading-line">Syncing your workspace…</div>}

    {page==='Overview'&&<Overview data={data} user={user} setPage={setPage} openModal={setModal}/>}

    {page==='My Profile'&&
     <Profile
      user={user}
      onSaved={async()=>{await refresh();flash('Profile saved successfully');}}
      onPhoto={async(file)=>{
       const form=new FormData();
       form.append('photo',file);
       const updated=await api('/me/photo',{method:'POST',body:form});
       setUser(updated);
       flash('Profile photo updated');
      }}
     />
    }

    {page==='Discover Jobs'&&
     <Jobs
      jobs={filteredJobs}
      search={search}
      setSearch={setSearch}
      type={type}
      setType={setType}
      location={indiaLocation}
      setLocation={setIndiaLocation}
      savedJobs={savedJobs}
      toggleSave={toggleSavedJob}
      check={checkEligibility}
      apply={applyToJob}
     />
    }

    {page==='Applications'&&
     <Applications
      items={data.applications}
      update={updateStatus}
      remove={id=>deleteItem('/applications',id)}
      openAdd={()=>setModal('application')}
     />
    }

    {page==='Eligibility Checker'&&<Eligibility jobs={data.jobs} result={eligibility} check={checkEligibility} apply={applyToJob} user={user}/>}
    {page==='Career Analytics'&&<Analytics data={data}/>}
    {page==='Skill Gap Analyzer'&&<Skills items={data.skills} add={()=>setModal('skill')} remove={id=>deleteItem('/skills',id)}/>}
     {page==='Interview Prep'&&<Interviews items={data.interviews} add={()=>setModal('interview')} remove={id=>deleteItem('/interviews',id)} user={user}/>}

{page === 'ResumeIQ' && (
  <ResumeIQ
    file={resumeFile}
    setFile={setResumeFile}
    result={resumeResult}
    submit={analyzeResume}
    targetRole={targetRole}
    setTargetRole={setTargetRole}
    analyzing={resumeAnalyzing}
  />
)}

    {page==='Career Roadmap'&&
     <Roadmap
      items={data.roadmap}
      add={()=>setModal('roadmap')}
      update={async(item,status)=>{
       await api(`/roadmap/${item._id}`,{method:'PATCH',body:JSON.stringify({status})});
       refresh();
      }}
      remove={id=>deleteItem('/roadmap',id)}
     />
    }
   </section>
  </main>


  {modal&&
   <Modal
    type={modal}
    close={()=>setModal('')}
    jobForm={jobForm}
    setJobForm={setJobForm}
    saveJob={saveJob}
    appForm={appForm}
    setAppForm={setAppForm}
    saveApplication={saveApplication}
    skillForm={skillForm}
    setSkillForm={setSkillForm}
    addSkill={addSkill}
    interviewForm={interviewForm}
    setInterviewForm={setInterviewForm}
    addInterview={addInterview}
    roadmapForm={roadmapForm}
    setRoadmapForm={setRoadmapForm}
    addRoadmap={addRoadmap}
   />
  }

  {toast&&<div className="toast">{toast}</div>}
 </div>;
}

function TrendingMark(){
 return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
  <path d="M3 17l6-6 4 4 8-9"/>
  <path d="M15 6h6v6"/>
 </svg>;
}



function Profile({ user, onSaved, onPhoto }) {
  const createProfileForm = (currentUser) => ({
    name: currentUser?.name || '',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
    dateOfBirth: currentUser?.dateOfBirth || '',
    headline: currentUser?.headline || '',
    summary: currentUser?.summary || '',

    address: {
      street: currentUser?.address?.street || '',
      city: currentUser?.address?.city || '',
      state: currentUser?.address?.state || '',
      postalCode: currentUser?.address?.postalCode || '',
      country: currentUser?.address?.country || 'India'
    },

    education: currentUser?.education || [],
    experience: currentUser?.experience || [],
    certifications: currentUser?.certifications || [],
    projects: currentUser?.projects || [],
    skills: currentUser?.skills || [],
    targetRoles: currentUser?.targetRoles || [],

    links: {
      linkedin: currentUser?.links?.linkedin || '',
      github: currentUser?.links?.github || '',
      portfolio: currentUser?.links?.portfolio || ''
    },

    preferences: {
      preferredLocations: currentUser?.preferences?.preferredLocations || [],
      employmentTypes: currentUser?.preferences?.employmentTypes || [],
      workMode: currentUser?.preferences?.workMode || 'Any',
      expectedSalary: currentUser?.preferences?.expectedSalary || ''
    }
  });

  const [form, setForm] = useState(() => createProfileForm(user));
  const [busy, setBusy] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [skillInput, setSkillInput] = useState('');
  const [savedProfile, setSavedProfile] = useState(null);

  const [isEditing, setIsEditing] = useState(false);
  const [showEditHint, setShowEditHint] = useState(false);

  // Keep the profile synchronized with the server-loaded user.
  useEffect(() => {
    setForm(createProfileForm(user));
  }, [user]);

  const set = (key, value) => {
    setForm(old => ({
      ...old,
      [key]: value
    }));
  };

  const setNested = (key, field, value) => {
    setForm(old => ({
      ...old,
      [key]: {
        ...old[key],
        [field]: value
      }
    }));
  };

  const add = (key, blank) => {
    setForm(old => ({
      ...old,
      [key]: [...(old[key] || []), blank]
    }));
  };

  const remove = (key, index) => {
    setForm(old => ({
      ...old,
      [key]: (old[key] || []).filter((_, i) => i !== index)
    }));
  };

  const update = (key, index, field, value) => {
    setForm(old => ({
      ...old,
      [key]: (old[key] || []).map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    }));
  };

  const addSkill = () => {
    const name = skillInput.trim();

    if (!name) return;

    const exists = form.skills.some(
      skill => skill.name?.toLowerCase() === name.toLowerCase()
    );

    if (exists) {
      setShowEditHint(true);
      return;
    }

    set('skills', [
      ...form.skills,
      { name, level: 'Beginner', target: '' }
    ]);

    setSkillInput('');
  };

  const removeSkill = (index) => {
    remove('skills', index);
  };

  // Enter edit mode.
  const handleEdit = () => {
    setForm(createProfileForm(user));
    setShowEditHint(false);
    setIsEditing(true);
  };

  // Discard unsaved changes.
  const handleCancel = () => {
    setForm(createProfileForm(user));
    setSkillInput('');
    setShowEditHint(false);
    setIsEditing(false);
  };

  // Save profile.
  const submit = async (e) => {
    e.preventDefault();

    if (!isEditing || busy) return;

    setBusy(true);

    try {
      const savedUser = await api('/me', {
        method: 'PATCH',
        body: JSON.stringify({
          ...form,
          email: undefined
        })
      });

      if (!savedUser || !savedUser._id) {
        throw new Error('The server did not return the saved profile.');
      }

      const updatedProfile = {
        ...createProfileForm(savedUser),
        ...savedUser,

        address: {
          ...form.address,
          ...(savedUser.address || {})
        },

        links: {
          ...form.links,
          ...(savedUser.links || {})
        },

        preferences: {
          ...form.preferences,
          ...(savedUser.preferences || {})
        },

        skills: Array.isArray(savedUser.skills)
          ? savedUser.skills
          : form.skills,

        education: Array.isArray(savedUser.education)
          ? savedUser.education
          : form.education,

        experience: Array.isArray(savedUser.experience)
          ? savedUser.experience
          : form.experience,

        certifications: Array.isArray(savedUser.certifications)
          ? savedUser.certifications
          : form.certifications,

        projects: Array.isArray(savedUser.projects)
          ? savedUser.projects
          : form.projects,

        targetRoles: Array.isArray(savedUser.targetRoles)
          ? savedUser.targetRoles
          : form.targetRoles
      };

      setForm(updatedProfile);
      setSavedProfile(updatedProfile);

      await onSaved();

      // Lock the form only after a successful save.
      setIsEditing(false);
      setShowEditHint(false);

    } catch (error) {
      console.error('Profile save error:', error);
      // Keep edit mode active so the user can retry.
    } finally {
      setBusy(false);
    }
  };

  const photo = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setPhotoBusy(true);

    try {
      await onPhoto(file);
    } catch (error) {
      console.error('Profile photo upload error:', error);
    } finally {
      setPhotoBusy(false);
      e.target.value = '';
    }
  };

  const section = (title, desc, children) => (
    <section className="profile-section">
      <div className="profile-section-head">
        <div>
          <h2>{title}</h2>
          <p>{desc}</p>
        </div>
      </div>
      {children}
    </section>
  );

  const field = (
    label,
    value,
    onChange,
    placeholder = '',
    type = 'text'
  ) => (
    <label className="profile-field">
      {label}
      <input
        type={type}
        value={value ?? ''}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </label>
  );

  const listField = (label, value, onChange, placeholder) => (
    <label className="profile-field">
      {label}
      <textarea
        value={(value || []).join(', ')}
        onChange={e =>
          onChange(
            e.target.value
              .split(',')
              .map(item => item.trim())
              .filter(Boolean)
          )
        }
        placeholder={placeholder}
      />
    </label>
  );

  const completion = [
    form.name,
    form.email,
    form.phone,
    form.headline,
    form.summary,
    form.address.city,
    form.address.state,
    form.education.length,
    form.skills.length,
    form.certifications.length,
    form.experience.length,
    form.projects.length
  ].filter(Boolean).length;

  const percent = Math.round((completion / 12) * 100);

  return (
    <>
      <PageHeading
        eyebrow="YOUR PROFESSIONAL IDENTITY"
        title="My profile"
        description="Build one complete profile to power job matching, eligibility checks and ResumeIQ."
      />

      <div className="profile-progress panel">
        <div className="profile-progress-top">
          <div>
            <b>Profile strength</b>
            <p>Complete more details to get more relevant career insights.</p>
          </div>
          <strong>{percent}%</strong>
        </div>

        <div className="profile-progress-track">
          <i style={{ width: `${percent}%` }} />
        </div>
      </div>

      <form className="profile-form" onSubmit={submit}>

          {/* LOCKED AREA: Only profile fields go inside this wrapper */}
          <div className="profile-lock-wrapper">

    {!isEditing && (
      <button
        type="button"
        className="profile-lock-overlay"
        aria-label="Profile is locked"
        onClick={() => setShowEditHint(true)}
      />
    )}

          {showEditHint && !isEditing && (
            <div className="profile-edit-hint" role="status">
              🔒 Your profile is in view mode.
              Click <strong>Edit Profile</strong> to make changes.
            </div>
          )}

          <fieldset
            disabled={!isEditing || busy}
            style={{
              border: 0,
              padding: 0,
              margin: 0,
              minWidth: 0
            }}
          >

            {section(
              'Personal information',
              'The basics recruiters need to identify and contact you.',
              <>
                <div className="profile-identity">
                  <div className="profile-photo">
                    {user?.profilePhoto ? (
                      <img
                        src={`${ASSET_BASE}${user.profilePhoto}`}
                        alt="Your profile"
                      />
                    ) : (
                      <span>
                        {(form.name || 'U').slice(0, 1).toUpperCase()}
                      </span>
                    )}
                  </div>

                  <div>
                    <b>Profile photo</b>
                    <p>JPG, PNG or WEBP. Maximum 3 MB.</p>

                    <label className="outline small upload-photo">
                      {photoBusy ? 'Uploading…' : 'Upload photo'}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={photo}
                        disabled={photoBusy}
                      />
                    </label>
                  </div>
                </div>

                <div className="profile-grid">
                  {field('Full name', form.name, v => set('name', v), 'Your full name')}
                  {field('Email address', form.email, () => {}, 'Email address')}
                  {field('Phone number', form.phone, v => set('phone', v), '+91 98765 43210', 'tel')}
                  {field('Date of birth', form.dateOfBirth, v => set('dateOfBirth', v), '', 'date')}

                  {field(
                    'Professional headline',
                    form.headline,
                    v => set('headline', v),
                    'B.Sc IT Graduate | Junior Developer'
                  )}
                </div>

                <label className="profile-field">
                  Professional summary
                  <textarea
                    value={form.summary}
                    onChange={e => set('summary', e.target.value)}
                    placeholder="Write a short introduction about your background, strengths and career goals."
                  />
                </label>
              </>
            )}

            {section(
              'Address',
              'Your current location helps filter opportunities and understand location preferences.',
              <div className="profile-grid">
                {field('Address line', form.address.street, v => setNested('address', 'street', v), 'Street, area')}
                {field('City', form.address.city, v => setNested('address', 'city', v), 'Coimbatore')}
                {field('State', form.address.state, v => setNested('address', 'state', v), 'Tamil Nadu')}
                {field('Postal code', form.address.postalCode, v => setNested('address', 'postalCode', v), '641001')}
                {field('Country', form.address.country, v => setNested('address', 'country', v), 'India')}
              </div>
            )}

            {section(
              'Education',
              'Add your degree, college, academic years and grade.',
              <>
                {form.education.map((item, i) => (
                  <div className="profile-record" key={item._id || i}>
                    <div className="record-title">
                      <b>Education {i + 1}</b>
                      <button
                        type="button"
                        className="text-button danger-text"
                        onClick={() => remove('education', i)}
                      >
                        Remove
                      </button>
                    </div>

                    <div className="profile-grid">
                      {field('Institution', item.institution, v => update('education', i, 'institution', v), 'College / University')}
                      {field('Degree', item.degree, v => update('education', i, 'degree', v), 'B.Sc Information Technology')}
                      {field('Specialization', item.specialization, v => update('education', i, 'specialization', v), 'Information Technology')}
                      {field('Start year', item.startYear, v => update('education', i, 'startYear', v), '2023')}
                      {field('End year', item.endYear, v => update('education', i, 'endYear', v), '2026')}
                      {field('CGPA / Grade', item.grade, v => update('education', i, 'grade', v), '7.9 CGPA')}
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  className="outline small"
                  onClick={() =>
                    add('education', {
                      institution: '',
                      degree: '',
                      specialization: '',
                      startYear: '',
                      endYear: '',
                      grade: ''
                    })
                  }
                >
                  <Plus size={14} /> Add education
                </button>
              </>
            )}

            {section(
              'Work experience & internships',
              'Include full-time roles, internships, volunteering or relevant training.',
              <>
                {form.experience.map((item, i) => (
                  <div className="profile-record" key={item._id || i}>
                    <div className="record-title">
                      <b>Experience {i + 1}</b>
                      <button
                        type="button"
                        className="text-button danger-text"
                        onClick={() => remove('experience', i)}
                      >
                        Remove
                      </button>
                    </div>

                    <div className="profile-grid">
                      {field('Company', item.company, v => update('experience', i, 'company', v), 'Company name')}
                      {field('Job title', item.role, v => update('experience', i, 'role', v), 'Intern / Developer')}
                      {field('Employment type', item.employmentType, v => update('experience', i, 'employmentType', v), 'Internship')}
                      {field('Location', item.location, v => update('experience', i, 'location', v), 'City / Remote')}
                      {field('Start date', item.startDate, v => update('experience', i, 'startDate', v), '', 'month')}
                      {field('End date', item.endDate, v => update('experience', i, 'endDate', v), '', 'month')}
                    </div>

                    <label className="profile-field">
                      Responsibilities and achievements
                      <textarea
                        value={item.description || ''}
                        onChange={e => update('experience', i, 'description', e.target.value)}
                        placeholder="Describe what you worked on and what you achieved."
                      />
                    </label>
                  </div>
                ))}

                <button
                  type="button"
                  className="outline small"
                  onClick={() =>
                    add('experience', {
                      company: '',
                      role: '',
                      employmentType: '',
                      location: '',
                      startDate: '',
                      endDate: '',
                      description: ''
                    })
                  }
                >
                  <Plus size={14} /> Add experience
                </button>
              </>
            )}

            {section(
              'Skills',
              'Add your technical and professional skills and set your proficiency level.',
              <>
                <div
                  className="skill-input-row"
                  style={{
                    display: 'flex',
                    gap: 12,
                    alignItems: 'center',
                    marginBottom: 18
                  }}
                >
                  <input
                    type="text"
                    value={skillInput}
                    onChange={e => setSkillInput(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addSkill();
                      }
                    }}
                    placeholder="Enter a skill, e.g. Python"
                    style={{ flex: 1, minWidth: 0 }}
                  />

                  <button
                    type="button"
                    className="outline small"
                    onClick={addSkill}
                  >
                    <Plus size={14} /> Add skill
                  </button>
                </div>

                <div className="skill-levels">
                  {form.skills.map((skill, i) => (
                    <div
                      className="skill-level-row"
                      key={`${skill.name}-${i}`}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 12,
                        padding: 12,
                        border: '1px solid var(--border, #ddd)',
                        borderRadius: 10,
                        marginBottom: 10
                      }}
                    >
                      <b>{skill.name}</b>

                      <select
                        value={skill.level || 'Beginner'}
                        onChange={e => update('skills', i, 'level', e.target.value)}
                      >
                        <option>Beginner</option>
                        <option>Intermediate</option>
                        <option>Advanced</option>
                        <option>Expert</option>
                      </select>

                      <button
                        type="button"
                        className="text-button danger-text"
                        onClick={() => removeSkill(i)}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>

                {listField(
                  'Target job roles',
                  form.targetRoles,
                  v => set('targetRoles', v),
                  'Frontend Developer, Software Developer'
                )}
              </>
            )}

            {section(
              'Certifications',
              'Add certificates, issuing organizations and credential links.',
              <>
                {form.certifications.map((item, i) => (
                  <div className="profile-record" key={item._id || i}>
                    <div className="record-title">
                      <b>Certification {i + 1}</b>
                      <button
                        type="button"
                        className="text-button danger-text"
                        onClick={() => remove('certifications', i)}
                      >
                        Remove
                      </button>
                    </div>

                    <div className="profile-grid">
                      {field('Certification name', item.name, v => update('certifications', i, 'name', v), 'Certificate title')}
                      {field('Issuing organization', item.issuer, v => update('certifications', i, 'issuer', v), 'Organization')}
                      {field('Issue date', item.issueDate, v => update('certifications', i, 'issueDate', v), '', 'date')}
                      {field('Expiry date', item.expiryDate, v => update('certifications', i, 'expiryDate', v), '', 'date')}
                      {field('Credential URL', item.credentialUrl, v => update('certifications', i, 'credentialUrl', v), 'https://...', 'url')}
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  className="outline small"
                  onClick={() =>
                    add('certifications', {
                      name: '',
                      issuer: '',
                      issueDate: '',
                      expiryDate: '',
                      credentialUrl: ''
                    })
                  }
                >
                  <Plus size={14} /> Add certification
                </button>
              </>
            )}

            {section(
              'Projects',
              'Showcase academic, personal and professional projects.',
              <>
                {form.projects.map((item, i) => (
                  <div className="profile-record" key={item._id || i}>
                    <div className="record-title">
                      <b>Project {i + 1}</b>
                      <button
                        type="button"
                        className="text-button danger-text"
                        onClick={() => remove('projects', i)}
                      >
                        Remove
                      </button>
                    </div>

                    <div className="profile-grid">
                      {field('Project name', item.name, v => update('projects', i, 'name', v), 'Project title')}

                      {field(
                        'Technologies',
                        Array.isArray(item.technologies)
                          ? item.technologies.join(', ')
                          : item.technologies,
                        v => update(
                          'projects',
                          i,
                          'technologies',
                          v.split(',').map(value => value.trim()).filter(Boolean)
                        ),
                        'React, Node.js, MongoDB'
                      )}

                      {field('GitHub URL', item.githubUrl, v => update('projects', i, 'githubUrl', v), 'https://github.com/...', 'url')}
                      {field('Live demo URL', item.liveUrl, v => update('projects', i, 'liveUrl', v), 'https://...', 'url')}
                    </div>

                    <label className="profile-field">
                      Description
                      <textarea
                        value={item.description || ''}
                        onChange={e => update('projects', i, 'description', e.target.value)}
                        placeholder="What problem does this project solve?"
                      />
                    </label>
                  </div>
                ))}

                <button
                  type="button"
                  className="outline small"
                  onClick={() =>
                    add('projects', {
                      name: '',
                      description: '',
                      technologies: [],
                      githubUrl: '',
                      liveUrl: ''
                    })
                  }
                >
                  <Plus size={14} /> Add project
                </button>
              </>
            )}

            {section(
              'Career preferences',
              'Help Growvia prioritize relevant opportunities.',
              <div className="profile-grid">
                {listField(
                  'Preferred locations',
                  form.preferences.preferredLocations,
                  v => setNested('preferences', 'preferredLocations', v),
                  'Coimbatore, Chennai, Bengaluru, Remote'
                )}

                {field(
                  'Expected salary',
                  form.preferences.expectedSalary,
                  v => setNested('preferences', 'expectedSalary', v),
                  '₹3–4 LPA'
                )}

                <label className="profile-field">
                  Work mode
                  <select
                    value={form.preferences.workMode}
                    onChange={e => setNested('preferences', 'workMode', e.target.value)}
                  >
                    <option>Any</option>
                    <option>On-site</option>
                    <option>Hybrid</option>
                    <option>Remote</option>
                  </select>
                </label>

                <div className="profile-field">
                  <span>Employment types</span>

                  <div
                    className="employment-options"
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 16,
                      marginTop: 10
                    }}
                  >
                    {['Full-time', 'Internship', 'Part-time', 'Contract'].map(type => (
                      <label
                        key={type}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          cursor: 'pointer'
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={form.preferences.employmentTypes.includes(type)}
                          onChange={e => {
                            const current = form.preferences.employmentTypes;

                            const updated = e.target.checked
                              ? [...current, type]
                              : current.filter(item => item !== type);

                            setNested('preferences', 'employmentTypes', updated);
                          }}
                        />
                        {type}
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {section(
              'Professional links',
              'Let recruiters explore your work.',
              <div className="profile-grid">
                {field('LinkedIn', form.links.linkedin, v => setNested('links', 'linkedin', v), 'https://linkedin.com/in/...', 'url')}
                {field('GitHub', form.links.github, v => setNested('links', 'github', v), 'https://github.com/...', 'url')}
                {field('Portfolio', form.links.portfolio, v => setNested('links', 'portfolio', v), 'https://...', 'url')}
              </div>
            )}

          </fieldset>
        </div>

        <div className="profile-save">
          <span>Your profile details are private to your Growvia account.</span>

          {!isEditing ? (
            <button
              type="button"
              className="primary"
              onClick={handleEdit}
            >
              Edit Profile
            </button>
          ) : (
            <div className="profile-action-buttons">
              <button
                type="button"
                className="outline"
                onClick={handleCancel}
                disabled={busy}
              >
                Cancel
              </button>

              <button
                className="primary"
                type="submit"
                disabled={busy}
              >
                {busy ? 'Saving Changes…' : 'Save Changes'}
              </button>
            </div>
          )}
        </div>
      </form>

      {savedProfile && (
        <section
          className="profile-section panel saved-profile"
          style={{ marginTop: 24 }}
        >
          <div className="profile-section-head">
            <div>
              <h2>Saved profile preview</h2>
              <p>Your latest saved professional information.</p>
            </div>
            <span className="pill">Saved</span>
          </div>

          <h3>{savedProfile.name || 'Name not added'}</h3>
          <p>{savedProfile.headline || 'Professional headline not added'}</p>
          <p>{savedProfile.email}</p>
          <p>{savedProfile.phone}</p>

          <div>
            <b>Professional summary</b>
            <p>{savedProfile.summary || 'Not added yet'}</p>
          </div>

          <div>
            <b>Skills</b>
            <p>
              {savedProfile.skills.length
                ? savedProfile.skills
                    .map(skill => `${skill.name} (${skill.level || 'Beginner'})`)
                    .join(', ')
                : 'No skills added'}
            </p>
          </div>

          <div>
            <b>Target roles</b>
            <p>{savedProfile.targetRoles.join(', ') || 'Not added yet'}</p>
          </div>

          <div>
            <b>Preferred locations</b>
            <p>
              {savedProfile.preferences.preferredLocations.join(', ') || 'Not added yet'}
            </p>
          </div>

          <div>
            <b>Employment types</b>
            <p>
              {savedProfile.preferences.employmentTypes.join(', ') || 'Not selected'}
            </p>
          </div>
        </section>
      )}
    </>
  );
}


function PageHeading({eyebrow,title,description,action,actionLabel}){
 return <div className="page-heading">
  <div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>
  {action&&<button className="primary" onClick={action}><Plus size={17}/>{actionLabel}</button>}
 </div>;
}


function Overview({ data, user, setPage, openModal }) {
  const d = data.dashboard || {};

  // Upcoming interviews are aggregated by the backend dashboard API
  const upcoming = Array.isArray(d.upcoming) ? d.upcoming : [];

  return (
    <>
      <PageHeading
        eyebrow="YOUR CAREER AT A GLANCE"
        title={`Good to see you, ${user?.name?.split(" ")[0] || "there"}.`}
        description="A clear view of your job search and the progress you're making."
      />

      {/* Dashboard Statistics */}
      <div className="stat-grid">
        <Stat
          icon={BriefcaseBusiness}
          label="Applications"
          value={d.total || 0}
          note="Total tracked"
          tone="blue"
        />

        <Stat
          icon={MessageSquareText}
          label="Interview stage"
          value={d.interviews || 0}
          note="Interview or selected"
          tone="purple"
        />

        <Stat
          icon={X}
          label="Rejections"
          value={d.rejected || 0}
          note="Keep moving forward"
          tone="rose"
        />

        <Stat
          icon={Target}
          label="Interview rate"
          value={`${d.conversion || 0}%`}
          note="Of tracked applications"
          tone="green"
        />
      </div>

      {/* Dashboard Grid */}
      <div className="dashboard-grid">

        {/* Application Pipeline */}
        <div className="panel">
          <div className="panel-head">
            <div>
              <h3>Application pipeline</h3>
              <p>Where your applications stand</p>
            </div>

            <button
              className="text-button"
              onClick={() => setPage("Applications")}
            >
              View all <ArrowUpRight size={14} />
            </button>
          </div>

          <div className="pipeline">
            {(d.pipeline ||
              statuses.map((status) => ({
                status,
                count: 0,
              }))
            ).map((x) => (
              <div className="pipeline-row" key={x.status}>
                <span>{x.status}</span>

                <div className="bar-track">
                  <i
                    style={{
                      width: `${
                        d.total
                          ? Math.max(3, (x.count / d.total) * 100)
                          : 0
                      }%`,
                    }}
                  />
                </div>

                <b>{x.count}</b>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Interviews */}
        <div className="panel">
          <div className="panel-head">
            <div>
              <h3>Upcoming interviews</h3>
              <p>Stay ready for what's next</p>
            </div>

            <button
              className="text-button"
              onClick={() => setPage("Interview Prep")}
            >
              View all
            </button>
          </div>

          {upcoming.length > 0 ? (
            upcoming.map((interview) => {
              const interviewDate = interview.scheduledAt
                ? new Date(interview.scheduledAt)
                : null;

              return (
                <div
                  className="upcoming"
                  key={
                    interview._id ||
                    `${interview.company}-${interview.scheduledAt}`
                  }
                >
                  <div className="date-icon">
                    <Clock3 size={17} />
                  </div>

                  <div>
                    <b>
                      {interview.company || "Company not specified"} ·{" "}
                      {interview.role || "Role not specified"}
                    </b>

                    <small>
                      {interviewDate &&
                      !isNaN(interviewDate.getTime())
                        ? interviewDate.toLocaleString()
                        : "Date not available"}
                    </small>
                  </div>
                </div>
              );
            })
          ) : (
            <Empty
              icon={Clock3}
              title="Nothing scheduled yet"
              text="Add an interview with a future date to keep your next steps in view."
            />
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-grid">
        <Quick
          title="Find your next opportunity"
          text="Explore jobs and save roles that fit your goals."
          icon={Search}
          onClick={() => setPage("Discover Jobs")}
        />

        <Quick
          title="Strengthen your profile"
          text="Compare your skills with the roles you want."
          icon={Brain}
          onClick={() => setPage("Skill Gap Analyzer")}
        />

        <Quick
          title="Review your resume"
          text="Get a structured first-pass resume analysis."
          icon={FileText}
          onClick={() => setPage("ResumeIQ")}
        />
      </div>
    </>
  );
}

function Stat({icon:Icon,label,value,note,tone}){
 return <div className="stat-card">
  <div className={`stat-icon ${tone}`}><Icon size={19}/></div>
  <span>{label}</span>
  <strong>{value}</strong>
  <small>{note}</small>
 </div>;
}

function Quick({title,text,icon:Icon,onClick}){
 return <button className="quick-card" onClick={onClick}>
  <div className="quick-icon"><Icon size={19}/></div>
  <div><b>{title}</b><p>{text}</p></div>
  <ChevronRight size={18}/>
 </button>;
}

function Empty({icon:Icon,title,text}){
 return <div className="empty"><Icon size={23}/><b>{title}</b><p>{text}</p></div>;
}

function Jobs({jobs,search,setSearch,type,setType,location,setLocation,savedJobs,toggleSave,check,apply}){
 const [liveJobs,setLiveJobs]=useState([]);
 const [liveLoading,setLiveLoading]=useState(false);
 const [liveError,setLiveError]=useState('');
 const [showSaved,setShowSaved]=useState(false);

 useEffect(()=>{
  let active=true;
  const controller=new AbortController();

  async function fetchLiveJobs(){
   setLiveLoading(true);
   setLiveError('');
   try{
    const body={query:search.trim()||'fresher',page:1};
    if(location!=='All India'&&location!=='Remote') body.city=location;
    if(location==='Remote') body.type='work-from-home';
    const apiType={
     'Full-time':'full-time',
     'Part-time':'part-time',
     'Internship':'internship',
     'Remote':'work-from-home'
    }[type];
    if(apiType) body.type=apiType;

    const response=await fetch(
     'https://mcp.youth4work.com/api/v1/public/tools/search_jobs',
     {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify(body),
      signal:controller.signal
     }
    );
    if(!response.ok) throw new Error(`Live job source returned ${response.status}`);
    const payload=await response.json();
    const rows=Array.isArray(payload.results)?payload.results:
     Array.isArray(payload.data?.results)?payload.data.results:[];
    const normalized=rows.map(item=>({
     _id:`youth4work-${item.id}`,
     external:true,
     title:item.title||'Role not specified',
     company:item.company||'Company not specified',
     location:item.city||item.location||'India',
     employmentType:(item.type||'').toLowerCase()==='work-from-home'?'Remote':
      (item.type||'').replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase())||'Not specified',
     experience:item.experienceYears?`${item.experienceYears} years`:'Not specified',
     salary:item.salaryLakhsPerYear?`₹${item.salaryLakhsPerYear} LPA`:'Not listed',
     requirements:Array.isArray(item.skills)?item.skills:
      typeof item.skills==='string'?item.skills.split(',').map(x=>x.trim()).filter(Boolean):[],
     posted:item.posted||'',
     sourceUrl:item.url||'',
     sourceName:'Youth4work'
    }));
    if(active) setLiveJobs(normalized);
   }catch(error){
    if(active&&error.name!=='AbortError'){
     setLiveJobs([]);
     setLiveError('Live job listings could not be loaded right now. Your saved jobs are still available.');
    }
   }finally{
    if(active) setLiveLoading(false);
   }
  }

  const debounce=setTimeout(fetchLiveJobs,450);
  return ()=>{
   active=false;
   clearTimeout(debounce);
   controller.abort();
  };
 },[search,location,type]);

 const combinedJobs=[
  ...liveJobs,
  ...jobs.filter(saved=>!liveJobs.some(live=>
   live.title.toLowerCase()===String(saved.title||'').toLowerCase() &&
   live.company.toLowerCase()===String(saved.company||'').toLowerCase()
  ))
 ];
 const visibleJobs=(showSaved?savedJobs:combinedJobs).filter(job=>
  `${job.title} ${job.company} ${job.location||''}`.toLowerCase().includes(search.toLowerCase())
 );
 const savedIds=new Set(savedJobs.map(job=>job._id));

 return <>
  <PageHeading
   eyebrow="OPPORTUNITIES ACROSS INDIA"
   title="Discover jobs"
   description="Explore live Indian job listings alongside opportunities saved in your Growvia workspace."
  />

  <div className="job-view-switch" style={{display:'flex',gap:10,marginBottom:18}}>
   <button
    type="button"
    className={!showSaved?'primary small':'outline small'}
    onClick={()=>setShowSaved(false)}
   >
    All jobs
   </button>
   <button
    type="button"
    className={showSaved?'primary small':'outline small'}
    onClick={()=>setShowSaved(true)}
   >
    <Bookmark size={14}/> Saved jobs ({savedJobs.length})
   </button>
  </div>

  {!showSaved&&<div className="filters">
   <div className="searchbox"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search role, company or skill"/></div>
   <select value={location} onChange={e=>setLocation(e.target.value)}>
    <option>All India</option>
    {['Coimbatore','Chennai','Bengaluru','Hyderabad','Mumbai','Pune','Delhi','Noida','Gurugram','Kochi','Thiruvananthapuram','Kolkata','Ahmedabad','Jaipur','Remote'].map(city=><option key={city}>{city}</option>)}
   </select>
   <select value={type} onChange={e=>setType(e.target.value)}>
    <option>All</option><option>Full-time</option><option>Internship</option><option>Part-time</option><option>Remote</option><option>Contract</option>
   </select>
  </div>}

  <div className="result-label">
   {visibleJobs.length} {showSaved?'saved jobs':'opportunities'}
   <span>
    {showSaved?'Your saved opportunities are stored on this device.':
     liveLoading?'Fetching live India listings…':'Live listings from Youth4work plus jobs in your Growvia workspace.'}
   </span>
  </div>
  {!showSaved&&liveError&&<div className="alert"><AlertCircle size={16}/>{liveError}</div>}

  <div className="job-list">
   {visibleJobs.map(j=>
    <div className="job-card" key={j._id}>
     <div className="company-logo">{j.company?.slice(0,1).toUpperCase()}</div>
     <div className="job-main">
      <div className="job-title-row">
       <h3>{j.title}</h3>
       <span className="pill">{j.employmentType}</span>
      </div>
      <p className="company-name">{j.company}</p>
      <div className="job-meta">
       <span><MapPin size={14}/>{j.location||'Location not specified'}</span>
       <span><GraduationCap size={14}/>{j.experience||'Experience not specified'}</span>
       <span><Building2 size={14}/>{j.salary||'Salary not listed'}</span>
      </div>
      {j.posted&&<p className="job-desc">Posted: {j.posted}</p>}
      {j.requirements?.length>0&&<div className="chips">{j.requirements.map((x,i)=><span key={`${x}-${i}`}>{x}</span>)}</div>}
      {j.external&&<small className="muted">Source: {j.sourceName}</small>}
     </div>
     <div className="job-actions">
      <button className="outline small" onClick={()=>check(j)}>Check fit</button>
      <button
       className={savedIds.has(j._id)?'primary small':'outline small'}
       onClick={()=>toggleSave(j)}
       aria-pressed={savedIds.has(j._id)}
      >
       <Bookmark size={14}/> {savedIds.has(j._id)?'Saved':'Save'}
      </button>
      <a
       href={j.sourceUrl || `https://www.google.com/search?q=${encodeURIComponent(`${j.title} ${j.company} official careers apply`)}`}
       target="_blank"
       rel="noreferrer"
       className="external-link"
       onClick={()=>apply(j)}
      >
       Apply & Track <ArrowUpRight size={13}/>
      </a>
     </div>
    </div>
   )}
  </div>
  {!visibleJobs.length&&!liveLoading&&
   <Empty
    icon={showSaved?Bookmark:Search}
    title={showSaved?'No saved jobs yet':'No jobs found'}
    text={showSaved?'Save an opportunity and it will appear here.':'Try a different role, skill or Indian city.'}
   />
  }
 </>;
}

function Applications({items,update,remove,openAdd}){
 return <>
  <PageHeading eyebrow="YOUR JOB SEARCH" title="Application tracker" description="Keep every opportunity, follow-up and next step organized." action={openAdd} actionLabel="Add application"/>
  <div className="table-wrap">
   <table>
    <thead><tr><th>ROLE & COMPANY</th><th>LOCATION</th><th>APPLIED</th><th>STATUS</th><th>RESUME VERSION</th><th/></tr></thead>
    <tbody>
     {items.map(x=>
      <tr key={x._id}>
       <td><b>{x.jobTitle}</b><small>{x.company}</small></td>
       <td>{x.location||'—'}</td>
       <td>{x.appliedAt?new Date(x.appliedAt).toLocaleDateString():'—'}</td>
       <td>
        <select className={`status-select status-${x.status.toLowerCase()}`} value={x.status} onChange={e=>update(x._id,e.target.value)}>
         {statuses.map(s=><option key={s}>{s}</option>)}
        </select>
       </td>
       <td>{x.resumeVersion||'—'}</td>
       <td><button className="icon-btn danger" onClick={()=>remove(x._id)}><Trash2 size={16}/></button></td>
      </tr>
     )}
    </tbody>
   </table>
   {!items.length&&<Empty icon={BriefcaseBusiness} title="No applications yet" text="Save a job or add an application to start tracking."/>}
  </div>
 </>;
}

function Eligibility({jobs,result,check,apply,user}){
 const report=result?.result;
 return <>
  <PageHeading eyebrow="PROFILE MATCH" title="Smart eligibility checker"
   description="Evaluate opportunities against your latest skills, education, projects, experience, certifications and target roles."/>
  <div className="two-col">
   <div className="panel">
    <h3>Choose a job to evaluate</h3>
    <p className="muted">The checker uses the profile currently saved in Growvia. Update My Profile first for the most useful result.</p>
    {jobs.map(j=><div className="choose-job" key={j._id}>
     <div><b>{j.title}</b><small>{j.company} · {j.location}</small></div>
     <button className="outline small" onClick={()=>check(j)}>Check fit</button>
    </div>)}
    {!jobs.length&&<p className="muted">No saved Growvia jobs to display here. Run Check fit directly from Discover Jobs.</p>}
   </div>
   <div className="panel">
    <h3>Eligibility report</h3>
    {!result?<Empty icon={CheckCircle2} title="No report selected" text="Choose a job to evaluate your profile."/>
     :result.loading?<p>Comparing your saved profile with the job requirements…</p>
     :result.error?<p className="muted">{result.error}</p>
     :<>
      <div className="eligibility-status">
       <span className="eyebrow">PROFILE-BASED ESTIMATE</span>
       <h2>{report.status}</h2>
       <div style={{fontSize:30,fontWeight:800,margin:'8px 0'}}>{report.score}%</div>
       <p>{report.explanation}</p>
      </div>
      <h4>Profile evidence considered</h4>
      <div className="stat-grid" style={{gridTemplateColumns:'repeat(2,minmax(0,1fr))'}}>
       <Stat icon={Brain} label="Skills" value={report.profileSnapshot.skills}/>
       <Stat icon={GraduationCap} label="Education" value={report.profileSnapshot.education}/>
       <Stat icon={FileText} label="Projects" value={report.profileSnapshot.projects}/>
       <Stat icon={BriefcaseBusiness} label="Experience" value={report.profileSnapshot.experience}/>
      </div>
      <p className="muted" style={{fontSize:12,marginTop:8}}>Certifications: {report.profileSnapshot.certifications} · Target role match: {report.targetRoleMatched?'Yes':'Not detected'}</p>
      <h4>Matching job skills</h4>
      <div className="chips success-chips">{report.matched.length?report.matched.map(x=><span key={x}>{x}</span>):'No listed job skills matched yet.'}</div>
      <h4>Skills to develop</h4>
      <div className="chips warning-chips">{report.missing.length?report.missing.map(x=><span key={x}>{x}</span>):'No missing listed skills.'}</div>
      <h4>Education & experience evidence</h4>
      <ul>
       <li>Education: {report.educationCount?`${report.educationCount} record(s) found`:'Not added to profile'}</li>
       <li>Education relevance: {report.educationMatched?'Relevant education evidence found':'No clear education match detected'}</li>
       <li>Projects: {report.projectCount} added, {report.projectMatches.length} matching job skill(s)</li>
       <li>Experience: {report.experienceCount} record(s), {report.experienceMatched?'relevant experience evidence found':'no clear experience match detected'}</li>
       <li>Certifications: {report.certificationCount} record(s)</li>
      </ul>
      <p className="muted" style={{fontSize:12}}>This score is an estimate based on available profile and listing text. It cannot verify mandatory employer rules or criteria not stated in the listing.</p>
      {result.job&&<a href={result.job.sourceUrl||`https://www.google.com/search?q=${encodeURIComponent(`${result.job.title} ${result.job.company} official careers apply`)}`}
       target="_blank" rel="noreferrer" className="primary small"
       style={{display:'inline-flex',alignItems:'center',gap:8,marginTop:20,textDecoration:'none'}}
       onClick={()=>apply(result.job)}>Apply & Track <ArrowUpRight size={15}/></a>}
     </>}
   </div>
  </div>
 </>;
}
function Analytics({data}){
 const d=data.dashboard||{};
 return <>
  <PageHeading eyebrow="MEASURE YOUR MOMENTUM" title="Career analytics" description="Use your application history to understand patterns and improve your search."/>
  <div className="stat-grid">
   <Stat icon={BriefcaseBusiness} label="Applications" value={d.total||0} note="All tracked opportunities" tone="blue"/>
   <Stat icon={MessageSquareText} label="Interview conversion" value={`${d.conversion||0}%`} note="Interview or selected" tone="green"/>
   <Stat icon={X} label="Rejection rate" value={`${d.total?Math.round((d.rejected||0)/d.total*100):0}%`} note="Of tracked applications" tone="rose"/>
   <Stat icon={Brain} label="Skills tracked" value={d.skills||0} note="In your profile" tone="purple"/>
  </div>
  <div className="panel chart-panel">
   <div className="panel-head"><div><h3>Application status distribution</h3><p>Current pipeline snapshot</p></div></div>
   <ResponsiveContainer width="100%" height={280}>
    <BarChart data={d.pipeline||[]} margin={{top:10,right:10,left:-20,bottom:0}}>
     <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f4"/>
     <XAxis dataKey="status" tick={{fontSize:12,fill:'#718096'}} axisLine={false} tickLine={false}/>
     <YAxis allowDecimals={false} tick={{fontSize:12,fill:'#718096'}} axisLine={false} tickLine={false}/>
     <Tooltip/>
     <Bar dataKey="count" fill="#168b82" radius={[6,6,0,0]} maxBarSize={42}/>
    </BarChart>
   </ResponsiveContainer>
  </div>
 </>;
}

function Skills({items,add,remove}){
 const active=items.filter(x=>x.status!=='Completed');
 return <>
  <PageHeading eyebrow="GROW YOUR CAPABILITIES" title="Skill gap analyzer" description="Track the skills you have and the capabilities you want to build." action={add} actionLabel="Add skill"/>
  <div className="stat-grid">
   <Stat icon={Brain} label="Skills tracked" value={items.length} note="Your skill inventory" tone="blue"/>
   <Stat icon={Clock3} label="In progress" value={active.length} note="Currently developing" tone="purple"/>
   <Stat icon={CheckCircle2} label="Completed" value={items.length-active.length} note="Marked completed" tone="green"/>
  </div>
  <div className="skill-grid">
   {items.map(s=>
    <div className="skill-card" key={s._id}>
     <div className="skill-card-top">
      <div className="skill-bubble"><Brain size={18}/></div>
      <button className="icon-btn danger" onClick={()=>remove(s._id)}><Trash2 size={15}/></button>
     </div>
     <h3>{s.name}</h3>
     <p>{s.targetRole||'General development'}</p>
     <div className="skill-meta"><span>{s.level}</span><span className="pill">{s.status}</span></div>
     <div className="priority">Priority: <b>{s.priority}</b></div>
    </div>
   )}
  </div>
  {!items.length&&<Empty icon={Brain} title="Your skill inventory is empty" text="Add your current skills and target roles to start comparing gaps."/>}
 </>;
}

function Interviews({items,add,remove,user}){
 const [tab,setTab]=useState('Overview');
 const [questions,setQuestions]=useState([]);
 const [answers,setAnswers]=useState([]);
 const [sessions,setSessions]=useState([]);
 const [companies,setCompanies]=useState([]);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('');
 const [filters,setFilters]=useState({category:'All',difficulty:'All',search:'',role:'All',topic:'All'});
 const [questionModal,setQuestionModal]=useState(false);
 const [questionDraft,setQuestionDraft]=useState({question:'',category:'Technical',role:'Frontend Developer',topic:'',difficulty:'Beginner',type:'Conceptual',expectedConcepts:'',explanation:'',sampleAnswer:''});
 const [expandedQuestion,setExpandedQuestion]=useState(null);
 const [answerDraft,setAnswerDraft]=useState({questionText:'',role:'',answer:'',notes:''});
 const [companyDraft,setCompanyDraft]=useState({company:'',role:'',website:'',researchNotes:''});
 const [sessionForm,setSessionForm]=useState({
  role:user?.targetRoles?.[0]||'',
  category:'Mixed',
  difficulty:'Intermediate',
  questionCount:5
 });
 const [activeSession,setActiveSession]=useState(null);
 const [answerText,setAnswerText]=useState('');
 const [questionIndex,setQuestionIndex]=useState(0);
 const [evaluation,setEvaluation]=useState(null);
 const [showIdeal,setShowIdeal]=useState(false);

 const endpoint='/interview-prep';
 const loadPrep=async()=>{
  setBusy(true);
  try{
   const [q,a,s,c]=await Promise.all([
    api(`${endpoint}/questions`),
    api(`${endpoint}/answers`),
    api(`${endpoint}/sessions`),
    api(`${endpoint}/companies`)
   ]);
   setQuestions(Array.isArray(q)?q:[]);
   setAnswers(Array.isArray(a)?a:[]);
   setSessions(Array.isArray(s)?s:[]);
   setCompanies(Array.isArray(c)?c:[]);
   setMessage('');
  }catch(error){
   setMessage(error.message||'Unable to load interview preparation data.');
  }finally{setBusy(false);}
 };

 useEffect(()=>{loadPrep();},[]);

const topics=useMemo(()=>[...new Set(questions.map(q=>q.topic).filter(Boolean))].sort((a,b)=>a.localeCompare(b)),[questions]);
const roles=useMemo(()=>[...new Set(questions.map(q=>q.role).filter(Boolean))].sort((a,b)=>a.localeCompare(b)),[questions]);
const filteredQuestions=useMemo(()=>questions.filter(q=>{
const searchable=`${q.question} ${q.topic} ${q.role} ${(q.expectedConcepts||[]).join(' ')}`.toLowerCase();
const searchMatch=searchable.includes(filters.search.trim().toLowerCase());
const categoryMatch=filters.category==='All'||q.category===filters.category;
const difficultyMatch=filters.difficulty==='All'||q.difficulty===filters.difficulty;
const roleMatch =
  filters.role === 'All' ||
  q.role === filters.role ||
  q.role === 'General';  const topicMatch=filters.topic==='All'||q.topic===filters.topic;
  return searchMatch&&categoryMatch&&difficultyMatch&&roleMatch&&topicMatch;
 }),[questions,filters]);

 const saveQuestionAnswer=async(e)=>{
  e.preventDefault();
  if(!answerDraft.questionText.trim()||!answerDraft.answer.trim())return;
  setBusy(true);
  try{
   await api(`${endpoint}/answers`,{method:'POST',body:JSON.stringify(answerDraft)});
   setAnswerDraft({questionText:'',role:'',answer:'',notes:''});
   await loadPrep();
   setMessage('Your answer has been saved.');
  }catch(error){setMessage(error.message);}
  finally{setBusy(false);}
 };

 const saveAnswerForQuestion=(q)=>{
  setAnswerDraft({questionText:q.question,role:q.role||sessionForm.role,answer:'',notes:''});
  setTab('My Answers');
 };

 const createQuestion=async(e)=>{
  e.preventDefault();
  if(!questionDraft.question.trim())return;
  setBusy(true);
  try{
   await api(`${endpoint}/questions`,{method:'POST',body:JSON.stringify({
    ...questionDraft,
    expectedConcepts:questionDraft.expectedConcepts.split(',').map(x=>x.trim()).filter(Boolean)
   })});
   setQuestionDraft({question:'',category:'Technical',role:'Frontend Developer',topic:'',difficulty:'Beginner',type:'Conceptual',expectedConcepts:'',explanation:'',sampleAnswer:''});
   setQuestionModal(false);
   await loadPrep();
   setMessage('Your question has been added to your private question bank.');
  }catch(error){setMessage(error.message);}
  finally{setBusy(false);}
 };

 const startSession=async(e)=>{
  e.preventDefault();
  setBusy(true);setEvaluation(null);setAnswerText('');setQuestionIndex(0);
  try{
   const session=await api(`${endpoint}/sessions`,{method:'POST',body:JSON.stringify(sessionForm)});
   setActiveSession(session);
   setTab('Mock Interview');
   setMessage('Your mock interview is ready. Answer the first question.');
   await loadPrep();
  }catch(error){setMessage(error.message);}
  finally{setBusy(false);}
 };

 const submitMockAnswer=async(e)=>{
  e.preventDefault();
  if(!activeSession||!answerText.trim())return;
  setBusy(true);setEvaluation(null);
  try{
   const result=await api(`${endpoint}/sessions/${activeSession._id}/answer`,{
    method:'POST',
    body:JSON.stringify({questionIndex,answer:answerText})
   });
   setActiveSession(result.session);
   setEvaluation(result.evaluation);
   setMessage('Answer evaluated. Review the feedback before continuing.');
  }catch(error){setMessage(error.message);}
  finally{setBusy(false);}
 };

 const continueSession=()=>{
  if(!activeSession)return;
  if(questionIndex+1<activeSession.questions.length){
   setQuestionIndex(i=>i+1);
   setAnswerText('');
   setEvaluation(null);
   setShowIdeal(false);
  }else{
   completeSession();
  }
 };

 const completeSession=async()=>{
  if(!activeSession)return;
  setBusy(true);
  try{
   const completed=await api(`${endpoint}/sessions/${activeSession._id}/complete`,{method:'POST'});
   setActiveSession(completed);
   setTab('Performance');
   await loadPrep();
   setMessage('Mock interview completed. Your results have been saved.');
  }catch(error){setMessage(error.message);}
  finally{setBusy(false);}
 };

 const openSession=async(id)=>{
  setBusy(true);
  try{
   const session=await api(`${endpoint}/sessions/${id}`);
   setActiveSession(session);
   const next=session.questions.findIndex(q=>!q.answer);
   setQuestionIndex(next>=0?next:Math.max(0,session.questions.length-1));
   setAnswerText('');
   setEvaluation(null);
   setTab('Mock Interview');
  }catch(error){setMessage(error.message);}
  finally{setBusy(false);}
 };

 const saveCompany=async(e)=>{
  e.preventDefault();
  if(!companyDraft.company.trim())return;
  setBusy(true);
  try{
   await api(`${endpoint}/companies`,{method:'POST',body:JSON.stringify(companyDraft)});
   setCompanyDraft({company:'',role:'',website:'',researchNotes:''});
   await loadPrep();
   setMessage('Company preparation saved.');
  }catch(error){setMessage(error.message);}
  finally{setBusy(false);}
 };

 const deleteAnswer=async(id)=>{
  if(!window.confirm('Delete this saved answer?'))return;
  try{
   await api(`${endpoint}/answers/${id}`,{method:'DELETE'});
   await loadPrep();
  }catch(error){setMessage(error.message);}
 };

 const deleteCompany=async(id)=>{
  if(!window.confirm('Delete this company preparation record?'))return;
  try{
   await api(`${endpoint}/companies/${id}`,{method:'DELETE'});
   await loadPrep();
  }catch(error){setMessage(error.message);}
 };

 const completedSessions=sessions.filter(s=>s.status==='Completed');
 const averageScore=completedSessions.length
  ?Math.round(completedSessions.reduce((sum,s)=>sum+(s.overallScore||0),0)/completedSessions.length):0;
 const currentQuestion=activeSession?.questions?.[questionIndex];
 const evaluatedCount=activeSession?.questions?.filter(q=>q.answer).length||0;

 const tabs=[
  ['Overview','Overview'],
  ['Question Bank','Question Bank'],
  ['My Answers','My Answers'],
  ['Mock Interview','Mock Interview'],
  ['Company Prep','Company Prep'],
  ['Performance','Performance']
 ];

 const heading=(
  <PageHeading
   eyebrow="BE READY FOR THE NEXT ROUND"
   title="Interview preparation"
   description="Build confidence with role-based practice, mock interviews and company research."
  />
 );

 const metric=(label,value,caption,Icon)=>(
  <div className="panel" style={{padding:18,minWidth:0}}>
   <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:10}}>
    <span className="muted" style={{fontSize:13}}>{label}</span><Icon size={19} color="#108f83"/>
   </div>
   <div style={{fontSize:27,fontWeight:800,marginTop:10,color:'#17343a'}}>{value}</div>
   <small className="muted">{caption}</small>
  </div>
 );

 const empty=(title,description)=>(
  <div className="panel" style={{padding:28,textAlign:'center'}}>
   <MessageSquareText size={28} color="#108f83"/>
   <h3>{title}</h3><p className="muted">{description}</p>
  </div>
 );

 return <>
  {heading}
  <div style={{display:'flex',gap:8,flexWrap:'wrap',margin:'18px 0 22px',borderBottom:'1px solid #e5ecee',paddingBottom:12}}>
   {tabs.map(([label])=><button key={label} className={tab===label?'primary small':'outline small'} onClick={()=>setTab(label)}>{label}</button>)}
   <button className="outline small" onClick={loadPrep} disabled={busy}><RefreshCw size={14}/> Refresh</button>
  </div>

  {message&&<div className="alert" style={{marginBottom:16}}>{message}<button onClick={()=>setMessage('')}>Dismiss</button></div>}
  {busy&&<div className="loading-line">Working on your interview preparation…</div>}

  {tab==='Overview'&&<>
   <div className="stat-grid">
    {metric('Question bank',questions.length,'Available practice questions',BookOpen)}
    {metric('Saved answers',answers.length,'Your prepared responses',FileText)}
    {metric('Mock interviews',sessions.length,'Practice sessions created',MessageSquareText)}
    {metric('Average score',`${averageScore}%`,'Across completed sessions',Target)}
   </div>
   <div className="dashboard-grid" style={{marginTop:20}}>
    <div className="panel" style={{padding:22}}>
     <div className="panel-head"><div><h3>Start preparing</h3><p>Choose how you want to practise today.</p></div></div>
     <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(190px,1fr))',gap:12}}>
      <button className="quick-card" onClick={()=>setTab('Question Bank')} style={{textAlign:'left',cursor:'pointer'}}>
       <BookOpen size={22}/><h3>Explore question bank</h3><p>Browse questions by role, topic and difficulty.</p>
      </button>
      <button className="quick-card" onClick={()=>setTab('Mock Interview')} style={{textAlign:'left',cursor:'pointer'}}>
       <Play size={22}/><h3>Mock interview</h3><p>Practise with generated questions and feedback.</p>
      </button>
      <button className="quick-card" onClick={()=>setTab('My Answers')} style={{textAlign:'left',cursor:'pointer'}}>
       <FileText size={22}/><h3>Build your answers</h3><p>Save and improve answers before interview day.</p>
      </button>
     </div>
    </div>
    <div className="panel" style={{padding:22}}>
     <div className="panel-head"><div><h3>Recent mock interviews</h3><p>Your latest practice sessions.</p></div></div>
     {sessions.slice(0,4).length?sessions.slice(0,4).map(s=>
      <div key={s._id} className="upcoming" style={{cursor:'pointer'}} onClick={()=>openSession(s._id)}>
       <div className="date-icon"><MessageSquareText size={17}/></div>
       <div style={{flex:1}}><b>{s.role}</b><small>{s.category} · {s.status}</small></div>
       <span className="pill">{s.overallScore!=null?`${s.overallScore}%`:'In progress'}</span>
      </div>
     ):<p className="muted">No mock interviews yet. Start your first session.</p>}
    </div>
   </div>
   <div className="panel" style={{padding:22,marginTop:20}}>
    <div className="panel-head"><div><h3>Upcoming interviews</h3><p>Your existing interview calendar remains available here.</p></div><button className="primary small" onClick={add}><Plus size={15}/> Add interview</button></div>
    {items.length?items.map(x=><div className="upcoming" key={x._id}>
     <div className="date-icon"><Clock3 size={17}/></div>
     <div style={{flex:1}}><b>{x.role} · {x.company}</b><small>{x.scheduledAt?new Date(x.scheduledAt).toLocaleString():'Date not set'} · {x.round}</small></div>
     <button className="text-button danger-text" onClick={()=>remove(x._id)}>Delete</button>
    </div>):<p className="muted">No interview records yet.</p>}
   </div>
  </>}

  {tab==='Question Bank'&&<>
   <div className="panel" style={{padding:20,marginBottom:16}}>
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:12,flexWrap:'wrap'}}>
     <div><h3>Interview question library</h3><p className="muted">Browse built-in questions and add your own. Search across topics, roles and concepts.</p></div>
     <button className="primary small" onClick={()=>setQuestionModal(true)}><Plus size={15}/> Add question</button>
    </div>
    <div className="stat-grid" style={{marginTop:16}}>
     {metric('Total questions',questions.length,'Built-in + personal',BookOpen)}
     {metric('Topics',topics.length,'Technical and soft skills',Target)}
     {metric('Your questions',questions.filter(q=>q.source==='User').length,'Privately added',FileText)}
    </div>
    <div className="profile-grid" style={{marginTop:16}}>
     <label className="profile-field">Search questions<input value={filters.search} onChange={e=>setFilters({...filters,search:e.target.value})} placeholder="Try HTML, closures, accessibility…"/></label>
     <label className="profile-field">Category<select value={filters.category} onChange={e=>setFilters({...filters,category:e.target.value})}><option value="All">All categories</option>{['HR','Technical','Coding','Behavioural','Managerial','Company'].map(x=><option key={x}>{x}</option>)}</select></label>
     <label className="profile-field">Topic<select value={filters.topic} onChange={e=>setFilters({...filters,topic:e.target.value})}><option value="All">All topics</option>{topics.map(x=><option key={x}>{x}</option>)}</select></label>
     <label className="profile-field">Difficulty<select value={filters.difficulty} onChange={e=>setFilters({...filters,difficulty:e.target.value})}><option value="All">All levels</option>{['Beginner','Intermediate','Advanced'].map(x=><option key={x}>{x}</option>)}</select></label>
     <label className="profile-field">Role<select value={filters.role} onChange={e=>setFilters({...filters,role:e.target.value})}><option value="All">All roles</option>{roles.map(x=><option key={x}>{x}</option>)}</select></label>
    </div>
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:12,flexWrap:'wrap',marginTop:12}}>
     <small className="muted">Showing {filteredQuestions.length} of {questions.length} questions</small>
     <button className="text-button" onClick={()=>setFilters({category:'All',difficulty:'All',search:'',role:'All',topic:'All'})}>Clear filters</button>
    </div>
   </div>
   {filteredQuestions.length?filteredQuestions.map(q=><div className="panel" key={q._id} style={{padding:20,marginBottom:12}}>
    <div style={{display:'flex',justifyContent:'space-between',gap:12,flexWrap:'wrap',alignItems:'center'}}>
     <div style={{display:'flex',gap:7,flexWrap:'wrap'}}><span className="pill">{q.category}</span><span className="pill">{q.difficulty}</span><span className="pill">{q.type||'Conceptual'}</span></div>
     <small className="muted">{q.source==='Built-in'?'Growvia question':'Your question'}</small>
    </div>
    <h3 style={{margin:'14px 0 8px'}}>{q.question}</h3>
    <p className="muted" style={{marginTop:0}}>{q.topic||'General'} · {q.role||'All roles'}</p>
    {q.expectedConcepts?.length>0&&<p className="muted"><b>Key concepts:</b> {q.expectedConcepts.join(' · ')}</p>}
    <div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:12}}>
     <button className="outline small" onClick={()=>setExpandedQuestion(expandedQuestion===q._id?null:q._id)}>{expandedQuestion===q._id?'Hide guidance':'View explanation & sample answer'} <ChevronDown size={14}/></button>
     <button className="primary small" onClick={()=>saveAnswerForQuestion(q)}><Save size={14}/> Practise this question</button>
    </div>
    {expandedQuestion===q._id&&<div style={{background:'#f5faf9',border:'1px solid #dceeea',borderRadius:12,padding:16,marginTop:14}}>
     {q.explanation&&<><b>What the interviewer is looking for</b><p style={{whiteSpace:'pre-wrap'}}>{q.explanation}</p></>}
     {q.sampleAnswer&&<><b>Sample answer / guidance</b><p style={{whiteSpace:'pre-wrap'}}>{q.sampleAnswer}</p></>}
     {!q.explanation&&!q.sampleAnswer&&<p className="muted">No sample guidance has been added for this personal question yet.</p>}
    </div>}
   </div>):empty('No matching questions','Clear one or more filters, or try a broader search.')}
  </>}


  {tab==='My Answers'&&<>
   <div className="panel" style={{padding:22,marginBottom:18}}>
    <h3>Answer builder</h3><p className="muted">Write your own response and keep notes for revision.</p>
    <form className="form-stack" onSubmit={saveQuestionAnswer}>
     <label>Interview question<input required value={answerDraft.questionText} onChange={e=>setAnswerDraft({...answerDraft,questionText:e.target.value})} placeholder="Tell me about a project you built."/></label>
     <label>Target role<input value={answerDraft.role} onChange={e=>setAnswerDraft({...answerDraft,role:e.target.value})} placeholder="Frontend Developer"/></label>
     <label>Your answer<textarea required rows={5} value={answerDraft.answer} onChange={e=>setAnswerDraft({...answerDraft,answer:e.target.value})} placeholder="Write your answer in your own words…"/></label>
     <label>Revision notes<textarea rows={2} value={answerDraft.notes} onChange={e=>setAnswerDraft({...answerDraft,notes:e.target.value})} placeholder="Key points to remember…"/></label>
     <button className="primary" disabled={busy}><Save size={15}/> Save answer</button>
    </form>
   </div>
   <h3>Saved answers ({answers.length})</h3>
   {answers.length?answers.map(a=><div className="panel" key={a._id} style={{padding:18,marginTop:12}}>
    <div style={{display:'flex',justifyContent:'space-between',gap:12}}><span className="pill">{a.status}</span><button className="text-button danger-text" onClick={()=>deleteAnswer(a._id)}>Delete</button></div>
    <h3>{a.questionText}</h3><p className="muted">{a.role||'General role'}</p>
    <p style={{whiteSpace:'pre-wrap'}}>{a.answer}</p>
    {a.notes&&<p className="note">Revision notes: {a.notes}</p>}
   </div>):empty('No saved answers yet','Use the answer builder to prepare your first response.')}
  </>}

  {tab==='Mock Interview'&&<>
   {!activeSession||activeSession.status==='Completed'?<div className="panel" style={{padding:22}}>
    <h3>Start a mock interview</h3><p className="muted">Questions are selected from the built-in question library based on your selected interview type and difficulty.</p>
    <form className="form-stack" onSubmit={startSession}>
     <label>Target role<input required value={sessionForm.role} onChange={e=>setSessionForm({...sessionForm,role:e.target.value})} placeholder="Frontend Developer"/></label>
     <div className="form-row">
      <label>Interview type<select value={sessionForm.category} onChange={e=>setSessionForm({...sessionForm,category:e.target.value})}>{['Mixed','HR','Technical','Coding','Behavioural'].map(x=><option key={x}>{x}</option>)}</select></label>
      <label>Difficulty<select value={sessionForm.difficulty} onChange={e=>setSessionForm({...sessionForm,difficulty:e.target.value})}>{['Beginner','Intermediate','Advanced'].map(x=><option key={x}>{x}</option>)}</select></label>
     </div>
     <label>Number of questions<select value={sessionForm.questionCount} onChange={e=>setSessionForm({...sessionForm,questionCount:Number(e.target.value)})}>{[3,5,7,10].map(x=><option value={x} key={x}>{x} questions</option>)}</select></label>
     <button className="primary" disabled={busy}><Play size={15}/> Generate mock interview</button>
    </form>
   </div>:<>
    <div className="panel" style={{padding:22}}>
     <div style={{display:'flex',justifyContent:'space-between',gap:12,flexWrap:'wrap'}}><div><span className="eyebrow">LIVE PRACTICE SESSION</span><h2>{activeSession.role}</h2><p className="muted">{activeSession.category} · {activeSession.difficulty}</p></div><span className="pill">Question {questionIndex+1} of {activeSession.questions.length}</span></div>
     <div className="profile-progress-track"><i style={{width:`${((questionIndex+1)/activeSession.questions.length)*100}%`}}/></div>
     <h3 style={{marginTop:22}}> {currentQuestion?.question}</h3>
     <p className="muted">{currentQuestion?.topic}</p>
     {!evaluation?<form className="form-stack" onSubmit={submitMockAnswer}>
      <label>Your answer<textarea required rows={7} value={answerText} onChange={e=>setAnswerText(e.target.value)} placeholder="Explain your answer clearly. Include examples where useful…"/></label>
      <button className="primary" disabled={busy||!answerText.trim()}><Send size={15}/> Submit answer for feedback</button>
     </form>:<>
      <div className="stat-grid" style={{gridTemplateColumns:'repeat(3,minmax(0,1fr))',marginTop:18}}>
       {metric('Overall',`${evaluation.score}%`,'Answer score',Target)}
       {metric('Accuracy',`${evaluation.accuracy}%`,'Technical correctness',CheckCircle2)}
       {metric('Clarity',`${evaluation.clarity}%`,'Communication',MessageSquareText)}
      </div>
      <div className="panel" style={{padding:18,marginTop:16}}>
       <h3>Interviewer feedback</h3><p>{evaluation.feedback}</p>
       <div className="profile-grid">
        <div><b>What you did well</b><ul>{evaluation.strengths?.map((x,i)=><li key={i}>{x}</li>)}</ul></div>
        <div><b>Areas to improve</b><ul>{evaluation.improvements?.map((x,i)=><li key={i}>{x}</li>)}</ul></div>
       </div>
       {evaluation.followUpQuestions?.length>0&&<><b>Possible follow-up questions</b><ul>{evaluation.followUpQuestions.map((x,i)=><li key={i}>{x}</li>)}</ul></>}
       <button className="outline small" onClick={()=>setShowIdeal(v=>!v)}>{showIdeal?'Hide':'Show'} example answer</button>
       {showIdeal&&<p style={{whiteSpace:'pre-wrap',marginTop:12}}>{evaluation.idealAnswer}</p>}
      </div>
      <button className="primary" style={{marginTop:16}} onClick={continueSession} disabled={busy}>{questionIndex+1<activeSession.questions.length?'Continue to next question':'Complete interview'} <ChevronRight size={15}/></button>
     </>}
    </div>
   </>}
  </>}

  {tab==='Company Prep'&&<>
   <div className="panel" style={{padding:22,marginBottom:18}}>
    <h3>Company preparation workspace</h3><p className="muted">Keep research, interview rounds and your own experience notes together.</p>
    <form className="form-stack" onSubmit={saveCompany}>
     <div className="form-row">
      <label>Company name<input required value={companyDraft.company} onChange={e=>setCompanyDraft({...companyDraft,company:e.target.value})} placeholder="Company name"/></label>
      <label>Target role<input value={companyDraft.role} onChange={e=>setCompanyDraft({...companyDraft,role:e.target.value})} placeholder="Software Developer"/></label>
     </div>
     <label>Company website<input value={companyDraft.website} onChange={e=>setCompanyDraft({...companyDraft,website:e.target.value})} placeholder="https://…"/></label>
     <label>Research and preparation notes<textarea rows={4} value={companyDraft.researchNotes} onChange={e=>setCompanyDraft({...companyDraft,researchNotes:e.target.value})} placeholder="Company background, products, interview process, topics to revise…"/></label>
     <button className="primary" disabled={busy}><Save size={15}/> Save company prep</button>
    </form>
   </div>
   {companies.length?companies.map(c=><div className="panel" key={c._id} style={{padding:18,marginBottom:12}}>
    <div style={{display:'flex',justifyContent:'space-between',gap:12}}><div><h3>{c.company}</h3><p className="muted">{c.role}</p></div><button className="text-button danger-text" onClick={()=>deleteCompany(c._id)}>Delete</button></div>
    {c.website&&<a href={c.website} target="_blank" rel="noreferrer">{c.website}</a>}
    <p style={{whiteSpace:'pre-wrap'}}>{c.researchNotes}</p>
   </div>):empty('No company notes yet','Add a company to start building your interview research workspace.')}
  </>}

  {tab==='Performance'&&<>
   <div className="stat-grid">
    {metric('Completed sessions',completedSessions.length,'Finished mock interviews',CheckCircle2)}
    {metric('Average score',`${averageScore}%`,'Across completed sessions',Target)}
    {metric('Answers prepared',answers.length,'Saved personal answers',FileText)}
    {metric('Questions practised',sessions.reduce((n,s)=>n+(s.questions||[]).filter(q=>q.answer).length,0),'Submitted mock answers',BookOpen)}
   </div>
   <div className="panel" style={{padding:22,marginTop:18}}>
    <h3>Mock interview history</h3>
    {sessions.length?sessions.map(s=><div className="upcoming" key={s._id}>
     <div className="date-icon"><Star size={17}/></div>
     <div style={{flex:1}}><b>{s.role}</b><small>{s.category} · {new Date(s.createdAt).toLocaleDateString()} · {s.status}</small></div>
     <span className="pill">{s.overallScore!=null?`${s.overallScore}%`:'In progress'}</span>
     <button className="outline small" onClick={()=>openSession(s._id)}>View</button>
    </div>):<p className="muted">Complete a mock interview to see your performance history.</p>}
   </div>
  </>}
  {questionModal&&<div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setQuestionModal(false)}>
   <div className="modal" style={{maxWidth:760}}>
    <div className="modal-head"><div><h2>Add a question</h2><p className="muted">Save a question to your private practice library.</p></div><button className="icon-btn" type="button" onClick={()=>setQuestionModal(false)}><X size={19}/></button></div>
    <form className="form-stack" onSubmit={createQuestion}>
     <label>Question<textarea required rows={3} value={questionDraft.question} onChange={e=>setQuestionDraft({...questionDraft,question:e.target.value})} placeholder="Enter the full interview question"/></label>
     <div className="form-row">
      <label>Category<select value={questionDraft.category} onChange={e=>setQuestionDraft({...questionDraft,category:e.target.value})}>{['HR','Technical','Coding','Behavioural','Managerial','Company'].map(x=><option key={x}>{x}</option>)}</select></label>
      <label>Difficulty<select value={questionDraft.difficulty} onChange={e=>setQuestionDraft({...questionDraft,difficulty:e.target.value})}>{['Beginner','Intermediate','Advanced'].map(x=><option key={x}>{x}</option>)}</select></label>
     </div>
     <div className="form-row">
      <label>Role<input value={questionDraft.role} onChange={e=>setQuestionDraft({...questionDraft,role:e.target.value})} placeholder="Frontend Developer"/></label>
      <label>Topic<input value={questionDraft.topic} onChange={e=>setQuestionDraft({...questionDraft,topic:e.target.value})} placeholder="HTML, React, SQL…"/></label>
     </div>
     <label>Question type<select value={questionDraft.type} onChange={e=>setQuestionDraft({...questionDraft,type:e.target.value})}>{['Conceptual','Practical','Scenario','Coding'].map(x=><option key={x}>{x}</option>)}</select></label>
     <label>Expected concepts (comma separated)<input value={questionDraft.expectedConcepts} onChange={e=>setQuestionDraft({...questionDraft,expectedConcepts:e.target.value})} placeholder="Semantic elements, accessibility"/></label>
     <label>Explanation<textarea rows={2} value={questionDraft.explanation} onChange={e=>setQuestionDraft({...questionDraft,explanation:e.target.value})} placeholder="What should a good answer cover?"/></label>
     <label>Sample answer / guidance<textarea rows={4} value={questionDraft.sampleAnswer} onChange={e=>setQuestionDraft({...questionDraft,sampleAnswer:e.target.value})} placeholder="Add a concise sample answer or answer framework…"/></label>
     <div style={{display:'flex',justifyContent:'flex-end',gap:8}}><button type="button" className="outline" onClick={()=>setQuestionModal(false)}>Cancel</button><button className="primary" disabled={busy||!questionDraft.question.trim()}><Save size={15}/> Save question</button></div>
    </form>
   </div>
  </div>}
 </>;
}

function ResumeIQ({
  file,
  setFile,
  result,
  submit,
  targetRole,
  setTargetRole,
  analyzing
}) {
  const analysis = result?.roleAnalysis || {};

  const matchedSkills = analysis.matchedRequiredSkills || [];
  const missingSkills = analysis.missingRequiredSkills || [];
  const preferredSkills = analysis.matchedPreferredSkills || [];
  const missingPreferred = analysis.missingPreferredSkills || [];

  const sectionsFound = result?.sectionsFound || [];
  const missingSections = result?.missingSections || [];
  const recommendations = result?.recommendations || [];

  const coverage = analysis.requiredSkillCoverage ?? 0;

  return (
    <div className="resume-workspace">

      {/* PAGE HEADER */}
      <div className="resume-page-heading">
        <div>
          <span className="eyebrow">RESUME INTELLIGENCE</span>
          <h1>ResumeIQ</h1>
          <p>
            Understand your resume, discover skill gaps and prepare
            for your next career opportunity.
          </p>
        </div>

        <div className="resume-header-tag">
          <FileText size={17}/>
          <span>Resume Analyzer</span>
        </div>
      </div>

      {/* UPLOAD AND ROLE CONFIGURATION */}
      <form className="resume-config-card" onSubmit={submit}>

        <div className="resume-config-title">
          <div className="resume-config-icon">
            <Upload size={21}/>
          </div>

          <div>
            <h3>Start a new analysis</h3>
            <p>Upload your resume and choose the role you are targeting.</p>
          </div>
        </div>

        <div className="resume-config-fields">

          <label className="resume-role-field">
            <span>Target job role</span>

            <select
              value={targetRole}
              onChange={e => setTargetRole(e.target.value)}
              required
            >
              <option value="">Select a target role</option>

              {resumeRoles.map(role => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </label>

          <label className="resume-file-field">
            <input
              type="file"
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={e => setFile(e.target.files?.[0] || null)}
            />

            <FileText size={21}/>

            <span className="resume-file-details">
              <b>{file?.name || 'Choose your resume'}</b>
              <small>
                {file
                  ? 'File selected successfully'
                  : 'PDF or DOCX · Maximum 5 MB'}
              </small>
            </span>

            <span className="resume-browse">Browse</span>
          </label>

          <button
            className="primary resume-analyze-btn"
            disabled={!file || !targetRole || analyzing}
          >
            {analyzing ? 'Analyzing...' : 'Analyze resume'}
            {!analyzing && <ChevronRight size={17}/>}
          </button>

        </div>
      </form>

      {/* EMPTY STATE */}
      {!result ? (

        <div className="resume-empty-state">
          <div className="resume-empty-icon">
            <Brain size={30}/>
          </div>

          <h3>Your resume insights will appear here</h3>

          <p>
            Select your target role, upload your resume and start
            your first analysis.
          </p>
        </div>

      ) : (

        <>

          {/* REPORT HEADER */}
          <div className="resume-report-heading">
            <div>
              <span className="eyebrow">ANALYSIS RESULTS</span>
              <h2>{result.targetRole || targetRole}</h2>
              <p>{result.fileName}</p>
            </div>

            <div className="resume-report-meta">
              <span>{result.wordCount || 0} words</span>
              <span>
                {result.contentMetrics?.bulletPointCount || 0} bullet points
              </span>
            </div>
          </div>

          {/* SUMMARY METRICS */}
          <div className="resume-metrics-grid">

            <div className="resume-metric-card coverage-card">
              <span>Required skill coverage</span>
              <strong>{coverage}%</strong>
              <small>
                {matchedSkills.length} of {analysis.requiredSkills?.length || 0}
                {' '}required skills detected
              </small>
            </div>

            <div className="resume-metric-card">
              <span>Matched skills</span>
              <strong>{matchedSkills.length}</strong>
              <small>Required skills found</small>
            </div>

            <div className="resume-metric-card">
              <span>Missing skills</span>
              <strong>{missingSkills.length}</strong>
              <small>Skills to review</small>
            </div>

            <div className="resume-metric-card">
              <span>Resume sections</span>
              <strong>{sectionsFound.length}</strong>
              <small>Tracked sections detected</small>
            </div>

          </div>

          {/* SKILL ANALYSIS */}
          <section className="resume-section-card">

            <div className="resume-section-heading">
              <div>
                <span className="eyebrow">SKILL ASSESSMENT</span>
                <h3>Skills and role alignment</h3>
                <p>Compare the skills in your resume with the selected role.</p>
              </div>
            </div>

            <div className="resume-skill-columns">

              <div className="resume-skill-group">
                <div className="resume-group-heading">
                  <span className="status-dot matched-dot"/>
                  <b>Matched required skills</b>
                  <span>{matchedSkills.length}</span>
                </div>

                <div className="resume-skill-list">
                  {matchedSkills.length ? matchedSkills.map(skill => (
                    <span className="resume-skill matched" key={skill}>
                      <Check size={13}/> {skill}
                    </span>
                  )) : <p>No required skills detected.</p>}
                </div>
              </div>

              <div className="resume-skill-group">
                <div className="resume-group-heading">
                  <span className="status-dot missing-dot"/>
                  <b>Missing required skills</b>
                  <span>{missingSkills.length}</span>
                </div>

                <div className="resume-skill-list">
                  {missingSkills.length ? missingSkills.map(skill => (
                    <span className="resume-skill missing" key={skill}>
                      {skill}
                    </span>
                  )) : <p>No missing required skills detected.</p>}
                </div>
              </div>

            </div>

            <div className="resume-preferred-skills">
              <h4>Preferred skills</h4>

              <div className="resume-skill-list">
                {preferredSkills.map(skill => (
                  <span className="resume-skill matched" key={skill}>
                    <Check size={13}/> {skill}
                  </span>
                ))}

                {missingPreferred.map(skill => (
                  <span className="resume-skill neutral" key={skill}>
                    {skill}
                  </span>
                ))}

                {!preferredSkills.length && !missingPreferred.length && (
                  <p>No preferred skill information available.</p>
                )}
              </div>
            </div>

          </section>

          {/* DETAILED INSIGHTS */}
          <div className="resume-detail-grid">

            <section className="resume-section-card">
              <span className="eyebrow">RESUME STRUCTURE</span>
              <h3>Sections detected</h3>

              <div className="resume-detail-list">
                {sectionsFound.map(section => (
                  <div className="resume-detail-item" key={section}>
                    <CheckCircle2 size={17}/>
                    <span>{section}</span>
                  </div>
                ))}
              </div>

              <h4>Sections to review</h4>

              <div className="resume-detail-list">
                {missingSections.length ? missingSections.map(section => (
                  <div className="resume-detail-item missing-item" key={section}>
                    <AlertCircle size={17}/>
                    <span>{section}</span>
                  </div>
                )) : <p>All tracked sections were detected.</p>}
              </div>
            </section>

            <section className="resume-section-card">
              <span className="eyebrow">PROFILE CHECK</span>
              <h3>Contact information</h3>

              <div className="resume-contact-grid">
                {Object.entries(result.contact || {}).map(([key, found]) => (
                  <div className="resume-contact-item" key={key}>
                    {found
                      ? <CheckCircle2 size={16}/>
                      : <AlertCircle size={16}/>}
                    <span>
                      {key.charAt(0).toUpperCase() + key.slice(1)}
                    </span>
                  </div>
                ))}
              </div>
            </section>

          </div>

          {/* SKILL EVIDENCE */}
          <section className="resume-section-card">
            <span className="eyebrow">CONTEXTUAL ANALYSIS</span>
            <h3>Where your skills appear</h3>

            {analysis.skillEvidence?.length ? (
              <div className="resume-evidence-grid">
                {analysis.skillEvidence.map(item => (
                  <div className="resume-evidence-card" key={item.skill}>
                    <b>{item.skill}</b>
                    <span>{item.evidenceLevel}</span>

                    <div className="resume-skill-list">
                      {item.foundInProjects && (
                        <span className="resume-skill neutral">Projects</span>
                      )}
                      {item.foundInExperience && (
                        <span className="resume-skill neutral">Experience</span>
                      )}
                      {!item.foundInProjects && !item.foundInExperience && (
                        <span className="resume-skill neutral">General mention</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p>No skill evidence was detected.</p>
            )}
          </section>

          {/* RECOMMENDATIONS */}
          <section className="resume-section-card">
            <span className="eyebrow">NEXT STEPS</span>
            <h3>Improvement recommendations</h3>
            <p className="resume-section-description">
              Practical areas to review before applying for this role.
            </p>

            {recommendations.length ? (
              <div className="resume-recommendation-list">
                {recommendations.map((item, index) => (
                  <div className="resume-recommendation" key={index}>
                    <div className="resume-recommendation-number">
                      {String(index + 1).padStart(2, '0')}
                    </div>

                    <div>
                      <div className="resume-recommendation-title">
                        <b>{item.category}</b>
                        <span>{item.priority} priority</span>
                      </div>
                      <p>{item.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p>No recommendations were generated by the current checks.</p>
            )}
          </section>

          {/* DISCLAIMER */}
          <div className="resume-disclaimer">
            <AlertCircle size={17}/>
            <p>
              This report uses explainable, rule-based checks. It is not
              an official ATS score and does not guarantee interview
              shortlisting or job selection.
            </p>
          </div>

        </>
      )}

    </div>
  );
}


function Roadmap({items,add,update,remove}) {
  const [filter,setFilter] = useState('All');

  const total = items.length;
  const completed = items.filter(x => x.status === 'Completed').length;
  const inProgress = items.filter(x => x.status === 'In progress').length;
  const pending = items.filter(x => x.status === 'Not started').length;

  const progress = total
    ? Math.round((completed / total) * 100)
    : 0;

  const today = new Date();
  today.setHours(0,0,0,0);

  const filteredItems = items.filter(item =>
    filter === 'All' || item.status === filter
  );

  function getDeadline(item) {
    if (!item.dueDate || item.status === 'Completed') return null;

    const date = new Date(item.dueDate);
    date.setHours(0,0,0,0);

    const difference = Math.ceil(
      (date - today) / (1000 * 60 * 60 * 24)
    );

    if (difference < 0) {
      return {
        label: `${Math.abs(difference)} days overdue`,
        type: 'overdue'
      };
    }

    if (difference === 0) {
      return {label:'Due today',type:'today'};
    }

    if (difference <= 7) {
      return {
        label: `${difference} days left`,
        type: 'upcoming'
      };
    }

    return {
      label: `Due ${date.toLocaleDateString()}`,
      type: 'normal'
    };
  }

  return (
    <>
      <PageHeading
        eyebrow="PLAN YOUR NEXT CHAPTER"
        title="Career roadmap"
        description="Turn your career goals into milestones and track your progress."
        action={add}
        actionLabel="Add milestone"
      />

      {/* PROGRESS OVERVIEW */}
      <div className="roadmap-overview">

        <div className="roadmap-progress-card">
          <div className="roadmap-progress-top">
            <div>
              <span className="eyebrow">OVERALL PROGRESS</span>
              <h2>{progress}%</h2>
              <p>{completed} of {total} milestones completed</p>
            </div>

            <div className="roadmap-progress-icon">
              <Target size={25}/>
            </div>
          </div>

          <div className="roadmap-progress-track">
            <div
              className="roadmap-progress-fill"
              style={{width:`${progress}%`}}
            />
          </div>
        </div>

        <div className="roadmap-stat-card">
          <span>Total milestones</span>
          <strong>{total}</strong>
          <small>All your planned goals</small>
        </div>

        <div className="roadmap-stat-card">
          <span>In progress</span>
          <strong>{inProgress}</strong>
          <small>Currently working on</small>
        </div>

        <div className="roadmap-stat-card">
          <span>Pending</span>
          <strong>{pending}</strong>
          <small>Yet to begin</small>
        </div>

      </div>

      {/* FILTERS */}
      <div className="roadmap-toolbar">
        <div>
          <h3>Your milestones</h3>
          <p>Manage and track your learning journey.</p>
        </div>

        <select
          value={filter}
          onChange={e=>setFilter(e.target.value)}
        >
          <option value="All">All milestones</option>
          <option value="Not started">Not started</option>
          <option value="In progress">In progress</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      {/* MILESTONE LIST */}
      <div className="roadmap-list">

        {filteredItems.map(item => {
          const deadline = getDeadline(item);

          return (
            <div className="roadmap-item" key={item._id}>

              <div className={`roadmap-dot ${
                item.status === 'Completed' ? 'done' : ''
              }`}/>

              <div className="roadmap-content">

                <div className="roadmap-item-info">

                  <span className="eyebrow">
                    {item.category || 'MILESTONE'}
                  </span>

                  <h3>{item.title}</h3>

                  <div className="roadmap-deadline">
                    <Clock3 size={14}/>

                    <span>
                      {item.dueDate
                        ? `Target: ${new Date(item.dueDate).toLocaleDateString()}`
                        : 'No deadline set'}
                    </span>
                  </div>

                  {deadline && (
                    <span className={`roadmap-deadline-tag ${deadline.type}`}>
                      {deadline.label}
                    </span>
                  )}

                </div>

                <div className="roadmap-item-actions">

                  <select
                    value={item.status}
                    onChange={e=>update(item,e.target.value)}
                    aria-label={`Update status for ${item.title}`}
                  >
                    <option>Not started</option>
                    <option>In progress</option>
                    <option>Completed</option>
                  </select>

                  <button
                    className="icon-btn danger"
                    onClick={()=>remove(item._id)}
                    title="Delete milestone"
                  >
                    <Trash2 size={15}/>
                  </button>

                </div>

              </div>
            </div>
          );
        })}

      </div>

      {!filteredItems.length && (
        <Empty
          icon={Map}
          title={total ? 'No milestones in this category' : 'Your roadmap is empty'}
          text={total
            ? 'Try selecting another status filter.'
            : 'Add your first milestone to start planning your career.'}
        />
      )}
    </>
  );
}


function Modal({type,close,jobForm,setJobForm,saveJob,appForm,setAppForm,saveApplication,skillForm,setSkillForm,addSkill,interviewForm,setInterviewForm,addInterview,roadmapForm,setRoadmapForm,addRoadmap}){
 const title={
  job:'Add a job opportunity',
  application:'Add an application',
  skill:'Add a skill',
  interview:'Add interview record',
  roadmap:'Add roadmap milestone'
 }[type];

 const field=(label,value,onChange,placeholder='',kind='text')=>
  <label>{label}<input type={kind} value={value||''} onChange={e=>onChange(e.target.value)} placeholder={placeholder}/></label>;

 return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&close()}>
  <div className="modal">
   <div className="modal-head">
    <h2>{title}</h2>
    <button className="icon-btn" onClick={close}><X size={19}/></button>
   </div>

   {type==='job'&&
    <form className="form-stack" onSubmit={saveJob}>
     {field('Job title',jobForm.title,v=>setJobForm({...jobForm,title:v}),'Junior Developer')}
     {field('Company',jobForm.company,v=>setJobForm({...jobForm,company:v}),'Company name')}
     {field('Location',jobForm.location,v=>setJobForm({...jobForm,location:v}),'Coimbatore / Remote')}
     <div className="form-row">
      <label>Employment type
       <select value={jobForm.employmentType} onChange={e=>setJobForm({...jobForm,employmentType:e.target.value})}>
        <option>Full-time</option><option>Internship</option><option>Part-time</option><option>Contract</option>
       </select>
      </label>
      {field('Experience',jobForm.experience,v=>setJobForm({...jobForm,experience:v}),'Fresher')}
     </div>
     {field('Salary',jobForm.salary,v=>setJobForm({...jobForm,salary:v}),'₹3–4 LPA')}
     {field('Required skills (comma separated)',jobForm.requirements,v=>setJobForm({...jobForm,requirements:v}),'React, JavaScript, SQL')}
     <label>Description<textarea value={jobForm.description} onChange={e=>setJobForm({...jobForm,description:e.target.value})}/></label>
     <button className="primary full">Save job</button>
    </form>
   }

   {type==='application'&&
    <form className="form-stack" onSubmit={saveApplication}>
     {field('Job title',appForm.jobTitle,v=>setAppForm({...appForm,jobTitle:v}))}
     {field('Company',appForm.company,v=>setAppForm({...appForm,company:v}))}
     {field('Location',appForm.location,v=>setAppForm({...appForm,location:v}))}
     <label>Status
      <select value={appForm.status} onChange={e=>setAppForm({...appForm,status:e.target.value})}>
       {statuses.map(s=><option>{s}</option>)}
      </select>
     </label>
     <label>Notes<textarea value={appForm.notes} onChange={e=>setAppForm({...appForm,notes:e.target.value})}/></label>
     <button className="primary full">Save application</button>
    </form>
   }

   {type==='skill'&&
    <form className="form-stack" onSubmit={addSkill}>
     {field('Skill name',skillForm.name,v=>setSkillForm({...skillForm,name:v}),'React')}
     <div className="form-row">
      <label>Current level
       <select value={skillForm.level} onChange={e=>setSkillForm({...skillForm,level:e.target.value})}>
        <option>Beginner</option><option>Intermediate</option><option>Advanced</option>
       </select>
      </label>
      <label>Priority
       <select value={skillForm.priority} onChange={e=>setSkillForm({...skillForm,priority:e.target.value})}>
        <option>Low</option><option>Medium</option><option>High</option>
       </select>
      </label>
     </div>
     {field('Target role',skillForm.targetRole,v=>setSkillForm({...skillForm,targetRole:v}),'Frontend Developer')}
     <label>Status
      <select value={skillForm.status} onChange={e=>setSkillForm({...skillForm,status:e.target.value})}>
       <option>Learning</option><option>Practicing</option><option>Completed</option>
      </select>
     </label>
     <button className="primary full">Add skill</button>
    </form>
   }

   {type==='interview'&&
    <form className="form-stack" onSubmit={addInterview}>
     {field('Company',interviewForm.company,v=>setInterviewForm({...interviewForm,company:v}))}
     {field('Role',interviewForm.role,v=>setInterviewForm({...interviewForm,role:v}))}
     <div className="form-row">
      <label>Round
       <select value={interviewForm.round} onChange={e=>setInterviewForm({...interviewForm,round:e.target.value})}>
        <option>Technical</option><option>HR</option><option>Assessment</option><option>Managerial</option>
       </select>
      </label>
      {field('Scheduled date',interviewForm.scheduledAt,v=>setInterviewForm({...interviewForm,scheduledAt:v}),'','datetime-local')}
     </div>
     <label>Questions (one per line)<textarea value={interviewForm.questions} onChange={e=>setInterviewForm({...interviewForm,questions:e.target.value})}/></label>
     <label>Experience / notes<textarea value={interviewForm.experience} onChange={e=>setInterviewForm({...interviewForm,experience:e.target.value})}/></label>
     <label>Feedback<textarea value={interviewForm.feedback} onChange={e=>setInterviewForm({...interviewForm,feedback:e.target.value})}/></label>
     <button className="primary full">Save interview</button>
    </form>
   }

   {type==='roadmap'&&
    <form className="form-stack" onSubmit={addRoadmap}>
     {field('Milestone',roadmapForm.title,v=>setRoadmapForm({...roadmapForm,title:v}),'Complete React fundamentals')}
     {field('Category',roadmapForm.category,v=>setRoadmapForm({...roadmapForm,category:v}),'Learning')}
     {field('Target date',roadmapForm.dueDate,v=>setRoadmapForm({...roadmapForm,dueDate:v}),'','date')}
     <label>Status
      <select value={roadmapForm.status} onChange={e=>setRoadmapForm({...roadmapForm,status:e.target.value})}>
       <option>Not started</option><option>In progress</option><option>Completed</option>
      </select>
     </label>
     <button className="primary full">Add milestone</button>
    </form>
   }
  </div>
 </div>;
}



export default App;