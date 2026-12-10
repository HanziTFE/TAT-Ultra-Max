import React, { useState, useEffect } from 'react';
import { 
  BookOpen, Calendar, Award, User, LogOut, CheckCircle, AlertCircle, 
  Search, Lock, Settings, Check, Filter, Building, Loader2, 
  Shuffle, Users, Globe, Sparkles, AlertTriangle, Sun, Moon, Type, FileText
} from 'lucide-react';

// 合法的科系與學制組合（僅應外有二技與四技，其餘僅四技）
const VALID_DEPT_PROGRAMS = [
  { deptId: 'FL', dept: '應外系', deptEn: 'Applied Foreign Languages', program: '四技', programEn: '4-Year', grades: [1, 2, 3, 4] },
  { deptId: 'FL', dept: '應外系', deptEn: 'Applied Foreign Languages', program: '二技', programEn: '2-Year', grades: [3, 4] },
  { deptId: 'CS', dept: '資工系', deptEn: 'Computer Science & Info. Eng.', program: '四技', programEn: '4-Year', grades: [1, 2, 3, 4] },
  { deptId: 'EE', dept: '電機系', deptEn: 'Electrical Engineering', program: '四技', programEn: '4-Year', grades: [1, 2, 3, 4] },
  { deptId: 'BA', dept: '企管系', deptEn: 'Business Administration', program: '四技', programEn: '4-Year', grades: [1, 2, 3, 4] }
];

// 課表時段：1~10 節 + 夜間 A(11), B(12), C(13), D(14) 節
const PERIOD_SLOTS = [
  { id: 1, label: '1' }, { id: 2, label: '2' }, { id: 3, label: '3' }, { id: 4, label: '4' },
  { id: 5, label: '5' }, { id: 6, label: '6' }, { id: 7, label: '7' }, { id: 8, label: '8' },
  { id: 9, label: '9' }, { id: 10, label: '10' },
  { id: 11, label: 'A (夜)' }, { id: 12, label: 'B (夜)' }, { id: 13, label: 'C (夜)' }, { id: 14, label: 'D (夜)' }
];

