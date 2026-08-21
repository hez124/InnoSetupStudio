// Inno Setup Script Studio - Master UI Event Controller
document.addEventListener("DOMContentLoaded", function() {
  
  const state = window.InnoState;
  const generator = window.InnoGenerator;
  let isRTL = true;
  let compiledExePath = null;

  // =========================================================================
  // 1. Tab Navigation & Scrolling
  // =========================================================================
  const mainContent = document.getElementById("mainContent");
  const navItems = document.querySelectorAll(".nav-item[data-tab]");
  const tabPanels = document.querySelectorAll(".tab-panel");

  navItems.forEach(item => {
    item.addEventListener("click", () => {
      const tabId = item.getAttribute("data-tab");
      navItems.forEach(n => n.classList.remove("active"));
      tabPanels.forEach(p => p.classList.remove("active"));
      item.classList.add("active");
      const targetPanel = document.getElementById(tabId);
      if (targetPanel) {
        targetPanel.classList.add("active");
        if (mainContent) {
          mainContent.scrollTop = 0;
          mainContent.focus();
        }
      }
    });
  });

  // Global Keyboard Navigation (Arrow Keys, PageUp, PageDown, Home, End, Space)
  document.addEventListener("keydown", (e) => {
    const tag = e.target.tagName ? e.target.tagName.toLowerCase() : "";
    const isEditable = e.target.isContentEditable || tag === "input" || tag === "textarea" || tag === "select";
    if (isEditable) return;

    const activeModal = document.querySelector(".modal-backdrop.active .modal-body");
    const scrollTarget = activeModal || mainContent;
    if (!scrollTarget) return;

    const step = 90;
    const pageStep = Math.max(250, scrollTarget.clientHeight * 0.85);

    if (e.key === "ArrowDown") {
      scrollTarget.scrollBy({ top: step, behavior: "smooth" });
      e.preventDefault();
    } else if (e.key === "ArrowUp") {
      scrollTarget.scrollBy({ top: -step, behavior: "smooth" });
      e.preventDefault();
    } else if (e.key === "PageDown" || (e.key === " " && !e.shiftKey)) {
      scrollTarget.scrollBy({ top: pageStep, behavior: "smooth" });
      e.preventDefault();
    } else if (e.key === "PageUp" || (e.key === " " && e.shiftKey)) {
      scrollTarget.scrollBy({ top: -pageStep, behavior: "smooth" });
      e.preventDefault();
    } else if (e.key === "Home") {
      scrollTarget.scrollTo({ top: 0, behavior: "smooth" });
      e.preventDefault();
    } else if (e.key === "End") {
      scrollTarget.scrollTo({ top: scrollTarget.scrollHeight, behavior: "smooth" });
      e.preventDefault();
    }
  });

  // =========================================================================
  // 2. Modals Management Helpers
  // =========================================================================
  function openModal(modalId) {
    const m = document.getElementById(modalId);
    if (m) m.classList.add("active");
  }

  function closeAllModals() {
    document.querySelectorAll(".modal-backdrop").forEach(m => m.classList.remove("active"));
  }

  document.querySelectorAll(".btnCloseModal").forEach(b => {
    b.addEventListener("click", closeAllModals);
  });

  document.querySelectorAll(".modal-backdrop").forEach(backdrop => {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeAllModals();
    });
  });

  // =========================================================================
  // 3. UI Sync (State -> Form Inputs & Form Inputs -> State)
  // =========================================================================
  function populateFormFromState() {
    const s = state.setup;
    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.value = val !== undefined ? val : "";
    };
    const setChk = (id, bool) => {
      const el = document.getElementById(id);
      if (el) el.checked = Boolean(bool);
    };

    setVal("inp_appName", s.appName);
    setVal("inp_appVersion", s.appVersion);
    setVal("inp_appPublisher", s.appPublisher);
    setVal("inp_appPublisherURL", s.appPublisherURL);
    setVal("inp_appSupportURL", s.appSupportURL);
    setVal("inp_appUpdatesURL", s.appUpdatesURL);
    setVal("inp_appCopyright", s.appCopyright);
    setVal("inp_appId", s.appId);

    setVal("inp_defaultDirName", s.defaultDirName);
    setVal("inp_defaultGroupName", s.defaultGroupName);
    setChk("chk_disableDirPage", s.disableDirPage === "yes");
    setChk("chk_disableProgramGroupPage", s.disableProgramGroupPage === "yes");
    setChk("chk_disableWelcomePage", s.disableWelcomePage === "yes");
    setChk("chk_allowNoIcons", s.allowNoIcons === "yes");

    setVal("sel_privilegesRequired", s.privilegesRequired || "admin");
    setVal("sel_architecturesAllowed", s.architecturesAllowed || "x64compatible");
    setVal("sel_compression", s.compression || "lzma2/ultra64");
    setChk("chk_solidCompression", s.solidCompression === "yes");
    setChk("chk_closeApplications", s.closeApplications === "yes");
    setChk("chk_restartApplications", s.restartApplications === "yes");

    setVal("inp_setupIconFile", s.setupIconFile);
    setVal("sel_wizardStyle", s.wizardStyle || "modern");
    setVal("inp_wizardImageFile", s.wizardImageFile);
    setVal("inp_wizardSmallImageFile", s.wizardSmallImageFile);
    setVal("inp_licenseFile", s.licenseFile);
    setVal("inp_infoBeforeFile", s.infoBeforeFile);
    setVal("inp_infoAfterFile", s.infoAfterFile);

    setVal("inp_mainExeSource", state.mainExeSource || "");
    setVal("inp_mainExeName", state.mainExeName || "MyProgram.exe");

    setVal("inp_outputDir", s.outputDir || "F:\\InnoSetupStudio\\output");
    setVal("inp_outputBaseFilename", s.outputBaseFilename || "MyProgram_Setup_v1.0");

    setVal("txtPascalCode", state.pascalCode || "");
  }

  function updateLivePreview() {
    const getVal = id => document.getElementById(id)?.value || "";
    const getChk = id => document.getElementById(id)?.checked ? "yes" : "no";

    state.setup.appName = getVal("inp_appName") || "برنامجي";
    state.setup.appVersion = getVal("inp_appVersion") || "1.0.0";
    state.setup.appPublisher = getVal("inp_appPublisher");
    state.setup.appPublisherURL = getVal("inp_appPublisherURL");
    state.setup.appSupportURL = getVal("inp_appSupportURL");
    state.setup.appUpdatesURL = getVal("inp_appUpdatesURL");
    state.setup.appCopyright = getVal("inp_appCopyright");
    state.setup.appId = getVal("inp_appId");

    state.setup.defaultDirName = getVal("inp_defaultDirName");
    state.setup.defaultGroupName = getVal("inp_defaultGroupName");
    state.setup.disableDirPage = getChk("chk_disableDirPage");
    state.setup.disableProgramGroupPage = getChk("chk_disableProgramGroupPage");
    state.setup.disableWelcomePage = getChk("chk_disableWelcomePage");
    state.setup.allowNoIcons = getChk("chk_allowNoIcons");

    state.setup.privilegesRequired = getVal("sel_privilegesRequired");
    state.setup.architecturesAllowed = getVal("sel_architecturesAllowed");
    state.setup.compression = getVal("sel_compression");
    state.setup.solidCompression = getChk("chk_solidCompression");
    state.setup.closeApplications = getChk("chk_closeApplications");
    state.setup.restartApplications = getChk("chk_restartApplications");

    state.setup.setupIconFile = getVal("inp_setupIconFile");
    state.setup.wizardStyle = getVal("sel_wizardStyle");
    state.setup.wizardImageFile = getVal("inp_wizardImageFile");
    state.setup.wizardSmallImageFile = getVal("inp_wizardSmallImageFile");
    state.setup.licenseFile = getVal("inp_licenseFile");
    state.setup.infoBeforeFile = getVal("inp_infoBeforeFile");
    state.setup.infoAfterFile = getVal("inp_infoAfterFile");

    state.mainExeSource = getVal("inp_mainExeSource");
    state.mainExeName = getVal("inp_mainExeName") || "MyProgram.exe";

    state.setup.outputDir = getVal("inp_outputDir") || "F:\\InnoSetupStudio\\output";
    state.setup.outputBaseFilename = getVal("inp_outputBaseFilename") || "Setup";

    state.pascalCode = getVal("txtPascalCode");

    const issCode = generator.generateScript(state);
    const codePreview = document.getElementById("codePreviewContent");
    if (codePreview) codePreview.textContent = issCode;
  }

  // Attach live input listeners
  document.querySelectorAll("input, select, textarea").forEach(el => {
    el.addEventListener("input", updateLivePreview);
    el.addEventListener("change", updateLivePreview);
  });

  // =========================================================================
  // 4. Header Actions & Toolbar
  // =========================================================================

  // 4.1 New Project
  const btnNewProject = document.getElementById("btnNewProject");
  if (btnNewProject) {
    btnNewProject.addEventListener("click", () => {
      if (confirm("هل ترغب في بدء مشروع جديد؟ سيتم مسح التغييرات غير المحفوظة.")) {
        if (typeof window.InnoStateReset === "function") window.InnoStateReset();
        populateFormFromState();
        renderAllTables();
        updateLivePreview();
        showToast("تم بدء مشروع تثبيت جديد ونظيف بنجاح", "info");
      }
    });
  }

  // 4.2 Open Projects List Modal
  const btnOpenProjects = document.getElementById("btnOpenProjects");
  if (btnOpenProjects) {
    btnOpenProjects.addEventListener("click", async () => {
      openModal("modalProjects");
      const container = document.getElementById("savedProjectsContainer");
      container.innerHTML = `<div style="text-align:center; padding:20px; color:var(--text-muted);"><i class="fa-solid fa-spinner fa-spin"></i> جاري تحميل المشاريع...</div>`;
      try {
        const res = await fetch("/api/list_projects");
        const data = await res.json();
        if (data.projects && data.projects.length > 0) {
          container.innerHTML = "";
          data.projects.forEach(p => {
            const item = document.createElement("div");
            item.className = "saved-project-item";
            const dateStr = p.lastModified ? new Date(p.lastModified * 1000).toLocaleString("ar-EG") : "";
            item.innerHTML = `
              <div class="project-item-meta">
                <div class="project-item-title"><i class="fa-solid fa-file-code" style="color:var(--primary); margin-inline-end:6px;"></i>${p.name} <span class="badge-ver">v${p.version}</span></div>
                <div class="project-item-date">ملف: ${p.filename} | آخر تعديل: ${dateStr}</div>
              </div>
              <div>
                <button class="btn btn-primary btn-sm btnLoadProjItem" data-file="${p.filename}"><i class="fa-solid fa-folder-open"></i> فتح</button>
              </div>
            `;
            container.appendChild(item);
          });

          container.querySelectorAll(".btnLoadProjItem").forEach(btn => {
            btn.addEventListener("click", async () => {
              const filename = btn.getAttribute("data-file");
              try {
                const loadRes = await fetch("/api/load_project", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ filename })
                });
                const loadData = await loadRes.json();
                if (loadData.data) {
                  if (typeof window.InnoStateLoad === "function") window.InnoStateLoad(loadData.data);
                  populateFormFromState();
                  renderAllTables();
                  updateLivePreview();
                  closeAllModals();
                  showToast(`تم فتح المشروع "${filename}" بنجاح`, "success");
                }
              } catch (e) {
                showToast("تعذر تحميل المشروع المحدد", "danger");
              }
            });
          });
        } else {
          container.innerHTML = `<div style="text-align:center; padding:30px; color:var(--text-muted);"><i class="fa-solid fa-box-open" style="font-size:28px; display:block; margin-bottom:10px;"></i>لا توجد مشاريع محفوظة بعد. انقر على زر "حفظ" لحفظ مشروعك الحالي.</div>`;
        }
      } catch (e) {
        container.innerHTML = `<div style="text-align:center; padding:20px; color:var(--danger);"><i class="fa-solid fa-triangle-exclamation"></i> تعذر الاتصال بالخادم لجلب المشاريع.</div>`;
      }
    });
  }

  // 4.3 Save Project
  const btnSaveProject = document.getElementById("btnSaveProject");
  const modalSaveProject = document.getElementById("modalSaveProject");
  const btnConfirmSaveProject = document.getElementById("btnConfirmSaveProject");
  const inpSaveProjectName = document.getElementById("inpSaveProjectName");

  if (btnSaveProject) {
    btnSaveProject.addEventListener("click", () => {
      updateLivePreview();
      if (inpSaveProjectName) {
        inpSaveProjectName.value = (state.setup.appName || "project").replace(/[\s\/\\]+/g, "_");
      }
      openModal("modalSaveProject");
    });
  }

  if (btnConfirmSaveProject) {
    btnConfirmSaveProject.addEventListener("click", async () => {
      updateLivePreview();
      const projName = inpSaveProjectName?.value || state.setup.appName || "project";
      const payload = Object.assign({}, state, { projectName: projName });
      try {
        const res = await fetch("/api/save_project", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (data.status === "saved") {
          closeAllModals();
          showToast(`تم حفظ المشروع بنجاح: ${data.filename}`, "success");
        } else {
          showToast("تعذر حفظ المشروع", "danger");
        }
      } catch (e) {
        showToast("خطأ في الاتصال بالخادم أثناء الحفظ", "danger");
      }
    });
  }

  // 4.4 Export .iss Script
  const btnExportIss = document.getElementById("btnExportIss");
  if (btnExportIss) {
    btnExportIss.addEventListener("click", async () => {
      updateLivePreview();
      const code = generator.generateScript(state);
      const appName = state.setup.appName || "setup";
      
      // 1. Download in browser
      const blob = new Blob([code], { type: "text/plain;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `${appName.replace(/[\s\/\\]+/g, "_")}.iss`;
      a.click();

      // 2. Save on backend
      try {
        await fetch("/api/export_iss", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ iss_code: code, appName: appName })
        });
      } catch (e) {}

      showToast(`تم تصدير وتحميل ملف السكربت (${appName}.iss) بنجاح`, "success");
    });
  }

  // 4.5 Toggle Language & Theme & Live Preview
  const btnToggleTheme = document.getElementById("btnToggleTheme");
  if (btnToggleTheme) {
    btnToggleTheme.addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme") || "dark";
      const next = cur === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      btnToggleTheme.innerHTML = next === "dark" ? '<i class="fa-solid fa-moon"></i>' : '<i class="fa-solid fa-sun"></i>';
      showToast(next === "dark" ? "تم تفعيل المظهر الداكن" : "تم تفعيل المظهر الفاتح", "info");
    });
  }

  const btnToggleLang = document.getElementById("btnToggleLang");
  if (btnToggleLang) {
    btnToggleLang.addEventListener("click", () => {
      isRTL = !isRTL;
      document.documentElement.setAttribute("dir", isRTL ? "rtl" : "ltr");
      document.documentElement.setAttribute("lang", isRTL ? "ar" : "en");
      showToast(isRTL ? "تم التبديل إلى الواجهة العربية" : "Switched to English interface", "info");
    });
  }

  const btnTogglePreview = document.getElementById("btnTogglePreview");
  const previewPanel = document.getElementById("previewPanel");
  if (btnTogglePreview && previewPanel) {
    btnTogglePreview.addEventListener("click", () => {
      previewPanel.classList.toggle("collapsed");
    });
  }

  // 4.6 Templates Modal Trigger
  const btnOpenTemplates = document.getElementById("btnOpenTemplates");
  if (btnOpenTemplates) {
    btnOpenTemplates.addEventListener("click", () => openModal("modalTemplates"));
  }

  document.querySelectorAll(".template-card").forEach(card => {
    card.addEventListener("click", () => {
      const tmpl = card.getAttribute("data-template");
      loadTemplate(tmpl);
      closeAllModals();
    });
  });

  function loadTemplate(type) {
    if (type === "desktop") {
      state.setup.appName = "DesktopApplication";
      state.setup.wizardStyle = "modern";
      state.setup.compression = "lzma2/ultra64";
      state.setup.disableDirPage = "no";
      state.setup.disableProgramGroupPage = "yes";
      showToast("تم تحميل قالب: برنامج سطح مكتب قياسي", "success");
    } else if (type === "game") {
      state.setup.appName = "MyGame";
      state.setup.wizardStyle = "modern";
      state.setup.compression = "lzma2/ultra64";
      state.setup.solidCompression = "yes";
      const snip = window.InnoPascalSnippets ? window.InnoPascalSnippets.find(s => s.id === "check_vcredist") : null;
      if (snip) state.pascalCode = snip.code;
      showToast("تم تحميل قالب: مثبت لعبة أو تطبيق وسائط", "success");
    } else if (type === "multilang") {
      state.setup.appName = "MultiLangApp";
      state.languages = [
        { id: "lang_ar", name: "arabic", messagesFile: "compiler:Languages\\Arabic.isl", isDefault: true },
        { id: "lang_en", name: "english", messagesFile: "compiler:Default.isl", isDefault: false },
        { id: "lang_fr", name: "french", messagesFile: "compiler:Languages\\French.isl", isDefault: false }
      ];
      showToast("تم تحميل قالب: حزمة متعددة اللغات", "success");
    } else if (type === "silent") {
      state.setup.appName = "CLI_Tool";
      state.setup.disableDirPage = "yes";
      state.setup.disableProgramGroupPage = "yes";
      state.setup.disableWelcomePage = "yes";
      state.setup.disableReadyPage = "yes";
      state.setup.disableFinishedPage = "yes";
      showToast("تم تحميل قالب: أداة بدون واجهة / صامتة", "success");
    }
    populateFormFromState();
    renderAllTables();
    updateLivePreview();
  }

  // =========================================================================
  // 5. Quick Setup Wizard
  // =========================================================================
  const btnQuickWizard = document.getElementById("btnQuickWizard");
  let wizardCurrentStep = 1;

  function showWizardStep(step) {
    wizardCurrentStep = step;
    document.querySelectorAll(".wizard-step-content").forEach((el, idx) => {
      el.style.display = (idx + 1 === step) ? "block" : "none";
    });
    document.querySelectorAll(".wizard-stepper .step-item").forEach((el, idx) => {
      if (idx + 1 === step) el.classList.add("active");
      else el.classList.remove("active");
    });
    const btnPrev = document.getElementById("btnWizPrev");
    const btnNext = document.getElementById("btnWizNext");
    const btnFinish = document.getElementById("btnWizFinish");

    if (btnPrev) btnPrev.style.display = (step > 1) ? "inline-flex" : "none";
    if (btnNext) btnNext.style.display = (step < 3) ? "inline-flex" : "none";
    if (btnFinish) btnFinish.style.display = (step === 3) ? "inline-flex" : "none";
  }

  if (btnQuickWizard) {
    btnQuickWizard.addEventListener("click", () => {
      // Initialize wizard with current state values
      document.getElementById("wiz_appName").value = state.setup.appName || "تطبيقي";
      document.getElementById("wiz_appVersion").value = state.setup.appVersion || "1.0.0";
      document.getElementById("wiz_appPublisher").value = state.setup.appPublisher || "المطور";
      document.getElementById("wiz_appURL").value = state.setup.appPublisherURL || "https://example.com";
      document.getElementById("wiz_mainExe").value = state.mainExeSource || "";
      document.getElementById("wiz_defaultDir").value = state.setup.defaultDirName || "{autopf}\\{#MyAppName}";
      
      showWizardStep(1);
      openModal("modalQuickWizard");
    });
  }

  const btnWizNext = document.getElementById("btnWizNext");
  if (btnWizNext) {
    btnWizNext.addEventListener("click", () => {
      if (wizardCurrentStep < 3) showWizardStep(wizardCurrentStep + 1);
    });
  }

  const btnWizPrev = document.getElementById("btnWizPrev");
  if (btnWizPrev) {
    btnWizPrev.addEventListener("click", () => {
      if (wizardCurrentStep > 1) showWizardStep(wizardCurrentStep - 1);
    });
  }

  const btnWizFinish = document.getElementById("btnWizFinish");
  if (btnWizFinish) {
    btnWizFinish.addEventListener("click", () => {
      state.setup.appName = document.getElementById("wiz_appName").value || "تطبيقي";
      state.setup.appVersion = document.getElementById("wiz_appVersion").value || "1.0.0";
      state.setup.appPublisher = document.getElementById("wiz_appPublisher").value || "المطور";
      state.setup.appPublisherURL = document.getElementById("wiz_appURL").value || "";
      
      const exeSrc = document.getElementById("wiz_mainExe").value;
      if (exeSrc) {
        state.mainExeSource = exeSrc;
        state.mainExeName = exeSrc.split(/\\|\//).pop();
      }
      state.setup.defaultDirName = document.getElementById("wiz_defaultDir").value || "{autopf}\\{#MyAppName}";
      
      const chkDesktop = document.getElementById("wiz_chkDesktop")?.checked;
      const chkPrograms = document.getElementById("wiz_chkPrograms")?.checked;
      const chkRunAfter = document.getElementById("wiz_chkRunAfter")?.checked;
      const chkAdmin = document.getElementById("wiz_chkAdmin")?.checked;

      state.icons = [];
      if (chkPrograms) {
        state.icons.push({
          id: "icon_programs",
          name: "{autoprograms}\\{#MyAppName}",
          filename: "{app}\\{#MyAppExeName}",
          parameters: "",
          workingDir: "{app}",
          flags: ["createonlyiffileexists"],
          tasks: []
        });
      }
      if (chkDesktop) {
        state.icons.push({
          id: "icon_desktop",
          name: "{autodesktop}\\{#MyAppName}",
          filename: "{app}\\{#MyAppExeName}",
          parameters: "",
          workingDir: "{app}",
          flags: ["createonlyiffileexists"],
          tasks: ["desktopicon"]
        });
      }

      if (chkRunAfter) {
        state.run = [{
          id: "run_main",
          filename: "{app}\\{#MyAppExeName}",
          description: "{cm:LaunchProgram,{#StringChange(MyAppName, '&', '&&')}}",
          parameters: "",
          workingDir: "{app}",
          statusMsg: "جاري تشغيل البرنامج...",
          flags: ["postinstall", "nowait", "skipifsilent"],
          tasks: [],
          components: []
        }];
      }

      state.setup.privilegesRequired = chkAdmin ? "admin" : "lowest";

      populateFormFromState();
      renderAllTables();
      updateLivePreview();
      closeAllModals();
      showToast("✔ تم تطبيق خيارات المعالج السريع بنجاح وتوليد السكربت!", "success");
    });
  }

  // =========================================================================
  // 6. System Status Check (ISCC.exe)
  // =========================================================================
  async function checkCompilerStatus() {
    try {
      const res = await fetch("/api/status");
      const data = await res.json();
      const dot = document.getElementById("isccDot");
      const text = document.getElementById("isccStatusText");
      
      if (data.iscc_found) {
        dot.className = "status-dot active";
        text.textContent = "المترجم جاهز: " + (data.iscc_version || "Inno Setup 7");
        text.title = data.iscc_path;
      } else {
        dot.className = "status-dot warning";
        text.textContent = "لم يتم العثور على ISCC.exe";
      }
    } catch (e) {
      console.warn("Status check failed", e);
    }
  }
  checkCompilerStatus();

  // =========================================================================
  // 7. GUID Generator
  // =========================================================================
  const btnGenGuid = document.getElementById("btnGenGuid");
  if (btnGenGuid) {
    btnGenGuid.addEventListener("click", async () => {
      try {
        const res = await fetch("/api/generate_guid");
        const data = await res.json();
        if (data.guid) {
          document.getElementById("inp_appId").value = data.guid;
          updateLivePreview();
          showToast("تم توليد AppId جديد بنجاح", "success");
        }
      } catch (e) {
        const s4 = () => Math.floor((1 + Math.random()) * 0x10000).toString(16).substring(1);
        const g = `{{${s4()}${s4()}-${s4()}-${s4()}-${s4()}-${s4()}${s4()}${s4()}}}`.toUpperCase();
        document.getElementById("inp_appId").value = g;
        updateLivePreview();
        showToast("تم توليد AppId محلياً", "success");
      }
    });
  }

  // =========================================================================
  // 8. Native File & Folder Browsers via Backend
  // =========================================================================
  document.querySelectorAll(".btnBrowseFile").forEach(btn => {
    btn.addEventListener("click", async () => {
      const targetId = btn.getAttribute("data-target");
      const filter = btn.getAttribute("data-filter") || "جميع الملفات (*.*)|*.*";
      try {
        const res = await fetch(`/api/browse_file?filter=${encodeURIComponent(filter)}`);
        const data = await res.json();
        if (data.selected) {
          const target = document.getElementById(targetId);
          if (target) {
            target.value = data.selected;
            updateLivePreview();
            showToast("تم تحديد الملف بنجاح", "info");
          }
        }
      } catch (e) {
        showToast("تعذر فتح مستعرض الملفات", "danger");
      }
    });
  });

  document.querySelectorAll(".btnBrowseFolder").forEach(btn => {
    btn.addEventListener("click", async () => {
      const targetId = btn.getAttribute("data-target");
      try {
        const res = await fetch("/api/browse_folder");
        const data = await res.json();
        if (data.selected) {
          const target = document.getElementById(targetId);
          if (target) {
            target.value = data.selected;
            updateLivePreview();
            showToast("تم تحديد المجلد بنجاح", "info");
          }
        }
      } catch (e) {
        showToast("تعذر فتح مستعرض المجلدات", "danger");
      }
    });
  });

  // Browse Main Exe
  const btnBrowseMainExe = document.getElementById("btnBrowseMainExe");
  if (btnBrowseMainExe) {
    btnBrowseMainExe.addEventListener("click", async () => {
      try {
        const res = await fetch("/api/browse_file?filter=الملفات التنفيذية (*.exe)|*.exe|جميع الملفات (*.*)|*.*");
        const data = await res.json();
        if (data.selected) {
          document.getElementById("inp_mainExeSource").value = data.selected;
          const fileName = data.selected.split(/\\|\//).pop();
          document.getElementById("inp_mainExeName").value = fileName;
          updateLivePreview();
          showToast(`تم تعيين الملف التنفيذي: ${fileName}`, "success");
        }
      } catch (e) {
        showToast("تعذر فتح مستعرض الملفات", "danger");
      }
    });
  }

  // =========================================================================
  // 9. Files Management & Table Rendering
  // =========================================================================
  const btnAddSingleFile = document.getElementById("btnAddSingleFile");
  if (btnAddSingleFile) {
    btnAddSingleFile.addEventListener("click", async () => {
      try {
        const res = await fetch("/api/browse_file");
        const data = await res.json();
        if (data.selected) {
          state.files.push({
            id: "file_" + Date.now(),
            source: data.selected,
            destDir: "{app}",
            destSubDir: "",
            flags: ["ignoreversion"],
            components: [],
            tasks: []
          });
          renderFilesTable();
          updateLivePreview();
          showToast("تمت إضافة الملف إلى الحزمة", "success");
        }
      } catch (e) {
        showToast("تعذر إضافة الملف", "danger");
      }
    });
  }

  const btnAddFolderRecursive = document.getElementById("btnAddFolderRecursive");
  if (btnAddFolderRecursive) {
    btnAddFolderRecursive.addEventListener("click", async () => {
      try {
        const res = await fetch("/api/browse_folder");
        const data = await res.json();
        if (data.selected) {
          showToast("جاري مسح محتويات المجلد وإضافتها...", "info");
          const scanRes = await fetch(`/api/scan_folder?path=${encodeURIComponent(data.selected)}`);
          const scanData = await scanRes.json();
          
          state.files.push({
            id: "file_" + Date.now(),
            source: data.selected + "\\*",
            destDir: "{app}",
            destSubDir: "",
            flags: ["ignoreversion", "recursesubdirs", "createallsubdirs"],
            components: [],
            tasks: []
          });
          renderFilesTable();
          updateLivePreview();
          const countMsg = scanData.total_files ? `(${scanData.total_files} ملف، بحجم ${scanData.total_size_formatted})` : "";
          showToast(`تمت إضافة المجلد بنجاح ${countMsg}`, "success");
        }
      } catch (e) {
        showToast("حدث خطأ أثناء مسح المجلد", "danger");
      }
    });
  }

  function renderFilesTable() {
    const tbody = document.getElementById("tbodyFiles");
    if (!tbody) return;
    tbody.innerHTML = "";
    
    if (!state.files || state.files.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" class="table-empty-msg"><i class="fa-solid fa-box-open" style="font-size:24px; display:block; margin-bottom:8px;"></i>لم يتم إضافة ملفات إضافية بعد. استخدم أزرار الإضافة أعلاه.</td></tr>`;
      const badge = document.getElementById("badgeFilesCount");
      if (badge) badge.textContent = "0";
      return;
    }

    const badge = document.getElementById("badgeFilesCount");
    if (badge) badge.textContent = state.files.length;

    state.files.forEach((f, idx) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td style="max-width: 250px; overflow:hidden; text-overflow:ellipsis;" title="${f.source}"><code>${f.source}</code></td>
        <td><code>${f.destDir || '{app}'}</code></td>
        <td><code>${f.destSubDir || '-'}</code></td>
        <td><span class="directive-tag">${(f.flags || []).join(' ') || 'none'}</span></td>
        <td>
          <button class="btn btn-danger btn-sm btnDeleteFile" data-index="${idx}"><i class="fa-solid fa-trash"></i></button>
        </td>
      `;
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll(".btnDeleteFile").forEach(btn => {
      btn.addEventListener("click", () => {
        const index = parseInt(btn.getAttribute("data-index"));
        state.files.splice(index, 1);
        renderFilesTable();
        updateLivePreview();
        showToast("تم حذف الملف من الحزمة", "info");
      });
    });
  }

  // =========================================================================
  // 10. Icons / Shortcuts Management
  // =========================================================================
  const btnAddIcon = document.getElementById("btnAddIcon");
  const btnSaveIconModal = document.getElementById("btnSaveIconModal");

  if (btnAddIcon) {
    btnAddIcon.addEventListener("click", () => {
      // Refresh tasks select options
      const selTask = document.getElementById("selModalIconTask");
      if (selTask) {
        selTask.innerHTML = '<option value="">-- بدون ربط (دائماً يتم إنشاؤه) --</option>';
        state.tasks.forEach(t => {
          const opt = document.createElement("option");
          opt.value = t.name;
          opt.textContent = `${t.description} (${t.name})`;
          selTask.appendChild(opt);
        });
      }
      openModal("modalAddIcon");
    });
  }

  if (btnSaveIconModal) {
    btnSaveIconModal.addEventListener("click", () => {
      const name = document.getElementById("inpModalIconName")?.value.trim() || "{autodesktop}\\{#MyAppName}";
      const filename = document.getElementById("inpModalIconFilename")?.value.trim() || "{app}\\{#MyAppExeName}";
      const params = document.getElementById("inpModalIconParams")?.value.trim() || "";
      const workingDir = document.getElementById("inpModalIconWorkingDir")?.value.trim() || "{app}";
      const iconFile = document.getElementById("inpModalIconFile")?.value.trim() || "";
      const comment = document.getElementById("inpModalIconComment")?.value.trim() || "";
      const taskVal = document.getElementById("selModalIconTask")?.value || "";

      state.icons.push({
        id: "icon_" + Date.now(),
        name: name,
        filename: filename,
        parameters: params,
        workingDir: workingDir,
        iconFilename: iconFile,
        comment: comment,
        flags: ["createonlyiffileexists"],
        tasks: taskVal ? [taskVal] : []
      });

      renderIconsTable();
      updateLivePreview();
      closeAllModals();
      showToast("تمت إضافة الاختصار بنجاح", "success");
    });
  }

  function renderIconsTable() {
    const tbody = document.getElementById("tbodyIcons");
    if (!tbody) return;
    tbody.innerHTML = "";

    const badge = document.getElementById("badgeIconsCount");
    if (badge) badge.textContent = state.icons.length;

    if (state.icons.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" class="table-empty-msg">لا توجد اختصارات محددة. انقر على "إضافة اختصار جديد".</td></tr>`;
      return;
    }

    state.icons.forEach((ic, idx) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><code>${ic.name}</code></td>
        <td><code>${ic.filename}</code></td>
        <td>${ic.parameters || '-'}</td>
        <td>${(ic.tasks || []).join(', ') || '-'}</td>
        <td>
          <button class="btn btn-danger btn-sm btnDeleteIcon" data-index="${idx}"><i class="fa-solid fa-trash"></i></button>
        </td>
      `;
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll(".btnDeleteIcon").forEach(btn => {
      btn.addEventListener("click", () => {
        const index = parseInt(btn.getAttribute("data-index"));
        state.icons.splice(index, 1);
        renderIconsTable();
        updateLivePreview();
        showToast("تم حذف الاختصار", "info");
      });
    });
  }

  // =========================================================================
  // 11. Tasks Management
  // =========================================================================
  const btnAddTask = document.getElementById("btnAddTask");
  const btnSaveTaskModal = document.getElementById("btnSaveTaskModal");

  if (btnAddTask) {
    btnAddTask.addEventListener("click", () => openModal("modalAddTask"));
  }

  if (btnSaveTaskModal) {
    btnSaveTaskModal.addEventListener("click", () => {
      const name = document.getElementById("inpModalTaskName")?.value.trim();
      const desc = document.getElementById("inpModalTaskDesc")?.value.trim();
      const group = document.getElementById("inpModalTaskGroup")?.value.trim() || "";
      const isUnchecked = document.getElementById("chkModalTaskUnchecked")?.checked;
      const isExclusive = document.getElementById("chkModalTaskExclusive")?.checked;

      if (!name || !desc) {
        showToast("يرجى إدخال اسم المهمة والوصف", "warning");
        return;
      }

      const flags = [];
      if (isUnchecked) flags.push("unchecked");
      if (isExclusive) flags.push("exclusive");

      state.tasks.push({
        id: "task_" + Date.now(),
        name: name,
        description: desc,
        groupDescription: group,
        flags: flags,
        components: []
      });

      renderTasksTable();
      updateLivePreview();
      closeAllModals();
      showToast("تمت إضافة المهمة بنجاح", "success");
    });
  }

  function renderTasksTable() {
    const tbody = document.getElementById("tbodyTasks");
    if (!tbody) return;
    tbody.innerHTML = "";

    if (state.tasks.length === 0) {
      tbody.innerHTML = `<tr><td colspan="4" class="table-empty-msg">لا توجد مهام محددة. انقر على "إضافة مهمة".</td></tr>`;
      return;
    }

    state.tasks.forEach((t, idx) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><code>${t.name}</code></td>
        <td>${t.description}</td>
        <td>${(t.flags || []).join(' ') || '-'}</td>
        <td>
          <button class="btn btn-danger btn-sm btnDeleteTask" data-index="${idx}"><i class="fa-solid fa-trash"></i></button>
        </td>
      `;
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll(".btnDeleteTask").forEach(btn => {
      btn.addEventListener("click", () => {
        const index = parseInt(btn.getAttribute("data-index"));
        state.tasks.splice(index, 1);
        renderTasksTable();
        updateLivePreview();
        showToast("تم حذف المهمة", "info");
      });
    });
  }

  // =========================================================================
  // 12. Components Management
  // =========================================================================
  const btnAddComponent = document.getElementById("btnAddComponent");
  const btnSaveCompModal = document.getElementById("btnSaveCompModal");

  if (btnAddComponent) {
    btnAddComponent.addEventListener("click", () => openModal("modalAddComponent"));
  }

  if (btnSaveCompModal) {
    btnSaveCompModal.addEventListener("click", () => {
      const name = document.getElementById("inpModalCompName")?.value.trim();
      const desc = document.getElementById("inpModalCompDesc")?.value.trim();
      const extraSize = parseInt(document.getElementById("inpModalCompExtraSize")?.value || 0);
      const isFixed = document.getElementById("chkModalCompFixed")?.checked;

      if (!name || !desc) {
        showToast("يرجى إدخال اسم المكون ووصفه", "warning");
        return;
      }

      const types = [];
      if (document.getElementById("chkModalCompFull")?.checked) types.push("full");
      if (document.getElementById("chkModalCompCompact")?.checked) types.push("compact");
      if (document.getElementById("chkModalCompCustom")?.checked) types.push("custom");

      state.components.push({
        id: "comp_" + Date.now(),
        name: name,
        description: desc,
        types: types,
        flags: isFixed ? ["fixed"] : [],
        extraDiskSpaceRequired: extraSize
      });

      renderComponentsTable();
      updateLivePreview();
      closeAllModals();
      showToast("تمت إضافة المكون بنجاح", "success");
    });
  }

  function renderComponentsTable() {
    const tbody = document.getElementById("tbodyComponents");
    if (!tbody) return;
    tbody.innerHTML = "";

    if (!state.components || state.components.length === 0) {
      tbody.innerHTML = `<tr><td colspan="4" class="table-empty-msg">لا توجد مكونات محددة. انقر على "إضافة مكون".</td></tr>`;
      return;
    }

    state.components.forEach((c, idx) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><code>${c.name}</code></td>
        <td>${c.description}</td>
        <td><span class="directive-tag">${(c.types || []).join(', ') || 'all'}</span></td>
        <td>
          <button class="btn btn-danger btn-sm btnDeleteComp" data-index="${idx}"><i class="fa-solid fa-trash"></i></button>
        </td>
      `;
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll(".btnDeleteComp").forEach(btn => {
      btn.addEventListener("click", () => {
        const index = parseInt(btn.getAttribute("data-index"));
        state.components.splice(index, 1);
        renderComponentsTable();
        updateLivePreview();
        showToast("تم حذف المكون", "info");
      });
    });
  }

  // =========================================================================
  // 13. Registry Management
  // =========================================================================
  const btnAddRegistry = document.getElementById("btnAddRegistry");
  const btnSaveRegModal = document.getElementById("btnSaveRegModal");

  if (btnAddRegistry) {
    btnAddRegistry.addEventListener("click", () => openModal("modalAddRegistry"));
  }

  if (btnSaveRegModal) {
    btnSaveRegModal.addEventListener("click", () => {
      const root = document.getElementById("selModalRegRoot")?.value || "HKCU";
      const subkey = document.getElementById("inpModalRegSubkey")?.value.trim();
      const vtype = document.getElementById("selModalRegType")?.value || "string";
      const vname = document.getElementById("inpModalRegValName")?.value.trim();
      const vdata = document.getElementById("inpModalRegValData")?.value.trim();
      const uninsDel = document.getElementById("chkModalRegUninsDel")?.checked;
      const noError = document.getElementById("chkModalRegNoError")?.checked;

      if (!subkey) {
        showToast("يرجى إدخال المسار الفرعي للريجستري", "warning");
        return;
      }

      const flags = [];
      if (uninsDel) flags.push("uninsdeletekey");
      if (noError) flags.push("noerror");

      state.registry.push({
        id: "reg_" + Date.now(),
        root: root,
        subkey: subkey,
        valueType: vtype,
        valueName: vname,
        valueData: vdata,
        flags: flags,
        tasks: [],
        components: []
      });

      renderRegistryTable();
      updateLivePreview();
      closeAllModals();
      showToast("تمت إضافة مفتاح الريجستري بنجاح", "success");
    });
  }

  function renderRegistryTable() {
    const tbody = document.getElementById("tbodyRegistry");
    if (!tbody) return;
    tbody.innerHTML = "";
    const badge = document.getElementById("badgeRegCount");
    if (badge) badge.textContent = state.registry.length;

    if (state.registry.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="table-empty-msg">لا توجد قيود ريجستري. انقر على "إضافة مفتاح ريجستري".</td></tr>`;
      return;
    }

    state.registry.forEach((r, idx) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><span class="directive-tag">${r.root}</span></td>
        <td><code>${r.subkey}</code></td>
        <td>${r.valueType}</td>
        <td>${r.valueName || '(Default)'}</td>
        <td><code>${r.valueData || ''}</code></td>
        <td>
          <button class="btn btn-danger btn-sm btnDeleteReg" data-index="${idx}"><i class="fa-solid fa-trash"></i></button>
        </td>
      `;
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll(".btnDeleteReg").forEach(btn => {
      btn.addEventListener("click", () => {
        const index = parseInt(btn.getAttribute("data-index"));
        state.registry.splice(index, 1);
        renderRegistryTable();
        updateLivePreview();
        showToast("تم حذف قيد الريجستري", "info");
      });
    });
  }

  // =========================================================================
  // 14. Run Management
  // =========================================================================
  const btnAddRun = document.getElementById("btnAddRun");
  const btnSaveRunModal = document.getElementById("btnSaveRunModal");

  if (btnAddRun) {
    btnAddRun.addEventListener("click", () => openModal("modalAddRun"));
  }

  if (btnSaveRunModal) {
    btnSaveRunModal.addEventListener("click", () => {
      const fn = document.getElementById("inpModalRunFilename")?.value.trim();
      const desc = document.getElementById("inpModalRunDesc")?.value.trim();
      const params = document.getElementById("inpModalRunParams")?.value.trim();
      const statusMsg = document.getElementById("inpModalRunStatusMsg")?.value.trim();

      if (!fn) {
        showToast("يرجى إدخال اسم أو مسار الملف المراد تشغيله", "warning");
        return;
      }

      const flags = [];
      if (document.getElementById("chkModalRunPostInstall")?.checked) flags.push("postinstall");
      if (document.getElementById("chkModalRunNoWait")?.checked) flags.push("nowait");
      if (document.getElementById("chkModalRunSkipSilent")?.checked) flags.push("skipifsilent");
      if (document.getElementById("chkModalRunHidden")?.checked) flags.push("runhidden");

      state.run.push({
        id: "run_" + Date.now(),
        filename: fn,
        description: desc,
        parameters: params,
        workingDir: "{app}",
        statusMsg: statusMsg,
        flags: flags,
        tasks: [],
        components: []
      });

      renderRunTable();
      updateLivePreview();
      closeAllModals();
      showToast("تمت إضافة أمر التشغيل بنجاح", "success");
    });
  }

  function renderRunTable() {
    const tbody = document.getElementById("tbodyRun");
    if (!tbody) return;
    tbody.innerHTML = "";

    if (state.run.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" class="table-empty-msg">لا توجد أوامر تشغيل محددة. انقر على "إضافة أمر تشغيل".</td></tr>`;
      return;
    }

    state.run.forEach((r, idx) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><code>${r.filename}</code></td>
        <td>${r.description || '-'}</td>
        <td>${r.parameters || '-'}</td>
        <td><span class="directive-tag">${(r.flags || []).join(' ')}</span></td>
        <td>
          <button class="btn btn-danger btn-sm btnDeleteRun" data-index="${idx}"><i class="fa-solid fa-trash"></i></button>
        </td>
      `;
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll(".btnDeleteRun").forEach(btn => {
      btn.addEventListener("click", () => {
        const index = parseInt(btn.getAttribute("data-index"));
        state.run.splice(index, 1);
        renderRunTable();
        updateLivePreview();
        showToast("تم حذف أمر التشغيل", "info");
      });
    });
  }

  // =========================================================================
  // 15. Languages Management
  // =========================================================================
  const btnAddLanguage = document.getElementById("btnAddLanguage");
  const btnSaveLangModal = document.getElementById("btnSaveLangModal");
  const selModalLangPreset = document.getElementById("selModalLangPreset");

  if (selModalLangPreset) {
    selModalLangPreset.addEventListener("change", () => {
      const parts = selModalLangPreset.value.split("|");
      if (parts.length === 2 && parts[0] !== "custom") {
        document.getElementById("inpModalLangName").value = parts[0];
        document.getElementById("inpModalLangFile").value = parts[1];
      }
    });
  }

  if (btnAddLanguage) {
    btnAddLanguage.addEventListener("click", () => openModal("modalAddLanguage"));
  }

  if (btnSaveLangModal) {
    btnSaveLangModal.addEventListener("click", () => {
      const name = document.getElementById("inpModalLangName")?.value.trim();
      const file = document.getElementById("inpModalLangFile")?.value.trim();

      if (!name || !file) {
        showToast("يرجى إدخال اسم اللغة وملف الرسائل", "warning");
        return;
      }

      state.languages.push({
        id: "lang_" + Date.now(),
        name: name,
        messagesFile: file,
        isDefault: state.languages.length === 0
      });

      renderLanguagesTable();
      updateLivePreview();
      closeAllModals();
      showToast("تمت إضافة اللغة بنجاح", "success");
    });
  }

  function renderLanguagesTable() {
    const tbody = document.getElementById("tbodyLanguages");
    if (!tbody) return;
    tbody.innerHTML = "";

    if (state.languages.length === 0) {
      tbody.innerHTML = `<tr><td colspan="3" class="table-empty-msg">لا توجد لغات محددة. انقر على "إضافة لغة".</td></tr>`;
      return;
    }

    state.languages.forEach((l, idx) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><strong>${l.name}</strong> ${l.isDefault ? '<span class="badge-ver">افتراضي</span>' : ''}</td>
        <td><code>${l.messagesFile}</code></td>
        <td>
          <button class="btn btn-danger btn-sm btnDeleteLang" data-index="${idx}"><i class="fa-solid fa-trash"></i></button>
        </td>
      `;
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll(".btnDeleteLang").forEach(btn => {
      btn.addEventListener("click", () => {
        const index = parseInt(btn.getAttribute("data-index"));
        state.languages.splice(index, 1);
        renderLanguagesTable();
        updateLivePreview();
        showToast("تم حذف اللغة", "info");
      });
    });
  }

  // =========================================================================
  // 16. Pascal Snippet Insertion
  // =========================================================================
  const selSnippet = document.getElementById("selPascalSnippet");
  if (selSnippet && window.InnoPascalSnippets) {
    window.InnoPascalSnippets.forEach(snip => {
      const opt = document.createElement("option");
      opt.value = snip.id;
      opt.textContent = isRTL ? snip.titleAr : snip.titleEn;
      selSnippet.appendChild(opt);
    });
  }

  const btnInsertSnippet = document.getElementById("btnInsertSnippet");
  if (btnInsertSnippet && selSnippet) {
    btnInsertSnippet.addEventListener("click", () => {
      const val = selSnippet.value;
      const snippet = window.InnoPascalSnippets ? window.InnoPascalSnippets.find(s => s.id === val) : null;
      if (snippet) {
        const txt = document.getElementById("txtPascalCode");
        txt.value = (txt.value + "\n\n" + snippet.code).trim();
        updateLivePreview();
        showToast("تم إدراج القالب البرمجي بنجاح في قسم [Code]", "success");
      } else {
        showToast("يرجى اختيار قالب برمجي أولاً", "warning");
      }
    });
  }

  // =========================================================================
  // 17. Copy and Download Script
  // =========================================================================
  const btnCopyScript = document.getElementById("btnCopyScript");
  if (btnCopyScript) {
    btnCopyScript.addEventListener("click", () => {
      const code = document.getElementById("codePreviewContent").textContent;
      navigator.clipboard.writeText(code);
      showToast("تم نسخ السكربت إلى الحافظة بنجاح", "success");
    });
  }

  const btnDownloadIss = document.getElementById("btnDownloadIss");
  if (btnDownloadIss) {
    btnDownloadIss.addEventListener("click", () => {
      const code = document.getElementById("codePreviewContent").textContent;
      const appName = document.getElementById("inp_appName").value || "setup";
      const blob = new Blob([code], { type: "text/plain;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `${appName.replace(/[\s\/\\]+/g, "_")}.iss`;
      a.click();
      showToast("تم تنزيل ملف .iss", "success");
    });
  }

  // =========================================================================
  // 18. Compilation Trigger (ISCC.exe)
  // =========================================================================
  const btnCompile = document.getElementById("btnCompile");
  const btnRunBuildNow = document.getElementById("btnRunBuildNow");
  
  async function runCompilation() {
    updateLivePreview();
    
    // Switch to Build tab
    navItems.forEach(n => n.classList.remove("active"));
    tabPanels.forEach(p => p.classList.remove("active"));
    const buildNav = document.querySelector(".nav-item[data-tab='tab-build']");
    if (buildNav) buildNav.classList.add("active");
    const buildPanel = document.getElementById("tab-build");
    if (buildPanel) buildPanel.classList.add("active");

    const terminal = document.getElementById("buildTerminalOutput");
    terminal.textContent = "⏳ جاري بدء التجميع واستدعاء مترجم Inno Setup (ISCC.exe)...\n";

    const payload = {
      iss_code: generator.generateScript(state),
      appName: state.setup.appName,
      outputDir: state.setup.outputDir,
      outputBaseFilename: state.setup.outputBaseFilename
    };

    try {
      const res = await fetch("/api/compile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      
      if (data.success) {
        terminal.textContent = (data.logs || "") + "\n\n========================================\n✔ تم بناء ملف التثبيت بنجاح!\nمسار الملف: " + data.output_exe;
        compiledExePath = data.output_exe;
        const testBtn = document.getElementById("btnTestRunSetup");
        if (testBtn) testBtn.style.display = "inline-flex";
        showToast("✔ تم تجميع وبناء مثبت البرنامج بنجاح!", "success");
      } else {
        terminal.textContent = (data.logs || "") + "\n\n❌ فشل التجميع: " + (data.error || "خطأ غير معروف");
        showToast("فشل تجميع السكربت، راجع سجل الأخطاء", "danger");
      }
    } catch (e) {
      terminal.textContent += "\n❌ حدث خطأ في الاتصال بالخادم: " + e.message;
      showToast("خطأ في الاتصال بالخادم المحلي", "danger");
    }
  }

  if (btnCompile) btnCompile.addEventListener("click", runCompilation);
  if (btnRunBuildNow) btnRunBuildNow.addEventListener("click", runCompilation);

  // Run Compiled Setup Exe
  const btnTestRunSetup = document.getElementById("btnTestRunSetup");
  if (btnTestRunSetup) {
    btnTestRunSetup.addEventListener("click", async () => {
      if (compiledExePath) {
        try {
          await fetch(`/api/run_exe?path=${encodeURIComponent(compiledExePath)}`);
          showToast("جاري تشغيل ملف المثبت...", "info");
        } catch (e) {
          showToast("تعذر تشغيل الملف", "danger");
        }
      }
    });
  }

  // Open Output Folder
  const btnOpenOutFolder = document.getElementById("btnOpenOutFolder");
  const btnOpenOutputDir = document.getElementById("btnOpenOutputDir");
  
  async function openOutputExplorer() {
    const outDir = document.getElementById("inp_outputDir").value || "F:\\InnoSetupStudio\\output";
    try {
      await fetch(`/api/open_explorer?path=${encodeURIComponent(outDir)}`);
      showToast("تم فتح مجلد الإخراج في Windows Explorer", "info");
    } catch (e) {
      showToast("تعذر فتح المجلد", "danger");
    }
  }
  if (btnOpenOutFolder) btnOpenOutFolder.addEventListener("click", openOutputExplorer);
  if (btnOpenOutputDir) btnOpenOutputDir.addEventListener("click", openOutputExplorer);

  // =========================================================================
  // 19. Toast System
  // =========================================================================
  function showToast(msg, type = "info") {
    const container = document.getElementById("toastContainer");
    if (!container) return;
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    const icon = type === "success" ? "fa-circle-check" : type === "danger" ? "fa-circle-exclamation" : type === "warning" ? "fa-triangle-exclamation" : "fa-circle-info";
    toast.innerHTML = `<i class="fa-solid ${icon}"></i><span>${msg}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      setTimeout(() => toast.remove(), 300);
    }, 3800);
  }

  // =========================================================================
  // 20. Initialization
  // =========================================================================
  function renderAllTables() {
    renderFilesTable();
    renderIconsTable();
    renderTasksTable();
    renderComponentsTable();
    renderRegistryTable();
    renderRunTable();
    renderLanguagesTable();
  }

  populateFormFromState();
  renderAllTables();
  updateLivePreview();
});
