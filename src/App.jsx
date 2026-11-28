import React, { useState, useEffect } from 'react';
import { 
  BookOpen, Calendar, Award, User, LogOut, CheckCircle, AlertCircle, 
  Search, Lock, ShieldAlert, Settings, Check, Filter, Building, Loader2, 
  Shuffle, Users, Globe, Sparkles, AlertTriangle
} from 'lucide-react';

// 合法的科系與學制組合（僅應外有二技與四技，其餘僅四技）
const VALID_DEPT_PROGRAMS = [
  { deptId: 'FL', dept: '應外系', deptEn: 'Applied Foreign Languages', program: '四技', programEn: '4-Year' },
  { deptId: 'FL', dept: '應外系', deptEn: 'Applied Foreign Languages', program: '二技', programEn: '2-Year' },
  { deptId: 'CS', dept: '資工系', deptEn: 'Computer Science & Info. Eng.', program: '四技', programEn: '4-Year' },
  { deptId: 'EE', dept: '電機系', deptEn: 'Electrical Engineering', program: '四技', programEn: '4-Year' },
  { deptId: 'BA', dept: '企管系', deptEn: 'Business Administration', program: '四技', programEn: '4-Year' }
];

const GEN_DIMENSIONS = [
  { id: 'ALL', zh: '全部向度', en: 'All Dimensions' },
  { id: 'A', zh: 'A 向度：人文素養', en: 'Dim A: Humanities' },
  { id: 'B', zh: 'B 向度：當代文明', en: 'Dim B: Contemporary Civilization' },
  { id: 'C', zh: 'C 向度：美感與人生探索', en: 'Dim C: Aesthetics & Life Exploration' },
  { id: 'D', zh: 'D 向度：社會與歷史文化', en: 'Dim D: Society, History & Culture' },
  { id: 'E', zh: 'E 向度：群己與制度發展', en: 'Dim E: Individual, Society & Institutions' },
  { id: 'F', zh: 'F 向度：自然與生命科學', en: 'Dim F: Natural & Life Sciences' }
];

const UI_TEXT = {
  zh: {
    subtitle: '查課選課一體化 ‧ 登記抽籤制 ‧ 即時課表與學分精算',
    phase1Badge: '第一次加選（登記抽籤制 ‧ 鎖定臺大系統）',
    phase2Badge: '第二次加選（先搶先贏 ‧ 全面開放）',
    tabSearch: '雙系統整合查加選 & 即時課表',
    tabAudit: '距離畢業學分計算',
    catDeptTitle: '1. 用戶科系可選課',
    catDeptDesc: '已自動帶入本系必修，顯示可選修課程',
    catGenTitle: '2. 通識課程（A–F 六大向度）',
    catGenDesc: '依台科大通識六大向度分類篩選',
    catAllTitle: '3. 全校課程',
    catAllDesc: '依科系與臺大系統分類查詢',
    searchPlaceholder: '直接輸入課名、課碼或教師姓名（無需切換系統）...',
    enrolledLabel: '已登記 / 上限',
    overQuota: '超額待抽籤',
    btnRegister: '登記加選（待抽籤）',
    btnAddNow: '直接加選（即時選上）',
    btnLocked: '一階段僅供瀏覽（不可選）',
    statusPending: '已登記（待抽籤）‧ 點擊退選',
    statusConfirmed: '已正式選上（必修/中籤）‧ 點擊退選',
    statusLost: '未中籤（點擊移除）',
    liveScheduleTitle: '個人即時課表（選課同步更新）',
    periodLabel: '第 {n} 節',
    days: ['週一', '週二', '週三', '週四', '週五'],
    demoBtn: 'Demo 示範控制台',
    auditTitle: '距離畢業學分精算儀表板',
    totalProgress: '畢業總學分進度',
    creditsUnit: '學分',
    remainingText: '距離畢業門檻尚缺',
    ntuAuditWarning: '跨校系統學分提示：您目前選修的臺大/師大系統課程共 {n} 學分，部分課程不計入台科大畢業學分，已獨立列出供確認。'
  },
  en: {
    subtitle: 'Unified Search & Enrollment ‧ Lottery System ‧ Live Schedule',
    phase1Badge: 'Phase 1 (Lottery Registration ‧ NTU System Locked)',
    phase2Badge: 'Phase 2 (First-Come ‧ All Courses Open)',
    tabSearch: 'Course Search & Live Schedule',
    tabAudit: 'Graduation Credit Audit',
    catDeptTitle: '1. Department Courses',
    catDeptDesc: 'Required courses auto-imported for your program',
    catGenTitle: '2. General Education (Dim A–F)',
    catGenDesc: 'Filter by NTUST 6 General Education Dimensions',
    catAllTitle: '3. All-School Courses',
    catAllDesc: 'Filter by Department & NTU Triangle System',
    searchPlaceholder: 'Search course title, code, or instructor...',
    enrolledLabel: 'Enrolled / Cap',
    overQuota: 'Over Quota (Lottery)',
    btnRegister: 'Register (Pending Lottery)',
    btnAddNow: 'Add Course Now',
    btnLocked: 'Phase 1 View-Only',
    statusPending: 'Registered (Pending Lottery) · Drop',
    statusConfirmed: 'Enrolled (Required/Won) · Drop',
    statusLost: 'Not Selected in Lottery · Remove',
    liveScheduleTitle: 'Live Timetable (Real-Time Sync)',
    periodLabel: 'P{n}',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    demoBtn: 'Demo Control Panel',
    auditTitle: 'Graduation Credit Audit Dashboard',
    totalProgress: 'Total Graduation Credit Progress',
    creditsUnit: 'Credits',
    remainingText: 'Credits remaining to graduate:',
    ntuAuditWarning: 'Cross-School Credit Notice: You have {n} NTU/NTNU system credits. Some courses do not count toward NTUST graduation requirements.'
  }
};