const formatPeriodLabel = (timeSlot, lang) => {
  if (!timeSlot || !timeSlot.start) return '';
  const getLabel = (id) => PERIOD_SLOTS.find((p) => p.id === id)?.label || id;
  const startLabel = getLabel(timeSlot.start);
  const endLabel = getLabel(timeSlot.end);
  if (timeSlot.start === timeSlot.end) {
    return lang === 'zh' ? `(第 ${startLabel} 節)` : `(Period ${startLabel})`;
  }
  return lang === 'zh' ? `(第 ${startLabel}–${endLabel} 節)` : `(Periods ${startLabel}–${endLabel})`;
};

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
    catGenDesc: '每學期最多限選 2 門（4 學分）',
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
    liveScheduleTitle: '個人即時課表（點擊課程看大綱 / 含夜間 A-D 節）',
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
    catGenDesc: 'Max 2 courses (4 credits) per semester',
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
    liveScheduleTitle: 'Live Timetable (Click for Syllabus / Includes Night A–D)',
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
  const [theme, setTheme] = useState('dark'); // 'dark' | 'light'
  const [fontSize, setFontSize] = useState('md'); // 'sm' (12px) | 'md' (15px) | 'lg' (20px)
  const t = UI_TEXT[lang];
  const isLight = theme === 'light';

  // 直接套用至 <html> 根節點，讓 Tailwind 的 rem 單位全域等比例縮放
  useEffect(() => {
    const sizeMap = { sm: '12px', md: '15px', lg: '20px' };
    document.documentElement.style.fontSize = sizeMap[fontSize] || '15px';
    return () => {
      document.documentElement.style.fontSize = '';
    };
  }, [fontSize]);

  // 本地帳號庫（加上年級 grade）
  const [registeredUsers, setRegisteredUsers] = useState(() => {
    try {
      const saved = localStorage.getItem('tat_v2_users');
      return saved ? JSON.parse(saved) : [
        { studentId: 'B11317001', password: '123', name: '陳柏翰', dept: '應外系', deptEn: 'Applied Foreign Languages', program: '二技', programEn: '2-Year', grade: 3 },
        { studentId: 'B11317002', password: '123', name: '王應外', dept: '應外系', deptEn: 'Applied Foreign Languages', program: '四技', programEn: '4-Year', grade: 2 },
        { studentId: 'B11315001', password: '123', name: '林資工', dept: '資工系', deptEn: 'Computer Science & Info. Eng.', program: '四技', programEn: '4-Year', grade: 3 }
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
  const [systemPhase, setSystemPhase] = useState(1);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);

  // 選課清單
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
  const [mainCategoryTab, setMainCategoryTab] = useState('DEPT');
  const [selectedDimension, setSelectedDimension] = useState('ALL');
  const [selectedSubDept, setSelectedSubDept] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDay, setSelectedDay] = useState('ALL'); // 'ALL' | '1'~'5'
  const [selectedPeriodGroup, setSelectedPeriodGroup] = useState('ALL'); // 'ALL' | 'MORNING' | 'AFTERNOON' | 'NIGHT'

  // 顯眼通知橫幅、確認視窗、衝堂 Jump Scare 視窗、通識上限視窗、Syllabus 視窗
  const [notification, setNotification] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
  const [conflictAlert, setConflictAlert] = useState(null);
  const [genLimitAlert, setGenLimitAlert] = useState(false);
  const [syllabusModal, setSyllabusModal] = useState(null);

  // 登入/註冊表單
  const [loginForm, setLoginForm] = useState({ studentId: '', password: '', name: '' });
  const [isRegistering, setIsRegistering] = useState(false);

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

  // 自動匯入本系必修課
  useEffect(() => {
    if (!currentUser || courses.length === 0) return;

    setEnrollmentsMap((prev) => {
      if (prev[currentUser.studentId] !== undefined) return prev;
      const requiredCourses = courses.filter(
        (c) =>
          c.dept === currentUser.dept &&
          c.type === '系必修' &&
          (c.program === currentUser.program || c.program === 'ALL')
      );
      const initialList = requiredCourses.map((c) => ({
        courseId: c.id,
        status: 'confirmed'
      }));
      return { ...prev, [currentUser.studentId]: initialList };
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
    setTimeout(() => setNotification(null), 4000);
  };

  // 登入與隨機分配科系/學制/年級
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
      const randomCombo = VALID_DEPT_PROGRAMS[Math.floor(Math.random() * VALID_DEPT_PROGRAMS.length)];
      const randomGrade = randomCombo.grades[Math.floor(Math.random() * randomCombo.grades.length)];
      const newUser = {
        studentId: id,
        password: pwd,
        name: loginForm.name.trim() || `測試生_${id.slice(-3)}`,
        dept: randomCombo.dept,
        deptEn: randomCombo.deptEn,
        program: randomCombo.program,
        programEn: randomCombo.programEn,
        grade: randomGrade
      };
      setRegisteredUsers((prev) => [...prev, newUser]);
      setCurrentUser(newUser);
      setMainCategoryTab('DEPT');
      showToast(
        lang === 'zh'
          ? `註冊成功！分配至【${randomCombo.dept} ‧ ${randomCombo.program}${randomGrade}年級】，已自動匯入本系必修課！`
          : `Registered! Assigned to ${randomCombo.deptEn} (${randomCombo.programEn}, Year ${randomGrade}).`,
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
          ? `歡迎回來，${found.name}（${found.dept} ‧ ${found.program}${found.grade || 3}年級）！`
          : `Welcome back, ${found.name}!`,
        'success'
      );
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    showToast(lang === 'zh' ? '已安全登出' : 'Logged out', 'info');
  };

  // 執行加選前檢查（含衝堂 Jump Scare 與通識上限/同向度檢查）
  const requestAddCourse = (course) => {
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

    // 1. 檢查通識上限：每學期最多 2 門，且同一向度（A-F）限選 1 門
    const activeIds = userEnrollments.filter((e) => e.status !== 'lost').map((e) => e.courseId);
    const activeCourses = courses.filter((c) => activeIds.includes(c.id));
    if (course.category === 'GEN') {
      const currentGenCourses = activeCourses.filter((c) => c.category === 'GEN');

      if (currentGenCourses.length >= 2) {
        setGenLimitAlert({ type: 'total' });
        return;
      }

      const sameDimCourse = currentGenCourses.find((c) => c.dimension === course.dimension);
      if (sameDimCourse) {
        setGenLimitAlert({
          type: 'dimension',
          dimension: course.dimension,
          existingCourse: sameDimCourse
        });
        return;
      }
    }

    // 2. 檢查衝堂（跳出超醒目 Jump Scare 視窗）
    const conflict = activeCourses.find((c) => {
      if (c.timeSlot?.day !== course.timeSlot?.day) return false;
      return !(c.timeSlot.end < course.timeSlot.start || c.timeSlot.start > course.timeSlot.end);
    });

    if (conflict) {
      setConflictAlert({ newCourse: course, existingCourse: conflict });
      return;
    }

    // 3. 跳出「是否確定加選」確認視窗
    setConfirmAction({ type: 'add', course });
  };

  const executeAddCourse = (course) => {
    const newStatus = systemPhase === 1 ? 'pending' : 'confirmed';
    setEnrollmentsMap((prev) => ({
      ...prev,
      [currentUser.studentId]: [...userEnrollments, { courseId: course.id, status: newStatus }]
    }));
    setConfirmAction(null);
    showToast(
      lang === 'zh'
        ? newStatus === 'pending'
          ? `✅ 已成功登記「${course.title}」（列入初選抽籤名單）！`
          : `✅ 已成功加選「${course.title}」！`
        : newStatus === 'pending'
        ? `✅ Registered "${course.titleEn || course.title}" for lottery!`
        : `✅ Successfully enrolled in "${course.titleEn || course.title}"!`,
      'success'
    );
  };

  const requestDropCourse = (course) => {
    setSyllabusModal(null);
    setConfirmAction({ type: 'drop', course });
  };

  const executeDropCourse = (course) => {
    setEnrollmentsMap((prev) => ({
      ...prev,
      [currentUser.studentId]: userEnrollments.filter((e) => e.courseId !== course.id)
    }));
    setConfirmAction(null);
    showToast(lang === 'zh' ? `已退選「${course.title}」` : `Dropped "${course.titleEn || course.title}"`, 'info');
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
      const isWon = Math.random() >= 0.35;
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
        ? `🎉 初選抽籤開獎完成：中籤 ${wonCount} 門、未中籤 ${lostCount} 門！`
        : `🎉 Lottery Completed: ${wonCount} Won, ${lostCount} Not Selected!`,
      'success'
    );
  };

  // 精算本學期已選學分與畢業學分（確保三項目標加總完全等於 total）
  const calculateCredits = () => {
    const isTwoYear = currentUser?.program === '二技';
    const targets = isTwoYear
      ? { deptReq: 24, deptEle: 38, genEdu: 10, total: 72 } // 24 + 38 + 10 = 72
      : { deptReq: 50, deptEle: 50, genEdu: 28, total: 128 }; // 50 + 50 + 28 = 128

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
    let semesterTotalCredits = 0;

    activeCourses.forEach((c) => {
      semesterTotalCredits += c.credits;
      if (c.isNtuSystem) {
        ntuCredits += c.credits;
      } else if (c.dept === currentUser?.dept && c.type === '系必修') {
        curDeptReq += c.credits;
      } else if (c.dept === currentUser?.dept && c.type === '系選修') {
        curDeptEle += c.credits;
      } else if (c.category === 'GEN') {
        curGen += c.credits;
      } else {
        curOther += c.credits;
      }
    });

    const totalCurrent =
      doneBase.deptReq + doneBase.deptEle + doneBase.genEdu +
      curDeptReq + curDeptEle + curGen + curOther;

    return {
      deptReq: { done: doneBase.deptReq, pending: curDeptReq, target: targets.deptReq },
      deptEle: { done: doneBase.deptEle, pending: curDeptEle + curOther, target: targets.deptEle },
      genEdu: { done: doneBase.genEdu, pending: curGen, target: targets.genEdu },
      total: { current: totalCurrent, target: targets.total },
      ntuCredits,
      semesterTotalCredits
    };
  };

  const creditStats = calculateCredits();

  // 計算全校各科系科目數量
  const allSchoolCourses = courses.filter((c) => c.category !== 'GEN');
  const getDeptCount = (deptId) => {
    if (deptId === 'ALL') return allSchoolCourses.length;
    return allSchoolCourses.filter((c) => c.deptId === deptId).length;
  };

  // 課程過濾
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

    if (selectedDay !== 'ALL' && course.timeSlot?.day !== Number(selectedDay)) {
      return false;
    }

    if (selectedPeriodGroup !== 'ALL' && course.timeSlot) {
      const { start, end } = course.timeSlot;
      if (selectedPeriodGroup === 'MORNING' && (end < 1 || start > 4)) return false;
      if (selectedPeriodGroup === 'AFTERNOON' && (end < 5 || start > 10)) return false;
      if (selectedPeriodGroup === 'NIGHT' && (end < 11 || start > 14)) return false;
    }

    if (mainCategoryTab === 'DEPT') {
      const matchDept = course.dept === currentUser.dept;
      const matchProgram = !course.program || course.program === 'ALL' || course.program === currentUser.program;
      return matchDept && matchProgram;
    }

    if (mainCategoryTab === 'GEN') {
      if (course.category !== 'GEN') return false;
      if (selectedDimension === 'ALL') return true;
      return course.dimension === selectedDimension;
    }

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
      <div
        className={`min-h-screen flex items-center justify-center p-4 font-sans transition-colors ${
          isLight ? 'bg-slate-100 text-slate-900' : 'bg-slate-950 text-slate-100'
        }`}
      >
        {notification && (
          <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4">
            <div className={`px-5 py-3 rounded-2xl shadow-2xl flex items-center justify-center gap-2 border-2 ${
              notification.type === 'error' ? 'bg-red-600 border-red-300 text-white' :
              notification.type === 'success' ? 'bg-emerald-600 border-emerald-300 text-white' :
              'bg-blue-600 border-blue-300 text-white'
            }`}>
              {notification.type === 'error' ? <AlertCircle className="w-5 h-5 shrink-0" /> : <CheckCircle className="w-5 h-5 shrink-0" />}
              <span className="text-sm font-bold text-center">{notification.message}</span>
            </div>
          </div>
        )}

        <div className={`p-8 rounded-2xl shadow-2xl w-full max-w-md border ${
          isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'
        }`}>
          <div className="flex justify-end gap-2 mb-3">
            <button
              onClick={() => setTheme(isLight ? 'dark' : 'light')}
              className={`p-1.5 rounded-lg border text-xs ${
                isLight ? 'bg-slate-100 border-slate-300 text-slate-700' : 'bg-slate-800 border-slate-700 text-slate-300'
              }`}
              title="切換深色/白色模式"
            >
              {isLight ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-400" />}
            </button>
            <button
              onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')}
              className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg border ${
                isLight ? 'bg-slate-100 border-slate-300 text-slate-700' : 'bg-slate-800 border-slate-700 text-slate-300'
              }`}
            >
              <Globe className="w-3.5 h-3.5 text-blue-500" />
              <span>{lang === 'zh' ? 'English' : '繁體中文'}</span>
            </button>
          </div>

          <div className="flex items-center justify-center mb-4 gap-3">
            <div className="bg-blue-600 p-3 rounded-xl shadow-lg shadow-blue-600/30">
              <BookOpen className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-wider">TAT Ultra Max</h1>
              <p className="text-xs text-blue-600 font-medium">NTUST 雙系統整合選課平台</p>
            </div>
          </div>

          <form onSubmit={handleAuth} className="space-y-4 mt-6">
            <div>
              <label className="block text-xs font-semibold uppercase opacity-70 mb-1">
                {lang === 'zh' ? '學號 Student ID' : 'Student ID'}
              </label>
              <input
                type="text"
                placeholder="例如: B11317001"
                className={`w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:border-blue-500 ${
                  isLight ? 'bg-slate-50 border-slate-300 text-slate-900' : 'bg-slate-950 border-slate-800 text-white'
                }`}
                value={loginForm.studentId}
                onChange={(e) => setLoginForm({ ...loginForm, studentId: e.target.value })}
              />
            </div>

            {isRegistering && (
              <div>
                <label className="block text-xs font-semibold uppercase opacity-70 mb-1">
                  {lang === 'zh' ? '姓名（選填）' : 'Name (Optional)'}
                </label>
                <input
                  type="text"
                  placeholder={lang === 'zh' ? '輸入您的姓名' : 'Enter your name'}
                  className={`w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:border-blue-500 ${
                    isLight ? 'bg-slate-50 border-slate-300 text-slate-900' : 'bg-slate-950 border-slate-800 text-white'
                  }`}
                  value={loginForm.name}
                  onChange={(e) => setLoginForm({ ...loginForm, name: e.target.value })}
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase opacity-70 mb-1">
                {lang === 'zh' ? '密碼 Password' : 'Password'}
              </label>
              <input
                type="password"
                placeholder="••••••••"
                className={`w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:border-blue-500 ${
                  isLight ? 'bg-slate-50 border-slate-300 text-slate-900' : 'bg-slate-950 border-slate-800 text-white'
                }`}
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
              />
            </div>

            {isRegistering && (
              <div className={`border rounded-lg p-3 flex items-start gap-2 text-xs ${
                isLight ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-blue-500/10 border-blue-500/30 text-blue-400'
              }`}>
                <Shuffle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  {lang === 'zh'
                    ? '註冊後將隨機分配科系、學制與年級（僅應外系分二技/四技，其餘系所為四技），並自動帶入必修課！'
                    : 'Auto-assigns Dept, Program & Grade, and imports required courses!'}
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

          <div className="mt-6 pt-4 border-t border-slate-500/20 flex flex-col gap-3 text-xs">
            <button
              onClick={() => setIsRegistering(!isRegistering)}
              className="underline font-medium text-center opacity-80 hover:opacity-100"
            >
              {isRegistering
                ? lang === 'zh' ? '已有帳號？返回登入' : 'Already have an account? Sign In'
                : lang === 'zh' ? '註冊新帳號（隨機分系與年級）' : 'Create Account'}
            </button>
            <div className="flex justify-center gap-2 text-[11px]">
              <button type="button" onClick={() => setLoginForm({ studentId: 'B11317001', password: '123', name: '' })} className="text-blue-600 hover:underline font-medium">應外二技3年級</button>
              <span>|</span>
              <button type="button" onClick={() => setLoginForm({ studentId: 'B11317002', password: '123', name: '' })} className="text-indigo-600 hover:underline font-medium">應外四技2年級</button>
              <span>|</span>
              <button type="button" onClick={() => setLoginForm({ studentId: 'B11315001', password: '123', name: '' })} className="text-emerald-600 hover:underline font-medium">資工四技3年級</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen flex flex-col font-sans transition-colors ${
        isLight ? 'bg-slate-100 text-slate-900' : 'bg-slate-950 text-slate-100'
      }`}
    >
      {/* 1. 超明顯頂部置中成功/錯誤提示橫幅 */}
      {notification && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 w-full max-w-xl px-4">
          <div className={`px-6 py-4 rounded-2xl shadow-2xl flex items-center justify-center gap-3 border-2 backdrop-blur-md animate-bounce ${
            notification.type === 'error' ? 'bg-red-600 border-red-300 text-white' :
            notification.type === 'success' ? 'bg-emerald-600 border-emerald-300 text-white' :
            'bg-blue-600 border-blue-300 text-white'
          }`}>
            {notification.type === 'error' ? <AlertCircle className="w-6 h-6 shrink-0" /> : <CheckCircle className="w-6 h-6 shrink-0" />}
            <span className="text-base font-bold text-center">{notification.message}</span>
          </div>
        </div>
      )}

      {/* 頂部導覽列 */}
      <header className={`border-b sticky top-0 z-40 transition-colors ${
        isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-900 border-slate-800'
      }`}>
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-xl shadow-md shadow-blue-600/30">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-black text-xl tracking-wider">TAT Ultra Max</h1>
              <span className="text-[11px] opacity-60 hidden sm:inline">{t.subtitle}</span>
            </div>
          </div>

          <div className="hidden xl:flex items-center gap-2 text-xs">
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border ${
              systemPhase === 1
                ? (isLight ? 'bg-amber-50 text-amber-800 border-amber-300' : 'bg-amber-500/10 text-amber-400 border-amber-500/30')
                : (isLight ? 'bg-purple-50 text-purple-800 border-purple-300' : 'bg-purple-500/10 text-purple-400 border-purple-500/30')
            }`}>
              <Lock className="w-3.5 h-3.5" />
              <span className="font-semibold">{systemPhase === 1 ? t.phase1Badge : t.phase2Badge}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* 字體大小切換：小 12px / 中 15px / 大 20px */}
            <div className={`hidden sm:flex items-center rounded-lg border p-0.5 text-xs ${
              isLight ? 'bg-slate-100 border-slate-300' : 'bg-slate-800 border-slate-700'
            }`}>
              <Type className="w-3.5 h-3.5 mx-1.5 opacity-60" />
              {[
                { id: 'sm', label: '小' },
                { id: 'md', label: '中' },
                { id: 'lg', label: '大' }
              ].map((sz) => (
                <button
                  key={sz.id}
                  onClick={() => setFontSize(sz.id)}
                  className={`px-2 py-1 rounded font-semibold transition ${
                    fontSize === sz.id ? 'bg-blue-600 text-white' : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  {sz.label}
                </button>
              ))}
            </div>

            {/* 白色 / 深色介面切換 */}
            <button
              onClick={() => setTheme(isLight ? 'dark' : 'light')}
              className={`p-2 rounded-lg border transition ${
                isLight ? 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200' : 'bg-slate-800 border-slate-700 text-amber-400 hover:bg-slate-700'
              }`}
              title={isLight ? '切換為深色模式' : '切換為白色模式'}
            >
              {isLight ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            {/* 中英雙語切換 */}
            <button
              onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')}
              className={`flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border transition ${
                isLight ? 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200' : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
              }`}
            >
              <Globe className="w-3.5 h-3.5 text-blue-500" />
              <span className="font-semibold">{lang === 'zh' ? 'EN' : '中文'}</span>
            </button>

            {/* 用戶資訊（含科系、學制與年級） */}
            <div className={`flex items-center gap-2 text-xs sm:text-sm px-3 py-1.5 rounded-lg border ${
              isLight ? 'bg-slate-100 border-slate-300 text-slate-800' : 'bg-slate-800 border-slate-700 text-slate-200'
            }`}>
              <User className="w-4 h-4 text-blue-500 shrink-0" />
              <span className="hidden md:inline font-medium">{currentUser.name}</span>
              <span className={`px-2 py-0.5 text-xs rounded border font-bold ${
                isLight ? 'bg-blue-100 text-blue-800 border-blue-300' : 'bg-blue-600/20 text-blue-400 border-blue-500/30'
              }`}>
                {lang === 'zh'
                  ? `${currentUser.dept} ‧ ${currentUser.program}${currentUser.grade || 3}年級`
                  : `${currentUser.deptEn} (${currentUser.programEn} Yr ${currentUser.grade || 3})`}
              </span>
            </div>

            <button
              onClick={handleLogout}
              className="opacity-60 hover:opacity-100 hover:text-red-500 p-2 rounded-lg transition"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* 主內容區 */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6">
        <div className={`flex flex-wrap items-center justify-between border-b mb-6 gap-2 ${
          isLight ? 'border-slate-300' : 'border-slate-800'
        }`}>
          <div className="flex space-x-2">
            <button
              onClick={() => setActiveTab('courses')}
              className={`flex items-center gap-2 px-4 py-3 font-medium text-sm border-b-2 transition ${
                activeTab === 'courses'
                  ? (isLight ? 'border-blue-600 text-blue-700' : 'border-blue-500 text-blue-400')
                  : 'border-transparent opacity-60 hover:opacity-100'
              }`}
            >
              <Search className="w-4 h-4" /> {t.tabSearch}
            </button>
            <button
              onClick={() => setActiveTab('audit')}
              className={`flex items-center gap-2 px-4 py-3 font-medium text-sm border-b-2 transition ${
                activeTab === 'audit'
                  ? (isLight ? 'border-blue-600 text-blue-700' : 'border-blue-500 text-blue-400')
                  : 'border-transparent opacity-60 hover:opacity-100'
              }`}
            >
              <Award className="w-4 h-4" /> {t.tabAudit}
            </button>
          </div>

          {/* 選課介面即時顯示「本學期已選學分」避免超修 */}
          <div className={`mb-2 sm:mb-0 px-3.5 py-1.5 rounded-full text-xs font-bold border flex items-center gap-2 ${
            creditStats.semesterTotalCredits > 25
              ? (isLight ? 'bg-red-100 text-red-800 border-red-300' : 'bg-red-500/20 text-red-400 border-red-500/40')
              : (isLight ? 'bg-blue-100 text-blue-800 border-blue-300' : 'bg-blue-500/15 text-blue-400 border-blue-500/30')
          }`}>
            <span>{lang === 'zh' ? '本學期已選學分：' : 'Current Semester Credits: '}</span>
            <span className="text-sm font-mono">{creditStats.semesterTotalCredits} {t.creditsUnit}</span>
            {creditStats.semesterTotalCredits > 25 && (
              <span className="text-[10px] bg-red-600 text-white px-1.5 py-0.5 rounded">超修警告</span>
            )}
          </div>
        </div>

        {/* 分頁一：雙系統整合查加選 + 右側即時課表並排 */}
        {activeTab === 'courses' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* 左側 7 欄：查詢與選課區 */}
            <div className="xl:col-span-7 space-y-5">
              {/* 三大課程分類按鈕 */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  onClick={() => setMainCategoryTab('DEPT')}
                  className={`p-3.5 rounded-xl border font-bold text-left transition ${
                    mainCategoryTab === 'DEPT'
                      ? (isLight ? 'bg-blue-50 border-blue-500 text-blue-800 shadow-md' : 'bg-blue-600/20 border-blue-500 text-blue-400 shadow-lg')
                      : (isLight ? 'bg-white border-slate-200 text-slate-600 hover:border-slate-300' : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700')
                  }`}
                >
                  <div className="text-sm">{t.catDeptTitle}</div>
                  <div className="text-[11px] font-normal opacity-80 mt-1">{t.catDeptDesc}</div>
                </button>

                <button
                  onClick={() => setMainCategoryTab('GEN')}
                  className={`p-3.5 rounded-xl border font-bold text-left transition ${
                    mainCategoryTab === 'GEN'
                      ? (isLight ? 'bg-emerald-50 border-emerald-500 text-emerald-800 shadow-md' : 'bg-emerald-600/20 border-emerald-500 text-emerald-400 shadow-lg')
                      : (isLight ? 'bg-white border-slate-200 text-slate-600 hover:border-slate-300' : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700')
                  }`}
                >
                  <div className="text-sm">{t.catGenTitle}</div>
                  <div className="text-[11px] font-normal opacity-80 mt-1">{t.catGenDesc}</div>
                </button>

                <button
                  onClick={() => setMainCategoryTab('ALL_SCHOOL')}
                  className={`p-3.5 rounded-xl border font-bold text-left transition ${
                    mainCategoryTab === 'ALL_SCHOOL'
                      ? (isLight ? 'bg-purple-50 border-purple-500 text-purple-800 shadow-md' : 'bg-purple-600/20 border-purple-500 text-purple-400 shadow-lg')
                      : (isLight ? 'bg-white border-slate-200 text-slate-600 hover:border-slate-300' : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700')
                  }`}
                >
                  <div className="text-sm">{t.catAllTitle}</div>
                  <div className="text-[11px] font-normal opacity-80 mt-1">{t.catAllDesc}</div>
                </button>
              </div>

              {/* 通識課程 A-F 向度篩選列 */}
              {mainCategoryTab === 'GEN' && (
                <div className={`p-3.5 rounded-xl border flex items-center gap-2 flex-wrap ${
                  isLight ? 'bg-white border-emerald-200' : 'bg-slate-900/90 border-emerald-900/40'
                }`}>
                  <span className={`text-xs font-semibold flex items-center gap-1 mr-1 ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}>
                    <Filter className="w-3.5 h-3.5" /> {lang === 'zh' ? '通識向度：' : 'Dimensions:'}
                  </span>
                  {GEN_DIMENSIONS.map((dim) => (
                    <button
                      key={dim.id}
                      onClick={() => setSelectedDimension(dim.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition ${
                        selectedDimension === dim.id
                          ? 'bg-emerald-600 border-emerald-500 text-white'
                          : isLight ? 'bg-slate-50 border-slate-200 text-slate-700' : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      {lang === 'zh' ? dim.zh : dim.en}
                    </button>
                  ))}
                </div>
              )}

              {/* 全校課程科系次篩選列（顯示各系科目數量） */}
              {mainCategoryTab === 'ALL_SCHOOL' && (
                <div className={`p-3.5 rounded-xl border flex items-center gap-2 flex-wrap ${
                  isLight ? 'bg-white border-purple-200' : 'bg-slate-900/90 border-purple-900/40'
                }`}>
                  <span className={`text-xs font-semibold flex items-center gap-1 mr-1 ${isLight ? 'text-purple-700' : 'text-purple-400'}`}>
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
                          : isLight ? 'bg-slate-50 border-slate-200 text-slate-700' : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      {lang === 'zh' ? sub.zh : sub.en} ({getDeptCount(sub.id)})
                    </button>
                  ))}
                </div>
              )}

              {/* 搜尋框 */}
              <div className="relative">
                <Search className="w-5 h-5 absolute left-3.5 top-3 opacity-40" />
                <input
                  type="text"
                  placeholder={t.searchPlaceholder}
                  className={`w-full border rounded-xl pl-11 pr-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 ${
                    isLight ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-900 border-slate-800 text-white'
                  }`}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              {/* 課程時間篩選列（星期幾 + 早/午/晚時段） */}
              <div className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                isLight ? 'bg-white border-slate-200' : 'bg-slate-900/80 border-slate-800'
              }`}>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-semibold opacity-70 mr-1">
                    {lang === 'zh' ? '星期：' : 'Day:'}
                  </span>
                  {[
                    { id: 'ALL', zh: '全部', en: 'All' },
                    { id: '1', zh: '週一', en: 'Mon' },
                    { id: '2', zh: '週二', en: 'Tue' },
                    { id: '3', zh: '週三', en: 'Wed' },
                    { id: '4', zh: '週四', en: 'Thu' },
                    { id: '5', zh: '週五', en: 'Fri' }
                  ].map((d) => (
                    <button
                      key={d.id}
                      onClick={() => setSelectedDay(d.id)}
                      className={`px-2 py-1 rounded-md text-xs font-medium border transition ${
                        selectedDay === d.id
                          ? 'bg-blue-600 border-blue-500 text-white'
                          : isLight ? 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100' : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {lang === 'zh' ? d.zh : d.en}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-semibold opacity-70 mr-1">
                    {lang === 'zh' ? '時段：' : 'Time:'}
                  </span>
                  {[
                    { id: 'ALL', zh: '全部', en: 'All' },
                    { id: 'MORNING', zh: '上午 (1-4)', en: 'Morning' },
                    { id: 'AFTERNOON', zh: '下午 (5-10)', en: 'Afternoon' },
                    { id: 'NIGHT', zh: '夜間 (A-D)', en: 'Night' }
                  ].map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setSelectedPeriodGroup(p.id)}
                      className={`px-2 py-1 rounded-md text-xs font-medium border transition ${
                        selectedPeriodGroup === p.id
                          ? 'bg-indigo-600 border-indigo-500 text-white'
                          : isLight ? 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100' : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {lang === 'zh' ? p.zh : p.en}
                    </button>
                  ))}
                </div>
              </div>

              {/* 課程卡片列表 */}
              {isLoadingCourses ? (
                <div className="flex flex-col items-center justify-center py-16 opacity-60">
                  <Loader2 className="w-8 h-8 animate-spin text-blue-500 mb-3" />
                </div>
              ) : filteredCourses.length === 0 ? (
                <div className="text-center py-12 opacity-60 border border-dashed rounded-xl text-sm">
                  {lang === 'zh' ? '找不到符合條件的課程' : 'No matching courses found'}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredCourses.map((course) => {
                    const enrollment = userEnrollments.find((e) => e.courseId === course.id);
                    const isLocked = systemPhase === 1 && course.isNtuSystem;
                    const currentEnrolled = (course.enrolled || 30) + (enrollment ? 1 : 0);
                    const capacity = course.capacity || 50;
                    const isOverQuota = currentEnrolled > capacity;
                    const dimObj = course.dimension ? GEN_DIMENSIONS.find((d) => d.id === course.dimension) : null;

                    return (
                      <div
                        key={course.id}
                        className={`border rounded-xl p-4 flex flex-col justify-between transition ${
                          isLight
                            ? course.isNtuSystem ? 'bg-purple-50/70 border-purple-200' : 'bg-white border-slate-200 shadow-sm'
                            : course.isNtuSystem ? 'bg-gradient-to-br from-slate-900 to-purple-950/20 border-purple-900/60' : 'bg-slate-900 border-slate-800'
                        }`}
                      >
                        <div>
                          <div className="flex justify-between items-start gap-2 mb-2">
                            <span className={`text-xs font-mono px-2 py-0.5 rounded ${
                              isLight ? 'bg-slate-100 text-slate-700' : 'bg-slate-800 text-slate-300'
                            }`}>
                              {course.code}
                            </span>
                            <div className="flex flex-wrap gap-1 justify-end">
                              {dimObj && (
                                <span className={`text-[11px] font-medium px-2 py-0.5 rounded border ${
                                  isLight ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                                }`}>
                                  {lang === 'zh' ? `${dimObj.id} 向度` : `Dim ${dimObj.id}`}
                                </span>
                              )}
                              {course.isNtuSystem ? (
                                <span className={`text-[11px] font-medium px-2 py-0.5 rounded border ${
                                  isLight ? 'bg-purple-100 text-purple-800 border-purple-300' : 'bg-purple-500/20 text-purple-400 border-purple-500/30'
                                }`}>
                                  {lang === 'zh' ? '臺大系統課' : 'NTU System'}
                                </span>
                              ) : (
                                <span className={`text-[11px] font-medium px-2 py-0.5 rounded border ${
                                  isLight ? 'bg-blue-100 text-blue-800 border-blue-300' : 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                                }`}>
                                  {course.type}
                                </span>
                              )}
                            </div>
                          </div>

                          <h3 className="font-bold text-base mb-1">
                            {lang === 'zh' ? course.title : (course.titleEn || course.title)}
                          </h3>
                          <p className="text-xs opacity-75 mb-3">
                            {lang === 'zh' ? `${course.dept} ‧ ${course.teacher}` : `${course.deptEn || course.dept} · ${course.teacherEn || course.teacher}`}
                          </p>

                          <div className="space-y-1.5 text-xs mb-3">
                            <div className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg border ${
                              isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800/80'
                            }`}>
                              <span className="flex items-center gap-1.5 opacity-75">
                                <Users className="w-3.5 h-3.5 text-blue-500" />
                                {t.enrolledLabel}
                              </span>
                              <span className={`font-mono font-bold ${
                                isOverQuota
                                  ? (isLight ? 'text-amber-700' : 'text-amber-400')
                                  : (isLight ? 'text-emerald-700' : 'text-emerald-400')
                              }`}>
                                {currentEnrolled} / {capacity}
                                {isOverQuota && (
                                  <span className={`ml-1.5 text-[10px] px-1.5 py-0.5 rounded ${
                                    isLight ? 'bg-amber-100 text-amber-800' : 'bg-amber-500/20 text-amber-400'
                                  }`}>
                                    {t.overQuota}
                                  </span>
                                )}
                              </span>
                            </div>

                            <div className="flex items-center justify-between px-1 pt-1 opacity-80">
                              <span className="flex items-center gap-1.5">
                                <Calendar className="w-3.5 h-3.5 shrink-0" />
                                <span>
                                  {lang === 'zh' ? course.time : (course.timeEn || course.time)}{' '}
                                  <span className={`font-semibold ${isLight ? 'text-blue-700' : 'text-blue-400'}`}>
                                    {formatPeriodLabel(course.timeSlot, lang)}
                                  </span>
                                </span>
                              </span>
                              <span className="font-semibold shrink-0 ml-2">
                                {course.credits} {t.creditsUnit}
                              </span>
                            </div>
                          </div>

                          {course.isNtuSystem && (
                            <div className={`mb-3 p-2.5 rounded-lg border text-[11px] flex items-start gap-2 ${
                              isLight ? 'bg-amber-50 border-amber-300 text-amber-900' : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                            }`}>
                              <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                              <span>{lang === 'zh' ? course.creditNote : (course.creditNoteEn || course.creditNote)}</span>
                            </div>
                          )}
                        </div>

                        <button
                          onClick={() => (enrollment ? requestDropCourse(course) : requestAddCourse(course))}
                          className={`w-full py-2 rounded-lg font-medium text-xs flex items-center justify-center gap-1.5 transition ${
                            enrollment?.status === 'confirmed'
                              ? (isLight ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 hover:bg-red-100 hover:text-red-800 hover:border-red-300' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 hover:bg-red-500/20 hover:text-red-400 hover:border-red-500/40')
                              : enrollment?.status === 'pending'
                              ? (isLight ? 'bg-amber-100 text-amber-800 border border-amber-300 hover:bg-red-100 hover:text-red-800' : 'bg-amber-500/20 text-amber-400 border border-amber-500/40 hover:bg-red-500/20 hover:text-red-400')
                              : enrollment?.status === 'lost'
                              ? (isLight ? 'bg-red-100 text-red-800 border border-red-300' : 'bg-red-500/20 text-red-400 border border-red-500/40')
                              : isLocked
                              ? (isLight ? 'bg-slate-200 text-slate-500 cursor-not-allowed border border-slate-300' : 'bg-slate-500/20 opacity-50 cursor-not-allowed border border-slate-500/30')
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

            {/* 右側 5 欄：個人即時課表（擴充至第 10 節 + 夜間 A-D 節，點擊看 Syllabus） */}
            <div className={`xl:col-span-5 border rounded-xl p-4 sticky top-20 ${
              isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-900 border-slate-800'
            }`}>
              <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                <h2 className="text-sm font-bold flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-blue-500" /> {t.liveScheduleTitle}
                </h2>
                <div className="flex items-center gap-2 text-[10px]">
                  <span className={`flex items-center gap-1 font-semibold ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}>
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span> {lang === 'zh' ? '正式選上' : 'Confirmed'}
                  </span>
                  <span className={`flex items-center gap-1 font-semibold ${isLight ? 'text-amber-700' : 'text-amber-400'}`}>
                    <span className="w-2 h-2 rounded-full bg-amber-500"></span> {lang === 'zh' ? '登記抽籤' : 'Pending'}
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto max-h-[75vh] overflow-y-auto">
                <table className="w-full border-collapse text-center text-xs">
                  <thead>
                    <tr className={`border-b sticky top-0 z-10 ${
                      isLight ? 'bg-slate-100 border-slate-200 text-slate-700' : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}>
                      <th className="py-2 px-1 w-14">節次</th>
                      {t.days.map((d) => (
                        <th key={d} className="py-2 px-1">{d}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className={isLight ? 'divide-y divide-slate-200' : 'divide-y divide-slate-800/50'}>
                    {PERIOD_SLOTS.map((slot) => (
                      <tr key={slot.id} className={slot.id >= 11 ? (isLight ? 'bg-indigo-50/60' : 'bg-indigo-950/20') : ''}>
                        <td className={`py-2 font-mono text-[10px] font-bold ${
                          isLight ? 'bg-slate-50 text-slate-600' : 'bg-slate-950 text-slate-400'
                        }`}>
                          {slot.label}
                        </td>
                        {[1, 2, 3, 4, 5].map((day) => {
                          const activeEnrolls = userEnrollments.filter((e) => e.status !== 'lost');
                          const matchedEnroll = activeEnrolls.find((e) => {
                            const c = courses.find((course) => course.id === e.courseId);
                            return c && c.timeSlot?.day === day && slot.id >= c.timeSlot.start && slot.id <= c.timeSlot.end;
                          });
                          const matchedCourse = matchedEnroll
                            ? courses.find((c) => c.id === matchedEnroll.courseId)
                            : null;

                          return (
                            <td key={day} className={`p-1 h-11 border-l w-1/5 ${isLight ? 'border-slate-200' : 'border-slate-800/50'}`}>
                              {matchedCourse ? (
                                <div
                                  onClick={() => setSyllabusModal({ course: matchedCourse, enrollment: matchedEnroll })}
                                  title={lang === 'zh' ? '點擊查看課程大綱 (Syllabus)' : 'Click to view Syllabus'}
                                  className={`p-1 rounded text-[10px] font-medium h-full flex flex-col justify-center cursor-pointer transition hover:scale-[1.03] ${
                                    matchedEnroll.status === 'confirmed'
                                      ? (isLight ? 'bg-emerald-100 border border-emerald-400 text-emerald-900' : 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-200')
                                      : (isLight ? 'bg-amber-100 border border-amber-400 text-amber-900' : 'bg-amber-500/20 border border-amber-500/40 text-amber-200')
                                  }`}
                                >
                                  <div className="font-bold line-clamp-1">
                                    {lang === 'zh' ? matchedCourse.title : (matchedCourse.titleEn || matchedCourse.title)}
                                  </div>
                                  <div className="text-[9px] opacity-80">
                                    {matchedEnroll.status === 'confirmed' ? (lang === 'zh' ? '點我看大綱' : 'Syllabus') : (lang === 'zh' ? '待抽籤' : 'Lottery')}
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
          <div className={`border rounded-xl p-6 max-w-4xl mx-auto ${
            isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-900 border-slate-800'
          }`}>
            <h2 className="text-lg font-bold mb-2 flex items-center gap-2">
              <Award className="w-5 h-5 text-blue-500" /> {t.auditTitle}（{currentUser.dept} ‧ {currentUser.program}{currentUser.grade || 3}年級）
            </h2>

            {creditStats.ntuCredits > 0 && (
              <div className={`mb-5 p-3.5 rounded-xl border text-xs flex items-center gap-2.5 ${
                isLight ? 'bg-amber-50 border-amber-300 text-amber-900' : 'bg-amber-500/10 border-amber-500/30 text-amber-200'
              }`}>
                <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
                <span>{t.ntuAuditWarning.replace('{n}', creditStats.ntuCredits)}</span>
              </div>
            )}

            <div className={`border rounded-xl p-6 mb-6 ${
              isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'
            }`}>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-semibold opacity-80">{t.totalProgress}</span>
                <span className={`text-xl font-mono font-bold ${isLight ? 'text-blue-700' : 'text-blue-400'}`}>
                  {creditStats.total.current} / {creditStats.total.target} {t.creditsUnit}
                </span>
              </div>
              <div className={`w-full rounded-full h-3 overflow-hidden ${isLight ? 'bg-slate-200' : 'bg-slate-800'}`}>
                <div
                  className="bg-blue-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, (creditStats.total.current / creditStats.total.target) * 100)}%` }}
                />
              </div>
              <p className="text-xs opacity-75 mt-3">
                {t.remainingText} <span className={`font-bold text-sm ${isLight ? 'text-amber-700' : 'text-amber-400'}`}>{Math.max(0, creditStats.total.target - creditStats.total.current)}</span> {t.creditsUnit}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className={`p-4 rounded-xl border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'}`}>
                <h4 className="text-sm font-semibold opacity-80 mb-2">{lang === 'zh' ? '系訂必修' : 'Dept. Required'}</h4>
                <div className="text-2xl font-bold mb-2">
                  {creditStats.deptReq.done + creditStats.deptReq.pending} <span className="text-xs opacity-60 font-normal">/ {creditStats.deptReq.target}</span>
                </div>
                <div className="text-xs opacity-80 space-y-1">
                  <div>{lang === 'zh' ? '歷年已修：' : 'Completed: '}{creditStats.deptReq.done}</div>
                  <div className={`font-semibold ${isLight ? 'text-blue-700' : 'text-blue-400'}`}>{lang === 'zh' ? '本學期已選學分：' : 'Current Credits: '}+{creditStats.deptReq.pending}</div>
                  <div className={`pt-1 ${isLight ? 'text-amber-700 font-medium' : 'text-amber-400'}`}>{lang === 'zh' ? '尚缺：' : 'Remaining: '}{Math.max(0, creditStats.deptReq.target - (creditStats.deptReq.done + creditStats.deptReq.pending))}</div>
                </div>
              </div>

              <div className={`p-4 rounded-xl border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'}`}>
                <h4 className="text-sm font-semibold opacity-80 mb-2">{lang === 'zh' ? '系訂與自由選修' : 'Dept. & Free Electives'}</h4>
                <div className="text-2xl font-bold mb-2">
                  {creditStats.deptEle.done + creditStats.deptEle.pending} <span className="text-xs opacity-60 font-normal">/ {creditStats.deptEle.target}</span>
                </div>
                <div className="text-xs opacity-80 space-y-1">
                  <div>{lang === 'zh' ? '歷年已修：' : 'Completed: '}{creditStats.deptEle.done}</div>
                  <div className={`font-semibold ${isLight ? 'text-blue-700' : 'text-blue-400'}`}>{lang === 'zh' ? '本學期已選學分：' : 'Current Credits: '}+{creditStats.deptEle.pending}</div>
                  <div className={`pt-1 ${isLight ? 'text-amber-700 font-medium' : 'text-amber-400'}`}>{lang === 'zh' ? '尚缺：' : 'Remaining: '}{Math.max(0, creditStats.deptEle.target - (creditStats.deptEle.done + creditStats.deptEle.pending))}</div>
                </div>
              </div>

              <div className={`p-4 rounded-xl border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'}`}>
                <h4 className="text-sm font-semibold opacity-80 mb-2">{lang === 'zh' ? '通識課程' : 'General Education'}</h4>
                <div className="text-2xl font-bold mb-2">
                  {creditStats.genEdu.done + creditStats.genEdu.pending} <span className="text-xs opacity-60 font-normal">/ {creditStats.genEdu.target}</span>
                </div>
                <div className="text-xs opacity-80 space-y-1">
                  <div>{lang === 'zh' ? '歷年已修：' : 'Completed: '}{creditStats.genEdu.done}</div>
                  <div className={`font-semibold ${isLight ? 'text-blue-700' : 'text-blue-400'}`}>{lang === 'zh' ? '本學期已選學分：' : 'Current Credits: '}+{creditStats.genEdu.pending}</div>
                  <div className={`pt-1 ${isLight ? 'text-amber-700 font-medium' : 'text-amber-400'}`}>{lang === 'zh' ? '尚缺：' : 'Remaining: '}{Math.max(0, creditStats.genEdu.target - (creditStats.genEdu.done + creditStats.genEdu.pending))}</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* 右下角 Demo 示範控制台按鈕 */}
      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={() => setShowAdminModal(true)}
          className={`border px-4 py-3 rounded-full shadow-2xl flex items-center gap-2 text-xs font-semibold transition ${
            isLight ? 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50' : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
          }`}
        >
          <Settings className="w-4 h-4 text-blue-500" />
          <span>{t.demoBtn}</span>
        </button>
      </div>

      {/* Modal 1: 加退選二次確認視窗 */}
      {confirmAction && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`border rounded-2xl p-6 max-w-sm w-full shadow-2xl space-y-4 ${
            isLight ? 'bg-white border-slate-200 text-slate-900' : 'bg-slate-900 border-slate-700 text-white'
          }`}>
            <h3 className="font-bold text-lg flex items-center gap-2">
              {confirmAction.type === 'add' ? <CheckCircle className="w-5 h-5 text-blue-500" /> : <AlertTriangle className="w-5 h-5 text-red-500" />}
              {confirmAction.type === 'add'
                ? (lang === 'zh' ? '確認加選 / 登記課程' : 'Confirm Enrollment')
                : (lang === 'zh' ? '確認退選課程' : 'Confirm Drop Course')}
            </h3>
            <p className="text-sm opacity-80">
              {confirmAction.type === 'add'
                ? (lang === 'zh' ? `確定要加選「${confirmAction.course.title}」嗎？` : `Add "${confirmAction.course.titleEn || confirmAction.course.title}"?`)
                : (lang === 'zh' ? `確定要從課表退選「${confirmAction.course.title}」嗎？` : `Drop "${confirmAction.course.titleEn || confirmAction.course.title}"?`)}
            </p>
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setConfirmAction(null)}
                className="flex-1 py-2 rounded-lg text-sm font-medium border border-slate-500/30 opacity-80 hover:opacity-100"
              >
                {lang === 'zh' ? '取消' : 'Cancel'}
              </button>
              <button
                onClick={() => confirmAction.type === 'add' ? executeAddCourse(confirmAction.course) : executeDropCourse(confirmAction.course)}
                className={`flex-1 py-2 rounded-lg text-sm font-bold text-white ${
                  confirmAction.type === 'add' ? 'bg-blue-600 hover:bg-blue-500' : 'bg-red-600 hover:bg-red-500'
                }`}
              >
                {lang === 'zh' ? '確定' : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: 衝堂 Jump Scare 警示視窗 */}
      {conflictAlert && (
        <div className="fixed inset-0 bg-red-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-red-900 border-4 border-red-400 rounded-2xl p-6 max-w-md w-full shadow-2xl text-white space-y-4 animate-pulse">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-10 h-10 text-yellow-300 shrink-0" />
              <div>
                <h3 className="font-black text-xl tracking-wide text-yellow-300">
                  {lang === 'zh' ? '⚠️ 嚴重衝堂警告！' : '⚠️ TIME CONFLICT ALERT!'}
                </h3>
                <p className="text-xs text-red-200">
                  {lang === 'zh' ? '系統已阻擋本次加選，請檢查重疊時段' : 'Enrollment blocked due to overlapping schedule'}
                </p>
              </div>
            </div>
            <div className="bg-black/40 p-4 rounded-xl text-sm space-y-2 border border-red-500/50">
              <div><span className="text-red-300">欲加選：</span><span className="font-bold">{conflictAlert.newCourse.title}</span> ({conflictAlert.newCourse.time})</div>
              <div><span className="text-yellow-300">衝堂課程：</span><span className="font-bold">{conflictAlert.existingCourse.title}</span> ({conflictAlert.existingCourse.time})</div>
            </div>
            <button
              onClick={() => setConflictAlert(null)}
              className="w-full py-2.5 bg-white text-red-900 font-black rounded-xl hover:bg-red-100 transition"
            >
              {lang === 'zh' ? '我知道了，返回課表' : 'Got it'}
            </button>
          </div>
        </div>
      )}

      {/* Modal 3: 通識課程上限警示視窗（最多 2 門 / 同向度限 1 門） */}
      {genLimitAlert && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`border-2 border-amber-500 rounded-2xl p-6 max-w-sm w-full shadow-2xl space-y-4 ${
            isLight ? 'bg-white text-slate-900' : 'bg-slate-900 text-white'
          }`}>
            <div className="flex items-center gap-2 text-amber-500">
              <AlertTriangle className="w-7 h-7 shrink-0" />
              <h3 className="font-bold text-lg">
                {genLimitAlert.type === 'dimension'
                  ? (lang === 'zh' ? '同向度通識限選 1 門' : 'Dimension Limit Reached')
                  : (lang === 'zh' ? '通識選修已達上限' : 'Gen-Ed Limit Reached')}
              </h3>
            </div>
            <p className="text-sm opacity-85 leading-relaxed">
              {genLimitAlert.type === 'dimension'
                ? (lang === 'zh'
                    ? `依據選課規定，通識課程同一向度（${genLimitAlert.dimension} 向度）每學期只能選修 1 堂。您目前已選修「${genLimitAlert.existingCourse?.title}」，無法重複加選同向度課程！`
                    : `You can only take 1 General Education course per dimension (Dim ${genLimitAlert.dimension}). You already enrolled in "${genLimitAlert.existingCourse?.titleEn || genLimitAlert.existingCourse?.title}".`)
                : (lang === 'zh'
                    ? '依據台科大選課規定，通識課程每學期最多限修 2 門（共 4 堂 / 4 學分）。您目前已選滿 2 門通識課，無法再繼續加選！'
                    : 'You can only enroll in a maximum of 2 General Education courses (4 credits) per semester.')}
            </p>
            <button
              onClick={() => setGenLimitAlert(false)}
              className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-white font-bold rounded-xl"
            >
              {lang === 'zh' ? '確定' : 'OK'}
            </button>
          </div>
        </div>
      )}

      {/* Modal 4: 課表點擊查看 Syllabus 課程大綱視窗 */}
      {syllabusModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`border rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4 ${
            isLight ? 'bg-white border-slate-200 text-slate-900' : 'bg-slate-900 border-slate-700 text-white'
          }`}>
            <div className="flex justify-between items-start border-b border-slate-500/20 pb-3">
              <div>
                <span className="text-xs font-mono text-blue-600 font-bold">{syllabusModal.course.code}</span>
                <h3 className="font-bold text-lg mt-0.5">
                  {lang === 'zh' ? syllabusModal.course.title : (syllabusModal.course.titleEn || syllabusModal.course.title)}
                </h3>
                <p className="text-xs opacity-75">{syllabusModal.course.dept} ‧ {syllabusModal.course.teacher} ‧ {syllabusModal.course.credits} 學分</p>
              </div>
              <button onClick={() => setSyllabusModal(null)} className="opacity-60 hover:opacity-100 text-lg">✕</button>
            </div>

            <div className="space-y-3 text-sm">
              <div className={`p-3 rounded-xl border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'}`}>
                <div className="text-xs font-bold text-blue-600 flex items-center gap-1.5 mb-1">
                  <FileText className="w-3.5 h-3.5" /> {lang === 'zh' ? '教學目標 (Syllabus)' : 'Course Objective'}
                </div>
                <p className="text-xs opacity-90 leading-relaxed">
                  {syllabusModal.course.syllabus?.objective || '培養本領域之專業核心能力與實務應用技巧。'}
                </p>
              </div>

              <div className={`p-3 rounded-xl border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'}`}>
                <div className="text-xs font-bold text-emerald-600 mb-1">
                  {lang === 'zh' ? '評分方式 (Grading)' : 'Grading Policy'}
                </div>
                <p className="text-xs opacity-90">
                  {syllabusModal.course.syllabus?.grading || '期中考 30% / 期末考 40% / 平時表現 30%'}
                </p>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setSyllabusModal(null)}
                className="flex-1 py-2 rounded-lg text-xs font-semibold border border-slate-500/30"
              >
                {lang === 'zh' ? '關閉' : 'Close'}
              </button>
              <button
                onClick={() => requestDropCourse(syllabusModal.course)}
                className="flex-1 py-2 rounded-lg text-xs font-bold bg-red-600 hover:bg-red-500 text-white"
              >
                {lang === 'zh' ? '退選此課程' : 'Drop Course'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 5: Admin Demo 控制台 */}
      {showAdminModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`border rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4 ${
            isLight ? 'bg-white border-slate-200 text-slate-900' : 'bg-slate-900 border-slate-700 text-white'
          }`}>
            <div className="flex justify-between items-center border-b border-slate-500/20 pb-3">
              <h3 className="font-bold flex items-center gap-2">
                <Settings className="w-5 h-5 text-blue-500" /> 上台報告 Demo 控制面板
              </h3>
              <button onClick={() => setShowAdminModal(false)} className="opacity-60 hover:opacity-100 text-sm">✕</button>
            </div>

            {!isAdminUnlocked ? (
              <div className="space-y-4">
                <p className="text-xs opacity-75">
                  請輸入演示密碼 <code className="text-blue-500 font-mono">admin</code> 解鎖控制台：
                </p>
                <input
                  type="password"
                  placeholder="輸入 admin..."
                  className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500 ${
                    isLight ? 'bg-slate-50 border-slate-300 text-slate-900' : 'bg-slate-950 border-slate-700 text-white'
                  }`}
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
                <div className="p-4 rounded-xl border border-amber-500/30 space-y-2 bg-amber-500/5">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-semibold text-amber-600 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4" /> 初選登記抽籤開獎
                    </span>
                    <button
                      onClick={handleRunLottery}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-600 hover:bg-amber-500 text-white"
                    >
                      一鍵模擬抽籤開獎
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-slate-500/20 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-semibold">選課階段切換</span>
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
                </div>

                <div className="p-4 rounded-xl border border-slate-500/20 space-y-2">
                  <div className="text-xs font-semibold flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-blue-500" /> 測試帳號快速切換
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {registeredUsers.map((u) => (
                      <button
                        key={u.studentId}
                        onClick={() => {
                          setCurrentUser(u);
                          setMainCategoryTab('DEPT');
                          setShowAdminModal(false);
                          showToast(`已切換為：${u.name}（${u.dept} ‧ ${u.program}${u.grade || 3}年級）`, 'info');
                        }}
                        className={`px-2.5 py-1 rounded text-xs border transition ${
                          currentUser.studentId === u.studentId
                            ? 'bg-blue-600/20 border-blue-500 text-blue-600 font-bold'
                            : 'border-slate-500/30 opacity-75 hover:opacity-100'
                        }`}
                      >
                        {u.studentId} ({u.dept} {u.program})
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => setShowAdminModal(false)}
                  className="w-full py-2 rounded-lg text-xs border border-slate-500/30"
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