export default function App() {
  const [lang, setLang] = useState('zh'); // 'zh' | 'en'
  const t = UI_TEXT[lang];

  // 本地帳號庫
  const [registeredUsers, setRegisteredUsers] = useState(() => {
    try {
      const saved = localStorage.getItem('tat_v2_users');
      return saved ? JSON.parse(saved) : [
        { studentId: 'B11317001', password: '123', name: '陳柏翰', dept: '應外系', deptEn: 'Applied Foreign Languages', program: '二技', programEn: '2-Year' },
        { studentId: 'B11317002', password: '123', name: '王應外', dept: '應外系', deptEn: 'Applied Foreign Languages', program: '四技', programEn: '4-Year' },
        { studentId: 'B11315001', password: '123', name: '林資工', dept: '資工系', deptEn: 'Computer Science & Info. Eng.', program: '四技', programEn: '4-Year' }
      ];
    } catch {
      return [];
    }
  });

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('tat_v2_current_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [courses, setCourses] = useState([]);
  const [isLoadingCourses, setIsLoadingCourses] = useState(true);

  // Admin 控制台狀態
  const [systemPhase, setSystemPhase] = useState(1); // 1: 第一次加選(登記抽籤), 2: 第二次加選(即時選上)
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);

  // 依帳號儲存選課清單：格式 { [studentId]: [{ courseId: '...', status: 'confirmed' | 'pending' | 'lost' }] }
  const [enrollmentsMap, setEnrollmentsMap] = useState(() => {
    try {
      const saved = localStorage.getItem('tat_v2_enrollments');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const userEnrollments = currentUser ? (enrollmentsMap[currentUser.studentId] || []) : [];

  const [activeTab, setActiveTab] = useState('courses');
  const [mainCategoryTab, setMainCategoryTab] = useState('DEPT'); // 'DEPT' | 'GEN' | 'ALL_SCHOOL'
  const [selectedDimension, setSelectedDimension] = useState('ALL');
  const [selectedSubDept, setSelectedSubDept] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [notification, setNotification] = useState(null);

  // 登入/註冊表單
  const [loginForm, setLoginForm] = useState({ studentId: '', password: '', name: '' });
  const [isRegistering, setIsRegistering] = useState(false);

  // 載入 courses.json
  useEffect(() => {
    async function fetchCourses() {
      try {
        setIsLoadingCourses(true);
        const res = await fetch('/courses.json');
        if (!res.ok) throw new Error('無法讀取 courses.json');
        const data = await res.json();
        setCourses(data);
      } catch (err) {
        console.error(err);
        showToast('讀取 public/courses.json 失敗，請檢查檔案位置', 'error');
      } finally {
        setIsLoadingCourses(false);
      }
    }
    fetchCourses();
  }, []);

  // 當用戶登入且尚未初始化過必修課時，自動將該系所與學制的「系必修」匯入課表
  useEffect(() => {
    if (!currentUser || courses.length === 0) return;

    setEnrollmentsMap((prev) => {
      if (prev[currentUser.studentId] !== undefined) return prev; // 已經初始化過則不重複覆蓋

      const requiredCourses = courses.filter(
        (c) =>
          c.dept === currentUser.dept &&
          c.type === '系必修' &&
          (c.program === currentUser.program || c.program === 'ALL')
      );

      const initialList = requiredCourses.map((c) => ({
        courseId: c.id,
        status: 'confirmed' // 必修預設直接匯入為已選上
      }));

      return {
        ...prev,
        [currentUser.studentId]: initialList
      };
    });
  }, [currentUser, courses]);

  useEffect(() => {
    localStorage.setItem('tat_v2_users', JSON.stringify(registeredUsers));
  }, [registeredUsers]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('tat_v2_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('tat_v2_current_user');
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('tat_v2_enrollments', JSON.stringify(enrollmentsMap));
  }, [enrollmentsMap]);

  const showToast = (message, type = 'info') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3500);
  };

  // 登入與隨機分配科系/學制註冊
  const handleAuth = (e) => {
    e.preventDefault();
    const id = loginForm.studentId.trim();
    const pwd = loginForm.password.trim();

    if (!id || !pwd) {
      showToast(lang === 'zh' ? '請輸入學號與密碼' : 'Please enter Student ID and Password', 'error');
      return;
    }

    if (isRegistering) {
      if (registeredUsers.some((u) => u.studentId === id)) {
        showToast(lang === 'zh' ? '此學號已註冊，請直接登入' : 'Student ID already exists', 'error');
        return;
      }
      // 從合法組合中隨機分配（僅應外有二技與四技，其餘僅四技）
      const randomCombo = VALID_DEPT_PROGRAMS[Math.floor(Math.random() * VALID_DEPT_PROGRAMS.length)];
      const newUser = {
        studentId: id,
        password: pwd,
        name: loginForm.name.trim() || `測試生_${id.slice(-3)}`,
        dept: randomCombo.dept,
        deptEn: randomCombo.deptEn,
        program: randomCombo.program,
        programEn: randomCombo.programEn
      };
      setRegisteredUsers((prev) => [...prev, newUser]);
      setCurrentUser(newUser);
      setMainCategoryTab('DEPT');
      showToast(
        lang === 'zh'
          ? `註冊成功！隨機分配至【${randomCombo.dept}（${randomCombo.program}）】，已自動帶入本系必修課！`
          : `Registered! Assigned to ${randomCombo.deptEn} (${randomCombo.programEn}). Required courses imported!`,
        'success'
      );
    } else {
      const found = registeredUsers.find((u) => u.studentId === id && u.password === pwd);
      if (!found) {
        showToast(lang === 'zh' ? '帳號或密碼錯誤' : 'Invalid ID or Password', 'error');
        return;
      }
      setCurrentUser(found);
      setMainCategoryTab('DEPT');
      showToast(
        lang === 'zh'
          ? `歡迎回來，${found.name}（${found.dept} ‧ ${found.program}）！`
          : `Welcome back, ${found.name}!`,
        'success'
      );
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    showToast(lang === 'zh' ? '已安全登出' : 'Logged out', 'info');
  };

  // 加選課程（一階段登記抽籤 / 二階段直接選上）
  const handleSelectCourse = (course) => {
    if (systemPhase === 1 && course.isNtuSystem) {
      showToast(
        lang === 'zh'
          ? '【第一次加選限制】臺大/師大系統課程目前僅供瀏覽，第二次加選開放！'
          : 'Phase 1 Restriction: NTU System courses are view-only until Phase 2.',
        'error'
      );
      return;
    }

    if (userEnrollments.some((e) => e.courseId === course.id)) {
      showToast(lang === 'zh' ? '此課程已在您的課表中' : 'Course already in your schedule', 'warning');
      return;
    }

    // 衝堂檢查（排除已落選的課）
    const activeIds = userEnrollments.filter((e) => e.status !== 'lost').map((e) => e.courseId);
    const currentList = courses.filter((c) => activeIds.includes(c.id));
    const conflict = currentList.find((c) => {
      if (c.timeSlot?.day !== course.timeSlot?.day) return false;
      return !(c.timeSlot.end < course.timeSlot.start || c.timeSlot.start > course.timeSlot.end);
    });

    if (conflict) {
      showToast(
        lang === 'zh'
          ? `【衝堂警告】與「${conflict.title}」時間重疊！`
          : `Time Conflict with "${conflict.titleEn || conflict.title}"!`,
        'error'
      );
      return;
    }

    // 第一次加選為「登記制 (pending)」，第二次加選為「直接選上 (confirmed)」
    const newStatus = systemPhase === 1 ? 'pending' : 'confirmed';

    setEnrollmentsMap((prev) => ({
      ...prev,
      [currentUser.studentId]: [...userEnrollments, { courseId: course.id, status: newStatus }]
    }));

    showToast(
      lang === 'zh'
        ? newStatus === 'pending'
          ? `已登記「${course.title}」（列入初選抽籤名單）！`
          : `成功加選「${course.title}」！`
        : newStatus === 'pending'
        ? `Registered "${course.titleEn || course.title}" for lottery!`
        : `Successfully enrolled in "${course.titleEn || course.title}"!`,
      'success'
    );
  };

  const handleDropCourse = (courseId) => {
    setEnrollmentsMap((prev) => ({
      ...prev,
      [currentUser.studentId]: userEnrollments.filter((e) => e.courseId !== courseId)
    }));
    showToast(lang === 'zh' ? '已從課表移除該課程' : 'Course removed from schedule', 'info');
  };

  // Demo 控制台：模擬初選抽籤開獎
  const handleRunLottery = () => {
    if (!currentUser) return;
    const pendingItems = userEnrollments.filter((e) => e.status === 'pending');
    if (pendingItems.length === 0) {
      showToast(lang === 'zh' ? '目前沒有「待抽籤」的登記課程' : 'No pending lottery courses to draw', 'warning');
      return;
    }

    let wonCount = 0;
    let lostCount = 0;

    const updated = userEnrollments.map((item) => {
      if (item.status !== 'pending') return item;
      const isWon = Math.random() >= 0.35; // 65% 中籤率模擬
      if (isWon) wonCount++;
      else lostCount++;
      return { ...item, status: isWon ? 'confirmed' : 'lost' };
    });

    setEnrollmentsMap((prev) => ({
      ...prev,
      [currentUser.studentId]: updated
    }));

    showToast(
      lang === 'zh'
        ? `【初選抽籤開獎完成】中籤 ${wonCount} 門、未中籤 ${lostCount} 門！`
        : `Lottery Completed: ${wonCount} Won, ${lostCount} Not Selected!`,
      'success'
    );
  };

  // 依學制動態計算畢業學分門檻（四技 128 學分 / 二技 72 學分）
  const calculateCredits = () => {
    const isTwoYear = currentUser?.program === '二技';
    const targets = isTwoYear
      ? { deptReq: 24, deptEle: 24, genEdu: 10, total: 72 }
      : { deptReq: 40, deptEle: 30, genEdu: 28, total: 128 };

    const doneBase = isTwoYear
      ? { deptReq: 10, deptEle: 9, genEdu: 4 }
      : { deptReq: 18, deptEle: 9, genEdu: 10 };

    const activeIds = userEnrollments.filter((e) => e.status !== 'lost').map((e) => e.courseId);
    const activeCourses = courses.filter((c) => activeIds.includes(c.id));

    let curDeptReq = 0;
    let curDeptEle = 0;
    let curGen = 0;
    let curOther = 0;
    let ntuCredits = 0;

    activeCourses.forEach((c) => {
      if (c.isNtuSystem) {
        ntuCredits += c.credits;
      }
      if (c.dept === currentUser?.dept && c.type === '系必修') {
        curDeptReq += c.credits;
      } else if (c.dept === currentUser?.dept && c.type === '系選修' && !c.isNtuSystem) {
        curDeptEle += c.credits;
      } else if (c.category === 'GEN') {
        curGen += c.credits;
      } else if (!c.isNtuSystem) {
        curOther += c.credits;
      }
    });

    const totalCurrent = doneBase.deptReq + doneBase.deptEle + doneBase.genEdu + curDeptReq + curDeptEle + curGen + curOther;

    return {
      deptReq: { done: doneBase.deptReq, pending: curDeptReq, target: targets.deptReq },
      deptEle: { done: doneBase.deptEle, pending: curDeptEle + curOther, target: targets.deptEle },
      genEdu: { done: doneBase.genEdu, pending: curGen, target: targets.genEdu },
      total: { current: totalCurrent, target: targets.total },
      ntuCredits
    };
  };

  const creditStats = calculateCredits();

  // 課程過濾（包含防呆 if (!currentUser) return false）
  const filteredCourses = courses.filter((course) => {
    if (!currentUser) return false;

    const term = searchTerm.toLowerCase().trim();
    const matchesSearch =
      !term ||
      course.title.toLowerCase().includes(term) ||
      (course.titleEn && course.titleEn.toLowerCase().includes(term)) ||
      course.code.toLowerCase().includes(term) ||
      course.teacher.toLowerCase().includes(term) ||
      (course.teacherEn && course.teacherEn.toLowerCase().includes(term));

    if (!matchesSearch) return false;

    // 1. 用戶科系可選課（比對科系與學制）
    if (mainCategoryTab === 'DEPT') {
      const matchDept = course.dept === currentUser.dept;
      const matchProgram = !course.program || course.program === 'ALL' || course.program === currentUser.program;
      return matchDept && matchProgram;
    }

    // 2. 通識課程（A-F 向度）
    if (mainCategoryTab === 'GEN') {
      if (course.category !== 'GEN') return false;
      if (selectedDimension === 'ALL') return true;
      return course.dimension === selectedDimension;
    }

    // 3. 全校課程
    if (mainCategoryTab === 'ALL_SCHOOL') {
      if (course.category === 'GEN') return false;
      if (selectedSubDept === 'ALL') return true;
      return course.deptId === selectedSubDept;
    }

    return true;
  });

  // 未登入畫面
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 text-slate-100 font-sans">
        <div className="bg-slate-900 p-8 rounded-2xl shadow-2xl w-full max-w-md border border-slate-800">
          <div className="flex justify-end mb-2">
            <button
              onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')}
              className="flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 hover:text-white border border-slate-700"
            >
              <Globe className="w-3.5 h-3.5 text-blue-400" />
              <span>{lang === 'zh' ? 'English' : '繁體中文'}</span>
            </button>
          </div>

          <div className="flex items-center justify-center mb-4 gap-3">
            <div className="bg-blue-600 p-3 rounded-xl shadow-lg shadow-blue-600/30">
              <BookOpen className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-wider text-white">TAT Ultra Max</h1>
              <p className="text-xs text-blue-400 font-medium">NTUST 雙系統整合選課平台</p>
            </div>
          </div>

          <form onSubmit={handleAuth} className="space-y-4 mt-6">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">
                {lang === 'zh' ? '學號 Student ID' : 'Student ID'}
              </label>
              <input
                type="text"
                placeholder="例如: B11317001"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-blue-500"
                value={loginForm.studentId}
                onChange={(e) => setLoginForm({ ...loginForm, studentId: e.target.value })}
              />
            </div>

            {isRegistering && (
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">
                  {lang === 'zh' ? '姓名（選填）' : 'Name (Optional)'}
                </label>
                <input
                  type="text"
                  placeholder={lang === 'zh' ? '輸入您的姓名' : 'Enter your name'}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-blue-500"
                  value={loginForm.name}
                  onChange={(e) => setLoginForm({ ...loginForm, name: e.target.value })}
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">
                {lang === 'zh' ? '密碼 Password' : 'Password'}
              </label>
              <input
                type="password"
                placeholder="••••••••"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-blue-500"
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
              />
            </div>

            {isRegistering && (
              <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3 flex items-start gap-2 text-xs text-blue-300">
                <Shuffle className="w-4 h-4 shrink-0 text-blue-400 mt-0.5" />
                <span>
                  {lang === 'zh'
                    ? '註冊後將隨機分配科系與學制（僅應外系分二技/四技，其餘系所為四技），並自動帶入本系必修課！'
                    : 'Auto-assigns Dept & Program (AFL has 2-Yr/4-Yr; others 4-Yr only) and imports required courses!'}
                </span>
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 rounded-lg transition shadow-lg shadow-blue-600/30"
            >
              {isRegistering
                ? lang === 'zh' ? '註冊並隨機分配科系學制' : 'Register & Assign Dept'
                : lang === 'zh' ? '登入系統' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-slate-800 flex flex-col gap-3 text-xs">
            <button
              onClick={() => setIsRegistering(!isRegistering)}
              className="text-slate-300 hover:text-white underline font-medium text-center"
            >
              {isRegistering
                ? lang === 'zh' ? '已有帳號？返回登入' : 'Already have an account? Sign In'
                : lang === 'zh' ? '註冊新帳號（隨機分系與學制）' : 'Create Account (Random Dept/Program)'}
            </button>
            <div className="flex justify-center gap-2 text-[11px]">
              <button
                type="button"
                onClick={() => setLoginForm({ studentId: 'B11317001', password: '123', name: '' })}
                className="text-blue-400 hover:text-blue-300"
              >
                應外二技
              </button>
              <span className="text-slate-600">|</span>
              <button
                type="button"
                onClick={() => setLoginForm({ studentId: 'B11317002', password: '123', name: '' })}
                className="text-indigo-400 hover:text-indigo-300"
              >
                應外四技
              </button>
              <span className="text-slate-600">|</span>
              <button
                type="button"
                onClick={() => setLoginForm({ studentId: 'B11315001', password: '123', name: '' })}
                className="text-emerald-400 hover:text-emerald-300"
              >
                資工四技
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Toast 提示 */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 border backdrop-blur-md transition-all ${
          notification.type === 'error' ? 'bg-red-500/20 border-red-500/50 text-red-200' :
          notification.type === 'success' ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-200' :
          'bg-blue-500/20 border-blue-500/50 text-blue-200'
        }`}>
          {notification.type === 'error' ? <AlertCircle className="w-5 h-5 text-red-400" /> : <CheckCircle className="w-5 h-5 text-emerald-400" />}
          <span className="text-sm font-medium">{notification.message}</span>
        </div>
      )}

      {/* 頂部導覽列 */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-40">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-xl shadow-md shadow-blue-600/30">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-black text-xl tracking-wider text-white">TAT Ultra Max</h1>
              <span className="text-[11px] text-slate-400 hidden sm:inline">{t.subtitle}</span>
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-2 text-xs">
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border ${
              systemPhase === 1 ? 'bg-amber-500/10 text-amber-300 border-amber-500/30' : 'bg-purple-500/10 text-purple-300 border-purple-500/30'
            }`}>
              <Lock className="w-3.5 h-3.5" />
              <span>{systemPhase === 1 ? t.phase1Badge : t.phase2Badge}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* 中英雙語切換 */}
            <button
              onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
              title="Switch Language"
            >
              <Globe className="w-3.5 h-3.5 text-blue-400" />
              <span className="font-semibold">{lang === 'zh' ? 'EN' : '中文'}</span>
            </button>

            <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-200 bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700">
              <User className="w-4 h-4 text-blue-400 shrink-0" />
              <span className="hidden sm:inline">{currentUser.name}</span>
              <span className="px-2 py-0.5 text-xs rounded bg-blue-600/30 text-blue-300 border border-blue-500/30 font-semibold">
                {lang === 'zh' ? `${currentUser.dept} ‧ ${currentUser.program}` : `${currentUser.deptEn} (${currentUser.programEn})`}
              </span>
            </div>

            <button
              onClick={handleLogout}
              className="text-slate-400 hover:text-red-400 p-2 rounded-lg hover:bg-slate-800 transition"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* 主內容區 */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6">
        <div className="flex space-x-2 border-b border-slate-800 mb-6">
          <button
            onClick={() => setActiveTab('courses')}
            className={`flex items-center gap-2 px-4 py-3 font-medium text-sm border-b-2 transition ${
              activeTab === 'courses' ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Search className="w-4 h-4" /> {t.tabSearch}
          </button>
          <button
            onClick={() => setActiveTab('audit')}
            className={`flex items-center gap-2 px-4 py-3 font-medium text-sm border-b-2 transition ${
              activeTab === 'audit' ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Award className="w-4 h-4" /> {t.tabAudit}
          </button>
        </div>

        {/* 分頁一：雙系統整合查加選 + 右側即時課表同畫面並排 */}
        {activeTab === 'courses' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* 左側 7 欄：查詢與選課區 */}
            <div className="xl:col-span-7 space-y-5">
              {/* 三大課程分類按鈕 */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  onClick={() => setMainCategoryTab('DEPT')}
                  className={`p-3.5 rounded-xl border font-bold text-left flex items-center justify-between transition ${
                    mainCategoryTab === 'DEPT'
                      ? 'bg-blue-600/20 border-blue-500 text-blue-200 shadow-lg shadow-blue-500/10'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div>
                    <div className="text-sm">{t.catDeptTitle}</div>
                    <div className="text-[11px] font-normal text-slate-400 mt-1">{t.catDeptDesc}</div>
                  </div>
                </button>

                <button
                  onClick={() => setMainCategoryTab('GEN')}
                  className={`p-3.5 rounded-xl border font-bold text-left flex items-center justify-between transition ${
                    mainCategoryTab === 'GEN'
                      ? 'bg-emerald-600/20 border-emerald-500 text-emerald-200 shadow-lg shadow-emerald-500/10'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div>
                    <div className="text-sm">{t.catGenTitle}</div>
                    <div className="text-[11px] font-normal text-slate-400 mt-1">{t.catGenDesc}</div>
                  </div>
                </button>

                <button
                  onClick={() => setMainCategoryTab('ALL_SCHOOL')}
                  className={`p-3.5 rounded-xl border font-bold text-left flex items-center justify-between transition ${
                    mainCategoryTab === 'ALL_SCHOOL'
                      ? 'bg-purple-600/20 border-purple-500 text-purple-200 shadow-lg shadow-purple-500/10'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div>
                    <div className="text-sm">{t.catAllTitle}</div>
                    <div className="text-[11px] font-normal text-slate-400 mt-1">{t.catAllDesc}</div>
                  </div>
                </button>
              </div>

              {/* 通識課程 A-F 向度篩選列 */}
              {mainCategoryTab === 'GEN' && (
                <div className="bg-slate-900/90 p-3.5 rounded-xl border border-emerald-900/40 flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-semibold text-emerald-300 flex items-center gap-1 mr-1">
                    <Filter className="w-3.5 h-3.5" /> {lang === 'zh' ? '通識向度：' : 'Dimensions:'}
                  </span>
                  {GEN_DIMENSIONS.map((dim) => (
                    <button
                      key={dim.id}
                      onClick={() => setSelectedDimension(dim.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition ${
                        selectedDimension === dim.id
                          ? 'bg-emerald-600 border-emerald-500 text-white'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {lang === 'zh' ? dim.zh : dim.en}
                    </button>
                  ))}
                </div>
              )}

              {/* 全校課程科系次篩選列 */}
              {mainCategoryTab === 'ALL_SCHOOL' && (
                <div className="bg-slate-900/90 p-3.5 rounded-xl border border-purple-900/40 flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-semibold text-purple-300 flex items-center gap-1 mr-1">
                    <Building className="w-3.5 h-3.5" /> {lang === 'zh' ? '開課系所：' : 'Departments:'}
                  </span>
                  {[
                    { id: 'ALL', zh: '全部系所', en: 'All Depts' },
                    { id: 'FL', zh: '應外系', en: 'AFL' },
                    { id: 'CS', zh: '資工系', en: 'CSIE' },
                    { id: 'EE', zh: '電機系', en: 'EE' },
                    { id: 'BA', zh: '企管系', en: 'BA' },
                    { id: 'NTU', zh: '臺大系統', en: 'NTU System' },
                    { id: 'NTNU', zh: '師大系統', en: 'NTNU System' }
                  ].map((sub) => (
                    <button
                      key={sub.id}
                      onClick={() => setSelectedSubDept(sub.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition ${
                        selectedSubDept === sub.id
                          ? 'bg-purple-600 border-purple-500 text-white'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {lang === 'zh' ? sub.zh : sub.en}
                    </button>
                  ))}
                </div>
              )}

              {/* 搜尋框 */}
              <div className="relative">
                <Search className="w-5 h-5 absolute left-3.5 top-3 text-slate-500" />
                <input
                  type="text"
                  placeholder={t.searchPlaceholder}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-11 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              {/* 課程卡片列表 */}
              {isLoadingCourses ? (
                <div className="flex flex-col items-center justify-center py-16 text-slate-400">
                  <Loader2 className="w-8 h-8 animate-spin text-blue-500 mb-3" />
                </div>
              ) : filteredCourses.length === 0 ? (
                <div className="text-center py-12 text-slate-500 border border-slate-800 border-dashed rounded-xl text-sm">
                  {lang === 'zh' ? '找不到符合條件的課程' : 'No matching courses found'}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredCourses.map((course) => {
                    const enrollment = userEnrollments.find((e) => e.courseId === course.id);
                    const isLocked = systemPhase === 1 && course.isNtuSystem;

                    // 動態計算目前選課人數（含當前用戶登記）
                    const currentEnrolled = (course.enrolled || 30) + (enrollment ? 1 : 0);
                    const capacity = course.capacity || 50;
                    const isOverQuota = currentEnrolled > capacity;

                    const dimObj = course.dimension ? GEN_DIMENSIONS.find((d) => d.id === course.dimension) : null;

                    return (
                      <div
                        key={course.id}
                        className={`bg-slate-900 border rounded-xl p-4 flex flex-col justify-between transition hover:border-slate-700 ${
                          course.isNtuSystem ? 'border-purple-900/60 bg-gradient-to-br from-slate-900 to-purple-950/20' : 'border-slate-800'
                        }`}
                      >
                        <div>
                          <div className="flex justify-between items-start gap-2 mb-2">
                            <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                              {course.code}
                            </span>
                            <div className="flex flex-wrap gap-1 justify-end">
                              {dimObj && (
                                <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                                  {lang === 'zh' ? `${dimObj.id} 向度` : `Dim ${dimObj.id}`}
                                </span>
                              )}
                              {course.isNtuSystem ? (
                                <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                                  {lang === 'zh' ? '臺大系統課' : 'NTU System'}
                                </span>
                              ) : (
                                <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">
                                  {course.type}
                                </span>
                              )}
                            </div>
                          </div>

                          <h3 className="font-bold text-base text-white mb-1">
                            {lang === 'zh' ? course.title : (course.titleEn || course.title)}
                          </h3>
                          <p className="text-xs text-slate-400 mb-3">
                            {lang === 'zh' ? `${course.dept} ‧ ${course.teacher}` : `${course.deptEn || course.dept} · ${course.teacherEn || course.teacher}`}
                          </p>

                          {/* 選課人數 / 上限 與 時間學分 */}
                          <div className="space-y-1.5 text-xs text-slate-300 mb-3">
                            <div className="flex items-center justify-between bg-slate-950 px-2.5 py-1.5 rounded-lg border border-slate-800/80">
                              <span className="flex items-center gap-1.5 text-slate-400">
                                <Users className="w-3.5 h-3.5 text-blue-400" />
                                {t.enrolledLabel}
                              </span>
                              <span className={`font-mono font-bold ${isOverQuota ? 'text-amber-400' : 'text-emerald-400'}`}>
                                {currentEnrolled} / {capacity}
                                {isOverQuota && (
                                  <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300">
                                    {t.overQuota}
                                  </span>
                                )}
                              </span>
                            </div>

                            <div className="flex items-center justify-between px-1 pt-1 text-slate-400">
                              <span className="flex items-center gap-1.5">
                                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                                {lang === 'zh' ? course.time : (course.timeEn || course.time)}
                              </span>
                              <span className="font-semibold text-slate-300">
                                {course.credits} {t.creditsUnit}
                              </span>
                            </div>
                          </div>

                          {/* 臺大系統學分不採計警語備註 */}
                          {course.isNtuSystem && (
                            <div className="mb-3 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200 flex items-start gap-2">
                              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                              <span>{lang === 'zh' ? course.creditNote : (course.creditNoteEn || course.creditNote)}</span>
                            </div>
                          )}
                        </div>

                        <button
                          onClick={() => (enrollment ? handleDropCourse(course.id) : handleSelectCourse(course))}
                          className={`w-full py-2 rounded-lg font-medium text-xs flex items-center justify-center gap-1.5 transition ${
                            enrollment?.status === 'confirmed'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-red-500/20 hover:text-red-300 hover:border-red-500/40'
                              : enrollment?.status === 'pending'
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-red-500/20 hover:text-red-300'
                              : enrollment?.status === 'lost'
                              ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                              : isLocked
                              ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                              : 'bg-blue-600 hover:bg-blue-500 text-white shadow-md shadow-blue-600/20'
                          }`}
                        >
                          {enrollment?.status === 'confirmed' ? (
                            <><CheckCircle className="w-3.5 h-3.5" /> {t.statusConfirmed}</>
                          ) : enrollment?.status === 'pending' ? (
                            <><Sparkles className="w-3.5 h-3.5" /> {t.statusPending}</>
                          ) : enrollment?.status === 'lost' ? (
                            <><AlertCircle className="w-3.5 h-3.5" /> {t.statusLost}</>
                          ) : isLocked ? (
                            <><Lock className="w-3.5 h-3.5" /> {t.btnLocked}</>
                          ) : (
                            <><Check className="w-3.5 h-3.5" /> {systemPhase === 1 ? t.btnRegister : t.btnAddNow}</>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 右側 5 欄：個人即時課表（選課當下同步更新） */}
            <div className="xl:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-4 sticky top-20">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-blue-400" /> {t.liveScheduleTitle}
                </h2>
                <div className="flex items-center gap-2 text-[10px]">
                  <span className="flex items-center gap-1 text-emerald-300">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span> {lang === 'zh' ? '正式選上' : 'Confirmed'}
                  </span>
                  <span className="flex items-center gap-1 text-amber-300">
                    <span className="w-2 h-2 rounded-full bg-amber-500"></span> {lang === 'zh' ? '登記抽籤' : 'Pending'}
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-center text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-950 text-slate-400">
                      <th className="py-2 px-1 w-12"></th>
                      {t.days.map((d) => (
                        <th key={d} className="py-2 px-1">{d}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/50">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((slot) => (
                      <tr key={slot}>
                        <td className="py-2 font-mono text-[10px] text-slate-500 bg-slate-950">
                          {t.periodLabel.replace('{n}', slot)}
                        </td>
                        {[1, 2, 3, 4, 5].map((day) => {
                          const activeEnrolls = userEnrollments.filter((e) => e.status !== 'lost');
                          const matchedEnroll = activeEnrolls.find((e) => {
                            const c = courses.find((course) => course.id === e.courseId);
                            return c && c.timeSlot?.day === day && slot >= c.timeSlot.start && slot <= c.timeSlot.end;
                          });
                          const matchedCourse = matchedEnroll
                            ? courses.find((c) => c.id === matchedEnroll.courseId)
                            : null;

                          return (
                            <td key={day} className="p-1 h-12 border-l border-slate-800/50 w-1/5">
                              {matchedCourse ? (
                                <div
                                  onClick={() => handleDropCourse(matchedCourse.id)}
                                  title={lang === 'zh' ? '點擊退選' : 'Click to drop'}
                                  className={`p-1 rounded text-[10px] font-medium h-full flex flex-col justify-center cursor-pointer transition ${
                                    matchedEnroll.status === 'confirmed'
                                      ? 'bg-emerald-600/20 border border-emerald-500/40 text-emerald-200 hover:bg-red-500/20'
                                      : 'bg-amber-500/20 border border-amber-500/40 text-amber-200 hover:bg-red-500/20'
                                  }`}
                                >
                                  <div className="font-bold line-clamp-1">
                                    {lang === 'zh' ? matchedCourse.title : (matchedCourse.titleEn || matchedCourse.title)}
                                  </div>
                                  <div className="text-[9px] opacity-75">
                                    {matchedEnroll.status === 'confirmed'
                                      ? (lang === 'zh' ? '已選上' : 'Enrolled')
                                      : (lang === 'zh' ? '待抽籤' : 'Lottery')}
                                  </div>
                                </div>
                              ) : null}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 分頁二：距離畢業學分計算 */}
        {activeTab === 'audit' && (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-4xl mx-auto">
            <h2 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
              <Award className="w-5 h-5 text-blue-400" /> {t.auditTitle}（{currentUser.dept} ‧ {currentUser.program}）
            </h2>

            {creditStats.ntuCredits > 0 && (
              <div className="mb-5 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex items-center gap-2.5">
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
                <span>{t.ntuAuditWarning.replace('{n}', creditStats.ntuCredits)}</span>
              </div>
            )}

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 mb-6">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-semibold text-slate-300">{t.totalProgress}</span>
                <span className="text-xl font-mono font-bold text-blue-400">
                  {creditStats.total.current} / {creditStats.total.target} {t.creditsUnit}
                </span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-blue-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, (creditStats.total.current / creditStats.total.target) * 100)}%` }}
                />
              </div>
              <p className="text-xs text-slate-400 mt-3">
                {t.remainingText} <span className="text-amber-400 font-bold text-sm">{Math.max(0, creditStats.total.target - creditStats.total.current)}</span> {t.creditsUnit}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <h4 className="text-sm font-semibold text-slate-300 mb-2">{lang === 'zh' ? '系定必修' : 'Dept. Required'}</h4>
                <div className="text-2xl font-bold text-white mb-2">
                  {creditStats.deptReq.done + creditStats.deptReq.pending} <span className="text-xs text-slate-500 font-normal">/ {creditStats.deptReq.target}</span>
                </div>
                <div className="text-xs text-slate-400 space-y-1">
                  <div>{lang === 'zh' ? '歷年已修：' : 'Completed: '}{creditStats.deptReq.done}</div>
                  <div className="text-blue-400">{lang === 'zh' ? '本學期課表：' : 'Current: '}+{creditStats.deptReq.pending}</div>
                  <div className="text-amber-400/90 pt-1">{lang === 'zh' ? '尚缺：' : 'Remaining: '}{Math.max(0, creditStats.deptReq.target - (creditStats.deptReq.done + creditStats.deptReq.pending))}</div>
                </div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <h4 className="text-sm font-semibold text-slate-300 mb-2">{lang === 'zh' ? '系定與自由選修' : 'Dept. & Free Electives'}</h4>
                <div className="text-2xl font-bold text-white mb-2">
                  {creditStats.deptEle.done + creditStats.deptEle.pending} <span className="text-xs text-slate-500 font-normal">/ {creditStats.deptEle.target}</span>
                </div>
                <div className="text-xs text-slate-400 space-y-1">
                  <div>{lang === 'zh' ? '歷年已修：' : 'Completed: '}{creditStats.deptEle.done}</div>
                  <div className="text-blue-400">{lang === 'zh' ? '本學期課表：' : 'Current: '}+{creditStats.deptEle.pending}</div>
                  <div className="text-amber-400/90 pt-1">{lang === 'zh' ? '尚缺：' : 'Remaining: '}{Math.max(0, creditStats.deptEle.target - (creditStats.deptEle.done + creditStats.deptEle.pending))}</div>
                </div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <h4 className="text-sm font-semibold text-slate-300 mb-2">{lang === 'zh' ? '通識課程' : 'General Education'}</h4>
                <div className="text-2xl font-bold text-white mb-2">
                  {creditStats.genEdu.done + creditStats.genEdu.pending} <span className="text-xs text-slate-500 font-normal">/ {creditStats.genEdu.target}</span>
                </div>
                <div className="text-xs text-slate-400 space-y-1">
                  <div>{lang === 'zh' ? '歷年已修：' : 'Completed: '}{creditStats.genEdu.done}</div>
                  <div className="text-blue-400">{lang === 'zh' ? '本學期課表：' : 'Current: '}+{creditStats.genEdu.pending}</div>
                  <div className="text-amber-400/90 pt-1">{lang === 'zh' ? '尚缺：' : 'Remaining: '}{Math.max(0, creditStats.genEdu.target - (creditStats.genEdu.done + creditStats.genEdu.pending))}</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* 右下角 Demo 示範控制台按鈕 */}
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => setShowAdminModal(true)}
          className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-4 py-3 rounded-full shadow-2xl flex items-center gap-2 text-xs font-semibold transition"
        >
          <Settings className="w-4 h-4 text-blue-400" />
          <span>{t.demoBtn}</span>
        </button>
      </div>

      {/* Admin Demo 控制台 Modal */}
      {showAdminModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white flex items-center gap-2">
                <Settings className="w-5 h-5 text-blue-400" /> 上台報告 Demo 控制面板
              </h3>
              <button onClick={() => setShowAdminModal(false)} className="text-slate-400 hover:text-white text-sm">✕</button>
            </div>

            {!isAdminUnlocked ? (
              <div className="space-y-4">
                <p className="text-xs text-slate-400">
                  請輸入演示密碼 <code className="text-blue-400 font-mono">admin</code> 解鎖控制台：
                </p>
                <input
                  type="password"
                  placeholder="輸入 admin..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                />
                <button
                  onClick={() => {
                    if (adminPassword === 'admin') {
                      setIsAdminUnlocked(true);
                      showToast('解鎖 Demo 面板成功', 'success');
                    } else {
                      showToast('密碼錯誤（密碼為 admin）', 'error');
                    }
                  }}
                  className="w-full bg-blue-600 hover:bg-blue-500 text-white py-2 rounded-lg text-sm font-semibold"
                >
                  解鎖面板
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* 模擬初選開獎抽籤 */}
                <div className="bg-slate-950 p-4 rounded-xl border border-amber-500/30 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4" /> 初選登記抽籤開獎
                    </span>
                    <button
                      onClick={handleRunLottery}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-600 hover:bg-amber-500 text-white"
                    >
                      一鍵模擬抽籤開獎
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    將目前課表中「已登記（待抽籤）」的課程進行隨機開獎，判定中籤或落選。
                  </p>
                </div>

                {/* 選課階段切換 */}
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-semibold text-slate-300">選課階段切換</span>
                    <button
                      onClick={() => {
                        const nextPhase = systemPhase === 1 ? 2 : 1;
                        setSystemPhase(nextPhase);
                        showToast(`已切換為：${nextPhase === 1 ? '第一次加選（登記抽籤制）' : '第二次加選（開放臺大系統）'}`, 'info');
                      }}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white"
                    >
                      切為 {systemPhase === 1 ? '第二次加選' : '第一次加選'}
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    目前：<span className="text-blue-400 font-bold">{systemPhase === 1 ? '第一次加選（登記制 + 鎖定臺大）' : '第二次加選（即時選上 + 開放臺大）'}</span>
                  </p>
                </div>

                {/* 快速切換帳號（含二技/四技） */}
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                  <div className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-blue-400" /> 測試帳號快速切換（含學制測試）
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {registeredUsers.map((u) => (
                      <button
                        key={u.studentId}
                        onClick={() => {
                          setCurrentUser(u);
                          setMainCategoryTab('DEPT');
                          setShowAdminModal(false);
                          showToast(`已切換為：${u.name}（${u.dept} ‧ ${u.program}）`, 'info');
                        }}
                        className={`px-2.5 py-1 rounded text-xs border transition ${
                          currentUser.studentId === u.studentId
                            ? 'bg-blue-600/30 border-blue-500 text-blue-200'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {u.studentId} ({u.dept} {u.program})
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => setShowAdminModal(false)}
                  className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 py-2 rounded-lg text-xs"
                >
                  關閉控制面板
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}